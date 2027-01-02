// 달 위를 달리는 이삿짐 트럭. 스크롤하면 달이 떠서 구르고, 날짜를 고르면 그날의 달로 바뀐다.
import { S, $, clamp, seg, ease, mix, loop } from './shell.js';
const VS = `#version 300 es
in vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }`;
const FS = `#version 300 es
precision highp float; out vec4 o; uniform vec2 R,C; uniform float D,A,G,T,K,X; uniform vec3 L; uniform sampler2D t,n;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
void main(){ vec2 f=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y); vec2 q=(f-C)/D; q.y=-q.y; float r=length(q), e=1.5/D; vec3 c=vec3(0.); float a=0.;
 // 별은 구름 위쪽에만
 float sky=smoothstep(.62,.05,f.y/R.y); for(int i=0;i<2;i++){ float s=K*(i==0?74.:128.); vec2 g=f/s+float(i)*17.3, b=floor(g), w=fract(g)-.5; float z=h(b); vec2 j=(vec2(h(b+3.1),h(b+7.7))-.5)*.8; float d=length(w-j)*s/K; float tw=.72+.28*sin(T*(1.+z*2.)+z*40.); float m=smoothstep(1.7*z+.35,0.,d)*step(.50,z)*tw; c+=mix(vec3(.80,.86,1.),vec3(1.,.90,.72),h(b+1.7))*m*sky*X; a=max(a,m*sky*X); }
 float gl=max(0.,r-1.); vec3 gc=mix(vec3(.62,.68,1.),vec3(1.,.70,.30),G); float gg=(exp(-gl*3.2)*.40+exp(-gl*17.)*.42)*(.35+.65*clamp(dot(normalize(q+1e-4),normalize(L.xy+vec2(1e-4)))*.6+.55+L.z*.5,0.,1.)); vec3 oc=c+gc*gg; float oa=max(a,gg);
 if(r<1.+e){ float ca=cos(A),sa=sin(A); vec2 u=mat2(ca,sa,-sa,ca)*q; vec2 uv=u*.4985+.5; uv.y=1.-uv.y; float al=texture(t,uv).r; vec2 s0=vec2(texture(n,vec2(uv.x*.5,uv.y)).r,texture(n,vec2(uv.x*.5+.5,uv.y)).r)*2.-1.; s0=mat2(ca,-sa,sa,ca)*s0; float z=sqrt(max(0.,1.-r*r)); vec3 N=normalize(vec3(q-s0*.62*smoothstep(.04,.45,z),z+.0001));
  float d=dot(N,L), sm=dot(vec3(q,z),L); float l=smoothstep(-.02,.13,sm)*pow(max(d,0.),.62)*1.04; l=min(l,1.02); float v=l*(.20+.96*al); 
  vec3 gold=mix(mix(vec3(.30,.13,.16),vec3(.93,.56,.17),smoothstep(0.,.52,v)),vec3(1.,.93,.66),smoothstep(.44,1.05,v)); vec3 sil=mix(mix(vec3(.17,.17,.36),vec3(.62,.63,.80),smoothstep(0.,.56,v)),vec3(1.,.98,.94),smoothstep(.5,1.05,v)); vec3 lit=mix(sil,gold,G);
  vec3 dk=mix(vec3(.085,.10,.27),vec3(.13,.10,.27),G)*(.62+.8*al); vec3 m=mix(dk,lit,smoothstep(0.,.22,l)); m+=gc*pow(1.-z,3.)*.20*clamp(sm+.35,0.,1.); float k=smoothstep(1.+e,1.-e,r); oc=mix(oc,m,k); oa=mix(oa,1.,k); }
 o=vec4(oc,clamp(oa,0.,1.)); }`;
