// 파도결: one fixed canvas. The sea, the name on it, the rooms whose windows hold the live sea, and the pale wall behind the calendar.
import { Renderer, Program, Mesh, Triangle, Texture } from 'ogl';

const COMMON = /* glsl */`
precision highp float;
uniform vec2 uRes; uniform float uT; uniform vec3 uRip[6]; uniform float uRn;
varying vec2 vUv;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb2(vec2 p){return vn(p)*.64+vn(mat2(1.6,1.2,-1.2,1.6)*p+3.1)*.36;}
float fb3(vec2 p){return vn(p)*.56+vn(mat2(1.6,1.2,-1.2,1.6)*p+3.1)*.29+vn(mat2(1.12,3.84,-3.84,1.12)*p+7.7)*.15;}
vec2 cov(vec2 uv,float sa,vec2 r,vec2 f,float z){float ra=r.x/r.y;vec2 s=vec2(min(sa/ra,1.),min(ra/sa,1.))/z;return f*(1.-s)+uv*s;}
vec2 cover(vec2 uv,vec2 r,vec2 f,float z){return cov(uv,uRes.x/uRes.y,r,f,z);}
vec2 ripple(vec2 px){vec2 o=vec2(0);for(int i=0;i<6;i++){if(float(i)>=uRn)break;float a=uRip[i].z;vec2 d=px-uRip[i].xy;float l=length(d)+.001,R=a*210.;float e=exp(-pow((l-R)/42.,2.))*exp(-a*1.7);o+=d/l*sin((l-R)*.085)*e*15.;}return o;}
float caus(vec2 x,float t){vec2 p=mod(x,6.2832)-250.,q=p;float c=1.;for(int n=0;n<4;n++){float k=t*(1.-3.5/float(n+1));q=p+vec2(cos(k-q.x)+sin(k+q.y),sin(k-q.y)+cos(k+q.x));c+=1./length(vec2(p.x/(sin(q.x+k)/.005),p.y/(cos(q.y+k)/.005)));}c=1.17-pow(c/4.,1.4);return min(1.,pow(abs(c),8.));}
vec3 finish(vec3 c,vec2 uv,float v){vec2 q=uv-.5;c*=1.-dot(q,q)*v;return c+(h21(gl_FragCoord.xy+fract(uT)*61.7)-.5)*.026;}
`;
const FULL = /* glsl */`attribute vec2 uv;attribute vec2 position;varying vec2 vUv;void main(){vUv=vec2(uv.x,1.-uv.y);gl_Position=vec4(position,0,1);}`;

