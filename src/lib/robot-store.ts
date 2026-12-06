"use client";

import { useSyncExternalStore } from "react";

/**
 * Minimal external store for the mascot's interaction state.
 * UI anywhere on the page can nudge the robot without prop drilling
 * or re-rendering the 3D scene (the scene reads it inside useFrame).
 */
export type RobotMood = "idle" | "attentive" | "happy" | "wave";

/** How the robot travels to a section. */
export type JourneyMove = "hop" | "flip" | "cartwheel" | "dive" | "rocket" | "teleport" | "spin";

/**
 * Where the travelling robot should be, in screen terms.
 * x/y: robot centre as a fraction of the viewport; s: scale (1 = hero size); rot: extra yaw.
 * While moving, the rig plays `move` using progress p (0..1) between (fromX, fromY) and (toX, toY);
 * dir is the horizontal travel direction.
 */
export type Journey = {
  x: number; y: number; s: number; rot: number;
  moving: boolean; dir: number; move: JourneyMove; p: number;
  fromX: number; fromY: number; toX: number; toY: number;
};

/**
 * 360° drag-to-spin. angle in radians; velocity in rad/s keeps it turning after release;
 * moved marks a drag (so releasing it doesn't count as a click/wave).
 */
export type Spin = { angle: number; velocity: number; dragging: boolean; moved: boolean };

type State = { mood: RobotMood; /** 0..1 hero scroll progress (inline mode) */ scroll: number; journey: Journey; spin: Spin };

const state: State = {
  mood: "idle",
  scroll: 0,
  spin: { angle: 0, velocity: 0, dragging: false, moved: false },
  journey: { x: 0.7, y: 0.53, s: 0.95, rot: 0, moving: false, dir: 0, move: "hop", p: 1, fromX: 0.7, fromY: 0.53, toX: 0.7, toY: 0.53 },
};
const listeners = new Set<() => void>();
let waveTimer: ReturnType<typeof setTimeout> | undefined;

export const robotStore = {
  get: () => state,
  setMood(mood: RobotMood) {
    if (state.mood === mood) return;
    // A wave plays once, then the robot settles into a happy face.
    if (state.mood === "wave" && mood !== "wave") return;
    state.mood = mood;
    if (mood === "wave") {
      clearTimeout(waveTimer);
      waveTimer = setTimeout(() => {
        state.mood = "happy";
        listeners.forEach((l) => l());
        waveTimer = setTimeout(() => robotStore.setMood("idle"), 1600);
      }, 2200);
    }
    listeners.forEach((l) => l());
  },
  setScroll(v: number) {
    state.scroll = v;
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
};

export function useRobotMood() {
  return useSyncExternalStore(robotStore.subscribe, () => state.mood, () => "idle" as RobotMood);
}

/** Props to spread onto a CTA so hovering/focusing it makes the robot pay attention. */
export const attentiveProps = {
  onPointerEnter: () => robotStore.setMood("attentive"),
  onPointerLeave: () => robotStore.setMood("idle"),
  onFocus: () => robotStore.setMood("attentive"),
  onBlur: () => robotStore.setMood("idle"),
};
