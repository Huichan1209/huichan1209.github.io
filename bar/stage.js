// One continuous film on a single WebGL2 canvas: five photographed glasses, then fire, steak and the room.
// Drinks turn into each other through real footage of rising liquid, the fire burns through the frame, the room is lit lamp by lamp.
const VA = 16 / 9, IA = 1.6, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, sm = t => t * t * (3 - 2 * t);

const VERT = `#version 300 es
in vec2 a;out vec2 p;void main(){p=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0,1);}`;

const COMMON = `#version 300 es
precision highp float;in vec2 p;out vec4 o;
uniform vec2 res,ptr;uniform float t,plight;
float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 lin(sampler2D s,vec2 u){vec3 c=textureLod(s,u,0.).rgb;return c*c*c*6.;}
vec3 tone(vec3 a){float m=max(a.r,max(a.g,a.b));a+=(m-a)*clamp((m-1.2)/9.,0.,.55);return clamp((a*(2.51*a+.03))/(a*(2.43*a+.59)+.14),0.,1.);}
vec3 grain(vec3 c){vec2 g=floor(p*res/max(1.,res.y/1000.));float k=h(g+fract(t)*vec2(61.,37.))+h(g*1.7+fract(t*1.3)*vec2(23.,71.))-1.;float l=max(c.r,max(c.g,c.b));return c+k*mix(.030,.016,smoothstep(0.,.6,l));}
`;

