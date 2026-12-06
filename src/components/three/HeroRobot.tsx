"use client";

import { useRobotMode } from "@/lib/use-robot-mode";
import { RobotStage } from "./RobotStage";

/**
 * Hero slot for the mascot. On desktop the robot lives in the page-wide journey layer
 * (it starts here and travels through the sections), so this slot only keeps the visor-light glow.
 * On smaller screens, or without WebGL, the robot renders inline here.
 */
export function HeroRobot() {
  const mode = useRobotMode();
  if (mode === "inline") return <RobotStage />;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div className="absolute left-1/2 top-[42%] h-[60%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(47_216_255/0.1),transparent)]" />
    </div>
  );
}
