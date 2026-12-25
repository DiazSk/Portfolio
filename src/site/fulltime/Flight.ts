import type { V3 } from "./Kit3D";
/* How a football really flies. A kick is where it was hit from, how fast, how it spins and one number for the seams; everything after that is worked out.
   Drag falls from about .5 to under .2 once the air round the ball turns rough (near 12 m/s), spin adds drag and bends the path, and a ball with almost no
   spin is pushed about sideways: Goff & Carre 2012, Asai et al 2007, and the wind-tunnel work of Bray, Kerwin, Carre and others. The size of the knuckle push is tuned by eye. */
export type Kick = { p: V3; v: V3; w: V3; seed: number };
export type End = "goal" | "saved" | "post" | "wall" | "wide";
export const GW = 7.32, GH = 2.44, BR = 0.11, HZ = 120, WALL = 9.15;
const K = (0.5 * 1.2 * Math.PI * BR * BR) / 0.43, G = 9.81;
export const cd = (v: number, sp: number) => 0.18 + 0.32 / (1 + Math.exp((v - 10.5) / 1.3)) + 0.33 * Math.min(sp, 0.6), cl = (sp: number) => 0.42 * (1 - Math.exp(-3.6 * sp));
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]), clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), hash = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
/* the pull of the air on a ball, in metres per second squared */
const air = (v: V3, w: V3, t: number, seed: number, knuckle: boolean): V3 => {
  const s = len(v) || 1, W = len(w), sp = (BR * W) / s, D = K * cd(s, sp) * s, L = W > 0.01 ? (K * cl(sp) * s) / W : 0, a: V3 = [-D * v[0] + L * (w[1] * v[2] - w[2] * v[1]), -D * v[1] + L * (w[2] * v[0] - w[0] * v[2]), -D * v[2] + L * (w[0] * v[1] - w[1] * v[0])];
  if (knuckle && sp < 0.1) { const k = K * s * s * 0.15 * (1 - sp / 0.1) * clamp((s - 13) / 6, 0, 1) * Math.min(1, t * 5), f = 0.75 + hash(seed) * 0.7, x = Math.sin(6.283 * (f * t + hash(seed + 1))) + 0.45 * Math.sin(6.283 * (f * 2.3 * t + hash(seed + 2))), y = Math.sin(6.283 * (f * 0.8 * t + hash(seed + 3))); a[0] += k * x; a[1] += k * y * 0.75; }
  return a;
};
/* one tick, middle-point rule. spin dies slowly */
const tick = (p: V3, v: V3, w: V3, t: number, dt: number, seed: number, kn: boolean) => { const a = air(v, w, t, seed, kn), m: V3 = [v[0] + (a[0] * dt) / 2, v[1] + ((a[1] - G) * dt) / 2, v[2] + (a[2] * dt) / 2], b = air(m, w, t + dt / 2, seed, kn); for (let i = 0; i < 3; i++) { p[i] += m[i] * dt; v[i] += (b[i] - (i === 1 ? G : 0)) * dt; w[i] *= 1 - 0.12 * dt; } };
/* where it crosses the line if nobody and nothing gets in the way */
export const cross = (k: Kick, kn = false): { x: number; y: number; t: number; v: number } => { const p = [...k.p] as V3, v = [...k.v] as V3, w = [...k.w] as V3, dt = 1 / 120; let t = 0; while (p[2] > 0 && t < 4) { tick(p, v, w, t, dt, k.seed, kn); t += dt; } return { x: p[0], y: p[1], t, v: len(v) }; };
/* the kick that lands on a point: aim, look where it goes, correct, repeat. curl is spin about the upright axis, dip is topspin */
export const solve = (x: number, z: number, tx: number, ty: number, speed: number, curl: number, dip: number, seed: number, loft = 0): Kick => {
  let yaw = Math.atan2(tx - x, z), up = 0.12 + loft; const run = Math.hypot(tx - x, z) || 1, make = (): Kick => { const c = Math.cos(up), f: V3 = [Math.sin(yaw), 0, -Math.cos(yaw)]; return { p: [x, BR, z], v: [f[0] * c * speed, Math.sin(up) * speed, f[2] * c * speed], w: [f[2] * dip, curl, -f[0] * dip], seed }; };
  for (let i = 0; i < 12; i++) { const q = cross(make()); yaw += clamp((tx - q.x) / run, -0.2, 0.2); up += clamp((ty - q.y) / run, -0.12, 0.12) * 0.9; up = clamp(up, 0.01, 0.8); } return make();
};
/* the wall: shoulder to shoulder, ten yards away, covering the near post */
export const wallAt = (x: number, z: number): V3[] => { const near = x > 0 ? 1 : -1, tx = near * (Math.abs(x) < 1.5 ? 1.2 : 1.9), d = Math.hypot(tx - x, z), f: V3 = [(tx - x) / d, 0, -z / d], n = z > 30 ? 3 : z > 24 ? 4 : 5; return Array.from({ length: n }, (_, i) => { const o = (i - (n - 1) / 2) * 0.54; return [x + f[0] * WALL - f[2] * o, 0, z + f[2] * WALL + f[0] * o]; }); };
export const JUMP = { from: -0.03, len: 0.62, h: 0.46 }, lift = (t: number, i = 0) => { const s = (t - JUMP.from - i * 0.018) / JUMP.len; return s > 0 && s < 1 ? JUMP.h * 4 * s * (1 - s) : 0; };
export type Flight = { k: Kick; end: End; n: number; path: Float32Array; hitAt: number; x: number; y: number; t: number; speed: number; far: number; bend: number; keep: { react: number; x0: number; x: number; y: number; at: number; leave: boolean }; who: number };
/* the whole story of one kick, played through before the first frame of it is shown */
export const fly = (k: Kick, men = true): Flight => {
  const p = [...k.p] as V3, v = [...k.v] as V3, w = [...k.w] as V3, dt = 1 / 240, out: number[] = [p[0], p[1], p[2]], wall = men ? wallAt(k.p[0], k.p[2]) : [], x0 = k.p[0] > 0 ? -0.55 : 0.55, react = 0.27, far = Math.hypot(k.p[0], k.p[2]);
  let end: End | "" = "", t = 0, hitAt = 0, who = -1, guess = { x: 0, y: 1, t: 9 }, late = guess, seen = false, sure = false, cx = 0, cy = 0, tc = 0, hand = { x: x0, y: 1, at: 1 }, leave = false;
  while (t < 3.4) {
    const was = p[2]; tick(p, v, w, t, dt, k.seed, true); t += dt;
    if (p[1] < BR && v[1] < 0) { p[1] = BR; v[1] *= -0.58; v[0] *= 0.82; v[2] *= 0.82; w[0] *= 0.5; w[1] *= 0.5; w[2] *= 0.5; }
    if (!end) {
      wall.forEach((m, i) => { const y = lift(t, i), d = Math.hypot(p[0] - m[0], p[2] - m[2]); if (!end && d < 0.33 && p[1] > y - 0.02 && p[1] < y + 1.86) { end = "wall"; who = i; hitAt = t; const s = len(v) * 0.22; v[0] = ((p[0] - m[0]) / d) * s; v[2] = Math.abs(v[2]) * 0.24; v[1] = 1.8 + Math.abs(v[1]) * 0.3; w[0] = w[1] = w[2] = 0; } });
      /* he sees most of the spin the moment it is struck and nearly all of it on a second look; what no keeper can read is the wobble of a ball that has none */
      const read = (e: number) => { const q: Kick = { p: [...p] as V3, v: [...v] as V3, w: [w[0] * e, w[1] * e, w[2] * e], seed: 0 }, c = cross(q); return { x: c.x, y: Math.max(0.15, c.y), t: t + c.t }; };
      if (!seen && t >= react) { seen = true; guess = late = read(0.72); } if (seen && !sure && guess.t - t < 0.34) { sure = true; late = read(0.94); }
      if (p[2] <= 0 && was > 0) {
        tc = t; cx = p[0]; cy = p[1]; const tx = guess.x + (late.x - guess.x) * 0.7, ty = guess.y + (late.y - guess.y) * 0.75, go = Math.max(0, tc - react - 0.1), high = clamp((ty - 1.7) / 0.8, 0, 1); leave = Math.abs(tx) > GW / 2 + 0.75 || ty > GH + 0.6;
        /* how far a big man gets: his own arm span, then a step and a spring. never past his own posts, because that is where the goal stops */
        const room = 0.5 + 1.7 * go * (1 - 0.12 * high), dx = clamp(clamp(tx, -GW / 2 + 0.12, GW / 2 - 0.12) - x0, -room, room), stretch = Math.abs(tx - x0) > room; hand = { x: leave ? x0 + clamp(tx - x0, -0.5, 0.5) : x0 + dx, y: clamp(ty, 0.18, 2.38), at: tc };
        const side = Math.abs(Math.abs(cx) - GW / 2 - 0.06), top = Math.abs(cy - GH - 0.06), inside = Math.abs(cx) < GW / 2 && cy < GH, miss = Math.hypot(cx - hand.x, (cy - hand.y) * 0.9);
        if ((side < 0.16 && cy < GH + 0.17) || (top < 0.16 && Math.abs(cx) < GW / 2 + 0.17)) { end = "post"; hitAt = t; const by = side < 0.16 ? 1 : 0; v[2] = Math.abs(v[2]) * 0.55; if (by) v[0] += Math.sign(cx) * (Math.abs(cx) - GW / 2 - 0.06) * 60; else v[1] = (cy - GH - 0.06) * 70; }
        else if (!inside) { end = "wide"; hitAt = t; }
        else if (miss < (stretch ? 0.3 : 0.4) || (Math.abs(cx - x0) < 0.5 && Math.abs(dx) < 0.8)) { end = "saved"; hitAt = t; const s = Math.sign(cx || 1); hand.x = cx; hand.y = cy; v[0] = s * (3.4 + Math.abs(v[0]) * 0.3); v[1] = 1.2 + cy * 0.9; v[2] = 2.6; w[0] = w[1] = w[2] = 0; }
        else { end = "goal"; hitAt = t; }
      }
    } else if (end === "goal") { /* the net gives, then hangs on to it */
      const back = -1.95 + (clamp(p[1], 0, GH) / GH) * 1.0; if (p[2] < back) { v[2] += (back - p[2]) * 260 * dt; const q = Math.exp(-dt * 9); v[0] *= q; v[1] *= q; v[2] *= q; } if (Math.abs(p[0]) > GW / 2 - 0.12) { p[0] = Math.sign(p[0]) * (GW / 2 - 0.12); v[0] *= -0.2; } if (p[1] > GH - 0.12 && p[2] > -1) { p[1] = GH - 0.12; v[1] *= -0.2; } if (t > hitAt + 0.12 && p[2] > -0.85) { p[2] = -0.85; v[2] = Math.min(v[2], 0); } }
    if (Math.round(t * 240) % 2 === 0) out.push(p[0], p[1], p[2]); if (!end && t > 3.2) { end = "wide"; hitAt = t; }
  }
  if (!tc) hand = { x: clamp(guess.x, -1.4, 1.4) * 0.5 + x0 * 0.5, y: 1, at: Math.max(hitAt + 0.3, 0.8) };
  const straight = cross({ ...k, w: [k.w[0], 0, k.w[2]], seed: 0 });
  return { k, end: end || "wide", n: out.length / 3, path: new Float32Array(out), hitAt, x: cx, y: cy, t: tc || hitAt, speed: len(k.v) * 3.6, far, bend: tc ? cx - straight.x : 0, keep: { react, x0, x: hand.x, y: hand.y, at: hand.at, leave: leave || !tc }, who };
};
