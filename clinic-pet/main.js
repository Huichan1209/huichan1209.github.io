import Lenis from 'lenis';
import { createStage, T } from './stage.js';
import { createFrond } from './frond.js';
import { initCare } from './care.js';
import { createNight } from './night.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const film = $('#film'), pin = $('.pin'), top = $('.top'), hug = $('#hug'); let st = null, calm = false, lenis = null, last = 0, vis = true, leaf = null;
const root = document.documentElement; if (reduced) root.classList.add('plain');

// words over the film: when each caption is on screen, in screen heights of scroll
const CAPS = { cat: [1.12, 1.5, 2.42, 2.66], dog: [3.0, 3.35, 4.26, 4.5], cost: [4.7, 4.95, 99, 100] }; let caps = [];
const wide = matchMedia('(min-width:900px),(min-aspect-ratio:1/1)');
// the price list stands beside the round window on wide screens and follows below it on phones
function bills() { const f = $('#feeBox'); (wide.matches ? $('#feeIn') : $('#cost')).append(f); $('#cost').classList.toggle('empty', wide.matches); CAPS.cost[0] = wide.matches ? 4.7 : 4.92; CAPS.cost[1] = CAPS.cost[0] + .25; caps = $$('[data-cap]').map(e => ({ e, k: CAPS[e.dataset.cap], rows: [...$$('h2 span', e), ...$$('p,.kg,.fees li', e)] })); }
const hero = $('[data-hero]');
function layers(u) {
  const h = 1 - ss(.10, .42, u); hero.style.opacity = h; hero.style.visibility = h > .01 ? 'visible' : 'hidden'; $('.go', hero).style.transform = h < 1 ? `translateY(${(1 - h) * 24}px)` : '';
  for (const { e, k, rows } of caps) {
    const on = u > k[0] && u < k[3]; e.style.visibility = on ? 'visible' : 'hidden'; if (!on) continue; const out = ss(k[2], k[3], u); e.style.setProperty('--a', ss(k[0], k[1], u) * (1 - out));
    rows.forEach((r, i) => { const d = Math.min(i * .06, .12 + i * .022), a = ss(k[0] + d, k[1] + d, u); r.style.opacity = a * (1 - out); r.style.transform = `translate3d(0,${(1 - a) * 46 - out * 34}px,0)`; });
  }
}
const home = $('#home'), hin = $('.hpin'), book = $('#book'), shots = $('#shots'), win = $('#win'), iris = !reduced; let ly = 0, night = null, ringKey = ''; if (iris) root.classList.add('iris');
const fin = () => $$('.fin').find(e => e.offsetParent) || book;
const bookTop = () => iris ? home.offsetTop + innerHeight - book.offsetHeight : book.offsetTop; // the booking page is sticky, so its own offset moves
if (iris) new ResizeObserver(() => book.style.setProperty('--bt', `${Math.min(0, innerHeight - book.offsetHeight)}px`)).observe(book);
function tone(u) {
  const y = scrollY, hy = home.offsetTop, H = innerHeight, p = iris ? clamp((y - hy) / H) : +(y > hy - 60), sr = shots.getBoundingClientRect(); top.classList.toggle('dark', reduced ? !(y < H - 60 || (sr.top < 40 && sr.bottom > 40) || y > hy - 60) && y > H * 2 - 60 : u > 2.92 && !(sr.top < 40 && sr.bottom > 40) && p < .62);
  // the forest rises over the page like a hill and leaves the same way
  if (iris && sr.top < H && sr.bottom > -H * .3) { const h = Math.min(H, innerWidth) * .22, rt = clamp(sr.top / (H * .55)) * h, rb = clamp((H * 1.02 - sr.bottom) / (H * .5)) * h; shots.style.borderRadius = `50% 50% 50% 50%/${rt}px ${rt}px ${rb}px ${rb}px`; }
  // the header steps aside on the way down and comes back on the way up
  if (Math.abs(y - ly) > 3) { top.classList.toggle('away', y > ly && y > H * .3); ly = y; }
  if (p > .97) top.classList.remove('away');
  if (!iris || y < hy - H * .2) return;
  // the last picture opens like everything else here, through something round: the full stop of the sentence above it
  hin.style.visibility = p > 0 ? 'visible' : 'hidden'; const v = fin().getBoundingClientRect(), w = innerWidth, k = ss(.05, .85, p), x = (v.left + v.width / 2) * (1 - k) + w * .5 * k, cy = clamp(v.top + v.height / 2, 0, H) * (1 - k) + H * .5 * k;
  hin.style.clipPath = p > .99 ? 'none' : `circle(${v.width / 2 + Math.hypot(w / 2, H / 2) * 1.12 * Math.pow(p, 1.9)}px at ${x}px ${cy}px)`;
  if (night) night.S.dusk = 1 - ss(.45, 1, p);
  $('.hin').style.opacity = ss(.62, .95, p);
  if (p > .99) { if (!hug.paused) hug.pause(); } else if (hug.dataset.on && hug.paused && !calm && hug.src) hug.play().catch(() => {});
}
book.addEventListener('focusin', () => { if (iris && scrollY > home.offsetTop + innerHeight * .15) scrollTo({ top: bookTop(), behavior: 'instant' }); });
const vh = () => pin.clientHeight || innerHeight, uNow = () => clamp((scrollY - film.offsetTop) / vh(), 0, T.end);

