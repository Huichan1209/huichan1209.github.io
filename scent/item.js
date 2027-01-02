import { $, $$, reduced, cl, ss, won, byId, header, reveal, scroller, setQ, openCart } from './shell.js';
import { drift, turn, meet } from './inner/drift.js';
const body = document.body, key = body.dataset.item, kind = body.dataset.kind; header(); reveal(); scroller();
requestAnimationFrame(() => requestAnimationFrame(() => body.classList.add('ready')));

/* ---------- 크기, 수량, 담기 */
let size = key, n = 1; const w0 = byId[key], buy = $('#buy');
const paint = () => { const w = byId[size]; $$('[data-price]').forEach(e => { e.textContent = won(w.p * (e.dataset.price === 'n' ? n : 1)); }); $('#qn').textContent = n; $('#qm').disabled = n < 2; $('#qp').disabled = n > 8; $$('[data-put]').forEach(b => { b.dataset.add = size; b.dataset.n = b.dataset.put === 'n' ? n : 1; }); $('#barD').textContent = w.d; $('.turn')?.classList.toggle('small', size !== key); };
$$('input[name=size]').forEach(r => r.addEventListener('change', () => { size = r.value; paint(); })); $('#qm').onclick = () => { n = Math.max(1, n - 1); paint(); }; $('#qp').onclick = () => { n = Math.min(9, n + 1); paint(); }; { const c = $('input[name=size]:checked'); if (c) size = c.value; } paint();
// 구매 구역 밖에서는 아래쪽 얇은 띠가 따라온다
{ const bar = $('#bar'), hide = new Set([$('.ph')]); const io = new IntersectionObserver(es => { es.forEach(e => { e.isIntersecting ? hide.add(e.target) : hide.delete(e.target); }); bar.classList.toggle('on', !hide.size); bar.inert = !!hide.size; }, { rootMargin: '-12% 0px -12% 0px' }); ['.ph', '.buy', '.notes', '.touch', '.pair', '.next', '.foot'].forEach(q => $(q) && io.observe($(q))); }

/* ---------- 첫 화면이 살아난다 */
const idle = f => 'requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 900 }) : setTimeout(f, 400);
if (!reduced) idle(async () => { try { const { live } = await import('./inner/live.js'); await live($('.ph'), key, body.dataset.light === '1'); } catch (e) { console.info('정지 화면으로 표시합니다:', e.message); } });

/* ---------- 향의 세 단계 */
if (kind === 'perfume') {
  const sec = $('.notes'), ps = $$('.np', sec), ns = $$('.nt', sec), bar = $('.clock i', sec); let set = null, cur = -1; sec.classList.add('js');
  const go = () => { const r = sec.getBoundingClientRect(), t = cl(-r.top / (r.height - innerHeight)); let p = ss(.20, .42, t) + ss(.58, .80, t); if (reduced) p = Math.round(p); set?.(p); const k = p < .5 ? 0 : p < 1.5 ? 1 : 2; bar.style.transform = `scaleX(${(.04 + t * .96).toFixed(4)})`; sec.style.setProperty('--t', t.toFixed(4)); if (k !== cur) { cur = k; ns.forEach((e, i) => { e.classList.toggle('on', i === k); e.classList.toggle('was', i < k); }); ps.forEach((e, i) => e.classList.toggle('on', i <= k)); $$('.clock button', sec).forEach((e, i) => e.setAttribute('aria-current', i === k)); } };
  addEventListener('scroll', go, { passive: true }); addEventListener('resize', go); go(); $$('.clock button', sec).forEach((b, i) => b.onclick = () => { const y = sec.getBoundingClientRect().top + scrollY + (sec.offsetHeight - innerHeight) * [.08, .5, .93][i]; scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' }); });
  if (!reduced) { const io = new IntersectionObserver(async e => { if (!e[0].isIntersecting) return; io.disconnect(); try { const { notes } = await import('./inner/notes.js'); set = await notes(sec, { rose: 0, apri: 1, pear: 2, pome: 3 }[key]); sec.classList.add('gl'); go(); } catch (x) { console.info('사진을 겹쳐 보여 줍니다:', x.message); } }, { rootMargin: '120% 0px' }); io.observe(sec); }
} else if (!reduced) {
  const sec = $('.touch'); const io = new IntersectionObserver(async e => { if (!e[0].isIntersecting) return; io.disconnect(); try { const { touch } = await import('./inner/touch.js'); await touch(sec, key); sec.classList.add('gl'); } catch (x) { console.info('사진으로 보여 줍니다:', x.message); } }, { rootMargin: '100% 0px' }); io.observe(sec);
}

/* ---------- 재료, 돌아가는 병, 겹쳐 쓰는 한 벌 */
$$('.air').forEach(drift); { const t = $('.turn'); if (t) turn(t); } meet();
$('#both')?.addEventListener('click', e => { let ok = false; for (const k of e.currentTarget.dataset.both.split(',')) ok = setQ(k, 1) || ok; if (ok) openCart(); });

/* ---------- 천천히 어긋나는 사진들 */
if (!reduced) { const px = $$('[data-par]'); const f = () => px.forEach(e => { const r = e.parentElement.getBoundingClientRect(); if (r.bottom < -80 || r.top > innerHeight + 80) return; e.style.setProperty('--py', (((r.top + r.height / 2) / innerHeight - .5) * +e.dataset.par).toFixed(2) + '%'); }); addEventListener('scroll', f, { passive: true }); f(); }
