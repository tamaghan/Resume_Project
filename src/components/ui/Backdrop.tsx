"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { isHandheld, paced, whenIdle } from "./device";
import { createLava } from "./lava";
import { heroCoversPage } from "./pageLayout";
import { easeTones, tonesInView } from "./tones";
import styles from "./backdrop.module.scss";

// Every glass surface re-blurs whenever this changes, and wax this slow looks the same at a low rate.
const QUALITY = {
  desktop: { fps: 30, scale: 2 },
  handheld: { fps: 15, scale: 4 },
};
const STILL_AT = 21;
// Softens the change when a nav link flies past several sections at once.
const TONE_EASE_MS = 450;

interface BackdropProps {
  live?: boolean;
  // The one behind the whole page, which rests while the hero hides it.
  behindHero?: boolean;
}

export function Backdrop({ live = true, behindHero = false }: BackdropProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const lava = useRef<ReturnType<typeof createLava>>(undefined);
  const still = useReducedMotion();

  // Built ahead of time, because compiling it as it comes into view would make the scroll stutter.
  useEffect(() => whenIdle(() => {
    if (ref.current && lava.current === undefined) {
      lava.current = createLava(ref.current, QUALITY[isHandheld() ? "handheld" : "desktop"].scale);
    }
  }), []);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !live) return;
    const { fps, scale } = QUALITY[isHandheld() ? "handheld" : "desktop"];
    const root = document.documentElement;
    const inherited = getComputedStyle(canvas);
    let dark = root.classList.contains("dark") ? 1 : 0;
    let tones = tonesInView(dark);
    let last = 0;

    return paced(fps, (now) => {
      if (behindHero && heroCoversPage()) {
        last = 0;
        return;
      }
      if (lava.current === undefined) lava.current = createLava(canvas, scale);
      const passed = last ? now - last : Infinity;
      const step = Math.min(1, passed / 500);
      last = now;
      const goal = root.classList.contains("dark") ? 1 : 0;
      dark += Math.max(-step, Math.min(step, goal - dark));
      tones = easeTones(tones, tonesInView(dark), 1 - Math.exp(-passed / TONE_EASE_MS));
      lava.current?.({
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
    });
  }, [live, still, behindHero]);

  return (
    <div className={styles.backdrop} aria-hidden>
      <canvas ref={ref} />
    </div>
  );
}
