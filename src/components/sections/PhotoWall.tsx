"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { Photo } from "@/data/resume";
import styles from "./photoWall.module.scss";

const LIFTED = { opacity: 0, scale: 1.3, y: -24 };
const PLACED = { opacity: 1, scale: 1, y: 0 };

interface PhotoWallProps {
  photos: Photo[];
  layout?: "column" | "mini" | "row" | "cluster";
  // For prints stuck to something that appears by itself: they wait for this, then for the delay.
  // Without it, each one lands as it scrolls into view.
  ready?: boolean;
  delay?: number;
}

// Instax prints under magnets, or screenshots in browser windows. Picking one brings it to the front, straight and large.
export function PhotoWall({ photos, layout, ready, delay = 0.15 }: PhotoWallProps) {
  const ref = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    if (open === null) return;
    const onPointer = (e: PointerEvent) => {
      const onPhoto = e.target instanceof Element && e.target.closest("button");
      if (!onPhoto || !ref.current?.contains(onPhoto)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className={styles.wall}>
      <ul
        ref={ref}
        className={`${styles.board} ${open !== null ? styles.picked : ""}`}
        data-layout={layout ?? photos.length}
      >
        {photos.map(({ src, width, alt, caption, shape }, i) => (
          <li key={src} className={`${styles.spot} ${styles[shape]} ${open === i ? styles.open : ""}`}>
            <motion.button
              type="button"
              className={styles.print}
              aria-expanded={open === i}
              onClick={() => setOpen(open === i ? null : i)}
              onBlur={() => setOpen((now) => (now === i ? null : now))}
              initial={LIFTED}
              animate={ready ? PLACED : undefined}
              whileInView={ready === undefined ? PLACED : undefined}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ type: "spring", stiffness: 260, damping: 20, delay: delay + i * 0.13 }}
            >
              {shape === "window" && <span className={styles.bar} aria-hidden><span>{caption}</span></span>}
              <img
                src={src}
                srcSet={`${src.replace(".webp", "-sm.webp")} ${shape === "window" ? 640 : Math.min(480, width - 1)}w, ${src} ${width}w`}
                sizes="auto, 320px"
                alt={alt}
                loading="lazy"
                decoding="async"
                draggable={false}
              />
              {shape !== "window" && (
                <>
                  <span className={styles.caption}>{caption}</span>
                  <span className={styles.magnet} aria-hidden />
                </>
              )}
            </motion.button>
          </li>
        ))}
      </ul>
    </div>
  );
}