// the window in the page sits exactly on the window in the film
function ring() { const r = st.A.ring; if (!r) return; const on = st.A.shut > .985, key = [on, innerWidth, pin.clientHeight].join(); if (key === ringKey) return; ringKey = key; const H = pin.clientHeight, R = r[2] * H + 1; win.style.cssText = `width:${R * 2}px;height:${R * 2}px;left:${r[0] * innerWidth - R}px;top:${r[1] * H - R}px`; win.classList.toggle('on', on); }
function heroText() {
  const fs = parseFloat(getComputedStyle($('.hero h1')).fontSize), p = pin.getBoundingClientRect();
  st.drawText($$('.hero h1 span').map(s => { const r = s.getBoundingClientRect(); return { s: s.textContent.replace('?', '').trim(), x: r.left - p.left, y: r.top - p.top + r.height * .5 + fs * .36, size: fs, track: .98 }; }), 'Jua');
}
const holder = e => { const r = pin.getBoundingClientRect(); st.A.px = (e.clientX - r.left) / r.width; st.A.py = (e.clientY - r.top) / r.height; };
async function boot() {
  if (reduced) return;
  try { st = createStage({ canvas: $('#gl'), reduced }); } catch (e) { console.warn(e); st = null; }
  if (!st) { root.classList.add('plain'); bills(); return; }
  await Promise.race([document.fonts.load('80px Jua', '어디가불편하니?'), new Promise(r => setTimeout(r, 2500))]); heroText();
  addEventListener('resize', () => { if (st.size()) heroText(); });
  let ox = 0;
  pin.addEventListener('pointermove', e => {
    holder(e); st.A.touched = 1; st.A.lightHeld = true; const q = st.qm, d = Math.hypot((st.A.px - q.x) * innerWidth / innerHeight, st.A.py - (q.y - q.h * .45));
    if (st.A.u < .3 && d < q.h * .5) st.A.vlean += clamp((st.A.px - ox) * 26, -.9, .9); ox = st.A.px;
  }, { passive: true });
  pin.addEventListener('pointerdown', e => { holder(e); st.A.lightHeld = true; ox = st.A.px; const q = st.qm; if (st.A.u < .3 && Math.abs(st.A.px - q.x) < .14 && Math.abs(st.A.py - q.y + q.h * .4) < q.h * .7) st.kickQ(st.A.px < q.x ? .55 : -.55); }, { passive: true });
  pin.addEventListener('pointerleave', () => { st.A.touched = 0; st.A.lightHeld = false; });
  pin.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') setTimeout(() => { st.A.lightHeld = false; }, 2500); });
  let t0 = 0; const wait = () => { if (st.A.ready) { root.classList.add('gl'); t0 = performance.now() > 1500 ? performance.now() - 2300 : performance.now(); setTimeout(st.loadMore, 900); return; } requestAnimationFrame(wait); };
  st.introAt = () => t0;  st.play(); wait();
}
addEventListener('scroll', () => st?.loadMore(), { once: true, passive: true });
function loop(now) {
  requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; lenis?.raf(now); const u = uNow(); tone(u); if (reduced || !st) return;
  st.A.u = u; const inView = scrollY < film.offsetTop + film.offsetHeight && !document.hidden; st.A.off = !inView;
  const nv = iris && scrollY > home.offsetTop - innerHeight * .1 && !document.hidden; if (nv && !night && st.A.kitReady) { try { night = createNight($('#night'), st); } catch (e) { console.warn(e); } night ||= { S: {}, draw() {} }; night.S.calm = calm; } if (st.A.night !== nv) { st.A.night = nv; st.play(); } if (nv && night) night.draw(dt);
  if (!inView) { if (vis) { st.play(); vis = false; } return; } vis = true; layers(u); ring();
  if (st.introAt?.()) st.A.intro = calm ? 1 : clamp((now - st.introAt()) / 2300); st.play(); st.tick(dt); st.render();
}
const setCalm = v => {
  calm = v; const b = $('#calm'); b.setAttribute('aria-pressed', v); b.textContent = v ? '다시 움직이기' : '움직임 멈추기'; if (st) st.A.calm = v; if (leaf) leaf.calm = v; if (night) night.S.calm = v;
  if (v) { lenis?.destroy(); lenis = null; hug.pause(); } else { if (!lenis && !reduced) lenis = new Lenis({ lerp: .09, wheelMultiplier: .9 }); if (hug.dataset.on) hug.play().catch(() => {}); }
};
$('#calm').addEventListener('click', () => setCalm(!calm)); if (reduced) $('#calm').hidden = true;
function goTo(id) {
  const to = id === '#film' ? 0 : id === '#shots' ? shots.offsetTop : id === '#cost' && !root.classList.contains('plain') ? film.offsetTop + T.end * vh() : id === '#book' ? bookTop() : $(id === '#cost' ? '#costHead' : id).getBoundingClientRect().top + scrollY;
  if (lenis) lenis.scrollTo(to, { duration: 1.6, lock: true }); else scrollTo({ top: to, behavior: 'instant' });
  if (id !== '#film') $(id === '#cost' ? '#kg' : `${id} input,${id} button`)?.focus({ preventScroll: true }); history.replaceState(null, '', id);
}
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); goTo(a.getAttribute('href')); } });
wide.addEventListener('change', bills);
leaf = createFrond($('#leaf'), { reduced }); initCare({ $, $$, leaf, reduced, go: goTo, win }); bills();
new IntersectionObserver(es => { for (const e of es) { if (e.isIntersecting) { hug.dataset.on = 1; if (reduced) return; if (!hug.src) hug.src = 'media/hug.mp4'; if (!calm) hug.play().catch(() => {}); } else { delete hug.dataset.on; hug.pause(); } } }, { rootMargin: '30%' }).observe(hug);
if (!reduced) lenis = new Lenis({ lerp: .09, wheelMultiplier: .9 });
window.__pet = { get st() { return st; }, get night() { return night; }, leaf }; boot(); requestAnimationFrame(loop);
