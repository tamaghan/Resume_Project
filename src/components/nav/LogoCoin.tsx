"use client";

import { useEffect, useRef, useState } from "react";
import { useAnimate, useReducedMotion } from "framer-motion";
import { Logo } from "@/components/ui/Logo";
import styles from "./nav.module.scss";

const TURN_EVERY_MS = 5000;

interface LogoCoinProps {
  // Turns back to the logo and stays there.
  resting: boolean;
}

export function LogoCoin({ resting }: LogoCoinProps) {
  const [coin, animate] = useAnimate<HTMLSpanElement>();
  // Half turns so far. It only counts up, so the coin always spins the same way; odd shows the photo.
  const [turns, setTurns] = useState(0);
  const drawn = useRef(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (resting || reduceMotion) {
      setTurns((n) => n + (n % 2));
      return;
    }
    const timer = setInterval(() => setTurns((n) => n + 1), TURN_EVERY_MS);
    return () => clearInterval(timer);
  }, [resting, reduceMotion]);

  useEffect(() => {
    if (drawn.current === turns) return;
    drawn.current = turns;
    animate(coin.current, { rotateY: turns * 180 }, { type: "spring", stiffness: 90, damping: 13 });
    animate(coin.current, { y: [0, -3, 0], scale: [1, 1.14, 1] }, { duration: 0.8, ease: "easeInOut" });
  }, [turns, animate, coin]);

  return (
    <span className={styles.coinStage}>
      <span ref={coin} className={styles.coin}>
        <span className={styles.mark}><Logo size={34} /></span>
        <span className={`${styles.face} ${turns % 2 ? styles.landed : ""}`}>
          <img src="/images/portrait-sm.webp" alt="" width={160} height={160} />
        </span>
      </span>
    </span>
  );
}
