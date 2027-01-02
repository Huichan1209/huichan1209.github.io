import { S, $, $$, loop, won, store, clamp } from './shell.js';
import { SETS, ITEMS, WAYS, quote } from './price.js';
const k = $('main').dataset.k, load = SETS[k].load; let way = store.get('way', 'full');
$('#lst').textContent = Object.entries(load).map(([i, n]) => `${ITEMS[i].name} ${n}`).join(', ');
$('#ways').innerHTML = Object.entries(WAYS).map(([w, o]) => `<button type="button" data-w="${w}"><i></i><b>${o.name}</b><span>${o.note}</span></button>`).join('');
function paint() { const q = quote({ load, way, months: k === 'storage' ? 1 : 0 }); $('#rows').innerHTML = q.rows.map(([n, p]) => `<dt>${n}</dt><dd>${won(p)}</dd>`).join(''); $('#tot').textContent = won(q.total); $$('#ways button').forEach(b => b.setAttribute('aria-pressed', b.dataset.w === way)); }
$('#ways').addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (b) { way = b.dataset.w; store.set('way', way); paint(); } }); paint();
$('#go').addEventListener('click', () => { store.set('load', { ...load }); store.set('set', k); store.set('way', way); });
// 가까운 장면은 천천히 따라 움직인다
const c = $('.close .im'), im = $('img', c); loop(c, () => { if (S.calm) { im.style.transform = ''; return; } const r = c.getBoundingClientRect(), t = clamp((innerHeight - r.top) / (innerHeight + r.height)); im.style.transform = `translate3d(0,${(t - .5) * r.height * .12}px,0) scale(${1.08 - t * .07})`; });
// 다음 양탄자를 고르면 그 양탄자가 이어진다
$('.next').addEventListener('click', e => { const a = e.target.closest('a'); if (a) { $('.car').style.viewTransitionName = 'none'; $('img', a).style.viewTransitionName = 'carpet'; } });
// 첫 화면이 다 뜨면 아래 사진을 미리 받아 둔다
{ const f = () => (window.requestIdleCallback || setTimeout)(() => document.querySelectorAll('img[loading=lazy]').forEach(i => { i.loading = 'eager'; }), { timeout: 600 }); document.readyState === 'complete' ? f() : addEventListener('load', f, { once: true }); }
