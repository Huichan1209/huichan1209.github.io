// 비단 줄자. 한 달 회의 시간을 잡아당기면 그만큼 천이 풀려 나오고 금액이 따라옵니다. 홈과 요금 페이지가 함께 씁니다.
import { Scene, calm } from './scene.js';
import { base, dye, FAT } from './looks.js';
import { price, won } from './price.js';
export function tape(root) {
  const $ = q => root.querySelector(q), r = $('input'), MAX = 80, H0 = 60; let h = H0; try { h = +(sessionStorage.getItem('badajeok-hours') || H0); } catch {} r.value = h; let hot = 0, B, tall, at = null;
  const pos = h => { const w = $('.pull').clientWidth || innerWidth; return .03 + 22 / w + (.94 - 44 / w) * (h - 1) / (MAX - 1); }; // 손잡이 가운데가 놓이는 자리(칸 너비에 대한 비율)
  const s = new Scene($('.silk'), { warm: 170, pace: 5, grid: t => t ? [168, 57] : [336, 57],
    async prepare(k, f, t) { tall = t; const F = t ? 1.4 : 3.3, asp = () => { const q = $('.pull').getBoundingClientRect(); return Math.min(q.width / q.height, F); }; s.mark = () => { const as = asp(); if (Math.abs(as - (s.as || 0)) < .02) return; s.as = as; const W = (pos(MAX) - pos(1)) / (MAX - 1) * 2 * .172 * 3.2856 * as, len = k.cloth[0], c = document.createElement('canvas'); c.width = t ? 1536 : 3400; const px = c.width / len; c.height = Math.round(px * k.cloth[1]); const x = c.getContext('2d'); x.fillStyle = '#1027b4'; const H = c.height, u = W * px, x0 = c.width - MAX * u - px * .004; // 천의 오른쪽 끝이 80시간
      for (let i = 0; i <= MAX; i += t ? 5 : 1) { const big = i % (t ? 20 : 10) === 0, mid = i % 5 === 0; x.fillRect(x0 + i * u - (big ? 3 : 1.5), 0, big ? 6 : 3, H * (big ? .34 : mid ? .22 : .12)); }
      x.font = `${H * (t ? .26 : .21)}px ${FAT}`; x.textAlign = 'right'; x.textBaseline = 'alphabetic'; for (let i = t ? 20 : 10; i <= MAX; i += t ? 20 : 10) x.fillText(i, x0 + i * u - H * .04, H * .78); k.setImage('tape', c); }; s.mark(); addEventListener('resize', () => { root.style.setProperty('--h', pos(h)); s.live && s.mark(); }); // 눈금은 칸의 폭에 맞춘다
      B = { ...base(f), ...dye('lemon'), frame: t ? 1.4 : 3.3, fov: .172, eye: [0, -.9, 3.16], exp: 1.45, shadow: .26, from: [-.6, .9, 5], squeeze: [1, .985], b0: [0, 0, ...k.cloth], pa: [1, 0], wave: [1.7, .8], sm: .006, homes: Array(3).fill(.02) }; },
    look() { hot *= .97; const L = s.s.cloth[0], as = s.c.width / s.c.height || B.frame, half = B.fov * 3.2856 * Math.min(as, B.frame), end = -half + pos(h) * 2 * half; at = at === null || !s.run ? end : at + (end - at) * .075; const full = -half + pos(MAX) * 2 * half; return { ...B, pull: Array(3).fill([at - L / 2, 0]), b0: [full - at, 0, ...s.s.cloth], // 눈금은 화면에 맞춰 두고 천만 그만큼 풀려 나온다
      wave: [1.7 + hot * .9, .8], n0: 'tape', n1: 'x' }; } });
  const paint = () => { h = +r.value; const p = price(h); $('.h').textContent = h + '시간'; $('.won strong').textContent = won(p.won); $('.won span').textContent = p.over ? `한 달, ${p.plan.name} 요금에 ${p.over}시간을 더했습니다` : `한 달, ${p.plan.name} 요금입니다`; root.style.setProperty('--h', pos(h)); r.setAttribute('aria-valuetext', `${h}시간, ${won(p.won)}`); try { sessionStorage.setItem('badajeok-hours', h); } catch {} root.dispatchEvent(new CustomEvent('hours', { detail: h })); hot = 1; if (s.live && !s.run) s.once(60); };
  r.addEventListener('input', paint); paint(); if (h !== H0) $('.silk picture').style.opacity = 0; // 정지 그림은 60시간일 때의 모습
   const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); s.start(); } }, { rootMargin: '90% 0px' }); io.observe(root); return { scene: s, get h() { return h; } };
}
