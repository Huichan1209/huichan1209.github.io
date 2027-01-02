// 샘플 회의 재생기. 말이 나오는 동안 리본이 그 말을 받아 적고, 말이 끝나면 색이 바뀌어 제 칸으로 갑니다.
import { Scene, calm } from './scene.js';
import { base, dye, mix, ease, FAT } from './looks.js';
import { lines, KIND, meeting } from './data.js';
import { copy, say } from './shell.js';
const $ = q => document.querySelector('.play ' + q), LEN = meeting.len * 60;
// 말 한 줄이 화면에서 걸리는 시간(초). 실제 시각은 줄 사이를 건너뛴다
let acc = 0; const Q = lines.map((l, i) => { const lead = lines[i - 1]?.k ? .3 : 0, talk = lead + l.say.length * .058 + .25, rest = l.k ? 1.0 : .45, o = { l, a: acc, lead, talk, b: acc + talk + rest }; acc = o.b; return o; }); const DUR = acc;
const toSec = p => { const i = Math.max(0, Q.findIndex(q => p < q.b)), q = p >= DUR ? null : Q[i]; if (!q) return LEN; const n = Q[i + 1]?.l.sec ?? LEN, t = (p - q.a) / (q.b - q.a); return q.l.sec + (n - q.l.sec) * t; };
const toPos = s => { if (s <= Q[0].l.sec) return 0; for (let i = 0; i < Q.length; i++) { const n = Q[i + 1]?.l.sec ?? LEN; if (s < n) return Q[i].a + (s - Q[i].l.sec) / (n - Q[i].l.sec) * (Q[i].b - Q[i].a); } return DUR; };
const FIRST = Q[15]; let p = FIRST.a + FIRST.talk + .5, fresh = true, on = false, // 처음에는 회의 한가운데를 펼쳐 두고, 재생을 누르면 처음부터 튼다
  shown = -1, last = 0;

$('.cols').innerHTML = ['d', 't', 'q'].map(k => `<section class="k-${k}"><h3>${KIND[k].name}<span class="n">0</span></h3><ul></ul></section>`).join('');
$('.ticks').innerHTML = lines.filter(l => l.k).map(l => `<i class="k-${l.k}" style="left:${l.sec / LEN * 100}%"></i>`).join('');
const box = document.querySelector('.play'), go = $('.go'), rail = $('input'), clock = $('.clock'), who = $('.who'), said = $('.said');
const mmss = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0');

