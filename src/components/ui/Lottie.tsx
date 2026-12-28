"use client";

import type { SyntheticEvent } from "react";

type LottiePlayer = HTMLElement & {
  setDirection?: (dir: 1 | -1) => void;
  play?: () => void;
};

function playInside(e: SyntheticEvent<HTMLElement>, direction: 1 | -1) {
  const player = e.currentTarget.querySelector<LottiePlayer>("lottie-player");
  player?.setDirection?.(direction);
  player?.play?.();
}

export const lottieHover = {
  onMouseEnter: (e: SyntheticEvent<HTMLElement>) => playInside(e, 1),
  onMouseLeave: (e: SyntheticEvent<HTMLElement>) => playInside(e, -1),
  onFocus: (e: SyntheticEvent<HTMLElement>) => playInside(e, 1),
  onBlur: (e: SyntheticEvent<HTMLElement>) => playInside(e, -1),
};
