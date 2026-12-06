"use client";

import { ContactShadows, Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Component, Suspense, useMemo, useRef, useState, type ReactNode } from "react";
import { robotStore } from "@/lib/robot-store";
import * as THREE from "three";
import { RobotModel } from "./RobotModel";
import { RobotGLB } from "./RobotGLB";

/** Shifts the subject horizontally by a fraction of the visible width (keeps it centred in its column). */
function Offset({ fraction, children }: { fraction: number; children: ReactNode }) {
  const width = useThree((s) => s.viewport.width);
  return <group position-x={width * fraction}>{children}</group>;
}

/** Turns the robot (and its shadow) by the drag angle; after release it coasts and slows down. */
function SpinGroup({ calm, children }: { calm: boolean; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null!);
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20);
    const s = robotStore.get().spin;
    if (!s.dragging) {
      if (calm) s.velocity = 0; // reduced motion: it turns only while you drag
      s.angle += s.velocity * dt;
      s.velocity *= Math.exp(-2.2 * dt);
      if (Math.abs(s.velocity) < 0.01) s.velocity = 0;
    }
    ref.current.rotation.y = s.angle;
  });
  return <group ref={ref}>{children}</group>;
}

function Placement({ journey, calm, offsetX, children, shadow }: { journey: boolean; calm: boolean; offsetX: number; children: ReactNode; shadow?: ReactNode }) {
  return journey ? (
    <JourneyRig calm={calm} shadow={shadow}>{children}</JourneyRig>
  ) : (
    <Offset fraction={offsetX}>
      <SpinGroup calm={calm}>{children}{shadow}</SpinGroup>
    </Offset>
  );
}

const TAU = Math.PI * 2;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // easeInOutCubic
const bump = (t: number) => Math.sin(Math.PI * t); // 0 → 1 → 0

/**
 * Journey mode: places the robot where the page wants it (screen-space target from the store,
 * tweened by GSAP) and plays the travel move for the current section.
 * Structure: outer (position, scale) → pivot at the robot's centre (flips/spins) → model offset to feet.
 */
function JourneyRig({ calm, children, shadow }: { calm: boolean; children: ReactNode; shadow?: ReactNode }) {
  const outer = useRef<THREE.Group>(null!);
  const pivot = useRef<THREE.Group>(null!);
  const shadowRef = useRef<THREE.Group>(null!);
  const focus = useMemo(() => new THREE.Vector3(0, 1.62, 0), []);
  const t = useRef(0);
  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20);
    t.current += dt;
    const j = robotStore.get().journey;
    const vp = state.viewport.getCurrentViewport(state.camera, focus);
    const toWorldX = (fx: number) => (fx - 0.5) * vp.width;
    const toWorldY = (fy: number) => 1.62 + (0.5 - fy) * vp.height; // robot centre
    const H = 3.3 * j.s; // robot height in world units at this scale

    let x = toWorldX(j.x);
    let y = toWorldY(j.y);
    let scale = j.s;
    let rx = 0, ry = 0, rz = 0; // extra rotation around the robot's centre
    let lean = 0;

    if (j.moving && !calm) {
      const p = j.p;
      const e = ease(p);
      const fromX = toWorldX(j.fromX), toX = toWorldX(j.toX);
      const fromY = toWorldY(j.fromY), toY = toWorldY(j.toY);
      const offBottom = 1.62 - vp.height / 2 - H; // fully below the screen
      const offTop = 1.62 + vp.height / 2 + H; // fully above the screen
      switch (j.move) {
        case "hop": // a run of small bouncing hops, leaning into the direction of travel
          y += Math.abs(Math.sin(p * Math.PI * 5)) * 0.32 * H;
          ry = j.dir * 0.7;
          lean = -j.dir * 0.14 * Math.min(1, bump(p) * 3);
          break;
        case "flip": // one high arc with a backflip
          y += bump(p) * 0.9 * H;
          rx = -TAU * e;
          break;
        case "cartwheel": // rolls sideways across the page
          y += bump(p) * 0.35 * H;
          rz = -(j.dir || 1) * TAU * e;
          break;
        case "spin": // glides with a pirouette
          y += bump(p) * 0.25 * H;
          ry = TAU * 2 * e;
          break;
        case "dive": // sinks out of the bottom, rises in at the new spot
          if (p < 0.5) { const k = ease(p * 2); x = fromX; y = fromY + (offBottom - fromY) * k; rz = -0.25 * k; }
          else { const k = ease((p - 0.5) * 2); x = toX; y = offBottom + (toY - offBottom) * k; rz = 0.25 * (1 - k); }
          break;
        case "rocket": // blasts off the top, lands from above at the new spot
          if (p < 0.5) { const k = Math.pow(p * 2, 2); x = fromX; y = fromY + (offTop - fromY) * k; lean = -j.dir * 0.3 * k; }
          else { const k = ease((p - 0.5) * 2); x = toX; y = offTop + (toY - offTop) * k; lean = j.dir * 0.2 * (1 - k); }
          break;
        case "teleport": // shrinks away spinning, reappears growing at the new spot
          if (p < 0.5) { x = fromX; y = fromY; scale = j.s * (1 - ease(p * 2)); }
          else { x = toX; y = toY; scale = j.s * ease((p - 0.5) * 2); }
          ry = TAU * 3 * e;
          break;
      }
    }

    const g = outer.current;
    g.position.set(x, y, 0);
    g.scale.setScalar(Math.max(0.0001, scale));
    const pv = pivot.current;
    pv.rotation.x = rx;
    pv.rotation.z = rz + lean;
    const targetY = j.rot + ry;
    if (j.moving && !calm && (j.move === "spin" || j.move === "teleport")) {
      pv.rotation.y = targetY; // driven directly; whole turns end facing the same way
    } else {
      // Wrap to the nearest equivalent angle so finished turns never unwind.
      pv.rotation.y = targetY + THREE.MathUtils.euclideanModulo(pv.rotation.y - targetY + Math.PI, TAU) - Math.PI;
      pv.rotation.y = THREE.MathUtils.damp(pv.rotation.y, targetY, 5, dt);
    }
    if (shadowRef.current) shadowRef.current.visible = !j.moving;
  });
  return (
    <group ref={outer}>
      <group position={[0, -1.65, 0]} ref={shadowRef}>{shadow}</group>
      <group ref={pivot}>
        <group position={[0, -1.65, 0]}>{children}</group>
      </group>
    </group>
  );
}

