// 모든 페이지가 함께 쓰는 머리말, 접힌 차림표, 움직임 멈추기, 부드러운 스크롤
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const root = document.documentElement, reduced = matchMedia('(prefers-reduced-motion:reduce)').matches, BASE = new URL('./', import.meta.url).href;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const stored = (() => { try { return sessionStorage.getItem('calm') === '1'; } catch { return false; } })();

// ---- the leaflet: four panels, folded behind the word 상자 ----
const KIND = [['mailer', 'Mailer', '택배 상자'], ['carton', 'Carton', '단상자'], ['rigid', 'Rigid', '싸바리 상자'], ['gable', 'Gable', '손잡이 상자']], MORE = [['', '첫 화면'], ['paper/', '종이와 후가공'], ['day/', '공장의 하루'], ['quote/', '견적과 상담 신청']];
export function menu() {
  const top = $('.top'), open = $$('[data-menu]'); if (!top || !open.length) return; const here = location.href.replace(/index\.html|[?#].*/g, '');
  const m = document.createElement('div'); m.className = 'leaf'; m.id = 'leaf'; m.hidden = true; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', '상자와 페이지');
  m.innerHTML = `<div class="leaf-in"><button class="leaf-x" type="button">닫기</button><ul class="leaf-k">${KIND.map(([p, en, ko]) => `<li><a href="${BASE + p}/" data-vt${here === BASE + p + '/' ? ' aria-current="page"' : ''}><img data-pic data-src="${BASE}media/t/${p}.webp" alt="" width="420" height="600"><b lang="en">${en}</b><span>${ko}</span></a></li>`).join('')}</ul><ul class="leaf-m">${MORE.map(([p, n]) => `<li><a href="${BASE + p}"${here === BASE + p ? ' aria-current="page"' : ''}>${n}</a></li>`).join('')}</ul></div>`;
  top.after(m); let last = null; const pics = () => $$('img[data-src]', m).forEach(i => { i.src = i.dataset.src; delete i.dataset.src; });
  const set = (v, back = true) => { if (v === !m.hidden) return; pics(); if (v) { m.hidden = false; m.offsetWidth; m.classList.add('on'); root.classList.add('menu'); } else { m.classList.remove('on'); root.classList.remove('menu'); m.hidden = true; if (back) last?.focus({ preventScroll: true }); } open.forEach(b => b.setAttribute('aria-expanded', v)); };
  open.forEach(b => { b.setAttribute('aria-controls', 'leaf'); b.setAttribute('aria-expanded', 'false'); b.addEventListener('pointerenter', pics); b.addEventListener('focus', pics); b.addEventListener('click', () => { last = b; set(m.hidden); if (!m.hidden) $('a', m).focus({ preventScroll: true }); }); });
  $('.leaf-x', m).addEventListener('click', () => set(false)); addEventListener('keydown', e => { if (e.key === 'Escape' && !m.hidden) set(false); }); document.addEventListener('pointerdown', e => { if (!m.hidden && !m.contains(e.target) && !e.target.closest('[data-menu]')) set(false, false); }); m.addEventListener('focusout', e => { if (e.relatedTarget && !m.contains(e.relatedTarget) && !e.relatedTarget.closest('[data-menu]')) set(false, false); }); m.addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.href.split('#')[0] === here) set(false, false); }); addEventListener('pageshow', e => { if (e.persisted) set(false, false); }); // the open leaflet stays: its picture grows into the next page
  addEventListener('scroll', () => { if (!m.hidden && innerWidth > 759) set(false, false); }, { passive: true });
}

// ---- pages other than the first ----
export const onCalm = []; let lenis = null, calm = reduced || stored; export const isCalm = () => calm;
async function smooth() { if (reduced || calm || lenis) return; try { const { default: Lenis } = await import('../vendor/lenis/lenis.min.mjs'); if (calm) return; lenis = new Lenis({ lerp: .1, wheelMultiplier: .95, anchors: true }); const loop = t => { if (!lenis) return; lenis.raf(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop); } catch {} }
export function shell() {
  menu(); const b = $('#calm'), paint = () => { b.setAttribute('aria-pressed', calm); b.textContent = calm ? '움직임 켜기' : '움직임 멈추기'; root.classList.toggle('calmed', calm); };
  if (b) { if (reduced) b.hidden = true; paint(); b.addEventListener('click', () => { calm = !calm; try { sessionStorage.setItem('calm', calm ? '1' : ''); } catch {} paint(); for (const f of onCalm) f(calm); if (calm) { lenis?.destroy(); lenis = null; } else smooth(); }); }
  let y0 = scrollY; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - y0) < 6) return; root.classList.toggle('up', y > y0 && y > innerHeight * (root.dataset.page === 'quote' ? .03 : .4)); root.classList.toggle('past', y > innerHeight * .5); y0 = y; }, { passive: true });
  document.readyState === 'complete' ? smooth() : addEventListener('load', smooth, { once: true });
  // things that come into view once
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .25 }); $$('[data-in]').forEach(x => io.observe(x));
}
