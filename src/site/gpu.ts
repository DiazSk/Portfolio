/* HOW EVERY 3D SCENE GETS READY. They are built while someone is scrolling through something else, so none of them may hold the page. */

/* hand the page back for one frame: work cut up with this never stalls the scroll for longer than one piece of it */
export const breathe = () => new Promise<void>(r => requestAnimationFrame(() => setTimeout(r)));

/* one at a time, a frame apart: for uploads that would otherwise all land together */
export const queue = () => { let last: Promise<unknown> = Promise.resolve(); return () => (last = last.then(breathe)) as Promise<void>; };

/* Asking a program anything before the driver has finished compiling it stops the page until it has, which on some laptops is a second or
   more. So ask only whether it is finished, once a frame, and let the page run meanwhile. */
export const compiled = async (gl: WebGL2RenderingContext, ps: WebGLProgram[]) => {
  const x = gl.getExtension("KHR_parallel_shader_compile");
  if (x) while (!gl.isContextLost() && !ps.every(p => gl.getProgramParameter(p, x.COMPLETION_STATUS_KHR))) await breathe();
  for (const p of ps) if (!gl.isContextLost() && !gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p));
};

/* The first time a machine ever draws a program, the graphics card stops everything, scrolling included, to prepare it: 400 ms for the desert on a fast
   laptop, and never again after. It cannot be avoided, only moved. This waits until nobody is scrolling, so a scene can draw its first frame out of sight
   while the page is standing still. If they get to the scene without ever stopping, it lets go at once. */
export const rest = (el: Element) => new Promise<void>(r => {
  let t = 0; const done = () => { clearTimeout(t); removeEventListener("scroll", again); r(); };
  const again = () => { clearTimeout(t); if (el.getBoundingClientRect().top < innerHeight) return done(); t = window.setTimeout(done, 160); };
  addEventListener("scroll", again, { passive: true }); again();
});

/* A slow machine gets fewer pixels, never fewer frames. Feed it the time between drawn frames; it calls back with how sharp to be. If fewer pixels
   change nothing, something else is setting the pace (a phone in low-power mode draws at 30 whatever you do), so the sharpness goes back up and stays. */
export const steady = (sharp: (k: number) => void, k = 1) => {
  if (k < 1) sharp(k); let n = 0, sum = 0, slow = 0, was = 0, done = false;
  return (ms: number) => {
    if (done || ms > 400) return; sum += ms; if (++n < 30 && !(sum > 900 && n > 5)) return; const avg = sum / n; n = sum = 0;
    if (was) { const helped = avg < was * .92; was = 0; if (!helped) { done = true; sharp(k /= .7); return; } }
    slow = avg > 21 ? slow + 1 : 0; if (slow > 1 && k > .4) { slow = 0; was = avg; sharp(k *= .7); }
  };
};
