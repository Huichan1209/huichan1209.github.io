// The booking page. It opens with whatever was chosen elsewhere, keeps every change, and sends nothing.
import { shell, $, $$, clamp, calm, roller } from './shell.js';
import { ROOMS, today, won, add, nights, fmt, full, spanFull, price, load, save, clear, choose } from './rates.js';
import { month, say, lines, arrows } from './booking.js';
const root = new URL('./', import.meta.url).href, img = (r, wide) => `${root}media/h-${r}${wide ? '' : '-m'}.webp`;

export function book() {
  const { tint } = shell(); let s = load(), front = 0, focusKey = null, view = s.a ? new Date(s.a.getFullYear(), s.a.getMonth(), 1) : new Date(today.getFullYear(), today.getMonth() + (today.getDate() > 22 ? 1 : 0), 1);
  const days = $('#days'), hint = $('#hint'), err = $('#err'), total = roller($('#total'), won), pics = [$('#bp0'), $('#bp1')], bk = $('#bk');
  const bad = (el, m) => { err.textContent = m; $$('[aria-invalid]').forEach(n => n.removeAttribute('aria-invalid')); if (el?.tagName === 'INPUT') el.setAttribute('aria-invalid', 'true'); el?.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); el?.focus({ preventScroll: true }); };
  function draw() { $('#month').textContent = `${view.getFullYear()}년 ${view.getMonth() + 1}월`; $('#prev').disabled = view <= today; $('#next').disabled = nights(today, view) > 330; month(days, s, view, choice); if (focusKey) { days.querySelector(`[data-k="${focusKey}"]`)?.focus({ preventScroll: true }); focusKey = null; } sum(); }
  function choice(d) { err.textContent = ''; focusKey = d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(); const note = choose(s, d); draw(); if (note) hint.textContent = note; }
  function sum() {
    const r = ROOMS[s.room], c = price(s); save(s); hint.textContent = say(s); $('#gn').textContent = s.g + '명'; $('#gm').disabled = s.g <= 1; $('#gp').disabled = s.g >= r.max; s.din = Math.min(s.din, s.g); $('#dn').textContent = s.din ? s.din + '명' : '안 함'; $('#dm').disabled = !s.din; $('#dp').disabled = s.din >= s.g;
    $('#lines').innerHTML = lines(s, c); total(c ? c.t : 0); $('.total').classList.toggle('none', !c); $('#submit').textContent = c ? '예약하기' : s.a ? '퇴실일을 골라 주세요' : '날짜를 골라 주세요'; arc();
  }
  function setRoom(r, first) {
    let lost = false;
    if (r !== s.room) { s.room = r; s.g = Math.min(s.g, ROOMS[r].max); if (s.a && (full(r, s.a) || (s.b && spanFull(r, s.a, s.b)))) { s.a = s.b = null; lost = true; } }
    $(`[name=room][value=${r}]`).checked = true; document.title = `${ROOMS[r].n} 예약 | 파도결`; document.body.dataset.room = r; tint(); const u = img(r);
    if (first) { pics[0].src = u; pics[0].classList.add('on'); $('#bp-en').textContent = ROOMS[r].en; } else { front ^= 1; const p = pics[front], q = pics[front ^ 1]; p.src = u; p.decode().catch(() => { }).then(() => { p.classList.add('on'); q.classList.remove('on'); $('#bp-en').textContent = ROOMS[r].en; }); } draw(); if (lost) hint.textContent = `고르신 날에는 ${ROOMS[r].n}${r === 'suite' ? '가' : '이'} 비어 있지 않습니다. 날짜를 다시 골라 주세요.`;
  }
  $$('[name=room]').forEach(i => i.addEventListener('change', () => setRoom(i.value))); $$('[name=bath]').forEach(i => { i.checked = i.value === s.bath; i.addEventListener('change', () => { s.bath = i.value; sum(); }); });
  $('#prev').onclick = () => { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); draw(); }; $('#next').onclick = () => { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); draw(); }; days.addEventListener('keydown', arrows);
  $('#gm').onclick = () => { s.g = Math.max(1, s.g - 1); sum(); }; $('#gp').onclick = () => { s.g = Math.min(ROOMS[s.room].max, s.g + 1); sum(); }; $('#dm').onclick = () => { s.din = Math.max(0, s.din - 1); sum(); }; $('#dp').onclick = () => { s.din = Math.min(s.g, s.din + 1); sum(); };
  $('#ph').addEventListener('input', e => { const v = e.target.value.replace(/\D/g, '').slice(0, 11); e.target.value = v.length > 7 ? `${v.slice(0, 3)}-${v.slice(3, -4)}-${v.slice(-4)}` : v.length > 3 ? `${v.slice(0, 3)}-${v.slice(3)}` : v; });
  $('#form').addEventListener('submit', e => {
    e.preventDefault(); const c = price(s); if (!c) return bad(days.querySelector('button:not(:disabled)'), s.a ? '퇴실할 날짜를 달력에서 골라 주세요.' : '달력에서 입실할 날짜부터 골라 주세요.');
    if ($('#nm').value.trim().length < 2) return bad($('#nm'), '이름을 두 글자 이상 적어 주세요.'); if (!/^01\d-\d{3,4}-\d{4}$/.test($('#ph').value)) return bad($('#ph'), '연락처를 010-0000-0000 형식으로 적어 주세요.'); err.textContent = '';
    $('#done-pic').src = img(s.room, innerWidth > 760); $('#done-t').textContent = `${ROOMS[s.room].n}, ${fmt(s.a)}부터 ${c.n}박, ${s.g}명.${s.bath ? ` 바다 욕실은 ${s.bath},` : ''}${s.din ? ` 저녁 식탁은 ${s.din}명,` : ''} 합계 ${won(c.t)}입니다.`;
    const go = () => { bk.hidden = true; const d = $('#done'); d.hidden = false; d.prepend($('#arc')); document.body.classList.add('is-done'); scrollTo(0, 0); arc(); d.focus({ preventScroll: true }); }; if (document.startViewTransition && !calm) document.startViewTransition(go).finished.catch(() => { }); else go(); clear();
  });
  $('#again').onclick = () => { s = { ...load(), room: s.room }; $('#form').reset(); bk.hidden = false; bk.append($('#arc')); $('#done').hidden = true; document.body.classList.remove('is-done'); setRoom(s.room, true); scrollTo(0, 0); };

  // the stay drawn as one strip of sky, from the first afternoon to the last morning
  const cv = document.createElement('canvas'); $('#sky').append(cv); const g = cv.getContext('2d'), im = {}, HZ = { wave: .380, dusk: .684, blue: .39, dawn: .164 };
  for (const n in HZ) { const i = im[n] = new Image(); i.onload = () => arc(); i.src = `${root}media/${n}.webp`; }
  const pos = (n, day, h) => { const A = n > 1 ? .38 : .56, B = n > 1 ? .28 : .44, M = 1 - A - B; if (day <= 0) return clamp((h - 14) / 10) * A; if (day >= n) return A + M + clamp(h / 12) * B; return A + M * ((day - 1) + h / 24) / (n - 1); };
  function arc() {
    const c = price(s), n = c ? c.n : 1, W = cv.clientWidth, H = cv.clientHeight, D = Math.min(2, devicePixelRatio || 1); if (!W) return; cv.width = W * D; cv.height = H * D; g.setTransform(D, 0, 0, D, 0, 0); g.fillStyle = '#0a2a33'; g.fillRect(0, 0, W, H);
    const seg = [['wave', 0, -.02, pos(n, 0, 17)]]; for (let d = 0; d < n; d++) { seg.push(['dusk', 1, pos(n, d, d ? 16.5 : 16.6), pos(n, d, 20)], ['blue', 2, pos(n, d, 19), pos(n, d + 1, 5.6)], ['dawn', 3, pos(n, d + 1, 4.6), pos(n, d + 1, d + 1 === n ? 9.4 : 9)], ['wave', 4, pos(n, d + 1, 8.4), d + 1 === n ? 1.02 : pos(n, d + 1, 17)]); }
    for (const [k, , a, b] of seg) {
      const i = im[k]; if (!i.naturalWidth) continue; const x = a * W, w = (b - a) * W, fe = Math.min(W * .055, w * .32), hz = .56 * H; // every sea shares one horizon
      const sc = Math.max(H * 1.02 / i.naturalHeight / Math.max(.3, 1 - Math.abs(HZ[k] - .56) * 1.2), (w + 2 * fe) / i.naturalWidth), t = document.createElement('canvas'); t.width = Math.max(1, Math.ceil(w + 2 * fe)); t.height = Math.ceil(H); const q = t.getContext('2d');
      const iw = i.naturalWidth * sc, ih = i.naturalHeight * sc, ix = (t.width - iw) * (k === 'dusk' ? .52 : .5), iy = hz - HZ[k] * ih; if (iy > 0) { const sk = q.createLinearGradient(0, 0, 0, iy + 1); for (const [p, x] of k === 'dawn' ? [[0, '#a79fbd'], [.45, '#dcb5bb'], [1, '#fdd8bc']] : [[0, '#6fb2bf'], [1, '#7cbdc7']]) sk.addColorStop(p, x); q.fillStyle = sk; q.fillRect(0, 0, t.width, iy + 2); } q.drawImage(i, ix, iy, iw, ih);
      if (k === 'dusk' || k === 'dawn') { const c = k === 'dusk' ? '150,84,104' : '186,128,150', v = q.createLinearGradient(0, 0, t.width, 0); for (const [p, o] of [[0, 1], [.24, .9], [.46, 0], [.54, 0], [.76, .9], [1, 1]]) v.addColorStop(p, `rgba(${c},${o})`); q.fillStyle = v; q.fillRect(0, 0, t.width, t.height); q.fillStyle = `rgba(${k === 'dusk' ? '232,126,98' : '244,186,170'},${w < 110 ? .5 : .16})`; q.fillRect(0, 0, t.width, t.height); } // gold never meets blue directly, or it turns green
      q.globalCompositeOperation = 'destination-in'; const m = q.createLinearGradient(0, 0, t.width, 0), e = 2 * fe / t.width; if (a > .001) { m.addColorStop(0, 'transparent'); m.addColorStop(Math.min(.5, e), '#000'); } else m.addColorStop(0, '#000'); if (b < .999) { m.addColorStop(Math.max(.5, 1 - e), '#000'); m.addColorStop(1, 'transparent'); } else m.addColorStop(1, '#000'); q.fillStyle = m; q.fillRect(0, 0, t.width, t.height); g.drawImage(t, x - fe, 0);
    }
    const L = [[0, 15, '입실', s.a ? fmt(s.a).replace(/ \(.*/, '') : ''], ...(s.din ? [[0, 18, '저녁 식탁', s.din + '명']] : []), ...(s.bath ? [[+s.bath.slice(0, 2) < 12 ? 1 : 0, +s.bath.slice(0, 2) + s.bath.slice(3) / 60, '바다 욕실', s.bath]] : []), [n, 11, '퇴실', s.b ? fmt(s.b).replace(/ \(.*/, '') : '']];
    L.sort((x, y) => pos(n, x[0], x[1]) - pos(n, y[0], y[1])); let px = -999, up = false; const lift = L.map(([d, h]) => { const x = pos(n, d, h) * W, near = x - px < (W < 700 ? 74 : 104); up = near && !up; px = x; return up; });
    const x0 = pos(n, L[0][0], L[0][1]) * W, pad = L.map(([d, h], j) => { const x = pos(n, d, h) * W; return W < 700 && j && j < L.length - 1 && x - x0 < 74 ? x0 + 74 - x : 0; }); // on a phone the middle labels start clear of the arrival label
    $('#marks').innerHTML = L.map(([d, h, a, b], j) => { const p = pos(n, d, h); return `<li style="left:${(p * 100).toFixed(2)}%;${pad[j] ? `padding-left:${pad[j].toFixed(0)}px` : ''}" class="${p > .8 ? 'end ' : ''}${lift[j] ? 'up' : ''}"><b>${a}</b><span>${b || (h === 15 ? '오후 3시' : '오전 11시')}</span></li>`; }).join('');
  }
  addEventListener('resize', arc); setRoom(s.room, true); document.fonts?.ready.then(arc);
}
