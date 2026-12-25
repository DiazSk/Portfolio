/* every shader in the shot. One projection is shared by the walls and the grains: the camera only ever looks down -z. */
const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.1+7.)*.27+vn(p*4.3+3.)*.15+vn(p*9.1)*.08;}`;
const HEAD = `#version 300 es
precision highp float;precision highp int;`;
const PROJ = `uniform vec3 cam;uniform vec2 foc,rot,ctr;uniform float zs;
vec4 proj(vec3 p){vec3 v=p-cam;v.xy=vec2(v.x*rot.x-v.y*rot.y,v.x*rot.y+v.y*rot.x);float w=-v.z;return vec4(v.xy*foc*zs+ctr*w,w*1.000375-.0600113,w);}`;
export const FULL = `${HEAD}
in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;

/* the liquid: r height, g last height, b how far the paper under it has developed */
export const SIM = `${HEAD}
in vec2 v;out vec4 o;uniform sampler2D s;uniform vec2 px,asp;uniform vec4 m;uniform vec2 pm,face;uniform float push,dev,fill;${NOISE}
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;float t=clamp(dot(p-a,d)/max(dot(d,d),1e-6),0.,1.);return length(p-a-d*t);}
void main(){vec4 c=texture(s,v);float a=texture(s,v+vec2(px.x,0)).r+texture(s,v-vec2(px.x,0)).r+texture(s,v+vec2(0,px.y)).r+texture(s,v-vec2(0,px.y)).r;
float h=(a*.5-c.g)*.985;vec2 q=v*asp;float d=seg(q,pm*asp,m.xy*asp);h+=push*exp(-d*d*900.)*.5;
float b=(texture(s,v+px*vec2(2,1)).b+texture(s,v-px*vec2(2,1)).b+texture(s,v+px*vec2(-1,2)).b+texture(s,v-px*vec2(-1,2)).b)*.25;
b=mix(c.b,b,.22);float n=fbm(q*6.);b+=dev*exp(-d*d*(26.+40.*n))*.05;b+=c.b*(1.1-c.b)*.006*step(.04,c.b);
float r=length((v-face)*asp);b+=fill*(.0016+.012*n*n)*mix(.35,1.6,exp(-r*r*7.));
o=vec4(clamp(h,-1.,1.),c.r,clamp(b,0.,1.),1.);}`;

/* a photograph of a photograph: the plate far away, the print itself up close, and a lens you can see through */
export const PLATE = `${HEAD}
in vec2 v;out vec4 o;uniform sampler2D a0,a1,cl,s;uniform vec2 mid,span;uniform mat3 hom;uniform float zoom,t,open,red,wet,endp,lit;${NOISE}
float lum(vec3 c){return dot(c,vec3(.3,.55,.15));}
void main(){vec2 u=mid+(vec2(v.x,1.-v.y)-.5)*span/zoom;vec3 c;
 if(endp<.5){ /* the tray */
  vec2 w=vec2(u.x,1.-u.y);vec2 e=vec2(1./480.,1./300.);float hx=texture(s,w+vec2(e.x,0)).r-texture(s,w-vec2(e.x,0)).r,hy=texture(s,w+vec2(0,e.y)).r-texture(s,w-vec2(0,e.y)).r;
  vec2 g=vec2(hx,-hy)*wet;vec2 uu=u+g*.05+vec2(sin(u.x*9.+t*.7)*cos(u.y*7.-t*.5),cos(u.x*8.-t*.6))*.0012*wet;
  vec3 B=texture(a0,uu).rgb,F=texture(a1,uu).rgb;float dens=clamp((lum(B)-lum(F))*2.2,0.,1.);float d=texture(s,w+g*.05).b;float n=fbm(u*vec2(16.,10.))*.35;
  float k=smoothstep(.12+n+(1.-dens)*.22,.52+n*1.1+(1.-dens)*.22,d);c=mix(B,F,k);
  /* the edge of the chemistry, where the silver is still turning */
  c+=vec3(.9,.2,.08)*k*(1.-k)*.35*dens;
  float sp=pow(clamp(dot(normalize(vec3(-g*26.,1.)),normalize(vec3(-.45,.5,.74))),0.,1.),26.)-pow(.74,26.);c+=vec3(1.,.32,.16)*max(0.,sp)*1.15;c*=1.-clamp(-(g.x-g.y)*2.6,-.35,.35);
 }else c=texture(a1,u).rgb;
 vec3 hp=hom*vec3(u,1.);vec2 q=hp.xy/hp.z;float in_=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);
 vec4 C=texture(cl,q);float ed=in_*smoothstep(0.,.14,min(min(q.x,1.-q.x),min(q.y,1.-q.y))),near=smoothstep(1.7,3.4,zoom)*ed;
 float l=lum(C.rgb);vec3 close=endp<.5?vec3(.09+1.45*l-.32*l*l,.27*pow(max(0.,l-.4)/.35,1.2),.13*l*l*1.7):clamp(C.rgb*vec3(0.970,1.418,1.338)+C.rgb*C.rgb*vec3(-0.011,0.197,0.011)+l*vec3(0.040,-0.429,-0.141),0.,1.);c=mix(c,close,near);
 /* film grain belongs to the print: it grows as you fall towards it */
 float gr=(vn(q*vec2(840.,460.)*1.1)+vn(q*vec2(840.,460.)*2.3+9.)-1.)*smoothstep(1.5,5.,zoom)*ed;float L=lum(c);c+=c*gr*mix(.62,.3,endp);c+=vec3(.05,.008,.004)*gr*(1.-lit);
 vec3 dark=L*vec3(1.05,.16,.09)*.62;c=mix(dark,c,endp<.5?1.:lit);
 float hole=C.a*in_;hole=smoothstep(.35,.65,hole)*open;
 c+=(h21(gl_FragCoord.xy+fract(t)*91.)-.5)*.026;o=vec4(c*(1.-hole),1.-hole);}`;

