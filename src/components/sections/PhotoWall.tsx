"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { Photo } from "@/data/resume";
import styles from "./photoWall.module.scss";

// Instax prints under magnets, or screenshots in browser windows. Picking one brings it to the front, straight and large.
export function PhotoWall({ photos, layout }: { photos: Photo[]; layout?: "column" | "mini" }) {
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
        {photos.map(({ src, alt, caption, shape }, i) => (
          <li key={src} className={`${styles.spot} ${styles[shape]} ${open === i ? styles.open : ""}`}>
            <motion.button
              type="button"
              className={styles.print}
              aria-expanded={open === i}
              onClick={() => setOpen(open === i ? null : i)}
              onBlur={() => setOpen((now) => (now === i ? null : now))}
              initial={{ opacity: 0, scale: 1.3, y: -24 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.15 + i * 0.13 }}
            >
              {shape === "window" && <span className={styles.bar} aria-hidden><span>{caption}</span></span>}
              <img src={src} alt={alt} loading="lazy" draggable={false} />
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
