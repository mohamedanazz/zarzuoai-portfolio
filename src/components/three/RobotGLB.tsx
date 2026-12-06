"use client";

import { useAnimations, useGLTF } from "@react-three/drei";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { robotStore } from "@/lib/robot-store";

/**
 * Loads the Meshy-generated mascot (GLB) and drives it with the same
 * interaction model as the procedural robot:
 *  - entrance rise/turn, scroll-linked turn
 *  - head (bone) follows the cursor when the model is rigged
 *  - animation clips matched by name: idle / wave / walk
 */

const TARGET_HEIGHT = 3.3;

/** Find a clip whose name matches any of the patterns (Meshy names vary between exports). */
function findClip(names: string[], patterns: RegExp[]) {
  for (const p of patterns) {
    const hit = names.find((n) => p.test(n));
    if (hit) return hit;
  }
  return undefined;
}

/**
 * Image-to-3D generators bake the LED details into the colour texture, so they don't glow.
 * Build an emissive mask from the saturated cyan pixels so the face and panels light up.
 */
function cyanEmissiveFrom(map: THREE.Texture): THREE.Texture | null {
  const img = map.image as CanvasImageSource & { width: number; height: number };
  if (!img || !img.width) return null;
  const canvas = document.createElement("canvas");
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const px = data.data;
  for (let i = 0; i < px.length; i += 4) {
    const r = px[i], g = px[i + 1], b = px[i + 2];
    const cyan = b > 140 && g > 110 && b - r > 70 && g - r > 40;
    if (!cyan) {
      px[i] = px[i + 1] = px[i + 2] = 0;
    }
  }
  ctx.putImageData(data, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = map.flipY;
  tex.channel = map.channel;
  return tex;
}

export function RobotGLB({ url, reducedMotion }: { url: string; reducedMotion: boolean }) {
  // Meshopt-compressed GLBs decode locally; no Draco decoder fetched from a CDN.
  const gltf = useGLTF(url, false, true);
  const invalidate = useThree((s) => s.invalidate);

  const root = useRef<THREE.Group>(null!);
  const model = useRef<THREE.Group>(null!);
  const { actions, names } = useAnimations(gltf.animations, model);

  // Normalise size and put the feet on the floor, whatever scale Meshy exported.
  const fit = useMemo(() => {
    const box = new THREE.Box3().setFromObject(gltf.scene);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const s = size.y > 0 ? TARGET_HEIGHT / size.y : 1;
    gltf.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.frustumCulled = false; // skinned meshes can be culled incorrectly
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (mat && "envMapIntensity" in mat) {
          mat.envMapIntensity = 1.1;
          // Unrigged, image-generated models (no animations) get the LED glow treatment.
          // Image-to-3D output is often fully metallic, which reads as dark grey on a dark stage.
          if (gltf.animations.length === 0) {
            mat.metalness = Math.min(mat.metalness ?? 0, 0.25);
            mat.roughness = THREE.MathUtils.clamp(mat.roughness ?? 0.5, 0.3, 0.5);
            mat.envMapIntensity = 1.6;
          }
          if (gltf.animations.length === 0 && mat.map && !mat.emissiveMap) {
            const mask = cyanEmissiveFrom(mat.map);
            if (mask) {
              mat.emissiveMap = mask;
              mat.emissive = new THREE.Color("#ffffff");
              mat.emissiveIntensity = 0.9;
              mat.needsUpdate = true;
            }
          }
        }
      }
    });
    return { scale: s, offset: new THREE.Vector3(-center.x * s, -box.min.y * s, -center.z * s) };
  }, [gltf.scene, gltf.animations.length]);

  // Head bone, if the model is rigged (Meshy auto-rig uses humanoid bone names).
  const headBone = useMemo(() => {
    let found: THREE.Object3D | undefined;
    gltf.scene.traverse((o) => {
      if (!found && /head/i.test(o.name) && !/top|end|nub/i.test(o.name)) found = o;
    });
    return found;
  }, [gltf.scene]);
  const headRest = useMemo(() => headBone?.quaternion.clone(), [headBone]);
  // If no clip animates the head, the mixer never resets it, so we start from the rest pose each frame.
  const headAnimated = useMemo(
    () => !!headBone && gltf.animations.some((c) => c.tracks.some((t) => t.name.startsWith(`${headBone.name}.`))),
    [gltf.animations, headBone]
  );

  const clips = useMemo(
    () => ({
      idle: findClip(names, [/idle/i, /breath/i, /stand/i]),
      wave: findClip(names, [/wave/i, /waving/i, /greet/i, /hello/i]),
      walk: findClip(names, [/walk/i]),
    }),
    [names]
  );

  // Clip switching follows the shared mood store.
  useEffect(() => {
    const fade = 0.35;
    let current: string | undefined;
    const play = (name?: string) => {
      if (!name || name === current) return;
      const next = actions[name];
      if (!next) return;
      if (current) actions[current]?.fadeOut(fade);
      next.reset().fadeIn(fade).play();
      current = name;
      invalidate();
    };
    // Without an idle clip, hold the first frame of whatever exists (static pose).
    play(clips.idle ?? (reducedMotion ? undefined : names[0]));

    const unsub = robotStore.subscribe(() => {
      const mood = robotStore.get().mood;
      if (mood === "wave" && clips.wave) {
        const a = actions[clips.wave];
        if (a) {
          a.setLoop(THREE.LoopOnce, 1);
          a.clampWhenFinished = true;
        }
        play(clips.wave);
      } else if (mood === "idle" || mood === "happy" || mood === "attentive") {
        play(clips.idle);
      }
    });
    return () => {
      unsub();
    };
  }, [actions, clips, names, invalidate, reducedMotion]);

  const pointer = useRef({ x: 0, y: 0, active: false });
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
      pointer.current.active = true;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reducedMotion]);

  const anim = useRef({ entrance: reducedMotion ? 1 : 0, yaw: 0, pitch: 0, t: 0, reactT: -1 });
  const tmpQ = useMemo(() => new THREE.Quaternion(), []);
  const tmpE = useMemo(() => new THREE.Euler(), []);

  useFrame((_, rawDt) => {
    const a = anim.current;
    const dt = Math.min(rawDt, 1 / 20);
    const { mood, scroll } = robotStore.get();

    const calm = reducedMotion ? 0 : 1; // reduced motion: no float/hop/idle drift; cursor-follow stays
    a.t += dt;
    a.entrance = Math.min(1, a.entrance + dt / 1.9);
    const e = 1 - Math.pow(1 - a.entrance, 4);

    // Models without clips: float gently, and hop + wiggle instead of a wave.
    let hop = 0;
    let wiggle = 0;
    if (!clips.idle) hop += Math.sin(a.t * 1.6) * 0.035 * calm;
    if (mood === "wave" && !clips.wave && calm) {
      if (a.reactT < 0) a.reactT = 0;
    }
    if (a.reactT >= 0) {
      a.reactT += dt;
      const k = Math.max(0, 1 - a.reactT / 1.2);
      hop += Math.abs(Math.sin(a.reactT * 9)) * 0.18 * k;
      wiggle = Math.sin(a.reactT * 14) * 0.12 * k;
      if (a.reactT > 1.2) a.reactT = mood === "wave" ? 1.2 : -1;
    }
    root.current.position.y = (1 - e) * -0.55 - scroll * 0.35 + hop;
    root.current.rotation.z = wiggle;
    root.current.scale.setScalar((0.9 + e * 0.1) * (1 - scroll * 0.08));

    const p = pointer.current;
    let yaw = p.active ? p.x * 0.55 : Math.sin(a.t * 0.35) * 0.18 * calm;
    let pitch = p.active ? -p.y * 0.22 : 0;
    if (mood === "attentive") {
      yaw = -0.42;
      pitch = 0.1;
    }
    pitch += scroll * 0.3;
    a.yaw = THREE.MathUtils.damp(a.yaw, yaw, 5, dt);
    a.pitch = THREE.MathUtils.damp(a.pitch, pitch, 5, dt);

    // Body: entrance turn + scroll turn + a share of the gaze.
    const bodyYaw = (1 - e) * -0.9 - 0.16 + scroll * 0.75;
    if (headBone && headRest) {
      root.current.rotation.y = bodyYaw + a.yaw * 0.25;
      // Applied after the mixer each frame, so the head looks around on top of the idle clip.
      tmpE.set(a.pitch, a.yaw * 0.75, 0);
      tmpQ.setFromEuler(tmpE);
      if (!headAnimated) headBone.quaternion.copy(headRest);
      headBone.quaternion.multiply(tmpQ);
    } else {
      root.current.rotation.y = bodyYaw + a.yaw * 0.6;
      root.current.rotation.x = a.pitch * 0.15;
    }
  }); // registered after useAnimations' frame callback, so it runs after the mixer update

  const onOver = (ev: ThreeEvent<PointerEvent>) => {
    ev.stopPropagation();
    document.body.style.cursor = "pointer";
    robotStore.setMood("happy");
  };
  const onOut = () => {
    document.body.style.cursor = "";
    robotStore.setMood("idle");
  };
  const onClick = (ev: ThreeEvent<MouseEvent>) => {
    if (robotStore.get().spin.moved) return; // that was a drag to spin, not a click
    ev.stopPropagation();
    robotStore.setMood("wave");
  };

  return (
    <group ref={root} onPointerOver={onOver} onPointerOut={onOut} onClick={onClick}>
      <group ref={model} position={fit.offset} scale={fit.scale}>
        <primitive object={gltf.scene} />
      </group>
    </group>
  );
}
