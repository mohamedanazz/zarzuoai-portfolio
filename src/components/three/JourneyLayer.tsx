"use client";

import { useRobotMode } from "@/lib/use-robot-mode";
import { RobotJourney } from "./RobotJourney";

/** Mounts the page-wide travelling robot on desktop only. */
export function JourneyLayer() {
  return useRobotMode() === "journey" ? <RobotJourney /> : null;
}
