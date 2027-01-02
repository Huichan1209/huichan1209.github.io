// the pinned quote scene: frames filmed from the demo, with the numbers the demo showed in each of them
import { onScroll } from '../case.js';
const S = document.querySelector('.size'), C = S.querySelector('canvas'), $ = s => S.querySelector(s), G = C.getContext('2d'); let D = null, F = [], at = -1, box = [0, 0];
const dm = [...S.querySelectorAll('.dm span')], won = $('.won'), sum = $('.sum'), svg = $('.sheet'), N = 71, key = { 0: 'box-240-180-80', 18: 'box-320-240-120', 34: 'box-450-350-200', 70: 'box-unfolded' }, src = i => `media/${key[i] || 'box/' + String(i).padStart(2, '0')}.webp`;
// scroll 0..1 -> frame: it rests while a caption is on screen and moves between two captions
const K = [[0, 0], [.13, 0], [.27, 18], [.39, 18], [.53, 34], [.64, 34], [.71, 44], [.9, 70], [1, 70]];
const frame = p => { let k = 0; while (k < K.length - 2 && p > K[k + 1][0]) k++; const [a, x] = K[k], [b, y] = K[k + 1]; return Math.round(x + (y - x) * Math.min(1, Math.max(0, (p - a) / (b - a)))); };
function paint(i) {
  const im = F[i]?.done ? F[i] : F.slice(0, i).reverse().find(f => f?.done) || F.find(f => f?.done); if (!im) return; const [w, h] = box;
  if (innerWidth >= 900) { const s = Math.max(w / im.width, h / im.height); G.drawImage(im, 0, (h - im.height * s) / 2, im.width * s, im.height * s); }
  else { // a phone shows the box part only; the floor under the picture goes on in its own colour
    const s = Math.min(w / (im.width * .42), h * .69 / im.height), W = im.width * s, H = im.height * s, x = w / 2 - W * .298, y = -h * .042, t = document.createElement('canvas'); t.width = t.height = 1; const T = t.getContext('2d'); T.drawImage(im, im.width * .1, im.height - 12, im.width * .4, 12, 0, 0, 1, 1); const [r, g, b] = T.getImageData(0, 0, 1, 1).data;
    G.drawImage(im, 0, 0, 2, im.height, 0, y, Math.max(0, x) + 1, H); G.drawImage(im, x, y, W, H); const f = y + H * .84, q = G.createLinearGradient(0, f, 0, y + H - 2); q.addColorStop(0, `rgba(${r},${g},${b},0)`); q.addColorStop(1, `rgb(${r},${g},${b})`); G.fillStyle = q; G.fillRect(0, f, w, h - f); }
}
function show(i) {
  if (!D) return; paint(i); if (i === at) return; at = i; const d = D[Math.min(i, D.length - 1)]; d.d.forEach((v, k) => { dm[k].textContent = v; }); won.textContent = d.e; won.classList.toggle('bad', !d.svg); sum.textContent = d.s;
  if (d.svg) { const [w, h] = d.svg.b; svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.innerHTML = `<path class="pp" d="M0 0h${w}v${h}H0z"/>` + d.svg.t.map(t => `<g transform="${t}"><path class="ct2" d="${d.svg.p[0]}"/><path class="fd" d="${d.svg.p[1]}"/></g>`).join(''); }
  else { const [w, , hh] = d.d, a = w + 4 * hh + 10, b = 2 * d.d[1] + 4 * hh - 10; svg.setAttribute('viewBox', '0 0 1400 1000'); svg.innerHTML = `<path class="pp" d="M0 0h1400v1000H0z"/><path class="over" d="M0 0h${b}v${a}H0z"/>`; }
}
const size = () => { const r = Math.min(2, devicePixelRatio || 1), b = S.querySelector('.pin2').getBoundingClientRect(); box = [Math.round(b.width * r), Math.round(b.height * r)]; if (C.width !== box[0] || C.height !== box[1]) { C.width = box[0]; C.height = box[1]; } if (at >= 0) paint(at); };
let last = 0; onScroll.push((e, p) => { if (e === S) { last = p; show(frame(p)); } });
const load = i => new Promise(ok => { const m = new Image(); F[i] = m; m.onload = () => { m.done = true; if (i === at) paint(i); ok(); }; m.onerror = ok; m.src = src(i); });
new IntersectionObserver(async (es, o) => { if (!es.some(e => e.isIntersecting)) return; o.disconnect(); D = await (await fetch('media/box/numbers.json')).json(); size(); addEventListener('resize', size); await load(0); C.hidden = false; S.classList.add('ready'); show(frame(last)); // first every eighth frame, then the ones between
  const order = [...Array(N).keys()].sort((a, b) => (a % 8 ? a % 2 ? 2 : 1 : 0) - (b % 8 ? b % 2 ? 2 : 1 : 0) || a - b).filter(Boolean); let n = 0; await Promise.all(Array.from({ length: 6 }, async () => { while (n < order.length) await load(order[n++]); })); show(frame(last)); }, { rootMargin: '150% 0px' }).observe(document.documentElement.classList.contains('js') ? S : document.createElement('i')); // still layout: the four pictures stay
