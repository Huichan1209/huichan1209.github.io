import Lenis from 'lenis';
import { Stage, T, mobile } from './stage.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches, won = n => n.toLocaleString('ko-KR') + '원', hm = m => (m >= 60 ? Math.floor(m / 60) + '시간' : '') + (m % 60 ? (m >= 60 ? ' ' : '') + m % 60 + '분' : '');

let lenis = null, calm = reduced, st = null;

/* ---------- price list */
const FIN = { syrup: { n: '시럽', p: 1500, m: 3, c: ['라일락', '산딸기', '물빛'] }, pearl: { n: '진주', p: 2000, m: 3, c: ['흰 진주', '복숭아', '잿빛'] }, chrome: { n: '크롬', p: 3000, m: 4, c: ['은빛', '자개', '장미'] }, matte: { n: '무광', p: 1000, m: 2, c: ['안개', '연보라', '와인'] }, magnet: { n: '자석', p: 3000, m: 4, c: ['밤바다', '보랏빛', '버건디'] } };
const BASE = { p: 45000, m: 60 }, OFF = { p: 10000, m: 25 }, CARE = { p: 35000, m: 45 };
const FINGER = ['새끼', '약지', '중지', '검지', '엄지'];
const SETS = { fog: { n: '새벽안개', d: '진주와 시럽을 번갈아 올린, 가장 옅은 세트', c: ['pearl-0', 'syrup-0', 'pearl-1', 'syrup-2', 'pearl-0'] }, wave: { n: '은물결', d: '열 손가락 모두 크롬. 움직일 때마다 색이 흐릅니다', c: ['chrome-1', 'chrome-0', 'chrome-2', 'chrome-1', 'chrome-0'] }, night: { n: '밤바다', d: '자석으로 모은 빛이 손끝마다 하나씩', c: ['magnet-1', 'magnet-0', 'magnet-1', 'magnet-2', 'magnet-0'] }, stone: { n: '조약돌', d: '반짝임 없이 색만 남긴 무광 세트', c: ['matte-1', 'matte-0', 'matte-2', 'matte-0', 'matte-1'] } };
const fin = l => FIN[l.split('-')[0]], label = l => l === 'none' ? '맑은 손톱' : `${fin(l).n} ${fin(l).c[+l.split('-')[1]]}`;
const price = N => N.reduce((a, l) => l === 'none' ? a : a + fin(l).p, BASE.p), mins = N => Math.ceil(N.reduce((a, l) => l === 'none' ? a : a + fin(l).m, BASE.m) / 5) * 5;
$$('.setlist li').forEach(li => { const s = SETS[li.dataset.set], N = [...s.c, ...s.c]; $('.sdesc', li).textContent = s.d; $('.won', li).textContent = `${won(price(N))}, ${hm(mins(N))}`; });

