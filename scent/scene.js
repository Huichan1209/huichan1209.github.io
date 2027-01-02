// 온결 stage: path-traced plates of the bottle, turned frame by frame, with live water, a light-borne change of scent and petals on top.
import { link } from './inner/gl.js';
const VS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v=p*.5+.5; v.y=1.-v.y; gl_Position=vec4(p,0.,1.); }`;

const FS = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 v; out vec4 o;
uniform vec2 uRes, uOff, uSize, uMouse, uOffP, uSizeP; uniform float uT, uWave, uDive, uOpen, uName, uLit, uLight, uSeqA, uSeqB, uShA, uShB, uFloorY, uCalm;
uniform sampler2D pA, pB, a0, a1, b0, b1, sA, sB, mk, tx, pool, pm;
uniform vec3 uInk, uFloorA, uFloorB; uniform vec4 uDrop[8];
const float HY=.632;                                  // horizon of the plate
const vec4 SR=vec4(.325,.08,.35,.92);                 // where the turning frames sit in the plate
const vec3 warm=vec3(1.,.955,.90);
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15; }
vec3 plate(sampler2D P, sampler2D S0, sampler2D S1, float f, float shift, vec2 u){
  vec2 c=clamp(vec2(u.x,u.y<0.?min(-u.y,.09):u.y),vec2(.001),vec2(.999)); vec3 q=texture(P,c).rgb; vec2 s=(c-SR.xy)/SR.zw;
  if(f>-.5&&s.x>0.&&s.x<1.&&s.y>0.&&u.y>0.){
    float m=smoothstep(0.,.07,s.x)*smoothstep(1.,.93,s.x)*smoothstep(0.,.05,s.y);
    // the printed front face slides sideways as the bottle turns; follow it so the lettering stays crisp between frames
    float lab=smoothstep(.13,.24,s.x)*smoothstep(.87,.76,s.x)*smoothstep(.40,.50,s.y)*smoothstep(.80,.70,s.y);
    vec3 x=texture(S0,s-vec2(shift*f*lab,0.)).rgb, y=texture(S1,s+vec2(shift*(1.-f)*lab,0.)).rgb;
    q=mix(q,mix(x,y,f),m);
  }
  return q;
}
vec3 soft(sampler2D S, vec2 u, float b, vec3 c){ // two prepared blur levels with the bottle taken out, so nothing smears around the glass
  vec2 k=clamp(vec2(u.x,u.y<0.?min(-u.y,.09):u.y),vec2(.002),vec2(.998)); vec3 n=texture(S,vec2(k.x,k.y*.5)).rgb, f=texture(S,vec2(k.x,k.y*.5+.5)).rgb;
  return mix(mix(c,n,smoothstep(0.,.5,b)),f,smoothstep(.42,1.,b)); }
float bottleM(vec2 u){ vec2 q=(u-vec2(.5,.246))*vec2(1.6,1.); float a=1.-smoothstep(.104,.122,length(q));
  vec2 d=abs(u-vec2(.5,.617))*vec2(1.6,1.)-vec2(.168,.200); float e=length(max(d,0.))+min(max(d.x,d.y),0.)-.030; float n=smoothstep(.075,.058,abs(u.x-.5)*1.6)*smoothstep(.32,.34,u.y)*smoothstep(.42,.40,u.y);
  return max(max(a,n),1.-smoothstep(.0,.020,e)); }
float caus(vec2 uv,float t){ // moving light net on the pool floor
  vec2 p=mod(uv*6.2832,6.2832)-250., i=p; float c=1.;
  for(int n=0;n<4;n++){ float k=t*(1.-3.5/float(n+1)); i=p+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x)); c+=1./max(1e-3,length(vec2(p.x/(sin(i.x+k)/.005),p.y/(cos(i.y+k)/.005)))); }
  c/=4.; c=1.17-pow(c,1.4); return clamp(pow(abs(c),8.),0.,1.); }
vec3 grade(vec3 c){ return mix(c,c*c*(3.-2.*c),.22); }
vec3 poolCol(vec2 px,out float glow){ // the same water seen from above; the line of text lies on the pool floor and bends with every ring
  vec2 w=(px/uRes-.5)*vec2(uRes.x/uRes.y,1.), g=vec2(sin(w.y*11.+uT*.8+sin(w.x*6.+uT*.45)*1.4),sin(w.x*10.-uT*.7+sin(w.y*8.-uT*.5)*1.4))*.0011; float cr=0.;
  for(int i=0;i<8;i++){ vec4 d=uDrop[i]; float age=uT-d.z; if(age<0.||age>5.) continue; vec2 q=w-(d.xy-.5)*vec2(uRes.x/uRes.y,1.); float r=length(q)+1e-4, fr=age*.22; float e=smoothstep(fr+.01,fr-.04,r)*exp(-(fr-r)*8.)*exp(-age*.62)*d.w; float s=sin((r-fr)*62.)*e; g+=q/r*s*.0085; cr+=s; }
  g*=uCalm; cr*=uCalm; vec2 pu=(px-uOffP)/uSizeP+uMouse*vec2(.004,.003); float pt=texture(pm,pu).r; pt=max(pt,texture(pm,pu+g*1.4).r); vec3 c=texture(pool,pu+g*mix(1.5,.18,pt)).rgb;
  float cov=1.-pt*mix(.72,.25,uFloorY), a=texture(tx,px/uRes+g*2.1).r*cov, sh=texture(tx,px/uRes+g*2.1-vec2(-.0035,-.006)).r*cov; float rv=smoothstep(0.,.35,uName*1.35-vn(px/uRes*vec2(7.,4.)+3.)*.9);
  c*=1.-sh*vec3(.03,.07,.06)*rv*step(.5,uDive); if(uDive>.5) c*=mix(vec3(1.),uInk,a*.92*rv);
  float k=caus(pu*vec2(1.7,1.1)*1.35,uT*.5); c+=c*warm*k*.26*(1.-pt)*uCalm; c+=warm*clamp(cr*.16,-.07,.16)*(1.-pt*.7); glow=cr; return c; }
void main(){
  vec2 px=v*uRes, par=uMouse*vec2(.0035,.002), u=(px-uOff)/uSize+par; float asp=1.6; vec3 c=vec3(0.);
  float dm=0.; vec2 fd=(px-(uOff+vec2(.5,.86)*uSize))/uRes.y; float fr0=0.;
  if(uDive>.0001){ float r=length(fd*vec2(1.,1.5)), n=fbm(fd*3.2+uT*.05)*.34; fr0=uDive*2.35-.32; dm=1.-smoothstep(fr0-.34,fr0+.06,r+n); if(uDive>.999) dm=1.; }
  if(dm<.999){
  // --- live water
  float w=smoothstep(HY+.015,HY+.30,u.y), body=smoothstep(.375,.40,u.x)*smoothstep(.625,.60,u.x)*smoothstep(.865,.835,u.y); float wm=w*(1.-body)*uCalm;
  vec2 pr=vec2((u.x-.5)*asp,(u.y-HY)*3.2), g=vec2(0.);
  if(wm>.001){
    g+=vec2(sin(pr.y*26.+uT*.9+sin(pr.x*9.+uT*.4)*1.3),sin(pr.x*15.-uT*.7+sin(pr.y*17.-uT*.5)*1.4))*.0011;
    for(int i=0;i<8;i++){ vec4 d=uDrop[i]; float age=uT-d.z; if(age<0.||age>4.5) continue; vec2 du=(d.xy*uRes-uOff)/uSize; vec2 q=pr-vec2((du.x-.5)*asp,(du.y-HY)*3.2); float r=length(q)+1e-4, fr=age*.30;
      float e=smoothstep(fr,fr-.05,r)*exp(-(fr-r)*7.)*exp(-age*.75)*d.w; g+=q/r*sin((r-fr)*78.)*e*.0085; }
    u+=g*wm;
  }
  float sp=(g.x+g.y)*wm;
  // --- one scent becomes the next: a band of sun crosses the set, the set drifts out of focus inside it and returns changed.
  //     The glass never moves; only the liquid takes colour, like ink sinking through water.
  float on=step(.0001,uWave)*step(uWave,.9999), m=step(.9999,uWave), blur=0., band=0.;
  if(on>.5){ float s=dot(v-.5,vec2(.80,.42))/.61*.5+.5+(fbm(v*2.6+uWave)-.5)*.16, fr=mix(-.52,1.52,uWave); m=1.-smoothstep(fr-.26,fr+.26,s); float d=s-fr; blur=smoothstep(.62,.12,abs(d)); band=exp(-d*d*11.); }
  blur=max(blur,smoothstep(.02,.55,uDive));
  vec3 A=m<.999||on>.5?plate(pA,a0,a1,uSeqA,uShA,u):vec3(0.), B=m>.001||on>.5?plate(pB,b0,b1,uSeqB,uShB,u):vec3(0.);
  if(blur>.001){ float bm=bottleM(u); vec2 nb=(u-vec2(.5,.845))*vec2(1.6,3.4); float keep=max(bm*(1.-smoothstep(.1,.7,uDive)),.75*exp(-dot(nb,nb)*7.)); float b=blur*(1.-keep); A=soft(sA,u,b,A); if(on>.5||m>.5) B=soft(sB,u,b,B); }
  if(on>.5){ float lq=smoothstep(.400,.412,u.x)*smoothstep(.600,.588,u.x)*smoothstep(.512,.518,u.y)*smoothstep(.768,.752,u.y);
    if(lq>.001){ float yy=(u.y-.515)/.248; vec2 iq=vec2(u.x*17.,u.y*8.-uWave*2.2-uT*.05); vec2 cu=vec2(fbm(iq+uT*.06),fbm(iq*1.2+9.-uT*.05)); float n=fbm(iq*.9+cu*2.6);
      float ml=smoothstep(-.34,.34,uWave*2.7-.75-yy-(n-.5)*1.7); m=mix(m,ml,lq); } }
  c=mix(A,B,m);
  if(uFloorY>.5&&u.y<.07) c=mix(c,mix(texture(sA,vec2(.30,.53)).rgb,texture(sB,vec2(.30,.53)).rgb,m),smoothstep(.06,-.17,u.y));
  // --- lettering painted on the wall: window light and leaf shadow fall across it, flowers and fruit stand in front
  if(uName>.001&&uDive<.5){
    vec2 tu=(px+vec2(-uMouse.x*7.,-uMouse.y*4.))/uRes; float front=texture(mk,clamp(u,0.,1.)).r; front=max(front,bottleM(u));
    float rv=smoothstep(0.,.35,uName*1.35-vn(tu*vec2(7.,4.)+3.)*.9), a=texture(tx,tu).r;
    float ry=2.*(uOff.y+HY*uSize.y)/uRes.y-tu.y+.02, rf=texture(tx,vec2(tu.x+g.x*4.+sin(pr.y*60.+uT)*.0015*w,ry+g.y*3.)).r*.030*w;
    float l=mix(a,0.,smoothstep(HY-.02,HY+.05,u.y)); float k=(l*.94+rf)*rv*(1.-front); c=mix(c*mix(vec3(1.),uInk,k),mix(c,uInk*(.72+.36*dot(c,vec3(.34))),k),uLit);
  }
  // --- light
  float dp=1./(.22+max(pr.y,0.)), k=wm>.001?caus(vec2(pr.x*dp*.55,dp*.62),uT*.55):0.; c+=c*warm*k*.20*wm*smoothstep(HY+.08,HY+.24,u.y); c+=warm*clamp(sp*8.,-.10,.16)*w;
  vec2 pm2=(v-uMouse*.5-.5)*vec2(uRes.x/uRes.y,1.); c*=1.+exp(-dot(pm2,pm2)*5.)*.05*uCalm;
  float shaft=dot(v-vec2(uLight,.35),vec2(.86,.5)); c+=c*warm*exp(-shaft*shaft*26.)*.075*uCalm;
  { float bl=band*(.50-.34*bottleM(u)); c=1.-(1.-min(c,1.))*(1.-bl*vec3(1.,.93,.86)); }
  // --- portrait screens: wall runs on above the plate by itself, water melts into its own colour below
  c=mix(c,mix(uFloorA,uFloorB,smoothstep(.2,.8,uWave)),smoothstep(.865,.985,u.y)*uFloorY);
  }
  if(dm>.001){ float gl; vec3 q=poolCol(px,gl); c=mix(c,q,dm); }
  if(uDive>.0001&&uDive<.999){ float r=length(fd*vec2(1.,1.5)), e=r-fr0+.05; float bl=exp(-e*e*18.)*.62*smoothstep(0.,.15,uDive)*smoothstep(1.,.7,uDive); c=1.-(1.-min(c,1.))*(1.-bl*vec3(1.,.92,.88)); }
  c=grade(c);
  // --- opening: overexposed morning light settles
  float op=smoothstep(0.,1.,clamp(uOpen*1.7-length((v-vec2(.62,.3))*vec2(1.,.8))*.75,0.,1.)); c=mix(vec3(1.,.968,.95),c,op); c+=(1.-op)*op*.5*warm;
  c+=(h21(px+fract(uT)*91.)-.5)*.022;
  o=vec4(c,1.);
}`;

