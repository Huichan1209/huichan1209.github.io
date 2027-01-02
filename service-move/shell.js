// 모든 쪽이 함께 쓰는 부분: 부드러운 스크롤, 움직임 멈추기, 머리글 색, 고른 내용 기억하기
import Lenis from 'lenis';
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const seg = (x, a, b) => clamp((x - a) / (b - a));
export const ease = x => x * x * (3 - 2 * x);
export const mix = (a, b, t) => a + (b - a) * t;
export const won = n => Math.round(n / 1000).toLocaleString('ko-KR') + ',000원';
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const store = {
  get(k, d) { try { const v = sessionStorage.getItem('haetteul.' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { sessionStorage.setItem('haetteul.' + k, JSON.stringify(v)); } catch { /* 저장이 막힌 브라우저 */ } },
};
const mq = matchMedia('(prefers-reduced-motion:reduce)');
export const S = { calm: mq.matches || store.get('calm', false), portrait: matchMedia('(max-aspect-ratio:4/5)').matches };
let lenis = null;
const smooth = () => { if (!S.calm && !lenis && matchMedia('(pointer:fine)').matches) { lenis = new Lenis({ lerp: .11, autoRaf: true, anchors: true }); } else if (S.calm && lenis) { lenis.destroy(); lenis = null; } };
const btn = $('#calm');
const paint = () => { document.documentElement.classList.toggle('still', S.calm); btn.setAttribute('aria-pressed', S.calm); btn.textContent = S.calm ? '움직임 켜기' : '움직임 멈추기'; $$('video[data-loop]').forEach(v => S.calm ? v.pause() : v.play().catch(() => {})); };
btn.addEventListener('click', () => { S.calm = !S.calm; store.set('calm', S.calm); paint(); smooth(); dispatchEvent(new Event('calm')); });
paint(); smooth();
// 머리글 글자색은 지금 지나가는 장면의 data-tone 을 따른다
const top = $('#top'), tones = $$('[data-tone]').filter(e => e !== top);
const tone = () => { for (const e of tones) { const r = e.getBoundingClientRect(); if (r.top <= 44 && r.bottom > 44) { top.dataset.tone = e.dataset.tone; return; } } };
let ly = scrollY; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - ly) > 6) { top.classList.toggle('up', y > ly && y > 120); ly = y; } }, { passive: true });
addEventListener('scroll', tone, { passive: true }); addEventListener('tone', tone); tone();
// 이 사이트 밖으로 나갈 때는 쪽 사이 전환을 건너뛴다
addEventListener('pageswap', e => { const v = e.viewTransition; if (!v || /\/service-move\//.test(e.activation?.entry?.url || '')) return; for (const p of [v.ready, v.finished]) p.catch(() => {}); v.skipTransition(); });
// 화면에 보이는 동안에만 도는 그리기
export function loop(el, fn) {
  let on = false, raf = 0, last = 0; const tick = t => { raf = 0; if (!on || document.hidden) return; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; fn(dt, t / 1000); raf = requestAnimationFrame(tick); };
  const go = () => { if (on && !raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  new IntersectionObserver(e => { on = e.at(-1).isIntersecting; go(); }, { rootMargin: '10%' }).observe(el); document.addEventListener('visibilitychange', go); return go;
}
export const through = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
