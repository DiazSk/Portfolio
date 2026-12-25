import { breathe } from "../gpu";
import { BODY, MOVE } from "./Body";
import { cross, norm, type M, type V3 } from "./Kit3D";
import type { Studio } from "./Studio";
import { garment, tailor, type Bolt } from "./Cloth";
/* People. Seven real faces and one real kit on a shared skeleton; a pose is a turn for each of twenty-one bones in the player's own space, so poses can be mixed freely.
   Recorded ones come from motion capture and the rest are written by hand as directions for each limb. Nine more bones work the jaw, the lids, the eyes, the brow and the fingers. */
export type Q4 = [number, number, number, number];
export type Pose = { q: Float32Array; p: V3 };
type Clip = { name: string; n: number; hit?: number; up?: number; top?: number; down?: number; d: Float32Array };
const unzip = async (s: string) => { const b = Uint8Array.from(atob(s), c => c.charCodeAt(0)); return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); };
const open = (b: ArrayBuffer) => { const n = new DataView(b).getUint32(0, true); return { h: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), at: 4 + n + (b.byteLength && (4 - (n % 4)) % 4) }; };
const un = (v: number) => (v >> 1) ^ -(v & 1);
export const NB = 21;
export const qmul = (a: Q4, b: Q4): Q4 => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const qrot = (q: Q4, v: V3): V3 => { const t = cross([q[0], q[1], q[2]], v).map(x => x * 2) as V3, c = cross([q[0], q[1], q[2]], t); return [v[0] + q[3] * t[0] + c[0], v[1] + q[3] * t[1] + c[1], v[2] + q[3] * t[2] + c[2]]; };
export const qax = (a: V3, r: number): Q4 => { const n = norm(a), s = Math.sin(r / 2); return [n[0] * s, n[1] * s, n[2] * s, Math.cos(r / 2)]; };
export const qeu = (x: number, y: number, z: number): Q4 => qmul(qax([0, 1, 0], y), qmul(qax([1, 0, 0], x), qax([0, 0, 1], z)));
export const qto = (a: V3, b: V3): Q4 => { const c = cross(a, b), d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; if (d < -0.9999) return qax(Math.abs(a[0]) < 0.9 ? [1, 0, 0] : [0, 0, 1], Math.PI); const s = Math.sqrt((1 + d) * 2); return [c[0] / s, c[1] / s, c[2] / s, s / 2]; };
const qn = (q: Q4): Q4 => { const l = Math.hypot(...q) || 1; return [q[0] / l, q[1] / l, q[2] / l, q[3] / l]; };
export type Look = { kit: string; tone: V3; no?: number; keeper?: boolean; hair?: V3 };
export type Face = { jaw?: number; lid?: number; x?: number; y?: number; brow?: number; curl?: number };
/* limbs by direction: where the upper arm points, where the forearm points... left is +x, forward is +z */
export type Shape = { hips?: Q4; spine?: Q4; chest?: Q4; head?: Q4; aL?: V3; fL?: V3; hL?: V3; aR?: V3; fR?: V3; hR?: V3; tL?: V3; sL?: V3; kL?: V3; tR?: V3; sR?: V3; kR?: V3; p?: V3 };
export type Crew = Awaited<ReturnType<typeof crew>>;

export type Pack = { body: string; move: string; kitN: string; skins: string[]; bumps: string[]; cards: string[] };