// the name, cut from light, with foam breaking in front of it; scrolling travels through one stroke
const WORD = COMMON + /* glsl */`
uniform sampler2D tA,tB,tW; uniform vec2 uRA,uRB,uFA,uFB,uWS,uAnchor; uniform vec4 uBox;
uniform float uThin,uZoom,uFill,uIntro,uZA,uFoam,uDim,uCalm;
float s1(vec2 u){return (texture2D(tW,u).r-.498)*96.;}
float sd(vec2 u){if(uZoom<3.)return s1(u);vec2 e=1.6/uWS;return (s1(u)*2.+s1(u+vec2(0,e.y))+s1(u-vec2(0,e.y))+s1(u+vec2(e.x,0))+s1(u-vec2(e.x,0))+s1(u+vec2(0,e.y*2.5))+s1(u-vec2(0,e.y*2.5)))/8.;}
void main(){
  vec2 px=vUv*uRes, rp=ripple(px), uv=vUv+rp/uRes;
  vec2 a=cover(uv,uRA,uFA,uZA); vec3 sea=texture2D(tA,a).rgb; float lum=dot(sea,vec3(.3,.59,.11));
  vec2 F=uBox.xy+uAnchor*uBox.zw, Ft=mix(F,uRes*.5,smoothstep(1.,9.,uZoom));
  float near=1.-smoothstep(1.,3.,uZoom), big=smoothstep(2.5,10.,uZoom);
  vec2 q=px+rp*1.6+vec2(sin(px.y*.021+uT*.9),sin(px.x*.014+uT*.7))*.7*near;
  if(big>0.)q.x+=(sin(px.y/uRes.y*5.2+uT*.5)*11.+sin(px.y/uRes.y*11.+2.-uT*.7)*5.)*big;
  vec2 w=uAnchor+(q-Ft)/(uBox.zw*uZoom);
  float k=uBox.z/uWS.x*uZoom, d=(sd(w)-uThin)*k; vec2 e=vec2(1.6)/uWS;
  vec2 n=vec2(sd(w+vec2(e.x,0))-sd(w-vec2(e.x,0)),sd(w+vec2(0,e.y))-sd(w-vec2(0,e.y)));n/=max(length(n),.001);
  float bev=1.-smoothstep(0.,min(7.,k*9.),d);
  vec3 refr=texture2D(tA,a+n*bev*.012+vec2(0,-.03)).rgb;
  vec3 ivory=vec3(.992,.968,.92), gold=vec3(1.,.82,.58);
  vec3 let_=mix(ivory,ivory*(.92+refr*.30),.6);
  let_+=gold*pow(max(dot(n,normalize(vec2(.55,-.84))),0.),3.)*bev*.20;
  let_-=vec3(.30,.18,.15)*pow(max(dot(n,normalize(vec2(-.5,.86))),0.),2.)*bev*.5;
  float rev=1.,glint=0.;
  if(uIntro<1.){float sweep=fb3(w*vec2(5.,7.)+uT*.02)*.5+w.x*.62+(1.-w.y)*.18,iv=uIntro*1.75-.25;rev=smoothstep(sweep-.05,sweep+.16,iv);glint=rev*(1.-smoothstep(sweep+.10,sweep+.42,iv));}
  let_+=gold*glint*.55;
  float m=smoothstep(-.65,.65,d)*rev;
  if(uFoam>0.&&near>0.){vec2 fe=vec2(5.)/uRes;float fl=dot(texture2D(tA,a+fe).rgb+texture2D(tA,a-fe).rgb+texture2D(tA,a+vec2(fe.x,-fe.y)).rgb+texture2D(tA,a+vec2(-fe.x,fe.y)).rgb,vec3(.3,.59,.11))*.18+lum*.28;
    float foam=smoothstep(.55,.66,fl)*smoothstep(.40,.52,vUv.y)*uFoam*near;m*=1.-foam*.94;lum=foam;}else lum=0.;
  sea+=vec3(.0,.058,.060)*(1.-smoothstep(.02,.42,dot(sea,vec3(.3,.59,.11))))*uFoam; // light held inside the water
  float sh=exp(-max(-d,0.)/(34.*uBox.z/1300.*uZoom))*rev;
  sea*=1.-sh*uDim*(1.-lum);
  vec3 inside=let_;
  if(uFill>0.){vec3 b=texture2D(tB,cover(vUv+n*bev*.02*(1.-uFill),uRB,uFB,1.18-.12*uFill)).rgb;inside=mix(let_,b,uFill);}
  sea=mix(sea*(.34+sea*.45)+vec3(.0,.04,.046),sea,smoothstep(0.,.7,uIntro)); sea/=1.+uCalm*dot(sea,vec3(.3,.59,.11))*1.7;
  sea*=mix(1.,.72,smoothstep(3.,30.,uZoom));
  vec3 col=mix(sea,inside,m);
  col+=gold*exp(-abs(d)/(2.2*sqrt(uZoom)))*uFill*(1.-smoothstep(20.,80.,uZoom))*.34;
  gl_FragColor=vec4(finish(col,vUv,.26),1.);
}`;

