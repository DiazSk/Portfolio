import { useEffect } from "react";
import Lenis from "lenis";
import { shapeWheel, LERP } from "./glide-physics.js";

/* THE PAGE'S ONE SCROLL ENGINE: Lenis, the library Lando Norris's site runs on. Every section reads the native scroll
   position; only Lenis moves it. On a fine pointer the wheel is smoothed, shaped first by glide-physics.js so slow
   scrolling is untouched and fast scrolling is held to a medium pace. Touch, keys and the scrollbar stay native.
   Sections steer it through `glide`: to() glides to a position. */
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

let lenis: Lenis | null = null;

export const glide = {
  to: (y: number) => {
    if (lenis) lenis.scrollTo(y, { lerp: LERP });
    else window.scrollTo({ top: y, behavior: "smooth" });
  },
  /* be there now: stops any glide under way, so nothing pulls the page off the spot */
  jump: (y: number) => {
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo({ top: y, behavior: "instant" });
  },
  /* true while Lenis is easing the page: a section that eases its own scrub skips it, or the two stack up and lag */
  get smooth() {
    return !!lenis;
  },
};

export function useGlide() {
  useEffect(() => {
    if (reducedMotion() || !matchMedia("(pointer: fine)").matches) return;
    const l = new Lenis({
      lerp: LERP,
      smoothWheel: true,
      /* shape each wheel step before Lenis applies it: soften flicks, keep the target close */
      virtualScroll: data => {
        if (data.event.defaultPrevented) return false; /* the darkroom and the open menu keep their own wheel */
        if (data.event.type.includes("wheel")) {
          data.deltaY = shapeWheel(data.deltaY, l.targetScroll - l.animatedScroll, window.innerHeight);
        }
        return true;
      },
    });
    lenis = l;
    let raf = requestAnimationFrame(function frame(t) {
      l.raf(t);
      raf = requestAnimationFrame(frame);
    });
    return () => {
      cancelAnimationFrame(raf);
      l.destroy();
      lenis = null;
    };
  }, []);
}
