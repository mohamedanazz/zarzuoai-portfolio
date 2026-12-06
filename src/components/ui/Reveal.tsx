"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "li" | "article";
};

/**
 * Plain wrapper. Sections no longer fade in one by one — the robot travelling
 * through the page is the single piece of ambient motion.
 */
export function Reveal({ children, className, as = "div" }: Props) {
  const Comp = as;
  return <Comp className={className}>{children}</Comp>;
}

export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
