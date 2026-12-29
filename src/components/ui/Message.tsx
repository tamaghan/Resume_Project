import type { ReactNode } from "react";
import styles from "./message.module.scss";

interface MessageProps {
  // Starts typing as this turns on; the message follows.
  live: boolean;
  fromRight?: boolean;
  className?: string;
  children: ReactNode;
}

export function Message({ live, fromRight = false, className = "", children }: MessageProps) {
  return (
    <span className={`${styles.thread} ${live ? styles.live : ""} ${fromRight ? styles.fromRight : ""} ${className}`}>
      <span className={`${styles.bubble} ${styles.typing}`} aria-hidden><i /><i /><i /></span>
      <span className={`${styles.bubble} ${styles.message}`}>{children}</span>
    </span>
  );
}
