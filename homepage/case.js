// shared behaviour of the case pages. Every text, picture and link is already in the HTML; this only adds movement.
import Lenis from '../vendor/lenis/lenis.min.mjs';
const D = document, R = D.documentElement, $ = (s, e = D) => e.querySelector(s), $$ = (s, e = D) => [...e.querySelectorAll(s)];
const calmOS = matchMedia('(prefers-reduced-motion:reduce)').matches, wide = matchMedia('(min-width:900px)');
let calm = calmOS || (() => { try { return sessionStorage.calm === '1'; } catch { return false; } })();
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// films: a picture is always there first, the film is fetched when it comes near and fades in once it really plays
const films = $$('[data-film]').map(h => ({ h, near: false }));
const start = f => {
  const src = innerWidth < innerHeight && f.h.dataset.filmM || f.h.dataset.film; if (calm || !f.near || src === 'none') return; if (!f.v) { const v = D.createElement('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1; v.src = src; v.addEventListener('playing', () => v.classList.add('on'), { once: true }); f.v = v; const pic = $('picture,img', f.h); pic ? pic.after(v) : f.h.append(v); }
  f.v.play().catch(() => {}); };
const go = () => { const io = new IntersectionObserver(es => es.forEach(e => { const f = films.find(f => f.h === e.target); f.near = e.isIntersecting; f.near ? start(f) : f.v?.pause(); }), { rootMargin: '25% 0px' }); films.forEach(f => io.observe(f.h)); };
// the stop button shows only while something that moves by itself is on screen, so it never sits on plain text
const seen = new Set(), eye = new IntersectionObserver(es => { es.forEach(e => seen[e.isIntersecting ? 'add' : 'delete'](e.target)); R.classList.toggle('still', !seen.size); }, { rootMargin: '-1px' }); $$('.win,[data-film]').filter(h => !(innerWidth < innerHeight && h.dataset.filmM === 'none')).forEach(h => eye.observe(h));
D.readyState === 'complete' ? go() : addEventListener('load', go, { once: true });

// a picture waiting behind another one is clipped to nothing, so the browser would fetch it only once it is uncovered: fetch a section's pictures together
const ahead = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; ahead.unobserve(e.target); $$('img[loading=lazy]', e.target).forEach(i => { i.loading = 'eager'; }); }), { rootMargin: '120% 0px' });
$$('main > section').forEach(s => ahead.observe(s));

// only the case pages melt into each other. The building and the demos do not take part, and starting a transition towards them ends in an error there
addEventListener('pageswap', e => { const v = e.viewTransition; if (!v || /\/homepage\//.test(e.activation?.entry?.url || '')) return; for (const p of [v.ready, v.finished]) p.catch(() => {}); v.skipTransition(); });

// smooth wheel
let lenis = null; const smooth = on => { if (on && !lenis && !calmOS) { lenis = new Lenis({ lerp: .13 }); } else if (!on && lenis) { lenis.destroy(); lenis = null; } }; smooth(!calm);

// the stop button
const b = D.createElement('button'); b.className = 'still-btn'; b.type = 'button'; const say = () => { b.title = b.textContent = calm ? '다시 움직이기' : '움직임 멈추기'; R.classList.toggle('calm', calm); };
if (!calmOS) { D.body.append(b); b.onclick = () => { calm = !calm; try { sessionStorage.calm = calm ? '1' : '0'; } catch {} say(); smooth(!calm); films.forEach(f => calm ? f.v?.pause() : start(f)); dispatchEvent(new CustomEvent('calm', { detail: calm })); }; } say();

// scroll values: --p on [data-p] runs 0..1 while the block passes; .st gets .on for the step in the middle
const ps = R.classList.contains('js') ? $$('[data-p]') : [], en = $('.enter'), cp = $('.copy'), groups = $$('.steps').map(g => $$('.st', g)); const last = new Map();
export const onScroll = []; let lastY = -1, lastH = 0;
const tick = t => { lenis?.raf(t); const y = scrollY, h = innerHeight; if (y !== lastY || h !== lastH) { lastY = y; lastH = h;
  for (const e of ps) { const r = e.getBoundingClientRect(), k = r.height > h + 2 ? clamp(-r.top / (r.height - h)) : clamp((h - r.top) / (h + r.height)); if (Math.abs((last.get(e) ?? -1) - k) > .0004) { last.set(e, k); e.style.setProperty('--p', k.toFixed(4)); if (e.classList.contains('hero')) { en?.classList.toggle('on', k > .62); cp?.classList.toggle('off', k > .27); } for (const f of onScroll) f(e, k); } }
  for (const g of groups) { let best = 0, d = 1e9; g.forEach((s, i) => { const r = $('.t', s).getBoundingClientRect(), q = Math.abs(r.top + r.height / 2 - h * .52); if (q < d) { d = q; best = i; } }); g.forEach((s, i) => s.classList.toggle('on', i === best)); } }
  requestAnimationFrame(tick); }; requestAnimationFrame(tick);

// copy the list
$$('.copybtn').forEach(c => c.onclick = async () => { const ul = $(c.dataset.of), text = $$('li', ul).map(l => '□ ' + l.innerText.replace(/\s+/g, ' ').trim()).join('\n'); const was = c.textContent;
  try { await navigator.clipboard.writeText(text); } catch { const a = D.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;opacity:0'; D.body.append(a); a.select(); D.execCommand('copy'); a.remove(); }
  c.textContent = '복사했습니다'; c.setAttribute('aria-live', 'polite'); setTimeout(() => { c.textContent = was; }, 2200); });
