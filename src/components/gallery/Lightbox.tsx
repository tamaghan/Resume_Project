"use client";

import { useLayoutEffect, useRef, type KeyboardEvent, type MouseEvent } from "react";
import { motion } from "framer-motion";
import { FaChevronLeft, FaChevronRight, FaTimes } from "react-icons/fa";
import type { Artwork } from "@/data/gallery";
import styles from "./lightbox.module.scss";

interface LightboxProps {
  works: Artwork[];
  index: number;
  onStep: (index: number) => void;
  onClose: () => void;
}

export function Lightbox({ works, index, onStep, onClose }: LightboxProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const art = works[index];

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    // Closing it while it is still on the page is what hands focus back to the painting.
    return () => dialog?.close();
  }, []);

  const step = (by: number) => onStep((index + by + works.length) % works.length);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  };

  const onClick = (e: MouseEvent) => {
    if (!(e.target as HTMLElement).closest("button, img")) onClose();
  };

  return (
    <dialog
      ref={ref}
      className={styles.lightbox}
      aria-label={art.title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={onKeyDown}
      onClick={onClick}
    >
      <motion.figure
        key={art.file}
        className={styles.work}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <img src={`/images/art/${art.file}.webp`} alt={art.alt} width={art.width} height={art.height} />
        <figcaption>
          {art.title}
          <span>{index + 1} / {works.length}</span>
        </figcaption>
      </motion.figure>
      <button type="button" className={`${styles.control} ${styles.previous}`} onClick={() => step(-1)} aria-label="Previous"><FaChevronLeft aria-hidden /></button>
      <button type="button" className={`${styles.control} ${styles.next}`} onClick={() => step(1)} aria-label="Next"><FaChevronRight aria-hidden /></button>
      <button type="button" className={`${styles.control} ${styles.close}`} onClick={onClose} aria-label="Close"><FaTimes aria-hidden /></button>
    </dialog>
  );
}
