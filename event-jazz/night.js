// 하룻밤: 내려가는 만큼 강을 따라 걷고, 하늘의 시계가 갑니다.
import { $, $$, calm } from './shell.js'; import { clamp, ss } from './river.js'; import { hm, ofNight } from './data.js';
const sec = $('.walk'), pan = $('.pn0'), list = $('.wl'), wh = $('.wh'), clock = $('.clock'), R = document.documentElement, L = ofNight(sec.dataset.night), xs = $$('.wl li').map(l => parseFloat(l.style.getPropertyValue('--x')) * .01);
const narrow = () => innerWidth / innerHeight < .8;
function at() {
  const h = innerHeight, w = h * 3.2, W = innerWidth; list.style.width = w + 'px'; if (calm.on) { R.classList.add('flat'); pan.style.transform = list.style.transform = ''; wh.style.opacity = 1; return; } R.classList.remove('flat');
  const r = sec.getBoundingClientRect(), p = clamp(-r.top / (r.height - h)), e = ss(0, .07, p), range = Math.max(0, w - W); let x;
  if (narrow()) { const c = [xs[0] * w - W * .5, ...xs.map(v => v * w - W / 2)]; const q = clamp((p - .1) / .86) * (xs.length - 1), i = Math.min(xs.length - 2, Math.floor(q)), f = ss(.18, .82, q - i); x = clamp((c[i + 1] + (c[i + 2] - c[i + 1]) * f), 0, range); } else x = clamp((p - .05) / .92) * range;
  pan.style.transform = list.style.transform = `translate3d(${-x}px,0,0)`; wh.style.opacity = 1 - ss(.05, .15, p); wh.style.transform = `translateX(${-(x - (narrow() ? clamp(xs[0] * w - W / 2, 0, range) : 0)) * .5}px)`; wh.style.visibility = p > .16 ? 'hidden' : '';
  clock.style.opacity = ss(.12, .2, p); const m = (x + W * .5) / w; let t; if (m <= xs[0]) t = 1193 + (m / xs[0]) * (L[0].a - 1193); else { let i = xs.findIndex(v => v > m); if (i < 0) t = L.at(-1).a + (L.at(-1).b - L.at(-1).a) * clamp((m - xs.at(-1)) / (1 - xs.at(-1)) * 1.3); else { const f = (m - xs[i - 1]) / (xs[i] - xs[i - 1]); t = L[i - 1].a + f * (L[i].a - L[i - 1].a); } } clock.textContent = hm(Math.floor(t));
}
addEventListener('scroll', at, { passive: true }); addEventListener('resize', at); calm.subs.push(at); at();
