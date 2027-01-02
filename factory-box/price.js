// 예시 단가표와 계산. 실제 공장 단가로 바꾸면 그대로 쓸 수 있습니다.
export const TYPES = {
  mail: { name: '택배 상자', dim: [240, 180, 80], lim: [[80, 450], [60, 350], [30, 200]], boards: ['e', 'b', 'eb'], work: 160, days: 5, flat: (w, d, h) => [[w + 4 * h + 10, 2 * d + 4 * h - 10]] },
  tuck: { name: '단상자', dim: [70, 45, 150], lim: [[25, 200], [15, 150], [40, 300]], boards: ['sc', 'iv', 'e'], work: 90, days: 6, flat: (w, d, h) => [[2 * w + 2 * d + 15, h + 2 * d + 30]] },
  rigid: { name: '싸바리 상자', dim: [220, 160, 70], lim: [[70, 400], [70, 300], [25, 150]], boards: ['g15', 'g20'], work: 1500, days: 10, flat: (w, d, h) => [[w + 2 * h, d + 2 * h], [w + 6 + h, d + 6 + h]] },
  gable: { name: '손잡이 상자', dim: [160, 110, 100], lim: [[80, 260], [60, 200], [50, 220]], boards: ['iv', 'sc', 'e'], work: 180, days: 6, flat: (w, d, h) => [[2 * w + 2 * d + 15, h + 1.1 * d + 80]] },
};
const S46 = [788, 1091], SC = [1000, 1400];
export const BOARDS = { sc: { n: 'SC마닐라', t: .4, won: 420, s: S46 }, iv: { n: '아이보리', t: .4, won: 560, s: S46 }, e: { n: 'E골', t: 1.5, won: 1150, s: SC }, b: { n: 'B골', t: 3, won: 1250, s: SC }, eb: { n: 'EB골', t: 4.5, won: 1900, s: SC }, g15: { n: '합지 1.5 mm', t: 1.5, won: 2000, s: S46 }, g20: { n: '합지 2 mm', t: 2, won: 2350, s: S46 } };
export const PRINTS = { none: { n: '없음', plate: 0, run: 0, days: 0 }, one: { n: '한 가지 색', plate: 60000, run: 40, days: 1 }, full: { n: '컬러', plate: 180000, run: 110, days: 2 } };
export function nest([a, b], [sw, sh]) { const W = sw - 20, H = sh - 20, g = 4; const f = (x, y) => [Math.floor((W + g) / (x + g)), Math.floor((H + g) / (y + g))]; const p = f(a, b), q = f(b, a); return p[0] * p[1] >= q[0] * q[1] ? { n: p[0] * p[1], c: p, turn: false } : { n: q[0] * q[1], c: q, turn: true }; }
export function calc({ type, w, d, h, board, print, qty }) {
  const T = TYPES[type], B = BOARDS[board], P = PRINTS[print], flats = T.flat(w, d, h), fits = flats.map(f => nest(f, B.s)); if (fits.some(f => !f.n)) return { error: 'big', flats, B };
  const sheets = fits.reduce((s, f) => s + Math.ceil(qty / f.n * 1.03) + 10, 0), per = flats.reduce((s, f) => s + f[0] + f[1], 0);
  const paper = sheets * B.won, die = Math.round((55000 + per * 22) / 1000) * 1000, ink = P.plate + sheets * P.run, work = qty * T.work, total = Math.round((paper + die + ink + work) / 100) * 100;
  return { flats, fits, sheets, B, paper, die, ink, work, total, each: Math.round(total / qty), days: T.days + P.days + (qty > 3000 ? 4 : qty > 1000 ? 2 : 0) };
}
export function ship(days, now = new Date()) { const d = new Date(now); if (d.getHours() >= 16) d.setDate(d.getDate() + 1); while (days > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) days--; } return d; }
export const won = n => n.toLocaleString('ko-KR') + '원';
