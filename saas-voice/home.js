import { Scene, calm } from './scene.js';
import { track, base, words, relief, dye, ease } from './looks.js';
import { lines, meeting, KIND, of } from './data.js';
import { tones } from './shell.js';
import { tape } from './tape.js';
import './play.js';
const $ = (q, r = document) => r.querySelector(q), stage = $('#stage'), END = $('#end');
const at = el => -el.getBoundingClientRect().top / innerHeight;

// ── 회의가 끝난 뒤의 종이 한 장. 천 아래에 진짜 글로 놓여 있다
$('#note .in').innerHTML = `<header><h2 id="noteT">${meeting.title}</h2><p>${meeting.when}, ${meeting.len}분. ${meeting.people.join(', ')}</p></header>` + ['d', 't', 'q'].map(k => `<section class="k-${k}"><h3>${KIND[k].name}</h3><ul>${of(k).map(l => `<li>${l.note}${l.owner ? `<span>${l.owner}, ${l.due}</span>` : ''}</li>`).join('')}</ul></section>`).join('');

// ── 무늬: 회의 전체를 천에 찍는다. 남길 줄에는 색을 깐다
function talkPrint(w, h, px, hole, only) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.font = `700 ${px}px SUITs`; x.textBaseline = 'middle'; const lh = px * 1.52; let cx = px * .3, cy = lh * .62; const C = { d: ['#ffe23d', '#0c1a86'], t: ['#1c36dc', '#ffffff'], q: ['#ff9fd2', '#5a0f3c'] };
  const wall = y => y > hole[1] * h && y < hole[3] * h ? [hole[0] * w, hole[2] * w] : null;
  for (const l of lines) for (const part of (l.say + ' ').match(/\S+\s?/g)) { const m = x.measureText(part).width; let q = wall(cy); if (q && cx + m > q[0] && cx < q[1]) cx = q[1]; if (cx + m > w) { cx = px * .3; cy += lh; q = wall(cy); if (q && q[0] < px) cx = q[1]; }
    if (l.k) { x.fillStyle = C[l.k][0]; x.fillRect(cx - px * .12, cy - lh * .44, m + px * .06, lh * .84); } if (l.k || !only) { x.fillStyle = l.k ? C[l.k][1] : '#2b46e2'; x.fillText(part, cx, cy); } cx += m; }
  return c;
}
const still = () => document.documentElement.classList.contains('still'); let T, pos = 0; const scroll = () => { pos = Math.max(0, at(stage)); scene.c.style.visibility = pos > 6.58 && !still() ? 'hidden' : ''; caps(); if (pos > 6.3 && pos < 6.9) scene.wake(); }; addEventListener('scroll', scroll, { passive: true });
const scene = window.__scene = new Scene($('#silk'), { idle: () => pos > 6.6 && !still(),
  async prepare(s, f, tall) {
    s.setImage('title', tall ? words(2000, 2000, [{ t: '받아', size: .5, y: .27, fit: .98 }, { t: '적음', size: .5, y: .735, fit: .98 }]) : words(3000, 1000, [{ t: '받아적음', size: .7, y: .52, fit: .985 }]));
    const cl = s.cloth, g = tall ? .12 : .11, z = [0, 0], TB = tall ? [.02, -.02, 1.36, 2.45] : [0, -.09, 2.66, 2.66 * .6]; // 말이 찍힐 자리
    T = track({ ...base(f), pa: [1, 0], b0: tall ? [0, .16, 1.36, 1.36] : [-.03, .05, 2.72, 2.72 / 3], from: [-.8, 1, 4], b1: TB, relBox: tall ? [0, .37, 1.02, 2.04] : [.0, .10, 2.9, 1.45] }, [
      [0, {}], [.3, { gust: [0, 2.6, .34], sm: .011 }], [.55, { gust: [.2, 1.6, .3] }],
      [1.15, { gust: [.2, -1.9, .3], b0: tall ? [-3, .16, 1.36, 1.36] : [-4.2, .05, 2.72, 2.72 / 3], wave: [1.9, .9] }],
      [1.3, { gust: [0, -2.6, .3], pa: [0, 0], wave: [1.4, .9], squeeze: [.97, 1] }], [1.75, { weave: 1 }], [2.55, {}],
      [2.95, { weave: 0, wave: [3, .9], exp: 1.3, squeeze: [.94, 1.01], fill: [.10, .105, .14], ...dye('paper') }], [3.2, { pa: [0, 1], b0: TB }], [3.5, {}], [3.85, { pa: [1, 0] }], [4.3, {}],
      [4.3001, { pa: [0, 1], b0: [0, 0, ...cl], b1: TB }], [4.52, { pa: [0, 0], ...dye('pink', 'cobalt', 'lemon'), exp: 1.6, fill: [.08, .085, .12], shadow: .26, squeeze: [.95, 1] }], [4.85, { pa: [1, 0], eye: f.back, wave: [3.1, .9], pull: [[0, -g], z, [0, g]], homes: [.006, .006, .006] }], [5.7, {}],
      [5.75, { homes: [.02, .02, .02] }], [6.55, { pull: [[-5.2, -g], [5.6, 0], [-5.4, g]], wave: [2.2, .9] }]]);
  },
  // 첫 장면이 뜬 다음에 나머지 무늬를 한 장씩 찍는다
  later: (s, tall) => [() => { s.setImage('rel', relief(tall ? words(1000, 2000, [['금', .2], ['요', .5], ['일', .8]].map(([t, y]) => ({ t, y, size: .31, font: '800 $px SUITs' }))) : words(2000, 1000, [{ t: '금요일', size: .64, font: '800 $px SUITs', y: .52 }]), 11, 60)); }, () => { const talk = tall ? [1500, 2700, 92, [-.1, .655, .999, 1.5]] : [3000, 1800, 91, [.55, .60, 1.1, .97]]; s.setImage('talk', talkPrint(...talk)); s.setImage('keep', talkPrint(...talk, true)); }, () => { s.setImage('words', words(tall ? 1800 : 3000, tall ? 3068 : 1744, tall ? [{ t: '결정', y: .14, x: .5, size: .135, color: '#1027b4' }, { t: '할 일', y: .455, x: .5, size: .135 }, { t: '질문', y: .722, x: .5, size: .105, color: '#7a0f4e' }] : [{ t: '결정', y: 1 / 6, x: .1, align: 'left', size: .27, color: '#1027b4' }, { t: '할 일', y: .5, x: .9, align: 'right', size: .27 }, { t: '질문', y: 5 / 6, x: .1, align: 'left', size: .27, color: '#7a0f4e' }])); }],
  look: () => { const o = T(pos); const cut = pos > 4.3; o.n0 = cut ? 'words' : pos > 2 ? 'keep' : 'title'; o.n1 = cut ? 'keep' : 'talk'; o.cut = cut ? 1 : 0; o.press = pos > 4.3 ? .4 : 1; const q = scene.born ? (performance.now() - scene.born) / 3600 : 1; if (q < 1 && pos < .25) { o.gust = [.12 * Math.sin(Math.PI * q), -2.5 + 5 * q, .40]; o.sm = .012 * Math.sin(Math.PI * q); } /* 처음 한 번, 숨이 이름 아래로 지나간다 */ return o; },
});

