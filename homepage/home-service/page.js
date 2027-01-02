// two scenes: the truck that fills while you scroll (frames filmed from the demo, with the numbers it showed), and the month of moons
import { onScroll } from '../case.js';
const on = document.documentElement.classList.contains('js'), S = document.querySelector('.truck'), C = S.querySelector('canvas'), $ = s => S.querySelector(s), G = C.getContext('2d'); let D = null, F = [], at = -1, box = [0, 0];
const ton = $('.ton'), won = $('.won'), vol = $('.vol span');
// scroll 0..1 -> frame: it rests while a caption is on screen and moves between two captions
const K = [[0, 0], [.13, 0], [.29, 13], [.43, 13], [.60, 39], [.72, 39], [.88, 56], [1, 56]];
const frame = p => { let k = 0; while (k < K.length - 2 && p > K[k + 1][0]) k++; const [a, x] = K[k], [b, y] = K[k + 1]; return Math.round(x + (y - x) * Math.min(1, Math.max(0, (p - a) / (b - a)))); };
function paint(i) {
  let im = null; for (let k = 0; k < F.length && !im; k++) im = F[i - k]?.done ? F[i - k] : F[i + k]?.done ? F[i + k] : null; if (!im) return; const [w, h] = box;
  if (innerWidth >= 900) { const s = Math.max(w / im.width, h / im.height), W = im.width * s, H = im.height * s; G.drawImage(im, (w - W) * .6, (h - H) / 2, W, H); }
  else { const s = Math.max(w / im.width, h * .46 / im.height), W = im.width * s, H = im.height * s; G.clearRect(0, 0, w, h); G.drawImage(im, Math.min(0, Math.max(w - W, w / 2 - W * (.615 + .12 * Math.min(1, Math.max(0, (i - 42) / 14))))), 0, W, H); } // a phone shows the truck part and looks to the right when goods are left beside it; the cloth below goes on in the page's own red
}
function show(i) { if (!D) return; paint(i); if (i === at) return; at = i; const [, v, t, m] = D[i]; ton.textContent = t; ton.classList.toggle('two', t.length > 4); won.textContent = v > 35 ? '방문 견적' : m; vol.textContent = v.toFixed(1); }
const size = () => { const r = Math.min(2, devicePixelRatio || 1), b = S.querySelector('.pin2').getBoundingClientRect(); box = [Math.round(b.width * r), Math.round(b.height * r)]; if (C.width !== box[0] || C.height !== box[1]) { C.width = box[0]; C.height = box[1]; } if (at >= 0) paint(at); };
let last = 0; const load = i => new Promise(ok => { const m = new Image(); F[i] = m; m.onload = () => { m.done = true; paint(at); ok(); }; m.onerror = ok; m.src = `media/${D[i][0]}.webp`; });
if (on) new IntersectionObserver(async (es, o) => { if (!es.some(e => e.isIntersecting)) return; o.disconnect(); D = await (await fetch('media/load/frames.json')).json(); F = Array(D.length); size(); addEventListener('resize', size); at = frame(last); await load(at); C.hidden = false; S.classList.add('ready'); at = -1; show(frame(last)); // first every eighth frame, then the ones between
  const order = [...D.keys()].sort((a, b) => (a % 8 ? a % 2 ? 2 : 1 : 0) - (b % 8 ? b % 2 ? 2 : 1 : 0) || a - b).filter(i => !F[i]); let n = 0; await Promise.all(Array.from({ length: 3 }, async () => { while (n < order.length) await load(order[n++]); })); show(frame(last)); }, { rootMargin: '150% 0px' }).observe(S);

// the moon in the middle names its day
const M = document.querySelector('.moon'), ms = [...M.querySelectorAll('.m')], now = [...M.querySelectorAll('.now > *')]; let day = -1;
const moon = p => { const c = 4 + Math.min(1, Math.max(0, (p - .04) / .9)) * 26, r = Math.round(c), t = c - r, x = r + Math.sign(t) * Math.pow(Math.abs(t) * 2, 2.2) / 2; M.style.setProperty('--c', x.toFixed(3)); if (r === day) return; day = r; ms[r].dataset.t.split('|').forEach((t, i) => { now[i].textContent = t; }); M.classList.toggle('gold', ms[r].classList.contains('free')); };
// the lift climbs and the day opens from the moment they come into view
const L = document.querySelector('.ladder'), B = document.querySelector('.bands'), go = (e, a, b) => { const r = e.getBoundingClientRect(); e.style.setProperty('--go', Math.min(1, Math.max(0, (innerHeight * a - r.top) / (innerHeight * b))).toFixed(4)); };
onScroll.push((e, p) => { if (e === L) go(L, 1.22, 2.44); if (e.contains(B)) go(B, 1, 1); if (e === S) { last = p; show(frame(p)); } if (e === M) moon(p); });
