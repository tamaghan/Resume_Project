"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { paintSilk, type Palette } from "./silk";

export function SilkCanvas({ palette, seed, live }: { palette: Palette; seed: number; live: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !live) return;
    let frame = 0;
    const draw = (now: number) => {
      paintSilk(canvas, palette, seed, still ? 0 : now / 1000);
      if (!still) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [palette, seed, live, still]);

  return <canvas ref={ref} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} aria-hidden />;
}
