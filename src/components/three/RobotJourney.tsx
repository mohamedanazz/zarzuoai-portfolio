"use client";

import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useState } from "react";
import { robotStore, type Journey, type JourneyMove, type RobotMood } from "@/lib/robot-store";
import { mascot } from "@/lib/site";
import { checkModel, isLowPower, whenIdle } from "./env";

gsap.registerPlugin(ScrollTrigger);

const RobotScene = dynamic(() => import("./RobotScene"), { ssr: false, loading: () => null });

/**
 * The robot's route through the page. Each stop is a section id; the robot travels there
 * when the section crosses the middle of the viewport, using that stop's move.
 * side: which page margin it stands in (1 = right, -1 = left); y: vertical position (0..1).
 */
type Stop = { id: string; hero?: boolean; side?: 1 | -1; y?: number; mood?: RobotMood; move: JourneyMove; duration: number };
const ROUTE: Stop[] = [
  { id: "top", hero: true, move: "spin", duration: 1.4 },
  { id: "approach", side: 1, y: 0.56, move: "flip", duration: 1.3 },
  { id: "services", side: -1, y: 0.46, move: "cartwheel", duration: 1.5 },
  { id: "work", side: 1, y: 0.6, move: "dive", duration: 1.6 },
  { id: "testimonials", side: -1, y: 0.55, move: "hop", duration: 1.5 },
  { id: "process", side: -1, y: 0.62, move: "teleport", duration: 1.2 },
  { id: "about", side: 1, y: 0.58, move: "rocket", duration: 1.7 },
  { id: "stack", side: -1, y: 0.5, move: "spin", duration: 1.4 },
  { id: "faq", side: 1, y: 0.56, move: "hop", duration: 1.5 },
  { id: "contact", side: -1, y: 0.56, move: "flip", duration: 1.4, mood: "wave" },
];

const CONTENT_MAX = 1216; // container-page max width (76rem)
const HEIGHT_PER_SCALE = 0.72; // robot height as a share of viewport height at scale 1
const WIDTH_RATIO = 0.62; // robot width / height (arms included, measured from the hero render)
const CONTAINER_PAD = 32; // container-page inline padding at ≥640px

type Pose = Pick<Journey, "x" | "y" | "s" | "rot">;

function poseFor(stop: Stop): Pose {
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  if (stop.hero) {
    const anchor = document.querySelector<HTMLElement>("[data-robot-anchor]");
    if (anchor) {
      const r = anchor.getBoundingClientRect();
      const top = r.top + window.scrollY; // hero pose is defined for the top of the page
      return {
        x: (r.left + r.width / 2) / vw,
        y: (top + r.height / 2) / vh,
        s: Math.min(1, (0.84 * r.height) / (HEIGHT_PER_SCALE * vh)),
        rot: 0,
      };
    }
  }

  // Stand in the page margin, as large as the margin allows.
  // The gutter between the window edge and the text column.
  const margin = (vw - Math.min(vw, CONTENT_MAX)) / 2 + CONTAINER_PAD;
  const fitScale = (margin * 0.82) / (WIDTH_RATIO * HEIGHT_PER_SCALE * vh);
  const side = stop.side ?? 1;
  if (fitScale >= 0.2) {
    const s = Math.min(0.42, fitScale);
    const x = side > 0 ? 1 - margin / 2 / vw : margin / 2 / vw;
    return { x, y: stop.y ?? 0.55, s, rot: -side * 0.8 }; // turn toward the content
  }
  // Narrow desktop: a small companion in the bottom-right corner.
  const s = 0.22;
  const w = WIDTH_RATIO * HEIGHT_PER_SCALE * vh * s;
  return { x: 1 - (w / 2 + 24) / vw, y: 0.84, s, rot: -0.45 };
}

export function RobotJourney() {
  const [mount, setMount] = useState(false);
  const [ready, setReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [lowPower, setLowPower] = useState(false);
  const [modelUrl, setModelUrl] = useState<string | undefined>();

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    setLowPower(isLowPower());
    let cancelled = false;
    const cancelIdle = whenIdle(async () => {
      const url = await checkModel(mascot.modelUrl);
      if (cancelled) return;
      setModelUrl(url);
      setMount(true);
    });
    return () => {
      cancelled = true;
      cancelIdle();
      mq.removeEventListener("change", onChange);
    };
  }, []);

  // Route: one ScrollTrigger per section; entering a section sends the robot there.
  useEffect(() => {
    const j = robotStore.get().journey;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let current = ROUTE[0];

    const go = (stop: Stop, instant = false) => {
      current = stop;
      const pose = poseFor(stop);
      if (instant || calm) {
        gsap.killTweensOf(j);
        Object.assign(j, pose, { moving: false });
        if (stop.mood) robotStore.setMood(stop.mood);
        return;
      }
      const dx = pose.x - j.x;
      gsap.killTweensOf(j);
      Object.assign(j, {
        moving: true,
        move: stop.move,
        p: 0,
        dir: Math.abs(dx) > 0.02 ? Math.sign(dx) : 0,
        fromX: j.x, fromY: j.y, toX: pose.x, toY: pose.y,
      });
      gsap.to(j, { ...pose, duration: stop.duration, ease: "power2.inOut" });
      // Move progress runs linearly; each move applies its own easing in the rig.
      gsap.to(j, {
        p: 1,
        duration: stop.duration,
        ease: "none",
        onComplete: () => {
          j.moving = false;
          if (stop.mood) robotStore.setMood(stop.mood);
        },
      });
    };

    go(ROUTE[0], true);

    const triggers = ROUTE.map((stop) => {
      const el = document.getElementById(stop.id);
      if (!el) return null;
      return ScrollTrigger.create({
        trigger: el,
        start: "top 55%",
        end: "bottom 55%",
        onToggle: (self) => {
          if (self.isActive && stop !== current) go(stop);
        },
      });
    });

    const onResize = () => go(current, true);
    window.addEventListener("resize", onResize);
    return () => {
      triggers.forEach((t) => t?.kill());
      window.removeEventListener("resize", onResize);
      gsap.killTweensOf(j);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-30 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}
    >
      {mount && (
        <RobotScene
          mode="journey"
          active
          reducedMotion={reducedMotion}
          lowPower={lowPower}
          modelUrl={modelUrl}
          onReady={() => setReady(true)}
        />
      )}
    </div>
  );
}