/* how far a spot has developed: the same blotches for the silver and for the ink under it */
const DEVELOP = `float spot(vec2 p,float d){float n=fbm(p*3.4+2.)*.75+.12*length(p*vec2(.35,.8));return smoothstep(n-.02,n+.22,d*1.25-.06);}`;

/* a wall with a giant number on it, and the counter of one of its digits cut right through */
export const WALLV = `${HEAD}
in vec2 p;out vec3 w;uniform vec3 at;${PROJ}
void main(){w=vec3(p*70.+cam.xy,at.z);gl_Position=proj(w);}`;
export const WALL = `${HEAD}
in vec3 w;out vec4 o;uniform sampler2D mk;uniform vec3 at,cam,paper,shade,glow;uniform vec2 box,light;uniform float sc,sy,base,dev,t,fogd;uniform vec3 col,col2;${NOISE}
${DEVELOP}
vec4 M(vec2 q,float l){vec2 u=q/box;return abs(u.x)>.5||abs(u.y)>.5?vec4(0.):textureLod(mk,vec2(u.x,-u.y)+.5,l);}
void main(){vec2 q=(w.xy-at.xy)/sc;vec2 qs=vec2(q.x,(q.y-base)/sy+base);
 float made=dev>.999?1.:spot(qs,dev);float hole=M(q,1.3).g;vec2 V=(w.xy-cam.xy)/max(cam.z-w.z,.05);vec2 qb=q+V*.42/sc;float back=M(qb,1.3).g;
 float grain=fbm(w.xy*3.1)*.6+vn(w.xy*vec2(23.,31.))*.25+vn(w.xy*71.)*.15;
 vec2 L=light;float r=length((w.xy-at.xy-L*vec2(3.2,2.2))*vec2(.75,1.));float pool=exp(-r*r*.012);
 vec3 c=paper*mix(shade,glow,pool)*(.955+.09*grain);
 vec2 off=-L*.055-vec2(-.012,.02);float sh=M(qs+off*-1.,2.2).r*.62+M(qs+off*-2.2,4.4).r*.5;c*=1.-min(.86,sh)*made;c*=1.-.35*made*M(qs,1.).r;
 /* the number is printed first and the silver stands on it, so its edge stays as sharp as type */
 float inkd=smoothstep(.35,.65,M(qs,0.).r)*made*(1.-step(.5,hole));c=mix(c,mix(col,col2,step(.5,M(qs,0.).b))*mix(.3,.55,pool),inkd);
 /* the cut edge of the card */
 float rim=M(q,2.).g;c*=1.-.25*rim;
 vec3 side=paper*mix(shade,glow,.5+.5*clamp(dot(normalize(q-qb+1e-5),L*vec2(1.,1.)),-1.,1.))*.8;
 float a=1.-smoothstep(.4,.6,hole);c=mix(c,side,1.-a);a=max(a,1.-smoothstep(.4,.6,back));
 float d=cam.z-w.z;c*=exp(-max(0.,d-14.)*fogd);c+=(h21(gl_FragCoord.xy+fract(t)*91.)-.5)*.022;o=vec4(c,a);}`;