/* ---------- hands: ten nails in one picture of raked sand; x, y, turn, width, height as measured in the render */
const N10 = [[0.0634,0.5563,-17,0.0634,0.1977],[0.1535,0.4617,-7,0.0754,0.2351],[0.2479,0.4256,0,0.081,0.2527],[0.3415,0.4685,8,0.0754,0.2351],[0.4352,0.6127,27,0.0873,0.2725],[0.5648,0.6127,-27,0.0873,0.2725],[0.6585,0.4685,-8,0.0754,0.2351],[0.7521,0.4256,0,0.081,0.2527],[0.8465,0.4617,7,0.0754,0.2351],[0.9366,0.5563,17,0.0634,0.1977]];
const pos = i => { const [x, y, r, w, h] = N10[i < 5 ? i : 14 - i]; return { x, y, r, w, h }; };
const plate = l => `media/sand/${l}.webp`;
let nails = Array(10).fill('none'), brush = 'chrome-1', off = false, care = false, day = null, slot = null;
const SIDE = ['왼손', '오른손'];
const handHTML = side => `<div class="hand ${side ? 'r' : 'l'}" role="group" aria-label="${SIDE[side]}"><div class="flip"><picture><source media="(max-width:699px)" srcset="media/sand/base-m.webp"><img src="media/sand/base.webp" alt="" loading="lazy" width="1920" height="1200"></picture>${[0, 1, 2, 3, 4].map(k => { const i = side * 5 + k, m = `url(media/sand/k${i < 5 ? i : 14 - i}.webp)`; return `<div class="lay" data-lay="${i}" style="-webkit-mask-image:${m};mask-image:${m}"></div>`; }).join('')}${(side ? [4, 3, 2, 1, 0] : [0, 1, 2, 3, 4]).map(k => { const i = side * 5 + k, p = pos(i); return `<button class="nail" type="button" data-i="${i}" data-n="${FINGER[k]}" style="left:${p.x * 100}%;top:${p.y * 100}%;width:${p.w * 100}%;height:${p.h * 100}%;--r:${p.r}deg"></button>`; }).join('')}</div></div>`;
$('#hands').innerHTML = handHTML(0) + handHTML(1); $('#ten').innerHTML = nails.map((_, i) => `<i data-ten="${i}"></i>`).join('');
const swAt = (el, l) => { const n = l === 'none' ? 15 : Object.keys(FIN).indexOf(l.split('-')[0]) * 3 + +l.split('-')[1]; el.style.backgroundImage = 'url(media/sw.webp)'; el.style.backgroundSize = '1600% 100%'; el.style.backgroundPosition = `${n / 15 * 100}% 0`; };
let swReady = false; const mirror = () => { if (swReady) [0, 1, 2, 3, 4, 9, 8, 7, 6, 5].forEach((n, i) => swAt($(`[data-ten="${i}"]`), nails[n])); };
const cache = {}; const need = l => cache[l] ||= new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = plate(l); });
async function paint(i, l, delay = 0) {
  nails[i] = l; const lay = $(`#hands [data-lay="${i}"]`), p = pos(i), token = lay.tk = (lay.tk || 0) + 1; name(i);
  if (l === 'none') { const a = lay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduced ? 0 : 500, delay, fill: 'forwards' }); a.onfinish = () => { if (lay.tk === token) { lay.style.backgroundImage = ''; lay.innerHTML = ''; a.cancel(); } }; return; }
  await need(l); if (lay.tk !== token) return;
  const c = document.createElement('div'); c.style.cssText = `position:absolute;inset:0;background:url(${plate(l)}) 0 0/100% 100%`; lay.append(c); lay.getAnimations().forEach(a => a.cancel());
  const top = (p.y - p.h * .62) * 100, bot = (1 - p.y - p.h * .62) * 100; const cut = t => `polygon(0 ${100 - bot - (100 - bot - top) * t}%,${p.x * 100}% ${100 - bot - (100 - bot - top) * t - (t > 0 && t < 1 ? 3 : 0)}%,100% ${100 - bot - (100 - bot - top) * t}%,100% 100%,0 100%)`;
  const a = c.animate([{ clipPath: cut(0) }, { clipPath: cut(.5) }, { clipPath: cut(1) }], { duration: reduced ? 0 : 760, delay, easing: 'cubic-bezier(.5,.05,.2,1)', fill: 'both' }); a.onfinish = () => { while (lay.firstChild !== c && lay.firstChild) lay.firstChild.remove(); a.cancel(); };
}
const name = i => $(`.nail[data-i="${i}"]`).setAttribute('aria-label', `${SIDE[+(i > 4)]} ${FINGER[i % 5]}, 지금 ${label(nails[i])}`);
nails.forEach((_, i) => name(i));
$('#hands').addEventListener('click', e => { const b = e.target.closest('.nail'); if (!b) return; const i = +b.dataset.i; care = false; touched = true; paint(i, nails[i] === brush ? 'none' : brush); bill(); });
$('#shades').innerHTML = Object.entries(FIN).map(([k, f]) => `<div class="fin"><b>${f.n}</b>${f.c.map((c, j) => `<button class="sw" type="button" role="radio" aria-checked="${k + '-' + j === brush}" tabindex="${k + '-' + j === brush ? 0 : -1}" data-l="${k}-${j}" aria-label="${f.n} ${c}, 한 손가락 ${won(f.p)}" title="${f.n} ${c}"><i data-bg="${k}-${j}"></i></button>`).join('')}</div>`).join('');
const pick = (l, focus) => { brush = l; $$('.sw').forEach(b => { const on = b.dataset.l === l; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); if (on && mobile) { const s = $('#shades'); s.scrollTo({ left: b.closest('.fin').offsetLeft - s.clientWidth / 2 + 80, behavior: 'smooth' }); } }); $('#bsay').textContent = `${label(l)}. 이제 손톱을 누르세요. 한 번 더 누르면 지워집니다.`; need(l); };
$('#shades').addEventListener('click', e => { const b = e.target.closest('.sw'); if (b) pick(b.dataset.l); });
const arrows = (box, sel, on) => box.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; const L = $$(sel, box).filter(b => !b.disabled); const i = L.indexOf(document.activeElement); if (i < 0) return; e.preventDefault(); on(L[(i + d + L.length) % L.length]); });
arrows($('#shades'), '.sw', b => pick(b.dataset.l, true));
const all = (f) => { care = false; touched = true; nails.forEach((_, i) => paint(i, f(i), reduced ? 0 : (i > 4 ? 9 - (i - 5) - 0 : i) * 55)); bill(); };
$('#fill').onclick = () => all(() => brush); $('#wipe').onclick = () => all(() => 'none');
$('#quick').innerHTML = Object.entries(SETS).map(([k, s]) => `<button class="line" type="button" data-load="${k}">${s.n}</button>`).join('');
document.addEventListener('click', e => { const b = e.target.closest('[data-load]'); if (!b) return; touched = true; const k = b.dataset.load; $('#bsay').textContent = `${SETS[k].n} 세트를 올렸습니다. 바꾸고 싶은 손톱만 다시 칠하세요.`; if (b.tagName === 'A') setTimeout(() => all(i => SETS[k].c[i % 5]), 900); else all(i => SETS[k].c[i % 5]); });
$('[data-care]').addEventListener('click', () => { care = true; touched = true; nails.forEach((_, i) => paint(i, 'none')); bill(); });

