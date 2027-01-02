import { makeStage, tall } from './stage.js';
import { mountQuote } from './quote.js';
import { mountField } from './field.js';
import { mountDoors } from './doors.js';
import { menu, stored } from './shell.js';
const quoteEl = document.querySelector('#quote'), $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

// ---- the reel: lengths in screens ----
const REEL = [['hero', .25], ['walk', 2.5], ['unf', 2.0], ['rest', .7]]; const N = 5;
for (let i = 0; i < N; i++) REEL.push(['fold', .75, i], ['hold', i === N - 1 ? 1.1 : .7, i]);
let at = 0; const cuts = REEL.map(([seg, l, i]) => { const c = { seg, i, a: at, b: at += l }; return c; }); const LONG = at;
const cut = (seg, i) => cuts.find(c => c.seg === seg && c.i === i);
const stageEl = $('#stage'), caps = Object.fromEntries($$('.cap').map(c => [c.dataset.cap, c])); const TYPES = ['mail', 'tuck', 'rigid', 'gable', 'edge'];
let stage = null, lenis = null, calm = reduced || stored;

function goFlat() { root.classList.add('flat'); stageEl.style.height = ''; root.classList.remove('lit'); for (const a of ['#types', '#board']) $(a).style.top = ''; stage = null; }
if (!reduced) try { stage = makeStage($('#film'), () => root.classList.add('lit')); } catch (e) { stage = null; }
if (!stage) goFlat(); else {
  stageEl.style.height = `${(LONG + 2) * 100}vh`; if (CSS.supports('height', '1svh')) stageEl.style.height = `${(LONG + 2) * 100}svh`;
  const place = () => { $('#types').style.top = `${(cut('hold', 0).a + .12) / (LONG + 2) * 100}%`; $('#board').style.top = `${(cut('hold', 4).a + .12) / (LONG + 2) * 100}%`; }; place();
}

const show = (el, k, rise = 0) => { if (!el) return; const on = k > .01; el.style.opacity = k; el.style.visibility = on ? 'visible' : 'hidden'; const t = el.querySelector('.txt') || el; t.style.transform = rise ? `translate3d(0,${rise * (1 - k)}px,0)` : ''; el.classList.toggle('live', k > .5); };
let tone = '';
const setTone = t => { if (t !== tone) { tone = t; root.dataset.tone = t; } };
function marks() { const s = stage; if (!s) return; $$('.marks li').forEach(li => { const [x, y] = s.where(+(tall ? li.dataset.mu : li.dataset.u), +(tall ? li.dataset.mv : li.dataset.v), tall ? 600 / 1040 : 1.6); li.style.left = x + 'px'; li.style.top = y + 'px'; }); }

function frame() {
  const vh = innerHeight; root.classList.toggle('past', scrollY > vh * .6); { const qt = quoteEl.getBoundingClientRect().top; root.classList.toggle('gone', (qt < -40 && $('#night').getBoundingClientRect().top > 8) || (tall && stage && qt > 0 && scrollY - stageEl.offsetTop > (cut('fold', 0).a + .3) * vh)); const hr = $('#hundred').getBoundingClientRect(); root.classList.toggle('free', (tall && quoteEl.getBoundingClientRect().bottom > vh * .55) || (hr.top <= 0 && hr.bottom >= vh - 60)); }
  if (stage) {
    const h = stage.H || vh, y = clamp((scrollY - stageEl.offsetTop) / h, 0, LONG - .0001); const c = cuts.find(c => y < c.b) || cuts.at(-1), p = (y - c.a) / (c.b - c.a);
    if (scrollY < stageEl.offsetTop + stageEl.offsetHeight) stage.set({ seg: c.seg === 'rest' ? 'unf' : c.seg, p: c.seg === 'rest' ? 1 : p, i: c.i });
    if (y > .3) stage.skip();
    const w = cut('walk'), u = cut('unf'), r = cut('rest'), f0 = cut('fold', 0);
    show(caps.hero, 1 - ss(.05, .42, y)); show(caps.inside, ss(w.b - .38, w.b - .10, y) * (1 - ss(u.a + .22, u.a + .5, y)));
    show(caps.flat, ss(u.b - .45, u.b - .05, y) * (1 - ss(f0.a, f0.a + .14, y)), 26);
    TYPES.forEach((t, i) => { const f = cut('fold', i), n = cut('fold', i + 1); show(caps[t], ss(f.b - .20, f.b + .05, y) * (n ? 1 - ss(n.a, n.a + .14, y) : 1), 26); });
    if (scrollY < stageEl.offsetTop + stageEl.offsetHeight - vh * .5) setTone(y > w.b - .55 && y < u.a + .75 ? 'light' : 'dark');
  }
  // the board: the picture glides, and dusk falls over the last street
  for (const f of late) f(vh);
}
const late = [];