const PVS = `#version 300 es
in vec2 p; in vec4 a; in vec4 b; out vec2 q; out float bl; out float al; flat out vec2 cel; uniform vec2 uRes; uniform float uDpr;
void main(){ // a: x,y,size,frame  b: rot,blur,alpha,kind
  float c=cos(b.x),s=sin(b.x); vec2 r=mat2(c,s,-s,c)*p*a.z*.5; vec2 P=(a.xy+r)/uRes*2.-1.; q=p*.5+.5; float f=floor(a.w)+b.w*32.; cel=vec2(mod(f,8.),floor(f/8.)); bl=b.y; al=b.z; gl_Position=vec4(P.x,-P.y,0.,1.); }`;
const PFS = `#version 300 es
precision highp float; in vec2 q; in float bl; in float al; flat in vec2 cel; out vec4 o; uniform sampler2D s; uniform vec3 uTint, uDeep;
void main(){ vec2 c=clamp(q,.012,.988); vec4 t=textureLod(s,(cel+c)/8.,bl); vec3 k=mix(uDeep,uTint,smoothstep(.15,.95,q.y*.6+q.x*.4)); float l=dot(t.rgb,vec3(.333))/max(t.a,.01); vec3 col=k*mix(.80,1.20,smoothstep(.30,.92,l)); o=vec4(col*t.a,t.a)*al; }`;

