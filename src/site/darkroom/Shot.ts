import { breathe, compiled } from "../gpu";
import { FULL, GRAINF, GRAINV, PLATE, SIM, WALL, WALLV } from "./Glsl";
import { REG } from "./reg";

/* ONE SHOT. The photograph develops, the camera falls through a lens of the sunglasses, and the silver it finds there has already spelled
   each measured number; every number is left through the counter of its own zero (or four). The last one is backed
   out of through the other lens, into a room with the lights on. Everything is a function of `q`, the stop, so it runs both ways. */
export const STOPS = 7; /* tray · in the dark · 120M+ · 0 · 41% · 2/5 · lights on */
export const COUNT = 12000; /* grains. At 120M+ each one stands for 10,000 records */
type V3 = [number, number, number];
type Room = { txt: [string, boolean, boolean?][]; w: number; h: number; ax: number; ay: number; mw: number; mh: number; may: number; paper: V3; shade: V3; glow: V3; col: V3; col2: V3; amb: V3; key: V3; metal: number };
const INK: V3 = [.05, .047, .045], PAPER: V3 = [.953, .918, .859], RED: V3 = [1, .29, .165];
const ROOMS: Room[] = [
  { txt: [["120M+", false]], w: .87, h: .5, ax: 0, ay: .22, mw: .9, mh: .3, may: .27, paper: INK, shade: [.22, .1, .08], glow: [2.5, .8, .55], col: [1, .25, .13], col2: [1, .25, .13], amb: [.42, .16, .12], key: [1.25, .95, .85], metal: .3 },
  { txt: [["0", false]], w: .4, h: .76, ax: .6, ay: -.02, mw: .6, mh: .26, may: .29, paper: PAPER, shade: [.74, .7, .67], glow: [1.03, 1.02, 1], col: [.06, .052, .05], col2: [.06, .052, .05], amb: [.24, .215, .19], key: [1, .95, .88], metal: .75 },
  { txt: [["41%", false]], w: .62, h: .4, ax: -.3, ay: .06, mw: .88, mh: .19, may: .24, paper: RED, shade: [.62, .5, .48], glow: [1.06, 1.06, 1.06], col: [.95, .91, .85], col2: [.95, .91, .85], amb: [.62, .47, .42], key: [1.02, .98, .93], metal: .08 },
  { txt: [["2", false, true], ["/", true], ["5", false]], w: .56, h: .56, ax: .38, ay: .14, mw: .8, mh: .24, may: .3, paper: INK, shade: [.22, .1, .08], glow: [2.5, .8, .55], col: [.95, .9, .83], col2: [1, .25, .13], amb: [.44, .24, .2], key: [1.12, .98, .9], metal: .14 },
];
const D = 12, GAP = 30, FOC = 1 / Math.tan(20 * Math.PI / 180), HEAD = 18;
const SRC = { l: "/assets/site/darkroom/glass-l.webp", r: "/assets/site/darkroom/glass-r.webp", wide: ["/assets/site/darkroom/tray-blank.webp", "/assets/site/darkroom/tray-full.webp", "/assets/site/darkroom/end.webp"], tall: ["/assets/site/darkroom/tray-blank-tall.webp", "/assets/site/darkroom/tray-full-tall.webp", "/assets/site/darkroom/end-tall.webp"] };
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ss = (a: number, b: number, v: number) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const rng = (s: number) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

/* a number, drawn once in the site's own type, then read back as 12,000 places for grains to sit, one mask for its shadow
   and one for the counter that gets cut out. Units are the cap height of the number: 1 tall, centred on 0. */