// ---- boards ----
const BOARDS = [
  { k: 'sc', n: 'SC마닐라', t: '0.4 mm', d: '표면이 매끈해 인쇄가 곱습니다. 화장품과 비누 단상자에 씁니다.' },
  { k: 'e', n: 'E골', t: '1.5 mm', d: '골이 잘아 상자 모서리가 날렵합니다. 가벼운 택배 상자에 맞습니다.' },
  { k: 'b', n: 'B골', t: '3 mm', d: '눌러도 잘 버팁니다. 유리병이나 도자기처럼 깨지는 물건에 권합니다.' },
  { k: 'eb', n: 'EB골', t: '4.5 mm', d: 'E골과 B골을 겹쳤습니다. 무거운 물건을 멀리 보낼 때 씁니다.' },
];
{
  const ul = $('#blist'), box = $('.cap.board'); ul.innerHTML = BOARDS.map(b => `<li><button type="button" data-b="${b.k}" aria-pressed="false"><b>${b.n}</b><i>${b.t}</i></button><p>${b.d}</p></li>`).join('');
  const pick = k => { stage?.board(BOARDS.findIndex(b => b.k === k)); $$('button', ul).forEach(b => { const on = b.dataset.b === k; b.setAttribute('aria-pressed', on); b.parentElement.classList.toggle('on', on); }); };
  ul.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(b.dataset.b); }); ul.addEventListener('pointerover', e => { const b = e.target.closest('button'); if (b && e.pointerType === 'mouse') pick(b.dataset.b); }); pick('e');
 }

const quote = mountQuote({ el: quoteEl, calm: () => calm, reduced, near: f => { let did = 0; const go = () => { if (did++) return; o.disconnect(); f(); }, o = new IntersectionObserver(e => { if (e[e.length - 1].isIntersecting) go(); }, { rootMargin: '900px' }); o.observe(quoteEl); addEventListener('load', () => setTimeout(() => (window.requestIdleCallback || setTimeout)(go), 4200)); } });
$$('[data-pick]').forEach(a => a.addEventListener('click', () => quote.pick(a.dataset.pick)));
$('[data-qty]').addEventListener('click', e => quote.qty(+e.currentTarget.dataset.qty));
late.push(mountField($('#hundred'), { reduced, calm: () => calm, tall: matchMedia('(max-aspect-ratio:2/3)').matches }));
late.push(vh => { const r = $('#quote').getBoundingClientRect(); if (r.top < vh * .5 && r.bottom > vh * .5) setTone('dark'); });

// ---- questions behind doors ----
mountDoors($('#ask'), { calm: () => calm, reduced }); menu();

// ---- dusk ----
{ const n = $('#night'), img = $('.lamps', n), t = $('.ntxt', n); if (reduced) n.classList.add('flat'); late.push(vh => { const r = n.getBoundingClientRect(); if (r.top > vh || !n.offsetHeight) return; const k = reduced ? 1 : clamp(-r.top / Math.max(1, r.height - vh)); img.style.opacity = reduced ? 1 : ss(.05, .72, k); if (!reduced) { const q = ss(.55, .85, k); t.style.opacity = q; t.style.visibility = q > .01 ? 'visible' : 'hidden'; } if (r.top < vh * .5) setTone(reduced || k > .38 ? 'light' : 'dark'); }); }

// ---- motion switch, smooth scroll ----
const btn = $('#calm'); const paintBtn = () => { btn.setAttribute('aria-pressed', calm); btn.textContent = calm ? '움직임 켜기' : '움직임 멈추기'; }; if (reduced) btn.hidden = true; paintBtn();
btn.addEventListener('click', () => { calm = !calm; try { sessionStorage.setItem('calm', calm ? '1' : ''); } catch {} paintBtn(); stage?.calm(calm); quote.calm(calm); if (calm) { lenis?.destroy(); lenis = null; } else smooth(); });
async function smooth() { if (reduced || calm || lenis) return; try { const { default: Lenis } = await import('lenis'); lenis = new Lenis({ lerp: .095, wheelMultiplier: .95, anchors: true }); const loop = t => { if (!lenis) return; lenis.raf(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop); } catch {} }
addEventListener('scroll', () => requestAnimationFrame(frame), { passive: true }); addEventListener('resize', () => { frame(); marks(); });
if (stage) { if (calm) stage.calm(true); const first = stage.begin(false); const rest = () => { stage.more(); smooth(); }; first.catch(() => goFlat()); (document.readyState === 'complete') ? setTimeout(rest, 700) : addEventListener('load', () => setTimeout(rest, 700)); marks(); }
frame(); document.fonts?.ready.then(marks);