/* ---------- time */
const today = new Date(); today.setHours(0, 0, 0, 0); const WD = '일월화수목금토', OPEN = 11 * 60, CLOSE = 21 * 60;
/* how far the moon stands from the sun that evening, in degrees: 0 new, 90 half lit on the right, 180 full */
function elong(date) { const t = (date / 864e5 + 2440587.5 - 2451545) / 36525, r = Math.PI / 180, D = 297.8501921 + 445267.1114034 * t, M = 357.5291092 + 35999.0502909 * t, m = 134.9633964 + 477198.8675055 * t; const e = D + 6.289 * Math.sin(m * r) - 2.1 * Math.sin(M * r) + 1.274 * Math.sin((2 * D - m) * r) + .658 * Math.sin(2 * D * r) + .214 * Math.sin(2 * m * r) + .11 * Math.sin(D * r); return ((e % 360) + 360) % 360; }
const phaseName = a => a < 9 || a > 351 ? '달이 숨는 밤' : a < 66 ? '초승달' : a < 100 ? '상현달' : a < 168 ? '차오르는 달' : a < 192 ? '보름달' : a < 258 ? '기우는 달' : a < 290 ? '하현달' : '그믐달';
const rnd = n => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
const DAYS = Array.from({ length: mobile ? 12 : 12 }, (_, i) => { const d = new Date(today); d.setDate(d.getDate() + i + 1); const k = Math.floor(d / 864e5), busy = []; let t = OPEN + Math.floor(rnd(k) * 4) * 30; while (t < CLOSE - 60) { const len = 60 + Math.floor(rnd(k + t) * 5) * 30; if (rnd(k * 3 + t) > (d.getDay() % 6 ? .52 : .22)) busy.push([t, Math.min(CLOSE, t + len)]); t += len + 30; } return { d, m: elong(new Date(+d + 21 * 36e5)), shut: d.getDay() === 1, busy }; });
const total = () => care ? { p: CARE.p, m: CARE.m } : { p: price(nails) + (off ? OFF.p : 0), m: mins(nails) + (off ? OFF.m : 0) };
const free = (D, m) => { const o = []; for (let t = OPEN; t <= CLOSE - 60; t += 30) o.push([t, t + m <= CLOSE && !D.busy.some(([a, b]) => t < b && t + m > a)]); return o; };
const hhmm = t => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`, dn = d => `${d.getMonth() + 1}월 ${d.getDate()}일 ${WD[d.getDay()]}요일`;
$('#days').innerHTML = DAYS.map((D, i) => `<button type="button" class="day" role="radio" aria-checked="false" data-d="${i}" ${D.shut ? 'disabled' : ''} aria-label="${dn(D.d)}, ${phaseName(D.m)}${D.shut ? ', 쉬는 날' : ''}"><canvas width="96" height="96" aria-hidden="true"></canvas><b>${D.d.getDate()}</b>${D.shut ? '쉼' : WD[D.d.getDay()]}</button>`).join('');
let touched = false;
/* ---------- the moon of that night. The film draws the big one; the small ones and the still page are shaded here from the same maps */
const MOON = { a: null, t0: 0, from: 0, to: 0 }; let maps = null;
function moonTo(a) {
  if (MOON.a === null) MOON.a = MOON.from = MOON.to = a;
  else if (MOON.to % 360 !== a) { MOON.from = MOON.a; MOON.to = MOON.from + ((a - MOON.from) % 360 + 540) % 360 - 180; MOON.t0 = performance.now(); if (!st || calm) MOON.a = MOON.to; }
  if (!st) still();
}
function shade(cv, a) {
  if (!maps) return; const n = cv.width, L = maps[n], c = cv.getContext('2d'), o = c.createImageData(n, n), r = a * Math.PI / 180, lx = Math.sin(r) * .97, ly = Math.sin(r) * .22, lz = -Math.cos(r);
  for (let i = 0; i < n * n; i++) {
    const x = (i % n + .5) / n * 2 - 1, y = (Math.floor(i / n) + .5) / n * 2 - 1, q = Math.hypot(x, y), al = cl((.985 - q) * n / 2); if (!al) continue;
    const j = i * 4, d = (L.n[j] / 127.5 - 1) * lx + (L.n[j + 1] / 127.5 - 1) * ly + (L.n[j + 2] / 127.5 - 1) * lz, k = Math.pow(L.c[j] / 255, 1.2) * 1.5, l = Math.pow(cl(d * 1.15), n < 200 ? .5 : .62) * k * (n < 200 ? 1.35 : 1), e = (n < 200 ? .15 : .10) * k + (n < 200 ? .13 : .05) * q * q;
    o.data[j] = 255 * cl(l * .98 + e * .75); o.data[j + 1] = 255 * cl(l * .95 + e * .68); o.data[j + 2] = 255 * cl(l * 1.02 + e * 1.5); o.data[j + 3] = 255 * al;
  }
  c.putImageData(o, 0, 0);
}
const still = () => { if (maps?.[640] && MOON.a !== null) shade($('#mooncv'), MOON.a); };
async function loadMoon() {
  const im = s => new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = x; i.src = s; }), [n, c] = await Promise.all([im('media/moon-n-m.webp'), im('media/moon-c-m.webp')]); maps = {};
  for (const s of st ? [96] : [96, 640]) { const g = Object.assign(document.createElement('canvas'), { width: s, height: s }).getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; const get = i => { g.drawImage(i, 0, 0, s, s); return g.getImageData(0, 0, s, s).data; }; maps[s] = { n: get(n), c: get(c) }; }
  $$('.day canvas').forEach((c, i) => shade(c, DAYS[i].m)); if (!st) still();
}
new IntersectionObserver((es, o) => { if (es.some(x => x.isIntersecting)) { o.disconnect(); loadMoon().catch(() => {}); } }, { rootMargin: '1400px' }).observe($('#when'));
function bill(msg) {
  mirror();
  const t = total(), cnt = {}; nails.forEach(l => { if (l !== 'none') cnt[l.split('-')[0]] = (cnt[l.split('-')[0]] || 0) + 1; });
  const L = care ? [['손 케어와 오일', won(CARE.p)]] : [['손 정리와 맑은 젤', won(BASE.p)], ...Object.entries(cnt).map(([k, n]) => [`${FIN[k].n} ${n}개`, won(FIN[k].p * n)]), ...(off ? [['젤 지우기', won(OFF.p)]] : [])];
  $('#bill').innerHTML = L.map(([a, b]) => `<li><span>${a}</span><span>${b}</span></li>`).join(''); $('#mins').textContent = hm(t.m); $('#total').textContent = won(t.p);
  const D = DAYS[day], S = free(D, t.m); if (slot !== null && !S.find(s => s[0] === slot)?.[1]) { slot = null; msg = '시간이 길어져 고르신 자리에 들어가지 않습니다. 다시 골라 주세요.'; }
  const n = S.filter(s => s[1]).length; $('#fit').textContent = msg || (n ? `${dn(D.d)}, ${hm(t.m)}이 이어서 비는 시간만 열려 있습니다.` : `${dn(D.d)}에는 ${hm(t.m)}이 이어서 비는 자리가 없습니다. 다른 날을 골라 주세요.`);
  $('#slots').innerHTML = S.map(([m, ok]) => `<button class="slot" type="button" role="radio" data-t="${m}" aria-checked="${m === slot}" ${ok ? '' : 'disabled'} aria-label="${hhmm(m)}${ok ? '' : ', 시간이 모자라거나 예약됨'}">${hhmm(m)}</button>`).join('');
  $$('.day').forEach((b, i) => { b.setAttribute('aria-checked', i === day); b.tabIndex = i === day ? 0 : -1; }); $('#phase').textContent = `${WD[D.d.getDay()]}요일 밤, ${phaseName(D.m)}`; moonTo(D.m); $('#send').textContent = slot === null ? '시간을 골라 주세요' : `${DAYS[day].d.getMonth() + 1}월 ${DAYS[day].d.getDate()}일 ${hhmm(slot)} 예약하기`;
}
day = DAYS.findIndex(D => !D.shut && free(D, 60).some(s => s[1]));
$('#days').addEventListener('click', e => { const b = e.target.closest('.day'); if (b) { day = +b.dataset.d; slot = null; bill(); } });
$('#slots').addEventListener('click', e => { const b = e.target.closest('.slot'); if (b) { slot = +b.dataset.t; const i = slot; bill(); $('#err').textContent = ''; $(`.slot[data-t="${i}"]`)?.focus({ preventScroll: true }); } });
arrows($('#days'), '.day', b => b.focus()); arrows($('#slots'), '.slot', b => b.focus());
$('#off').onchange = e => { off = e.target.checked; care = false; bill(); };
$$('#nm,#ph').forEach(i => i.addEventListener('input', () => { i.removeAttribute('aria-invalid'); $('#err').textContent = ''; }));
$('#ph').addEventListener('input', e => { const d = e.target.value.replace(/\D/g, '').slice(0, 11); e.target.value = d.length > 7 ? `${d.slice(0, 3)}-${d.slice(3, d.length - 4)}-${d.slice(-4)}` : d.length > 3 ? `${d.slice(0, 3)}-${d.slice(3)}` : d; });
$('#form').addEventListener('submit', e => {
  e.preventDefault(); const nm = $('#nm'), ph = $('#ph'); const bad = slot === null ? ['시작 시간을 골라 주세요.', $('.slot:not(:disabled)') || $('.day:not(:disabled)')] : nm.value.trim().length < 2 ? ['이름을 두 글자 이상 적어 주세요.', nm] : !/^01\d-\d{3,4}-\d{4}$/.test(ph.value) ? ['연락처를 010-0000-0000처럼 적어 주세요.', ph] : null;
  nm.setAttribute('aria-invalid', bad?.[1] === nm); ph.setAttribute('aria-invalid', bad?.[1] === ph); $('#err').textContent = bad ? bad[0] : ''; if (bad) return bad[1]?.focus();
  const t = total(), D = DAYS[day], box = $('#done'); box.innerHTML = `<div><h2>${D.d.getDate()}일 ${hhmm(slot).replace(/^0?(\d+):(\d+)$/, (_, a, b) => a + '시' + (b === '00' ? '' : ' ' + b + '분'))}, <br>자리를 비워 둘게요</h2><p>${dn(D.d)} ${hhmm(slot)}부터 ${hhmm(slot + t.m)}까지. ${care ? '손 케어' : [...new Set(nails.filter(l => l !== 'none').map(l => fin(l).n))].join(', ') || '맑은 젤'}, ${won(t.p)}입니다.</p><p>데모라서 실제로 예약되거나 전송된 내용은 없습니다.</p><button type="button" class="line" id="again">다시 고르기</button></div>`;
  $('#form').hidden = true; $('#form').style.display = 'none'; when.dataset.done = 1; box.hidden = false; lenis?.resize(); requestAnimationFrame(() => go('#when')); box.focus({ preventScroll: true });
  $('#again').onclick = () => { box.hidden = true; $('#form').hidden = false; $('#form').style.display = ''; delete when.dataset.done; slot = null; bill(); go('#book'); };
});
bill();
// the first look at the hands paints them once, silver wave from the little finger on
new IntersectionObserver((es, o) => { if (es.some(x => x.isIntersecting)) { o.disconnect(); if (!touched) { all(i => SETS.wave.c[i % 5]); $('#bsay').textContent = '은물결부터 올려 두었습니다. 색을 고르고 손톱을 누르면 바뀝니다.'; } } }, { threshold: .3 }).observe($('#hands'));
// swatches and plates load when the booking scene comes near
new IntersectionObserver((es, o) => { if (es.some(x => x.isIntersecting)) { o.disconnect(); $$('.sw i').forEach(i => swAt(i, i.dataset.bg)); swReady = true; mirror(); need(brush); } }, { rootMargin: '1200px' }).observe($('#book'));

/* ---------- scroll, film */
const cap = $$('.cap[data-cap]'), moon = $('[data-moon]'), sets = $('#sets'), end = $('#end'), stageEl = $('#stage'), lis = $$('.setlist li'), when = $('#when'), moonbox = $('#moonbox');
const go = (id) => { const el = $(id); if (!el) return; const y = id === '#finish' && st ? T.stop[0] * innerHeight + 40 : id === '#sets' && st ? sets.offsetTop + innerHeight * 1.05 : id === '#stage' ? 0 : (id === '#when' ? $(when.dataset.done ? '#done' : '#form') : el).getBoundingClientRect().top + scrollY - (id === '#when' ? innerHeight * (mobile ? .52 : .13) : 0); const far = Math.abs(y - scrollY) > innerHeight * 5; if (lenis && !far) lenis.scrollTo(y, { duration: 1.4 }); else { const jump = () => { lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); frame(); }; if (far && document.startViewTransition && !calm) document.startViewTransition(jump); else jump(); } };
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href') === '#') return; e.preventDefault(); go(a.getAttribute('href')); const el = $(a.getAttribute('href')); if (el && a.classList.contains('skip')) { el.tabIndex = -1; el.focus({ preventScroll: true }); } });
const show = (el, o, y = 0) => { el.style.setProperty('--o', o.toFixed(3)); el.style.setProperty('--v', o > .01 ? 'visible' : 'hidden'); el.style.setProperty('--y', y.toFixed(1) + 'px'); };
let nowSet = -1, lastY = 0;
function frame() {
  if (!st) { root.classList.toggle('paper', scrollY > lastY && scrollY > 400); lastY = scrollY; return; }
  const h = innerHeight, y = scrollY, u = y / h; const s0 = sets.offsetTop / h, sN = lis.length, sEnd = s0 + sets.offsetHeight / h, e0 = end.offsetTop / h; let dark = false;
  const hero = $('[data-hero]'); const ho = 1 - ss(.12, .45, u); hero.style.opacity = ho; hero.style.visibility = ho > .01 ? 'visible' : 'hidden';
  cap.forEach((c, i) => { const a = T.stop[i], b = a + T.hold; show(c, ss(a - .38, a - .06, u) * (1 - ss(b + .04, b + .34, u)), (1 - ss(a - .5, a + .05, u)) * 46 - ss(b, b + .5, u) * 46); });
  const ma = T.moon[0]; show(moon, ss(ma + .42, ma + .8, u) * (1 - ss(T.moon[1] - .55, T.moon[1] - .25, u)), 0);
  if (u < s0 - .02) { st.mode = 'stage'; st.u = u; dark = u > ma - .15 && u < T.moon[1] - .12; }
  else if (u < sEnd - .0) { const p = (u - s0) / 1.0; st.mode = 'sets'; st.sp = cl(p * .98 - .12, 0, sN + .0); // one picture per screen, the last one holds
    const idx = Math.round(cl(st.sp - .5 + .02, -1, sN - 1)); const i = st.sp < .55 ? -1 : cl(Math.floor(st.sp - .7), 0, sN - 1);
    if (i !== nowSet) { nowSet = i; lis.forEach((l, j) => l.classList.toggle('on', j === i)); sets.dataset.now = lis[i]?.dataset.set || ''; } dark = i >= 0 && lis[i].dataset.set === 'night'; layout(); sets.style.setProperty('--so', (1 - ss(sEnd - .95, sEnd - .6, u)).toFixed(3)); }
  else if (y + h > when.offsetTop) { st.mode = 'night'; dark = y > when.offsetTop + h * .30; st.fl = innerWidth < 900 ? ss(e0 - .56, e0 - .12, u) : ss(e0 - .68, e0 - .12, u);
    if (MOON.a !== null && MOON.a !== MOON.to) { const t = cl((performance.now() - MOON.t0) / 1500); MOON.a = t >= 1 ? MOON.to : MOON.from + (MOON.to - MOON.from) * (1 - Math.pow(1 - t, 4)); }
    const b = moonbox.getBoundingClientRect(), e = ss(e0 - .5, e0 + .22, u), w = innerWidth, r = b.width / 2, mx = (p, q) => p + (q - p) * e; // the same moon travels on and hangs over the closing flower
    st.moon = { x: mx(b.left + r, w * (mobile ? .77 : .815)), y: mx(b.top + r, h * (mobile ? .135 : .29)), r: mx(r, mobile ? w * .125 : h * .15), a: MOON.a || 0, l: ss(when.offsetTop / h - .75, when.offsetTop / h - .1, u) };
  } else st.mode = 'off';
  if (y + h < sets.offsetTop) { if (nowSet !== -1) { nowSet = -1; lis.forEach(l => l.classList.remove('on')); } }
  const paper = u > sEnd + .25 && y < e0 * h - 60 && y > lastY - 1; root.classList.toggle('paper', (paper && !(y < lastY - 2)) || Math.abs(y - document.getElementById('book').offsetTop) < (innerWidth < 700 ? 90 : 130)); root.classList.toggle('dark', dark);
  const ep = $('.epin'), eo = ss(e0 * h - h * .25, e0 * h + h * .25, y); ep.style.setProperty('--o', st.mode === 'night' ? eo.toFixed(3) : 0); lastY = y;
}
function layout() { const big = mobile ? Math.min(innerWidth * .19, 84) : Math.min(innerWidth * .10, innerHeight * .19), small = mobile ? 19 : 22, gap = mobile ? 12 : 14, b0 = mobile ? 112 : 40; let b = b0; for (let j = lis.length - 1; j >= 0; j--) { const on = j === nowSet, fs = on ? big : small; lis[j].style.setProperty('--fs', fs + 'px'); lis[j].style.setProperty('--b', b + 'px'); b += fs * 1.3 + (on ? gap : gap * .2); } }
$$('.sname').forEach((b, i) => b.addEventListener('click', () => { if (!st) return; const y = sets.offsetTop + innerHeight * (i + 1.14) / .98; lenis ? lenis.scrollTo(y, { duration: 1.6 }) : scrollTo(0, y); }));

const setCalm = v => { calm = v; $('#calm').setAttribute('aria-pressed', v); $('#calm').textContent = v ? '다시 움직이기' : '움직임 멈추기'; if (st) st.calm = v; if (v) { lenis?.destroy(); lenis = null; } else if (!lenis && !reduced) lenis = new Lenis({ lerp: .095, wheelMultiplier: .9 }); };
$('#calm').onclick = () => setCalm(!calm);
(async () => {
  if (!reduced) try { const s = new Stage($('#gl')); s.setKeys = Object.keys(SETS); s.near = { x: 2.95, y: 3.5, e: .9 }; await s.start(); st = window.__st = s; root.classList.add('gl'); layout(); frame(); s.more().catch(e => { window.__e = String(e); console.warn(e); }); } catch (e) { st = null; root.classList.remove('gl'); }
  setCalm(reduced); if (reduced) $('#calm').hidden = true; if (!st) { $('.bud img').src = 'media/open.webp'; $('.bud source').srcset = 'media/open-m.webp'; }
  const raf = t => { lenis?.raf(t); if (st) frame(); requestAnimationFrame(raf); }; requestAnimationFrame(raf); if (!st) addEventListener('scroll', frame, { passive: true });
  if (location.hash && $(location.hash)) go(location.hash);
})();
