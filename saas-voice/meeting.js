// 직접 나눠 보기. 적는 대로 비단에 찍히고, 나누면 결정, 할 일, 질문에 색이 깔립니다. 글은 이 브라우저 안에서만 다룹니다.
import { Scene, calm } from './scene.js';
import { base, dye } from './looks.js';
import { parse } from './sort.js';
import { lines, KIND, meeting } from './data.js';
import { tones, say, copy } from './shell.js';
const $ = q => document.querySelector(q), KEY = 'badajeok-memo', KS = ['d', 't', 'q', ''], NAMES = { d: '결정', t: '할 일', q: '질문', '': '지나간 말' };
const SAMPLE = `지수: 이번 워크숍은 4월 둘째 주에 가기로 했어요
민호: 숙소는 바다 가까운 데로 하죠
하은: 버스는 제가 내일 알아볼게요
도윤: 저녁은 몇 명이나 먹나요?
지수: 작년에는 스무 명쯤이었어요
민호: 간식은 수요일까지 주문하겠습니다
하은: 비가 오면 바깥 일정은 어떻게 할까요`;
const ta = $('#memo'), err = $('.err'), res = $('#result'); let items = [], split = false;
const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ t: ta.value, split, k: items.map(i => i.k) })); } catch {} };
try { const s = JSON.parse(sessionStorage.getItem(KEY) || 'null'); ta.value = s?.t ?? SAMPLE; if (s?.split) { items = parse(ta.value); items.forEach((it, i) => it.k = s.k[i] ?? it.k); split = true; } } catch { ta.value = SAMPLE; }

// ── 비단에 찍기
const C = { d: ['#ffe23d', '#0c1a86'], t: ['#1c36dc', '#fff'], q: ['#ff9fd2', '#5a0f3c'] }; let S, box, cur = 'a';
function print(s, tall) {
  const w = tall ? 1500 : 1900, h = tall ? 1200 : 1500, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), L = split ? items : ta.value.split('\n').map(v => ({ say: v.replace(/^\s*[^:：\s]{1,8}\s*[:：]\s*/, ''), k: '' })).filter(v => v.say.trim()); let px = 190, rows;
  for (; px > 34; px *= .94) { x.font = `800 ${px}px SUITs, SUITfull, sans-serif`; rows = []; for (const l of L) { let r = ''; for (const wd of l.say.split(/\s+/)) { if (r && x.measureText(r + ' ' + wd).width > w - px * .5) { rows.push([r, l.k]); r = wd; } else r = r ? r + ' ' + wd : wd; } rows.push([r, l.k]); } if (rows.length * px * 1.42 <= h && rows.every(r => x.measureText(r[0]).width <= w - px * .4)) break; }
  const lh = px * 1.42, y0 = Math.max(0, (h - rows.length * lh) / 2); x.textBaseline = 'middle'; rows.forEach(([t, k], i) => { const y = y0 + (i + .5) * lh; if (k) { x.fillStyle = C[k][0]; x.fillRect(0, y - lh * .5, x.measureText(t).width + px * .4, lh + 1); } x.fillStyle = k ? C[k][1] : '#2b46e2'; x.fillText(t, px * .2, y + px * .03); }); return c;
}
let mixT = 0; const hero = window.__scene = new Scene($('#silk'), {
  async prepare(s, f, tall) { S = s; this.t = tall; const c = print(s, tall); s.setImage('a', c); s.setImage('b', c); box = tall ? [0, .82, 1.36, 1.36 * .8] : [.70, -.02, 1.42, 1.42 * 1500 / 1900]; this.L = { ...base(f), ...dye('paper'), exp: 1.3, fill: [.10, .105, .14], wave: [2.7, .9], squeeze: [.945, 1.01], b0: box, b1: box }; },
  look() { mixT = this.run ? Math.max(0, mixT - .045) : 0; if (hero.tall) { const as = hero.c.width / hero.c.height || .5, half = 1.46 * Math.min(1, .5 / as); this.L.b0[1] = this.L.b1[1] = .93 * half - .54; } return { ...this.L, press: .8, pa: [1 - mixT, mixT], n0: cur, n1: cur === 'a' ? 'b' : 'a' }; } });
let tm; const reprint = (d = 160) => { clearTimeout(tm); tm = setTimeout(() => { if (!hero.live) return; cur = cur === 'a' ? 'b' : 'a'; S.setImage(cur, print(S, hero.tall)); mixT = 1; if (!hero.run) hero.once(4); }, d); };
if (!calm.reduced) hero.start().then(() => reprint(0));

