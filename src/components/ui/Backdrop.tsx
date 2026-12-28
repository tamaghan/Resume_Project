"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { createLava } from "./lava";
import { easeTones, tonesInView } from "./tones";
import styles from "./backdrop.module.scss";

// Every glass surface re-blurs whenever this changes, and wax this slow looks the same at 30 a second.
const FRAME_MS = 1000 / 30;
const STILL_AT = 21;
// Softens the change when a nav link flies past several sections at once.
const TONE_EASE_MS = 450;

export function Backdrop({ live = true }: { live?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !live) return;
    const paint = createLava(canvas);
    if (!paint) return;
    const root = document.documentElement;
    const inherited = getComputedStyle(canvas);
    let dark = root.classList.contains("dark") ? 1 : 0;
    let tones = tonesInView(dark);
    let last = 0;
    let request = 0;

    const draw = (now: number) => {
      request = requestAnimationFrame(draw);
      if (now - last < FRAME_MS - 2) return;
      const passed = last ? now - last : Infinity;
      const step = Math.min(1, passed / 500);
      last = now;
      const goal = root.classList.contains("dark") ? 1 : 0;
      dark += Math.max(-step, Math.min(step, goal - dark));
      tones = easeTones(tones, tonesInView(dark), 1 - Math.exp(-passed / TONE_EASE_MS));
      paint({
        width: canvas.clientWidth,
        height: canvas.clientHeight,
        bleedX: parseFloat(inherited.getPropertyValue("--bleed-x")) || 0,
        bleedY: parseFloat(inherited.getPropertyValue("--bleed-y")) || 0,
        windowWidth: window.innerWidth,
        windowHeight: window.innerHeight,
        seconds: still ? STILL_AT : now / 1000,
        dark,
        tones,
      });
    };
    request = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(request);
  }, [live, still]);

  return (
    <div className={styles.backdrop} aria-hidden>
      <canvas ref={ref} />
    </div>
  );
}
