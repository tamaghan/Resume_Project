"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { ROWS } from "./tags";

// Roughly how long, in milliseconds, a row takes to slow down or pick up again.
const GLIDE_MS = 220;

const PATH = { transform: ["translate3d(-50%, 0, 0)", "translate3d(0, 0, 0)"] };

// Drifts the rows. The browser moves them by itself, off the main thread; code only runs to ease a row
// to a stop under the cursor and back, as pausing it outright would jerk when the cursor crosses quickly.
export function useDrift(ref: RefObject<HTMLDivElement | null>) {
  const onScreen = useInView(ref);
  const reduceMotion = useReducedMotion();
  // Outlives the effect, so a row picks up where it was when it comes back on screen.
  const along = useRef(ROWS.map(({ startAt = 0 }) => startAt));

  useEffect(() => {
    const rows = ref.current;
    if (!rows || !onScreen || reduceMotion) return;

    const stops = Array.from(rows.querySelectorAll<HTMLElement>("[data-track]"), (track, i) => {
      const duration = ROWS[i].seconds * 1000;
      const drift = track.animate(PATH, { duration, iterations: Infinity });
      drift.currentTime = along.current[i] * duration;
      let frame = 0;

      const glide = () => {
        cancelAnimationFrame(frame);
        const target = track.matches(":hover, :has(:focus-visible)") ? 0 : 1;
        let before = performance.now();
        frame = requestAnimationFrame(function ease(now) {
          const gap = (target - drift.playbackRate) * Math.exp(-Math.max(now - before, 0) / GLIDE_MS);
          before = now;
          const there = Math.abs(gap) < 0.01;
          drift.playbackRate = there ? target : target - gap;
          if (!there) frame = requestAnimationFrame(ease);
        });
      };

      // Tabbing can land on a tag that has drifted out of view, so its row slides to show it.
      const onFocus = ({ target }: FocusEvent) => {
        glide();
        if (!(target instanceof HTMLElement) || !target.matches(":focus-visible")) return;
        const tag = target.getBoundingClientRect();
        const off = tag.left + tag.width / 2 - window.innerWidth / 2;
        const now = (Number(drift.currentTime) / duration) % 1;
        drift.currentTime = Math.min(Math.max(now - off / (track.offsetWidth / 2), 0), 0.999) * duration;
      };

      const events = new AbortController();
      const { signal } = events;
      track.addEventListener("mouseenter", glide, { signal });
      track.addEventListener("mouseleave", glide, { signal });
      track.addEventListener("focusin", onFocus, { signal });
      track.addEventListener("focusout", glide, { signal });

      return () => {
        events.abort();
        cancelAnimationFrame(frame);
        along.current[i] = (Number(drift.currentTime) / duration) % 1;
        drift.cancel();
      };
    });
    return () => stops.forEach((stop) => stop());
  }, [ref, onScreen, reduceMotion]);
}
