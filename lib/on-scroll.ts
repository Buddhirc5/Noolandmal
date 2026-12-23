/**
 * Runs `update` once per frame while `el` is near the screen, and not at all when it
 * isn't, so long pages with several scroll effects stay smooth on phones.
 */
export function whileOnScreen(el: Element, update: () => void): () => void {
  let raf = 0;
  let near = false;
  const tick = () => {
    raf = 0;
    update();
  };
  const queue = () => {
    if (near && !raf) raf = requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(
    ([e]) => {
      near = e.isIntersecting;
      queue();
    },
    { rootMargin: "20% 0px" },
  );
  io.observe(el);
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  return () => {
    io.disconnect();
    cancelAnimationFrame(raf);
    window.removeEventListener("scroll", queue);
    window.removeEventListener("resize", queue);
  };
}
