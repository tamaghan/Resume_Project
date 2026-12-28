"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

type Direction = "left" | "right" | "up" | "zoom";

const HIDDEN: Record<Direction, { x?: number; y?: number; scale?: number }> = {
  left: { x: 90 },
  right: { x: -90 },
  up: { y: 48 },
  zoom: { scale: 0.7 },
};

interface RevealProps {
  children: ReactNode;
  from?: Direction;
  delay?: number;
  className?: string;
  // Called as it starts to appear, before the delay.
  onReveal?: () => void;
}

// Named after the AOS effects v1 used: "left" slides leftwards into place, like fade-left.
export function Reveal({ children, from = "up", delay = 0, className, onReveal }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, ...HIDDEN[from] }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      onViewportEnter={onReveal}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
