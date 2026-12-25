import { LAND } from "./OffLand";
import { PLACES, SEA, type Place } from "./OffPlaces";

/* THE GLOBE. A radar pulse leaves Seattle and crosses a real globe at true distance: land lifts and lights as the front passes,
   and every place answers when the pulse reaches it. The land is points in WebGL; rings, routes and names are drawn over it. */
type V = [number, number, number];
const R = Math.PI / 180, EARTH = 6371, D = 4.2; /* D: how far back the eye sits, in globe radii */
const vec = ([la, lo]: [number, number]): V => [Math.cos(la * R) * Math.cos(lo * R), Math.cos(la * R) * Math.sin(lo * R), Math.sin(la * R)];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const add = (a: V, b: V, k: number): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const unit = (a: V) => mul(a, 1 / (Math.hypot(...a) || 1));
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const S = vec(SEA), HOT = "#ff4a2a", PAPER = "243,234,219";
const SPOTS = PLACES.map(p => { const v = vec(p.at), ang = p.km / EARTH, u = unit(add(v, S, -dot(v, S))); return { p, v, ang, u }; });
export const FAR = Math.max(...PLACES.map(p => p.km)) / EARTH;
const MUM = SPOTS.find(s => s.p.place === "Mumbai")!;
const along = (u: V, a: number): V => add(mul(S, Math.cos(a)), u, Math.sin(a));
const N0 = unit(add([0, 0, 1], S, -S[2])), E0 = cross(N0, S); /* north and (minus) east at Seattle, for the rings */

const points = () => {
  const rows = LAND.split(";").map(r => { const o = new Uint8Array(720); let x = 0, on = 0; r.split(",").forEach(k => { const n = parseInt(k, 36); if (on) o.fill(1, x, x + n); x += n; on ^= 1; }); return o; });
  const n = 76000, out: number[] = [];
  for (let i = 0; i < n; i++) {
    const z = 1 - (2 * i + 1) / n, a = i * 2.399963229728653, r = Math.sqrt(1 - z * z), la = Math.asin(z) / R, lo = ((a / R + 180) % 360 + 360) % 360;
    if (rows[Math.min(359, Math.floor((90 - la) * 2))][Math.min(719, Math.floor(lo * 2))]) { const t = (lo - 180) * R; out.push(Math.cos(t) * r, Math.sin(t) * r, z); }
  }
  return new Float32Array(out);
};
const VS = `attribute vec3 p;uniform mat3 m;uniform vec3 s;uniform vec2 c,res;uniform float r,w,d,px;varying vec4 k;
void main(){float a=acos(clamp(dot(p,s),-1.,1.)),g=exp(-pow((a-w)*13.,2.))*step(.02,w),lit=smoothstep(w+.02,w-.06,a);
vec3 q=m*p*(1.+g*.055);float f=d/(d-q.z);vec2 o=(c+q.xy*vec2(1,-1)*r*f)/res*2.-1.;gl_Position=vec4(o.x,-o.y,0,1);
float front=smoothstep(1./d-.05,1./d+.4,q.z);gl_PointSize=px*(.62+.5*front+g*.55)*f;
float al=mix(.085,mix(.3,.92,lit),front);vec3 col=mix(vec3(.953,.918,.859),vec3(1.,.29,.165),g);k=vec4(col,1.)*mix(al,mix(.3,1.,front),g);}`;
const FS = `precision mediump float;varying vec4 k;void main(){gl_FragColor=k;}`;

