// All inner pages: what you picked travels with you. Drinks, striploin, menu and the reservation seen from above.
import { booking, load, save, DRINKS, SEATS } from './book.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement, body = document.body;
const reduced = root.classList.contains('still'), lite = innerWidth < 760, UP = $('link[href*="inner.css"]').getAttribute('href').split('inner.css')[0];
const DISH = { rare: '레어', 'medium-rare': '미디엄 레어', medium: '미디엄' }, COST = { 200: 68, 300: 98, 400: 128 };

/* ---------- header ---------- */
{ const nav = $('#nav'); let last = scrollY; addEventListener('scroll', () => { const y = scrollY; nav.classList.toggle('past', y > 30); if (Math.abs(y - last) > 6) { nav.classList.toggle('away', y > last && y > innerHeight * .8); last = y; } }, { passive: true }); }

/* ---------- striploin: how red, how much ---------- */
if ($('#cookForm')) { const f = $('#cookForm'), T = { rare: 48, 'medium-rare': 54, medium: 60 }, kept = load().dish; let shown = 54, raf;
  if (kept) { const a = f.querySelector(`[name=done][value="${kept.done}"]`), b = f.querySelector(`[name=gram][value="${kept.gram}"]`); if (a) a.checked = true; if (b) b.checked = true; }
  const paint = () => { const d = f.elements.done.value, g = f.elements.gram.value, to = T[d]; $$('.slice img').forEach((im, i) => im.classList.toggle('on', i === Object.keys(T).indexOf(d))); $('#cookCost').textContent = `${COST[g]},000원`;
    cancelAnimationFrame(raf); const from = shown, t0 = performance.now(); const go = t => { const k = reduced ? 1 : Math.min(1, (t - t0) / 700), e = 1 - (1 - k) ** 3; shown = from + (to - from) * e; $('#deg').textContent = Math.round(shown); if (k < 1) raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go); };
  f.addEventListener('change', paint); f.addEventListener('submit', () => save({ dish: { done: f.elements.done.value, gram: f.elements.gram.value } })); paint(); }

/* ---------- menu: leave out what you cannot have ---------- */
if ($('#sift')) { const items = $$('.list li'), total = items.length, boxes = $$('#sift input');
  const paint = () => { const on = boxes.filter(b => b.checked).map(b => b.value), zero = on.includes('zero'), bad = on.filter(x => x !== 'zero'); let n = 0;
    for (const li of items) { const hide = bad.some(x => li.dataset.a.split(' ').includes(x)) || zero && !('zero' in li.dataset); li.classList.toggle('out', hide); li.inert = hide; n += !hide; }
    $$('.chap').forEach(c => { const left = $$('.list li:not(.out)', c).length; $('.none', c).hidden = left > 0; }); $('#left').textContent = on.length ? `${total}가지 가운데 ${n}가지` : `모두 ${total}가지`; save({ sift: on }); };
  const kept = load().sift; if (kept?.length) { boxes.forEach(b => { b.checked = kept.includes(b.value); }); paint(); } $('#sift').addEventListener('change', paint); }

/* ---------- menu: the picture beside the list follows the line being read ---------- */
if ($('.chap-pin')) { const items = $$('.ch-cocktails .list li'), lays = $$('.ch-cocktails .lay'); let held = null, due = 0;
  const show = k => lays.forEach(l => l.classList.toggle('on', l.dataset.k === k));
  const look = () => { due = 0; const mid = innerHeight * (lite ? .58 : .46); let best = null, d = 1e9; for (const li of items) { if (li.classList.contains('out')) continue; const b = li.getBoundingClientRect(), x = Math.abs((b.top + b.bottom) / 2 - mid); if (x < d) { d = x; best = li; } } const li = held || best; if (li) show(li.dataset.pic || 'all'); }, ask = () => { due ||= requestAnimationFrame(look); };
  for (const li of items) { const on = () => { held = li; ask(); }, off = () => { held = null; ask(); }; if (matchMedia('(hover:hover)').matches) { li.addEventListener('pointerenter', on); li.addEventListener('pointerleave', off); } li.addEventListener('focusin', on); li.addEventListener('focusout', off); }
  addEventListener('scroll', ask, { passive: true }); $('#sift').addEventListener('change', ask); look();
  const film = $('video.lay'); if (film && !reduced) new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!film.src) film.src = film.dataset.src + '.mp4'; film.play().catch(() => {}); } else film.pause(); }, { rootMargin: '30% 0px' }).observe(film); }