// ── 글은 장면마다 제자리에서 나타난다
const CAPS = [['hero', -1, .5], ['shape', 1.55, 2.6], ['talk', 3.05, 4.32], ['bands', 4.7, 5.72]].map(([n, a, b]) => ({ el: $(`[data-cap=${n}]`), a, b }));
const note = $('#note'), top = $('#top'); let tone;
function caps() { if (still()) { document.querySelectorAll('.cap,.note').forEach(e => e.inert = false); tone?.(); return; } stage.classList.toggle('wait', !scene.live && !still()); for (const c of CAPS) { const on = pos >= c.a && pos <= c.b; c.el.classList.toggle('on', on); c.el.inert = !on; } note.classList.toggle('on', pos > 5.6); note.inert = pos < 6; const fp = at(END), f = $('[data-cap=foot]'); const fo = fp > .74; f.classList.toggle('on', fo); f.inert = !fo; tone?.(); }
const play = $('#play'); tone = tones(() => { const r = (innerWidth < 760 ? play.querySelector('.left') : play).getBoundingClientRect(); return (still() ? pos < 1.92 : pos < 2.8) || (r.top < 40 && r.bottom > 40 && play.dataset.on === 't'); }); addEventListener('dye', () => tone());

// ── 마지막: 노란 비단이 화면을 덮는다
let E; const end = window.__end = new Scene($('#endsilk'), { warm: 200, pace: 5,
  async prepare(s, f, tall) { s.setImage('title', tall ? words(2000, 2000, [{ t: '여기', size: .5, y: .27, fit: .98, color: '#1730cf' }, { t: '까지', size: .5, y: .735, fit: .98, color: '#1730cf' }]) : words(3000, 1000, [{ t: '여기까지', size: .7, y: .52, fit: .985, color: '#1730cf' }]));
    E = track({ ...base(f), ...dye('lemon'), exp: 1.35, pa: [1, 0], shadow: .26, from: [-.6, 1, 4], homes: Array(3).fill(.012), b0: tall ? [0, .42, 1.36, 1.36] : [-.03, .22, 2.72, 2.72 / 3], pull: Array(3).fill([tall ? 3.2 : 4.9, 0]) }, [[.12, {}], [.66, { pull: Array(3).fill([0, 0]) }], [.9, { homes: Array(3).fill(.004), shadow: 0 }]]); },
  look: () => ({ ...E(Math.max(0, at(END))), n0: 'title', n1: 'x' }) });
