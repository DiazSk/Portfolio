/* 88 dominoes on a curve, and what really happens when you push the first one. Each tile turns about its front bottom edge: gravity pulls it over
   once it is past its corner, it can never pass through the next tile, a hit shares its speed, and it comes to rest leaning on its neighbour.
   The last one is heavier and wider at the foot: it is struck, rocks, and stays up. */
export const N = 88, LAST = N - 1, WIDE = 3.2, BIG = 1.6;
export type Row = ReturnType<typeof row>;
export const row = (pts: number[][]) => {
  const n = pts.length, at = (i: number) => pts[Math.max(0, Math.min(n - 1, i))], c: number[][] = [], len = [0];
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < 60; k++) { const t = k / 60, [a, b, d, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; c.push([0, 1].map(j => .5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t))); }
  c.push(pts[n - 1]); for (let i = 1; i < c.length; i++) len.push(len[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  const total = len[len.length - 1], SP = total / LAST, H = SP * 3.9, T = SP * .40, W = SP * 1.02, P = new Float32Array(N * 4), A = new Float32Array(N), B = new Float32Array(44);
  let k = 0; const on = (s: number) => { while (k < c.length - 2 && len[k + 1] < s) k++; const f = (s - len[k]) / (len[k + 1] - len[k] || 1); return [0, 1].map(j => c[k][j] + (c[k + 1][j] - c[k][j]) * f); };
  for (let i = 0; i < N; i++) { const p = on(i * SP); P[i * 4] = p[0]; P[i * 4 + 1] = p[1]; }
  for (let i = 0; i < N; i++) { const a = Math.min(i, LAST - 1), x = P[a * 4 + 4] - P[a * 4], z = P[a * 4 + 5] - P[a * 4 + 1], l = Math.hypot(x, z); P[i * 4 + 2] = x / l; P[i * 4 + 3] = z / l; }
  P[LAST * 4] += P[LAST * 4 + 2] * T * (WIDE - 1); P[LAST * 4 + 1] += P[LAST * 4 + 3] * T * (WIDE - 1);
  for (let g = 0; g < 11; g++) { let x = 0, z = 0, r = 0; for (let j = 0; j < 8; j++) { x += P[(g * 8 + j) * 4] / 8; z += P[(g * 8 + j) * 4 + 1] / 8; } for (let j = 0; j < 8; j++) r = Math.max(r, Math.hypot(P[(g * 8 + j) * 4] - x, P[(g * 8 + j) * 4 + 1] - z)); B.set([x, H * .4, z, r + H * 1.12], g * 4); }
  /* how far tile i can lean before it touches i + 1, given how far that one is leaning (the last tile is thicker, so its near face is closer) */
  const lim = (i: number) => { const b = A[i + 1], w = i + 1 === LAST ? T * (WIDE - 1) : 0; return b + Math.asin(Math.max(0, Math.min(1, ((SP + w) * Math.cos(b) - T - w) / H))); };
  const tip = Math.atan(T / H), tipL = Math.atan(T * WIDE / (H * BIG)), MASS = 36, r = new Float32Array(N); let lead = -1, v = 0, hit = 0, due = 0;
  const reset = () => { A.fill(0); lead = -1; v = hit = 0; };
  /* everything already leaning moves as one chain behind the front tile. r is how fast each one turns for every turn of the front */
  const chain = () => { let I = lead === LAST ? MASS : 1, Q = I * Math.sin(A[lead] - (lead === LAST ? tipL : tip)); r[lead] = 1; for (let i = lead - 1; i >= 0; i--) { const b = A[i + 1]; A[i] = lim(i); r[i] = r[i + 1] * Math.max(0, 1 - SP * Math.sin(b) / (H * Math.cos(A[i] - b))); I += r[i] * r[i]; Q += r[i] * Math.sin(A[i] - tip); } return [I, Q]; };
  const step = (h: number) => { const [I, Q] = chain(); if (lead === LAST && A[LAST] === 0 && Q <= 0 && Math.abs(v) < .02) { v = 0; return; }
    v += 26 / H * Q / I * h; A[lead] += v * h; if (A[lead] < 0) { A[lead] = 0; v = v < -.05 ? -v * .3 : 0; }
    if (lead < LAST && A[lead] >= lim(lead)) { /* contact: the next tile joins, and the momentum is shared with it */ const M = lead + 1 === LAST ? MASS : 1; if (M > 1) hit = v; v *= I / (I + M); A[lead] = lim(lead); lead++; } };
  return { P, A, B, H, W, T, SP, reset, push: () => { if (lead < 0) { lead = 0; v = 1.6; } }, lead: () => lead, hit: () => hit, still: () => lead === LAST && v === 0, /* fixed steps, so it plays out the same on every screen */ run: (dt: number) => { if (lead < 0) return; for (due += dt; due > 1 / 360; due -= 1 / 360) step(1 / 360); chain(); } };
};