function lists() { const n = Q.filter(q => q.l.k && p >= q.a + q.talk + .35).length; if (n === shown) return; const add = n > shown && shown >= 0 && n - shown === 1; shown = n; const got = Q.filter(q => q.l.k && p >= q.a + q.talk + .35).map(q => q.l);
  for (const k of ['d', 't', 'q']) { const s = $(`.cols .k-${k}`), g = got.filter(l => l.k === k), ul = s.querySelector('ul'); s.querySelector('.n').textContent = g.length; while (ul.children.length > g.length) ul.lastChild.remove(); for (let i = ul.children.length; i < g.length; i++) { const l = g[i], li = document.createElement('li'); li.innerHTML = `<button type="button" aria-label="${l.at}로 가기. ${l.note}"><b>${l.note}</b><span>${l.owner ? l.owner + ', ' + l.due : l.at}</span></button>`; li.firstChild.onclick = () => { fresh = false; p = Q[l.id].a; set(true); }; ul.append(li); if (add && !calm.reduced) li.animate([{ opacity: 0, transform: 'translateY(-26px)', clipPath: 'inset(0 0 100% 0)' }, { opacity: 1, transform: 'none', clipPath: 'inset(0 0 0 0)' }], { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' }); } } }
function text() { const q = Q.find(q => p < q.b) || Q.at(-1), n = Math.min(q.l.say.length, Math.max(0, Math.floor((p - q.a - q.lead) / .058) + 1)); return { q, n, t: q.l.say.slice(0, n) }; }
function ui() { const { q, t } = text(), s = fresh ? q.l.sec : toSec(p); rail.value = s; rail.style.setProperty('--p', s / LEN); rail.setAttribute('aria-valuetext', `${mmss(s)}, ${q.l.who}`); clock.textContent = fresh ? q.l.at : mmss(s); who.textContent = q.l.who; const kd = p > q.a + q.talk + .1 ? q.l.k || 't' : 't'; if (box.dataset.on !== kd) { box.dataset.on = kd; dispatchEvent(new Event('dye')); } if (said.dataset.i !== String(q.l.id)) { said.dataset.i = q.l.id; said.textContent = q.l.say; } lists(); }
function set(v) { if (v && (fresh || p >= DUR)) p = 0; fresh = false; on = v; go.setAttribute('aria-pressed', v); go.querySelector('span').textContent = v ? '멈춤' : p >= DUR ? '처음부터' : '이어서'; go.classList.toggle('on', v); if (v) { last = performance.now(); requestAnimationFrame(run); } reel.force = v; reel.wake(); ui(); if (!v) once(); }
function run(now) { if (!on) return; const d = Math.min(.1, (now - last) / 1000); last = now; p += d; if (p >= DUR) { p = DUR; set(false); say('샘플 회의가 끝났습니다. 결정 네 줄, 할 일 네 줄, 질문 세 줄입니다.'); return; } ui(); requestAnimationFrame(run); }
go.onclick = () => set(!on); rail.addEventListener('input', () => { fresh = false; p = toPos(+rail.value); ui(); once(); });
document.addEventListener('visibilitychange', () => document.hidden && on && set(false));

// 리본
const cv = document.createElement('canvas'), x = cv.getContext('2d'); let printed = '', tint = 0, kind = '', vol = 0; const C = { '': { ...dye('cobalt'), exp: 1.14 }, d: { ...dye('lemon'), exp: 1.4 }, t: { ...dye('cobalt'), exp: 1.14 }, q: { ...dye('pink'), exp: 1.8 } }, INK = { '': '#fff', d: '#1027b4', t: '#fff', q: '#7a0f4e' };
function ink(tall) { const { q, t } = text(), k = p > q.a + q.talk + .1 ? q.l.k : '', key = t + k; if (key === printed) return null; printed = key; const W = cv.width, H = cv.height; x.clearRect(0, 0, W, H); x.fillStyle = INK[k]; x.textBaseline = 'middle'; x.textAlign = 'left'; const P = 100; x.font = `${P}px ${FAT}`; const w = q.l.say.split(' ');
  // 줄 수를 바꿔 가며 글자가 가장 커지는 짜임을 고른다
  const wrap = m => { const r = ['']; for (const v of w) { const s = r.at(-1) ? r.at(-1) + ' ' + v : v; if (x.measureText(s).width <= m || !r.at(-1)) r[r.length - 1] = s; else r.push(v); } return r; }; let best; const tot = x.measureText(q.l.say).width; for (let k = 2; k <= 12; k++) { const r = wrap(tot / k * 2.1), s = Math.min((tall ? .235 : .27) * H / P, W * .985 / Math.max(...r.map(v => x.measureText(v).width)), H * .98 / (r.length * 1.1 * P)); if (!best || s > best.s + .02) best = { r, s }; }
  const px = P * best.s, lh = px * 1.1; x.font = `${px}px ${FAT}`; let left = t.length; best.r.forEach((r, i) => { x.fillText(r.slice(0, Math.max(0, left)), W * .005, H / 2 + (i - (best.r.length - 1) / 2) * lh + px * .04); left -= r.length + 1; }); return cv; }
let cur = C[''], from = C['']; let B, tall; const reel = window.__reel = new Scene(document.getElementById('reel'), { warm: 240, pace: 5, grid: t => t ? null : [324, 180],
  async prepare(s, f, t) { tall = t; await document.fonts.load(`40px ${FAT}`, lines.map(l => l.say).join('')); cv.width = t ? 1100 : 1800; cv.height = t ? 1000 : 1060; const w = t ? 1.24 : 1.6; B = { ...base(f), exp: 1.5, fold: [.3, 1.05, 13.1, 0], wave: [2.6, .8], b0: [t ? 0 : -.54, t ? .16 : .03, w, w * cv.height / cv.width], pa: [1, 0] }; s.setImage('say', ink(t) || cv); },
  look: () => { const { q } = text(), talking = on && p < q.a + q.talk, k = p > q.a + q.talk + .1 ? q.l.k : ''; vol += ((talking ? .75 + .5 * Math.abs(Math.sin(p * 9.1) * Math.sin(p * 5.3)) : 0) - vol) * .12; if (k !== kind) { kind = k; from = cur; tint = 0; } tint = Math.min(1, tint + .1); cur = { base: mix(from.base, C[kind].base, ease(tint)), sheen: mix(from.sheen, C[kind].sheen, ease(tint)), deep: mix(from.deep, C[kind].deep, ease(tint)), exp: mix(from.exp, C[kind].exp, ease(tint)) }; const c = ink(tall); if (c) reel.s.setImage('say', c); return { ...B, ...cur, wave: [2.6 + vol * 1.5, .8 + vol * .7], n0: 'say', n1: 'x' }; } });

const once = () => reel.live && !reel.run && reel.once(24);
const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); reel.start(); } }, { rootMargin: '90% 0px' }); io.observe(document.getElementById('reel')); // 움직임을 줄인 사람도 재생은 직접 누를 수 있다
new IntersectionObserver(e => { if (!e[0].isIntersecting && on) set(false); }).observe(document.querySelector('.play'));

$('.copy').onclick = () => { const got = Q.filter(q => q.l.k && (p >= q.a + q.talk + .35)).map(q => q.l), use = got.length ? got : lines.filter(l => l.k); copy(`${meeting.title} (${meeting.when})\n\n` + ['d', 't', 'q'].map(k => `[${KIND[k].name}]\n` + use.filter(l => l.k === k).map(l => `- ${l.note}${l.owner ? ` (${l.owner}, ${l.due})` : ''}`).join('\n')).join('\n\n'), '복사했습니다.'); const b = $('.copy'); b.textContent = '복사했습니다'; setTimeout(() => b.textContent = '정리한 내용 복사', 1800); };
ui();

addEventListener('nosilk', () => box.classList.add('flat'));
