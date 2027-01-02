const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, lite = innerWidth < 760;
import { booking, SEATS, ZONES, hash } from './book.js';
let calm = false, stage = null, lenis = null;

/* ---------- reservation: a candle for every seat ---------- */
$('#floor').innerHTML = ZONES.map(([z, n]) => `<div class="zone ${z}" data-name="${n}">${SEATS.filter(s => s.z === z).map(s => `<button type="button" class="seat" data-id="${s.id}" aria-pressed="false" style="--dl:-${(hash(s.id) * 3.4).toFixed(2)}s"><span class="gw"></span><span class="wax"></span><span class="fl"></span><span class="rf"><span class="wax"></span><span class="fl"></span></span></button>`).join('')}</div>`).join('');
booking();

/* ---------- addresses: #book, #menu, #drinks and the other scenes, exact even while the page is still growing ---------- */
const LAST = 7.35, AT = { top: 0, drinks: 1.1, grill: 5.08, room: 7.2 };   // where the scenes stand inside the pinned film
const run = () => $('.stage').offsetHeight - innerHeight * 2;
const place = id => { const el = document.getElementById(id); if (!el) return null; if (id in AT && root.classList.contains('film')) return $('.stage').offsetTop + run() * (AT[id] / LAST); return Math.round(el.getBoundingClientRect().top + scrollY); };
let hold = null;
function land(id, ms = 9000) {      // stay on the address until the visitor moves or the page has settled
  const to = place(id); if (to == null) return; history.scrollRestoration = 'manual';
  const fix = () => { const y = place(hold?.id); if (y != null && Math.abs(scrollY - y) > 1) { lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); } };
  hold?.stop(); const ro = new ResizeObserver(fix), t = setTimeout(() => hold?.stop(), ms), ev = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
  hold = { id, fix, stop() { ro.disconnect(); clearTimeout(t); ev.forEach(k => removeEventListener(k, hold.stop)); hold = null; } };
  const mine = hold; mine.stop = () => { ro.disconnect(); clearTimeout(t); ev.forEach(k => removeEventListener(k, mine.stop)); if (hold === mine) hold = null; };
  ev.forEach(k => addEventListener(k, mine.stop, { passive: true })); ro.observe(document.body); ro.observe($('main')); fix();
}
const here = () => decodeURIComponent(location.hash.slice(1));
if (here()) { land(here()); addEventListener('load', () => hold?.fix()); document.fonts?.ready.then(() => hold?.fix()); }
addEventListener('hashchange', () => here() && land(here(), 1500));

/* ---------- films outside the stage: load near, play in view ---------- */
const films = $$('video.film'), inView = new Set();
const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !reduced) { const v = e.target; v.src = `./media/${v.dataset.src}${lite && !('one' in v.dataset) ? '-m' : ''}.mp4`; v.load(); near.unobserve(v); if (inView.has(v) && !calm) v.play().catch(() => {}); } }), { rootMargin: '120% 0px' });
const seen = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { inView.add(v); if (v.src && !calm) v.play().catch(() => {}); } else { inView.delete(v); v.pause(); } }), { rootMargin: '10% 0px' });
films.forEach(v => { near.observe(v); seen.observe(v); });
$('#calm').onclick = e => { calm = !calm; e.currentTarget.setAttribute('aria-pressed', calm); $('#calm span').textContent = calm ? '다시 움직이기' : '움직임 멈추기'; $$('.seat .fl').forEach(f => f.style.animationPlayState = calm ? 'paused' : ''); if (stage) stage.calm = calm; films.forEach(v => calm ? v.pause() : inView.has(v) && v.src && v.play().catch(() => {})); };
if (reduced) $('#calm').hidden = true;

/* ---------- motion ---------- */
const { default: gsap } = await import('gsap'); const { ScrollTrigger } = await import('gsap/ScrollTrigger.js'); gsap.registerPlugin(ScrollTrigger);
const nav = $('#nav'); let lastY = scrollY;
addEventListener('scroll', () => { const y = scrollY; nav.classList.toggle('past', y > innerHeight * .55); if (Math.abs(y - lastY) > 6) { nav.classList.toggle('away', y > lastY && y > innerHeight); lastY = y; } }, { passive: true });

