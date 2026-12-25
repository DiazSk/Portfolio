import { cross, unit as norm, type V3 } from "./Plane";
/* THE TRAFFIC. The coupé from Busted, sculpted from rings of points, in three liveries, and the post van. Nose points down -z.
   One buffer; a wheel's points carry the axle they turn on. */
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const trs = (p: V3, r: V3 = [0, 0, 0], s: V3 = [1, 1, 1]): Float32Array => {
  const [a, b, c] = r.map(Math.cos), [d, e, f] = r.map(Math.sin);
  return new Float32Array([b * c * s[0], (d * e * c + a * f) * s[0], (-a * e * c + d * f) * s[0], 0, -b * f * s[1], (-d * e * f + a * c) * s[1], (a * e * f + d * c) * s[1], 0, e * s[2], -d * b * s[2], a * b * s[2], 0, p[0], p[1], p[2], 1]);
};
/* what a surface is made of: 1 takes the paint and shines, 2 its own colour, 3 glass, 4 chrome, 5 a lamp, 6 a tail light */
const sculpt = () => {
  const t: { p: [V3, V3, V3]; c: V3; m: number; n: V3 }[] = [];
  const tri = (a: V3, b: V3, c: V3, col: V3, m: number) => { const n = cross(sub(b, a), sub(c, a)); if (Math.hypot(...n) > 1e-7) t.push({ p: [a, b, c], c: col, m, n: norm(n) }); };
  const quad = (a: V3, b: V3, c: V3, d: V3, col: V3, m: number) => { tri(a, b, c, col, m); tri(a, c, d, col, m); };
  const me = {
    tri, quad,
    /* skin over a list of closed rings; paint says what each patch is */
    skin(r: V3[][], paint: (i: number, j: number, mid: V3) => [V3, number], caps = 3) { const n = r[0].length; for (let i = 0; i + 1 < r.length; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n, a = r[i][j], b = r[i][k], c = r[i + 1][k], d = r[i + 1][j], [col, m] = paint(i, j, [(a[0] + b[0] + c[0] + d[0]) / 4, (a[1] + b[1] + c[1] + d[1]) / 4, (a[2] + b[2] + c[2] + d[2]) / 4]); quad(a, b, c, d, col, m); }
      for (const [e, g, up] of [[0, caps & 1, 0], [r.length - 1, caps & 2, 1]]) if (g) { const q = r[e], mid = q.reduce((a, b) => add(a, b), [0, 0, 0] as V3).map(v => v / n) as V3, [col, m] = paint(e ? e - 1 : 0, -1, mid); for (let j = 0; j < n; j++) { const a = q[j], b = q[(j + 1) % n]; if (up) tri(mid, a, b, col, m); else tri(mid, b, a, col, m); } } },
    box(at: V3, s: V3, col: V3, m: number, turn: V3 = [0, 0, 0]) { const M = trs(at, turn, s), P = (x: number, y: number, z: number): V3 => [0, 1, 2].map(k => M[k] * x / 2 + M[4 + k] * y / 2 + M[8 + k] * z / 2 + M[12 + k]) as V3, ring = (z: number): V3[] => { const c = 0.9; return [P(-c, -1, z), P(c, -1, z), P(1, -c, z), P(1, c, z), P(c, 1, z), P(-c, 1, z), P(-1, c, z), P(-1, -c, z)]; }; me.skin([ring(-1), ring(1)], () => [col, m]); },
    /* a drum lying along x: wheels, lamps, pipes. steps are [x, radius, colour, material] */
    drum(at: V3, steps: [number, number, V3, number][], seg = 20) { me.skin(steps.map(([x, R]) => Array.from({ length: seg }, (_, j) => { const a = (j / seg) * 6.2832; return [at[0] + x, at[1] + Math.cos(a) * R, at[2] + Math.sin(a) * R] as V3; })), i => [steps[i + 1][2], steps[i + 1][3]]); },
    bake(sharp = 0.72) { const by = new Map<string, V3[]>(), key = (p: V3) => p.map(v => Math.round(v * 500)).join(); for (const f of t) for (const p of f.p) { const k = key(p), l = by.get(k); if (l) l.push(f.n); else by.set(k, [f.n]); } const o = new Float32Array(t.length * 30); let i = 0; for (const f of t) for (const p of f.p) { let n: V3 = [0, 0, 0]; for (const q of by.get(key(p))!) if (q[0] * f.n[0] + q[1] * f.n[1] + q[2] * f.n[2] > sharp) n = add(n, q); o.set([...p, ...norm(n), ...f.c, f.m], i); i += 10; } return o; },
  };
  return me;
};
const INK: V3 = [0.05, 0.047, 0.045], PAP: V3 = [0.955, 0.915, 0.84], GLASS: V3 = [0.055, 0.05, 0.05], STEEL: V3 = [0.62, 0.6, 0.57], W: V3 = [1, 1, 1], LAMP: V3 = [1, 0.95, 0.82], TAIL: V3 = [0.75, 0.09, 0.05], AMBER: V3 = [1, 0.62, 0.25], RED: V3 = [0.86, 0.17, 0.08];
/* one slice through the body, right side then mirrored: [bottom, belt, top] heights and half widths */
const slice = (z: number, yB: number, yS: number, yT: number, wB: number, wS: number, wT: number): V3[] => {
  const h: [number, number][] = [[0, yB], [wB * 0.9, yB], [wB, yB + 0.07], [(wB + wS) / 2 + 0.012, (yB + yS) / 2], [wS, yS - 0.05], [wS * 0.985, yS], [wT, yT - 0.035], [wT * 0.93, yT], [0.4, yT + 0.012], [0.14, yT + 0.018]];
  return [...h, ...h.slice(1).reverse().map(([x, y]) => [-x, y] as [number, number])].map(([x, y]) => [x, y, z]);
};
const disc = (s: ReturnType<typeof sculpt>, c: V3, r: number, col: V3, m: number) => { for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.2832, b = ((k + 1) / 14) * 6.2832; s.tri(c, add(c, [Math.cos(b) * r, Math.sin(b) * r, 0]), add(c, [Math.cos(a) * r, Math.sin(a) * r, 0]), col, m); } };
const coupe = (kind: "coupe" | "striped" | "cab") => {
  const s = sculpt(), hero = kind === "striped", cab = kind === "cab";
  const B = [slice(-2.36, 0.44, 0.66, 0.76, 0.72, 0.8, 0.74), slice(-2.3, 0.34, 0.68, 0.82, 0.84, 0.9, 0.82), slice(-2.05, 0.28, 0.72, 0.89, 0.9, 0.97, 0.88), slice(-1.75, 0.27, 0.74, 0.92, 0.91, 0.99, 0.89), slice(-1, 0.26, 0.73, 0.95, 0.9, 0.955, 0.86), slice(-0.55, 0.26, 0.73, 0.97, 0.9, 0.94, 0.85), slice(0.2, 0.26, 0.74, 0.97, 0.9, 0.94, 0.85), slice(0.8, 0.26, 0.77, 0.98, 0.91, 0.965, 0.87), slice(1.3, 0.27, 0.8, 1, 0.92, 1.0, 0.89), slice(1.75, 0.28, 0.79, 0.99, 0.92, 0.99, 0.88), slice(2.15, 0.32, 0.76, 0.97, 0.88, 0.94, 0.84), slice(2.28, 0.42, 0.74, 0.92, 0.82, 0.88, 0.79)];
  s.skin(B, (i, j, m) => { const a = Math.abs(m[0]); if (hero && j >= 0 && m[1] > 0.8 && a > 0.14 && a < 0.42) return [PAP, 2]; return i < 0 ? [INK, 2] : [W, 1]; });
  /* the cabin: glass all round, a painted roof, thin posts */
  const ring = (y: number, w: number, z0: number, z1: number, r = 0.16): V3[] => [[w, y, z1 - r], [w, y, (z0 + z1) / 2 + 0.2], [w, y, (z0 + z1) / 2 - 0.2], [w, y, z0 + r], [w - r, y, z0], [0.25, y, z0 - 0.05], [-0.25, y, z0 - 0.05], [r - w, y, z0], [-w, y, z0 + r], [-w, y, (z0 + z1) / 2 - 0.2], [-w, y, (z0 + z1) / 2 + 0.2], [-w, y, z1 - r], [r - w, y, z1], [w - r, y, z1]];
  const R = [ring(0.95, 0.83, -0.72, 1.52), ring(1.16, 0.77, -0.36, 1.28), ring(1.37, 0.68, 0.02, 0.98), ring(1.43, 0.6, 0.12, 0.88)];
  s.skin(R, (i, j, m) => { if (i >= 2 || j < 0) return hero && Math.abs(m[0]) > 0.1 && Math.abs(m[0]) < 0.4 && j < 0 ? [W, 1] : [W, 1]; return j === 3 || j === 8 || j === 11 || j === 13 ? [W, 1] : [GLASS, 3]; }, 2);
  if (hero) for (const x of [-0.28, 0.28]) s.box([x, 1.436, 0.5], [0.26, 0.012, 0.74], PAP, 2);
  for (const x of [-1, 1]) {
    /* arches: a dark mouth and a lip of paint around it */
    for (const z of [-1.42, 1.42]) { s.drum([x > 0 ? 0.86 : -1.005, 0.4, z], [[0, 0.0, INK, 2], [0, 0.47, INK, 2], [0.145, 0.47, INK, 2], [0.145, 0, INK, 2]], 22); const lip: V3[][] = []; for (let k = 0; k <= 12; k++) { const a = -1.65 + (k / 12) * 3.3, q = (rr: number, xx: number): V3 => [x * xx, 0.4 + Math.cos(a) * rr, z + Math.sin(a) * rr]; lip.push(x > 0 ? [q(0.46, 0.99), q(0.46, 1.045), q(0.53, 1.03), q(0.56, 0.95)] : [q(0.56, 0.95), q(0.53, 1.03), q(0.46, 1.045), q(0.46, 0.99)]); } s.skin(lip, () => [W, 1]); }
    s.box([x * 0.98, 0.31, 0], [0.08, 0.12, 1.7], INK, 2); s.box([x * 0.93, 1.03, -0.42], [0.2, 0.12, 0.16], hero ? W : INK, hero ? 1 : 2); s.box([x * 0.945, 0.83, 0.36], [0.02, 0.035, 0.18], STEEL, 4);
    for (const q of [0.62, 0.38]) { disc(s, [x * q, 0.665, -2.375], 0.105, LAMP, 5); disc(s, [x * q, 0.665, -2.368], 0.13, STEEL, 4); }
    s.box([x * 0.36, 0.3, 2.3], [0.13, 0.09, 0.16], STEEL, 4);
  }
  s.box([0, 0.665, -2.352], [1.5, 0.27, 0.03], INK, 2); for (let k = 0; k < 4; k++) s.box([0, 0.585 + k * 0.05, -2.372], [0.5, 0.012, 0.02], STEEL, 4);
  s.box([0, 0.42, -2.4], [1.72, 0.13, 0.12], STEEL, 4); s.box([0, 0.46, 2.33], [1.72, 0.13, 0.12], STEEL, 4); s.box([0, 0.75, 2.27], [1.56, 0.17, 0.05], INK, 2); s.box([0, 0.6, 2.32], [0.42, 0.13, 0.03], PAP, 2);
  if (hero) { s.box([0, 1.0, -1.2], [0.56, 0.1, 0.72], W, 1); s.box([0, 1.0, -1.565], [0.46, 0.06, 0.02], INK, 2); s.box([0, 1.2, 2.06], [1.74, 0.045, 0.34], W, 1, [-0.12, 0, 0]); for (const x of [-0.7, 0.7]) s.box([x, 1.09, 2.08], [0.05, 0.22, 0.2], INK, 2); }
  for (const x of [-0.62, -0.36, 0.36, 0.62]) s.box([x, 0.75, 2.3], [0.2, 0.1, 0.03], TAIL, 6);
  /* what you only see close up: door seams, a wiper, a mirror face, an aerial, number plates */
  for (const x of [-1, 1]) { for (const z of [-0.62, 0.62]) s.box([x * 0.948, 0.62, z], [0.012, 0.6, 0.014], INK, 2); s.box([x * 0.93, 1.03, -0.335], [0.15, 0.085, 0.012], STEEL, 4); s.box([x * 0.3, 1.075, -0.545], [0.42, 0.012, 0.02], INK, 2, [0.9, 0, x * 0.12]); s.box([x * 0.72, 0.545, -2.36], [0.2, 0.05, 0.03], AMBER, 2); }
  s.box([0.6, 1.22, 1.85], [0.012, 0.5, 0.012], INK, 2, [-0.2, 0, 0]); s.box([0, 0.42, -2.468], [0.4, 0.11, 0.01], PAP, 2);
  if (cab) { s.box([0, 1.53, 0.42], [0.62, 0.17, 0.24], LAMP, 5); s.box([0, 1.44, 0.42], [0.7, 0.03, 0.3], INK, 2); for (const x of [-1, 1]) for (let i = 0; i < 12; i++) for (const r of [0, 1]) if ((i + r) % 2) s.box([x * 0.985, 0.66 + r * 0.07, -0.92 + i * 0.15], [0.02, 0.07, 0.15], INK, 2); }
  return s;
};
const wheel = () => {
  const s = sculpt(), t: V3 = [0.045, 0.042, 0.04], al: V3 = [0.62, 0.58, 0.52]; s.drum([0, 0, 0], [[-0.14, 0.26, t, 2], [-0.14, 0.37, t, 2], [-0.1, 0.4, t, 2], [0.1, 0.4, t, 2], [0.14, 0.37, t, 2], [0.14, 0.26, t, 2]], 34);
  for (const x of [-1, 1]) { s.drum([x * 0.1, 0, 0], x > 0 ? [[-0.02, 0.0, INK, 2], [0.0, 0.25, INK, 2], [0.045, 0.255, al, 2], [0.045, 0.225, al, 2], [0.0, 0.22, al, 2]] : [[0, 0.22, al, 2], [-0.045, 0.225, al, 2], [-0.045, 0.255, al, 2], [0, 0.25, INK, 2], [0.02, 0, INK, 2]], 30); for (let k = 0; k < 5; k++) { const a = k * 1.2566; s.box([x * 0.147, Math.cos(a) * 0.12, Math.sin(a) * 0.12], [0.03, 0.24, 0.07], al, 2, [a, 0, 0]); } s.box([x * 0.155, 0, 0], [0.04, 0.09, 0.09], al, 2); }
  return s;
};
/* the post van: it carries the other letters */
const van = () => {
  const s = sculpt(), ring = (z: number, a: number, b: number, w: number, r: number): V3[] => ([[0, a], [w - r, a], [w, a + r], [w, (a + b) / 2], [w, b - r], [w - r * 0.3, b - r * 0.3], [w - r, b], [0, b], [r - w, b], [r * 0.3 - w, b - r * 0.3], [-w, b - r], [-w, (a + b) / 2], [-w, a + r], [r - w, a]] as [number, number][]).map(([x, y]) => [x, y, z]);
  s.skin([ring(-2.36, 0.46, 0.98, 0.78, 0.1), ring(-2.28, 0.34, 1.08, 0.88, 0.12), ring(-2.0, 0.28, 1.17, 0.93, 0.12), ring(-1.62, 0.28, 1.26, 0.95, 0.12), ring(-1.1, 0.28, 2.0, 0.95, 0.16), ring(-0.86, 0.28, 2.16, 0.95, 0.16), ring(2.2, 0.28, 2.2, 0.95, 0.16), ring(2.3, 0.4, 2.1, 0.9, 0.14)], (i, j, m) => i === 3 && (j === 6 || j === 7) ? [GLASS, 3] : m[1] < 0.5 && i > 0 ? [INK, 2] : [PAP, 1]);
  for (const x of [-1, 1]) {
    for (const z of [-1.42, 1.42]) s.drum([x > 0 ? 0.83 : -0.975, 0.4, z], [[0, 0, INK, 2], [0, 0.49, INK, 2], [0.145, 0.49, INK, 2], [0.145, 0, INK, 2]], 22);
    s.box([x * 0.953, 1.5, -0.62], [0.02, 0.56, 0.56], GLASS, 3); s.box([x * 0.953, 0.98, 0.66], [0.022, 0.16, 3], RED, 1); s.box([x * 1.06, 1.36, -1.12], [0.16, 0.26, 0.08], INK, 2); s.box([x * 0.953, 1.2, -0.28], [0.014, 1.7, 0.014], INK, 2); s.box([x * 0.96, 1.18, -0.42], [0.02, 0.035, 0.16], STEEL, 4);
    /* an envelope on each side */
    s.box([x * 0.956, 1.6, 0.95], [0.016, 0.74, 1.16], INK, 2); s.box([x * 0.962, 1.6, 0.95], [0.016, 0.67, 1.09], PAP, 2); for (const q of [-1, 1]) s.box([x * 0.972, 1.74, 0.95 + q * 0.265], [0.012, 0.045, 0.66], RED, 2, [q * 0.62, 0, 0]);
    disc(s, [x * 0.6, 0.74, -2.375], 0.13, LAMP, 5); disc(s, [x * 0.6, 0.74, -2.37], 0.165, STEEL, 4); s.box([x * 0.76, 0.98, 2.31], [0.12, 0.3, 0.03], TAIL, 6); s.box([x * 0.3, 1.02, -1.62], [0.5, 0.014, 0.02], INK, 2, [0.9, 0, 0]); s.box([x * 0.42, 1.62, 2.302], [0.5, 0.4, 0.02], GLASS, 3); s.box([x * 0.06, 1.12, 2.32], [0.03, 0.18, 0.03], STEEL, 4);
  }
  s.box([0, 0.44, -2.38], [1.74, 0.15, 0.12], STEEL, 4); s.box([0, 0.42, 2.34], [1.74, 0.13, 0.12], STEEL, 4); s.box([0, 1.2, 2.305], [0.014, 1.6, 0.012], INK, 2); for (let k = 0; k < 4; k++) s.box([0, 0.62 + k * 0.07, -2.372], [0.7, 0.025, 0.02], INK, 2); s.box([0, 0.62, 2.325], [0.42, 0.12, 0.02], PAP, 2);
  return s;
};
/* one model per turn of the event loop, so building them never holds up a scroll */
const breathe = () => new Promise(r => setTimeout(r, 24));
export const cars = async () => { const w = wheel().bake(), all: number[][] = []; for (const make of [() => coupe("coupe"), () => coupe("striped"), () => coupe("cab"), van]) { await breathe(); const s = make(); await breathe(); const b = s.bake(), o: number[] = []; for (let i = 0; i < b.length; i += 10) o.push(...b.subarray(i, i + 10), 0); for (const x of [-0.86, 0.86]) for (const z of [-1.42, 1.42]) for (let i = 0; i < w.length; i += 10) o.push(w[i] + x, w[i + 1] + 0.4, w[i + 2] + z, ...w.subarray(i + 3, i + 10), z); all.push(o); } await breathe(); let n = 0; const at = all.map(m => { const r = [n, m.length / 11]; n += m.length / 11; return r; }); const data = new Float32Array(n * 11); all.forEach((m, i) => data.set(m, at[i][0] * 11)); return { data, at }; };
export type Fleet = Awaited<ReturnType<typeof cars>>;
/* who is out tonight: model, lane, place in the lane, paint */
export const TRAFFIC: [number, number, number, V3][] = [[1, 1, 2, [0.93, 0.2, 0.09]], [3, 1, 13, W], [0, 1, 22, [0.09, 0.08, 0.075]], [2, 1, 33, PAP], [0, 1, 41, [0.62, 0.11, 0.06]], [2, -1, 5, PAP], [0, -1, 15, [0.1, 0.085, 0.08]], [1, -1, 24, [0.93, 0.2, 0.09]], [3, -1, 35, W], [0, -1, 44, [0.95, 0.9, 0.82]]];
