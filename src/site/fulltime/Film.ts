import { compiler, type M, type V3 } from "./Kit3D";
/* The film: the world is drawn into a deep-colour picture first, then contact shadow, glow, focus, speed and grade go on in one go.
   With grade 0 the picture passes through untouched, so a scene can melt into the flat page. */
export type Look = { lens: M; n: number; f: number; rad: number; ao: number; glow: number; grade: number; focus?: [number, number, number]; speed?: number; at?: [number, number]; fringe?: number; flash?: [number, number, number, number]; tint?: V3; vig?: number; t?: number };
const FULL = `layout(location=0) in vec2 aQ; void main(){ gl_Position=vec4(aQ,0.,1.); }`;
const AO = `uniform highp sampler2D uD; uniform vec4 uL,uN; uniform vec2 uPx; out vec4 o;
float lin(float d){ return uN.x*uN.y/(uN.y-d*(uN.y-uN.x)); } vec3 at(vec2 u){ vec2 S=vec2(textureSize(uD,0)); u=(clamp(floor(u*S),vec2(0.),S-1.)+.5)/S; float z=lin(texture(uD,u).r); return vec3((u*2.-1.+uL.zw)*z/uL.xy,-z); }
void main(){ vec2 u=gl_FragCoord.xy*uPx; vec3 p=at(u); if(-p.z>uN.y*.6){ o=vec4(1.); return; } vec2 ex=vec2(uPx.x,0.),ey=vec2(0.,uPx.y); vec3 a=at(u+ex)-p,b=p-at(u-ex),c=at(u+ey)-p,d=p-at(u-ey); vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
  float R=min(uN.z*uL.y*.5/(-p.z)/uPx.y,uN.w); ivec2 g=ivec2(gl_FragCoord.xy)&3; float r0=float((g.x*5+g.y*7+((g.x^g.y)<<2))&15)/16.; float s=0.,r2=uN.z*uN.z;
  for(int i=0;i<10;i++){ float k=(float(i)+r0+.3)/10.6,t=(r0+float(i)*.381966)*6.28319; vec3 v=at(u+vec2(cos(t),sin(t))*R*k*uPx)-p; float q=dot(v,v); s+=max(0.,dot(v,n)-.0016*-p.z-.012)*max(0.,1.-q/r2)/(sqrt(q)+.04); }
  o=vec4(clamp(1.-s*.26,0.,1.),clamp(-p.z/uN.y,0.,1.),0.,1.); }`;