const TINT = { rose: [[1, .84, .82], [.95, .60, .64]], apri: [[1, .91, .82], [.99, .74, .58]], pear: [[1, .995, .97], [.93, .94, .84]], pome: [[.86, .33, .40], [.55, .07, .17]] };
const FLOOR = { rose: [.975, .865, .845], apri: [.985, .885, .79], pear: [.94, .94, .895], pome: [.93, .67, .68] };
export const ORDER = ['rose', 'apri', 'pear', 'pome'];

export async function createStage(canvas, { mobile, reduced, manifest, onLost }) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('no webgl2');
  const prog = async (vs, fs) => { const P = await link(gl, vs, fs);
    const u = {}; for (let i = gl.getProgramParameter(P, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(P, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(P, n); } return { P, u }; };
  const [main, pet] = await Promise.all([prog(VS, FS), prog(PVS, PFS)]);
  const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const vaoM = gl.createVertexArray(); gl.bindVertexArray(vaoM); let L = gl.getAttribLocation(main.P, 'p'); gl.enableVertexAttribArray(L); gl.vertexAttribPointer(L, 2, gl.FLOAT, false, 0, 0);
  const BASE = mobile ? 10 : 18, N = mobile ? 20 : 44, inst = new Float32Array(N * 8), ibuf = gl.createBuffer(), vaoP = gl.createVertexArray(); gl.bindVertexArray(vaoP); L = gl.getAttribLocation(pet.P, 'p'); gl.enableVertexAttribArray(L); gl.vertexAttribPointer(L, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, ibuf); gl.bufferData(gl.ARRAY_BUFFER, inst.byteLength, gl.DYNAMIC_DRAW); [['a', 0], ['b', 16]].forEach(([n, o]) => { const l = gl.getAttribLocation(pet.P, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, o); gl.vertexAttribDivisor(l, 1); });
  const tex = (mip) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([250, 236, 230, 0])); return t; };
  const up = (t, img, mip, pm) => { gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!pm); if (t.w === img.width && t.h === img.height) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, img); else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); t.w = img.width; t.h = img.height; } if (mip) gl.generateMipmap(gl.TEXTURE_2D); };

  const base = new URL('./media/', import.meta.url).href, dir = mobile ? 'm' : 'd';
  const bmp = async (src, o) => createImageBitmap(await (await fetch(src)).blob(), o);
  const S = Object.fromEntries(ORDER.map(k => [k, { k, plate: tex(), soft: tex(), mask: tex(), frames: [], blobs: [], ready: false, slots: [tex(), tex()], has: [-1, -1], n: manifest[k].length, loading: null, used: 0 }]));
  // one scent = plate + turning frames. Blobs stay cached; decoded frames are dropped when the scent is far away.
  const plateOf = (k) => S[k].plating ||= bmp(`${base}${dir}/${k}.webp`).then(b => { up(S[k].plate, b); b.close(); S[k].ready = true; bmp(`${base}s/${k}.webp`).then(b => { up(S[k].soft, b); b.close(); S[k].softOk = true; }).catch(() => { }); bmp(`${base}s/${k}-m.webp`).then(b => { up(S[k].mask, b); b.close(); }).catch(() => { }); }).catch(e => { S[k].plating = null; throw e; });
  const load = (k) => S[k].loading ||= (async () => {
    const s = S[k]; await plateOf(k);
    const mid = manifest[k].length >> 1, ord = manifest[k].map((f, i) => [f, i]).sort((x, y) => Math.abs(x[1] - mid) - Math.abs(y[1] - mid)); let q = 0;
    await Promise.all([0, 1].map(async () => { while (q < ord.length) { const [f, i] = ord[q++]; const b = s.blobs[i] ||= await (await fetch(`${base}${dir}/${k}/${f}.webp`)).blob(); s.frames[i] = await createImageBitmap(b); } }));
    s.full = true;
  })().catch(e => { console.info('stage asset', k, e.message); S[k].loading = null; });
  const drop = (k) => { const s = S[k]; if (!s.full) return; s.frames.forEach(b => b.close()); s.frames = []; s.full = false; s.loading = null; s.has = [-1, -1]; };
  // nearest decoded frame so nothing waits on the network
  const nearest = (s, i) => { for (let d = 0; d < s.n; d++) { if (s.frames[i - d]) return i - d; if (s.frames[i + d]) return i + d; } return -1; };
  const seq = (s, turn) => { // turn -1..1
    if (!s.n) return null; const f = Math.max(0, Math.min(s.n - 1.001, (turn * 17.5 / (s.k === 'rose' ? 22 : 17.5) * .5 + .5) * (s.n - 1))); let i = Math.floor(f), fr = f - i; let x = nearest(s, i), y = nearest(s, i + 1); if (x < 0) return null; if (y < 0) y = x;
    // keep whichever slot already holds a needed frame
    let sl = s.has[0] === x ? [0, 1] : s.has[1] === x ? [1, 0] : s.has[0] === y ? [1, 0] : [0, 1];
    if (s.has[sl[0]] !== x) { up(s.slots[sl[0]], s.frames[x]); s.has[sl[0]] = x; } if (s.has[sl[1]] !== y) { up(s.slots[sl[1]], s.frames[y]); s.has[sl[1]] = y; }
    return [s.slots[sl[0]], s.slots[sl[1]], y === x ? 0 : Math.max(0, Math.min(1, (f - x) / (y - x))), y === x ? 0 : (y - x) * (s.k === 'rose' ? 2.2 : 2.5) * Math.PI / 180 * .285 / 1.49]; };

  const petals = tex(true); bmp(`${base}petals.webp`, { premultiplyAlpha: 'premultiply' }).then(b => { up(petals, b, true, true); st.petals = true; }).catch(() => { });
  const pool = tex(), poolM = tex(); let poolP; const poolOf = () => poolP ||= Promise.all([bmp(`${base}${dir}/pool.webp`).then(b => { pool.ar = b.width / b.height; up(pool, b); b.close(); st.pool = true; }), bmp(`${base}s/pool-m.webp`).then(b => { up(poolM, b); b.close(); }).catch(() => { })]).catch(() => { poolP = null; });
  const txts = {}, tc = document.createElement('canvas'), t2 = tc.getContext('2d', { willReadFrequently: true }), EN = { rose: 'First Rose', apri: 'Apricot Sun', pear: 'Blossom Rain', pome: 'Garnet Night' }, NAME = { rose: '첫장미', apri: '살구볕', pear: '배꽃비', pome: '석류밤' };
  const st = { petals: false, u: 0, wave: 0, a: 'rose', b: 'apri', turn: 0, mouse: [0, 0], m2: [0, 0], open: reduced ? 1 : 0, dive: 0, key: 'hero', name: 1, bx: .5, run: true, paused: reduced, zoom: 1, lift: 0 };
  let scale = 1, slow = 0, seen = 0, W = 1, H = 1, D = 1, off = [0, 0], size = [1, 1], T = 0, last = 0, raf = 0, nd = 0, lastAuto = 0; const drops = new Float32Array(32).fill(-99);
  const parts = [...Array(N)].map((_, i) => { const z = i < BASE ? i / BASE : .15 + .85 * ((i - BASE) / (N - BASE)); return { x: Math.random(), y: Math.random() * 1.2 - .1, z, vx: 0, ph: Math.random() * 99, sp: .6 + Math.random() * .8, r: Math.random() * 6.28, k: i % 2, fr: Math.random() * 32 }; });

  // every line of large type is drawn once per size, then lives in the picture as paint on the wall or under water
  const drawText = (key) => { tc.width = Math.round(W * D); tc.height = Math.round(H * D); const port = W < H * .8; t2.filter = 'none'; t2.fillStyle = '#000'; t2.fillRect(0, 0, tc.width, tc.height); t2.fillStyle = t2.strokeStyle = '#fff'; t2.lineJoin = 'round'; t2.textAlign = 'center'; t2.textBaseline = 'middle';
    const put = (c, x, y, f, lw) => { t2.font = `${f * D}px "Grandiflora One"`; t2.lineWidth = f * lw * D; t2.fillText(c, x * D, y * D); t2.strokeText(c, x * D, y * D); };
    const latin = (c, x, y, f, al) => { t2.textAlign = al; t2.font = `italic ${f * D}px Fraunces`; t2.letterSpacing = `${-.03 * f * D}px`; t2.lineWidth = f * .003 * D; t2.fillText(c, x * D, y * D); t2.strokeText(c, x * D, y * D); t2.letterSpacing = '0px'; };
    if (key === 'hero') { const z = Math.max(W / 1.6, H);
      if (port) { const f = Math.min(W * .47, H * .235); put('온', W * .27, H * .185, f, .003); put('결', W * .73, H * .185, f, .003); }
      else { const f = Math.min(H * .485, W * .30), cy = (H - z) * .42 + z * .325, dx = Math.max(z * .22 + f * .5, W * .318); put('온', W / 2 - dx, cy, f, .0022); put('결', W / 2 + dx, cy, f, .0022); } }
    else if (key === 'film') { const f = port ? W * .176 : Math.min(W * .118, H * .20), g = Math.max(20, Math.min(56, W * .034)), y = port ? H * .20 : H * .285; t2.textAlign = 'left'; put('물기가 남은', port ? 18 : W * .205, y, f, .006); t2.textAlign = 'right'; put('살에, 한 번', W - (port ? 18 : W * .105), y + f * (port ? 1.22 : 1.12), f, .006); }
    else { const c = [...NAME[key]], left = key === 'rose' || key === 'pear';
      if (port) { const f = Math.min(W * .29, H * .145); c.forEach((ch, i) => put(ch, W * (.5 + (i - 1) * .295), H * .165, f, .007)); latin(EN[key], W * .5, H * .165 + f * .80, f * .36, 'center'); }
      else { const f = Math.min(W * .118, H * .22), s = f * 1.02, x = left ? W * .035 + f * .5 : W * .965 - f * .5 - s * 2; c.forEach((ch, i) => put(ch, x + s * i, H * .235 + i * f * .34, f, .0065)); latin(EN[key], x - f * .46, H * .235 + f * 1.24, f * .40, 'left'); } }
    const t = txts[key] ||= tex(); gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, tc); t.v = ver; return t; };
  let ver = 0, rz = 0; const textOf = (k) => { const t = txts[k]; return t && t.v === ver ? t : drawText(k); };
  const layout = () => { const port = W < H * .8; const z = st.zoom;
    if (port) { const h = H * .665 * z, w = h * 1.6; size = [w, h]; off = [(W - w) / 2, H * (.345 - st.lift) - h * .15]; }
    else { const s = Math.max(W / 1.6, H) * z, w = s * 1.6; size = [w, s]; off = [Math.min(0, Math.max(W - w, W * st.bx - w / 2)), (H - s) * (.42 + st.lift)]; }
    const ar = pool.ar || 1.6, k = 1.32 - .24 * st.dive - .04 * (st.sink || 0), ph = Math.max(W / ar, H) * k; sizeP = [ph * ar, ph]; offP = [(W - sizeP[0]) / 2, (H - ph) / 2]; };
  let sizeP = [1, 1], offP = [0, 0];
  const resize = () => { const r = canvas.getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height; D = Math.min(devicePixelRatio || 1, 1.5) * scale; canvas.width = Math.round(W * D); canvas.height = Math.round(H * D); gl.viewport(0, 0, canvas.width, canvas.height); ver++; layout(); draw(0); clearTimeout(rz); rz = setTimeout(() => st.warm && [...Object.keys(txts)].forEach(textOf), 300); };
  const waterAt = (x, y) => st.dive > .5 || (y - off[1]) / size[1] > .67;
  const addDrop = (x, y, s = 1) => { const i = (nd++ % 8) * 4; drops[i] = x; drops[i + 1] = y; drops[i + 2] = T; drops[i + 3] = s; };

  const mix3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  function draw(dt) {
    const A = S[st.a], B = S[st.b]; layout(); const sa = A.ready && seq(A, st.turn), wave = B.ready ? st.wave : 0, sb = wave > 0 ? seq(B, st.turn) : null;
    gl.useProgram(main.P); gl.bindVertexArray(vaoM); gl.disable(gl.BLEND); const u = main.u, bind = (i, t, l) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(l, i); };
    bind(0, A.plate, u.pA); bind(1, (wave > 0 ? B : A).plate, u.pB); bind(2, sa ? sa[0] : A.plate, u.a0); bind(3, sa ? sa[1] : A.plate, u.a1); bind(4, sb ? sb[0] : A.plate, u.b0); bind(5, sb ? sb[1] : A.plate, u.b1);
    const front = wave > .5 ? B : A, key = st.key, name = key ? st.name : 0; bind(6, (A.softOk ? A.soft : A.plate), u.sA); bind(7, (wave > 0 && B.softOk ? B.soft : A.soft), u.sB); bind(8, front.mask, u.mk); bind(9, name > 0 ? textOf(key) : A.mask, u.tx); bind(10, pool, u.pool); bind(11, poolM, u.pm);
    gl.uniform2f(u.uRes, W, H); gl.uniform2f(u.uOff, ...off); gl.uniform2f(u.uSize, ...size); gl.uniform2f(u.uOffP, ...offP); gl.uniform2f(u.uSizeP, ...sizeP); gl.uniform2f(u.uMouse, ...st.m2); gl.uniform1f(u.uT, T); gl.uniform1f(u.uWave, wave); gl.uniform1f(u.uDive, st.pool ? st.dive : 0); gl.uniform1f(u.uOpen, st.open); gl.uniform1f(u.uName, name); gl.uniform1f(u.uLit, 0);
    gl.uniform1f(u.uLight, ((T * .055) % 2.6) - .8); gl.uniform1f(u.uSeqA, sa ? sa[2] : -1); gl.uniform1f(u.uSeqB, sb ? sb[2] : -1); gl.uniform1f(u.uShA, sa ? sa[3] : 0); gl.uniform1f(u.uShB, sb ? sb[3] : 0); gl.uniform1f(u.uFloorY, W < H * .8 ? 1 : 0); gl.uniform1f(u.uCalm, reduced ? 0 : 1);
    gl.uniform3f(u.uInk, .40, .07, .16); gl.uniform3f(u.uFloorA, ...FLOOR[st.a]); gl.uniform3f(u.uFloorB, ...FLOOR[st.b]); gl.uniform4fv(u.uDrop, drops); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!st.petals || reduced) return;
    const k = Math.min(W, H * 1.2), gust = (st.m2[0] - st.mouse[0]), fl = Math.sin(Math.PI * wave) ** 1.2; st.fl = ease(st.fl || 0, fl, 3, dt || .016); const F = st.fl;
    for (let i = 0; i < N; i++) { const p = parts[i], near = p.z; p.ph += dt * p.sp; p.vx += (-gust * .9 - p.vx) * Math.min(1, dt * 1.2); p.x += dt * (.012 + .03 * near + Math.sin(p.ph * .7) * .018 + p.vx * near * .25); p.x += dt * F * (.30 + .5 * near) * p.sp; p.y += dt * ((.028 + .075 * near) * p.sp - F * .05 * Math.sin(p.ph)); p.fr += dt * (5 + 5 * p.sp) * (1 + F * 1.6); p.r += dt * .25 * (i % 2 ? 1 : -1);
      if (p.y > 1.18 || p.x > 1.2) { if (p.y > 1.1 && near < .6) addDrop(.1 + Math.random() * .8, .80 + Math.random() * .16, .55); p.y = -.18 - Math.random() * .1; p.x = Math.random() * 1.1 - .15; } if (p.x < -.25) p.x = 1.15;
      const focus = Math.abs(near - .42), sz = k * (.026 + .058 * near + (near > .82 ? .09 * (near - .82) / .18 + .04 : 0)), j = i * 8;
      inst.set([(p.x + st.m2[0] * -.03 * near) * W, p.y * H, sz, p.fr % 32, p.r, Math.min(3.6, focus * 5.2 * (near > .82 ? 1.25 : .8)), (near > .82 ? .82 : .96) * Math.min(1, st.open * 1.4) * (i < BASE ? (i % 3 ? 1 - st.dive : 1) : Math.min(1, F * 1.5) * (1 - st.dive)), p.k], j); }
    gl.useProgram(pet.P); gl.bindVertexArray(vaoP); gl.bindBuffer(gl.ARRAY_BUFFER, ibuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, inst); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, petals); gl.uniform1i(pet.u.s, 0); gl.uniform2f(pet.u.uRes, W, H);
    const wv = Math.max(0, Math.min(1, (wave - .2) / .6)); const tn = n => mix3(mix3(TINT[st.a][n], TINT[st.b][n], wv), TINT.rose[n], st.dive); gl.uniform3f(pet.u.uTint, ...tn(0)); gl.uniform3f(pet.u.uDeep, ...tn(1)); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N);
  }
  const ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)); let turnT = 0, tick = null;
  const loop = (now) => { raf = 0; if (!st.run) return; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (!st.paused) T += dt;
    // weak GPU: drop resolution one step at a time instead of dropping frames
    if (!st.paused && T > 3.5) { slow += dt; if (++seen === 50) { if (slow / 50 > .027 && scale > .62) { scale -= .13; resize(); } slow = seen = 0; } }
    st.m2 = [ease(st.m2[0], st.mouse[0], 3.2, dt), ease(st.m2[1], st.mouse[1], 3.2, dt)]; tick?.(dt, T);
    turnT = ((st.scrollTurn || 0) + st.m2[0] * .55) + (st.paused ? 0 : Math.sin(T * .32 - .9) * .34); st.turn = ease(st.turn, Math.max(-1, Math.min(1, turnT)), 4, dt);
    if (!st.paused && T - lastAuto > 2.6) { lastAuto = T; addDrop(.12 + Math.random() * .76, st.dive > .5 ? .2 + Math.random() * .6 : .80 + Math.random() * .16, .7); }
    draw(st.paused ? 0 : dt); if (!st.paused || st.kick > 0) { st.kick = Math.max(0, (st.kick || 0) - dt); go(); } else raf = 0; };
  const go = () => { if (!raf && st.run) raf = requestAnimationFrame(loop); };
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); st.run = false; onLost?.(); });
  new ResizeObserver(resize).observe(canvas);
  load('rose'); for (let i = 0; !S.rose.ready && i < 400; i++) { await new Promise(r => setTimeout(r, 25)); if (!S.rose.loading) throw new Error('hero image missing'); }
  await document.fonts.load('italic 60px Fraunces', Object.values(EN).join('')).catch(() => { });
  await document.fonts.load('200px "Grandiflora One"', '온결첫장미살구볕배꽃비석류밤물기가남은에, 한번').catch(() => { }); resize();
  return { st, load, plateOf, drop, S, go, resize, addDrop, waterAt, poolOf, async warm() { for (const k of ['rose', 'apri', 'pear', 'pome', 'film']) { await new Promise(r => setTimeout(r, 120)); textOf(k); } }, onTick: f => { tick = f; }, setRun(v) { if (v !== st.run) { st.run = v; last = performance.now(); if (v) go(); } }, wake() { st.kick = 1.2; last ||= performance.now(); go(); }, hy: .66 };
}
