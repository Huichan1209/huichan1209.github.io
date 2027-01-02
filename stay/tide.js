// Nightly rates drawn as a tide: the dearer the night, the higher the water. Two presses choose a stay.
import { $, $$, clamp, ss, calm, state, roller } from './shell.js';
import { ROOMS, today, won, key, add, nights, fmt, DOW, rate, full, price, load, save, choose } from './rates.js';
const NS = 'http://www.w3.org/2000/svg', DAYS = 75;

export function tide(room, book) {
  const s = load(); s.room = room; s.g = Math.min(s.g, ROOMS[room].max); if (s.a && full(room, s.a)) s.a = s.b = null; if (s.b && price(s) && [...Array(nights(s.a, s.b))].some((_, i) => full(room, add(s.a, i)))) s.b = null;
  const box = $('#water'), strip = $('.strip', box), svg = $('svg', box), out = $('#t-say'), sumEl = $('#t-sum'), total = roller($('#t-total'), won), go = $('#t-go'), monthEl = $('#t-month');
  const R = ROOMS[room], start = today, list = [...Array(DAYS)].map((_, i) => add(start, i)); let step = 64, H = 0, note = '', hover = -1;
  strip.innerHTML = list.map((d, i) => {
    const f = full(room, d); return `<button type="button" data-i="${i}" class="${f ? 'full' : ''}${d.getDay() === 0 ? ' sun' : ''}" aria-pressed="false" aria-label="${fmt(d)}, ${f ? '만실' : won(rate(room, d))}"><em>${d.getDate() === 1 && i > 3 ? d.getMonth() + 1 + '월' : ''}</em><span class="p">${f ? '만실' : rate(room, d) / 10000 + '만'}</span><b>${d.getDate()}</b><i>${DOW[d.getDay()]}</i></button>`;
  }).join('');
  const btn = $$('button', strip), mk = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); svg.append(e); return e; };
  svg.innerHTML = '<defs><linearGradient id="tw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".5" stop-color="#cfe6e4" stop-opacity=".12"/><stop offset="1" stop-color="#cfe6e4" stop-opacity="0"/></linearGradient><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d3a0" stop-opacity=".92"/><stop offset="1" stop-color="#e8b878" stop-opacity=".10"/></linearGradient><clipPath id="tc"><rect id="tr" x="0" y="0" width="0" height="2000"/></clipPath></defs>';
  const back = mk('path', { fill: 'url(#tw)', opacity: .5 }), body = mk('path', { fill: 'url(#tw)' }), gold = mk('path', { fill: 'url(#tg)', 'clip-path': 'url(#tc)' }), line = mk('path', { fill: 'none', stroke: '#fff', 'stroke-opacity': .9, 'stroke-width': 1.4 }), rect = $('#tr', svg);
  // smooth heights: each night leans on its neighbours, so weekends rise like a swell
  const lv = list.map(d => (rate(room, d) - R.base) / (R.we - R.base)), at = i => lv[clamp(i, 0, DAYS - 1)];
  const level = x => { const i = Math.floor(x), f = x - i, a = at(i) * .72 + (at(i - 1) + at(i + 1)) * .14, b = at(i + 1) * .72 + (at(i) + at(i + 2)) * .14, u = f * f * (3 - 2 * f); return a + (b - a) * u; };
  const yOf = (x, t, k) => H * (.60 - .36 * level(x)) + Math.sin(x * 1.9 + t * .9 + k) * H * .010 + Math.sin(x * .7 - t * .55 + k * 2) * H * .013;
  function path(t, k, up) { let d = ''; const n = DAYS * 5; for (let i = 0; i <= n; i++) { const x = i / 5; d += (i ? 'L' : 'M') + (x * step).toFixed(1) + ' ' + (yOf(x - .5, t, k) + up).toFixed(1); } return d; }
  function wave(t) { const top = path(t, 0, 0), end = `L${DAYS * step} ${H}L0 ${H}Z`; line.setAttribute('d', top); body.setAttribute('d', top + end); gold.setAttribute('d', top + end); back.setAttribute('d', path(t, 2.4, -H * .035) + end); }
  function size() { step = btn[0].offsetWidth; H = box.clientHeight; svg.setAttribute('viewBox', `0 0 ${DAYS * step} ${H}`); svg.style.width = DAYS * step + 'px'; svg.style.height = H + 'px'; btn.forEach((b, i) => b.style.setProperty('--y', (yOf(i, 0, 0)).toFixed(0) + 'px')); wave(clock); mark(); }
  let gx = 0, gw = 0, tx = 0, tw = 0;
  function mark() {
    const ia = s.a ? nights(start, s.a) : -1, ib = s.b ? nights(start, s.b) : hover > ia && ia >= 0 && !s.b ? hover : -1; tx = ia < 0 ? tx : ia * step; tw = ia < 0 ? 0 : (ib > ia ? ib - ia : 1) * step;
    if (calm || state.paused) { gx = tx; gw = tw; rect.setAttribute('x', gx); rect.setAttribute('width', gw); }
    btn.forEach((b, i) => { const a = i === ia, z = s.b && i === nights(start, s.b); b.classList.toggle('a', a); b.classList.toggle('b', !!z); b.classList.toggle('in', ia >= 0 && !!s.b && i >= ia && i < nights(start, s.b)); b.setAttribute('aria-pressed', a || !!z); });
  }
  function draw() {
    const c = price({ ...s, din: 0 }); mark(); total(c ? c.t : 0); box.closest('.tide').classList.toggle('has', !!c);
    out.textContent = note || (!s.a ? '입실할 날을 눌러 주세요.' : !s.b ? `${fmt(s.a)} 입실. 이제 퇴실할 날을 눌러 주세요.` : `${fmt(s.a)}부터 ${fmt(s.b)}까지, ${c.n}박`);
    sumEl.textContent = c ? (c.off ? '3박부터 10% 낮아진 가격입니다. ' : '') + '조식과 바다 욕실이 포함되어 있습니다.' : `평일 1박 ${won(R.base)}, 금요일과 토요일은 ${won(R.we)}`;
    go.textContent = c ? '이 날짜로 예약하기' : '예약 화면에서 고르기'; note = '';
  }
  strip.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || moved) return; note = choose(s, list[+b.dataset.i]); hover = -1; save(s); draw(); });
  strip.addEventListener('pointerover', e => { const b = e.target.closest('button'); hover = b && e.pointerType === 'mouse' ? +b.dataset.i : -1; mark(); }); strip.addEventListener('pointerleave', () => { hover = -1; mark(); });
  strip.addEventListener('keydown', e => { const n = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!n) return; e.preventDefault(); const b = btn[clamp(btn.indexOf(document.activeElement) + n, 0, DAYS - 1)]; b.focus({ preventScroll: true }); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); });
  // the mouse can pull the water sideways
  let down = null, moved = false, vx = 0;
  box.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; down = { x: e.clientX, l: box.scrollLeft }; moved = false; vx = 0; });
  addEventListener('pointermove', e => { if (!down) return; const d = e.clientX - down.x; if (Math.abs(d) > 6) { moved = true; box.classList.add('drag'); } if (moved) { const l = down.l - d; vx = l - box.scrollLeft; box.scrollLeft = l; } });
  addEventListener('pointerup', () => { if (!down) return; down = null; setTimeout(() => { moved = false; box.classList.remove('drag'); }, 0); });
  const names = () => { const i = clamp(Math.round((box.scrollLeft + box.clientWidth * .3) / step), 0, DAYS - 1), d = list[i], t = `${d.getFullYear()}년 ${d.getMonth() + 1}월`; if (monthEl.textContent !== t) monthEl.textContent = t; $('#t-prev').disabled = box.scrollLeft < 8; $('#t-next').disabled = box.scrollLeft > box.scrollWidth - box.clientWidth - 8; };
  box.addEventListener('scroll', names, { passive: true }); const page = k => box.scrollBy({ left: k * Math.max(step * 7, box.clientWidth * .6), behavior: calm ? 'auto' : 'smooth' }); $('#t-prev').onclick = () => page(-1); $('#t-next').onclick = () => page(1);
  go.addEventListener('click', () => save(s)); let clock = 0, seen = false, last = 0;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) requestAnimationFrame(tick); }, { rootMargin: '80px' }).observe(box);
  function tick(n) { if (!seen) return; requestAnimationFrame(tick); const dt = Math.min(.05, (n - last) / 1000); last = n; if (!down && Math.abs(vx) > .4) { box.scrollLeft += vx; vx *= .93; } if (!state.paused) clock += dt; if (!calm) { gx += (tx - gx) * .16; gw += (tw - gw) * .16; if (gw < .5) gw = 0; rect.setAttribute('x', gx.toFixed(1)); rect.setAttribute('width', gw.toFixed(1)); if (!state.paused) wave(clock); } }
  size(); addEventListener('resize', size); document.fonts?.ready.then(size); draw(); names(); if (s.a) { box.scrollLeft = Math.max(0, nights(start, s.a) * step - box.clientWidth * .3); gx = tx; }
  // choosing this room's page is choosing the room
  document.querySelectorAll('[data-book]').forEach(a => a.addEventListener('click', () => save(s)));
  return s;
}