export const makeGlobe = (land: HTMLCanvasElement, over: HTMLCanvasElement) => {
  const g = over.getContext("2d")!, gl = land.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
  let n = 0, U: Record<string, WebGLUniformLocation | null> = {};
  if (gl) {
    const pr = gl.createProgram()!;
    [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([t, s]) => { const h = gl.createShader(t as number)!; gl.shaderSource(h, s as string); gl.compileShader(h); gl.attachShader(pr, h); });
    gl.linkProgram(pr); gl.useProgram(pr);
    const P = points(); n = P.length / 3; gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, P, gl.STATIC_DRAW);
    const l = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    U = Object.fromEntries(["m", "s", "c", "res", "r", "w", "d", "px"].map(k => [k, gl.getUniformLocation(pr, k)]));
  }
  let w = 0, h = 0, dpr = 1, C: V | null = null, Up: V = N0, zoom = 1, yaw = 0, pitch = 0, foc = 0, lastPick: string | null = null, hits: { x: number; y: number; name: string }[] = [];
  const size = () => { w = over.clientWidth; h = over.clientHeight; dpr = Math.min(2, devicePixelRatio || 1); [land, over].forEach(c => { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }); };
  size(); const ro = new ResizeObserver(size); ro.observe(over);

  const draw = (v: number, pick: string | null, time: number, still: boolean) => {
    if (!w) return;
    const phone = w <= 760, one = SPOTS.find(s => s.p.place === pick), route = one ?? MUM, t = cl(v), e = t * t * (3 - 2 * t);
    /* the camera flies the same great circle as the route, leaning to one side so the arcs stand off the surface */
    const mid = one ? route.ang * 0.5 : mix(0.12, MUM.ang * 0.52, e), lean = (one ? (route.ang < 0.6 ? 12 : 22) : mix(4, 15, e)) * R;
    const close = !!one && route.ang < 0.6, c0 = along(route.u, mid), u0: V = close ? unit(add([0, 0, 1], c0, -c0[2])) : add(mul(S, -Math.sin(mid)), route.u, Math.cos(mid)), r0 = cross(u0, c0);
    const wantC = unit(add(mul(c0, Math.cos(lean)), r0, Math.sin(lean))), wantZ = close ? (phone ? 1.35 : 1.75) : one ? 1.04 : mix(1.3, 1, e);
    if (pick !== lastPick) { lastPick = pick; yaw %= Math.PI * 2; }
    const k = !C || still ? 1 : 0.085;
    C = C ? unit(add(mul(C, 1 - k), wantC, k)) : wantC; Up = C && k < 1 ? add(mul(Up, 1 - k), u0, k) : u0; zoom = mix(zoom, wantZ, k); foc = mix(foc, one ? 1 : 0, k);
    let c = C, up = unit(add(Up, c, -dot(Up, c))), rt = cross(up, c);
    if (yaw) { c = unit(add(mul(c, Math.cos(yaw)), rt, Math.sin(yaw))); rt = cross(up, c); }
    if (pitch) { c = unit(add(mul(c, Math.cos(pitch)), up, Math.sin(pitch))); up = cross(c, rt); }
    const cx = w * (phone ? 0.5 : 0.53), cy = h * (phone ? 0.5 : 0.515), rad = (phone ? Math.min(w * 0.45, h * 0.44) : Math.min(h * 0.43, w * 0.255)) * zoom, W = t * FAR * 1.03;
    if (gl) {
      gl.viewport(0, 0, land.width, land.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniformMatrix3fv(U.m, false, [rt[0], up[0], c[0], rt[1], up[1], c[1], rt[2], up[2], c[2]]);
      gl.uniform3f(U.s, ...S); gl.uniform2f(U.c, cx, cy); gl.uniform2f(U.res, w, h); gl.uniform1f(U.r, rad); gl.uniform1f(U.w, t < 1 ? W : 9); gl.uniform1f(U.d, D); gl.uniform1f(U.px, Math.max(phone ? 1.15 : 1.6, rad / 178) * dpr);
      gl.drawArrays(gl.POINTS, 0, n);
    }
    const put = (q: V) => { const z = dot(q, c), f = D / (D - z); return { x: cx + dot(q, rt) * rad * f, y: cy - dot(q, up) * rad * f, z, f }; }, limb = rad * D / Math.sqrt(D * D - 1);
    const seen = (p: { x: number; y: number; z: number }) => p.z > 1 / D || Math.hypot(p.x - cx, p.y - cy) > limb;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); g.lineJoin = g.lineCap = "round";
    const run = (pts: ReturnType<typeof put>[], col: string, lw: number, back: number) => {
      for (const side of [false, true]) { g.beginPath(); let on = false; pts.forEach((p, i) => { const s = seen(p) === side || (i > 0 && seen(pts[i - 1]) === side); if (!s) { on = false; return; } on ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); on = true; }); g.strokeStyle = col; g.lineWidth = side ? lw : lw * 0.7; g.globalAlpha = side ? 1 : back; g.stroke(); }
      g.globalAlpha = 1;
    };
    g.beginPath(); g.arc(cx, cy, limb, 0, 7); g.strokeStyle = `rgba(${PAPER},.3)`; g.lineWidth = 1; g.stroke();
    /* range rings, true circles on the sphere, and the pulse itself */
    const ring = (a: number) => Array.from({ length: 121 }, (_, i) => { const b = i * 3 * R; return put(along(add(mul(N0, Math.cos(b)), E0, Math.sin(b)), a)); });
    g.font = `600 ${phone ? 11 : Math.max(12, w * 0.0084)}px "Martian Mono",monospace`; g.textAlign = "left";
    for (let km = 2500; km <= 12500; km += 2500) {
      const a = km / EARTH; run(ring(a), `rgba(${PAPER},${W > a ? 0.34 : 0.13})`, 1, 0.25);
    }
    if (t > 0.01 && t < 1) run(ring(W), HOT, 2.5, 0.25);
    /* routes: the higher the longer */
    const lift = (s: typeof MUM, f: number) => mul(along(s.u, s.ang * f), 1 + Math.sin(Math.PI * f) * (0.05 + s.ang * 0.16));
    hits = [];
    SPOTS.forEach(s => {
      const f = cl(W / s.ang), me = s === route, dim = one && !me ? 1 - foc * 0.82 : 1; if (f < 0.02) return;
      const m = Math.max(2, Math.ceil(56 * f)); g.save(); const pts = Array.from({ length: m + 1 }, (_, i) => put(lift(s, f * i / m)));
      run(pts, me ? HOT : `rgba(255,74,42,${0.75 * dim})`, me ? (phone ? 3 : 4.5) : 1.6, 0.22); g.restore();
    });
    if (!still && t > 0.985) for (let i = 0; i < 4; i++) { const p = put(lift(route, 1 - (time * 0.00011 * (2 / Math.max(0.7, route.ang)) + i / 4) % 1)); if (!seen(p)) continue; const z = (phone ? 4 : 6.5) * p.f; g.fillStyle = `rgb(${PAPER})`; g.fillRect(p.x - z, p.y - z, z * 2, z * 2); g.fillStyle = HOT; g.fillRect(p.x - z + 2, p.y - z + 2, z * 2 - 4, z * 2 - 4); }
    const mark = (q: V, r: number, hot: boolean, al: number, since: number) => {
      const p = put(q); if (!seen(p)) return null; g.globalAlpha = al;
      if (since > 0 && since < 0.42) { g.beginPath(); g.arc(p.x, p.y, r + since * 90, 0, 7); g.strokeStyle = `rgba(255,74,42,${1 - since / 0.42})`; g.lineWidth = 2; g.stroke(); }
      g.beginPath(); g.arc(p.x, p.y, r + 2.5, 0, 7); g.fillStyle = "#0a0a09"; g.fill(); g.beginPath(); g.arc(p.x, p.y, r, 0, 7); g.fillStyle = hot ? HOT : `rgb(${PAPER})`; g.fill(); g.globalAlpha = 1; return p;
    };
    const name = (p: { x: number; y: number } | null, s: string, left: boolean, al = 1) => {
      if (!p || al < 0.03) return; g.font = `800 ${phone ? 14 : Math.max(15, w * 0.0122)}px Archivo,sans-serif`; const tw = g.measureText(s).width, x = p.x + (left ? -16 - tw : 16), fs = phone ? 14 : Math.max(15, w * 0.0122);
      g.globalAlpha = al; g.fillStyle = "#0a0a09"; g.fillRect(x - 6, p.y - fs * 0.72, tw + 12, fs * 1.44); g.fillStyle = `rgb(${PAPER})`; g.textBaseline = "middle"; g.fillText(s, x, p.y + 1); g.globalAlpha = 1;
    };
    const got: Record<string, ReturnType<typeof put> | null> = {};
    SPOTS.forEach(s => { const me = s === route, since = W - s.ang; if (since < 0) return; const p = mark(s.v, me ? (phone ? 6 : 8) : phone ? 3.5 : 5, me, one && !me ? 1 - foc * 0.75 : 1, since); got[s.p.place] = p; if (p) hits.push({ x: p.x, y: p.y, name: s.p.place }); });
    name(mark(S, phone ? 7 : 10, true, 1, W), "Seattle", foc < 0.5);
    const al = 1 - foc;
    if (one) name(got[one.p.place], one.p.place, false, foc);
    if (!one || al > 0.03) { name(got["Los Angeles"], phone ? "LA" : "Los Angeles, Las Vegas", false, al); name(got.Dubai, "Dubai", true, al); name(got.Mumbai && got.Kerala, phone ? "India" : "Mumbai, and seven more in India", false, al); }
  };
  return {
    draw,
    spin: (dx: number, dy: number) => { yaw -= dx / 260; pitch = cl(pitch + dy / 260, -1.2, 1.2); },
    settle: () => { yaw *= 0.94; pitch *= 0.94; if (Math.abs(yaw) + Math.abs(pitch) < 0.002) yaw = pitch = 0; },
    at: (x: number, y: number) => hits.map(q => ({ ...q, d: Math.hypot(q.x - x, q.y - y) })).sort((a, b) => a.d - b.d).find(q => q.d < 20)?.name ?? null,
    stop: () => ro.disconnect(),
  };
};
export type { Place };
