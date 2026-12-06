"use client";

import { useEffect, useState } from "react";
import { mascot } from "./site";

/**
 * Decides how the mascot is presented:
 *  - "journey": desktop with WebGL — one fixed full-screen layer, robot travels through sections
 *  - "inline":  phones/tablets, or no WebGL — robot lives in the hero only (or its static fallback)
 * Starts as "pending" so server and first client render match.
 */
export type RobotMode = "pending" | "journey" | "inline";

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function useRobotMode(): RobotMode {
  const [mode, setMode] = useState<RobotMode>("pending");
  useEffect(() => {
    const webgl = hasWebGL();
    const lg = window.matchMedia("(min-width: 1024px)");
    const update = () => setMode(mascot.travel && webgl && lg.matches ? "journey" : "inline");
    update();
    lg.addEventListener("change", update);
    return () => lg.removeEventListener("change", update);
  }, []);
  return mode;
}
