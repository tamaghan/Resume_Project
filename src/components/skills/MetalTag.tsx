"use client";

import { useGallery } from "@/components/gallery/GalleryContext";
import type { Tag } from "./tags";
import styles from "./skills.module.scss";

const SPARKLES = 5;

interface MetalTagProps {
  tag: Tag;
  // Only the first of the looping copies can be reached with a keyboard.
  reachable: boolean;
}

export function MetalTag({ tag: { label, Icon, opens, href }, reachable }: MetalTagProps) {
  const { enter } = useGallery();
  const tabIndex = reachable ? undefined : -1;
  const face = (
    <span className={styles.tag}>
      <span className={styles.icon}><Icon /></span>
      {label}
    </span>
  );

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={`${styles.metal} ${styles.silver} ${styles.pop}`} tabIndex={tabIndex}>
        {face}
      </a>
    );
  }
  return (
    <button type="button" className={`${styles.metal} ${styles.gold} ${styles.pop}`} onClick={() => opens && enter(opens)} tabIndex={tabIndex}>
      {face}
      {Array.from({ length: SPARKLES }, (_, i) => <i key={i} className={styles.sparkle} aria-hidden />)}
    </button>
  );
}
