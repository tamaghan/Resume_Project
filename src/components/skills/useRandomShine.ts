"use client";

import { useEffect, type RefObject } from "react";
import { useInView, useReducedMotion } from "framer-motion";

const SHINE_MS = 1300;
const SHINE_GAP_MS = { min: 350, max: 1100 };

// Sweeps a glint over a random visible tag, at random intervals, like a foil trading card.
export function useRandomShine(ref: RefObject<HTMLDivElement | null>) {
  const onScreen = useInView(ref);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const rows = ref.current;
    if (!rows || !onScreen || reduceMotion) return;
    const tags = Array.from(rows.querySelectorAll<HTMLElement>("[data-tag]"));
    let last: HTMLElement | undefined;
    let timer: ReturnType<typeof setTimeout>;

    const shine = () => {
      const { left, width } = rows.getBoundingClientRect();
      const candidates = tags.filter((tag) => {
        const box = tag.getBoundingClientRect();
        const centre = (box.left + box.width / 2 - left) / width;
        return tag !== last && centre > 0.12 && centre < 0.88;
      });
      last = candidates[Math.floor(Math.random() * candidates.length)];
      last?.animate(
        { transform: ["translateX(-100%)", "translateX(100%)"] },
        { duration: SHINE_MS, easing: "cubic-bezier(0.4, 0, 0.3, 1)", pseudoElement: "::after" },
      );
      schedule();
    };
    const schedule = () => {
      const { min, max } = SHINE_GAP_MS;
      timer = setTimeout(shine, min + Math.random() * (max - min));
    };

    schedule();
    return () => clearTimeout(timer);
  }, [ref, onScreen, reduceMotion]);
}