/* the silver. It never flies: every grain stands in its number, and only the camera and the light move. */
export const GRAINV = `${HEAD}
in vec3 v0;in vec3 n0;in vec4 A;in vec4 sd;out vec3 c;
uniform vec3 at;uniform vec4 S;/* scale, stretch, baseline, grain */uniform float mode,t,dev,fogd,metal;uniform vec2 light;uniform vec3 col,col2,amb,keyc;
${PROJ}${NOISE}${DEVELOP}
vec3 env(vec3 r){vec3 K=normalize(vec3(light.x*1.1,light.y*.8+.15,1.));float key=smoothstep(.80,.93,dot(r,K));float strip=smoothstep(.10,.03,abs(r.x-.55-.2*r.y))*smoothstep(-.2,.3,r.z);float top=smoothstep(.55,.9,r.y);
 return amb*(.55+.45*r.y)+keyc*key*2.6+vec3(1.,.2,.09)*strip*1.5+vec3(1.,.78,.62)*top*.35;}
void main(){vec3 p,n;float size=S.w*(.72+.56*sd.z),g=1.;
 if(mode<.5){p=A.xyz+vec3(sin(t*.09+sd.x*40.),cos(t*.07+sd.y*40.),0.)*.5;float a=t*.12+sd.y*40.;n=normalize(vec3(sin(a),cos(a*.8+sd.x*9.),.7));g=dev;}
 else{p=vec3(at.xy+vec2(A.x,(A.y-S.z)*S.y+S.z)*S.x,at.z+A.z*S.x);n=normalize(vec3((sd.zw-.5)*1.05,1.));g=dev>.999?1.:spot(A.xy,dev);}
 size*=g;vec3 up=abs(n.y)<.95?vec3(0,1,0):vec3(1,0,0);vec3 tx=normalize(cross(up,n)),ty=cross(n,tx);float ro=sd.w*6.283;vec3 vv=vec3(v0.x*cos(ro)-v0.y*sin(ro),v0.x*sin(ro)+v0.y*cos(ro),v0.z);vec3 nn=vec3(n0.x*cos(ro)-n0.y*sin(ro),n0.x*sin(ro)+n0.y*cos(ro),n0.z);
 vec3 wp=p+(tx*vv.x+ty*vv.y+n*vv.z)*size;vec3 N=normalize(tx*nn.x+ty*nn.y+n*nn.z);vec3 E=normalize(cam-wp);if(dot(N,E)<0.)N=-N;
 vec3 base=A.w>.5?col2:col;vec3 Ld=normalize(vec3(light.x*1.4,light.y*1.1+.2,1.));float df=max(0.,dot(N,Ld)),depth=mode<.5?1.:mix(.62,1.,smoothstep(-.012,.045,A.z)),fr=pow(1.-max(0.,dot(N,E)),4.);vec3 ev=env(reflect(-E,N));
 c=(base*(amb*.8+keyc*df*1.12)*(1.-metal*.5)+ev*mix(vec3(.10),base*.85+.12,metal)+ev*fr*.35)*depth*(.86+.28*sd.x);
 float d=cam.z-wp.z;c*=exp(-max(0.,d-14.)*fogd);gl_Position=g<.01?vec4(2.,2.,2.,1.):proj(wp);}`;
export const GRAINF = `${HEAD}
in vec3 c;out vec4 o;void main(){vec3 k=c;k=k/(1.+max(max(k.r,k.g),k.b)*.16);o=vec4(k,1.);}`;
