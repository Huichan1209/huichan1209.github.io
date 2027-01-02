// 상품 첫 화면. 정지 사진이 먼저 보이고, 준비되면 같은 자리에서 물결, 비, 비눗방울, 빛이 살아납니다.
import { start, NOISE, bitmap, chosen } from './gl.js';
const FS = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform vec2 uRes,uMouse,uOff,uSize; uniform float uT,uCalm,uLight; uniform sampler2D img,mk,tx; uniform vec3 uInk; uniform vec4 uWater,uFx,uSun; uniform vec4 uDrop[8]; uniform vec4 uBub[7];
${NOISE}
void main(){
  vec2 px=v*uRes, u=(px-uOff)/uSize; float asp=uSize.x/uSize.y; vec3 rim=vec3(0.); vec2 tb=vec2(0.);
  // 비눗방울: 뒤의 사진과 글자가 방울 안에서 휘어 보인다
  if(uFx.z>.0) for(int i=0;i<7;i++){ vec4 b=uBub[i]; vec2 d=px-b.xy; float r=length(d)/b.z; if(r>1.06) continue; vec2 n=d/max(length(d),1.); float e=smoothstep(1.,.985,r), k=pow(min(r,1.),6.); vec2 s=n*k*b.z*.38*e*b.w; u-=s/uSize; tb-=s*.3; float fr=pow(min(r,1.),7.)*e, h=r*3.1+atan(d.y,d.x)*.35+uT*.12+b.x*.004; vec3 ir=.55+.45*cos(6.283*(h+vec3(.0,.33,.62))); vec2 l=(d/b.z-vec2(-.42,-.50)); float sp=exp(-dot(l*vec2(1.,1.9),l*vec2(1.,1.9))*70.); vec2 l2=(d/b.z-vec2(.52,.55)); rim+=(mix(vec3(1.),ir,.55)*fr*.62+sp*.85*e+exp(-dot(l2,l2)*60.)*.22*e)*b.w; }
  float f=textureLod(mk,clamp(u,0.,1.),0.).r, fs=textureLod(mk,clamp(u,0.,1.),4.).r;
  u+=uMouse*mix(.0030,.0085,smoothstep(.05,.95,fs))*vec2(1.,.6); f=textureLod(mk,clamp(u,0.,1.),0.).r;
  // 물
  float w=uWater.z>0.?smoothstep(uWater.x,uWater.y,u.y)*(1.-f*.92)*uCalm:0.; vec2 g=vec2(0.); float cr=0.;
  if(w>.001){ vec2 pr=vec2((u.x-.5)*asp,(u.y-uWater.x)*uWater.w); g+=vec2(sin(pr.y*26.+uT*.9+sin(pr.x*9.+uT*.4)*1.3),sin(pr.x*15.-uT*.7+sin(pr.y*17.-uT*.5)*1.4))*.0011;
    for(int i=0;i<8;i++){ vec4 d=uDrop[i]; float age=uT-d.z; if(age<0.||age>4.) continue; vec2 du=(d.xy*uRes-uOff)/uSize, q=pr-vec2((du.x-.5)*asp,(du.y-uWater.x)*uWater.w); float r=length(q)+1e-4, fr=age*.26, e=smoothstep(fr,fr-.05,r)*exp(-(fr-r)*8.)*exp(-age*.85)*d.w, s=sin((r-fr)*80.)*e; g+=q/r*s*.0085; cr+=s; }
    if(uFx.x>.0) for(int k=0;k<3;k++){ float fk=float(k); vec2 c=pr*mix(5.,9.,fk*.5)+fk*7.3, id=floor(c); float ph=h21(id+fk*3.1), t=fract(uT*.55+ph); vec2 jt=h22(id+floor(uT*.55+ph))*.6+.2; vec2 q=fract(c)-jt; float r=length(q)+1e-4, e=smoothstep(.06,.0,abs(r-t*.42))*(1.-t)*(1.-t); float s=sin((r-t*.42)*60.)*e; g+=q/r*s*.0035; cr+=s*.35; }
    u+=g*w*uWater.z; }
  if(uFx.w>.0){ float hz=exp(-pow(length((u-uSun.xy)*vec2(asp,1.))/uSun.z,4.))*(1.-f)*uCalm; u+=vec2(sin(u.y*70.-uT*2.2)+sin(u.y*31.+uT*1.3),0.)*.00042*hz*uFx.w; }
  vec3 c=texture(img,clamp(u,vec2(.001),vec2(.999))).rgb; float L=dot(c,vec3(.3,.55,.15));
  // 벽과 천에 칠해진 글자. 앞에 놓인 것은 글자를 가린다
  vec2 tu=(px+tb-uMouse*vec2(5.,3.)+g*w*uSize*1.3)/uRes; float a=texture(tx,tu).r*(1.-f);
  c=mix(mix(c*mix(vec3(1.),uInk,a*.96),c,0.),mix(c,uInk*(.80+.30*L),a*.95),uLight);
  c+=vec3(1.,.95,.9)*clamp(cr*.16,-.08,.16)*w;
  if(uFx.w>.0){ float d=length((u-uSun.xy)*vec2(asp,1.))/uSun.z; c+=vec3(1.,.72,.42)*exp(-d*d*1.1)*(.030+.030*sin(uT*.6))*uFx.w*(1.-f*.7)*uCalm; }
  // 천천히 지나가는 빛
  if(uFx.y>.0){ float s=dot(v-vec2(mod(uT*.085,2.8)-.8,.35),vec2(.82,.57)); c+=c*vec3(1.,.95,.9)*exp(-s*s*22.)*smoothstep(.45,.95,L)*.17*uFx.y*uCalm; vec2 pm=(v-uMouse*.5-.5)*vec2(uRes.x/uRes.y,1.); c*=1.+exp(-dot(pm,pm)*4.)*.06*uFx.y; }
  // 비
  if(uFx.x>.0){ float s=0.; for(int k=0;k<3;k++){ float z=1.+float(k)*.9; vec2 q=px/uRes.y*vec2(34.*z,1.15*z); q.x+=q.y*1.6; float id=floor(q.x), sp=2.1+h21(vec2(id,float(k)))*1.4; float y=fract(q.y-uT*sp*.62+h21(vec2(id,9.+float(k)))*7.); float keep=step(.70,h21(vec2(id,floor(q.y-uT*sp*.62+h21(vec2(id,9.+float(k)))*7.)))); s+=keep*smoothstep(.0,.30,y)*smoothstep(.36,.30,y)*smoothstep(.5,.40,abs(fract(q.x)-.5)*(2.4+z*.4))*(.42/z); } c+=vec3(.95,1.,.96)*s*.22*uFx.x*uCalm; }
  c=1.-(1.-min(c,1.))*(1.-clamp(rim,0.,1.)*.62);
  c+=(h21(px+fract(uT)*91.)-.5)*.018; o=vec4(c,1.);
}`;
const FX = { // 물(시작, 끝, 세기, 원근) / 비, 빛, 방울, 아지랑이 / 해
  rose: { fx: [0, 1, 0, 0] }, apri: { fx: [0, .5, 0, 1], sun: [.466, .40, .40], sunm: [.5, .40, .30] }, pear: { w: [.62, .78, 1, 3], fx: [1, 0, 0, 0] }, pome: { w: [.66, .76, 1.5, 3], fx: [0, .5, 0, 0] },
  lotion: { w: [.30, .60, .45, 1.6], fx: [0, .9, 0, 0] }, wash: { w: [.80, .92, .8, 3], fx: [0, .3, 1, 0] }, soap: { w: [.64, .80, 1, 3], fx: [0, .4, 0, 0] }, cream: { fx: [0, 1.2, 0, 0] },
};
export async function live(root, key, light) {
  const cv = root.querySelector('canvas'), im = root.querySelector('.still img'), fg = root.querySelector('.fg img'), L = [...root.querySelectorAll('.nm [data-l]')], port = matchMedia('(max-width:699px)').matches || innerWidth < innerHeight * .8, F = FX[key];
  const [ib, mb] = await Promise.all([bitmap(chosen(im)), bitmap(root.querySelector('.fg').dataset[port ? 'm' : 'd'])]); await document.fonts.load("italic 100 200px Fraunces", L.map(e => e.textContent).join('')); await document.fonts.ready;
  await new Promise(r => setTimeout(r, Math.max(0, (document.documentElement.classList.contains('came') ? 3400 : 2500) - performance.now())));
  const drops = new Float32Array(32).fill(-99); let nd = 0, auto = 0; const tc = document.createElement('canvas'), cx = tc.getContext('2d', { willReadFrequently: true }); let img, mk, tx;
  const B = [...Array(7)].map((_, i) => ({ x: [.62, .30, .82, .48, .93, .12, .70][i], y: Math.random(), r: [.085, .05, .055, .032, .04, .028, .022][i], s: .5 + Math.random() * .5, p: Math.random() * 9 })), bub = new Float32Array(28);
  const pos = getComputedStyle(im).objectPosition.split(' ').map(q => parseFloat(q) / 100);
  const text = S => { const r = { left: 0, top: 0 }, d = Math.min(S.D, 1.5); tc.width = Math.round(S.W * d); tc.height = Math.round(S.H * d); cx.fillStyle = '#000'; cx.fillRect(0, 0, tc.width, tc.height); cx.fillStyle = '#fff'; cx.textBaseline = 'alphabetic';
    for (const e of L) { const c = getComputedStyle(e), fs = parseFloat(c.fontSize), b = { left: e.offsetLeft, top: e.offsetTop, height: e.offsetHeight }; cx.font = `${c.fontStyle} ${c.fontWeight} ${fs * d}px ${c.fontFamily}`; cx.letterSpacing = `${(parseFloat(c.letterSpacing) || 0) * d}px`; const m = cx.measureText(e.textContent); const sw = parseFloat(c.webkitTextStrokeWidth) || 0; const x = (b.left - r.left) * d, y = (b.top - r.top) * d + (b.height * d - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent; cx.fillText(e.textContent, x, y); if (sw) { cx.strokeStyle = '#fff'; cx.lineWidth = sw * d; cx.lineJoin = 'round'; cx.strokeText(e.textContent, x, y); } } tx.put(tc); };
  const S = await start(cv, FS, { onSize: S => tx && text(S), onDraw: (S, dt) => { const { gl, u } = S, c = S.cover(img.ar, pos[0], pos[1]); gl.uniform2f(u('uOff'), c[0], c[1]); gl.uniform2f(u('uSize'), c[2], c[3]);
    if (F.w && !S.calm && S.T - auto > 1.9) { auto = S.T; drop(.08 + Math.random() * .84, .74 + Math.random() * .22, .7); } gl.uniform4fv(u('uDrop'), drops);
    if (F.fx[2]) { const k = Math.min(S.W, S.H * 1.1); B.forEach((b, i) => { if (!S.calm) { b.y -= dt * .030 * b.s; if (b.y < -.2) { b.y = 1.15; b.x = .1 + Math.random() * .85; } } const r = b.r * k * (port ? 1.1 : 1); bub.set([(b.x + Math.sin(S.T * .35 * b.s + b.p) * .022 + S.m[0] * .012 * b.r * 14) * S.W, b.y * S.H, r, Math.min(1, S.T * .8)], i * 4); }); gl.uniform4fv(u('uBub'), bub); } } });
  const { gl, u } = S; const drop = (x, y, s = 1) => { const i = (nd++ % 8) * 4; drops.set([x, y, S.T, s], i); };
  img = S.tex('img').put(ib); mk = S.tex('mk', true).put(mb); tx = S.tex('tx'); text(S); gl.uniform1f(u('uCalm'), 1); gl.uniform1f(u('uLight'), light ? 1 : 0); const ink = getComputedStyle(root).color.match(/[\d.]+/g).map(n => n / 255); gl.uniform3f(u('uInk'), ...ink.slice(0, 3)); gl.uniform4f(u('uWater'), ...(F.w || [0, 1, 0, 1])); gl.uniform4f(u('uFx'), ...F.fx); const sn = (port && F.sunm) || F.sun || [0, 0, 1]; gl.uniform4f(u('uSun'), ...sn, 0); S.ready = true; S.wake(1); cv.classList.add('live');
  let lt = 0, lx = 0; root.addEventListener('pointermove', e => { const r = root.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; S.mouse = [x * 2 - 1, y * 2 - 1]; const n = performance.now(); if (F.w && y > .6 && n - lt > 140 && Math.abs(e.clientX - lx) > 20) { drop(x, y, .8); lt = n; lx = e.clientX; } if (S.calm) S.wake(); });
  root.addEventListener('pointerdown', e => { const r = root.getBoundingClientRect(); F.w && drop((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, 1.5); }); root.addEventListener('pointerleave', () => { S.mouse = [0, 0]; });
}