export const crew = async (G: Studio, max: number, pk: Pack, turn: () => Promise<void>) => {
  const [bb, mb] = await Promise.all([unzip(pk.body), unzip(pk.move)]), { gl, K } = G, { h } = open(bb), hn = new DataView(bb).getUint32(0, true); let at = 4 + hn + ((4 - (hn % 4)) % 4);
  const par: number[] = h.par, FB = h.names.length, J: V3[][] = h.men.map((m: { j: number[] }) => Array.from({ length: FB }, (_, i) => [m.j[i * 3], m.j[i * 3 + 1], m.j[i * 3 + 2]] as V3));
  /* every piece: places, texture places, normals, triangles, then which bones hold each point and how firmly */
  let bolt: Bolt | null = null; const part = (p: { n: number; t: number; k: number; l: number }) => {
    const n = p.n, u16 = (c: number) => { const a = new Uint16Array(bb.slice(at, at + c * 2)); at += c * 2; return a; }, run = (w: number) => { const a = u16(n * w), o = new Int32Array(n * w); for (let c = 0; c < w; c++) { let v = 0; for (let i = 0; i < n; i++) { v += un(a[c * n + i]); o[i * w + c] = v; } } return o; };
    const P = Float32Array.from(run(3), v => (v / 32767) * 3.4 - 1.2), U = Float32Array.from(run(2), v => (v - 8192) / 8192), N = Float32Array.from(run(3), v => v / 127), d = u16(p.t * 3), ix = new Uint16Array(p.t * 3); { let v = 0; for (let i = 0; i < ix.length; i++) ix[i] = v = (v + un(d[i])) & 65535; }
    const raw = new Uint8Array(bb, at, n * 8), sk = new Uint8Array(n * 8); at += n * 8; for (let i = 0; i < n; i++) for (let k = 0; k < 8; k++) sk[i * 8 + k] = raw[k * n + i];
    if (h.cloth && p.k === 0) bolt = tailor(P, N, ix, sk, h.cloth);
    const T = new Float32Array(n * 3), S = new Float32Array(n), v = new Float32Array(n * 12); for (let t = 0; t < ix.length; t += 3) { const [a, b, c] = [ix[t], ix[t + 1], ix[t + 2]], u1 = U[b * 2] - U[a * 2], v1 = U[b * 2 + 1] - U[a * 2 + 1], u2 = U[c * 2] - U[a * 2], v2 = U[c * 2 + 1] - U[a * 2 + 1], r = u1 * v2 - u2 * v1, s = Math.sign(r); for (const i of [a, b, c]) { S[i] += r; for (let k = 0; k < 3; k++) T[i * 3 + k] += ((P[b * 3 + k] - P[a * 3 + k]) * v2 - (P[c * 3 + k] - P[a * 3 + k]) * v1) * s; } }
    for (let i = 0; i < n; i++) { v.set([P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2]], i * 12); const t = norm([T[i * 3] || 1e-6, T[i * 3 + 1], T[i * 3 + 2]]); v.set([...t, S[i] < 0 ? -1 : 1, U[i * 2], U[i * 2 + 1]], i * 12 + 6); }
    const vao = K.vao(() => { K.buf(v); K.attr(0, 3, 48, 0); K.attr(1, 3, 48, 12); K.attr(4, 4, 48, 24); K.attr(5, 2, 48, 40); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, sk, gl.STATIC_DRAW); gl.enableVertexAttribArray(2); gl.vertexAttribIPointer(2, 4, gl.UNSIGNED_BYTE, 8, 0); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, 8, 4); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); });
    return { ...p, vao, c: ix.length };
  }, parts: ReturnType<typeof part>[] = []; for (const p of h.parts as { n: number; t: number; k: number; l: number }[]) { await breathe(); parts.push(part(p)); } await breathe();
  /* the photographs. alpha says what a point is made of, so it has to arrive unmultiplied */
  const CU = 8, BU = 9, aniso = gl.getExtension("EXT_texture_filter_anisotropic"), pics = new Map<string, WebGLTexture>(), load = async (src: string) => { const b = await createImageBitmap(await (await fetch(src)).blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" }); await turn(); const t = gl.createTexture()!; gl.activeTexture(gl.TEXTURE0 + CU); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, b); b.close(); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); pics.set(src, t); };
  const need = async (list: string[]) => { await Promise.all([...new Set(list)].filter(s => s && !pics.has(s)).map(load)); };
  /* the recordings */
  const mh = new DataView(mb).getUint32(0, true), clips: Record<string, Clip> = {}; { let a = 4 + mh; for (const c of JSON.parse(new TextDecoder().decode(new Uint8Array(mb, 4, mh)))) { const w = 3 + NB * 4, r = new Uint16Array(mb.slice(a, a + c.n * w * 2)), d = new Float32Array(c.n * w); a += c.n * w * 2; for (let k = 0; k < w; k++) { let v = 0; for (let f = 0; f < c.n; f++) { v += un(r[k * c.n + f]); d[f * w + k] = v / (k < 3 ? 2000 : 4095); } } clips[c.name] = { ...c, d }; } }
  const empty = (): Pose => ({ q: Float32Array.from({ length: NB * 4 }, (_, i) => (i % 4 === 3 ? 1 : 0)), p: [...J[0][0]] as V3 });
  const play = (name: string, t: number): Pose => { const c = clips[name], w = 3 + NB * 4, f = Math.min(c.n - 1.001, Math.max(0, t * 30)), i = Math.floor(f), u = f - i, o = empty(), g = (k: number) => c.d[i * w + k] * (1 - u) + c.d[(i + 1) * w + k] * u; for (let k = 0; k < 3; k++) o.p[k] = g(k); for (let b = 0; b < NB; b++) { const q = qn([g(3 + b * 4), g(4 + b * 4), g(5 + b * 4), g(6 + b * 4)]); o.q.set(q, b * 4); } return o; };
  const mix = (a: Pose, b: Pose, t: number, only?: number[]): Pose => { if (t <= 0) return a; const o: Pose = { q: new Float32Array(a.q), p: only ? a.p : [0, 1, 2].map(k => a.p[k] + (b.p[k] - a.p[k]) * t) as V3 }; for (let i = 0; i < NB; i++) { if (only && !only.includes(i)) continue; let d = 0; for (let k = 0; k < 4; k++) d += a.q[i * 4 + k] * b.q[i * 4 + k]; const s = d < 0 ? -1 : 1; o.q.set(qn([0, 1, 2, 3].map(k => a.q[i * 4 + k] * (1 - t) + b.q[i * 4 + k] * t * s) as Q4), i * 4); } return o; };
  /* a pose from directions: every limb takes the shortest turn from where its parent would have carried it */
  const R = J[0], sculptPose = (s: Shape, v = 0): Pose => { const o = empty(), set = (i: number, q: Q4) => o.q.set(qn(q), i * 4), get = (i: number) => [...o.q.subarray(i * 4, i * 4 + 4)] as Q4, id: Q4 = [0, 0, 0, 1], j = J[v] ?? R; const hips = s.hips ?? id, spine = qmul(hips, s.spine ?? id), chest = qmul(spine, s.chest ?? id), head = qmul(chest, s.head ?? id); set(0, hips); set(1, spine); set(2, chest); set(3, qn([0, 1, 2, 3].map(k => chest[k] + head[k]) as Q4)); set(4, head);
    const arm = (c: number, a?: V3, f?: V3, h?: V3) => { set(c, chest); const go = (i: number, to: V3 | undefined, end: V3, from: Q4) => { const r = norm(sub3(end, j[i])), now = qrot(from, r); set(i, to ? qmul(qto(now, norm(to)), from) : from); }; go(c + 1, a, j[c + 2], get(c)); go(c + 2, f ?? a, j[c + 3], get(c + 1)); const pal: V3 = norm(sub3(j[c + 3], j[c + 2])); set(c + 3, h ? qmul(qto(qrot(get(c + 2), pal), norm(h)), get(c + 2)) : get(c + 2)); if (a) { const lift = Math.max(0, norm(a)[1]) * 0.5, sgn = c === 5 ? 1 : -1; set(c, qmul(chest, qax([0, 0, 1], lift * sgn))); } }; arm(5, s.aL, s.fL, s.hL); arm(9, s.aR, s.fR, s.hR);
    const leg = (c: number, t?: V3, k?: V3, f?: V3) => { const go = (i: number, to: V3 | undefined, end: V3, from: Q4) => { const r = norm(sub3(end, j[i])), now = qrot(from, r); set(i, to ? qmul(qto(now, norm(to)), from) : from); }; go(c, t, j[c + 1], hips); go(c + 1, k ?? t, j[c + 2], get(c)); const fr = norm(sub3(j[c + 3], j[c + 2])); const flat = f ?? null; set(c + 2, flat ? qmul(qto(qrot(get(c + 1), fr), norm(flat)), get(c + 1)) : get(c + 1)); set(c + 3, get(c + 2)); }; leg(13, s.tL, s.sL, s.kL); leg(17, s.tR, s.sR, s.kR); o.p = s.p ? [...s.p] as V3 : [...j[0]] as V3; return o; };
  const joints = (o: Pose, v = 0): V3[] => { const j = J[v], out: V3[] = [o.p]; for (let i = 1; i < NB; i++) { const p = par[i], q = [...o.q.subarray(p * 4, p * 4 + 4)] as Q4, d = qrot(q, sub3(j[i], j[p])); out.push([out[p][0] + d[0], out[p][1] + d[1], out[p][2] + d[2]]); } return out; };
  /* stand the lower foot on the grass */
  const ground = (o: Pose, v = 0, extra = 0): Pose => { const s = joints(o, v), j = J[v], low = Math.min(s[15][1] - j[15][1], s[16][1] - j[16][1], s[19][1] - j[19][1], s[20][1] - j[20][1]); return { q: o.q, p: [o.p[0], o.p[1] - low + extra, o.p[2]] }; };

  const SOFT = bolt ? (bolt as Bolt).NC : 0, VERT = `#define SOFT ${SOFT}
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in uvec4 aB; layout(location=3) in vec4 aW; layout(location=4) in vec4 aT; layout(location=5) in vec2 aU; uniform mat4 uVP; uniform highp sampler2D uBones; uniform int uWho,uPart,uSoft; uniform highp sampler2D uCloth; uniform float uKeep;
mat4 bone(uint b){ int x=int(b)*3; vec4 r0=texelFetch(uBones,ivec2(x,uWho),0),r1=texelFetch(uBones,ivec2(x+1,uWho),0),r2=texelFetch(uBones,ivec2(x+2,uWho),0); return transpose(mat4(r0,r1,r2,vec4(0,0,0,1))); }
mat4 skin(){ return bone(aB.x)*aW.x+bone(aB.y)*aW.y+bone(aB.z)*aW.z+bone(aB.w)*aW.w; }
/* a kit that is being simulated: where each stitch is now, and which way it faces */
vec3 sewn(int k){ return texelFetch(uCloth,ivec2(gl_VertexID%1024,uSoft*6+k*3+gl_VertexID/1024),0).xyz; }
/* the keeper's sleeves and gloves are his own arms, a little thicker */
vec3 fit(){ bool arm=uPart==0&&uKeep>.5&&aU.y>.578&&(aU.x<.29||aU.x>.71); return aP+(arm?aN*(aU.y>.868?.0095:.0105):vec3(0.)); }`;
  const body = G.prog(`${VERT} out vec3 vP; out vec3 vN; out vec4 vT; out vec3 vR; out vec3 vH; out vec2 vU; void main(){ mat4 m=skin(); vH=mat3(m)*(aP-vec3(0.,1.83,-.045)); vec4 w=m*vec4(fit(),1.); vN=mat3(m)*aN; if(uSoft>=0&&gl_VertexID<SOFT){ w=vec4(sewn(0),1.); vN=sewn(1); } vP=w.xyz; vT=vec4(mat3(m)*aT.xyz,aT.w); vR=aP; vU=aU; gl_Position=uVP*w; }`,
    `in vec3 vP; in vec3 vN; in vec4 vT; in vec3 vR; in vec3 vH; in vec2 vU; out vec4 o; uniform sampler2D uC,uB,uNo; uniform int uPart; uniform vec3 uTone,uHair; uniform vec4 uRim; uniform float uKeep,uNum; uniform vec3 uInk; //LIGHT
float ggx(float nh,float r){ float a=r*r,d=nh*nh*(a*a-1.)+1.; return a*a/(3.1416*d*d); }
vec3 L_[3]=vec3[3](vec3(.86,.42,-.28),vec3(-.80,.45,-.40),vec3(.10,.50,.86));
void main(){ vec4 t=texture(uC,vU,-.4); vec3 g=normalize(vN+vec3(1e-6,2e-6,1e-6)),v=normalize(uEye-vP); if(!gl_FrontFacing&&uPart!=1) g=-g; float dist=length(uEye-vP);
 if(uPart==2&&t.a<.30+.35*ign(gl_FragCoord.xy)) discard;
 vec3 b=pow(max(t.rgb,0.),vec3(2.2)); float skin_=0.,hair=0.,eye=0.,boot=0.,rough=.62,f0=.04,cloth=0.; vec3 n=g; vec3 T=normalize(vT.xyz-g*dot(g,vT.xyz)+vec3(1e-6,0.,2e-6)),B=cross(g,T)*vT.w; vec4 m=vec4(.5,.5,.3,1.);
 if(uPart<2){ m=texture(uB,vU,-.6); vec2 q=(m.xy*2.-1.)*(uPart==0?1.15:1.35); n=normalize(T*q.x-B*q.y+g*sqrt(max(.05,1.-dot(q,q)))); }
 if(uPart==0){ skin_=smoothstep(.45,.9,t.a); boot=1.-smoothstep(.13,.23,t.a); cloth=1.-max(skin_,boot); b=mix(b,b*uTone,skin_);
  if(uKeep>.5&&vU.y>.578&&(vU.x<.29||vU.x>.71)&&skin_>.0){ float glv=smoothstep(.866,.870,vU.y); float f=ns(vec2(vR.y*26.+vR.x*20.,vR.z*30.)),f2=ns(vec2(vR.y*26.+vR.x*20.+.4,vR.z*30.+.4)); n=normalize(g+(f-f2)*vec3(.5,.7,.5)*(1.-glv)); float seam=step(.9,fract(vU.x*38.))*glv; b=mix(vec3(.034)*(.75+.5*f),vec3(.72,.68,.6)*(1.-.45*seam)*(.85+.2*f),glv); b*=1.-.6*(1.-smoothstep(.0,.004,abs(vU.y-.868))); skin_=0.; cloth=1.; }
  /* shirt numbers, printed in the site's own type: big on the back, small on the front */
  if(uNum>=0.){ vec2 bk=vec2((.565-vU.x)/.13,(.372-vU.y)/.175),fr=vec2((vU.x-.462)/.076,(vU.y-.600)/.082); bool back=bk.x>0.&&bk.x<1.&&bk.y>0.&&bk.y<1.; vec2 k=back?bk:fr; if(k.x>.02&&k.x<.98&&k.y>.02&&k.y<.98){ float px=length(vec2(dFdx(vU.x),dFdy(vU.y)))*(back?980.:1700.); b=mix(b,uInk*(.8+.25*t.g),textureLod(uNo,vec2((k.x+uNum)/8.,k.y),max(0.,log2(max(px,1e-4)))).r*.96); rough=.45; } }
  /* a knit you can only see up close, and rain on the shoulders */
  float near=1.-smoothstep(1.2,3.4,dist); vec2 w=vU*vec2(900.,900.); n=normalize(n+(T*sin(w.x*3.1416)+B*sin(w.y*3.1416+floor(w.x)*1.57))*.10*near*cloth); float wet=smoothstep(.2,.95,g.y)*.7*ns(vR.xz*34.+vR.y*20.)+.18; b*=1.-.38*wet*cloth; rough=mix(mix(.74,.46,wet*cloth),.36,boot); f0=mix(.035,.06,boot); }
 else if(uPart==1){ hair=smoothstep(.86,.70,t.a)*smoothstep(.45,.55,t.a); eye=smoothstep(.27,.32,t.a)*smoothstep(.45,.40,t.a); skin_=max(0.,1.-hair-eye); if(t.a<.26) skin_=0.; b=mix(b,b*uHair,hair); }
 else { hair=1.; b*=uHair; n=normalize(g+vec3(0.,.35,0.)); }
 if(skin_>.01){ float pore=ns(vR.xy*1300.+vR.z*700.)-.5,p2=ns(vR.yz*1300.+vR.x*700.)-.5; float near=1.-smoothstep(.5,1.8,dist); n=normalize(n+vec3(pore,p2,pore-p2)*.16*near*skin_); rough=mix(rough,.52-.12*m.z,skin_); f0=mix(f0,.024+.016*m.z,skin_); }
 if(eye>.5){ rough=.07; f0=.05; n=g; b*=1.15; }
 vec3 sun=normalize(uSun); float s=lit(vP,g),nl=dot(n,sun),gl=dot(g,sun); s=mix(1.,s,smoothstep(-.05,.2,gl));
 vec3 wr=vec3(.34,.13,.07)*skin_; vec3 soft=vec3(mix(nl,gl,.65*skin_),mix(nl,gl,.35*skin_),mix(nl,gl,.2*skin_)); vec3 dif=uSunC*mix(vec3(s),vec3(mix(s,1.,.10*skin_),s,s),1.)*max(vec3(0.),(soft+wr)/(1.+wr)*(1.-.4*wr));
 vec3 spc=vec3(0.); float nv=max(dot(n,v),.02); vec3 hv=normalize(sun+v); float nh=max(dot(n,hv),0.),fh=f0+(1.-f0)*pow(1.-max(dot(hv,v),0.),5.); spc+=uSunC*s*max(nl,0.)*min(14.,ggx(nh,rough))*fh*.55;
 /* the other three stands of floodlights: weaker, unshadowed, and the reason a night match has a rim on everybody */
 for(int i=0;i<3;i++){ vec3 l=normalize(L_[i]); float d=max(0.,(dot(n,l)+.12*skin_)/(1.+.12*skin_)); vec3 c=uSunC*(i==2?.12:.26); dif+=c*d; vec3 q=normalize(l+v); spc+=c*d*min(14.,ggx(max(dot(n,q),0.),rough))*(f0+(1.-f0)*pow(1.-max(dot(q,v),0.),5.))*.8; }
 if(hair>.3){ vec3 td=normalize(vH-g*dot(g,vH)+g*.02+vec3(1e-5)); td=normalize(td+g*(ns(vec2(vU.x*900.,vU.y*60.))-.5)*.5); float th=dot(td,hv),k=sqrt(max(0.,1.-th*th)); spc=uSunC*s*(pow(k,70.)*.035+pow(k,14.)*.16*b)*smoothstep(-.2,.4,gl)*hair+spc*(1.-hair)*.5; }
 vec3 L,S; lamps(vP,n,-v,mix(60.,10.,rough),L,S); vec3 a=mix(uLow,uSky,n.y*.5+.5); float cav=mix(1.,.72+.28*smoothstep(-.4,.5,dot(n,g)*2.-1.),1.);
 vec3 c=b*(a*cav+dif+L)+spc+S*f0*7.; float fr=pow(1.-nv,5.); c+=air(reflect(-v,n))*(f0+(1.-f0)*fr)*(1.-rough)*.7; c+=uRim.rgb*uRim.a*pow(1.-max(dot(v,g),0.),3.2)*(.10+.6*b)*(.3+.7*max(0.,g.y*.6+.4)); if(!gl_FrontFacing&&uPart==0) c*=.3;
 o=vec4(haze(c,vP),1.); }`);
  const deep = K.prog(`${VERT} void main(){ vec4 w=skin()*vec4(fit(),1.); if(uSoft>=0&&gl_VertexID<SOFT) w=vec4(sewn(0),1.); gl_Position=uVP*w; }`, "void main(){}");
  const bt = gl.createTexture()!, data = new Float32Array(max * FB * 3 * 4), UB = 6, UN = 7; gl.activeTexture(gl.TEXTURE0 + UB); gl.bindTexture(gl.TEXTURE_2D, bt); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, FB * 3, max); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  /* the few players near enough for it to show get their kit simulated, everybody else wears it ironed on */
  const UK = 11, MS = G.small ? 1 : 3, kt = gl.createTexture()!, kd = new Float32Array(1024 * 6 * 4), suits = new Map<number, ReturnType<typeof garment>>(); gl.activeTexture(gl.TEXTURE0 + UK); gl.bindTexture(gl.TEXTURE_2D, kt); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, 1024, 6 * MS); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  const wear = (dt: number, eye: V3, t: number) => { if (!bolt) return; const near = men.map((m, i) => ({ m, i, d: Math.hypot(m.at[0] - eye[0], m.at[2] - eye[2]) })).filter(e => e.d < 13).sort((a, b) => a.d - b.d).slice(0, MS), on = new Set(near.map(e => e.m.v)); for (const [v, s] of suits) if (!on.has(v)) s.rest(); men.forEach(m => (m.soft = -1)); near.forEach((e, k) => { let s = suits.get(e.m.v); if (!s) suits.set(e.m.v, (s = garment(bolt!))); const X = e.m.X, g = (a: number, b: number) => [...X[a], ...X[b]]; s.step(data, e.i * FB * 12, e.m.s, dt, [1.1 + Math.sin(t * 1.7) * 0.8 + Math.sin(t * 4.3) * 0.4, 0, 0.5 + Math.sin(t * 1.1 + 2) * 0.7], [g(13, 14), g(17, 18)], G.small ? 3 : 5); s.write(kd, 1024, 3); e.m.soft = k; gl.activeTexture(gl.TEXTURE0 + UK); gl.bindTexture(gl.TEXTURE_2D, kt); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, k * 6, 1024, 6, gl.RGBA, gl.FLOAT, kd); }); };
  /* shirt numbers, set in the site's own type */
  const nc = document.createElement("canvas"); nc.width = 1024; nc.height = 128; const nx = nc.getContext("2d", { willReadFrequently: true })!, nt_ = gl.createTexture()!, letter = () => { nx.fillStyle = "#000"; nx.fillRect(0, 0, 1024, 128); nx.fillStyle = "#fff"; nx.textAlign = "center"; nx.textBaseline = "middle"; nx.font = `900 118px "Archivo", "Arial Narrow", sans-serif`; NOS.forEach((t, i) => { nx.save(); nx.translate(i * 128 + 64, 68); nx.scale(t.length > 1 ? 0.78 : 0.95, 1); nx.fillText(t, 0, 0); nx.restore(); }); gl.activeTexture(gl.TEXTURE0 + UN); gl.bindTexture(gl.TEXTURE_2D, nt_); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, nc); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }; letter(); document.fonts?.ready.then(letter).catch(() => undefined);
  type Man = { v: number; look: Look; at: V3; X: V3[]; s: number; soft: number }; let men: Man[] = [];
  const JAW = 21, LID = 22, EL = 23, ER = 24, BROW = 25, F1L = 26, F2L = 27, F1R = 28, F2R = 29;
  /* put one player in the world: feet at `at`, facing `turn` (0 looks down +z) */
  const put = (o: Pose, atP: V3, turn: number, v: number, look: Look, s = 1, face: Face = {}) => {
    if (men.length >= max) return; const w = men.length, y = qax([0, 1, 0], turn), js = joints(o, v), rest = J[v], write = (i: number, q: Q4, p: V3) => { const [a, b, c, d] = q, m = [1 - 2 * (b * b + c * c), 2 * (a * b - c * d), 2 * (a * c + b * d), 2 * (a * b + c * d), 1 - 2 * (a * a + c * c), 2 * (b * c - a * d), 2 * (a * c - b * d), 2 * (b * c + a * d), 1 - 2 * (a * a + b * b)], r = rest[i], k = (w * FB + i) * 12; for (let e = 0; e < 3; e++) { const x = m[e * 3] * s, z = m[e * 3 + 1] * s, u = m[e * 3 + 2] * s; data[k + e * 4] = x; data[k + e * 4 + 1] = z; data[k + e * 4 + 2] = u; data[k + e * 4 + 3] = p[e] * s + atP[e] - (x * r[0] + z * r[1] + u * r[2]); } };
    const Q: Q4[] = [], X: V3[] = []; for (let i = 0; i < NB; i++) { Q[i] = qmul(y, [...o.q.subarray(i * 4, i * 4 + 4)] as Q4); X[i] = qrot(y, js[i]); write(i, Q[i], X[i]); }
    const hang = (i: number, r: Q4, push: V3 = [0, 0, 0]) => { const p = par[i], d = qrot(Q[p], sub3(add3(rest[i], push), rest[p])); Q[i] = qmul(Q[p], r); X[i] = [X[p][0] + d[0], X[p][1] + d[1], X[p][2] + d[2]]; write(i, Q[i], X[i]); }, c = face.curl ?? 0.35;
    hang(JAW, qax([1, 0, 0], face.jaw ?? 0)); hang(LID, qax([1, 0, 0], face.lid ?? 0)); for (const i of [EL, ER]) hang(i, qeu(face.y ?? 0, face.x ?? 0, 0)); hang(BROW, [0, 0, 0, 1], [0, face.brow ?? 0, 0]);
    /* fingers fold about the line across the palm */
    for (const [a, b, h_, g] of [[F1L, F2L, 8, 1], [F1R, F2R, 12, -1]]) { const along = norm(sub3(rest[a], rest[h_])), ax = norm(cross(along, [g, 0.35, 0])); hang(a, qax(ax, c)); hang(b, qax(ax, c * 1.25)); }
    const out = X.slice(0, NB).map(e => [e[0] * s + atP[0], e[1] * s + atP[1], e[2] * s + atP[2]] as V3); men.push({ v, look, at: out[0], X: out, s, soft: -1 }); return out;
  };
  const tex2 = (u: number, src: string) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, pics.get(src)!); };
  const each = (P_: typeof body, dress: boolean) => { P_.i("uBones", UB); men.forEach((m, i) => { const l = m.look; P_.i("uWho", i); P_.i("uCloth", UK); P_.f("uKeep", l.keeper ? 1 : 0); if (dress) { P_.f("uTone", ...l.tone); P_.f("uHair", ...(l.hair ?? [1, 1, 1])); P_.f("uNum", l.no ?? -1); P_.f("uInk", ...(l.keeper || l.no === 0 ? [0.74, 0.7, 0.62] : [0.03, 0.028, 0.028]) as V3); } for (const pi of h.men[m.v].parts as number[]) { const p = parts[pi]; if (!dress && p.k === 2) continue; P_.i("uPart", p.k); P_.i("uSoft", p.k === 0 ? m.soft : -1); if (dress) { tex2(CU, p.k === 0 ? l.kit : p.k === 1 ? pk.skins[p.l] : pk.cards[p.l]); if (p.k < 2) tex2(BU, p.k === 0 ? pk.kitN : pk.bumps[p.l]); } gl.bindVertexArray(p.vao); gl.drawElements(gl.TRIANGLES, p.c, gl.UNSIGNED_SHORT, 0); } }); };
  const bind = () => { body.use(); body.i("uNo", UN); body.i("uC", CU); body.i("uB", BU); gl.activeTexture(gl.TEXTURE0 + UN); gl.bindTexture(gl.TEXTURE_2D, nt_); };
  return {
    clips, play, mix, pose: sculptPose, joints, ground, put, J, need, clear() { men = []; }, rim: [1, 0.95, 0.85, 0.5] as [number, number, number, number], count: () => men.length,
    load(dt = 0, eye: V3 = [0, 1, 0], t = 0) { if (!men.length) return; wear(dt, eye, t); gl.activeTexture(gl.TEXTURE0 + UB); gl.bindTexture(gl.TEXTURE_2D, bt); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, FB * 3, men.length, gl.RGBA, gl.FLOAT, data, 0); },
    cast(sm: M) { if (!men.length) return; deep.use(); deep.m("uVP", sm); each(deep as typeof body, false); },
    draw() { if (!men.length) return; bind(); body.f("uRim", ...this.rim); each(body, true); },
  };
};
const NOS = ["7", "5", "4", "3", "8", "6", "1", "2"];
const sub3 = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
