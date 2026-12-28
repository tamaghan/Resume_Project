interface Place {
  top: number;
  height: number;
}

const places = new Map<string, Place>();
let watching = false;

function forgetOnResize() {
  if (watching) return;
  watching = true;
  const forget = () => places.clear();
  window.addEventListener("resize", forget);
  new ResizeObserver(forget).observe(document.body);
}

// Where an element is on the page, wherever it is scrolled to. Remembered until the page changes size,
// because measuring it on every frame or scroll makes the browser redo its layout each time.
export function placeOnPage(id: string): Place | undefined {
  forgetOnResize();
  let place = places.get(id);
  if (!place) {
    const element = document.getElementById(id);
    if (!element) return undefined;
    const { top, height } = element.getBoundingClientRect();
    place = { top: top + window.scrollY, height };
    places.set(id, place);
  }
  return place;
}

// The hero covers the whole window until the laptop's display has become the About section.
// Says so a little early, so what is behind it is ready by the time it shows.
export function heroCoversPage(): boolean {
  const about = placeOnPage("about");
  return about !== undefined && window.scrollY < about.top * 0.9;
}