const SOFT = `uniform sampler2D uS; uniform highp sampler2D uD; uniform vec2 uPx; uniform vec2 uN; out vec4 o; float lin(float d){ return uN.x*uN.y/(uN.y-d*(uN.y-uN.x)); }
void main(){ vec2 u=gl_FragCoord.xy*uPx; float z=lin(texture(uD,u).r),s=0.,w=0.; for(int x=0;x<4;x++) for(int y=0;y<4;y++){ vec2 q=u+(vec2(x,y)-1.5)*uPx; float k=max(.001,1.-abs(lin(texture(uD,q).r)-z)*3./(1.+z*.05)); s+=texture(uS,q).r*k; w+=k; } o=vec4(s/w); }`;
const DOWN = `uniform sampler2D uS; uniform vec2 uPx,uH; uniform float uCut; out vec4 o; vec3 g(vec2 u){ vec3 c=min(texture(uS,u).rgb,vec3(9.)); if(uCut>0.){ float m=max(c.r,max(c.g,c.b)); c*=max(0.,m-uCut)/max(m,.001); } return c; }
void main(){ vec2 u=gl_FragCoord.xy*uPx; o=vec4((g(u)*4.+g(u+uH)+g(u-uH)+g(u+vec2(uH.x,-uH.y))+g(u+vec2(-uH.x,uH.y)))/8.,1.); }`;
const UP = `uniform sampler2D uS; uniform vec2 uPx,uH; out vec4 o; void main(){ vec2 u=gl_FragCoord.xy*uPx; vec3 c=texture(uS,u+vec2(-uH.x*2.,0.)).rgb+texture(uS,u+vec2(uH.x*2.,0.)).rgb+texture(uS,u+vec2(0.,uH.y*2.)).rgb+texture(uS,u-vec2(0.,uH.y*2.)).rgb; c+=2.*(texture(uS,u+uH).rgb+texture(uS,u-uH).rgb+texture(uS,u+vec2(uH.x,-uH.y)).rgb+texture(uS,u+vec2(-uH.x,uH.y)).rgb); o=vec4(c/12.,1.); }`;
const LAST = `uniform sampler2D uC,uB,uA,uH; uniform highp sampler2D uD; uniform vec2 uPx,uN,uAt; uniform vec4 uK,uFocus,uFlash; uniform vec3 uTint; uniform float uSpeed,uFringe,uT; out vec4 o;
float lin(float d){ return uN.x*uN.y/(uN.y-d*(uN.y-uN.x)); } float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
void main(){ vec2 u=gl_FragCoord.xy*uPx; vec3 c=texture(uC,u).rgb; float gr=uK.z; vec2 d=u-uAt; float asp=uPx.y/uPx.x, edge=length(d*vec2(asp,1.)), j=ign(gl_FragCoord.xy);
  if(uFocus.z>0.){ float z=lin(texture(uD,u).r), k=clamp((abs(z-uFocus.x)-uFocus.y)/(uFocus.y*2.+4.),0.,1.)*uFocus.z; if(k>.3){ vec3 s=vec3(0.); float a=j*6.283; for(int i=0;i<12;i++){ float r=sqrt((float(i)+.5)/12.)*k; s+=texture(uH,u+vec2(cos(a),sin(a))*r*uPx).rgb; a+=2.399963; } c=mix(c,s/12.,smoothstep(.3,1.8,k)); } }
  if(uSpeed>0.){ float s=uSpeed*smoothstep(.16,1.,edge); if(s>.002){ vec3 q=c; for(int i=1;i<8;i++) q+=texture(uC,u-d*s*(float(i)+j-.5)/8.).rgb; c=q/8.; } }
  if(uFringe>0.){ vec2 e=d*uFringe*edge; vec3 m=texture(uC,u).rgb; c.r+=texture(uC,u-e).r-m.r; c.b+=texture(uC,u+e).b-m.b; }
  float ao=mix(1.,texture(uA,u).r,uK.x); c*=mix(vec3(1.),mix(vec3(.10,.08,.08),vec3(1.),ao),step(.001,uK.x)); c+=texture(uB,u).rgb*uK.y;
  c=mix(c,uFlash.rgb,uFlash.a);
  /* light adds up in linear numbers and only becomes a picture here: a film curve with a soft shoulder, colour easing out of the brightest parts, then the screen's own gamma */
  if(gr>0.){ vec3 q=max(c*uTint,0.); q*=1.-uK.w*smoothstep(.40,1.15,edge)*1.3; float l=dot(q,vec3(.2126,.7152,.0722)); q=mix(q,vec3(l),.10+.35*smoothstep(1.2,8.,l)); q*=.72; q=(q*(2.51*q+.03))/(q*(2.43*q+.59)+.14); q=pow(clamp(q,0.,1.),vec3(1./2.2)); q=mix(q,q*q*(3.-2.*q),.10); float w=dot(q,vec3(.3,.59,.11)); q+=mix(vec3(-.004,.002,.008),vec3(.010,.004,-.008),w); q+=(j-.5)*.010+(fract(sin(dot(gl_FragCoord.xy+uT*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.020; c=mix(c,q,gr); }
  o=vec4(c+(j-.5)/255.,1.); }`;
