// 요금 페이지. 줄자, 길이가 다른 세 장의 리본, 시작하기
import { Scene, calm } from './scene.js';
import { base, dye, words } from './looks.js';
import { tape } from './tape.js';
import { PLANS, price } from './price.js';
import { tones, say } from './shell.js';
const $ = q => document.querySelector(q), root = $('.tape'), T = tape(root); window.__scene = T.scene; T.scene.start();
const LEN = [.24, .43, .70], host = $('#ribs'); let on = 1, w = [0, 0, 0]; // 보이는 길이
const ribs = window.__ribs = new Scene($('#silk2'), { warm: 220, grid: t => t ? [200, 90] : [336, 96], lights: [{ p: [-4.6, 2.4, 1.9], u: [.5, 1.8, 0], c: [66, 67, 68] }, { p: [3.9, 3.1, 1.9], u: [1.4, -1.4, 0], c: [38, 38.5, 40] }, { p: [.3, -1.6, 3.2], u: [1.2, 0, 0], c: [1.7, 1.7, 1.8] }],
  async prepare(s, f, tall) { this.t = tall; const W = tall ? 2000 : 3400, H = Math.round(W * s.cloth[1] / s.cloth[0]); s.setImage('h', words(W, H, PLANS.map((p, i) => ({ t: p.h + '시간', x: tall ? .97 : .982, y: (i + .53) / 3, align: 'right', size: .19, color: ['#7a0f4e', '#ffffff', '#1027b4'][i] }))));
    this.g = tall ? .47 : .13; this.L = { ...base(f), ...dye('lemon', 'cobalt', 'pink'), frame: tall ? .56 : 1.9, eye: tall ? [0, -.7, 3.5] : [0, -1.2, 3.5], fov: tall ? .43 : .29, cut: 1, exp: 1.5, wave: [2, .85], squeeze: [.975, 1], shadow: .26, from: [-.7, 1, 4.5], homes: Array(3).fill(.02), pa: [1, 0], b0: [0, 0, ...s.cloth] }; },
  look() { const c = ribs.s.cloth[0], as = ribs.c.width / ribs.c.height || 1.6, half = this.L.fov * Math.hypot(...this.L.eye) * Math.min(as, this.L.frame), len = this.t ? [.43, .66, .93] : LEN, pull = [0, 1, 2].map(k => { const i = 2 - k; w[i] += ((i === on ? 1 : 0) - w[i]) * .08; return [-half + (len[i] + w[i] * .02) * 2 * half - c / 2, (k - 1) * this.g - (this.t ? 0 : .06)]; }); return { ...this.L, pull, n0: 'h', n1: 'x', gust: [w[on] * .05, (1 - on) * (this.g + .37), .12] }; } });
const o = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { o.disconnect(); ribs.start(); } }, { rootMargin: '80% 0px' }); o.observe(host);
const cards = [...document.querySelectorAll('.plan')], mark = h => { on = PLANS.indexOf(price(h).plan); cards.forEach((c, i) => c.classList.toggle('on', i === on)); }; root.addEventListener('hours', e => mark(e.detail)); mark(T.h);
cards.forEach((c, i) => c.addEventListener('pointerenter', () => { on = i; })); host.addEventListener('pointerleave', () => mark(T.h));

const form = $('#start form'), E = form.elements, F = { name: v => v.trim() ? '' : '이름을 적어 주세요.', mail: v => /^\S+@\S+\.\S+$/.test(v.trim()) ? '' : '메일 주소를 다시 확인해 주세요.' };
const check = n => { const m = F[n](E[n].value), p = document.getElementById(n + 'E'); p.textContent = m; m ? E[n].setAttribute('aria-invalid', 'true') : E[n].removeAttribute('aria-invalid'); return !m; };
for (const n in F) { E[n].addEventListener('blur', () => E[n].value && check(n)); E[n].addEventListener('input', () => E[n].hasAttribute('aria-invalid') && check(n)); }
document.querySelectorAll('[data-plan]').forEach(a => a.addEventListener('click', () => { E.plan.value = a.dataset.plan; })); E.plan.value = PLANS[on].id;
form.addEventListener('submit', e => { e.preventDefault(); const bad = Object.keys(F).filter(n => !check(n)); if (bad.length) { E[bad[0]].focus(); return; } const d = $('.done'); d.querySelector('b').textContent = `${E.name.value.trim()}님, 준비됐습니다`; d.querySelector('p').textContent = `데모라서 아무것도 보내지 않았습니다. 실제 서비스라면 ${E.mail.value.trim()} 주소로 시작 링크가 갔을 겁니다.`; form.hidden = true; d.hidden = false; d.focus(); });
$('.redo').onclick = () => { form.reset(); form.hidden = false; $('.done').hidden = true; E.name.focus(); };
tones(() => $('.tape').getBoundingClientRect().bottom > 40);
