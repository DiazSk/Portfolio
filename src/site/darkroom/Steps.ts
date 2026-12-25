import { glide } from "../Scroll";

/* ONE SCROLL, ONE LANDING. The section is one screen tall per stop and pinned. Any wheel flick, swipe or arrow key moves exactly
   one stop, and every move takes the same time, so the distance is never a guess. The scrollbar still works (it follows the
   thumb to the nearest stop), and past the last stop the page's own glide (Scroll.ts) takes over again. Coming back up, a flick
   lands on the last stop instead of sailing past it. */
const TIME = 1.35; /* seconds per move */
type Tween = { p: number; v: number; a: number; c3: number; c4: number; c5: number; t: number; T: number };
export const steps = (el: HTMLElement, stage: HTMLElement, last: number) => {
    const unit = () => stage.offsetHeight || innerHeight, where = () => -el.getBoundingClientRect().top / unit();
  /* a reload or a shared link can start part-way in */
  let target = Math.min(last, Math.max(0, Math.round(where()))), q = target, v = 0, tw: Tween | null = null, seen = where(), idle = 9, far = false;
  const pinned = () => { const s = where(); return s > -.004 && s < last + .004; };
  const sync = () => { glide.jump(el.getBoundingClientRect().top + scrollY + target * unit()); seen = where(); far = false; };
  /* a quintic from wherever it is, at whatever speed it has, to a dead stop: no jolt at either end, even when interrupted */
  const go = (i: number, hold = true) => {
    i = Math.min(last, Math.max(0, i)); if (i !== target || Math.abs(q - i) > .001) {
      target = i; const d = i - q, T = TIME + .3 * Math.max(0, Math.abs(d) - 1), V = v * T, A = Math.abs(V) < .05 ? 6 * d : 0;
      tw = { p: q, v, a: A / T / T, c3: (20 * d - 12 * V - 3 * A) / (2 * T ** 3), c4: (-30 * d + 16 * V + 3 * A) / (2 * T ** 4), c5: (12 * d - 6 * V - A) / (2 * T ** 5), t: 0, T };
    } if (hold) sync();
  };
  /* one gesture: the inertia a trackpad sends after a flick belongs to the flick */
  let lw = 0, avg = 0, sum = 0, used = false, at = -9999;
  const wheel = (e: WheelEvent) => {
    if (e.ctrlKey || !e.deltaY) return; const now = performance.now(), dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1), abs = Math.abs(dy), since = now - at, gap = now - lw;
    const fresh = gap > 150 || (since > 420 && abs > avg * 1.9 && abs > 24); avg = fresh ? abs : avg * .7 + abs * .3; lw = now; if (fresh) { used = false; sum = 0; }
    if (!pinned()) { used = true; return; }
    const dir = dy > 0 ? 1 : -1; if ((dir > 0 ? target === last : target === 0) && !tw && !used) return; /* the way out */
    if (e.cancelable) e.preventDefault(); sum += dy; if (used && abs > 70 && since > TIME * 1000) { used = false; sum = dy; } /* a wheel that is still being turned */
    if (!used && Math.abs(sum) >= 10 && since > 420) { used = true; at = now; sum = 0; go(target + dir); }
  };
  const key = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || !pinned() || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement)?.tagName || "")) return; if (e.key === " " && (e.target as HTMLElement)?.tagName === "BUTTON") return;
    const dir = ["ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !e.shiftKey) ? 1 : ["ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey) ? -1 : 0;
    if (!dir) return; if (document.querySelector(".na-ov")) { e.preventDefault(); return; } /* the menu is over it */
    if (dir > 0 ? target === last : target === 0) return; e.preventDefault(); const now = performance.now(); if (now - at > 300) { at = now; go(target + dir); }
  };
  let ty: [number, number] | null = null;
  const down = (e: PointerEvent) => { ty = e.pointerType === "touch" && pinned() ? [e.clientX, e.clientY] : null; };
  const move = (e: PointerEvent) => { if (!ty) return; const dx = e.clientX - ty[0], dy = ty[1] - e.clientY; if (Math.abs(dy) < 42 || Math.abs(dy) < Math.abs(dx) * 1.2) return; const dir = dy > 0 ? 1 : -1; if (dir > 0 ? target < last : target > 0) go(target + dir); ty = null; };
  const up = () => { ty = null; };
  el.addEventListener("wheel", wheel, { passive: false }); addEventListener("keydown", key); stage.addEventListener("pointerdown", down); stage.addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  let tall = unit(); const ro = new ResizeObserver(() => { if (unit() === tall) return; tall = unit(); if (pinned() || Math.abs(where() - target) < .6) sync(); }); ro.observe(stage);
  return {
    go,
    tick: (dt: number) => {
      const s = where(), back = seen > last + .004 && s <= last + .004 && s > last - 1; idle = Math.abs(s - seen) > .002 ? 0 : idle + dt; seen = s;
      /* somebody moved the page itself: the scrollbar, a link, a finger on the way back in */
      if (s > last + .01) far = true; if (back && performance.now() - lw < 700) { used = true; at = performance.now(); go(last); return q; }
      const off = s - target; if (s < last + .004 || target < last) { if (Math.abs(off) > .55) { far = true; go(Math.round(s), false); } else if (idle > .13 && Math.abs(off) > .003 && s > -.004) { if (Math.abs(off) > .07 && !far) go(target + Math.sign(off)); else sync(); } }
      if (tw) { tw.t = Math.min(tw.T, tw.t + dt); const t = tw.t; q = tw.p + tw.v * t + tw.a * t * t / 2 + tw.c3 * t ** 3 + tw.c4 * t ** 4 + tw.c5 * t ** 5; v = tw.v + tw.a * t + 3 * tw.c3 * t * t + 4 * tw.c4 * t ** 3 + 5 * tw.c5 * t ** 4; if (t >= tw.T) { q = target; v = 0; tw = null; } }
      stage.style.touchAction = target === last && !tw ? "pan-y" : "none"; return q;
    },
    stop: () => { ro.disconnect(); el.removeEventListener("wheel", wheel); removeEventListener("keydown", key); stage.removeEventListener("pointerdown", down); stage.removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); },
  };
};
