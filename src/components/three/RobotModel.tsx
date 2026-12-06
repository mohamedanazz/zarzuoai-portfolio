"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { robotStore } from "@/lib/robot-store";
import {
  createFaceTexture,
  createKneeTexture,
  createLimbTextures,
  createTorsoTextures,
  type Expression,
} from "./textures";

/* ───────────────────────── Geometry helpers ───────────────────────── */

type Profile = [r: number, y: number][];

/**
 * Lathe geometry from a smooth, arc-length-spaced profile so canvas textures
 * map without stretching. phiStart = π puts u = 0.5 at the front (+z).
 */
function smoothLathe(profile: Profile, samples = 48, segments = 64) {
  const curve = new THREE.SplineCurve(profile.map(([r, y]) => new THREE.Vector2(r, y)));
  const pts = curve.getSpacedPoints(samples).map((p) => new THREE.Vector2(Math.max(0.0005, p.x), p.y));
  const geometry = new THREE.LatheGeometry(pts, segments, Math.PI, Math.PI * 2);
  const vAt = (y: number) => {
    let best = 0;
    let bestD = Infinity;
    pts.forEach((p, i) => {
      const d = Math.abs(p.y - y);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    return best / (pts.length - 1);
  };
  return { geometry, vAt };
}

const TORSO: Profile = [
  [0.0, 0.0], [0.3, 0.012], [0.42, 0.08], [0.47, 0.2], [0.5, 0.36], [0.52, 0.52],
  [0.54, 0.66], [0.535, 0.76], [0.5, 0.84], [0.42, 0.9], [0.28, 0.94], [0.12, 0.955], [0.0, 0.96],
];
const PELVIS: Profile = [[0.0, 0.0], [0.2, 0.02], [0.33, 0.1], [0.4, 0.22], [0.405, 0.33], [0.36, 0.4], [0.0, 0.41]];
const FOREARM: Profile = [
  [0.0, -0.47], [0.1, -0.465], [0.125, -0.42], [0.142, -0.3], [0.146, -0.18], [0.132, -0.07], [0.1, -0.025], [0.0, -0.015],
];
const SHIN: Profile = [[0.0, 0.0], [0.17, 0.002], [0.192, 0.05], [0.182, 0.2], [0.192, 0.36], [0.212, 0.46], [0.19, 0.525], [0.0, 0.535]];

/* ───────────────────────── Materials ───────────────────────── */

function useMaterials() {
  return useMemo(() => {
    const shell = new THREE.MeshPhysicalMaterial({
      color: "#e4e7eb",
      metalness: 0.18,
      roughness: 0.26,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    });
    const joint = new THREE.MeshStandardMaterial({ color: "#2f343b", metalness: 0.85, roughness: 0.32 });
    const trim = new THREE.MeshStandardMaterial({ color: "#8d949e", metalness: 0.9, roughness: 0.22 });
    const hand = new THREE.MeshStandardMaterial({ color: "#575d66", metalness: 0.75, roughness: 0.3 });
    const glass = new THREE.MeshPhysicalMaterial({ color: "#020406", metalness: 0.3, roughness: 0.06, clearcoat: 1 });
    const glow = new THREE.MeshBasicMaterial({ color: "#3fe0ff", toneMapped: false });
    return { shell, joint, trim, hand, glass, glow };
  }, []);
}

/* ───────────────────────── Component ───────────────────────── */

type Props = { reducedMotion: boolean };

export function RobotModel({ reducedMotion }: Props) {
  const m = useMaterials();
  const invalidate = useThree((s) => s.invalidate);

  const torso = useMemo(() => smoothLathe(TORSO), []);
  const pelvis = useMemo(() => smoothLathe(PELVIS, 24, 48), []);
  const forearm = useMemo(() => smoothLathe(FOREARM, 32, 48), []);
  const shin = useMemo(() => smoothLathe(SHIN, 32, 48), []);

  const tex = useMemo(() => {
    const face = createFaceTexture();
    return {
      face,
      torso: createTorsoTextures(torso.vAt),
      forearm: createLimbTextures("forearm"),
      shin: createLimbTextures("shin"),
      knee: createKneeTexture(),
    };
  }, [torso]);

  const mats = useMemo(() => {
    const mk = (t: { map: THREE.Texture; emissiveMap: THREE.Texture }) =>
      new THREE.MeshPhysicalMaterial({
        color: "#e4e7eb",
        metalness: 0.18,
        roughness: 0.26,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        map: t.map,
        emissive: "#ffffff",
        emissiveMap: t.emissiveMap,
        emissiveIntensity: 1.25,
      });
    const visor = new THREE.MeshPhysicalMaterial({
      color: "#000000",
      roughness: 0.05,
      metalness: 0.2,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      emissive: "#ffffff",
      emissiveMap: tex.face.texture,
      emissiveIntensity: 1.6,
    });
    const knee = new THREE.MeshBasicMaterial({ map: tex.knee, toneMapped: false });
    return { torso: mk(tex.torso), forearm: mk(tex.forearm), shin: mk(tex.shin), visor, knee };
  }, [tex]);

  // Dispose GPU resources on unmount.
  useEffect(() => {
    return () => {
      [torso, pelvis, forearm, shin].forEach((g) => g.geometry.dispose());
      [tex.face.texture, tex.torso.map, tex.torso.emissiveMap, tex.forearm.map, tex.forearm.emissiveMap, tex.shin.map, tex.shin.emissiveMap, tex.knee].forEach((t) => t.dispose());
      [...Object.values(m), ...Object.values(mats)].forEach((mat) => mat.dispose());
    };
  }, [torso, pelvis, forearm, shin, tex, m, mats]);

  /* ───────── Rig refs ───────── */
  const root = useRef<THREE.Group>(null!);
  const upper = useRef<THREE.Group>(null!);
  const head = useRef<THREE.Group>(null!);
  const armL = useRef<THREE.Group>(null!);
  const armR = useRef<THREE.Group>(null!);
  const foreL = useRef<THREE.Group>(null!);
  const foreR = useRef<THREE.Group>(null!);

  /* ───────── Window-wide pointer (the robot watches the whole hero, not just its canvas) ───────── */
  const pointer = useRef({ x: 0, y: 0, active: false });
  useEffect(() => {
    // Cursor-following is user-driven and small, so it stays on even with reduced motion.
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!fine) return;
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
      pointer.current.active = true;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reducedMotion]);

  // In demand mode (reduced motion), re-render when the mood changes.
  useEffect(() => robotStore.subscribe(() => invalidate()), [invalidate]);

  const anim = useRef({
    t: 0,
    entrance: reducedMotion ? 1 : 0,
    blink: 0,
    nextBlink: 2.5,
    blinkT: -1,
    lookX: 0,
    lookY: 0,
    waveT: 0,
  });

  useFrame((_, rawDt) => {
    const a = anim.current;
    const dt = Math.min(rawDt, 1 / 20);
    const { mood, scroll } = robotStore.get();
    const damp = THREE.MathUtils.damp;

    // Reduced motion ("calm"): no entrance, breathing, sway or idle drift.
    // Blinking, cursor-following and user-triggered reactions remain.
    const calm = reducedMotion ? 0 : 1;

    a.t += dt;

    /* Entrance: rise, turn to camera, then power on the visor. */
    a.entrance = Math.min(1, a.entrance + dt / 1.9);
    const e = 1 - Math.pow(1 - a.entrance, 4); // easeOutQuart
    const boot = THREE.MathUtils.clamp((a.entrance - 0.42) / 0.45, 0, 1);

    root.current.position.y = (1 - e) * -0.55 - scroll * 0.35;
    root.current.rotation.y = (1 - e) * -0.9 - 0.16 + scroll * 0.75;
    const s = (0.9 + e * 0.1) * (1 - scroll * 0.08);
    root.current.scale.setScalar(s);

    /* Idle: breathing and weight shift. */
    upper.current.position.y = Math.sin(a.t * 1.6) * 0.012 * calm;
    upper.current.rotation.z = Math.sin(a.t * 0.55) * 0.012 * calm;

    /* Gaze target. */
    const p = pointer.current;
    let yaw = p.active ? p.x * 0.55 : Math.sin(a.t * 0.35) * 0.18 * calm;
    let pitch = p.active ? -p.y * 0.22 : 0;
    if (mood === "attentive") {
      yaw = -0.42; // the hero CTAs sit to the robot's right (screen left)
      pitch = 0.1;
    }
    pitch += scroll * 0.35;

    head.current.rotation.y = damp(head.current.rotation.y, yaw, 5, dt);
    head.current.rotation.x = damp(head.current.rotation.x, pitch, 5, dt);
    head.current.rotation.z = damp(head.current.rotation.z, mood === "happy" || mood === "wave" ? 0.12 : Math.sin(a.t * 0.8) * 0.02 * calm, 4, dt);
    upper.current.rotation.y = damp(upper.current.rotation.y, yaw * 0.22, 3, dt);

    a.lookX = damp(a.lookX, THREE.MathUtils.clamp(yaw * 1.4, -1, 1), 8, dt);
    a.lookY = damp(a.lookY, THREE.MathUtils.clamp(-pitch * 1.6, -1, 1), 8, dt);

    /* Blink. */
    a.nextBlink -= dt;
    if (a.nextBlink <= 0 && a.blinkT < 0) {
      a.blinkT = 0;
      a.nextBlink = 2.4 + Math.random() * 3.2;
    }
    if (a.blinkT >= 0) {
      a.blinkT += dt;
      a.blink = Math.sin(Math.min(1, a.blinkT / 0.16) * Math.PI);
      if (a.blinkT > 0.16) {
        a.blinkT = -1;
        a.blink = 0;
      }
    }

    const expression: Expression = mood === "idle" ? "idle" : mood === "attentive" ? "attentive" : "happy";
    tex.face.draw({ expression, lookX: a.lookX, lookY: a.lookY, blink: expression === "happy" ? 0 : a.blink, boot });
    mats.visor.emissiveIntensity = 1.6 * (0.25 + 0.75 * boot);

    /* Arms: gentle sway, and a wave on demand (robot's right hand = screen left). */
    const swing = Math.sin(a.t * 1.1) * 0.035 * calm;
    armL.current.rotation.x = swing;
    foreL.current.rotation.x = -0.16 + swing * 0.5;
    armL.current.rotation.z = damp(armL.current.rotation.z, 0.15, 6, dt);

    if (mood === "wave") a.waveT += dt;
    else a.waveT = 0;
    const waving = mood === "wave";
    armR.current.rotation.z = damp(armR.current.rotation.z, waving ? -2.55 : -0.15, waving ? 7 : 5, dt);
    armR.current.rotation.x = damp(armR.current.rotation.x, waving ? -0.15 : -swing, 6, dt);
    foreR.current.rotation.z = damp(foreR.current.rotation.z, waving ? -0.35 + Math.sin(a.waveT * 10) * 0.45 : 0, 10, dt);
    foreR.current.rotation.x = damp(foreR.current.rotation.x, waving ? 0 : -0.16 - swing * 0.5, 6, dt);
  });

  /* ───────── Interaction on the model itself ───────── */
  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = "pointer";
    robotStore.setMood("happy");
  };
  const onOut = () => {
    document.body.style.cursor = "";
    robotStore.setMood("idle");
  };
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (robotStore.get().spin.moved) return; // that was a drag to spin, not a click
    e.stopPropagation();
    robotStore.setMood("wave");
  };

  return (
    <group ref={root} onPointerOver={onOver} onPointerOut={onOut} onClick={onClick}>
      {/* ═════ Legs (static base) ═════ */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.235, 0, 0]}>
          {/* hip ball + thigh */}
          <mesh material={m.joint} position={[0, 0.86, 0]}>
            <sphereGeometry args={[0.125, 24, 16]} />
          </mesh>
          <mesh material={m.joint} position={[0, 0.72, 0]}>
            <cylinderGeometry args={[0.095, 0.1, 0.28, 20]} />
          </mesh>
          {[0.78, 0.68].map((y) => (
            <mesh key={y} material={m.trim} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.1, 0.016, 8, 28]} />
            </mesh>
          ))}
          {/* shin guard */}
          <mesh geometry={shin.geometry} material={mats.shin} position={[0, 0.1, 0]} />
          {/* knee disc */}
          <group position={[0, 0.53, 0.2]} rotation={[-0.08, 0, 0]}>
            <mesh material={m.trim}>
              <torusGeometry args={[0.092, 0.017, 10, 32]} />
            </mesh>
            <mesh material={mats.knee} position={[0, 0, 0.004]}>
              <circleGeometry args={[0.085, 32]} />
            </mesh>
          </group>
          {/* boot */}
          <mesh material={m.shell} position={[0, 0.1, 0.05]} scale={[0.215, 0.115, 0.3]}>
            <sphereGeometry args={[1, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
          <mesh material={m.joint} position={[0, 0.06, 0.05]} scale={[0.225, 0.06, 0.31]}>
            <cylinderGeometry args={[1, 1, 1, 32]} />
          </mesh>
        </group>
      ))}

      {/* ═════ Pelvis + waist ═════ */}
      <mesh geometry={pelvis.geometry} material={m.shell} position={[0, 0.8, 0]} />
      <mesh material={m.joint} position={[0, 1.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.33, 0.065, 14, 48]} />
      </mesh>

      {/* ═════ Upper body (breathes, turns slightly with the gaze) ═════ */}
      <group ref={upper}>
        <mesh geometry={torso.geometry} material={mats.torso} position={[0, 1.2, 0]} />

        {/* collar button */}
        <group position={[0, 2.08, 0.42]} rotation={[-0.75, 0, 0]}>
          <mesh material={m.trim}>
            <cylinderGeometry args={[0.062, 0.062, 0.03, 24]} />
          </mesh>
          <mesh material={m.glow} position={[0, 0.017, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.04, 0.008, 8, 24]} />
          </mesh>
        </group>

        {/* neck */}
        <mesh material={m.joint} position={[0, 2.2, 0]}>
          <cylinderGeometry args={[0.12, 0.15, 0.2, 20]} />
        </mesh>

        {/* ── Head ── */}
        <group ref={head} position={[0, 2.18, 0]}>
          <group position={[0, 0.6, 0]}>
            <group scale={[1, 0.93, 0.95]}>
              <mesh material={m.shell}>
                <sphereGeometry args={[0.62, 48, 32]} />
              </mesh>
              {/* visor bezel */}
              <mesh material={m.trim}>
                <sphereGeometry args={[0.627, 48, 24, Math.PI / 2 - 0.86, 1.72, Math.PI / 2 - 0.58, 1.24]} />
              </mesh>
              {/* visor glass with the LED face */}
              <mesh material={mats.visor}>
                <sphereGeometry args={[0.633, 48, 24, Math.PI / 2 - 0.78, 1.56, Math.PI / 2 - 0.5, 1.08]} />
              </mesh>
            </group>

            {/* top handle */}
            <RoundedBox args={[0.36, 0.09, 0.22]} radius={0.04} smoothness={3} material={m.shell} position={[0, 0.585, -0.02]} />
            <mesh material={m.joint} position={[0, 0.632, -0.02]}>
              <boxGeometry args={[0.22, 0.012, 0.1]} />
            </mesh>

            {/* ear cups + antennae */}
            {[-1, 1].map((side) => (
              <group key={side} position={[side * 0.59, 0, -0.02]}>
                <mesh material={m.shell} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.19, 0.2, 0.17, 36]} />
                </mesh>
                <mesh material={m.joint} position={[side * 0.087, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.1, 0.1, 0.012, 28]} />
                </mesh>
                <mesh material={m.glow} position={[side * 0.088, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                  <torusGeometry args={[0.13, 0.016, 8, 40]} />
                </mesh>
                <group position={[side * 0.02, 0.17, -0.04]} rotation={[0, 0, -side * 0.06]}>
                  <mesh material={m.trim} position={[0, 0.33, 0]}>
                    <cylinderGeometry args={[0.011, 0.014, 0.66, 8]} />
                  </mesh>
                  <mesh material={m.trim} position={[0, 0.67, 0]}>
                    <sphereGeometry args={[0.022, 12, 8]} />
                  </mesh>
                </group>
              </group>
            ))}
          </group>
        </group>

        {/* ── Arms ── */}
        {([-1, 1] as const).map((side) => (
          <group key={side} ref={side === 1 ? armL : armR} position={[side * 0.62, 1.94, 0]} rotation={[0, 0, side * 0.15]}>
            <mesh material={m.shell} scale={[1, 0.95, 1]}>
              <sphereGeometry args={[0.2, 32, 20]} />
            </mesh>
            <mesh material={m.joint} position={[0, -0.26, 0]}>
              <cylinderGeometry args={[0.075, 0.07, 0.3, 18]} />
            </mesh>
            {[-0.18, -0.26, -0.34].map((y) => (
              <mesh key={y} material={m.trim} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.078, 0.013, 8, 24]} />
              </mesh>
            ))}
            <group ref={side === 1 ? foreL : foreR} position={[0, -0.43, 0]} rotation={[-0.16, 0, 0]}>
              <mesh material={m.joint}>
                <sphereGeometry args={[0.09, 20, 14]} />
              </mesh>
              <mesh geometry={forearm.geometry} material={mats.forearm} rotation={[0, (side * Math.PI) / 2.6, 0]} />
              <mesh material={m.joint} position={[0, -0.5, 0]}>
                <cylinderGeometry args={[0.055, 0.06, 0.07, 16]} />
              </mesh>
              {/* hand: palm faces the body */}
              <group position={[0, -0.6, 0]}>
                <RoundedBox args={[0.085, 0.15, 0.14]} radius={0.03} smoothness={2} material={m.hand} />
                {[-0.044, 0, 0.044].map((z, i) => (
                  <group key={z} position={[-side * 0.006, -0.08, z]} rotation={[0, 0, -side * 0.25]}>
                    <mesh material={m.hand} position={[0, -0.04, 0]}>
                      <capsuleGeometry args={[0.021, 0.06 - i * 0.004, 4, 8]} />
                    </mesh>
                    <mesh material={m.hand} position={[-side * 0.014, -0.12, 0]} rotation={[0, 0, -side * 0.35]}>
                      <capsuleGeometry args={[0.02, 0.045, 4, 8]} />
                    </mesh>
                  </group>
                ))}
                <mesh material={m.hand} position={[-side * 0.03, -0.03, 0.085]} rotation={[0.6, 0, -side * 0.4]}>
                  <capsuleGeometry args={[0.022, 0.06, 4, 8]} />
                </mesh>
              </group>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}
