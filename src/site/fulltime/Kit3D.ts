import { steady } from "../gpu";
/* Small 3D kit shared by the games: a little algebra, a compiler, soft-edged boxes, sculpted meshes and smoke. Plain WebGL2, no library. */
export type V3 = [number, number, number];
export type M = Float32Array;
export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const mixv = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ss = (a: number, b: number, v: number) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const io = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
export const mul = (a: M, b: M): M => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
export const trs = (p: V3, r: V3 = [0, 0, 0], s: V3 = [1, 1, 1]): M => {
  const [a, b, c] = r.map(Math.cos), [d, e, f] = r.map(Math.sin);
  return new Float32Array([b * c * s[0], (d * e * c + a * f) * s[0], (-a * e * c + d * f) * s[0], 0, -b * f * s[1], (-d * e * f + a * c) * s[1], (a * e * f + d * c) * s[1], 0, e * s[2], -d * b * s[2], a * b * s[2], 0, p[0], p[1], p[2], 1]);
};
/* a turn around the upright axis, the way a car or a horse turns: 0 looks down -z, positive turns right */
export const yaw = (p: V3, h: number, s = 1): M => new Float32Array([Math.cos(h) * s, 0, Math.sin(h) * s, 0, 0, s, 0, 0, -Math.sin(h) * s, 0, Math.cos(h) * s, 0, p[0], p[1], p[2], 1]);
export const viewOf = (eye: V3, dir: V3, up: V3 = [0, 1, 0]) => {
  const b = norm([-dir[0], -dir[1], -dir[2]]), r = norm(cross(up, b)), u = cross(b, r);
  const v = new Float32Array([r[0], u[0], b[0], 0, r[1], u[1], b[1], 0, r[2], u[2], b[2], 0, -(r[0] * eye[0] + r[1] * eye[1] + r[2] * eye[2]), -(u[0] * eye[0] + u[1] * eye[1] + u[2] * eye[2]), -(b[0] * eye[0] + b[1] * eye[1] + b[2] * eye[2]), 1]);
  return { v, r, u, f: [-b[0], -b[1], -b[2]] as V3 };
};
export const lensOf = (h: number, asp: number, n: number, f: number): M => new Float32Array([1 / (h * asp), 0, 0, 0, 0, 1 / h, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]);
export const ortho = (s: number, n: number, f: number): M => new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, 2 / (n - f), 0, 0, 0, (f + n) / (n - f), 1]);
export const toScreen = (vp: M, p: V3, w: number, h: number): [number, number, number] => { const q = [0, 1, 2, 3].map(r => vp[r] * p[0] + vp[4 + r] * p[1] + vp[8 + r] * p[2] + vp[12 + r]); return [(q[0] / q[3] * 0.5 + 0.5) * w, (0.5 - q[1] / q[3] * 0.5) * h, q[3]]; };

/* a box whose edges are rounded in the vertex shader, so a brick and a bus get the same soft edge: corner signs + normals, 44 triangles */
export const ROUND = (() => {
  const o: number[] = [], put = (s: V3, n: V3) => o.push(...s, ...n), ax = (k: number, v: number): V3 => [k === 0 ? v : 0, k === 1 ? v : 0, k === 2 ? v : 0], at = (k: number, a: number, i: number, u: number, j: number, v: number): V3 => { const p: V3 = [0, 0, 0]; p[k] = a; p[i] = u; p[j] = v; return p; };
  for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { const i = (k + 1) % 3, j = (k + 2) % 3; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) put(at(k, s, i, u, j, v), ax(k, s)); }
  for (let k = 0; k < 3; k++) { const i = (k + 1) % 3, j = (k + 2) % 3; for (const u of [-1, 1]) for (const v of [-1, 1]) for (const [e, w] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) put(at(k, e, i, u, j, v), w ? ax(j, v) : ax(i, u)); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) { const s: V3 = [a, b, c]; put(s, ax(0, a)); put(s, ax(1, b)); put(s, ax(2, c)); }
  return new Float32Array(o);
})();

/* Sculpting: rings of points become a skin, sharp where it should be sharp and smooth everywhere else.
   what a surface is made of: 0 takes the paint, 1 takes the paint and shines, 2 its own colour, 3 glass, 4 chrome, 5 a light */