export function night(sec) {
  const nt = $('.nt', sec), cv = $('canvas', nt), slot = $('.slot', sec), first = $('.mA', sec), tk = $('.mt', nt), wh = [...tk.querySelectorAll('.w')], sh = $('.ms', nt), front = $('.fr', nt), h = $('h2', first);
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); let U = null, W = 0, H = 0, dpr = 1, ready = 0;
  if (gl) { const P = gl.createProgram(); let ok = true; for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { ok = false; console.warn(gl.getShaderInfoLog(x)); } gl.attachShader(P, x); } gl.bindAttribLocation(P, 0, 'p'); gl.linkProgram(P);
    if (ok && gl.getProgramParameter(P, gl.LINK_STATUS)) { gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); U = Object.fromEntries(['R', 'C', 'D', 'A', 'G', 'T', 'K', 'X', 'L', 't', 'n'].map(k => [k, gl.getUniformLocation(P, k)])); gl.uniform1i(U.t, 0); gl.uniform1i(U.n, 1); } }
  // WebGL2 가 없으면 같은 달을 사진 한 장으로 놓는다
  const fm = $('.fm', nt), flat = () => { nt.classList.add('flat'); if (!fm.src) fm.src = 'media/moon-m.webp'; }; if (!U) flat();
  const tex = async (u, src) => { const b = await createImageBitmap(await (await fetch(src)).blob()), t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, v); b.close(); ready++; };
  new IntersectionObserver((e, o) => { if (!e.some(x => x.isIntersecting)) return; o.disconnect(); nt.querySelectorAll('[data-src]').forEach(i => { i.src = i.dataset.src; }); if (U) Promise.all([tex(0, `media/moon${S.portrait ? '-m' : ''}.webp`), tex(1, 'media/moon-n.webp')]).then(() => { cv.classList.add('on'); go(); }, flat); }, { rootMargin: '220%' }).observe(sec);
  const want = { a: 0, g: 1, f: 0 }, cur = { a: null, g: 1, f: 0 }; let spin = 0, lx = null, T = 0, away = 0, roll = 0;
  const set = (day, free) => { want.a = (day - .4) / 29.53 * Math.PI * 2; want.g = free ? 1 : 0; want.f = (day - 15.5) / 14.5 * (S.portrait ? 40 : 46); go(); };
  function frame(dt) {
    T += dt; const calm = S.calm, s = sec.getBoundingClientRect(), vh = innerHeight, r0 = nt.getBoundingClientRect(), w = r0.width, H1 = r0.height; if (!w) return;
    if (!calm) nt.classList.toggle('on', s.top <= 1);
    const d1 = Math.min(devicePixelRatio || 1, S.portrait ? 1.6 : 1.4) * (H1 > 1300 ? .7 : 1); if (w !== W || H1 !== H || d1 !== dpr) { W = w; H = H1; dpr = d1; cv.width = Math.round(w * dpr); cv.height = Math.round(H1 * dpr); }
    const e = calm || cur.a === null ? 1 : 1 - Math.exp(-3.4 * dt); if (cur.a === null) cur.a = want.a; let da = want.a - cur.a; cur.a += da * e; cur.g += (want.g - cur.g) * e; cur.f += (want.f - cur.f) * e;
    // 먼저 커다란 달이 떠오르고, 달력이 올라오면 그 옆 자리로 물러난다
    const P = S.portrait, b = slot.getBoundingClientRect(), rise = calm ? 1 : clamp(-s.top / (vh * .95)), go2 = calm ? 1 : ease(clamp((vh * (P ? 1.22 : 1.62) - (b.top + b.height / 2)) / (vh * (P ? .74 : .80))));
    const DA = P ? w * 1.12 : Math.max(w * .70, vh * 1.05), topA = mix(1.06, P ? .60 : .60, 1 - (1 - rise) ** 3) * vh, x0 = w * .5, y0 = topA + DA, x1 = b.left - r0.left + b.width / 2, y1 = b.top - r0.top + b.height / 2;
    const x = mix(x0, x1, go2), y = mix(y0, y1, go2), R = mix(DA, b.width / 2, go2);
    const far = calm ? 0 : -s.top / vh; if (lx === null) lx = far; const move = far - lx; lx = far; spin += move * .16 * (1 - go2 * .8);
    const fa = mix(P ? 34 : 29, P ? -1 : -14, ease(clamp((rise - .12) / .88))) - clamp((far - .95) / .9) * 5, f = mix(fa, cur.f, go2), rad = f * Math.PI / 180; const tw = mix(P ? w * .80 : Math.min(w * .47, vh * .80), b.width * (P ? .40 : .36), go2);
    if (nt.classList.contains('flat')) { fm.style.width = R * 2 + 'px'; fm.style.transform = `translate3d(${x - R}px,${y - R}px,0)`; }
    if (U && ready > 1) { const z = Math.max(-1, Math.min(1, -Math.cos(cur.a))), sx = Math.sin(cur.a), la = [mix(.66, sx * .97, go2), mix(.62, .16, go2), mix(.26, z, go2)], m = Math.hypot(...la) || 1; gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.R, cv.width, cv.height); gl.uniform2f(U.C, x * dpr, y * dpr); gl.uniform1f(U.D, R * dpr); gl.uniform1f(U.A, spin - cur.f * .012 * go2); gl.uniform1f(U.G, mix(1, cur.g, go2)); gl.uniform1f(U.T, calm ? 0 : T); gl.uniform1f(U.K, dpr); gl.uniform1f(U.X, 1); gl.uniform3f(U.L, la[0] / m, la[1] / m, la[2] / m); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    const arcLen = (spin * R) + rad * R; const dl = arcLen - away; away = arcLen; if (Math.abs(dl) < vh) roll += dl / (tw * .0696); const jolt = calm ? 0 : Math.min(1, Math.abs(dl) * .3) * Math.sin(T * 31) * tw * .0016;
    tk.style.width = sh.style.width = tw + 'px'; const at = `translate3d(${x + Math.sin(rad) * R}px,${y - Math.cos(rad) * R}px,0) rotate(${f}deg)`; tk.style.transform = `${at} translate(-50%,-100%) translateY(${tw * tw * .105 / (2 * R) + tw * .027 + jolt}px) rotate(${-.0278 * tw / R}rad)`; sh.style.transform = `${at} translate(-52%,-38%)`; wh.forEach(q => { q.style.rotate = roll + 'rad'; });
    front.style.transform = `translate3d(${calm ? 0 : Math.sin(T * .08) * 26}px,${mix(18, 0, rise) + go2 * 6}%,0)`; const o = calm ? 1 : Math.min(seg(rise, .70, .94), 1 - seg(go2, .02, .34)); h.style.opacity = o; h.style.transform = calm ? '' : `translate3d(0,${(1 - seg(rise, .70, .94)) * 40}px,0)`;
  }
  const go = loop(sec, frame); addEventListener('calm', () => { sec.classList.toggle('over', !S.calm); cur.a = null; frame(.016); }); addEventListener('resize', () => frame(.016)); sec.classList.toggle('over', !S.calm); if (S.calm) frame(.016);
  return { set };
}
