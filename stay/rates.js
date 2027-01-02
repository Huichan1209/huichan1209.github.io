// Rooms, nightly rates and the stay a visitor is putting together. Kept in this tab only, never sent.
export const ROOMS = {
  dawn: { n: '새벽방', en: 'Dawn', img: 'room-dawn', base: 260000, we: 320000, max: 2, seed: 3, full: .16 },
  wave: { n: '물결방', en: 'Wave', img: 'room-wave', base: 310000, we: 370000, max: 3, seed: 8, full: .14 },
  dusk: { n: '노을방', en: 'Dusk', img: 'room-dusk', base: 360000, we: 430000, max: 3, seed: 21, full: .24 },
  suite: { n: '결 스위트', en: 'Gyeol', img: 'room-suite', base: 580000, we: 690000, max: 4, seed: 34, full: .34 } };
export const BATHS = ['06:30', '08:00', '10:00', '16:00', '17:30', '19:00', '20:30', '22:00'], DINNER = 75000, EXTRA = 40000, LONGEST = 14;
const now = new Date(); export const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
export const won = n => n.toLocaleString('ko-KR') + '원', key = d => d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate();
export const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n), nights = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
export const DOW = ['일', '월', '화', '수', '목', '금', '토'], fmt = d => `${d.getMonth() + 1}월 ${d.getDate()}일 (${DOW[d.getDay()]})`;
export const rate = (r, d) => d.getDay() === 5 || d.getDay() === 6 ? ROOMS[r].we : ROOMS[r].base;
export const full = (r, d) => { let x = Math.sin((key(d) + ROOMS[r].seed) * 12.9898) * 43758.5453; x -= Math.floor(x); return x < ROOMS[r].full + (d.getDay() === 6 ? .18 : 0); };
export const spanFull = (r, x, y) => { for (let d = x; d < y; d = add(d, 1)) if (full(r, d)) return true; return false; };
// dinner is counted once per night for every guest who joins
export function price(s) {
  if (!s.a || !s.b) return null; const n = nights(s.a, s.b); let sum = 0; for (let i = 0; i < n; i++) sum += rate(s.room, add(s.a, i));
  const ex = Math.max(0, s.g - 2) * EXTRA * n, off = n >= 3 ? Math.round((sum + ex) * .1 / 1000) * 1000 : 0, din = (s.din || 0) * DINNER; return { n, s: sum, ex, off, din, t: sum + ex - off + din };
}
const K = 'padogyeol', day = v => { const m = /^(\d{4})(\d\d)(\d\d)$/.exec(v || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
export function load() {
  let o = {}; try { o = JSON.parse(sessionStorage.getItem(K)) || {}; } catch { }
  const s = { room: ROOMS[o.room] ? o.room : 'dawn', a: day(o.a), b: day(o.b), g: Math.max(1, Math.min(4, +o.g || 2)), bath: BATHS.includes(o.bath) ? o.bath : '', din: Math.max(0, Math.min(4, +o.din || 0)) };
  return fit(s);
}
// a kept date can pass, sell out or be too long: drop only what no longer holds
export function fit(s) {
  s.g = Math.min(s.g, ROOMS[s.room].max); s.din = Math.min(s.din, s.g);
  if (s.a && (s.a < today || full(s.room, s.a))) s.a = s.b = null; if (!s.a || (s.b && (s.b <= s.a || nights(s.a, s.b) > LONGEST || spanFull(s.room, s.a, s.b)))) s.b = null; return s;
}
export function save(s) { try { sessionStorage.setItem(K, JSON.stringify({ room: s.room, a: s.a ? String(key(s.a)) : '', b: s.b ? String(key(s.b)) : '', g: s.g, bath: s.bath, din: s.din })); } catch { } }
export function clear() { try { sessionStorage.removeItem(K); } catch { } }
// the next press on a day: check-in first, then check-out. Returns a note when the choice had to change
export function choose(s, d) {
  if (!s.a || s.b || d <= s.a) { if (full(s.room, d)) return '그날은 만실입니다. 다른 날을 골라 주세요.'; s.a = d; s.b = null; return ''; }
  if (spanFull(s.room, s.a, d)) { if (!full(s.room, d)) s.a = d; return '사이에 만실인 날이 있어 입실일을 다시 잡았습니다.'; }
  if (nights(s.a, d) > LONGEST) return '한 번에 14박까지 예약할 수 있습니다.'; s.b = d; return '';
}
