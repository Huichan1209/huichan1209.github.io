// What every inner page shares: header colours, the move between pages, smooth scrolling and the stop button.
import Lenis from 'lenis';
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = innerWidth <= 760;
export const state = { paused: calm };

export function shell() {
  const bar = $('#bar'), pale = $$('[data-pale]'), still = $('#still'), live = $$('.walk'), moving = $$('.walk,.foot');
  const under = (e, a, b) => { const r = e.getBoundingClientRect(); return r.top < a && r.bottom > b; };
  const tint = () => { const on = pale.find(e => { const b = e.getBoundingClientRect(); return b.top < 44 && b.bottom > 84; }); bar.classList.toggle('ink', !!on); if (on) for (const v of ['--pp', '--tx', '--pa']) bar.style.setProperty(v, getComputedStyle(on).getPropertyValue(v)); bar.classList.toggle('deep', !on && scrollY > innerHeight && !live.some(e => under(e, 44, 44))); still?.classList.toggle('idle', !moving.some(e => under(e, innerHeight - 60, innerHeight - 20))); };
  tint(); addEventListener('scroll', tint, { passive: true }); addEventListener('resize', tint);
  const lenis = calm ? null : new Lenis({ lerp: .09, wheelMultiplier: .9, syncTouch: false });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = $(a.hash); if (!t) return; e.preventDefault(); history.replaceState(null, '', a.hash);
    if (lenis) lenis.scrollTo(t, { duration: 1.6, easing: x => 1 - Math.pow(1 - x, 4) }); else t.scrollIntoView();
  }));
  if (still) {
    if (calm) still.hidden = true;
    still.addEventListener('click', () => { state.paused = !state.paused; still.setAttribute('aria-pressed', state.paused); still.textContent = state.paused ? '움직임 켜기' : '움직임 멈추기'; });
  }
  return { lenis, tint };
}

// the picture of the pressed card grows into the next page's first picture; pages outside this house are left alone
const home = new URL('./', import.meta.url).pathname;
const inside = u => { try { return new URL(u).pathname.startsWith(home); } catch { return false; } };
const quiet = v => [v.ready, v.finished, v.updateCallbackDone].forEach(p => p?.catch(() => { }));
let from = null;
addEventListener('click', e => { from = e.target.closest?.('[data-pic]') || null; }, true);
addEventListener('pageswap', e => {
  const v = e.viewTransition; if (!v) return; quiet(v);
  if (!inside(e.activation?.entry?.url)) { v.skipTransition(); return; }
  if (!from) return; const p = from.querySelector('img') || from;
  $$('.pic-now').forEach(n => n.classList.remove('pic-now')); p.classList.add('pic-now'); document.documentElement.classList.add('leaving');
  v.finished.catch(() => { }).finally(() => { p.classList.remove('pic-now'); document.documentElement.classList.remove('leaving'); });
});
addEventListener('pagereveal', e => { if (e.viewTransition) quiet(e.viewTransition); });

// a number that rolls to its new value
export function roller(el, f) {
  let shown = 0, raf = 0;
  return to => {
    cancelAnimationFrame(raf); if (calm) { shown = to; el.textContent = f(to); return; }
    const a = shown, t0 = performance.now();
    const step = t => { const p = clamp((t - t0) / 700), e = 1 - Math.pow(1 - p, 4); shown = p >= 1 ? to : Math.round((a + (to - a) * e) / 1000) * 1000; el.textContent = f(shown); if (p < 1) raf = requestAnimationFrame(step); };
    step(t0);
  };
}