const FRAG = COMMON + `
uniform sampler2D aB,aL,aR,bB,bL,bR,vW,tA,tB,pA,pB;uniform vec4 mA,mB,mW,xA,xB;uniform vec3 liqA,liqB,tint,inkA,inkB,lamp;
uniform vec4 par;uniform float w,L,intro,fade;
// three exposures of the same glass, one per lamp, mixed live: moving the pointer really moves the light
vec3 photo(sampler2D sB,sampler2D sL,sampler2D sR,vec2 u,vec3 k,float dp){
 // on tall screens the photograph ends above and below the glass: the blurred garden folds over and goes into the night
 float ov=max(0.,max(-u.y,u.y-1.));float sf=max(dp,.001)*(1.-exp(-ov/max(dp,.001)));vec2 c=clamp(vec2(u.x,u.y<0.?sf:u.y>1.?1.-sf*.6:u.y),vec2(.002),vec2(.998));
 return (lin(sB,c)*k.x+lin(sL,c)*k.y+lin(sR,c)*k.z)*mix(1.,exp(-ov*2.4),fade);}
// where a pixel of the crystal looks (traced once in the renderer): offset x, offset y, glass, visibility, nearness
float row(sampler2D s,vec2 c,float r){return textureLod(s,vec2(c.x,(clamp(c.y,.004,.996)+r)*.2),0.).r;}
float un(float e){e=e*2.-1.;return abs(e)<.012?0.:sign(e)*e*e*.5;}
vec3 gold(float y,vec3 ink){return mix(vec3(1.75,1.46,1.12),ink,smoothstep(.10,1.,y));}
vec3 scene(sampler2D sB,sampler2D sL,sampler2D sR,sampler2D pl,vec4 m,sampler2D tx,vec4 x,vec3 liq,vec3 ink,vec2 q,vec3 k,float ig,float dr){
 vec2 u=m.xy+q*m.zw;vec2 c0=clamp(u,vec2(.002),vec2(.998));float near=row(pl,c0,4.);
 // the garden sits far behind the glass, so it slides slower than the glass does
 vec2 far=(1.-near)*(par.xy*m.zw+(u-vec2(.5,.45))*(.035*dr));vec3 c=photo(sB,sL,sR,u-far,k,x.x-1.);
 if(x.x>.5){
  float gm=smoothstep(.10,.90,row(pl,c0,2.));vec2 of=vec2(un(row(pl,c0,0.)),un(row(pl,c0,1.)));float vis=row(pl,c0,3.);vec2 fw=fwidth(of);vis*=1.-smoothstep(.010,.05,max(fw.x,fw.y));vis*=1.-fade*smoothstep(.10,.17,length(of));
  float asp=res.x/res.y,d=abs(q.x-.5);float on=smoothstep(d*.9,d*.9+.4,ig*1.3);float fl=.97+.05*n(vec2(t*2.3,1.));
  vec2 pd=(q-ptr)*vec2(asp,1.);float nr=exp(-dot(pd,pd)*6.)*plight;vec2 tq=q-par.xy*.35;
  float top=x.y-x.w,ty=clamp((q.y-top)/x.w,0.,1.);
  float a=textureLod(tx,tq,0.).r;float hal=textureLod(tx,tq,4.).r*.5+textureLod(tx,tq,5.6).r*.6+textureLod(tx,tq,7.).r*.6;
  float pwr=on*fl*(.86+.7*nr);
  vec3 bg=c*(1.-.34*clamp(hal,0.,1.)*on)+ink*hal*.070*pwr;bg=mix(bg,gold(ty,ink)*(.92+.5*nr)*fl,a*on);
  // on the polished stone the letters stretch, soften and go out before they reach the button
  float dy=q.y-x.y;if(dy>0.&&x.z>0.){float kk=dy/x.z;float r=0.;for(int i=-2;i<=2;i++){float f=float(i);r+=textureLod(tx,vec2(q.x+f*.0016*(1.+kk*3.)+(n(vec2(q.x*70.,q.y*18.))-.5)*.006*kk,x.y-dy*1.02+f*.004*kk),1.4+kk*3.4).r*.2;}
   bg+=ink*r*.34*exp(-kk*2.1)*smoothstep(1.,.35,kk)*pwr*(.82+.36*n(q*vec2(26.,120.)));}
  // the same letters, bent by the crystal
  vec2 ru=(u+of-m.xy)/m.zw;float gt=textureLod(tx,ru,1.8).r*.75+textureLod(tx,ru,3.6).r*.5;
  vec3 gl=c+gold(ty,ink)*gt*vis*pwr*.85*mix(vec3(1.),liq,clamp((u.y-.50)*6.,0.,1.));
  c=mix(bg,gl,gm);}
 return c;}
float wl(vec2 c){return dot(textureLod(vW,vec2(c.x,clamp(c.y,.004,.49)),0.).rgb,vec3(.33));}
float wm(vec2 c){return textureLod(vW,vec2(c.x,clamp(c.y,.502,.995)),0.).r;}
void main(){
 float asp=res.x/res.y;vec2 q=p;vec2 pd=(p-ptr)*vec2(asp,1.);float near=exp(-dot(pd,pd)*9.)*plight;
 vec2 hz=vec2(n(vec2(p.x*9.*asp,p.y*7.+t*.5))-.5,n(vec2(p.x*7.*asp+4.,p.y*9.+t*.6))-.5);q+=hz*(.0004+.0035*near);
 float m=0.;vec3 W=vec3(0.);float depth=0.;vec2 slope=vec2(0.);
 if(w>0.001){vec2 wu=vec2((p.x-.5)*mW.x+mW.y,.34+(p.y-L)*mW.z);depth=max(0.,p.y-L);
  float wy=wu.y;if(wy>.985){float k=mod(wy-.985,.9);wy=k<.45?.985-k:.085+k;}
  vec2 wc=vec2(wu.x,clamp(wy,.004,.985)*.5);float inr=smoothstep(0.,.20,wu.y)*(1.-smoothstep(.62,.99,wu.y));W=textureLod(vW,wc,0.).rgb*inr;
  vec2 mc=vec2(wu.x,.5+clamp(wu.y,.004,.99)*.5);vec2 d=vec2(.0012,.0011);m=wu.y<0.?0.:(wu.y>.9?1.:.25*(wm(mc+d)+wm(mc-d)+wm(mc+vec2(d.x,-d.y))+wm(mc+vec2(-d.x,d.y))));m=smoothstep(.22,.78,m);
  // slope of the water, measured over a few centimetres so that letters bend instead of tearing
  vec2 s=vec2(.007,.006);slope=vec2(wl(wc+vec2(s.x,0.))-wl(wc-vec2(s.x,0.)),wl(wc+vec2(0.,s.y))-wl(wc-vec2(0.,s.y)))*inr;}
 vec3 a=vec3(0.),b=vec3(0.);
 if(m<.999)a=scene(aB,aL,aR,pA,mA,tA,xA,liqA,inkA,q,lamp,intro,par.z);
 if(m>.001){vec2 rr=clamp(slope*.034,-.022,.022)*exp(-depth*2.2);
  rr+=vec2(sin(p.y*22.+t*1.6),cos(p.x*17.+t*1.3))*.005*exp(-depth*3.)*step(.001,1.-w);
  b=scene(bB,bL,bR,pB,mB,tB,xB,liqB,inkB,q+rr,lamp,1.,par.w);b*=mix(.55,1.,smoothstep(0.,.35,depth+max(0.,-L)));}
 vec3 c=mix(a,b,m)*.8;
 if(w>0.001){float lw=max(W.r,max(W.g,W.b));float hi=smoothstep(.62,1.,lw);lw=smoothstep(.12,1.,lw);
  // clear coloured liquid: it filters what is behind it and only its crests catch the lamp
  float env=smoothstep(-.42,-.02,L)*smoothstep(1.2,1.02,L);float k=exp(-depth*2.4)*step(.5,m)*env;
  c*=mix(vec3(1.),mix(vec3(1.),tint,.92)*(.55+.9*lw),k);c+=tint*tint*lw*lw*.42*k+vec3(1.,.82,.58)*hi*hi*.75*(k+(1.-step(.5,m))*.35*env);}
 c*=1.+near*.22;
 float vg=length((p-vec2(.5,.54))*vec2(1.,.96));c*=1.-.42*smoothstep(.46,.92,vg);
 o=vec4(grain(pow(tone(c),vec3(1./2.2))),1);}`;

