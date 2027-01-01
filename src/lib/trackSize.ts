// Keeps an element's size at hand, so a drawing loop never has to make the browser lay out the page for it.
export function trackSize(element: Element): { width: number; height: number; stop: () => void } {
  const size = { width: element.clientWidth, height: element.clientHeight, stop: () => observer.disconnect() };
  const observer = new ResizeObserver(() => {
    size.width = element.clientWidth;
    size.height = element.clientHeight;
  });
  observer.observe(element);
  return size;
}
