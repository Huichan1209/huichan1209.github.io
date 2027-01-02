import { $, $$, shell, onCalm, isCalm } from './shell.js';
import { HEX, FIRST, TYPES, calc, won, save, kept, fresh, link, day, ship } from './state.js';
const t = document.documentElement.dataset.room, el = $('.sizes'), q = { ...kept(t), open: 1 }; let scene = null;
const QTY = [100, 300, 500, 1000, 3000], hang = $('.hang'), nf = n => n.toLocaleString('ko-KR');
hang.innerHTML = QTY.map((n, i) => `<label class="tag" style="--i:${i}"><input type="radio" name="qty" value="${n}"><span><i>${nf(n)}장</i><b></b><em></em></span></label>`).join('');
const pick = (n, v) => { const i = $(`[name=${n}][value="${v}"]`, el); if (i) i.checked = true; else $$(`[name=${n}]`, el).forEach(x => x.checked = false); };
function paint() {
  const all = QTY.map(n => calc({ ...q, qty: n }).each), hi = Math.max(...all), lo = Math.min(...all), H = hang.clientHeight, top = -H * .06, span = H * .5;
  $$('.tag', hang).forEach((g, i) => { g.style.setProperty('--y', (top + span * Math.pow((hi - all[i]) / Math.max(1, hi - lo), .8)).toFixed(1) + 'px'); $('b', g).textContent = won(all[i]); }); pick('qty', q.qty); pick('size', `${q.w},${q.d},${q.h}`); pick('board', q.board); pick('print', q.print);
  const r = calc(q); $('.tot', el).innerHTML = `${nf(q.qty)}장이면 합계 <b>${won(r.total)}</b>, ${day(ship(r.days))} 출고`; save(q); $$('[data-quote]').forEach(a => a.href = '../quote/' + link(q)); scene?.set(q);
}
el.addEventListener('change', e => { const x = e.target; if (x.name === 'size') [q.w, q.d, q.h] = x.value.split(',').map(Number); else if (x.name === 'qty') q.qty = +x.value; else q[x.name] = x.value; paint(); });
$('.unfold', el).addEventListener('click', e => { q.open = q.open ? 0 : 1; e.currentTarget.textContent = q.open ? '펼쳐 보기' : '다시 접기'; scene?.set(q); });
pick('qty', q.qty); paint(); addEventListener('resize', paint); document.fonts?.ready.then(paint); shell(); new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { el.classList.add('in'); o.disconnect(); } }, { threshold: .3 }).observe(el);

// a still of the same scene stands there until the live box is ready: the whole box, or the empty room when the visitor's own choices differ
const F = fresh(t), own = ['w', 'd', 'h', 'out', 'in', 'print'].some(k => q[k] !== F[k]), tall = innerWidth < 760, host = $('.box3d', el), same = new Image(), pic = s => `../media/live/${t}${s}${tall ? '-m' : ''}.webp`;
same.className = 'same'; same.alt = ''; same.src = pic(own ? '-0' : ''); host.prepend(same);
const fall = () => { scene = null; el.classList.remove('has3d'); el.classList.add('no3d'); same.src = pic(''); };
let once = 0; const go = async () => { if (once++) return; try { const m = await import('./box3d.js'); scene = m.makeBox(host, { calm: isCalm, HEX, onFail: fall }); scene.set(q); if (await scene.start()) { el.classList.add('has3d'); if (own) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { scene?.pop(); o.disconnect(); } }, { threshold: .45 }).observe(host); } } catch { fall(); } };
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); go(); } }, { rootMargin: '700px' }).observe(el); addEventListener('load', () => setTimeout(go, 1800)); onCalm.push(v => scene?.calm(v));
