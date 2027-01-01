interface Place {
  top: number;
  height: number;
}

let places = new WeakMap<Element, Place>();
const followers = new Set<() => void>();
let watching = false;

function watchPage() {
  if (watching) return;
  watching = true;
  const tell = () => followers.forEach((follower) => follower());
  const remeasure = () => {
    places = new WeakMap();
    tell();
  };
  window.addEventListener("scroll", tell, { passive: true });
  window.addEventListener("resize", remeasure);
  new ResizeObserver(remeasure).observe(document.body);
}

// Where an element is on the page, wherever it is scrolled to. Remembered until the page changes size,
// because measuring it on every frame or scroll makes the browser redo its layout each time.
export function placeOf(element: Element): Place {
  watchPage();
  let place = places.get(element);
  if (!place) {
    const { top, height } = element.getBoundingClientRect();
    place = { top: top + window.scrollY, height };
    places.set(element, place);
  }
  return place;
}

export function placeOnPage(id: string): Place | undefined {
  const element = document.getElementById(id);
  return element ? placeOf(element) : undefined;
}

// Runs now, and again whenever the page scrolls or changes size. Returns a function that stops it.
export function followPage(follower: () => void): () => void {
  watchPage();
  followers.add(follower);
  follower();
  return () => { followers.delete(follower); };
}

// The hero covers the whole window until the laptop's display has become the About section.
// Says so a little early, so what is behind it is ready by the time it shows.
export function heroCoversPage(): boolean {
  const about = placeOnPage("about");
  return about !== undefined && window.scrollY < about.top * 0.9;
}