export const sculpt = () => {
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

export const compiler = (gl: WebGL2RenderingContext) => {
  const all: { p: WebGLProgram; s: WebGLShader[] }[] = [];
  const prog = (v: string, f: string) => {
    const p = gl.createProgram()!, s = ([[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const).map(([t, c]) => { const h = gl.createShader(t)!; gl.shaderSource(h, "#version 300 es\nprecision highp float; precision highp int;\n" + c); gl.compileShader(h); gl.attachShader(p, h); return h; }); gl.linkProgram(p); all.push({ p, s });
    const at = new Map<string, WebGLUniformLocation | null>(), u = (n: string) => { if (!at.has(n)) at.set(n, gl.getUniformLocation(p, n)); return at.get(n)!; };
    return { p, u, use() { gl.useProgram(p); }, f(n: string, ...v: number[]) { const l = u(n); if (v.length === 1) gl.uniform1f(l, v[0]); else if (v.length === 2) gl.uniform2f(l, v[0], v[1]); else if (v.length === 3) gl.uniform3f(l, v[0], v[1], v[2]); else gl.uniform4f(l, v[0], v[1], v[2], v[3]); }, i(n: string, v: number) { gl.uniform1i(u(n), v); }, m(n: string, v: M) { gl.uniformMatrix4fv(u(n), false, v); }, v4(n: string, v: Float32Array) { gl.uniform4fv(u(n), v); } };
  };
  /* asked for only once everything is on its way, so the driver can build the lot side by side */
  const check = () => { for (const { p, s } of all) if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(s.map(h => gl.getShaderInfoLog(h)).join("\n") || gl.getProgramInfoLog(p) || "link"); };
  return { prog, check, all: () => all.map(x => x.p) };
};
export type Prog = ReturnType<ReturnType<typeof compiler>["prog"]>;

export const kit = (cv: HTMLCanvasElement) => {
  const gl = cv.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" }); if (!gl) return null;
  const { prog, check, all } = compiler(gl);
  const vao = (f: () => void) => { const v = gl.createVertexArray()!; gl.bindVertexArray(v); f(); gl.bindVertexArray(null); return v; };
  const buf = (d: Float32Array, use: number = gl.STATIC_DRAW) => { const b = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, use); return b; };
  const attr = (l: number, n: number, st: number, o: number, div = 0) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, st, o); if (div) gl.vertexAttribDivisor(l, div); };
  const quad = vao(() => { buf(new Float32Array([-1, -1, 3, -1, -1, 3])); attr(0, 2, 0, 0); });
  gl.vertexAttrib4f(7, 1, 1, 1, 0);
  const round = buf(ROUND);
  /* one shape, many copies, one call. glow 1 ignores the light, above 1 it shines, below 0 it is polished */
  const copies = (geo: WebGLBuffer, verts: number, max: number, mesh: boolean) => {
    const inst = gl.createBuffer()!, data = new Float32Array(max * 20); let n = 0;
    const v = vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, geo); if (mesh) { attr(0, 3, 40, 0); attr(1, 3, 40, 12); attr(7, 4, 40, 24); } else { attr(0, 3, 24, 0); attr(1, 3, 24, 12); } gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW); for (let k = 0; k < 5; k++) attr(2 + k, 4, 80, k * 16, 1); });
    return { clear() { n = 0; }, put(m: M, s: V3, o: V3, c: V3, glow = 0) { if (n >= max) return; const d = n * 20; for (let r = 0; r < 4; r++) { const a = m[r], b = m[4 + r], e = m[8 + r]; data[d + r] = a * s[0]; data[d + 4 + r] = b * s[1]; data[d + 8 + r] = e * s[2]; data[d + 12 + r] = a * o[0] + b * o[1] + e * o[2] + m[12 + r]; } data[d + 16] = c[0]; data[d + 17] = c[1]; data[d + 18] = c[2]; data[d + 19] = glow; n++; },
      load() { gl.bindBuffer(gl.ARRAY_BUFFER, inst); if (n) gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * 20); }, draw() { if (!n) return; gl.bindVertexArray(v); gl.drawArraysInstanced(gl.TRIANGLES, 0, verts, n); }, count: () => n };
  };
  const printer = (max: number) => copies(round, ROUND.length / 6, max, false), mesh = (d: Float32Array, max: number) => copies(buf(d), d.length / 10, max, true);

  /* smoke, dust and cloud: soft cards that turn to face you, sorted far to near */
  const smoke = (max: number, unit: number) => {
    const S = 128, px = new Uint8Array(S * 4 * S * 2), h = (x: number, y: number) => rnd(x * 1.37 + y * 57.3), ns = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
    const lump = (x: number, y: number, k: number) => { const u = (x / S) * 2 - 1, v = (y / S) * 2 - 1, r = Math.hypot(u, v); if (r > 1) return 0; const q = ns(x / 26 + k * 40, y / 26) * 0.55 + ns(x / 12 + k * 40, y / 12 + 9) * 0.3 + ns(x / 5.5 + k * 40, y / 5.5 + 5) * 0.15; return cl((1 - r) * 1.7 - 0.55 + (q - 0.42) * 1.5) * ss(1, 0.72, r); };
    for (let k = 0; k < 4; k++) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const a = lump(x, y, k), i = (y * S * 4 + k * S + x) * 2; px[i] = a * 255; px[i + 1] = cl(0.5 + (a - lump(x - 7, y + 9, k)) * 0.75) * 255; }
    const tx = gl.createTexture()!; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tx); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, S * 4, S, 0, gl.RG, gl.UNSIGNED_BYTE, px); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const P = prog(`layout(location=0) in vec2 aQ; layout(location=1) in vec4 aA; layout(location=2) in vec4 aB; layout(location=3) in vec4 aC; uniform mat4 uVP; uniform vec3 uR,uU; out vec2 vT; out vec4 vC; out vec2 vL; out float vY;
void main(){ float s=sin(aB.y),c=cos(aB.y); vec2 q=mat2(c,s,-s,c)*aQ; vec3 w=aA.xyz+(uR*q.x+uU*q.y)*aA.w; vY=w.y; vT=vec2((aQ.x*.496+.5+floor(aB.z))*.25,aQ.y*.496+.5); vC=vec4(aC.rgb,aB.x); vL=vec2(q.y,aC.a); gl_Position=uVP*vec4(w,1.); }`,
`in vec2 vT; in vec4 vC; in vec2 vL; in float vY; uniform sampler2D uT; uniform float uFloor; uniform vec3 uShade; out vec4 o; void main(){ vec2 t=texture(uT,vT).rg; float a=t.r*vC.a*smoothstep(0.,.7,vY-uFloor); if(a<.004) discard; float l=clamp((t.g-.5)*2.1+.62+vL.x*.24,0.,1.); o=vec4(mix(vC.rgb*uShade,vC.rgb,l)*a,a*vL.y); }`);
    const d = new Float32Array(max * 12), inst = gl.createBuffer()!, q = vao(() => { buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); attr(0, 2, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, d.byteLength, gl.DYNAMIC_DRAW); for (let k = 0; k < 3; k++) attr(1 + k, 4, 48, k * 16, 1); });
    let list: { p: V3; s: number; a: number; r: number; k: number; c: V3; z: number; add: number }[] = [];
    return {
      put(p: V3, s: number, a: number, c: V3, r = 0, k = 0, solid = 1) { if (a > 0.004) list.push({ p, s, a, r, k: k & 3, c, z: 0, add: solid }); },
      draw(vp: M, r: V3, u: V3, f: V3, eye: V3, floor = -99, shade: V3 = [0.7, 0.66, 0.66]) {
        if (!list.length) return; for (const e of list) e.z = (e.p[0] - eye[0]) * f[0] + (e.p[1] - eye[1]) * f[1] + (e.p[2] - eye[2]) * f[2]; list = list.filter(e => e.z > 0.4).sort((a, b) => b.z - a.z).slice(-max);
        list.forEach((e, i) => { d[i * 12] = e.p[0]; d[i * 12 + 1] = e.p[1]; d[i * 12 + 2] = e.p[2]; d[i * 12 + 3] = e.s; d[i * 12 + 4] = e.a; d[i * 12 + 5] = e.r; d[i * 12 + 6] = e.k; d[i * 12 + 8] = e.c[0]; d[i * 12 + 9] = e.c[1]; d[i * 12 + 10] = e.c[2]; d[i * 12 + 11] = e.add; });
        gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d, 0, list.length * 12); P.use(); P.m("uVP", vp); P.f("uR", ...r); P.f("uU", ...u); P.f("uFloor", floor); P.f("uShade", ...shade); P.i("uT", unit); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.bindVertexArray(q); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, list.length); gl.depthMask(true); gl.disable(gl.BLEND); list = [];
      },
    };
  };
  return { gl, prog, check, all, vao, buf, attr, quad, printer, mesh, round, smoke, tri(v = quad) { gl.bindVertexArray(v); gl.drawArrays(gl.TRIANGLES, 0, 3); }, sky() { gl.depthFunc(gl.LEQUAL); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthFunc(gl.LESS); } };
};
export type Kit = NonNullable<ReturnType<typeof kit>>;
/* uBev is the radius of every edge, in metres; below zero the shape is a sculpted mesh and is left alone */
export const BOX_VS = `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in mat4 aM; layout(location=6) in vec4 aC; layout(location=7) in vec4 aV; uniform mat4 uVP; uniform float uBev; out vec3 vP; out vec3 vN; out vec4 vC; flat out float vM;
void main(){ vec3 x=aM[0].xyz,y=aM[1].xyz,z=aM[2].xyz; vec3 w;
  if(uBev>=0.){ vec3 L=max(vec3(length(x),length(y),length(z)),1e-5); x/=L.x; y/=L.y; z/=L.z; float r=min(uBev,.36*min(L.x,min(L.y,L.z))); vec3 q=aP*(L*.5-r)+aN*r; w=aM[3].xyz+x*q.x+y*q.y+z*q.z; vN=x*aN.x+y*aN.y+z*aN.z; }
  else { w=(aM*vec4(aP,1.)).xyz; vN=normalize(aN.x*x/dot(x,x)+aN.y*y/dot(y,y)+aN.z*z/dot(z,z)); }
  vP=w; vM=aV.a>1.5?aV.a:(aC.a<0.?1.:aV.a); vC=vec4(aV.a>1.5?aV.rgb:aC.rgb*aV.rgb,uBev<0.&&aV.a<4.5?0.:max(0.,aC.a)); gl_Position=uVP*vec4(w,1.); }`;
