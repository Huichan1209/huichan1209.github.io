// 예시 요금표. 숫자를 바꾸면 모든 쪽의 금액이 같이 바뀝니다.
export const TRUCKS = [
  { id: '1', name: '1톤', cap: 7, box: [3.5, 1.7, 2.02], base: 350000, km: 1300 },
  { id: '2.5', name: '2.5톤', cap: 14, box: [4.3, 1.9, 2.0], base: 680000, km: 1700 },
  { id: '5', name: '5톤', cap: 28, box: [6.2, 2.3, 2.3], base: 1180000, km: 2300 },
  { id: '5+1', name: '5톤과 1톤', cap: 35, box: [6.2, 2.3, 2.3], base: 1530000, km: 3400 },
];
// 부피는 ㎥, 크기는 가로 세로 높이 m
export const ITEMS = {
  bed: { name: '침대', v: 1.5, d: [1.25, 2.1, .86] }, sofa: { name: '소파', v: 1.7, d: [2.15, .93, .85] }, arm: { name: '안락의자', v: .6, d: [.76, .92, .94] }, wardrobe: { name: '옷장', v: 1.6, d: [1.1, .66, 1.95] },
  shelf: { name: '책장', v: .9, d: [1.08, .5, 1.82] }, desk: { name: '책상', v: .9, d: [1.3, .66, 1.2] }, table: { name: '식탁', v: 1.0, d: [1.1, 1.1, .76] }, chair: { name: '의자', v: .25, d: [.45, .5, .92] },
  fridge: { name: '냉장고', v: 1.2, d: [.62, .68, 1.76] }, washer: { name: '세탁기', v: .6, d: [.6, .66, .85] }, tv: { name: 'TV', v: .25, d: [1.24, .24, .8] }, plant: { name: '화분', v: .35, d: [.7, .7, 1.5] }, carton: { name: '상자', v: .12, d: [.52, .4, .38] },
};
export const SETS = {
  studio: { name: '원룸이사', load: { bed: 1, desk: 1, chair: 1, washer: 1, plant: 1, carton: 8 } },
  family: { name: '가정이사', load: { bed: 2, sofa: 1, arm: 1, wardrobe: 2, shelf: 1, desk: 1, table: 1, chair: 4, fridge: 1, washer: 1, tv: 1, plant: 2, carton: 26 } },
  office: { name: '사무실이사', load: { desk: 6, chair: 8, shelf: 3, table: 1, plant: 2, carton: 20 } },
  storage: { name: '보관이사', load: { bed: 1, sofa: 1, arm: 1, shelf: 1, table: 1, chair: 2, fridge: 1, carton: 12 } },
};
export const WAYS = { full: { name: '포장이사', x: 1, note: '싸고 풀고 제자리에 놓는 것까지' }, half: { name: '반포장이사', x: .82, note: '큰 짐과 부엌만 싸 드립니다' }, plain: { name: '일반이사', x: .64, note: '직접 싼 짐을 옮겨 드립니다' } };
export const volume = load => Object.entries(load).reduce((s, [k, n]) => s + (ITEMS[k]?.v || 0) * n, 0);
export const truckFor = v => TRUCKS.find(t => v <= t.cap) || TRUCKS.at(-1);
export const over = v => v > TRUCKS.at(-1).cap;
const ladder = f => f <= 1 ? 0 : f <= 5 ? 120000 : f <= 10 ? 150000 : f <= 15 ? 200000 : 260000;
export function quote({ load, way = 'full', km = 10, from = { floor: 1, lift: true }, to = { floor: 1, lift: true }, date = null, months = 0 }) {
  const v = volume(load), t = truckFor(v), rows = []; const base = t.base * WAYS[way].x;
  rows.push([`${t.name} ${WAYS[way].name}`, base]); const far = Math.max(0, km - 10) * t.km; if (far) rows.push([`거리 ${km}km`, far]);
  for (const [n, p] of [['나가는 집', from], ['들어가는 집', to]]) { const c = p.lift ? 0 : ladder(p.floor); if (c) rows.push([`${n} 사다리차, ${p.floor}층`, c]); }
  if (months) rows.push([`보관 ${months}달`, Math.ceil(v) * 9000 * months]);
  if (date) { const d = dayInfo(date); if (d.free) rows.push(['손 없는 날', base * .12]); if (d.sat) rows.push(['토요일', base * .06]); if (d.last) rows.push(['월말', base * .05]); }
  for (const r of rows) r[1] = Math.max(1, Math.round(r[1] / 10000)) * 10000; // 줄마다 만 원 단위로 맞춰 합계와 어긋나지 않게
  return { v, truck: t, rows, total: rows.reduce((s, r) => s + r[1], 0) };
}
// 음력 날짜: 끝자리가 9나 0이면 손 없는 날
let F; try { F = new Intl.DateTimeFormat('en-u-ca-dangi', { month: 'numeric', day: 'numeric', timeZone: 'Asia/Seoul' }); if (!/dangi|chinese/.test(F.resolvedOptions().calendar)) F = null; } catch { F = null; }
const NEW = Date.UTC(2026, 0, 18, 19, 52), SYN = 29.530588853 * 864e5;
export function lunar(d) {
  if (F) { const p = F.formatToParts(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 3))); const g = t => parseInt(p.find(x => x.type === t)?.value, 10); const day = g('day'), month = g('month'); if (day) return { day, month, leap: /bis/.test(p.find(x => x.type === 'month')?.value || '') }; }
  const age = (((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 14, 59) - NEW) % SYN) + SYN) % SYN; return { day: Math.min(30, Math.floor(age / 864e5) + 1), month: 0 };
}
export function dayInfo(d) { d = typeof d === 'string' ? parse(d) : d; const l = lunar(d), e = l.day % 10, end = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); return { l, free: e === 9 || e === 0, sat: d.getDay() === 6, sun: d.getDay() === 0, last: d.getDate() > end - 3 }; }
export const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const say = d => `${d.getMonth() + 1}월 ${d.getDate()}일 ${'일월화수목금토'[d.getDay()]}요일`;