export const film = (gl: WebGL2RenderingContext, quad: WebGLVertexArrayObject, phone: boolean) => {
  const deep = !!gl.getExtension("EXT_color_buffer_float") || !!gl.getExtension("EXT_color_buffer_half_float"), { prog, check, all } = compiler(gl), ao = prog(FULL, AO), soft = prog(FULL, SOFT), down = prog(FULL, DOWN), up = prog(FULL, UP), last = prog(FULL, LAST), U = 8, LV = phone ? 5 : 6;
  type T = { t: WebGLTexture; f: WebGLFramebuffer; w: number; h: number }; let made: T[] = [], rb: WebGLRenderbuffer[] = [], W = 1, H = 1, ms: WebGLFramebuffer, main: T, dep: WebGLTexture, a1: T, a2: T, half: T, lv: T[] = [];
  const tex = (w: number, h: number, fmt: number, near = false) => { const t = gl.createTexture()!; gl.activeTexture(gl.TEXTURE0 + U); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, fmt, w, h); const k = near ? gl.NEAREST : gl.LINEAR; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, k); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, k); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  const target = (w: number, h: number, fmt: number): T => { w = Math.max(1, w | 0); h = Math.max(1, h | 0); const t = tex(w, h, fmt), f = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); const o = { t, f, w, h }; made.push(o); return o; };
  const bind = (u: number, t: WebGLTexture) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); };
  const to = (t: T | null) => { gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.f : null); gl.viewport(0, 0, t ? t.w : W, t ? t.h : H); }, go = () => { gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  return {
    check, all,
    size(w: number, h: number) {
      if (w === W && h === H) return; W = w; H = h; for (const m of made) { gl.deleteTexture(m.t); gl.deleteFramebuffer(m.f); } if (dep) gl.deleteTexture(dep); if (ms) gl.deleteFramebuffer(ms); rb.forEach(r => gl.deleteRenderbuffer(r)); made = []; rb = [];
      const C = deep ? gl.RGBA16F : gl.RGBA8, B = deep && gl.getExtension("EXT_color_buffer_float") ? gl.R11F_G11F_B10F : C, S = Math.min(4, gl.getParameter(gl.MAX_SAMPLES) as number);
      main = target(w, h, C); dep = tex(w, h, gl.DEPTH_COMPONENT24, true); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, dep, 0);
      ms = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, ms); for (const [f, a] of [[C, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) { const r = gl.createRenderbuffer()!; rb.push(r); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, S, f, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a, gl.RENDERBUFFER, r); }
      a1 = target(w / 2, h / 2, gl.RGBA8); a2 = target(w / 2, h / 2, gl.RGBA8); half = target(w / 2, h / 2, B); lv = Array.from({ length: LV }, (_, i) => target(w / (4 << i), h / (4 << i), B)); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    },
    open(c: V3) { gl.bindFramebuffer(gl.FRAMEBUFFER, ms); gl.viewport(0, 0, W, H); gl.clearColor(c[0], c[1], c[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); },
    close(k: Look) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, main.f); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      const L = k.lens, shade = k.ao > 0.01; bind(U, main.t); bind(U + 1, dep);
      if (shade) { to(a1); ao.use(); ao.i("uD", U + 1); ao.f("uL", L[0], L[5], L[8], L[9]); ao.f("uN", k.n, k.f, k.rad, phone ? 40 : 64); ao.f("uPx", 1 / a1.w, 1 / a1.h); go(); to(a2); bind(U + 2, a1.t); soft.use(); soft.i("uS", U + 2); soft.i("uD", U + 1); soft.f("uPx", 1 / a2.w, 1 / a2.h); soft.f("uN", k.n, k.f); go(); }
      const glow = k.glow > 0.01, dof = k.focus && k.focus[2] > 0.3;
      const pass = (p: typeof down, src: T, dst: T, cut = 0) => { to(dst); bind(U + 3, src.t); p.use(); p.i("uS", U + 3); p.f("uPx", 1 / dst.w, 1 / dst.h); p.f("uH", (p === down ? 1 : 0.5) / src.w, (p === down ? 1 : 0.5) / src.h); if (p === down) p.f("uCut", cut); go(); };
      if (glow || dof) pass(down, main, half); if (glow) { pass(down, half, lv[0], 2.1); for (let i = 1; i < LV; i++) pass(down, lv[i - 1], lv[i]); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let i = LV - 1; i > 0; i--) pass(up, lv[i], lv[i - 1]); gl.disable(gl.BLEND); }
      to(null); bind(U + 2, lv[0].t); bind(U + 3, a2.t); bind(U + 4, half.t); last.use(); last.i("uC", U); last.i("uD", U + 1); last.i("uB", U + 2); last.i("uA", U + 3); last.i("uH", U + 4); last.f("uPx", 1 / W, 1 / H); last.f("uN", k.n, k.f); last.f("uAt", ...(k.at ?? [0.5, 0.5]) as [number, number]); last.f("uK", shade ? k.ao : 0, glow ? k.glow : 0, k.grade, k.vig ?? 0.2); const fo = k.focus ?? [0, 1, 0]; last.f("uFocus", fo[0], fo[1], dof ? fo[2] : 0, 0); last.f("uFlash", ...(k.flash ?? [0, 0, 0, 0]) as [number, number, number, number]); last.f("uTint", ...(k.tint ?? [1, 1, 1]) as V3); last.f("uSpeed", k.speed ?? 0); last.f("uFringe", k.fringe ?? 0); last.f("uT", (k.t ?? 0) % 10); go();
      gl.enable(gl.DEPTH_TEST);
    },
  };
};