// sea A turns into sea B the way a wave runs over sand
const MIX = COMMON + /* glsl */`
uniform sampler2D tA,tB; uniform vec2 uRA,uRB,uFA,uFB; uniform float uMix,uZA,uZB,uDim;
void main(){
  vec2 uv=vUv+ripple(vUv*uRes)/uRes; float asp=uRes.x/uRes.y; vec3 col;
  if(uMix>.001){
    vec2 np=vUv*vec2(asp*1.15,2.7)+vec2(uT*.02,uT*.045); float n0=fb2(np); vec2 g=vec2(fb2(np+vec2(.03,0))-n0,fb2(np+vec2(0,.03))-n0)*33.;
    float f=(1.-vUv.y)*.80+n0*.34+sin(vUv.x*3.4+1.+uT*.1)*.045, fr=uMix*1.52-.18, kk=smoothstep(f-.15,f+.15,fr), band=kk*(1.-kk)*4.;
    vec2 off=g*band*.030;
    vec3 A=texture2D(tA,cover(uv+off,uRA,uFA,uZA+.06*uMix)).rgb, B=texture2D(tB,cover(uv-off*.7,uRB,uFB,uZB+.10*(1.-uMix))).rgb;
    col=mix(A,B,kk); if(band>.01){float c=caus(np*3.2+g*.12,uT*.5+4.);col+=mix(vec3(.62,.92,.88),vec3(1.,.86,.64),B.r)*c*band*.36;} col*=1.+band*.10;
  }else col=texture2D(tA,cover(uv,uRA,uFA,uZA)).rgb;
  col*=1.-uDim;
  gl_FragColor=vec4(finish(col,vUv,.26),1.);
}`;

// a room: rendered walls, a mask of its glass, and the live sea standing still behind it while the camera walks
const ROOM = COMMON + /* glsl */`
uniform sampler2D tI,tM,tV; uniform vec2 uRI,uRV,uFo,uFV,uPt; uniform vec4 uRect,uSea; uniform float uZ,uE,uHr,uAlpha,uWat,uGlow; uniform vec3 uSky;
void main(){
  vec2 px=vUv*uRes, l=(px-uRect.xy)/uRect.zw; float sa=uRect.z/uRect.w; vec2 rp=ripple(px)/uRes;
  vec2 c=cov(l,sa,uRI,uFo,uZ)+uPt*vec2(.007,.004);
  vec3 mk=texture2D(tM,c).rgb; float win=max(mk.g,smoothstep(.55,.9,uE)), wat=clamp(mk.r-mk.g,0.,1.)*uWat;
  vec3 room=texture2D(tI,c+rp*wat*1.4+wat*vec2(sin(c.x*160.+uT*1.3),cos(c.y*230.+uT))*.0011).rgb;
  // window sea: tied to the rendered horizon near, to the full frame when the glass has been passed
  vec2 vn_=vec2((c.x-.5-uPt.x*.020)*uSea.x+uSea.y,uSea.z+(c.y-uHr-uPt.y*.006)*uSea.w), vf=cov(l,sa,uRV,uFV,1.06);
  vec2 v=mix(vn_,vf,uE)+rp*win*.6; float sky=smoothstep(.05,-.42,v.y);
  vec3 sea=texture2D(tV,vec2(clamp(v.x,.003,.997),abs(v.y-.02)*.35*step(v.y,.02)+max(v.y,.02))).rgb; sea=mix(sea,uSky,sky*step(.0,.02)*smoothstep(.02,-.10,v.y)*.9);
  vec3 col=room+win*sea*(1.-room*(1.-smoothstep(.5,.9,uE)));
  if(uE>.5)col=mix(col,sea,smoothstep(.5,.9,uE));
  float up=uHr-c.y; if(mk.b>.02&&up>.05&&uGlow>0.){vec2 cp=vec2((c.x-.5)/up*1.5,1./up*1.25); float ca=caus(cp*1.9,uT*.42); float lu=dot(room,vec3(.3,.59,.11)); col+=mix(uSky,vec3(1.),.35)*ca*lu*smoothstep(.05,.22,up)*smoothstep(.75,.30,up)*uGlow*mk.b*(1.-win);}
  if(wat>.01)col+=uSky*wat*caus(c*vec2(9.,13.)+2.,uT*.55)*.4;
  gl_FragColor=vec4(finish(col,l,.20),uAlpha);
}`;

