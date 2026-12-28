// Phones and tablets, which run hot long before they run slow. Matches the tablet_landscape mixin.
export const isHandheld = () => window.matchMedia("(max-width: 950px), (pointer: coarse)").matches;

// Runs once the page has loaded and the browser has nothing better to do. Returns a cancel function.
export function whenIdle(run: () => void): () => void {
  let cancel = () => {};
  const queue = () => {
    // Safari has no requestIdleCallback.
    if (typeof window.requestIdleCallback !== "function") {
      const timer = setTimeout(run, 200);
      cancel = () => clearTimeout(timer);
      return;
    }
    const request = window.requestIdleCallback(run, { timeout: 1500 });
    cancel = () => window.cancelIdleCallback(request);
  };
  if (document.readyState === "complete") queue();
  else {
    window.addEventListener("load", queue, { once: true });
    cancel = () => window.removeEventListener("load", queue);
  }
  return () => cancel();
}

// Calls draw at most fps times a second, and sleeps in between instead of waking every frame.
export function paced(fps: number, draw: (now: number) => void): () => void {
  let frame = 0;
  let timer: ReturnType<typeof setTimeout>;
  const tick = (now: number) => {
    draw(now);
    // Wakes a little early, so the next screen refresh is never missed.
    timer = setTimeout(() => { frame = requestAnimationFrame(tick); }, 1000 / fps - 12);
  };
  frame = requestAnimationFrame(tick);
  return () => {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
  };
}
