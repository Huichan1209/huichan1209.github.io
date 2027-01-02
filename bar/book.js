// Seats, free tables and the choices that travel between the pages. The home page and /reserve/ both use this.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const DRINKS = { 'red-garden': ['붉은 정원', 'Red Garden'], 'honey-highball': ['벌꿀 하이볼', 'Honey Highball'], 'rose-margarita': ['장미 마가리타', 'Rose Margarita'], 'forest-martini': ['숲속 마티니', 'Forest Martini'] };
const WD = ['일', '월', '화', '수', '목', '금', '토'], NUM = ['', '한 명', '두 명', '세 명', '네 명', '다섯 명', '여섯 명'];
export const TIMES = ['18:00', '19:00', '19:30', '20:30', '21:30', '22:30'];
export const ZONES = [['z-bar', '바', [2, 2, 2, 2]], ['z-wall', '벽 쪽 테이블', [2, 2, 2, 2]], ['z-mid', '가운데 테이블', [4, 4]], ['z-room', '안쪽 방', [6]]];
export const SEATS = ZONES.flatMap(([z, n, caps]) => caps.map((cap, i) => ({ id: `${z}${i}`, z, cap, name: n === '안쪽 방' ? n : `${n}\u00a0${i + 1}번` })));
export const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ h >>> 13) >>> 0) / 2 ** 32; };
const KEY = 'night-garden';
export const load = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { return {}; } };
export const save = o => { try { sessionStorage.setItem(KEY, JSON.stringify({ ...load(), ...o })); } catch {} };
const key = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

