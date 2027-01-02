// 결정, 할 일, 질문 페이지. 첫 화면의 비단과, 페이지마다 다른 두 번째 비단을 움직입니다.
import { Scene, calm } from './scene.js';
import { track, base, words, relief, dye, mix, ease, IT, BODY, FAT, still3 } from './looks.js';
import { tones, say } from './shell.js';
import { soak } from './soak.js';
const $ = q => document.querySelector(q), K = document.body.dataset.kind, HUE = { d: 'lemon', t: 'cobalt', q: 'pink' }[K], INK = { d: '#1730cf', t: '#ffffff', q: '#7a0f4e' }[K], EN = { d: ['Decided'], t: ['To do'], q: ['Asked'] }[K];
const FOLD = { d: [-.95, .86, 2.3, 0], t: [.42, 1.1, 5.1, 0], q: [.95, .95, 7.3, 0] }[K], SQ = { d: [1.005, .955], t: [.93, 1.01], q: [.94, .985] }[K];
const it = `italic 900 $px ${IT}`;
const hero = window.__scene = new Scene($('#silk'), {
  async prepare(s, f, tall) { s.setImage('en', tall ? words(1500, 1500, [{ t: EN[0], font: it, size: .5, y: .5, fit: .97, color: INK }]) : words(3000, 1250, [{ t: EN[0], font: it, size: .8, y: .47, fit: .96, color: INK }])); this.L = { ...base(f), ...dye(HUE), exp: { d: 1.45, t: 1.6, q: 2 }[K], fold: FOLD, squeeze: tall && K === 'd' ? [1.005, 1.03] : SQ, pa: [1, 0], b0: tall ? [0, .30, ...(K === 'd' ? [1.25, 1.25] : [1.34, 1.34])] : [0, .20, 2.6, 2.6 * 1250 / 3000] }; },
  look() { return { ...this.L, n0: 'en', n1: 'x' }; } });
const first = calm.reduced ? null : hero.start();