// the wall behind the calendar: sun thrown off the water, then night coming in
const PAPER = COMMON + /* glsl */`
uniform float uTop,uBot,uOff;
void main(){
  float asp=uRes.x/uRes.y; vec2 p=vUv*vec2(asp,1.), w=p+vec2(0.,uOff);
  vec3 col=mix(vec3(.925,.938,.926),vec3(.835,.888,.888),smoothstep(-.1,1.25,vUv.y*.75+(1.-vUv.x)*.35));
  // slanted sun through the frames of a window, with the light of the water moving inside it
  float s=p.x-(p.y-.1)*.62-asp*.40, soft=.05+p.y*.05; float pane=0.; for(int i=0;i<3;i++){float a=float(i)*.40;pane+=smoothstep(a,a+soft,s)*smoothstep(a+.36,a+.36-soft,s);}
  pane*=smoothstep(1.25,.35,vUv.y+sin(p.x*2.+uT*.12)*.02);
  float c=caus(w*2.1+vec2(sin(w.y*1.3)*.4,0.),uT*.30); col+=vec3(.085,.062,.022)*pane+vec3(1.,.94,.80)*c*(.05+pane*.30);
  float al=1.;
  if(uTop>-.5||uBot<1.5){
    // the page meets the sea like a lens half under water: one clean line with a bright skin
    float n0=(fb2(p*vec2(1.15,1.1)+uT*.05)-.5)*.17+sin(p.x*2.6+uT*.35)*.018+sin(p.x*8.5-uT*.8+sin(p.x*3.)*1.5)*.0045+sin(p.x*21.+uT*1.3)*.0014;
    float y=vUv.y+n0, d=min(y-uTop,uBot-y), px=1.2/uRes.y; al=smoothstep(-px,px,d);
    float o=max(-d,0.), i=max(d,0.), th=.6+.6*fb2(vec2(p.x*3.+uT*.1,2.));
    float skin=exp(-o*150./th)*.95, glow=exp(-o*20.)*.30*(.55+caus(p*vec2(3.,5.),uT*.4)*.9);
    col=mix(col,vec3(.62,.80,.80),exp(-i*42.)*.42); col=mix(col,vec3(.98,.995,.98),1.-smoothstep(0.,px*4.,abs(d-px*3.)));
    float out_=clamp(skin+glow,0.,1.); col=mix(mix(vec3(.55,.86,.88),vec3(1.,.995,.97),skin),col,al); al=max(al,out_);}
  gl_FragColor=vec4(finish(col,vUv,.08),al);
}`;


// one view of a room for the inner pages: a render or one frame of the walk, its glass mask, and the live sea set by the direction the camera looks in
const VIEW = COMMON + /* glsl */`
uniform sampler2D tI,tM,tC,tV,tW; uniform vec2 uRI,uRV,uFo,uPt; uniform vec4 uRect,uSea,uSeaB; uniform vec3 uSky,uTint,uSeaTint; uniform float uZ,uHr,uYaw,uTan,uAlpha,uGlow,uCandle,uAtlas,uWat,uWave,uDark;
vec3 sea1(sampler2D t,vec2 v){float d=max(0.,v.y-.985),w=min(1.,d*26.);v.x+=w*(sin(d*210.-uT*1.5)*.0032+sin(d*93.+v.x*34.+uT*.9)*.0026);v.y-=d*1.82-w*sin(d*150.+v.x*22.+uT*1.2)*.004;
 float x=abs(mod(v.x+1.,2.)-1.);vec3 s=texture2D(t,vec2(clamp(x,.003,.997),abs(v.y-.02)*.35*step(v.y,.02)+max(v.y,.02))).rgb;return mix(s*(1.-.24*w),uSky,smoothstep(.02,-.12,v.y)*.9);}
void main(){
  vec2 px=vUv*uRes, l=(px-uRect.xy)/uRect.zw; float sa=uRect.z/uRect.w; vec2 rp=ripple(px)/uRes;
  vec2 c=cov(l,sa,uRI,uFo,uZ)+uPt*vec2(.006,.0035)*(1.-uAtlas); vec3 mk,room;
  if(uAtlas>.5){vec2 q=clamp(c,vec2(.002),vec2(.998)); room=texture2D(tI,vec2(q.x,q.y*.6667)).rgb; mk=vec3(0.,texture2D(tI,vec2(q.x*.5,.6667+q.y*.3333)).g,0.); mk.g=smoothstep(.06,.94,mk.g);}
  else{mk=texture2D(tM,c).rgb; float w=clamp(mk.r-mk.g,0.,1.)*uWat; vec2 o=w*(rp*1.4+vec2(sin(c.x*150.+uT*1.3),cos(c.y*220.+uT))*.0012); room=texture2D(tI,c+o).rgb*uTint; if(uCandle>.003)room+=texture2D(tC,c+o).rgb*uCandle*(.94+.06*vn(vec2(uT*3.1,1.)));}
  float a=atan((c.x-.5)*uTan)+uYaw; vec2 v=vec2(uSea.y+a*uSea.x,uSea.z+(c.y-uHr-uPt.y*.004)*uSea.w)+rp*mk.g*.6;
  vec3 sea=sea1(tV,v); if(uWave>.003)sea=mix(sea,sea1(tW,vec2(uSeaB.y+a*uSeaB.x,uSeaB.z+(c.y-uHr-uPt.y*.004)*uSeaB.w)+rp*mk.g*.6),smoothstep(0.,1.,clamp(uWave*1.7-c.x*.7,0.,1.))); sea*=uSeaTint;
  vec3 col=room+mk.g*sea*(1.-room);
  float up=uHr-c.y; if(uGlow>0.&&mk.b>.02&&up>.05){vec2 cp=vec2((c.x-.5)/up*1.5,1./up*1.25);float ca=caus(cp*1.9,uT*.42),lu=dot(room,vec3(.3,.59,.11));col+=mix(uSky,vec3(1.),.35)*ca*lu*smoothstep(.05,.22,up)*smoothstep(.75,.30,up)*uGlow*mk.b*(1.-mk.g);}
  float wa=clamp(mk.r-mk.g,0.,1.)*uWat; if(wa>.01)col+=uSky*wa*caus(c*vec2(9.,13.)+2.,uT*.55)*.34*dot(uTint,vec3(.33));
  gl_FragColor=vec4(finish(col*(1.-uDark),l,.20),uAlpha);
}`;