if (!reduced) {
  // the film is pinned from the first paint. until WebGL is ready (or where there is none) the stills dissolve into each other.
  const panels = $$('.panel'), smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const still = p => { const k = Math.min(7, Math.round(p * LAST - .12)); panels.forEach((x, i) => x.classList.toggle('on', i === k)); };
  ScrollTrigger.create({ trigger: '.stage', start: 'top top', end: () => '+=' + run(), onUpdate: s => stage ? stage.progress = s.progress * LAST : still(s.progress), onRefresh: s => stage ? stage.progress = s.progress * LAST : still(s.progress) });
  (async () => {
    try {
      const mod = await import('./stage.js');
      await Promise.race([document.fonts.load('400 200px Diphylleia', '밤의정원붉은벌꿀하이볼장미마가리타숲속티니'), new Promise(r => setTimeout(r, 4000))]);
      // liquid scenes: words drown and surface at the waterline. fire and room: words burn away, then settle in.
      const level = (i, j, w, L, wet) => { const on = w > 0 && w < 1; panels.forEach((p, k) => { const a = k === i, b = k === j && i !== j; p.classList.toggle('on', a && w < .995 || b && w > 0); p.classList.toggle('out', wet && on && a && !b); p.classList.toggle('in', wet && on && b); if (a || b) { const o = wet ? 1 : a ? (i === 7 ? 1 : 1 - smooth(.02, .20, w)) : smooth(.74, .99, w); p.style.setProperty('--o', o); p.style.setProperty('--y', wet ? '0px' : (a ? -1 : 1) * (1 - o) * 34 + 'px'); } }); if (on && wet) { panels[i].style.setProperty('--lv', L * 100 + '%'); panels[j].style.setProperty('--lv', L * 100 + '%'); } };
      const st = mod.createStage({ canvas: $('#gl'), pin: $('.pin'), reduced, onLevel: level }); if (!st) return;
      st.lost = () => { stage = null; root.classList.remove('ready', 'live'); ScrollTrigger.refresh(); };
      st.resize(); await st.shots[0].load(); const p = Math.min(1, Math.max(0, scrollY / run())) * LAST; if (p > 1) await st.near(p);
      await new Promise(r => setTimeout(r, Math.max(0, 1700 - performance.now())));
      stage = st; stage.intro = 1; stage.progress = Math.min(1, Math.max(0, scrollY / run())) * LAST; stage.calm = calm; stage.start(); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('ready'))); setTimeout(() => stage && root.classList.add('live'), 1500);
      new IntersectionObserver(e => { if (stage) stage.visible = e[0].isIntersecting; }).observe($('.stage'));
      let rw = innerWidth, to; addEventListener('resize', () => { clearTimeout(to); to = setTimeout(() => { if (stage && (innerWidth !== rw || !lite)) { rw = innerWidth; stage.resize(); } }, 120); });
    } catch (e) { console.info('정적 화면으로 이어갑니다:', e.message); }
  })();

  const { default: Lenis } = await import('lenis'); lenis = new Lenis({ lerp: .085, wheelMultiplier: .95 }); lenis.on('scroll', ScrollTrigger.update); hold?.fix(); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  const drift = (el, a, b, trigger) => gsap.fromTo(el, { yPercent: a }, { yPercent: b, ease: 'none', scrollTrigger: { trigger, start: 'top bottom', end: 'bottom top', scrub: true } });
  drift('.book-bg .film', -6, 6, '.book-bg'); drift('.foot-bg', -10, 0, '.foot');
  gsap.fromTo('.pin', { '--cov': 0 }, { '--cov': 1, ease: 'none', scrollTrigger: { trigger: '.menu', start: 'top bottom', end: 'top top', scrub: true } });
  if (!lite) { drift('.menu-pics img, .menu-pics video', -4, 4, '.menu'); }
}

/* the picture beside the menu follows the chapter being read */
if (!lite && !reduced) { const pics = $$('.mp'), secs = $$('.menu-list section'); let cur = 0; const pick = () => { const y = innerHeight * .56; let k = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < y) k = i; }); if (k !== cur) { pics.forEach((p, i) => { p.classList.toggle('on', i === k); p.classList.toggle('was', i === cur); }); cur = k; } }; ScrollTrigger.create({ trigger: '.menu', start: 'top bottom', end: 'bottom top', onUpdate: pick }); }

/* links inside the page glide, then make sure they arrived */
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || a.classList.contains('skip')) return; const id = a.getAttribute('href').slice(1), to = place(id); if (to == null) return; e.preventDefault(); hold?.stop();
  history.replaceState(null, '', id === 'top' ? location.pathname : '#' + id); const el = document.getElementById(id), end = () => land(id, 1200);
  lenis ? lenis.scrollTo(to, { duration: 1.8, easing: t => 1 - Math.pow(1 - t, 4), onComplete: end }) : (scrollTo({ top: to }), end()); el.tabIndex = -1; el.focus({ preventScroll: true }); });