// fire, steak, room. mode 0: B burns through A. mode 1: A goes out ember by ember and the lamps of the room come on.
const HEARTH = COMMON + `
uniform sampler2D sA,sB,rB,rL,rR;uniform vec4 mA,mB,fl1,fl2,fl3;uniform vec3 lamp,seed;uniform float w,mode,heat,kA,kB;
float near0=0.;
vec3 film(sampler2D s,vec4 m,vec2 q){vec2 u=clamp(m.xy+q*m.zw,vec2(.002),vec2(.998));return textureLod(s,u,0.).rgb;}
// tongues of real fire, cut from the film, standing behind the bars of a photographed bed of charcoal
vec3 tongue(sampler2D s,vec4 f,vec2 q){vec2 u=(q-f.xy)/f.zw;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec3(0.);float e=smoothstep(0.,.16,u.x)*smoothstep(1.,.80,u.x)*smoothstep(1.,.66,u.y)*smoothstep(0.,.10,u.y);vec3 c=textureLod(s,u,0.).rgb;return c*c*e;}
vec3 fire(sampler2D s,vec4 m,vec2 q){vec2 u=clamp(m.xy+q*m.zw,vec2(.002),vec2(.998));float a=n(vec2(u.x*5.,t*1.3)),b=n(vec2(u.x*6.+9.,t*1.7+4.));
 vec3 c=lin(rB,u)*(.72+.56*a)+lin(rL,u)*(.70+.60*b)+lin(rR,u)*(.72+.56*n(vec2(u.x*5.+3.,t*1.5+8.)));
 c*=vec3(.86,.70,.46)*(.80+.45*near0);vec3 f=tongue(s,fl1,u)*1.5+tongue(s,fl2,u)*.95+tongue(s,fl3,u)*.75;c+=f*vec3(1.,.72,.42)*1.25;c*=mix(vec3(1.),vec3(.20,.055,.012),smoothstep(m.z<.5?.50:.58,m.z<.5?.76:.98,u.y));c+=vec3(.045,.010,.002)*exp(-pow((u.y-.56)*3.4,2.))*(.7+.6*a);return pow(tone(c*.8),vec3(1./2.2));}
// steak: a still photograph whose smoke keeps climbing
vec3 smoke(sampler2D s,vec4 m,vec2 q){vec2 u=clamp(m.xy+q*m.zw,vec2(.002),vec2(.998));vec3 c=textureLod(s,u,0.).rgb;float hot=clamp((c.r-c.b)*2.6-.28,0.,1.);float up=smoothstep(.80,.12,u.y);
 vec2 k=u*vec2(3.1,2.3)+vec2(0.,t*.085);vec2 wv=vec2(n(k*1.7+vec2(t*.05,0.)),n(k*1.5+vec2(4.,t*.07)))-.5;vec2 v=clamp(u+wv*vec2(.050,.026)*(1.-hot)*up,vec2(.002),vec2(.998));vec3 d=textureLod(s,v,0.).rgb;
 float ws=smoothstep(.46,.86,n(k*2.1+wv*2.4)*.65+n(k*5.3+wv*3.+vec2(0.,t*.12))*.35);c=mix(d,c,hot);c+=vec3(.34,.20,.12)*ws*up*(1.-hot*.72)*.42*smoothstep(.02,.35,u.x);return c*(.95+.09*n(vec2(t*1.9,2.)));}
vec3 room(vec4 m,vec2 q){vec2 u=clamp(m.xy+q*m.zw,vec2(.002),vec2(.998));return pow(tone((lin(rB,u)*lamp.x+lin(rL,u)*lamp.y+lin(rR,u)*lamp.z)*.8),vec3(1./2.2));}
vec3 pick(sampler2D s,vec4 m,vec2 q,float k){return k<.5?film(s,m,q):k<1.5?fire(s,m,q):smoke(s,m,q);}
float fbm(vec2 q){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(q);q=q*2.03+vec2(1.7,9.2);a*=.5;}return s;}
void main(){
 float asp=res.x/res.y;vec2 q=p;vec2 pd=(p-ptr)*vec2(asp,1.);float near=exp(-dot(pd,pd)*7.)*plight;near0=near;
 vec2 hz=vec2(n(vec2(p.x*8.*asp,p.y*5.+t*1.7))-.5,n(vec2(p.x*7.*asp+4.,p.y*7.+t*2.1))-.5);q+=hz*(.006*heat*smoothstep(1.,.2,p.y)+.004*near);
 vec3 c;
 if(mode<.5){
  if(w<=.001)c=pick(sA,mA,q,kA);else{
   vec2 s=p*vec2(asp,1.);float f=fbm(s*2.6+vec2(0.,t*.05))*.62+fbm(s*9.+3.)*.16+length((p-seed.xy)*vec2(asp,1.))*seed.z;
   float e=mix(.16,1.72,w)-f;           // > 0: already burnt through
   vec2 bend=vec2(dFdx(e),dFdy(e))*res.y*.012*exp(-abs(e)*16.);
   vec3 a=pick(sA,mA,q+bend,kA),b=pick(sB,mB,q-bend,kB);
   a*=mix(1.,.20,smoothstep(-.16,-.015,e));a+=vec3(1.,.22,.04)*exp(-abs(e+.03)*18.)*.16;
   b*=smoothstep(-.01,.16,e)*.9+.1;
   c=mix(a,b,smoothstep(-.004,.010,e));
   float fl=.55+.75*n(s*26.+vec2(0.,-t*3.2));
   c+=vec3(1.,.34,.07)*exp(-abs(e-.012)*46.)*.85*fl;c+=vec3(1.,.80,.44)*exp(-abs(e-.004)*170.)*1.1*fl;
   float cell=n(s*70.);c+=vec3(1.,.42,.10)*smoothstep(.80,.96,cell)*exp(-max(0.,e)*26.)*step(0.,e)*.9*fl;}
 }else{
  vec3 r=room(mB,q);
  if(w>=.999)c=r;else{vec3 a=pick(sA,mA,q,kA);float l=max(a.r,max(a.g,a.b));float k=smoothstep(.0,.56,w);a*=1.-smoothstep(l*.7,l*.7+.75,k*1.5);a*=mix(vec3(1.),vec3(1.,.62,.40),k);c=1.-(1.-a)*(1.-r*smoothstep(.06,.46,w));}
 }
 c*=1.+near*.16;
 float vg=length((p-vec2(.5,.5))*vec2(1.,.96));c*=1.-.40*smoothstep(.46,.92,vg);
 o=vec4(grain(c),1);}`;

