// The calendar on the first page. What is chosen here is kept and carried to every other page.
import { ROOMS, today, won, key, add, nights, DOW, fmt, rate, full, spanFull, price, load, save, choose, EXTRA } from './rates.js';
const $ = s => document.querySelector(s);

export function initBooking() {
  const s = load(); let shown = 0, front = 0, raf = 0, focusKey = null, view = s.a ? new Date(s.a.getFullYear(), s.a.getMonth(), 1) : new Date(today.getFullYear(), today.getMonth() + (today.getDate() > 22 ? 1 : 0), 1);
  const days = $('#days'), hint = $('#hint'), err = $('#err');
  function draw() {
    $('#month').textContent = `${view.getFullYear()}년 ${view.getMonth() + 1}월`; $('#prev').disabled = view <= today; $('#next').disabled = nights(today, view) > 330; month(days, s, view, choice);
    if (focusKey) { days.querySelector(`[data-k="${focusKey}"]`)?.focus(); focusKey = null; } sum();
  }
  function choice(d) { err.textContent = ''; focusKey = key(d); const note = choose(s, d); draw(); if (note) hint.textContent = note; }
  function sum() {
    const r = ROOMS[s.room], c = price({ ...s, din: 0 }); save(s); $('#gn').textContent = s.g + '명'; $('#gm').disabled = s.g <= 1; $('#gp').disabled = s.g >= r.max; hint.textContent = say(s);
    $('#lines').innerHTML = lines(s, c); $('.total').classList.toggle('none', !c); $('#submit').textContent = c ? '이 일정으로 예약하기' : s.a ? '퇴실일을 골라 주세요' : '날짜를 골라 주세요'; roll(c ? c.t : 0);
  }
  function roll(to) { cancelAnimationFrame(raf); const from = shown, t0 = performance.now(), D = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 700; (function f(t) { const p = Math.min(1, Math.max(0, (t - t0) / D)), e = 1 - Math.pow(1 - p, 4); shown = Math.round((from + (to - from) * e) / 1000) * 1000; if (p >= 1) shown = to; $('#total').textContent = won(shown); if (p < 1) raf = requestAnimationFrame(f); })(t0); }
  function setRoom(r) {
    if (!ROOMS[r]) return; if (r !== s.room) { s.room = r; if (s.g > ROOMS[r].max) s.g = ROOMS[r].max; if (s.a && (full(r, s.a) || (s.b && spanFull(r, s.a, s.b)))) s.a = s.b = null; }
    document.querySelector(`[name=room][value=${r}]`).checked = true; const o = [$('#bp0'), $('#bp1')], src = `./media/${ROOMS[r].img}.webp`; if (!o[front].src.endsWith(src.slice(1))) { front ^= 1; o[front].src = src; o[front].decode?.().catch(() => {}).then(() => { o[front].classList.add('on'); o[front ^ 1].classList.remove('on'); }); }
    draw(); $('#book').dispatchEvent(new CustomEvent('room', { detail: r }));
  }
  document.querySelectorAll('[name=room]').forEach(i => i.addEventListener('change', () => setRoom(i.value)));
  $('#prev').onclick = () => { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); draw(); }; $('#next').onclick = () => { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); draw(); };
  $('#gm').onclick = () => { s.g = Math.max(1, s.g - 1); sum(); }; $('#gp').onclick = () => { s.g = Math.min(ROOMS[s.room].max, s.g + 1); sum(); };
  days.addEventListener('keydown', arrows);
  $('#form').addEventListener('submit', e => { e.preventDefault(); if (!price(s)) { err.textContent = s.a ? '퇴실할 날짜를 달력에서 골라 주세요.' : '달력에서 입실할 날짜부터 골라 주세요.'; days.querySelector('button:not(:disabled)')?.focus(); return; } save(s); location.href = './book/'; });
  $('#bp0').classList.add('on'); setRoom(s.room); return { pick: setRoom, room: () => s.room };
}

// shared with the booking page: one month of day buttons, the line under it and the bill
export function month(box, s, view, choice) {
  const first = view.getDay(), len = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate(), { a, b, room } = s; box.innerHTML = '';
  for (let i = 1; i <= len; i++) {
    const d = new Date(view.getFullYear(), view.getMonth(), i), k = key(d), el = document.createElement('button'); el.type = 'button'; el.dataset.k = k; if (i === 1) el.style.gridColumnStart = first + 1;
    const past = d < today, f = !past && full(room, d), canOut = a && !b && d > a && !spanFull(room, a, d); el.disabled = past || (f && !canOut); // a sold-out night can still be a check-out morning
    if (a && b && d >= a && d <= b) { el.classList.add('in'); if (d.getDay() === 0 || i === 1) el.classList.add('l'); if (d.getDay() === 6 || i === len) el.classList.add('r'); }
    if (a && k === key(a)) el.classList.add('a'); if (b && k === key(b)) el.classList.add('b');
    el.setAttribute('aria-pressed', !!((a && k === key(a)) || (b && k === key(b)))); el.setAttribute('aria-label', `${fmt(d)}, ${past ? '지난 날짜' : f ? '만실' : won(rate(room, d))}`);
    el.innerHTML = `<b>${i}</b><i>${past ? '' : f ? '만실' : rate(room, d) / 10000 + '만'}</i>`; if (f) el.classList.add('full'); el.addEventListener('click', () => choice(d)); box.append(el);
  }
}
export const say = s => !s.a ? '입실할 날짜를 눌러 주세요. 날짜 아래는 1박 요금입니다.' : !s.b ? `${fmt(s.a)} 입실, 이제 퇴실할 날짜를 눌러 주세요.` : `${fmt(s.a)} 오후 3시 입실, ${fmt(s.b)} 오전 11시 퇴실`;
export const lines = (s, c) => (c ? [[`${ROOMS[s.room].n} ${c.n}박`, won(c.s)], ...(c.ex ? [[`추가 인원 ${s.g - 2}명`, won(c.ex)]] : []), ...(c.off ? [['연박 할인 10%', '-' + won(c.off)]] : []), ...(c.din ? [[`저녁 식탁 ${s.din}명`, won(c.din)]] : [])] : [[ROOMS[s.room].n, '날짜를 고르면 계산됩니다']]).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
export function arrows(e) { const n = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!n) return; e.preventDefault(); const L = [...e.currentTarget.children]; let i = L.indexOf(document.activeElement) + n; while (L[i]?.disabled) i += Math.sign(n); L[i]?.focus(); }
