"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { animate, cancelFrame, frame, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { ThemeIcon } from "./ThemeIcon";
import styles from "./pullCord.module.scss";

const LENGTH = 34;
const MAX_PULL = 34;
const MAX_LEAN = 32;
const TAP_SLOP = 6;

const SWING = { type: "spring", stiffness: 42, damping: 1.7, restDelta: 0.05, restSpeed: 0.5 } as const;
const RECOIL = { type: "spring", stiffness: 420, damping: 13 } as const;

const line = (lead: number, tail: number, length: number) => {
  const x = -Math.sin(tail) * length;
  const y = Math.cos(tail) * length;
  const bendX = -Math.sin(lead) * length * 0.55;
  const bendY = Math.cos(lead) * length * 0.55;
  return { x, y, d: `M0 0Q${bendX} ${bendY} ${x} ${y}` };
};
const REST = line(0, 0, LENGTH);

interface PullCordProps {
  onPull: () => void;
  hidden: boolean;
}

export function PullCord({ onPull, hidden }: PullCordProps) {
  const lineRef = useRef<SVGPathElement>(null);
  const handleRef = useRef<HTMLButtonElement>(null);
  const grab = useRef<{ x: number; y: number } | null>(null);
  const dragged = useRef(false);
  const side = useRef(1);
  const still = useReducedMotion();

  const swing = useMotionValue(0);
  // The handle trails the line a little, which is what bends it.
  const trail = useSpring(swing, { stiffness: 260, damping: 16 });
  const pull = useMotionValue(0);

  useEffect(() => {
    const draw = () => {
      const lead = (swing.get() * Math.PI) / 180;
      const tail = (trail.get() * Math.PI) / 180;
      const { x, y, d } = line(lead, tail, LENGTH + pull.get());
      lineRef.current?.setAttribute("d", d);
      if (handleRef.current) handleRef.current.style.transform = `translate(${x}px, ${y}px) rotate(${trail.get()}deg)`;
    };
    // Once a frame, however many of them moved.
    const redraw = () => frame.render(draw);
    const stops = [swing, trail, pull].map((value) => value.on("change", redraw));
    return () => {
      stops.forEach((stop) => stop());
      cancelFrame(draw);
    };
  }, [swing, trail, pull]);

  useEffect(() => {
    if (still) return;
    const settle = animate(swing, 0, { ...SWING, velocity: 90, delay: 0.7 });
    return () => settle.stop();
  }, [still, swing]);

  const letGo = () => {
    animate(pull, 0, RECOIL);
    side.current *= -1;
    animate(swing, 0, { ...SWING, velocity: side.current * (150 + Math.random() * 50) });
  };

  const tug = () => {
    if (still) {
      onPull();
      return;
    }
    animate(pull, 16, {
      duration: 0.13,
      ease: "easeOut",
      onComplete: () => {
        onPull();
        letGo();
      },
    });
  };

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    grab.current = { x: e.clientX, y: e.clientY };
    dragged.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (!grab.current || still) return;
    const dx = e.clientX - grab.current.x;
    const dy = e.clientY - grab.current.y;
    if (!dragged.current && Math.hypot(dx, dy) < TAP_SLOP) return;
    dragged.current = true;
    pull.stop();
    swing.stop();
    pull.set(Math.min(MAX_PULL, Math.max(0, dy)));
    const lean = (Math.atan2(-dx, LENGTH + Math.max(0, dy)) * 180) / Math.PI;
    swing.set(Math.max(-MAX_LEAN, Math.min(MAX_LEAN, lean)));
  };

  const onPointerEnd = () => {
    if (!grab.current) return;
    grab.current = null;
    if (!dragged.current) return;
    if (pull.get() > MAX_PULL * 0.4) onPull();
    letGo();
  };

  // Some browsers follow a drag with a click, which would switch the light straight back.
  const onClick = () => {
    if (dragged.current) dragged.current = false;
    else tug();
  };

  return (
    <div className={`${styles.cord} ${hidden ? styles.hidden : ""}`} inert={hidden}>
      <svg width="1" height="1" aria-hidden>
        <path ref={lineRef} d={REST.d} className={styles.line} />
      </svg>
      <button
        ref={handleRef}
        className={styles.handle}
        style={{ transform: `translate(${REST.x}px, ${REST.y}px)` }}
        type="button"
        aria-label="Toggle dark mode"
        onClick={onClick}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
      >
        <span className={styles.glass}>
          <ThemeIcon id="cord-bite" size={19} />
        </span>
      </button>
    </div>
  );
}