type Glyph = { pts: Float32Array; mask: HTMLCanvasElement; box: [number, number]; w: number; hole: [number, number, number]; area: number };
const glyph = (R: Room, seed: number, cut: boolean): Glyph => {
  const cap = 300, pad = 90, AIR = cap * .07, m = document.createElement("canvas").getContext("2d")!;
  const font = (serif: boolean) => serif ? `italic 400 ${cap * 1.28}px "Instrument Serif", Georgia, serif` : `900 ${cap / .686}px "Archivo X", "Arial Narrow", sans-serif`;
  let x = 0; const at = R.txt.map(([s, serif]) => { m.font = font(serif); const M = m.measureText(s); if (!serif) { const o = x; x += M.width; return o; }
    /* the slash leans out of its own box: place it by its ink, with clear air either side, so it touches neither digit */
    const o = x + AIR + M.actualBoundingBoxLeft; x = o + M.actualBoundingBoxRight + AIR; return o; });
  const W = Math.ceil((x + pad * 2) / 4) * 4, H = cap + pad * 2, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d", { willReadFrequently: true })!;
  g.fillStyle = "#000"; g.fillRect(0, 0, W, H); R.txt.forEach(([s, serif, alt], i) => { g.fillStyle = alt ? "#f0f" : "#f00"; g.font = font(serif); g.fillText(s, pad + at[i], pad + cap + (serif ? cap * .02 : 0)); });
  const im = g.getImageData(0, 0, W, H), px = im.data;
  /* the counters: paper that cannot reach the edge of the sheet */
  const id = new Int32Array(W * H), st = new Int32Array(W * H); let best = 0, bn = 0, n = 0; const info: number[][] = [];
  if (cut) for (let s = 0; s < W * H; s++) if (!id[s] && px[s * 4] < 128) {
    n++; let h = 0, k = 0, sx = 0, sy = 0; st[h++] = s; id[s] = n; const step = (o: number) => { if (!id[o] && px[o * 4] < 128) { id[o] = n; st[h++] = o; } };
    while (h) { const p = st[--h], X = p % W, Y = (p / W) | 0; k++; sx += X; sy += Y; if (X > 0) step(p - 1); if (X < W - 1) step(p + 1); if (Y > 0) step(p - W); if (Y < H - 1) step(p + W); }
    info[n] = [k, sx / k, sy / k]; if (n > 1 && k > bn) { bn = k; best = n; }
  }
  let area = 0; const spots: number[] = [], r = rng(seed);
  for (let i = 0; i < W * H; i++) { if (px[i * 4] > 127) area++; if (best && (id[i] === best)) px[i * 4 + 1] = 255; px[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0);
  /* an even hexagonal lattice, tightened until it holds enough places, then thinned at random to exactly COUNT */
  let step = Math.sqrt(area / COUNT / .866);
  for (let go = 0; go < 9; go++) { spots.length = 0; for (let y = 0, row = 0; y < H; y += step * .866, row++) for (let X = (row % 2) * step / 2; X < W; X += step) if (px[((y | 0) * W + (X | 0)) * 4] > 127) spots.push(X, y); if (spots.length / 2 >= COUNT) break; step *= .99; }
  const N = spots.length / 2, ord = Uint32Array.from({ length: N }, (_, i) => i); for (let i = N - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0, t = ord[i]; ord[i] = ord[j]; ord[j] = t; }
  const hc = best ? info[best] : [0, W / 2, H / 2], pts = new Float32Array(COUNT * 4);
  for (let i = 0; i < COUNT; i++) { const o = ord[i % N], alt = px[((spots[o * 2 + 1] | 0) * W + (spots[o * 2] | 0)) * 4 + 2] > 127 ? 1 : 0, X = spots[o * 2] + (r() - .5) * step * .7, Y = spots[o * 2 + 1] + (r() - .5) * step * .7; pts[i * 4] = (X - W / 2) / cap; pts[i * 4 + 1] = (H / 2 - Y) / cap; pts[i * 4 + 3] = alt; pts[i * 4 + 2] = Math.pow(r(), 1.5) * .055 - .004; }
  return { pts, mask: c, box: [W / cap, H / cap], w: x / cap, hole: [(hc[1] - W / 2) / cap, (H / 2 - hc[2]) / cap, Math.sqrt(hc[0] / Math.PI) / cap], area: area / cap / cap };
};
/* a six-sided tablet, which is the shape silver halide really grows in */
const tablet = () => {
  const v: number[] = [], h = .24, P = (i: number, z: number, r = 1): V3 => [Math.cos(i * Math.PI / 3) * r, Math.sin(i * Math.PI / 3) * r, z];
  const tri = (a: V3, b: V3, c: V3) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(n[0], n[1], n[2]); for (const p of [a, b, c]) v.push(p[0], p[1], p[2], n[0] / l, n[1] / l, n[2] / l); };
  for (let i = 0; i < 6; i++) { const a = P(i, h, .8), b = P(i + 1, h, .8), c = P(i, -h), d = P(i + 1, -h); tri(c, d, b); tri(c, b, a); if (i > 0 && i < 5) { tri(P(0, h, .8), a, b); tri(P(0, -h), d, c); } }
  return new Float32Array(v);
};