/** If the GLB fails to load or parse, fall back to the procedural robot. */
class ModelBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("[mascot] GLB failed to load, using procedural robot.", error);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

type Props = {
  /** Pause rendering when the hero is off-screen. */
  active: boolean;
  reducedMotion: boolean;
  lowPower: boolean;
  /** URL of the Meshy GLB, when present. */
  modelUrl?: string;
  /** Horizontal offset as a fraction of canvas width (canvas may bleed beyond its column). */
  offsetX?: number;
  /** "journey": full-screen fixed layer, robot travels through sections. */
  mode?: "inline" | "journey";
  onReady?: () => void;
};

/**
 * The mascot's stage. Kept separate from the page so it can be code-split
 * and loaded only after first paint.
 */
export default function RobotScene({ active, reducedMotion, lowPower, modelUrl, offsetX = 0, mode = "inline", onReady }: Props) {
  const [dpr, setDpr] = useState<number>(lowPower ? 1 : 1.5);
  const journey = mode === "journey";
  const maxDpr = lowPower ? 1.25 : journey ? 1.5 : 2;

  return (
    <Canvas
      dpr={dpr}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 1.75, 9.2], fov: 28, near: 0.1, far: 50 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl, camera }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        camera.lookAt(0, 1.62, 0);
        onReady?.();
      }}
      aria-hidden="true"
      // In journey mode the canvas ignores the pointer (the page stays fully clickable);
      // R3F listens on <body> instead, so hovering/clicking the robot still works.
      {...(journey ? { eventSource: document.body, eventPrefix: "client" as const } : {})}
      style={journey ? { pointerEvents: "none" } : { touchAction: "pan-y" }}
    >
      <PerformanceMonitor
        onIncline={() => setDpr((d) => Math.min(maxDpr, d + 0.25))}
        onDecline={() => setDpr((d) => Math.max(1, d - 0.25))}
      />

      <ambientLight intensity={0.25} />
      <directionalLight position={[-4, 6, 5]} intensity={2.2} color="#ffffff" />
      {/* cool rim lights to separate the silhouette from the dark backdrop */}
      <directionalLight position={[5, 3, -4]} intensity={2.4} color="#5cc8ff" />
      <directionalLight position={[-5, 2, -3]} intensity={1.4} color="#3b6bff" />

      <Suspense fallback={null}>
        {/* Procedural studio reflections — no HDR file to download. */}
        <Environment resolution={lowPower ? 64 : 256} frames={1}>
          <Lightformer form="rect" intensity={3} position={[0, 5, 2]} scale={[8, 2, 1]} rotation-x={Math.PI / 2} />
          <Lightformer form="rect" intensity={2} position={[-5, 1.5, 1]} scale={[2, 6, 1]} rotation-y={Math.PI / 2} />
          <Lightformer form="rect" intensity={1.2} color="#7fd8ff" position={[5, 1.5, -1]} scale={[2, 6, 1]} rotation-y={-Math.PI / 2} />
          <Lightformer form="ring" intensity={1.5} color="#3b6bff" position={[0, 2, -6]} scale={3} />
        </Environment>

        <Placement
          journey={journey}
          calm={reducedMotion}
          offsetX={offsetX}
          shadow={!lowPower && (
            <ContactShadows position={[0, 0.001, 0]} opacity={0.65} scale={4.5} blur={2.6} far={1.6} resolution={256} frames={1} color="#000000" />
          )}
        >
          {modelUrl ? (
            <ModelBoundary fallback={<RobotModel reducedMotion={reducedMotion} />}>
              <RobotGLB url={modelUrl} reducedMotion={reducedMotion} />
            </ModelBoundary>
          ) : (
            <RobotModel reducedMotion={reducedMotion} />
          )}
        </Placement>
      </Suspense>
    </Canvas>
  );
}