export function booking({ onPaint, doneText } = {}) {
  const kept = load(), st = { day: null, time: TIMES.includes(kept.time) ? kept.time : '19:30', n: kept.n >= 1 && kept.n <= 6 ? kept.n : 2, seat: null };
  const days = [...Array(12)].map((_, i) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i); return d; });
  const past = t => { const n = new Date(); return st.day && st.day.toDateString() === n.toDateString() && +t.slice(0, 2) * 60 + +t.slice(3) <= n.getHours() * 60 + n.getMinutes() + 30; };
  const taken = (s, t = st.time) => hash(`${st.day.getMonth()}.${st.day.getDate()}.${t}.${s.id}`) < (st.day.getDay() >= 5 ? .40 : .24) + (/^(19:30|20:30)$/.test(t) ? .12 : -.06);
  const ok = (s, t) => !past(t || st.time) && !taken(s, t) && s.cap >= st.n && (st.n > 1 || s.cap === 2) && !(s.cap === 6 && st.n < 4);
  const dayText = () => `${st.day.getMonth() + 1}월 ${st.day.getDate()}일 ${WD[st.day.getDay()]}요일`;
  $('#days').innerHTML = days.map((d, i) => `<label><input type="radio" name="day" value="${i}"${d.getDay() === 1 ? ' disabled' : ''}><span>${i ? WD[d.getDay()] + '요일' : '오늘'}<b>${d.getDate()}</b>${d.getDay() === 1 ? '휴무' : d.getMonth() + 1 + '월'}</span></label>`).join('');
  $('#times').innerHTML = TIMES.map(t => `<label><input type="radio" name="time" value="${t}"${t === st.time ? ' checked' : ''}><span>${t}</span></label>`).join('');
  const keep = () => save({ day: key(st.day), time: st.time, n: st.n, seat: st.seat?.id || null });
  function paint() {
    $$('#times input').forEach(i => { i.disabled = past(i.value); }); $('#num').textContent = NUM[st.n]; $('#less').disabled = st.n <= 1; $('#more').disabled = st.n >= 6;
    let free = 0; $$('.seat').forEach(b => { const s = SEATS.find(x => x.id === b.dataset.id), f = ok(s); free += f; if (!f && st.seat === s) st.seat = null; b.disabled = !f; b.classList.toggle('free', f); b.classList.toggle('me', st.seat === s); b.setAttribute('aria-pressed', st.seat === s); b.setAttribute('aria-label', `${s.name}, ${s.cap}인석, ${f ? '예약 가능' : '예약할 수 없음'}`); });
    $('#floor').classList.toggle('picked', !!st.seat);
    const alt = free ? null : TIMES.find(t => SEATS.some(s => ok(s, t)));
    $('#floorMsg').textContent = free ? `${NUM[st.n]} 앉을 자리가 ${free}곳 남아 있습니다` : alt ? `이 시간은 모두 찼습니다. ${alt}에는 자리가 있습니다.` : '이날은 모두 찼습니다. 다른 날짜를 골라 주세요.';
    $('#picked').textContent = st.seat ? `${dayText()} ${st.time}, ${NUM[st.n]}. ${st.seat.name}` : '마음에 드는 촛불을 골라 주세요'; $('#err').textContent = '';
    keep(); onPaint?.(st, { ok, dayText, num: NUM[st.n] });
  }
  { let first = days.findIndex(d => key(d) === kept.day && d.getDay() !== 1); if (first < 0) first = days.findIndex((d, i) => d.getDay() !== 1 && (i > 0 || new Date().getHours() < 18)); $(`#days input[value="${first}"]`).checked = true; st.day = days[first]; const s = SEATS.find(x => x.id === kept.seat); if (s && ok(s)) st.seat = s; }
  $('#days').addEventListener('change', e => { st.day = days[+e.target.value]; paint(); });
  $('#times').addEventListener('change', e => { st.time = e.target.value; paint(); });
  $('#less').onclick = () => { st.n--; paint(); }; $('#more').onclick = () => { st.n++; paint(); };
  $('#floor').addEventListener('click', e => { const b = e.target.closest('.seat'); if (!b || b.disabled) return; const s = SEATS.find(x => x.id === b.dataset.id); st.seat = st.seat === s ? null : s; paint(); });
  const name = $('#fName'), tel = $('#fTel');
  tel.addEventListener('input', e => { const d = e.target.value.replace(/\D/g, '').slice(0, 11); e.target.value = d.length < 4 ? d : d.length < 8 ? `${d.slice(0, 3)}-${d.slice(3)}` : `${d.slice(0, 3)}-${d.slice(3, d.length - 4)}-${d.slice(-4)}`; });
  for (const el of [name, tel]) el.addEventListener('input', () => { el.removeAttribute('aria-invalid'); $('#err').textContent = ''; });
  $('#bookForm').addEventListener('submit', e => {
    e.preventDefault(); for (const el of [name, tel]) el.removeAttribute('aria-invalid');
    const bad = (m, el) => { $('#err').textContent = m; el?.setAttribute('aria-invalid', 'true'); el?.focus(); };
    if (!st.seat) { bad('먼저 촛불이 켜진 자리를 하나 골라 주세요.'); $('.seat.free')?.focus({ preventScroll: true }); return; }
    if (!name.value.trim()) return bad('예약하실 분 이름을 적어 주세요.', name);
    if (!/^01\d-\d{3,4}-\d{4}$/.test(tel.value)) return bad('연락처를 010-0000-0000 형태로 적어 주세요.', tel);
    $('#doneT').textContent = `${name.value.trim()} 님, ${dayText()} ${st.time}에 ${st.seat.name.replace(/ /g, '\u00a0')} 촛불을 켜\u00a0두겠습니다`;
    const more = $('#doneMore'); if (more) { more.textContent = doneText?.() || ''; more.hidden = !more.textContent; }
    $('#ask').hidden = true; $('#done').hidden = false; $('#bookForm').classList.add('sent'); $('#done').focus({ preventScroll: true }); { const r = $('#done').getBoundingClientRect(), y = innerHeight - r.height - 48; if (r.top < 90 || r.bottom > innerHeight) scrollTo({ top: scrollY + r.top - Math.max(100, y), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
  });
  $('#again').onclick = () => { $('#done').hidden = true; $('#ask').hidden = false; $('#bookForm').classList.remove('sent'); st.seat = null; name.value = tel.value = ''; paint(); };
  paint(); return { st, paint };
}