// ── 나눈 결과
const esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function draw() { res.hidden = !split; if (!split) return;
  $('#cols').innerHTML = KS.map(k => { const g = items.filter(i => i.k === k); return `<section class="${{ d: "cd", t: "cw", q: "cq" }[k] || "cn"}"><h3>${NAMES[k]}<span>${g.length}</span></h3><ul>${g.map(i => `<li data-i="${i.id}"><b>${esc(i.say)}</b><div><span>${esc([i.who, i.k === 't' ? i.due && i.due + (/(까지)/.test(i.say) ? '까지' : '') : ''].filter(Boolean).join(', ')) || '&nbsp;'}</span><label><span class="sr">${esc(i.say)} 옮기기</span><select>${KS.map(o => `<option value="${o}"${o === k ? ' selected' : ''}>${NAMES[o]}</option>`).join('')}</select></label></div></li>`).join('') || '<li class="none">없습니다</li>'}</ul></section>`; }).join(''); }
$('#cols').addEventListener('change', e => { const id = +e.target.closest('li').dataset.i, it = items[id]; it.k = e.target.value; draw(); save(); reprint(0); const s = $(`#cols li[data-i="${id}"] select`); s.focus(); if (!calm.on) s.closest('li').animate([{ opacity: 0, transform: 'translateY(-18px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)' }); say(`${NAMES[it.k]}로 옮겼습니다.`); });
$('#form').addEventListener('submit', e => { e.preventDefault(); if (!ta.value.trim()) { err.textContent = '한 줄이라도 적어 주세요.'; ta.setAttribute('aria-invalid', 'true'); ta.focus(); return; } err.textContent = ''; ta.removeAttribute('aria-invalid'); items = parse(ta.value); split = true; draw(); save(); reprint(0); const n = k => items.filter(i => i.k === k).length; say(`결정 ${n('d')}, 할 일 ${n('t')}, 질문 ${n('q')}개로 나눴습니다.`); setTimeout(() => { res.scrollIntoView({ behavior: calm.on ? 'auto' : 'smooth' }); $('#resT').focus({ preventScroll: true }); }, calm.on ? 0 : 1500); });
ta.addEventListener('input', () => { err.textContent = ''; ta.removeAttribute('aria-invalid'); split = false; draw(); reprint(); save(); });
$('.clear').onclick = () => { ta.value = ''; split = false; draw(); reprint(0); save(); ta.focus(); }; $('.sample').onclick = () => { ta.value = SAMPLE; split = false; draw(); reprint(0); save(); };
const text = () => ['d', 't', 'q'].map(k => NAMES[k] + '\n' + (items.filter(i => i.k === k).map(i => `- ${i.say}${i.who ? ` (${i.who})` : ''}`).join('\n') || '- 없음')).join('\n\n');
$('#copy').onclick = async e => { const b = e.currentTarget; await copy(text(), '복사했습니다.'); b.textContent = '복사했습니다'; setTimeout(() => b.textContent = '정리한 글 복사', 1800); };
$('#down').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + text()], { type: 'text/plain;charset=utf-8' })); a.download = '회의 정리.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); say('파일로 저장했습니다.'); };
draw();

// ── 샘플 회의 전문
const f = { k: 'all', who: '', q: '' }, list = $('#talk'), cnt = $('.cnt');
$('#who').innerHTML = `<option value="">모두</option>` + meeting.people.map(p => `<option>${p}</option>`).join('');
function full() { const g = lines.filter(l => (f.k === 'all' || l.k === f.k) && (!f.who || l.who === f.who) && (!f.q || (l.say + l.note).includes(f.q))); cnt.textContent = g.length === lines.length ? `모두 ${lines.length}마디` : `${g.length}마디`; const hi = t => { const s = esc(t); return f.q ? s.replaceAll(esc(f.q), m => `<em>${m}</em>`) : s; };
  list.innerHTML = g.map(l => `<li class="t${l.k || 'n'}${l.k ? ` kept v${l.id % 3 + 1}` : ''}"><span>${l.at}</span><span>${l.who}</span><p>${hi(l.say)}</p>${l.k ? `<a href="../${{ d: 'decision', t: 'task', q: 'question' }[l.k]}/#l${l.id}">${KIND[l.k].name}</a>` : ''}</li>`).join('') || '<li class="nil">그런 말은 없었습니다. 다른 낱말로 찾아보세요.</li>'; }
document.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { f.k = b.dataset.k; document.querySelectorAll('[data-k]').forEach(x => x.setAttribute('aria-pressed', x === b)); full(); }); $('#who').onchange = e => { f.who = e.target.value; full(); }; $('#find').oninput = e => { f.q = e.target.value.trim(); full(); }; full(); tones(() => false);
