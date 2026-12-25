export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/* is this element within a screen of the viewport? An IntersectionObserver keeps the answer, so per-frame loops can
   skip all DOM work while their section is far away. Reading layout every frame just to learn "off screen" is what
   made a dozen loops force a dozen style and layout passes per frame. */
export function nearScreen(el: Element) {
  const state = { on: true };
  const io = new IntersectionObserver(([e]) => { state.on = e.isIntersecting; }, { rootMargin: "100% 0px 100% 0px" });
  io.observe(el);
  return { state, stop: () => io.disconnect() };
}
