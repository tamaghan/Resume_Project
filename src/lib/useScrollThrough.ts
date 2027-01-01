"use client";

import { useEffect, type RefObject } from "react";
import { useMotionValue, type MotionValue } from "framer-motion";
import { followPage, placeOf } from "./pageLayout";

// A moment in the scroll: when a line across the element (0 its top, 1 its bottom) meets a line across
// the window (likewise).
type Meeting = readonly [onElement: number, onWindow: number];

// From the element first showing at the bottom of the window until it has left at the top.
const ENTERS: Meeting = [0, 1];
const LEAVES: Meeting = [1, 0];

// How far the page has scrolled between two such moments, from 0 to 1. Framer Motion's own useScroll
// measures its target again on every scroll, which adds up with this many of them on one page.
export function useScrollThrough(
  ref: RefObject<HTMLElement | null>,
  [startOn, startAt]: Meeting = ENTERS,
  [endOn, endAt]: Meeting = LEAVES,
): MotionValue<number> {
  const progress = useMotionValue(0);

  useEffect(() => followPage(() => {
    if (!ref.current) return;
    const { top, height } = placeOf(ref.current);
    const start = top + startOn * height - startAt * window.innerHeight;
    const end = top + endOn * height - endAt * window.innerHeight;
    progress.set(Math.min(Math.max((window.scrollY - start) / (end - start || 1), 0), 1));
  }), [ref, progress, startOn, startAt, endOn, endAt]);

  return progress;
}
