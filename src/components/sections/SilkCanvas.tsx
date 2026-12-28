"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { isHandheld, paced } from "@/components/ui/device";
import { paintSilk, type Palette } from "./silk";

export function SilkCanvas({ palette, seed, live }: { palette: Palette; seed: number; live: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !live) return;
    const handheld = isHandheld();
    const draw = (now: number) => paintSilk(canvas, palette, seed, now / 1000, handheld ? 0.5 : 1);
    if (still) {
      draw(0);
      return;
    }
    return paced(handheld ? 20 : 30, draw);
  }, [palette, seed, live, still]);

  return <canvas ref={ref} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} aria-hidden />;
}
