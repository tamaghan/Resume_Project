"use client";

import { useRef, type CSSProperties, type FocusEvent, type ReactNode } from "react";
import { motion, useInView, useReducedMotion, useTransform, type MotionValue } from "framer-motion";
import type { Palette } from "./silk";
import styles from "./projects.module.scss";

interface FolderProps {
  name: string;
  palette: Palette;
  index: number;
  position: MotionValue<number>;
  covered: boolean;
  className?: string;
  onOpen: () => void;
  onFocus: (e: FocusEvent<HTMLElement>) => void;
  children: (live: boolean) => ReactNode;
}

export function Folder({ name, palette, index, position, covered, className = "", onOpen, onFocus, children }: FolderProps) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { margin: "10% 0px" });
  const still = useReducedMotion();
  const depth = useTransform(position, (p) => (still ? 0 : Math.min(Math.max(p - index, 0), 4)));
  const scale = useTransform(depth, (d) => 1 - d * 0.03);
  const shade = useTransform(depth, [0, 1, 4], [0, 0.28, 0.5]);
  // Sharp until the next folder is clearly on its way, so a small scroll while reading changes nothing.
  const softness = useTransform(depth, [0.12, 0.7], [0, 5]);
  const defocus = useTransform(softness, (px) => (px < 0.1 ? "none" : `blur(${px.toFixed(1)}px)`));
  const [from, to, glow] = palette;

  return (
    <li
      ref={ref}
      className={`${styles.slot} ${covered ? styles.covered : ""} ${className}`}
      style={{ "--i": index, "--from": from, "--to": to, "--glow": glow } as CSSProperties}
      onFocus={onFocus}
    >
      <motion.article className={styles.panel} style={{ scale }}>
        <button type="button" className={styles.tab} onClick={onOpen} aria-label={`Open the ${name} folder`}>
          {name}
        </button>
        {children(inView && !covered)}
        <motion.span className={styles.haze} style={{ backdropFilter: defocus, WebkitBackdropFilter: defocus }} aria-hidden />
        <motion.span className={styles.shade} style={{ opacity: shade }} aria-hidden />
      </motion.article>
    </li>
  );
}