export const DEPTH_VS = `layout(location=0) in vec3 aP; layout(location=2) in mat4 aM; uniform mat4 uVP; uniform float uBev; void main(){ gl_Position=uVP*(aM*vec4(aP*(uBev>=0.?.5:1.),1.)); }`;
export const SKY_VS = `layout(location=0) in vec2 aQ; out vec2 vQ; void main(){ vQ=aQ; gl_Position=vec4(aQ,.99999,1.); }`;

/* the frame loop: steady time steps, and a slow machine gets fewer pixels, never fewer frames */
export const pace = (cv: HTMLCanvasElement, stage: HTMLElement, step: (dt: number) => void, draw: () => void, sized: (w: number, h: number) => void) => {
  const phone = matchMedia("(max-width: 760px)").matches; const full = Math.min(phone ? 1.35 : 1.5, devicePixelRatio || 1); let raf = 0, last = 0, sharp = 1;
  const s = { W: 1, H: 1, phone, res: () => full * sharp, run() { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } }, halt() { cancelAnimationFrame(raf); raf = 0; }, running: () => !!raf, end() { s.halt(); ro.disconnect(); }, peek(t: number) { s.halt(); for (let k = 0; k < t; k += 1 / 60) step(1 / 60); draw(); } };
  const size = () => { const w = stage.clientWidth, h = stage.clientHeight; s.W = w || 1; s.H = h || 1; cv.width = Math.max(1, Math.round(w * full * sharp)); cv.height = Math.max(1, Math.round(h * full * sharp)); sized(cv.width, cv.height); };
  const watch = steady(k => { sharp = k; size(); draw(); });
  const tick = (now: number) => { raf = requestAnimationFrame(tick); const d = last ? now - last : 16; last = now; step(Math.min(0.05, d / 1000)); draw(); watch(d); };
  const ro = new ResizeObserver(() => { if (stage.clientWidth === s.W && stage.clientHeight === s.H) return; size(); if (!raf) draw(); }); ro.observe(stage); size(); return s;
};