const ask = $('.ask'), hold = () => ask.style.setProperty('--at', Math.min(0, innerHeight - ask.offsetHeight) + 'px'); hold(); new ResizeObserver(hold).observe(ask); addEventListener('resize', hold);
const near = (el, fn, m = '120% 0px') => { const o = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { o.disconnect(); fn(); } }, { rootMargin: m }); o.observe(el); };
// 움직임을 멈추면 붙들어 둔 장면을 풀고 정지 그림을 차례로 놓는다. 보던 자리는 그대로 둔다
const STOPS = [0, 1.9, 3.3, 5.2, 6.7]; let awake = false, broken = false; // 비단을 못 띄우는 기기에서도 정지 그림 차례로 보여 준다
 const wakeUp = () => { if (awake) return; awake = true; scene.start().then(() => { scene.born = performance.now(); caps(); }); near(END, () => end.start()); };
function settle(first) { const v = calm.on || broken, d = document.documentElement; if (!first && d.classList.contains('still') === v) return; if (first) { d.classList.toggle('still', v); if (!v) wakeUp(); scroll(); return; }
  const p = at(stage), h = stage.offsetHeight / innerHeight, inside = p > 0 && p < h, keep = !inside && [...document.querySelectorAll('.play,.cost,.ask,.end')].map(e => [e, e.getBoundingClientRect().top]).filter(x => x[1] < innerHeight * .6).at(-1);
  d.classList.toggle('still', v); if (inside) { const i = v ? STOPS.findLastIndex(s => p >= s - .5) : STOPS[Math.round(Math.min(4, p))]; scrollTo({ top: i * innerHeight, behavior: 'instant' }); } else if (keep) scrollBy({ top: keep[0].getBoundingClientRect().top - keep[1], behavior: 'instant' }); if (!v) wakeUp(); scroll(); }
addEventListener('calm', () => settle()); addEventListener('nosilk', () => { broken = true; settle(); }); settle(true);

window.__tape = tape($('#cost')).scene;
