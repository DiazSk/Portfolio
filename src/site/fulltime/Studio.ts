import { breathe, compiled } from "../gpu";
import { BOX_VS, DEPTH_VS, SKY_VS, add, kit, lensOf, mul, norm, ortho, toScreen, viewOf, type M, type Prog, type V3 } from "./Kit3D";
import { film, type Look } from "./Film";
/* One lighting stage for every game: a sun that casts soft shadows, a handful of lamps, a floor and a sky that each game paints itself,
   and the film at the end. A world hands over its shapes and a camera, and gets a picture back. */
export type Shot = { eye: V3; dir: V3; up?: V3; h: number; sun: V3; sunC: V3; sky: V3; low: V3; fog: V3; haze: [number, number]; night?: number; t: number; mid: V3; reach: number; near?: number; far?: number; shift?: [number, number]; look: Omit<Look, "lens" | "n" | "f"> };
export type Layer = { put: (m: M, s: V3, o: V3, c: V3, glow?: number) => void; clear: () => void; load: () => void; draw: () => void; count: () => number; bev: number; cast: boolean; show: boolean };
export const studio = async (cv: HTMLCanvasElement, o: { air: string; floor: string; lamps?: number; smoke?: number; more?: string }) => {
  const K = kit(cv); if (!K) return null; await breathe();
  const { gl } = K, small = matchMedia("(max-width: 760px)").matches, NL = o.lamps ?? 6, SM = small ? 1536 : 2048;
  const LIGHT = `uniform highp sampler2DShadow uMap; uniform mat4 uSM; uniform vec3 uSun,uSunC,uSky,uLow,uEye,uFogC; uniform vec2 uHaze; uniform float uNight,uT,uTex; uniform vec4 uLp[${NL}],uLc[${NL}],uLd[${NL}]; uniform vec4 uE[4]; uniform int uNL; ${o.more ?? ""}
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
float ln(float d,float w){ float e=fwidth(d); return 1.-smoothstep(w-e,w+e,abs(d)); }
float lit(vec3 p,vec3 n){ vec4 q=uSM*vec4(p+n*uTex*2.2,1.); vec3 c=q.xyz*.5+.5; if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.) return 1.; float s=0.,a=ign(gl_FragCoord.xy)*6.283; for(int i=0;i<8;i++){ float r=sqrt((float(i)+.5)/8.)*2.4; s+=texture(uMap,vec3(c.xy+vec2(cos(a),sin(a))*r/${SM}.,c.z-.0012)); a+=2.399963; } return s/8.; }
void lamps(vec3 p,vec3 n,vec3 v,float shine,out vec3 dif,out vec3 spc){ dif=vec3(0.); spc=vec3(0.); vec3 r=reflect(v,n); for(int i=0;i<uNL;i++){ vec3 d=uLp[i].xyz-p; float q=dot(d,d),R=uLp[i].w; if(q>R*R) continue; float l=sqrt(q); d/=l; float a=1.-l/R; a*=a; if(uLc[i].w>0.) a*=smoothstep(uLc[i].w,mix(uLc[i].w,1.,.5),dot(-d,uLd[i].xyz)); dif+=uLc[i].rgb*a*(max(dot(n,d),0.)*.85+.15); spc+=uLc[i].rgb*a*pow(max(dot(r,d),0.),shine); } }
${o.air}
vec3 haze(vec3 c,vec3 p){ return mix(c,uFogC,1.-exp(-pow(max(0.,length(p-uEye)-uHaze.x)*uHaze.y,1.6))); }
/* the same light on everything: b colour, k material */
vec3 shade(vec3 p,vec3 n,vec3 b,float k,float glow){ b=pow(max(b,0.),vec3(2.2)); vec3 v=normalize(p-uEye); float d=max(0.,dot(n,uSun)),s=d>0.?lit(p,n):0.; vec3 a=mix(uLow,uSky,n.y*.5+.5),L,S; lamps(p,n,v,k>.5&&k!=2.?60.:14.,L,S); vec3 c=b*(a+uSunC*d*s+L); float f=pow(1.-max(dot(-v,n),0.),5.); vec3 r=reflect(v,n);
  if(k==1.) c+=air(r)*(.05+.75*f)+uSunC*s*pow(max(dot(r,uSun),0.),90.)*1.2+S*.8; else if(k==3.) c=b*a+air(r)*(.16+.8*f)+uSunC*s*pow(max(dot(r,uSun),0.),300.)*4.+S; else if(k==4.) c=b*(air(r)*.95+a*.35+uSunC*d*s*.35)+S+uSunC*s*pow(max(dot(r,uSun),0.),60.); else if(k==5.) c=b*(.55+uNight*3.2+glow); else c+=S*.05; return c; }`;
  const boxP = K.prog(BOX_VS, `in vec3 vP; in vec3 vN; in vec4 vC; flat in float vM; out vec4 o; ${LIGHT} void main(){ vec3 n=normalize(vN),v=normalize(vP-uEye); if(!gl_FrontFacing&&vM>.5) n=dot(n,v)>0.?-n:n; vec3 c=shade(vP,n,vC.rgb,vM,vC.a); if(vM<1.5) c=mix(c,pow(vC.rgb,vec3(2.2))*max(1.,vC.a),min(1.,vC.a)); o=vec4(haze(c,vP),1.); }`);
  const floorP = K.prog(`layout(location=0) in vec2 aQ; uniform mat4 uVP; uniform vec3 uG0,uG1,uG2; out vec3 vP; void main(){ vP=uG0+uG1*aQ.x+uG2*aQ.y; gl_Position=uVP*vec4(vP,1.); }`, `in vec3 vP; out vec4 o; uniform vec3 uGN; ${LIGHT} ${o.floor}
void main(){ vec3 n=uGN; float wet=0.; vec3 b=pow(max(ground(vP,n,wet),0.),vec3(2.2)); vec3 v=normalize(vP-uEye),L,S; float s=lit(vP,uGN); lamps(vP,n,v,mix(9.,70.,wet),L,S); vec3 q=b*(mix(uLow,uSky,uGN.y*.5+.5)+uSunC*max(0.,dot(n,uSun))*s+L); float f=pow(1.-max(-dot(v,uGN),0.),4.); vec3 r=reflect(v,n); q+=air(r)*wet*(.10+.7*f)+S*mix(.12,1.1,wet)+uSunC*s*pow(max(dot(r,uSun),0.),mix(18.,160.,wet))*mix(.05,1.,wet); o=vec4(haze(q,vP)+(ign(gl_FragCoord.xy)-.5)/220.,1.); }`);
  const skyP = K.prog(SKY_VS, `in vec2 vQ; out vec4 o; uniform vec3 uR,uU,uF; uniform vec2 uLens; ${LIGHT} void main(){ o=vec4(air(normalize(uF+uR*vQ.x*uLens.x+uU*vQ.y*uLens.y))+(ign(gl_FragCoord.xy)-.5)/160.,1.); }`);
  const depP = K.prog(DEPTH_VS, "void main(){}"), reel = film(gl, K.quad, small); await breathe(); const fog = K.smoke(o.smoke ?? (small ? 150 : 300), 1), mine: Prog[] = [boxP, floorP, skyP];
  await breathe();
  let fine = false; const ok = () => { if (fine) return true; try { K.check(); reel.check(); fine = true; } catch (e) { console.warn(e); } return fine; };
  const tex = gl.createTexture()!, fb = gl.createFramebuffer()!; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const card = K.vao(() => { K.buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); K.attr(0, 2, 0, 0); });
  const layers: Layer[] = [], layer = (c: ReturnType<typeof K.printer>, bev: number, cast: boolean): Layer => { let dirty = true; const l: Layer = { ...c, put(...v) { dirty = true; c.put(...v); }, clear() { dirty = true; c.clear(); }, load() { if (dirty) { c.load(); dirty = false; } }, bev, cast, show: true }; layers.push(l); return l; };
  const lp = new Float32Array(NL * 4), lc = new Float32Array(NL * 4), ld = new Float32Array(NL * 4), extra = new Float32Array(16); let nl = 0, cam = { eye: [0, 0, 0] as V3, r: [1, 0, 0] as V3, u: [0, 1, 0] as V3, f: [0, 0, -1] as V3, h: 0.5, asp: 1, vp: new Float32Array(16) as M };
  const floor = { on: true, at: [0, 0, 0] as V3, x: [200, 0, 0] as V3, y: [0, 0, 200] as V3, n: [0, 1, 0] as V3 };
  return {
    K, gl, small, ok, built: () => compiled(gl, [...K.all(), ...reel.all()]), LIGHT, fog, floor, extra, size: reel.size,
    boxes: (max: number, bev = 0.05, cast = true) => layer(K.printer(max), bev, cast), shape: (d: Float32Array, max: number, cast = true) => layer(K.mesh(d, max), -1, cast),
    /* a program that wants the same light as everything else */
    prog(v: string, f: string) { const p = K.prog(v, f.replace("//LIGHT", LIGHT)); mine.push(p); return p; },
    lamp(p: V3, reach: number, c: V3, k = 1, dir?: V3, cone = 0) { if (nl >= NL || k < 0.004) return; lp.set([...p, reach], nl * 4); lc.set([c[0] * k, c[1] * k, c[2] * k, cone], nl * 4); if (dir) ld.set([...norm(dir), 0], nl * 4); nl++; },
    frame(s: Shot, solid?: (vp: M) => void, clear?: (vp: M, r: V3, u: V3, f: V3) => void, dust?: [number, V3], cast?: (sm: M) => void) {
      const asp = cv.width / cv.height, n = s.near ?? 0.3, f = s.far ?? 260, sun = norm(s.sun), D = s.reach * 2.2, v = viewOf(s.eye, s.dir, s.up), lens = lensOf(s.h, asp, n, f); if (s.shift) { lens[8] = -s.shift[0]; lens[9] = -s.shift[1]; }
      const vp = mul(lens, v.v), sv = viewOf(add(s.mid, sun, D), [-sun[0], -sun[1], -sun[2]], Math.abs(sun[1]) > 0.98 ? [0, 0, -1] : [0, 1, 0]), sm = mul(ortho(s.reach, 1, D * 2.1), sv.v); cam = { eye: s.eye, r: v.r, u: v.u, f: v.f, h: s.h, asp, vp };
      for (const l of layers) l.load();
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); depP.use(); depP.m("uVP", sm); for (const l of layers) if (l.cast && l.show) { depP.f("uBev", l.bev < 0 ? -1 : 0); l.draw(); } cast?.(sm);
      reel.open(s.fog); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
      for (const p of mine) { p.use(); p.m("uVP", vp); p.m("uSM", sm); p.f("uSun", ...sun); p.f("uSunC", ...s.sunC); p.f("uSky", ...s.sky); p.f("uLow", ...s.low); p.f("uFogC", ...s.fog); p.f("uEye", ...s.eye); p.f("uHaze", ...s.haze); p.f("uNight", s.night ?? 0); p.f("uT", s.t); p.f("uTex", (s.reach * 2) / SM); p.i("uMap", 0); p.v4("uLp", lp); p.v4("uLc", lc); p.v4("uLd", ld); p.v4("uE", extra); p.i("uNL", nl); }
      boxP.use(); for (const l of layers) if (l.show) { boxP.f("uBev", l.bev); l.draw(); }
      solid?.(vp);
      if (floor.on) { floorP.use(); floorP.f("uG0", ...floor.at); floorP.f("uG1", ...floor.x); floorP.f("uG2", ...floor.y); floorP.f("uGN", ...floor.n); gl.bindVertexArray(card); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      skyP.use(); skyP.f("uR", ...v.r); skyP.f("uU", ...v.u); skyP.f("uF", ...v.f); skyP.f("uLens", s.h * asp, s.h); K.sky();
      clear?.(vp, v.r, v.u, v.f); fog.draw(vp, v.r, v.u, v.f, s.eye, dust?.[0] ?? -99, dust?.[1]); reel.close({ ...s.look, lens, n, f }); nl = 0;
    },
    /* where a point on the picture looks to, and where a point in the world lands on it: both in 0 to 1 */
    ray(x: number, y: number): V3 { return norm(add(add(cam.f, cam.r, (x * 2 - 1) * cam.h * cam.asp), cam.u, (1 - y * 2) * cam.h)); }, eye: () => cam.eye, seen: (p: V3) => toScreen(cam.vp, p, 1, 1),
    end() { gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
};
export type Studio = NonNullable<Awaited<ReturnType<typeof studio>>>;