/* ---------- reservation: the room from above ---------- */
if (body.classList.contains('reserve-page')) {
  const q = new URLSearchParams(location.search), kept = load(), room = $('#floor'), tip = $('#tip');
  let drink = DRINKS[q.get('drink')] ? q.get('drink') : DRINKS[kept.drink] ? kept.drink : '', dish = q.get('dish') === 'striploin' ? { done: DISH[q.get('done')] ? q.get('done') : 'medium-rare', gram: COST[q.get('gram')] ? q.get('gram') : '200' } : kept.dish && DISH[kept.dish.done] && COST[kept.dish.gram] ? kept.dish : null;
  save({ drink, dish }); const mark = () => { $$('[name=drink]').forEach(r => { r.checked = r.value === drink; }); $('#dish').hidden = !dish; if (dish) $('#dish').innerHTML = `<b>한우 채끝 ${dish.gram}g, ${DISH[dish.done]}</b><span>${COST[dish.gram]},000원</span><button type="button" id="noDish">빼기</button>`; };
  const api = booking({ doneText: () => { const a = []; if (drink) a.push(`첫 잔은 ${DRINKS[drink][0]}`); if (dish) a.push(`채끝 ${dish.gram}g은 ${DISH[dish.done]}${dish.done === 'medium' ? '으로' : '로'} 굽습니다`); return a.length ? a.join(', ') + (dish ? '.' : '입니다.') : ''; },
    onPaint: (st, { ok }) => { SEATS.forEach(s => { const l = $(`.lit[data-for="${s.id}"]`); l.classList.toggle('on', ok(s)); l.classList.toggle('me', st.seat === s); }); } });
  mark(); $('#first').addEventListener('change', e => { drink = e.target.value; save({ drink }); });
  $('#first').addEventListener('click', e => { if (e.target.id === 'noDish') { dish = null; save({ dish }); mark(); } });
  const say = b => { const s = SEATS.find(x => x.id === b.dataset.id); tip.textContent = `${s.name}, ${s.cap}명`; { const w = tip.offsetWidth / 2 + 16, W = tip.offsetParent.offsetWidth; tip.style.left = Math.max(w, Math.min(W - w, b.offsetLeft + b.offsetWidth / 2)) + 'px'; } tip.style.top = b.offsetTop + 'px'; tip.classList.add('on'); $(`.lit[data-for="${s.id}"]`).classList.add('hot'); }, hush = () => { tip.classList.remove('on'); $$('.lit.hot').forEach(x => x.classList.remove('hot')); };
  for (const b of $$('.seat')) { b.addEventListener('pointerenter', () => say(b)); b.addEventListener('pointerleave', hush); b.addEventListener('focus', () => say(b)); b.addEventListener('blur', hush); }
  $('#floor').addEventListener('click', e => { if (e.target.closest('.seat') && api.st.seat && !lite) $('#ask').scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' }); });
}

/* ---------- motion ---------- */
if (!reduced) {
  const { default: gsap } = await import('gsap'); const { ScrollTrigger } = await import('gsap/ScrollTrigger.js'); gsap.registerPlugin(ScrollTrigger);
  const { default: Lenis } = await import('lenis');
  if (!lite) { const lenis = new Lenis({ lerp: .1 }); root.classList.add('lenis'); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || a.classList.contains('skip')) return; const el = $(a.getAttribute('href')); if (!el) return; e.preventDefault(); lenis.scrollTo(el, { duration: 1.5, easing: t => 1 - (1 - t) ** 4 }); el.tabIndex = -1; el.focus({ preventScroll: true }); }); }
  const scrub = (t, from, to, st) => t && gsap.fromTo(t, from, { ...to, ease: 'none', scrollTrigger: { scrub: true, ...st } });
  // the picture sinks, the words drift apart behind the glass
  if ($('.top')) { const st = { trigger: '.top', start: 'top top', end: 'bottom top' }; scrub('.top', { '--p': 0 }, { '--p': 1 }, st); }
  // the drink is poured: each measure rises to its own line
  if ($('.pour')) { const P = $('.pour'), bands = $$('.bands li'); ScrollTrigger.create({ trigger: P, start: 'top bottom', end: 'bottom bottom', scrub: true, onUpdate: s => pour(s.progress), onRefresh: s => pour(s.progress) });
    function pour(p) { const L = Math.min(1, p / .84), v = .93 - L * .95; P.style.setProperty('--level', (v * 100).toFixed(2) + '%'); bands.forEach(b => b.classList.toggle('full', v < +b.style.getPropertyValue('--from'))); } }
  // striploin: each picture burns over the last one
  if ($('.fire')) { const S = $$('.fire .step'); ScrollTrigger.create({ trigger: '.fire', start: 'top top', end: 'bottom bottom', onUpdate: s => burn(s.progress), onRefresh: s => burn(s.progress) });
    function burn(p) { const x = p * (S.length - .3); S.forEach((s, i) => { const k = Math.min(1, Math.max(0, (x - i + .45) / .45)); s.style.setProperty('--k', i ? k : 1); s.style.setProperty('--z', x - i); s.classList.toggle('on', x >= i - .12 && x < i + .88 || i === S.length - 1 && x >= i - .12); }); } }
  for (const el of $$('.say-pic img, .last-pic img, .foot-bg')) scrub(el, { yPercent: -7 }, { yPercent: 7 }, { trigger: el.closest('figure,section,footer'), start: 'top bottom', end: 'bottom top' });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .22 }); $$('.say-txt, .moons, .sky ul, .cook-txt, .slice').forEach(e => io.observe(e));
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  // glass answers the hand on wide screens
  const top = $('.top'); if (top && matchMedia('(hover:hover)').matches) { let tx = 0, ty = 0, x = 0, y = 0, on = false; top.addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; if (!on) { on = true; requestAnimationFrame(go); } }); const go = () => { x += (tx - x) * .07; y += (ty - y) * .07; top.style.setProperty('--mx', x.toFixed(4)); top.style.setProperty('--my', y.toFixed(4)); if (Math.abs(tx - x) + Math.abs(ty - y) > .001) requestAnimationFrame(go); else on = false; }; }
} else $$('.say-txt,.moons,.sky ul,.cook-txt,.slice').forEach(e => e.classList.add('in'));