export function createSea(canvas, { mobile, need = ['word', 'mix', 'room', 'paper'] }) {
  const top = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.25);
  const renderer = new Renderer({ canvas, dpr: top, alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', webgl: 2 });
  const gl = renderer.gl; gl.clearColor(.02, .13, .15, 1);
  const V2 = (x = 1, y = 1) => ({ value: [x, y] });
  const empty = () => new Texture(gl, { image: new Uint8Array([8, 46, 52, 255]), width: 1, height: 1, generateMipmaps: false, minFilter: gl.LINEAR, flipY: false });
  const rip = { value: Array.from({ length: 6 }, () => [0, 0, -1]) }, uRes = V2(), uT = { value: 0 }, uRn = { value: 0 };
  const tri = new Triangle(gl), blank = empty(), N = v => ({ value: v }), base = { uRes, uT, uRip: rip, uRn };
  const make = (fragment, u, extra) => new Mesh(gl, { geometry: tri, program: new Program(gl, { vertex: FULL, fragment, depthTest: false, depthWrite: false, uniforms: { ...base, ...u }, ...extra }) });
  const has = n => need.includes(n);
  const word = has('word') && make(WORD, { tA: N(blank), tB: N(blank), tW: N(blank), uRA: V2(16, 9), uRB: V2(16, 9), uFA: V2(.5, .5), uFB: V2(.5, .5), uWS: V2(2048, 768), uAnchor: V2(.5, .6), uBox: N([0, 0, 1, 1]), uThin: N(2.6), uZoom: N(1), uFill: N(0), uIntro: N(0), uZA: N(1), uFoam: N(1), uDim: N(.42), uCalm: N(0) });
  const mix = has('mix') && make(MIX, { tA: N(blank), tB: N(blank), uRA: V2(16, 9), uRB: V2(16, 9), uFA: V2(.5, .5), uFB: V2(.5, .5), uMix: N(0), uZA: N(1), uZB: N(1.06), uDim: N(0) });
  const roomU = () => ({ tI: N(blank), tM: N(blank), tV: N(blank), uRI: V2(16, 10), uRV: V2(16, 9), uFo: V2(.5, .5), uFV: V2(.5, .5), uPt: N([0, 0]), uRect: N([0, 0, 1, 1]), uSea: N([1, .5, .3, 1]), uZ: N(1), uE: N(0), uHr: N(.4), uAlpha: N(1), uWat: N(0), uGlow: N(0), uSky: N([1, .8, .7]) });
  const room = has('room') && make(ROOM, roomU()), over = has('room') && make(ROOM, roomU(), { transparent: true });
  const viewU = () => ({ tI: N(blank), tM: N(blank), tC: N(blank), tV: N(blank), tW: N(blank), uRI: V2(16, 10), uRV: V2(16, 9), uFo: V2(.5, .5), uPt: N([0, 0]), uRect: N([0, 0, 1, 1]), uSea: N([1, .5, .3, 1]), uSeaB: N([1, .5, .3, 1]), uSky: N([1, .8, .7]), uTint: N([1, 1, 1]), uSeaTint: N([1, 1, 1]), uZ: N(1), uHr: N(.4), uYaw: N(0), uTan: N(1.6), uAlpha: N(1), uGlow: N(0), uCandle: N(0), uAtlas: N(0), uWat: N(0), uWave: N(0), uDark: N(0) });
  const view = has('view') && make(VIEW, viewU()), walk = has('view') && make(VIEW, viewU(), { transparent: true });
  const paper = has('paper') && make(PAPER, { uTop: N(-1), uBot: N(2), uOff: N(0) }, { transparent: true });

  function image(url, onload) {
    const t = empty(); t.dim = [16, 9];
    const put = (im, w, h) => { t.width = w; t.height = h; t.dim = [w, h]; t.image = im; t.needsUpdate = true; t.ready = true; onload?.(t); };
    const plain = () => { const im = new Image(); im.decoding = 'async'; im.onload = () => put(im, im.naturalWidth, im.naturalHeight); im.src = url; };
    // decoded off the main thread and handed to the card in a quiet moment, so scrolling never waits for a picture
    if (!self.createImageBitmap || !self.requestIdleCallback) plain();
    else fetch(url).then(r => r.blob()).then(x => createImageBitmap(x, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })).then(im => requestIdleCallback(() => { put(im, im.width, im.height); t.update(0); }, { timeout: 250 })).catch(plain);
    return t;
  }
  function clip(src, poster) {
    const c = { tex: image(poster), live: null, el: null, dirty: false, want: false };
    c.load = () => { if (c.el) return; const v = c.el = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = src;
      const mark = () => { c.dirty = true; v.requestVideoFrameCallback?.(mark); }; if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(mark); };
    c.play = on => { if (on) c.load(); if (!c.el || c.want === on) return; c.want = on; on ? c.el.play().catch(() => { c.want = false; }) : c.el.pause(); };
    c.get = () => { const v = c.el; if (v && v.readyState >= 2 && v.videoWidth && (c.dirty || !v.requestVideoFrameCallback)) { if (!c.live) c.live = new Texture(gl, { generateMipmaps: false, minFilter: gl.LINEAR, flipY: false, format: gl.RGBA, internalFormat: gl.RGBA8 }); c.live.image = v; c.live.width = v.videoWidth; c.live.height = v.videoHeight; c.live.dim = [v.videoWidth, v.videoHeight]; c.live.needsUpdate = true; c.dirty = false; } return c.live || c.tex; };
    return c;
  }
  const size = { w: 1, h: 1 };
  function resize(w, h) { size.w = w; size.h = h; renderer.setSize(w, h); canvas.style.width = canvas.style.height = ''; uRes.value = [w, h]; }
  const draw = m => renderer.render({ scene: m, clear: false, sort: false, frustumCull: false });
  function clipTo(x, y, w, h) { const d = renderer.dpr; const t = Math.max(0, y), b = Math.min(size.h, y + h); gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.floor(Math.max(0, x) * d), Math.floor((size.h - b) * d), Math.ceil(w * d), Math.max(0, Math.ceil((b - t) * d))); }
  // keeps the film smooth on weak machines: sheds resolution, never effects
  let slow = 0, seen = 0; function pace(ms) { if (ms > 60) return; seen++; slow += ms > 21 ? 1 : 0; if (seen >= 45) { if (slow > 16 && renderer.dpr > .72) { renderer.dpr = Math.max(.72, renderer.dpr * .86); resize(size.w, size.h); } seen = slow = 0; } }
  // first use of a shader costs a frame, so spend it before the page opens
  gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 1, 1); for (const m of [word, mix, room, over, paper, view, walk]) if (m) draw(m); gl.disable(gl.SCISSOR_TEST);
  return { gl, Texture, word, mix, room, over, paper, view, walk, blank, image, clip, resize, draw, clipTo, unclip: () => gl.disable(gl.SCISSOR_TEST), uT, uRn, rip, pace, renderer };
}
