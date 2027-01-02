import { S, $, $$, clamp, seg, ease, mix, loop, through } from './shell.js';
const run = $('#run'), rm = $$('.rm', run), act = $$('.act', run), clock = $('#clock'), flash = $('.flash', run), snap = $('.snap', run), P = S.portrait; let p = through(run), was = p, fl = 0;
const get = () => rm.forEach(r => { $$('[data-srcset]', r).forEach(e => { e.srcset = e.dataset.srcset; }); $$('[data-src]', r).forEach(e => { e.src = e.dataset.src; }); }); document.readyState === 'complete' ? get() : addEventListener('load', get);
const AT = [0, .20, .40, .60, .80, 1], T = [480, 630, 780, 930, 1080, 1080];
loop(run, dt => {
  if (S.calm) return; const to = through(run); p += (to - p) * (1 - Math.exp(-9 * dt)); const x = p * 5, i = Math.min(4, Math.floor(x)), f = x - i;
  // 새 장면은 볕이 들듯 왼쪽부터 밀려오고, 시계는 분 단위로 돈다
  rm.forEach((r, n) => { const k = n === 0 ? 1 : ease(seg(x, n - .42, n + .02)); r.style.opacity = k > 0 ? 1 : 0; r.classList.toggle('mk', k > 0 && k < 1); r.style.setProperty('--w', k); }); const m = Math.round(mix(T[i], T[i + 1], ease(seg(f, .45, 1)))); clock.textContent = String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  run.style.setProperty('--e', ease(seg(x, 2.70, 3.02)));
  act.forEach((a, n) => { const o = Math.min(n ? seg(x, n - .04, n + .14) : 1, n < 4 ? 1 - seg(x, n + .56, n + .70) : 1); a.style.opacity = o; a.style.visibility = o > .01 ? 'visible' : 'hidden'; a.style.transform = `translate3d(0,${(1 - o) * (x < n + .3 ? 34 : -34)}px,0)`; });
  // 찰칵. 아침에 찍은 사진이 하루 종일 구석에 붙어 있다가 저녁 방 위에 겹쳐진다
  if (was < .055 && p >= .055) fl = 1; was = p; fl *= Math.exp(-5 * dt); flash.style.opacity = fl * .92;
  const W = innerWidth, H = innerHeight, sw = snap.offsetWidth, sh = snap.offsetHeight, a = ease(seg(x, .30, .62)), b = ease(seg(x, 4.18, 4.62)), s0 = P ? .42 : .27, cx = (W - sw) / 2, cy = (H - sh) / 2, tx = W - sw * s0 - (P ? 18 : W * .031), ty = P ? H * .27 : H - sh * s0 - H * .06;
  let sc = mix(1, s0, a), X = mix(cx, tx, a), Y = mix(cy, ty, a), rot = mix(0, 4, a), o = seg(x, .272, .285); const S1 = P ? .80 : .62, X1 = W - sw * S1 - W * (P ? .10 : .05), Y1 = P ? H * .24 : H * .30; sc = mix(sc, S1, b); X = mix(X, X1, b); Y = mix(Y, Y1, b); rot = mix(rot, -2.5, b);
  snap.style.opacity = o; snap.style.transform = `translate3d(${X}px,${Y}px,0) rotate(${rot}deg) scale(${sc})`;
});
// 첫 화면이 다 뜨면 아래 사진을 미리 받아 둔다
{ const f = () => (window.requestIdleCallback || setTimeout)(() => document.querySelectorAll('img[loading=lazy]').forEach(i => { i.loading = 'eager'; }), { timeout: 600 }); document.readyState === 'complete' ? f() : addEventListener('load', f, { once: true }); }
