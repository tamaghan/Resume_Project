"use client";

import { useEffect, useRef, type SyntheticEvent } from "react";
import type { AnimationItem } from "lottie-web";
import { whenIdle } from "@/lib/device";

const players = new WeakMap<Element, AnimationItem>();

interface LottieProps {
  src: string;
  speed?: number;
  // Plays round and round while it is on screen. Otherwise it waits for lottieHover.
  loop?: boolean;
}

export function Lottie({ src, speed = 1, loop = false }: LottieProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    let gone = false;
    let onScreen = false;
    let cancelLoad: (() => void) | undefined;

    const load = async () => {
      const { default: lottie } = await import("lottie-web/build/player/lottie_light");
      if (gone) return;
      const player = lottie.loadAnimation({ container: box, renderer: "svg", loop, autoplay: loop && onScreen, path: src });
      player.setSpeed(speed);
      // Draws the frames it was made with, not extra ones in between.
      player.setSubframe(false);
      players.set(box, player);
    };

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen && !cancelLoad) cancelLoad = whenIdle(load);
      if (!loop) return;
      if (onScreen) players.get(box)?.play();
      else players.get(box)?.pause();
    });
    observer.observe(box);

    return () => {
      gone = true;
      cancelLoad?.();
      observer.disconnect();
      players.get(box)?.destroy();
      players.delete(box);
    };
  }, [src, speed, loop]);

  return <span ref={ref} data-lottie />;
}

function playInside(e: SyntheticEvent<HTMLElement>, direction: 1 | -1) {
  const box = e.currentTarget.querySelector("[data-lottie]");
  const player = box && players.get(box);
  if (!player) return;
  player.setDirection(direction);
  player.play();
}

export const lottieHover = {
  onMouseEnter: (e: SyntheticEvent<HTMLElement>) => playInside(e, 1),
  onMouseLeave: (e: SyntheticEvent<HTMLElement>) => playInside(e, -1),
  onFocus: (e: SyntheticEvent<HTMLElement>) => playInside(e, 1),
  onBlur: (e: SyntheticEvent<HTMLElement>) => playInside(e, -1),
};
