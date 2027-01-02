import { S, $, $$, clamp, seg, ease, mix, won, store, loop, through } from './shell.js';
import { SETS, quote, lunar, dayInfo, key, parse, say } from './price.js';
import { room } from './room.js';
const P = S.portrait, fly = $('#fly'), L = Object.fromEntries($$('[data-l]', fly).map(e => [e.dataset.l, e])), set = (e, t, o) => { if (t != null) e.style.transform = t; if (o != null) e.style.opacity = o; };
const says = $$('.say', fly).map(e => ({ e, t: e.dataset.t.split(',').map(Number) }));
// 하늘 영상과 뒤쪽 그림은 첫 그림이 선 다음에 받는다
const v = $('video', fly); v.src = P ? 'media/sky-m.mp4' : 'media/sky.mp4'; v.addEventListener('playing', () => v.classList.add('on'), { once: true });
const later = () => { if (!S.calm) v.play().catch(() => {}); $$('img[data-src]', fly).forEach(i => { i.src = i.dataset.src; }); $$('img[data-d]', fly).forEach(i => { i.src = P ? i.dataset.m : i.dataset.d; }); };
document.readyState === 'complete' ? later() : addEventListener('load', later);
let R = null; const cv = $('canvas', L.room), im = $('.room', L.room), N = P ? 44 : 56;
if (!document.documentElement.classList.contains('still') || 1) im.decode().catch(() => {}).then(() => room(cv, { still: P ? 'media/room-m.webp' : 'media/room.webp', weight: P ? 'media/room-w-m.webp' : 'media/room-w.webp', dir: P ? 'media/fly-m' : 'media/fly', n: N, has: i => i % 2 === 0 || (!P && i < 47) })).then(r => { R = r; R.t0 = performance.now(); setTimeout(r.load, 1200); }).catch(e => console.log('정지 사진으로 보여 줍니다.', e.message));
const m = { x: 0, y: 0, tx: 0, ty: 0 }; addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { m.tx = e.clientX / innerWidth * 2 - 1; m.ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
// 길의 모양. 위에서 찍은 들판 그림과 같은 식을 쓴다
const road = x => -1.35 + Math.sin(x * .16 + .6) + .35 * Math.sin(x * .43), LX = 130 / 3, land = L.land.firstElementChild, truck = $('.truck', fly);
let p = through(fly), T = 0, drew = -1;
function frame(dt) {
  T += dt; const to = S.calm ? 0 : through(fly); p += (to - p) * (S.calm ? 1 : 1 - Math.exp(-9 * dt)); if (Math.abs(to - p) < 1e-5) p = to; m.x += (m.tx - m.x) * Math.min(1, dt * 3); m.y += (m.ty - m.y) * Math.min(1, dt * 3);
  const vh = innerHeight, vw = innerWidth, f = seg(p, .035, .37), fe = f, rise = ease(seg(p, .06, .30)), par = 1 - rise;
  L.sky.style.setProperty('--m', seg(p, .03, .09)); set(L.sky, `translate3d(${-m.x * 5 * par}px,${-rise * vh * .62}px,0) scale(${1.02 + rise * .28})`, 1 - ease(seg(p, .20, .262))); L.sky.style.visibility = p > .263 ? 'hidden' : '';
  set(L.ltr, `translate3d(${-m.x * 9 * par}px,${-rise * vh * .82 - m.y * 5 * par}px,0) scale(${1 + rise * .12})`, 1 - seg(p, .15, .25)); L.ltr.style.visibility = p > .26 ? 'hidden' : '';
  const bob = (1 - seg(p, .74, .82)) * (S.calm ? 0 : 1), sway = Math.sin(T * .8) * bob;
  const st = 1 - ease(seg(p, .03, .30)), base = P ? 1 : 1 - .11 * st;
  set(L.room, `translate3d(${(m.x * 14 + Math.sin(T * .53) * 5) * bob}px,${sway * vh * .011 + m.y * 7 * bob - (P ? vh * .105 * st : 0)}px,0) rotate(${Math.sin(T * .61 + 1) * .5 * bob}deg) scale(${base + .05 * Math.sin(Math.PI * seg(p, .37, .80))})`);
  if (R) { const amp = S.calm ? 0 : clamp((performance.now() - R.t0) / 900) * (1 - seg(f, 0, .004)); if (cv.classList.contains('on') || f <= .004 || R.ready > 6) { R.draw(fe, T, amp); if (!cv.classList.contains('on') && (f <= .004 || R.ready > 6)) { cv.classList.add('on'); im.classList.add('off'); } } }
  // 땅은 움직이고 양탄자는 그대로
  const gone = p > .19 && p < .84; L.land.style.visibility = gone ? 'visible' : 'hidden';
  if (gone && land.naturalWidth) { const g = seg(p, .16, .84), gx = mix(g, g * g * (3 - 2 * g), .5), lw = vh * 13 / 3, x = -(lw - vw) * gx, un = vh / 10; set(L.land, `translate3d(${x}px,0,0)`); if (!P) { const sx = vw * .135 - x, wx = sx / un - LX / 2, y = road(wx), d = road(wx + .02) - road(wx - .02); truck.style.transform = `translate(${sx}px,${vh / 2 - y * un}px) translate(-50%,-50%) rotate(${-Math.atan(d / .04) * 57.3}deg)`; } }
  const fl = ease(seg(p, .72, .815)), dn = ease(seg(p, .80, .86)); L.floor.style.visibility = p > .715 ? 'visible' : 'hidden'; set(L.floor, `translate3d(${(1 - fl) * 101}%,0,0)`);
  set(L.shade, `translate3d(${(1 - dn) * 3}%,${(1 - dn) * 6}%,0) scale(${1.03 - dn * .03})`, fl * .5 * seg(p, .75, .80)); L.shade.style.clipPath = `inset(0 0 0 ${Math.max(0, (1 - fl) * 100)}%)`;
  L.home.style.visibility = p > .81 ? 'visible' : 'hidden'; L.home.style.opacity = ease(seg(p, .815, .86));
  // 앞쪽 구름
  const c = T * (S.calm ? 0 : 1); set(L.p1, `translate3d(${Math.sin(c * .07) * 30 - m.x * 8}px,${-rise * vh * .9}px,0)`, .9 * (1 - rise));
  set(L.p2, `translate3d(${Math.sin(c * .11) * 24 - m.x * 26 - rise * vw * .2}px,${-rise * vh * .75}px,0) scale(${1 + rise * 1.3})`, 1 - seg(p, .27, .34)); const g3 = seg(p, .08, .44); set(L.p3, `translate3d(${Math.sin(c * .09 + 2) * 26 + m.x * 26 + g3 * vw * 1.3}px,${-Math.sin(g3 * Math.PI) * vh * .45}px,0) scale(${1 + g3 * .9})`, 1 - seg(p, .40, .46));
  const g4 = seg(p, .11, .42); set(L.p4, `translate3d(${mix(.5, -1.5, g4) * vw}px,${-vh * 1.05}px,0) scale(1.5)`, Math.min(1, Math.sin(Math.PI * g4) * 1.6));
  for (const { e, t } of says) { const a = Math.min(t[0] === 0 ? 1 : seg(p, t[0], t[1]), 1 - seg(p, t[2], t[3])), hero = t[0] === 0; if (hero && p < .001) { e.style.opacity = ''; e.style.transform = ''; e.style.visibility = ''; continue; } e.style.visibility = a > .001 ? 'visible' : 'hidden'; e.style.opacity = a; e.style.transform = `translate3d(0,${(1 - a) * (hero ? -26 : p < t[1] ? 30 : -30)}px,0)`; }
  const tn = p > .83 ? 'dark' : 'light'; if (tn !== drew) { drew = tn; fly.dataset.tone = tn; dispatchEvent(new Event('tone')); }
}
loop(fly, frame); if (S.calm) frame(.016);

// 네 가지 이사
const mv = $('#moves'), M = $$('.mv', mv), skies = $$('.skies img', mv); $$('[data-from]', mv).forEach(e => { e.textContent = won(quote({ load: SETS[e.dataset.from].load, way: 'full' }).total); });
new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); $$('img[data-src]', mv).forEach(i => { i.src = i.dataset.src; }); } }, { rootMargin: '150%' }).observe(mv);
let q = 0; const parts = M.map(a => ({ a, w: $('.word', a), c: $('.car', a), t: $('.tx', a) }));
loop(mv, dt => {
  if (S.calm) return; const to = through(mv) * 4.55; q += (to - q) * (1 - Math.exp(-8 * dt)); const vw = innerWidth, vh = innerHeight, pos = (() => { const i = Math.min(3, Math.floor(q)), r = q - i; return q >= 4.4 ? 4 : i >= 3 ? 3 + ease(clamp((q - 3.5) / .9)) : i + ease(clamp((r - .34) / .66)); })();
  skies.forEach((s, i) => { s.style.opacity = i === 0 ? 1 : clamp((pos - i + 1 - .2) / .6); });
  parts.forEach(({ a, w, c, t }, i) => { const d = pos - i, on = Math.abs(d) < .5; a.classList.toggle('on', on); a.style.visibility = d < -2.2 || d > 1.02 ? 'hidden' : 'visible'; a.style.zIndex = 10 + (d > 0 ? 5 : -i);
    const sd = i % 2 ? -1 : 1, sx = i % 2 ? -.155 : .13, k = d < 0 ? 1 / (1 + -d * 3.4) : 1 + d * 1.15, bx = Math.sin(T2 * .5 + i * 2) * 8, by = Math.sin(T2 * .75 + i) * 9; const X = P ? (d < 0 ? .30 * (1 - k) * 1.3 : sd * d * 2.5) : (d < 0 ? mix(sx, .43, 1 - k) : sx + sd * d * 1.75), Y = P ? (d < 0 ? -.09 - .23 * (1 - k) : -.09 + d * .34) : (d < 0 ? .11 - .31 * (1 - k) : .11 + d * .42); // 하나씩 번갈아 왼쪽과 오른쪽으로 스쳐 지나간다
    c.style.transform = `translate3d(${X * vw + bx * k}px,${Y * vh + by * k}px,0) scale(${k}) rotate(${d * (d > 0 ? sd * 7 : -5) + Math.sin(T2 * .6 + i) * .6}deg)`; c.style.opacity = d < 0 ? clamp(1.35 + d * .55) : 1;
    w.style.opacity = clamp(1 - Math.abs(d) * 2.6) * .96; w.style.transform = `translate3d(${-d * vw * .22}px,${Math.abs(d) * 20}px,0)`; const o = clamp(1 - Math.abs(d) * 3.4); t.style.opacity = o; t.style.visibility = o > .01 ? 'visible' : 'hidden'; t.style.transform = `translate3d(0,${-d * 60}px,0)`; }); T2 += dt;
}); let T2 = 0;
if (S.calm) $$('img[data-src]', mv).forEach(i => { i.src = i.dataset.src; }); addEventListener('calm', () => { if (S.calm) $$('.mv,.mv *', mv).forEach(e => { e.style.cssText = ''; }); });
// 양탄자를 고르면 그 양탄자가 다음 쪽으로 이어진다
mv.addEventListener('click', e => { const a = e.target.closest('.mv'); if (a && e.target.closest('a')) $('.car', a).style.viewTransitionName = 'carpet'; });

import('./night.js').then(async n => { const N = n.night($('#moon')); (await import('./moon.js')).calendar({ host: $('#cal'), pick: $('#pick'), show: N.set }); });
new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); import('./load.js'); } }, { rootMargin: '120%' }).observe($('#load'));
