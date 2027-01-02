// 만져 보는 질감. 손가락이 지나간 자리로 사진이 밀리고, 제형마다 다른 빠르기로 돌아옵니다.
import { start, NOISE, bitmap, chosen } from './gl.js';
const FS = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform vec2 uRes,uOff,uSize; uniform float uT,uSpec; uniform sampler2D img,d;
${NOISE}
void main(){ vec2 px=v*uRes, k=texture(d,v).rg; vec2 e=vec2(1.5/96.,1.5/60.); vec2 kx=texture(d,v+vec2(e.x,0.)).rg-texture(d,v-vec2(e.x,0.)).rg, ky=texture(d,v+vec2(0.,e.y)).rg-texture(d,v-vec2(0.,e.y)).rg;
  float hx=length(texture(d,v+vec2(e.x,0.)).rg)-length(texture(d,v-vec2(e.x,0.)).rg), hy=length(texture(d,v+vec2(0.,e.y)).rg)-length(texture(d,v-vec2(0.,e.y)).rg); float L=length(k);
  vec2 dir=k/(L+1e-4), nrm=vec2(-dir.y,dir.x); float gro=sin(dot(px,nrm)/uRes.y*150.+vn(px/uRes.y*vec2(6.))*5.)*smoothstep(.004,.05,L);    // 손끝이 남긴 결
  vec2 u=(px-k*uRes.y-uOff)/uSize+nrm*gro*.0006; vec3 c=texture(img,clamp(u,.001,.999)).rgb; float lit=(-hx*.75-hy)*3.6*uSpec; lit=lit/(1.+abs(lit)*3.2)+gro*.011*uSpec; c*=1.+lit*vec3(.62,.70,.72); c+=vec3(1.,.97,.95)*max(lit,0.)*max(lit,0.)*.55; c+=(h21(px+fract(uT)*91.)-.5)*.016; o=vec4(c,1.); }`;
const N = 96, M = 60, K = { lotion: [.55, 1, .9], wash: [2.4, .75, .7], soap: [1.6, .55, .8], cream: [.22, 1.15, 1] };  // 돌아오는 빠르기, 밀리는 세기, 빛
export async function touch(sec, key) {
  const cv = sec.querySelector('canvas'), im = sec.querySelector('.tp img'), [back, push, spec] = K[key], F = new Float32Array(N * M * 2), G = new Float32Array(N * M * 2); let img, d, px = null, idle = 0, used = false, ghost = 0;
  const stroke = (x, y, dx, dy, A) => { const R = .105, r2 = R * R; for (let j = 0; j < M; j++) { const yy = (j + .5) / M - y; if (Math.abs(yy) > R * 1.8) continue; for (let i = 0; i < N; i++) { const xx = ((i + .5) / N - x) * A, q = (xx * xx + yy * yy) / r2; if (q > 3.2) continue; const w = Math.exp(-q * 1.5) * push, n = (j * N + i) * 2; F[n] = Math.max(-.22, Math.min(.22, F[n] + dx * w)); F[n + 1] = Math.max(-.22, Math.min(.22, F[n + 1] + dy * w)); } } };
  const S = await start(cv, FS, { onDraw: (S, dt) => { const { gl, u } = S, c = S.cover(img.ar, .5, .5, 1.04); gl.uniform2f(u('uOff'), c[0], c[1]); gl.uniform2f(u('uSize'), c[2], c[3]); const A = S.W / S.H; idle += dt;
    if (!S.calm && !used && idle > .8 && idle < 4.4) { const t = (idle - .8) / 3.6, X = .24 + .52 * t, Y = .60 + .13 * Math.sin(t * 6.283); if (ghost) stroke(X, Y, (X - ghost[0]) * A * .85, (Y - ghost[1]) * .85, A); ghost = [X, Y]; }
    const f = Math.exp(-back * dt), s = Math.min(.24, dt * 5); G.set(F); for (let j = 1; j < M - 1; j++) for (let i = 1; i < N - 1; i++) { const n = (j * N + i) * 2; for (let q = 0; q < 2; q++) { const m = n + q; F[m] = (G[m] + ((G[m - 2] + G[m + 2] + G[m - N * 2] + G[m + N * 2]) * .25 - G[m]) * s) * f; } } d.data(N, M, F); } });
  img = S.tex('img').put(await bitmap(chosen(im))); d = S.tex('d'); d.data(N, M, F); S.gl.uniform1f(S.u('uSpec'), spec); S.ready = true; S.wake(1); cv.classList.add('live');
  new IntersectionObserver(e => { if (e[0].isIntersecting && !used) { idle = 0; ghost = 0; } }, { threshold: .6 }).observe(cv);
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  sec.addEventListener('pointermove', e => { const p = at(e), A = S.W / S.H; if (px) { stroke(p[0], p[1], (p[0] - px[0]) * A * .9, (p[1] - px[1]) * .9, A); used = true; sec.classList.add('used'); } px = p; if (S.calm) S.wake(1.5); }); sec.addEventListener('pointerdown', e => { px = at(e); }); ['pointerleave', 'pointercancel'].forEach(n => sec.addEventListener(n, () => { px = null; }));
}
