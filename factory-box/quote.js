import { TYPES, BOARDS, PRINTS, COLORS, HEX, FIRST, PAGE, calc, ship, won, load, save, fresh, link, summary, copy, day, sheetSvg } from './state.js';

export function mountQuote({ el, calm, near, first, base = './', onChange }) {
  const $ = (s, r = el) => r.querySelector(s), $$ = (s, r = el) => [...r.querySelectorAll(s)];
  const q = { ...(first || load() || fresh('mail')), open: 1 };
  const radio = (name, list, cur, cls = '') => list.map(([v, n, x]) => `<label class="${cls}"><input type="radio" name="${name}" value="${v}" ${v === cur ? 'checked' : ''}><span ${x ? `style="--c:${x}"` : ''}>${n}</span></label>`).join('');
  const DIM = [['w', '가로'], ['d', '세로'], ['h', '높이']];
  $('.kinds').innerHTML = radio('type', Object.entries(TYPES).map(([k, t]) => [k, t.name.replace(' 상자', '')]), q.type, 'kind');
  $('.dims').innerHTML = DIM.map(([k, n]) => `<div class="dim"><label for="r-${k}">${n}</label><input type="range" id="r-${k}" data-d="${k}" step="5"><span class="num"><input type="number" inputmode="numeric" data-n="${k}" aria-label="${n} 밀리미터"><i>mm</i></span></div>`).join('');
  $('.out').innerHTML = radio('out', COLORS, q.out, 'sw'); $('.in').innerHTML = radio('in', COLORS, q.in, 'sw');
  $('.prints').innerHTML = radio('print', Object.entries(PRINTS).map(([k, p]) => [k, p.n]), q.print, 'opt');
  let scene = null, last = null;
  const boards = () => { const b = TYPES[q.type].boards; if (!b.includes(q.board)) q.board = b[0]; $('.boards').innerHTML = radio('board', b.map(k => [k, BOARDS[k].n]), q.board, 'opt'); };
  const dims = () => DIM.forEach(([k], i) => { const [a, b] = TYPES[q.type].lim[i], r = $(`[data-d=${k}]`), n = $(`[data-n=${k}]`); r.min = n.min = a; r.max = n.max = b; q[k] = Math.min(b, Math.max(a, q[k])); r.value = q[k]; r.style.setProperty('--f', (q[k] - a) / (b - a)); if (document.activeElement !== n) n.value = q[k]; });
  function render() {
    const r = last = calc(q); el.classList.toggle('bad', !!r.error); const T = TYPES[q.type];
    if (r.error) { $('.each').textContent = '조금 큽니다'; $('.sum').textContent = '펼치면 종이 한 장을 넘어갑니다.'; $('.sheet').innerHTML = ''; $('.facts').innerHTML = `<li>크기를 줄여 보세요. 꼭 이 크기여야 하면 두 장을 이어 붙입니다. 전화로 물어봐 주세요.</li>`; }
    else { $('.each').innerHTML = `${won(r.each)}`; $('.sum').textContent = `${q.qty.toLocaleString('ko-KR')}장 합계 ${won(r.total)}`; $('.sheet').innerHTML = sheetSvg(q, r);
      $('.facts').innerHTML = `<li><b>종이</b><span>${BOARDS[q.board].n} 전지 ${r.sheets.toLocaleString('ko-KR')}장, 한 장에 ${r.fits[0].n}개</span></li><li><b>펼친 크기</b><span>${Math.round(r.flats[0][0])} × ${Math.round(r.flats[0][1])} mm</span></li><li><b>칼판</b><span>${won(r.die)}, 다시 주문하면 0원</span></li><li><b>출고</b><span>${day(ship(r.days))}</span></li>`; }
    $('.copy').disabled = !!r.error; { const a = $('.ask-btn'); r.error ? a.setAttribute('aria-disabled', 'true') : a.removeAttribute('aria-disabled'); if (a.dataset.go) a.href = a.dataset.go + link(q) + '#request'; }
    $('.live').textContent = r.error ? '전개도가 종이보다 큽니다' : `한 장 ${won(r.each)}, 합계 ${won(r.total)}`; save(q); scene?.set(q); onChange?.(q, r);
  }
  let deb; const live = () => { render(); };
  let flat3d = null; const pick = (t, keep) => { q.type = t; if (!keep) [q.w, q.d, q.h] = TYPES[t].dim;[q.out, q.in] = FIRST[t]; for (const n of ['out', 'in']) $(`[name=${n}][value=${q[n]}]`).checked = true; $(`[name=type][value=${t}]`).checked = true; q.board = TYPES[t].boards[0]; boards(); dims(); el.dataset.room = t; scene?.pop(); flat3d?.(); render(); };
  el.addEventListener('change', e => { const t = e.target; if (t.name === 'type') pick(t.value); else if (['out', 'in', 'print', 'board'].includes(t.name)) { q[t.name] = t.value; render(); } if (t.dataset.n) { dims(); t.value = q[t.dataset.n]; render(); } if (t.id === 'qty') { t.value = q.qty; t.setAttribute('aria-invalid', false); } });
  el.addEventListener('input', e => { const t = e.target; if (t.dataset.d) { q[t.dataset.d] = +t.value; dims(); live(); } else if (t.dataset.n) { const i = 'wdh'.indexOf(t.dataset.n), [a, b] = TYPES[q.type].lim[i], v = +t.value; if (v >= a && v <= b) { q[t.dataset.n] = v; dims(); live(); } } else if (t.id === 'qty') { const v = Math.round(+t.value); if (v >= 100 && v <= 10000) { q.qty = v; live(); } t.setAttribute('aria-invalid', !(v >= 100 && v <= 10000)); } });
  $('.step').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const s = q.qty >= 1000 ? 500 : 100; q.qty = Math.min(10000, Math.max(100, q.qty + (+b.dataset.s) * s)); $('#qty').value = q.qty; $('#qty').setAttribute('aria-invalid', false); render(); });
  $('.unfold').addEventListener('click', e => { q.open = q.open ? 0 : 1; e.currentTarget.textContent = q.open ? '펼쳐 보기' : '다시 접기'; scene?.set(q); });
  $('.copy').addEventListener('click', async e => { const b = e.currentTarget, ok = await copy(summary(q)); b.textContent = ok ? '복사했습니다' : '복사하지 못했습니다'; setTimeout(() => b.textContent = '견적 복사', 1800); });
  $('.ask-btn').addEventListener('click', e => { if (last.error) e.preventDefault(); });
  boards(); dims(); el.dataset.room = q.type; $('#qty').value = q.qty; render();
  const room = (bare = '') => { let i = $('.box3d .same'); if (!i) { i = new Image(); i.className = 'same'; i.alt = ''; $('.box3d').prepend(i); } i.src = `${base}media/live/${q.type}${bare}${innerWidth < 760 ? '-m' : ''}.webp`; };
  const still = () => { el.classList.remove('has3d'); el.classList.add('no3d'); room(); };
  const fall = () => { scene = null; flat3d = still; still(); };
  near(async () => { const F = fresh(q.type), own = el.dataset.own || ['w', 'd', 'h', 'out', 'in', 'print'].some(k => q[k] !== F[k]), seen = () => el.getBoundingClientRect().top < innerHeight * .6; if (!first) room(own ? '-0' : ''); try { const m = await import('./box3d.js'); scene = m.makeBox($('.box3d'), { calm, HEX, onFail: fall }); scene.set(q); if (await scene.start()) { el.classList.add('has3d');
    if (own) scene.pop(); else if (!first && !seen()) { scene.bare(1); new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); scene?.bare(0); scene?.pop(); } }, { threshold: .35 }).observe($('.box3d')); } } } catch { fall(); } });
  const qty = n => { q.qty = n; $('#qty').value = n; $('#qty').setAttribute('aria-invalid', false); render(); };
  return { pick, qty, q, set(o) { const t = o.type || q.type; if (t !== q.type) pick(t); Object.assign(q, o); for (const n of ['out', 'in', 'print']) $(`[name=${n}][value=${q[n]}]`).checked = true; boards(); dims(); $('#qty').value = q.qty; render(); }, get scene() { return scene; }, calm: v => scene?.calm(v) };
}
