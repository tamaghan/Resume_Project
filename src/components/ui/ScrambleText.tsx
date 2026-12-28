"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import styles from "./scramble.module.scss";

const GLYPHS = "!<>-_/[]{}=+*^?#$%&@01";
const TICK_MS = 45;
const CHURN_MS = 450;
const PER_LETTER_MS = 85;

const randomGlyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

export type ScramblePhase = "idle" | "churn" | "decode";

interface ScrambleTextProps {
  text: string;
  phase: ScramblePhase;
  delay?: number;
}

// Churns random glyphs until told to decode, then settles left to right.
// Replays each time the text leaves the screen and comes back.
export function ScrambleText({ text, phase, delay = 0 }: ScrambleTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const onScreen = useInView(ref);
  const [settled, setSettled] = useState(text.length);
  const [glyphs, setGlyphs] = useState<string[]>([]);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!onScreen || reduceMotion || phase === "idle") {
      setSettled(text.length);
      return;
    }
    const startedAt = performance.now();
    const tick = () => {
      const elapsed = performance.now() - startedAt - CHURN_MS - delay;
      const count = phase === "decode" ? Math.max(0, Math.floor(elapsed / PER_LETTER_MS)) : 0;
      setSettled(count);
      setGlyphs(Array.from(text, randomGlyph));
      if (count >= text.length) clearInterval(timer);
    };
    const timer = setInterval(tick, TICK_MS);
    tick();
    return () => clearInterval(timer);
  }, [onScreen, phase, reduceMotion, text, delay]);

  return (
    <span ref={ref} className={styles.scramble}>
      <span className={styles.srOnly}>{text}</span>
      <span aria-hidden>
        {Array.from(text, (char, i) => {
          const hidden = i >= settled && char !== " ";
          return (
            <span
              key={i}
              className={hidden ? styles.scrambled : undefined}
              data-glyph={hidden ? glyphs[i] : undefined}
            >
              {char}
            </span>
          );
        })}
      </span>
    </span>
  );
}