export type Shot = { set: (q: number, hold: number) => void; point: (x: number, y: number, touch: boolean) => void; press: () => void; size: () => void; sharp: (k: number) => void; frame: (dt: number) => void; near: (on: boolean) => void; stop: () => void; ready: () => boolean; marks: () => [number, number] | null };
export const shoot = (cv: HTMLCanvasElement, o: { onReady: () => void; onFail: () => void }): Shot | null => {
  const gl = cv.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" });
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) return null;
  let dead = false;
  const prog = (vs: string, fs: string, at: string[]) => {
    const p = gl.createProgram()!; for (const [ty, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as [number, string][]) { const s = gl.createShader(ty)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
    at.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); return { p, u: {} as Record<string, WebGLUniformLocation> };
  };
  const sim = prog(FULL, SIM, ["p"]), plate = prog(FULL, PLATE, ["p"]), wall = prog(WALLV, WALL, ["p"]), grain = prog(GRAINV, GRAINF, ["v0", "n0", "A", "sd"]); let linked = false;
  void compiled(gl, [sim, plate, wall, grain].map(x => x.p)).then(() => { if (dead || gl.isContextLost()) return; for (const { p, u } of [sim, plate, wall, grain]) for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i)!.name; u[n] = gl.getUniformLocation(p, n)!; } linked = true; });
  const buf = (d: Float32Array) => { const b = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
  const quadV = gl.createVertexArray()!; gl.bindVertexArray(quadV); buf(new Float32Array([-1, -1, 3, -1, -1, 3])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  /* textures */
  const par = (min: number) => { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); };
  const tx = new Map<string, WebGLTexture>(), got = new Set<string>();
  /* Chrome sometimes drops a picture while handing over the copy the page began fetching early (about one visit in seven): ask again */
  const load = (src: string, n = 0): Promise<Blob> => fetch(src).then(r => r.ok ? r.blob() : Promise.reject(r.status)).catch(e => n < 3 ? new Promise(r => setTimeout(r, 150 << n)).then(() => load(src, n + 1)) : Promise.reject(e));
  const tex = (src: string) => {
    let t = tx.get(src); if (t) return t; t = gl.createTexture()!; tx.set(src, t); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([6, 1, 1, 0])); par(gl.LINEAR);
    load(src).then(b => createImageBitmap(b, { premultiplyAlpha: "none" })).then(im => { if (dead) return; gl.bindTexture(gl.TEXTURE_2D, t!); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); im.close(); got.add(src); }).catch(() => { if (!dead && !sent) o.onFail(); }); return t;
  };
  /* the numbers */
  const G: { g: Glyph; b: WebGLBuffer; t: WebGLTexture }[] = [];
  const seeds = new Float32Array(COUNT * 4), r0 = rng(77); for (let i = 0; i < COUNT * 4; i++) seeds[i] = r0();
  const sdB = buf(seeds), geo = tablet(), geoB = buf(geo);
  /* drawn one at a time once the type has arrived, so a phone never stops to do all four at once; the tray does not need them */
  const build = async () => {
    for (const [i, R] of ROOMS.entries()) {
      await new Promise(r => setTimeout(r, 60)); if (dead) return;
      const g = glyph(R, 11 + i, i < 3); await breathe(); if (dead) return; const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, g.mask); gl.generateMipmap(gl.TEXTURE_2D); par(gl.LINEAR_MIPMAP_LINEAR);
      const b = buf(g.pts); vaos.push(join(b)); G.push({ g, b, t });
    } place();
  };
  const vaos: WebGLVertexArrayObject[] = [];
  const join = (a: WebGLBuffer) => { const v = gl.createVertexArray()!; gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, geoB); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); [a, sdB].forEach((x, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, x); gl.enableVertexAttribArray(2 + i); gl.vertexAttribPointer(2 + i, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(2 + i, 1); }); gl.bindVertexArray(null); return v; };
  /* the liquid */
  const SW = 480, SH = 300, fb = [0, 1].map(() => { const t = gl.createTexture()!, f = gl.createFramebuffer()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, SW, SH, 0, gl.RGBA, gl.HALF_FLOAT, null); par(gl.LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return { t, f }; }); let flip = 0;

  let W = 1, H = 1, k0 = 1, tall = false, q = 0, hold = 0, t = 0, on = true, grown = 0, sent = false, touchy = false, roomed = false;
  let mx = .5, my = .4, pmx = .5, pmy = .4, moved = 0, lx = -.45, ly = .6, still = 9;
  type Place = { c: V3; s: number; r: number; stop: [number, number]; hole: V3; hr: number }; const pl: Place[] = [];
  const place = () => { /* hang every number so the camera leaves one hole already lined up with the next */
    if (G.length < ROOMS.length) return; pl.length = 0; const vh = 2 * D / FOC, vw = vh * W / H; let X = 0, Y = 0;
    ROOMS.forEach((R, i) => { const g = G[i].g, s = Math.min((tall ? R.mw : R.w) * vw / g.w, (tall ? R.mh : R.h) * vh), c: V3 = [X + (tall ? 0 : R.ax) * vw / 2, Y + (tall ? R.may : R.ay) * vh / 2, -i * GAP]; const hole: V3 = [c[0] + g.hole[0] * s, c[1] + g.hole[1] * s, c[2]]; pl.push({ c, s, r: Math.sqrt(g.area / COUNT) * s * .84, stop: [X, Y], hole, hr: g.hole[2] * s }); X = hole[0]; Y = hole[1]; });
  };
  const size = () => { const r = cv.getBoundingClientRect(); if (!r.width) return; const was = tall; W = r.width; H = r.height; tall = W < H; const d = Math.min(devicePixelRatio || 1, tall ? 2 : 1.75, Math.sqrt(4.2e6 / (W * H))) * k0; cv.width = Math.round(W * d); cv.height = Math.round(H * d); if (was !== tall || !tx.size) { const s = tall ? SRC.tall : SRC.wide; tex(s[0]); tex(s[1]); } place(); };
  size();
  Promise.all([document.fonts.load('900 100px "Archivo X"', "0"), document.fonts.load('italic 400 100px "Instrument Serif"', "/")]).catch(() => {}).then(build);
  const bind = (u: number, x: WebGLTexture) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, x); };
  const f1 = (u: Record<string, WebGLUniformLocation>, k: string, v: number) => { if (u[k]) gl.uniform1f(u[k], v); };
  const f3 = (u: Record<string, WebGLUniformLocation>, k: string, v: number[]) => { if (u[k]) gl.uniform3f(u[k], v[0], v[1], v[2]); };

  const camera = (): { c: V3; k: number; leg: number } => {
    const A = .35, U0 = Math.asinh(D / A), U1 = Math.asinh((GAP - D) / A);
    if (q <= 2) { const e = cl(q - 1), z0 = D + HEAD; return { c: [pl[0].stop[0], pl[0].stop[1], mix(z0 + (1 - cl(q)) * 5, D, 1 - Math.pow(1 - e, 1.5))], k: cl(q - 1), leg: 0 }; }
    const l = Math.min(3, Math.floor(q - 1)), f = cl(q - 1 - l), P = pl[l - 1]; if (q >= 5) { const Z = pl[3], w = ss(5, 5.42, q); return { c: [mix(Z.stop[0], Z.c[0], w), mix(Z.stop[1], Z.c[1], w), Z.c[2] + D], k: 1, leg: 3 }; }
    const d = A * Math.sinh(mix(U0, -U1, f)), n = d > 0 ? Math.pow(d / D, 1.7) : 0;
    return { c: [mix(P.hole[0], P.stop[0], n), mix(P.hole[1], P.stop[1], n), P.c[2] + d], k: f, leg: l };
  };
  const over = () => mix(1.41, 1, ss(.3, .62, hold)); /* the panel that read 41% high, and then did not */

  const frame = (dt: number) => {
    const src = tall ? SRC.tall : SRC.wide; if (!linked || !got.has(src[1])) return; if (!sent) { sent = true; o.onReady(); }
    t += dt; still += dt; if (!on) return;
    if (q > .02 || t > 2.5) { tex(SRC.l); } if (q > 1.5) { tex(SRC.r); tex(src[2]); }
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    const asp = Math.max(.5, W / H), R = tall ? REG.tall : REG.wide, span = W / H > R.asp ? [1, R.asp / (W / H)] : [(W / H) / R.asp, 1];
    /* chemistry: it develops on its own, face first, and wherever the liquid is moved it goes faster */
    if (q < .7) {
      const u = sim.u, sp = Math.hypot((mx - pmx) * asp, my - pmy); gl.useProgram(sim.p); gl.bindVertexArray(quadV); gl.viewport(0, 0, SW, SH); gl.uniform1i(u.s, 0); gl.uniform2f(u.px, 1 / SW, 1 / SH); gl.uniform2f(u.asp, asp, 1); gl.uniform2f(u.face, .5, .56); grown += dt; const n = Math.min(3, Math.max(1, Math.round(dt * 120)));
      for (let k = 0; k < n; k++) { gl.uniform4f(u.m, mx, 1 - my, 0, 0); gl.uniform2f(u.pm, pmx, 1 - pmy); f1(u, "push", k ? 0 : moved > 2 ? .5 : cl(sp * 5, 0, .16) * (moved ? 1 : 0)); f1(u, "dev", moved ? .5 + cl(sp * 30) * .7 : 0); f1(u, "fill", q > .04 ? 3 : grown > .5 ? .26 : 0); bind(0, fb[flip].t); gl.bindFramebuffer(gl.FRAMEBUFFER, fb[1 - flip].f); gl.drawArrays(gl.TRIANGLES, 0, 3); flip = 1 - flip; }
      pmx = mx; pmy = my; moved = 0;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(.02, .012, .01, 1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const inE = cl(q), out = cl(q - 5), outE = out, zmax = tall ? 46 : 26, zin = q < 1 ? Math.exp(Math.log(zmax) * inE) : zmax, zout = Math.exp(Math.log(zmax) * (1 - outE));
    const seen = (z: number, lens: number[]): [number, number] => { const w = cl((1 / z - 1 / zmax) / (1 - 1 / zmax)); return [(lens[0] - .5) * w * z / span[0] * 2, -(lens[1] - .5) * w * z / span[1] * 2]; }; /* where the lens is on screen: the room behind it stays centred in it */
    const ctr = q < 1 ? seen(zin, R.in.l) : q > 5 ? seen(zout, R.end.r) : [0, 0];
    /* the room */
    if ((q > .12 || !roomed) && q < 5.93 && pl.length) { roomed = true; /* once behind the photograph too, so the first scroll does not wait for the graphics card */
      const c = camera(), zs = q > 5 ? zout / zmax : 1, roll = Math.sin(c.k * Math.PI) * (c.leg ? (c.leg % 2 ? .1 : -.1) : .03); const tlx = touchy ? -.45 + Math.sin(t * .4) * .3 : (mx - .5) * 1.7, tly = touchy ? .55 : (.5 - my) * 1.5 + .25; lx = mix(lx, tlx, 1 - Math.exp(-dt * 4)); ly = mix(ly, tly, 1 - Math.exp(-dt * 4));
      const near = 1 - Math.sin(c.k * Math.PI), C: V3 = [c.c[0] + lx * .22 * near, c.c[1] + (ly - .3) * .14 * near, c.c[2]], cr = Math.cos(roll), sr = Math.sin(roll), foc: [number, number] = [FOC * H / W, FOC];
      const cam = (u: Record<string, WebGLUniformLocation>) => { f3(u, "cam", C); gl.uniform2f(u.foc, foc[0], foc[1]); gl.uniform2f(u.rot, cr, sr); gl.uniform2f(u.ctr, ctr[0], ctr[1]); f1(u, "zs", zs); gl.uniform2f(u.light, lx, ly); f1(u, "t", t); };
      gl.enable(gl.DEPTH_TEST);
      const dev = ss(.3, 1, q - 1), a = Math.max(0, c.leg - 1), b = c.leg, sy = [1, 1, over(), 1];
      gl.useProgram(wall.p); gl.bindVertexArray(quadV); cam(wall.u); gl.uniform1i(wall.u.mk, 0); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      for (const i of [...new Set([a, b, ...(c.k > .55 && q <= 5 && b < 3 ? [b + 1] : [])])]) { const P = pl[i], M = ROOMS[i], g = G[i].g, u = wall.u; if (P.c[2] > C[2] - .02) continue; bind(0, G[i].t); f3(u, "at", P.c); gl.uniform2f(u.box, g.box[0], g.box[1]); f1(u, "sc", P.s); f1(u, "sy", sy[i]); f1(u, "base", -.5); f3(u, "paper", M.paper); f3(u, "shade", M.shade); f3(u, "glow", M.glow); f1(u, "fogd", i === 0 || i === 3 ? .045 : .012); f3(u, "col", M.col); f3(u, "col2", M.col2); f1(u, "dev", i ? 1 : dev); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      const u = grain.u; gl.useProgram(grain.p); cam(u); f1(u, "mode", 1);
      for (const i of [...new Set([a, b])]) { const P = pl[i], M = ROOMS[i]; if (P.c[2] > C[2] || (i && i === b && c.k < .02)) continue; /* the first number is all 12,000; the rest are thinner and stand on the same ink */
        const n = i ? 7000 : COUNT; gl.bindVertexArray(vaos[i]); f3(u, "at", P.c); gl.uniform4f(u.S, P.s, sy[i], -.5, P.r * Math.sqrt(COUNT / n)); f1(u, "dev", i ? 1 : dev); f1(u, "fogd", .03); f1(u, "metal", M.metal); f3(u, "col", M.col); f3(u, "col2", M.col2); f3(u, "amb", M.amb); f3(u, "keyc", M.key); gl.drawArraysInstanced(gl.TRIANGLES, 0, geo.length / 6, n); }
      gl.disable(gl.DEPTH_TEST);
    }
    /* the photograph, with a lens you can see through */
    if (q < 1 || q > 5) {
      const end = q > 3, z = end ? zout : zin, lens = end ? R.end.r : R.in.l, g = end ? R.end : R.in, w = cl((1 / z - 1 / zmax) / (1 - 1 / zmax)), u = plate.u;
      gl.useProgram(plate.p); gl.bindVertexArray(quadV); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      ["a0", "a1", "cl", "s"].forEach((n, i) => u[n] && gl.uniform1i(u[n], i)); bind(0, tex(src[0])); bind(1, tex(end ? src[2] : src[1])); bind(2, tex(end ? SRC.r : SRC.l)); bind(3, fb[flip].t);
      gl.uniform2f(u.mid, lens[0] + (.5 - lens[0]) * w, lens[1] + (.5 - lens[1]) * w); gl.uniform2f(u.span, span[0], span[1]); gl.uniformMatrix3fv(u.hom, false, g.h); f1(u, "zoom", z); f1(u, "t", t); f1(u, "wet", 1 - ss(1.1, 2.4, z)); f1(u, "endp", end ? 1 : 0);
      f1(u, "open", end ? ss(1.3, 2.6, z) : ss(1.25, 2.4, z)); const f = out; f1(u, "lit", end ? (ss(.42, .74, f)) : 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND);
    }
  };
  return {
    set: (v, h) => { q = v; hold = h; }, size, sharp: v => { k0 = v; size(); }, frame, near: v => { on = v; }, ready: () => sent,
    point: (x, y, touch) => { mx = x; my = y; if (!moved && still > .6) { pmx = x; pmy = y; } moved = Math.max(moved, 1); still = 0; touchy = touch; }, press: () => { moved = 3; },
    /* where the 41% stands on screen: the height it read, and the height it was */
    marks: () => { if (!pl.length || Math.abs(q - 4) > .02) return null; const P = pl[2], y = (k: number) => .5 - (P.c[1] + (-.5 + k) * P.s - P.stop[1]) * FOC / D / 2; return [y(1.41), y(1)]; },
    stop: () => { dead = true; },
  };
};