// ── 두 번째 장면
const two = $('#two'), near = (el, fn) => { const o = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { o.disconnect(); fn(); } }, { rootMargin: '80% 0px' }); o.observe(el); };
let second; const redraw = (n = 90) => second.live && !second.run && second.once(n);
if (K === 'd') { // 물결이 지나가면 목요일이 금요일로 바뀐다
  let at = 1, once = false, auto = 0; const b = [...two.querySelectorAll('[data-at]')], note = two.querySelector('.state');
  second = window.__two = new Scene($('#silk2'), { warm: 220, async prepare(s, f, tall) { const mk = t => tall ? words(2000, 1100, [{ t, size: .7, y: .52, fit: .98, color: INK }]) : words(3000, 1000, [{ t, size: .7, y: .52, fit: .9, color: INK }]); s.setImage('thu', mk('목요일')); s.setImage('fri', mk('금요일')); this.X = tall ? 1.6 : 2.4; this.p = 1; this.L = { ...base(f), ...dye('lemon'), exp: 1.4, wave: [3.3, .9], sm: .011, squeeze: [.962, 1.01], pa: [1, 1], b0: tall ? [0, .25, 1.32, .726] : [.0, .02, 2.5, 2.5 / 3], wipe: [-3, .035] }; this.L.b1 = this.L.b0; },
    // p: 0이면 목요일만, 1이면 금요일만. 물마루가 왼쪽 끝에서 오른쪽 끝으로 가며 바꾼다
    look() { if (this.run) this.p += Math.sign(at - this.p) * Math.min(.011, Math.abs(at - this.p)); else this.p = at; const x = (1 - this.p) * this.X * 2 - this.X, mid = this.p > .001 && this.p < .999; return { ...this.L, wipe: [x, .035], gust: [mid ? .15 : 0, x * .93, .26], n0: 'thu', n1: 'fri' }; } });
  const set = v => { at = v; b.forEach(x => x.setAttribute('aria-pressed', +x.dataset.at === v)); note.textContent = v ? '금요일 오전 11시에 연다' : '목요일에 연다'; redraw(140); }; b.forEach(x => x.onclick = () => { once = true; clearTimeout(auto); set(+x.dataset.at); say(note.textContent); }); set(1);
  new IntersectionObserver(e => { if (e[0].isIntersecting && !once && !calm.on) { once = true; set(0); second.p = 0; auto = setTimeout(() => set(1), 1500); } }, { threshold: .55 }).observe(two);
}
if (K === 't') { // 한 사람에 한 줄. 끝낸 일은 리본째 빠져나간다
  const box = [...two.querySelectorAll('input')], left = two.querySelector('.state'); let done = [0, 0, 0], pull = still3([0, 0]);
  second = window.__two = new Scene($('#silk2'), { warm: 220, lights: [{ p: [-3.9, 2, 1.6], u: [.4, 1.5, 0], c: [50, 51, 53] }, { p: [3.2, 2.7, 1.6], u: [1.2, -1.2, 0], c: [27, 28, 31] }, { p: [.3, -1.6, 3.2], u: [1.2, 0, 0], c: [1.7, 1.7, 1.9] }], async prepare(s, f, tall) { const T = box.map(b => [b.dataset.who, b.dataset.what]), w = tall ? 1600 : 3200, h = Math.round(w * s.cloth[1] / s.cloth[0]); s.setImage('who', words(w, h, T.flatMap(([a, c], i) => { const color = i ? '#fff' : '#0b1a86', font = `800 $px ${BODY}`; return tall ? [{ t: a, y: (i + .33) / 3, size: .10, color }, { t: c, y: (i + .60) / 3, size: .029, font, color }] : [{ t: a, x: .145, y: (i + .53) / 3, align: 'left', size: .18, color }, { t: c, x: .44, y: (i + .53) / 3, align: 'left', size: .072, font, color }]; })));
      this.L = { ...base(f), ...dye('night', 'cobalt', 'sky'), eye: f.back, cut: 1, sm: .008, exp: 1.55, wave: [2.8, .9], squeeze: [.96, 1], shadow: .26, from: [-.8, 1, 4], pa: [1, 0], b0: [0, 0, ...s.cloth] }; this.g = tall ? .12 : .11; this.off = tall ? 3.6 : 5.6; },
    look() { const g = this.g; pull = [0, 1, 2].map(k => { const i = 2 - k; return [done[i] ? this.off * (i % 2 ? -1 : 1) : 0, (k - 1) * g]; }); return { ...this.L, pull, homes: [0, 1, 2].map(() => .014), n0: 'who', n1: 'x' }; } });
  const show = () => { done = box.map(b => +b.checked); const n = 3 - done.reduce((a, b) => a + b); left.textContent = n ? `남은 일 ${n}개` : '남은 일이 없습니다'; two.classList.toggle('clear', !n); redraw(160); }; box.forEach(b => b.addEventListener('change', () => { show(); say(left.textContent); })); two.querySelector('.again').onclick = () => { box.forEach(b => b.checked = false); show(); box[0].focus(); }; show();
}
if (K === 'q') { // 답이 없는 동안 물음표가 천을 밀고 있다
  const A = [null, null, null]; let cur = 0, lift = 1; const tabs = [...two.querySelectorAll('[data-q]')], form = two.querySelector('form'), inp = form.elements.a, err = two.querySelector('.err'), out = two.querySelector('.state'), ask = two.querySelector('.asked');
  second = window.__two = new Scene($('#silk2'), { warm: 260, async prepare(s, f, tall) { const c = document.createElement('canvas'); c.width = c.height = 1200; const x = c.getContext('2d'); x.font = `1080px ${FAT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText('?', 600, 640); s.setImage('rel', relief(c, 13, 70)); this.L = { ...base(f), ...dye('pink'), exp: 1.45, wave: [1.3, .9], squeeze: [.97, 1], relBox: tall ? [0, .55, 1.5, 1.5] : [.62, .02, 1.7, 1.7] }; },
    look() { const to = A[cur] ? 0 : 1; lift = this.run ? lift + (to - lift) * .05 : to; return { ...this.L, weave: lift, wave: [1.3 + (A[cur] ? 1.5 : 0), .9], n0: 'x', n1: 'x' }; } });
  const show = () => { tabs.forEach((t, i) => { t.setAttribute('aria-pressed', i === cur); t.classList.toggle('ok', !!A[i]); }); ask.textContent = tabs[cur].dataset.q; inp.value = A[cur] || ''; form.classList.toggle('ok', !!A[cur]); form.querySelector('button').textContent = A[cur] ? '답 고치기' : '답 적기'; const n = A.filter(a => !a).length; out.textContent = n ? `답을 기다리는 질문 ${n}개` : '남은 질문이 없습니다'; err.textContent = ''; redraw(160); };
  tabs.forEach((t, i) => t.onclick = () => { if (!A[cur] && A[i]) lift = 0; cur = i; show(); }); form.onsubmit = e => { e.preventDefault(); const v = inp.value.trim(); if (!v) { err.textContent = '답을 한 글자라도 적어 주세요.'; inp.focus(); return; } A[cur] = v; show(); say(`${v}. ${out.textContent}`); }; show();
}
near(two, () => second.start()); first?.then(() => setTimeout(() => hero.live && second.start(), 700)); // 첫 화면이 쉬는 동안 다음 천을 미리 걸어 둔다
const tone = tones(() => { const y = 40; for (const e of document.querySelectorAll('[data-dark]')) { const r = e.getBoundingClientRect(); if (r.top < y && r.bottom > y) return true; } return false; });
// ── 물드는 천. 색이 시작되는 줄의 자리와 번지는 너비
soak($('.soak'), { at: K === 't' ? .58 : .5, line: tall => tall ? [-.34, -.28, .2, 2.75] : [-.95, -.36, .95, 2.35], color: { d: [1, .80, .18], t: [.22, .34, 1], q: [1, .42, .70] }[K], onchange: on => { if (K === 't') { $('.soak').toggleAttribute('data-dark', on); tone(); } } });