const PV = `#version 300 es
in vec4 d;in vec2 e;uniform vec2 res;out float al;out float ho;out float big;void main(){gl_Position=vec4(d.x*2.-1.,1.-d.y*2.,0,1);gl_PointSize=d.z;al=d.w;ho=e.x;big=e.y;}`;
const PF = `#version 300 es
precision mediump float;in float al;in float ho;in float big;uniform vec3 col;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);if(r>1.)discard;
 float core=exp(-r*r*9.)*1.4+exp(-r*r*2.6)*.35*(1.-r);float disc=smoothstep(1.,.90,r)*(.55+.45*smoothstep(.5,.95,r));
 float v=mix(core,disc,big)*al;o=vec4(mix(col,vec3(1.,.90,.72),ho)*v,v);}`;

export function createStage({ canvas, pin, reduced, onLevel }) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const sh = (ty, s) => { const x = gl.createShader(ty); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const prog = (v, f) => { const g = gl.createProgram(); gl.attachShader(g, sh(gl.VERTEX_SHADER, v)); gl.attachShader(g, sh(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(g, 0, v === VERT ? 'a' : 'd'); gl.linkProgram(g); if (!gl.getProgramParameter(g, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(g)); const u = {}; for (let i = 0, c = gl.getProgramParameter(g, gl.ACTIVE_UNIFORMS); i < c; i++) { const k = gl.getActiveUniform(g, i).name; u[k] = gl.getUniformLocation(g, k); } return { g, u }; };
  const main = prog(VERT, FRAG), hearth = prog(VERT, HEARTH), pts = prog(PV, PF);
  const quad = gl.createVertexArray(); gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 2, 0, 0, 2]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const tex = (r = 5, g = 10, b = 8) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([r, g, b, 255])); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); return x; };
  const put = (t, src) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); };
  const small = matchMedia('(max-width:759px),(max-aspect-ratio:1)'); const lite = innerWidth < 760;

  const bitmap = async src => { const r = await fetch(src); if (!r.ok) throw new Error(src); return createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); };
  class Film {
    constructor(name, poster) { this.name = name; this.tex = tex(0, 0, 0); this.poster = poster; }
    load() { if (this.el || reduced) return; if (this.poster) bitmap(`./media/${this.name}.webp`).then(x => { if (!this.live) put(this.tex, x); x.close(); }).catch(() => {}); const v = this.el = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.preload = 'auto'; v.src = `./media/${this.name}${lite && this.name !== 'flames' ? '-m' : ''}.mp4`; const step = () => { this.fresh = true; v.requestVideoFrameCallback(step); }; if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(step); else this.poll = true; }
    want(on) { if (on) this.load(); const v = this.el; if (!v) return; if (on && v.paused && !this.pending) { this.pending = true; v.play().catch(() => {}).finally(() => this.pending = false); } else if (!on && !v.paused && !this.pending) v.pause(); }
    tick() { const v = this.el; if (v && v.readyState > 1 && (this.fresh || this.poll)) { this.fresh = false; this.live = true; put(this.tex, v); } }
  }
  // one glass, photographed three times: back light, left lamp, right lamp. plus the map of what the crystal bends.
  class Shot {
    constructor(name, plate = true) { this.name = name; this.t = [tex(0, 0, 0), tex(0, 0, 0), tex(0, 0, 0)]; this.pl = tex(128, 128, 0); this.plate = plate; }
    load() { return this.p ??= Promise.all([...['b', 'l', 'r'].map(k => bitmap(`./media/${this.name}-${k}${lite ? '-m' : ''}.avif`)), this.plate ? bitmap(`./media/${this.name}-uv.webp`).catch(() => null) : null]).then(im => { const uv = im.pop(); im.forEach((x, n) => { put(this.t[n], x); x.close(); }); if (uv) { put(this.pl, uv); uv.close(); } this.ready = true; }); }
  }
  const shots = ['ruby', 'macro', 'amber', 'rose', 'herb'].map(n => new Shot(n)), hall = new Shot('room', false), coals = new Shot('embers', false), water = new Film('water'), fire = new Film('flames'), steak = { tex: tex(8, 4, 2), load() { return this.p ??= bitmap(`./media/steak${small.matches ? '-p' : ''}.webp`).then(x => { put(this.tex, x); x.close(); this.ready = true; }).catch(() => {}); } };
  // f: the glass inside the photograph, d / m: where it lands on wide and tall screens (x, y, zoom)
  const S = [
    { f: [.5, .56], d: [.5, .56, 1.0], m: [.5, .632, 2.32], liq: [1, .16, .10], tint: [1, .10, .08], ink: [1.62, .80, .32], spark: [1, .56, .20], floor: 1 },
    { f: [.71, .5], d: [.71, .5, 1.0], cut: 1, dp: .012, m: [.5, .60, 1.98], liq: [1, .16, .10], tint: [1, .08, .08], ink: [1.70, .52, .34], spark: [1, .40, .20] },
    { f: [.30, .52], d: [.30, .52, 1.0], m: [.5, .635, 2.55], liq: [1, .6, .2], dp: .08, tint: [1, .44, .06], ink: [1.75, .92, .26], spark: [1, .60, .18] },
    { f: [.69, .55], d: [.69, .55, 1.0], m: [.5, .655, 2.45], liq: [1, .5, .4], tint: [1, .20, .22], ink: [1.75, .66, .62], spark: [1, .46, .36] },
    { f: [.30, .55], d: [.30, .55, 1.0], m: [.5, .645, 2.35], liq: [.6, 1, .5], tint: [.34, .90, .30], ink: [1.05, 1.50, .82], spark: [.86, .95, .40] },
    { f: [.5, .5], m: [.60, .5], spark: [1, .46, .14] }, { f: [.5, .5], m: [.5, .5], spark: [1, .46, .14] }, { f: [.5, .5], m: [.5, .5], spark: [1, .66, .30] },
  ];
  const D = 4, texts = S.map((s, i) => i <= D ? tex(0, 0, 0) : null), base = [0, 0, 0, 0, 0], high = [.2, .2, .2, .2, .2];
  const fboT = tex(0, 0, 0), fbo = gl.createFramebuffer(); let fw = 1, fh = 1;
  let W = 1, H = 1, tall = false, dpr = 1;

  function map(i, zoom) {
    const s = S[i], cover = Math.max(H, W / IA); let hv, fx, fy = s.f[1], sx, sy;
    if (!tall) { hv = cover * s.d[2] * zoom; sx = s.d[0]; sy = s.d[1]; fx = s.f[0]; }
    else { fx = s.f[0]; sx = s.m[0]; sy = s.m[1]; hv = Math.max(W * s.m[2] / IA, H * .62) * zoom; }
    const wv = hv * IA; const sw = W / wv, shh = H / hv; let ox = fx - sx * sw, oy = fy - sy * shh;
    ox = clamp(ox, 0, 1 - sw); oy = tall ? (s.cut ? 1 - shh : oy) : clamp(oy, 0, 1 - shh);
    return [ox, oy, sw, shh];
  }
  const cover = (i, asp, zoom) => { const hv = Math.max(H, W / asp) * zoom, sw = W / (hv * asp), shh = H / hv, x = tall ? S[i].m[0] : .5; const c = [clamp(x - sw / 2, 0, 1 - sw), (1 - shh) * .5, sw, shh]; return c; };
  function drawTexts() {
    const pr = pin.getBoundingClientRect(); const k = Math.min(2048 / Math.max(W, H), Math.max(1, dpr));
    pin.querySelectorAll('.giant').forEach((el, i) => {
      const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k); const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fff'; const cs = getComputedStyle(el); x.scale(k, k); x.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; if ('letterSpacing' in x) x.letterSpacing = cs.letterSpacing; x.textBaseline = 'alphabetic'; let low = 0, top = 1e9;
      el.querySelectorAll('span').forEach(sp => { const r = sp.getBoundingClientRect(), m = x.measureText(sp.textContent); const y = r.top - pr.top + (r.height - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent; x.fillText(sp.textContent, r.left - pr.left, y); low = Math.max(low, y + m.actualBoundingBoxDescent); top = Math.min(top, y - m.actualBoundingBoxAscent); });
      base[i] = low / H; high[i] = Math.max(.05, (low - top) / H); gl.bindTexture(gl.TEXTURE_2D, texts[i]); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D);
    });
  }
  function resize() {
    W = pin.clientWidth; H = pin.clientHeight; tall = small.matches; dpr = Math.min(devicePixelRatio || 1, lite ? 1.5 : 1.4); const k = Math.min(1, Math.sqrt(2.3e6 / (W * H * dpr * dpr))); canvas.width = Math.round(W * dpr * k); canvas.height = Math.round(H * dpr * k);
    fw = Math.round(canvas.width * .75); fh = Math.round(canvas.height * .75); gl.bindTexture(gl.TEXTURE_2D, fboT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, fw, fh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fboT, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    drawTexts();
  }

  // sparks: fireflies in the garden, embers over the fire
  const N = lite ? 46 : 90, P = [], data = new Float32Array(N * 6);
  const spawn = (q, first) => { const r = Math.random(); q.k = r < .86 ? 0 : 1; q.x = Math.random(); q.y = first ? Math.random() : 1.04 + Math.random() * .06; q.vx = 0; q.vy = 0; q.s = [2 + Math.random() * 5, 9 + Math.random() * 16][q.k]; q.a = [.30 + Math.random() * .6, .08 + Math.random() * .12][q.k]; q.r = [.022, .013][q.k] * (.6 + Math.random()); q.o = Math.random() * 9; q.h = Math.random() * .6; return q; };
  for (let i = 0; i < N; i++) P.push(spawn({}, true));
  const pbuf = gl.createBuffer(), pvao = gl.createVertexArray(); gl.bindVertexArray(pvao); gl.bindBuffer(gl.ARRAY_BUFFER, pbuf); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW); { const d = gl.getAttribLocation(pts.g, 'd'), e = gl.getAttribLocation(pts.g, 'e'); gl.enableVertexAttribArray(d); gl.vertexAttribPointer(d, 4, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(e); gl.vertexAttribPointer(e, 2, gl.FLOAT, false, 24, 16); } gl.bindVertexArray(null);

  const ptr = { x: .5, y: .5, tx: .5, ty: .5, on: 0, ton: 0 };
  pin.addEventListener('pointermove', e => { const r = pin.getBoundingClientRect(); ptr.tx = (e.clientX - r.left) / W; ptr.ty = (e.clientY - r.top) / H; ptr.ton = 1; }, { passive: true });
  pin.addEventListener('pointerleave', () => ptr.ton = 0); pin.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') ptr.ton = 0; }); pin.addEventListener('pointercancel', () => ptr.ton = 0);

  let q = 0, intro = 0, time = 0, last = 0, running = false, visible = true, calm = false;
  const api = { set progress(v) { q = v; if (!running) draw(); }, set intro(v) { intro = v; }, set calm(v) { calm = v; if (v) [water, fire].forEach(f => f.want(false)); }, set visible(v) { visible = v; if (v) start(); }, resize, start, draw, shots, drawTexts, near: p => { const i = Math.min(7, Math.floor(p)); return Promise.race([Promise.all([shots[Math.min(4, i)].load(), i < 4 && shots[i + 1].load(), i >= 4 && coals.load(), i >= 5 && steak.load(), i >= 6 && hall.load()]), new Promise(r => setTimeout(r, 5000))]); } };
  const bind = (u, list) => { list.forEach(([x, k], n) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(u[k], n); }); gl.activeTexture(gl.TEXTURE0); };
  const common = (u, w, h) => { gl.uniform2f(u.res, w, h); gl.uniform2f(u.ptr, ptr.x, ptr.y); gl.uniform1f(u.t, time % 600); gl.uniform1f(u.plight, ptr.on); };

  function drink(i, j, f, w, L) {
    const u = main.u; gl.useProgram(main.g);
    const zA = 1.02 + .06 * f + .07 * (1 - intro) * (i ? 0 : 1), zB = 1.02 - .02 * (1 - f), mA = map(i, zA), mB = map(j, zB), px = (ptr.x - .5) * ptr.on, py = (ptr.y - .5) * ptr.on;
    for (const m of [mA, mB]) { m[0] = clamp(m[0] - px * .006, 0, 1 - m[2]); m[1] = tall ? m[1] - py * .005 : clamp(m[1] - py * .005, 0, 1 - m[3]); }
    const a = shots[i], b = shots[j];
    bind(u, [[a.t[0], 'aB'], [a.t[1], 'aL'], [a.t[2], 'aR'], [b.t[0], 'bB'], [b.t[1], 'bL'], [b.t[2], 'bR'], [water.tex, 'vW'], [texts[i], 'tA'], [texts[j], 'tB'], [a.pl, 'pA'], [b.pl, 'pB']]);
    const drift = Math.sin(time * .16) * .004;
    gl.uniform4f(u.par, px * .022 + drift, py * .014, f + .4, f - .6); gl.uniform4fv(u.mA, mA); gl.uniform4fv(u.mB, mB); const wz = tall ? 1 / 2.7 : 1 / 1.28; gl.uniform4f(u.mW, wz, tall ? .45 : .5, wz * H * VA / W, 0);
    const X = k => [1 + (S[k].dp ?? .12), base[k], S[k].floor && !tall ? .26 : 0, high[k]]; gl.uniform4fv(u.xA, X(i)); gl.uniform4fv(u.xB, X(j)); gl.uniform3fv(u.liqA, S[i].liq); gl.uniform3fv(u.liqB, S[j].liq); gl.uniform3fv(u.tint, S[j].tint); gl.uniform3fv(u.inkA, S[i].ink); gl.uniform3fv(u.inkB, S[j].ink);
    // lamps: the back light catches first, then the left strip sweeps in, then the right
    const io = i ? 1 : intro, r = (a, b) => sm(clamp((io - a) / (b - a))), s = Math.sin(time * .42), lx = ptr.x, on = ptr.on;
    const lb = r(0, .45) * (1 + .06 * Math.sin(time * 1.9) * Math.sin(time * 3.1 + 1)), ll = r(.22, .70) * mix(1 + .40 * s, mix(1.8, .35, lx), on) * (1 + .9 * r(.22, .5) * (1 - r(.5, .95))), lr = r(.48, 1) * mix(1 - .40 * s, mix(.35, 1.8, lx), on);
    gl.uniform3f(u.lamp, lb * mix(1, 1.12 - ptr.y * .24, on), ll, lr);
    gl.uniform1f(u.w, w); gl.uniform1f(u.L, L); gl.uniform1f(u.intro, io); gl.uniform1f(u.fade, tall ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function burn(i, f, w) {
    const u = hearth.u; gl.useProgram(hearth.g); const mode = i === 6 || i === 7 ? 1 : 0, ww = i === 7 ? 1 : w, zi = k => 1.04 + .10 * k;
    const SA = tall ? .70 : VA, E = k => [fire.tex, cover(5, VA, zi(k)), 1], K = k => [steak.tex, cover(6, SA, zi(k)), 2];
    const A = i === 4 ? [fboT, [0, 1, 1, -1], 0] : i === 5 ? E(f + .3) : K(f + .3), B = i === 4 ? E(f - .7) : i === 5 ? K(f - .7) : [null, cover(7, VA, 1.03 + .05 * (i === 7 ? f + .3 : f - .7)), 0], pl = i >= 6 ? hall : coals;
    bind(u, [[A[0], 'sA'], [B[0] || steak.tex, 'sB'], [pl.t[0], 'rB'], [pl.t[1], 'rL'], [pl.t[2], 'rR']]); common(u, canvas.width, canvas.height); gl.uniform1f(u.kA, A[2]); gl.uniform1f(u.kB, B[2]);
    gl.uniform4f(u.fl1, .60, -.10, .30, .74); gl.uniform4f(u.fl2, .97, .10, -.22, .54); gl.uniform4f(u.fl3, .46, .20, .19, .45);
    const mb = B[1]; if (i > 5) { mb[0] = clamp(mb[0] - (ptr.x - .5) * .012 * ptr.on, 0, 1 - mb[2]); mb[1] = clamp(mb[1] - (ptr.y - .5) * .01 * ptr.on, 0, 1 - mb[3]); }
    gl.uniform4fv(u.mA, A[1]); gl.uniform4fv(u.mB, mb); gl.uniform1f(u.mode, mode); gl.uniform1f(u.w, ww); gl.uniform1f(u.heat, i === 5 ? 1 : i === 4 ? w : 0);
    if (i === 4) gl.uniform3f(u.seed, .56, 1.05, .52); else gl.uniform3f(u.seed, tall ? .5 : .55, .66, .55);
    const k = i === 7 ? 1 : w, r = (a, b) => sm(clamp((k - a) / (b - a))), fl = (s, o) => 1 + .05 * Math.sin(time * s + o) * Math.sin(time * s * 1.7 + o * 2), on = ptr.on;
    gl.uniform3f(u.lamp, r(-.06, .30) * fl(2.1, 0), r(.12, .52) * fl(2.7, 1) * mix(1, mix(1.45, .7, ptr.x), on), r(.30, .80) * fl(2.3, 4) * mix(1, mix(.7, 1.45, ptr.x), on));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function draw(dt = 0) {
    const i = Math.min(7, Math.floor(q)), f = i >= 7 ? q - 7 : q - i; let w = i >= 7 ? 0 : i === 6 ? clamp((f - .40) / .56) : sm(clamp((f - .36) / .58)); const j = Math.min(D, i + 1);
    if (i < D && !shots[j].ready) w = 0; if (i === 6 && !hall.ready) w = 0; if (i === 4 && !coals.ready) w = 0; if (i === 5 && !steak.ready) w = 0;
    const L = mix(1.24, -.46, i < D ? w : 0);
    if (i <= D) { shots[i].load(); if (time > .8 || i) shots[j].load(); }
    if (time > 4 && !lite) shots.forEach(s => s.load()); if (i >= 4) hall.load(); if (i >= 2) coals.load(); if (i >= 3) steak.load();
    if (!calm && !reduced && visible) { water.want(i < D && (w > 0 && w < 1 || f > .25 && f < .4)); if (time > 2) water.load(); if (q > 3.2) fire.load(); fire.want(i === 5 && w < 1 || i === 4 && f > .25); }
    if (w > 0 && i < D) water.tick(); if (i === 4 || i === 5) fire.tick();
    onLevel?.(i, i >= 7 ? 7 : i + 1, w, L, i < D);
    ptr.x += (ptr.tx - ptr.x) * .06; ptr.y += (ptr.ty - ptr.y) * .06; ptr.on += (ptr.ton - ptr.on) * .05;
    gl.bindVertexArray(quad); gl.disable(gl.BLEND);
    if (i <= D) { const off = i === D && w > 0; gl.useProgram(main.g); if (off) { gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, fw, fh); common(main.u, fw, fh); } else { gl.viewport(0, 0, canvas.width, canvas.height); common(main.u, canvas.width, canvas.height); } drink(i, j, f, i < D ? w : 0, L); if (off) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); burn(i, f, w); } }
    else { gl.viewport(0, 0, canvas.width, canvas.height); burn(i, f, w); }
    // sparks
    const hot = i === 5 ? 1 : i === 4 ? w : i === 6 ? 1 - clamp(f * 3) : 0, asp = W / H, pvx = ptr.x - (ptr.lx ?? ptr.x), pvy = ptr.y - (ptr.ly ?? ptr.y); ptr.lx = ptr.x; ptr.ly = ptr.y; const px = canvas.width / W;
    P.forEach((s, n) => { if (dt) { const dx = (s.x - ptr.x) * asp, dy = s.y - ptr.y, d2 = dx * dx + dy * dy, g = Math.exp(-d2 * 26) * ptr.on; s.vx += (pvx * 5.5 - dy * .9) * g * dt * 6 + Math.sin(time * .7 + s.o + s.y * 7) * .010 * dt * (1 + hot * 5); s.vy += (pvy * 5.5 + dx * .9 - .12) * g * dt * 6; s.vx *= .965; s.vy *= .965; s.x += s.vx * dt; s.y += (s.vy - s.r * (1 + w * 2 + hot * 7)) * dt; if (s.y < -.08 || s.x < -.1 || s.x > 1.1) spawn(s); }
      const tw = s.k ? 1 : .55 + .45 * Math.sin(time * (1.7 + s.h * 3) + s.o * 5), e = clamp(s.y * 6) * clamp((1.02 - s.y) * 5) * clamp(intro * 2 - .6); data.set([s.x, s.y, s.s * px * (tall ? .8 : 1), s.a * tw * e * (1 + hot * .5), s.h, 0], n * 6); });
    gl.useProgram(pts.g); gl.bindVertexArray(pvao); gl.bindBuffer(gl.ARRAY_BUFFER, pbuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); const a = S[i].spark, b = S[Math.min(7, i + 1)].spark; gl.uniform3f(pts.u.col, mix(a[0], b[0], w), mix(a[1], b[1], w), mix(a[2], b[2], w)); gl.drawArrays(gl.POINTS, 0, N);
  }
  function loop(now) { if (!visible || document.hidden) { running = false; [water, fire].forEach(f => f.want(false)); return; } const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (!calm) time += dt; draw(calm ? 0 : dt); requestAnimationFrame(loop); }
  function start() { if (running || reduced) return; running = true; last = performance.now(); requestAnimationFrame(loop); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && visible) start(); });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; api.lost?.(); });
  return api;
}
