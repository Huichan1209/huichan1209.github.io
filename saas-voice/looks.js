// 비단의 색, 등, 무늬. 숫자만 담긴 모습(look) 둘 사이는 섞을 수 있습니다.
import { hex } from './silk.js';
// 제 색, 빛을 받은 색, 그늘의 색. 그늘은 검게 죽지 않고 더 진한 제 색으로 간다
export const DYE = {
  cobalt: ['#1730e8', '#a4bdff', '#050a4a'], lemon: ['#ffe01c', '#fffde0', '#f59a00'], pink: ['#ff95ca', '#fff0f8', '#cf2f88'], paper: ['#e6ebff', '#ffffff', '#98a5e6'], night: ['#0c1a8c', '#6f8cff', '#04063a'], sky: ['#6d97ff', '#eef4ff', '#1c3fd6'],
};
export const dye = (...n) => { if (n.length === 1) n = [n[0], n[0], n[0]]; return { base: n.map(k => hex(DYE[k][0])), sheen: n.map(k => hex(DYE[k][1])), deep: n.map(k => hex(DYE[k][2])) }; };
export const LIGHTS = [{ p: [-2.6, 1.1, .8], u: [.3, 1, 0], c: [27, 28, 30] }, { p: [2.2, 1.9, .9], u: [.8, -.8, 0], c: [9, 9.6, 12] }, { p: [.3, -1.6, 3.2], u: [1.2, 0, 0], c: [1.6, 1.65, 1.9] }];
// 가로 화면과 세로 화면은 천의 비율과 눈의 자리가 다르다
export const FRAME = {
  wide: { grid: [336, 180], frame: 1.6, fov: .27, eye: [0, -1.1, 3.1], back: [0, -1.5, 4.22] },
  tall: { grid: [176, 300], frame: .5, fov: .45, eye: [0, -1.0, 3.1], back: [0, -1.2, 3.62] },
};
export const isTall = () => innerWidth / innerHeight < .8;
export const still3 = v => [v, v, v];
export const base = f => ({ eye: f.eye, fov: f.fov, at: [0, .02, 0], wave: [4, .9], gust: [0, -4, .34], lift: 0, squeeze: [.93, 1.01], pull: still3([0, 0]), homes: still3(.003), ptr: [0, 0, 0, .17], fill: [.065, .075, .13], exp: 1.5, rough: .33, aniso: .72, shadow: 0, pa: [0, 0], b0: [0, 0, 1, 1], b1: [0, 0, 1, 1], wipe: [99, .05], bend: .9, sm: 0, mu: .01, fold: [0, 1, 0, 0], fine: 1, weave: 0, ...dye('cobalt') });
export const mix = (a, b, t) => typeof a === 'number' ? a + (b - a) * t : a.map((v, i) => mix(v, b[i], t));
export const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
// 장면표: [자리, 바뀌는 값들]. 적지 않은 값은 앞 장면 그대로 간다
export function track(first, keys) { let s = first; const K = keys.map(([p, o]) => ({ p, s: s = { ...s, ...o } })); return p => { let i = K.findIndex(k => k.p > p); if (i === 0) return K[0].s; if (i < 0) return K.at(-1).s; const a = K[i - 1], b = K[i], t = ease((p - a.p) / (b.p - a.p)), o = {}; for (const k in a.s) o[k] = mix(a.s[k], b.s[k], t); return o; }; }

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const FAT = 'Gasoek', IT = 'Playfair', BODY = 'SUITs';
export const fonts = t => Promise.all([document.fonts.load(`100px ${FAT}`, t || '받아적음'), document.fonts.load(`italic 900 100px ${IT}`, 'Decided'), document.fonts.load(`600 40px ${BODY}`, t || '받아적음')]).catch(() => {});
/** 글줄들을 폭에 꽉 차게. lines: [글, 크기 비율, 색, 글꼴] */
export function words(w, h, items) { const c = canvas(w, h), x = c.getContext('2d'); for (const { t, font = `$px ${FAT}`, size, x: px = .5, y = .5, color = '#fff', align = 'center', fit } of items) { let s = size * h; x.font = font.replace('$', s); if (fit) { const m = x.measureText(t).width; s *= fit * w / m; x.font = font.replace('$', s); } x.textAlign = align; x.textBaseline = 'middle'; x.fillStyle = color; x.fillText(t, px * w, y * h); } return c; }
/** 천 아래에서 밀어 올릴 모양. 빨강은 높이, 초록은 둘레를 편평하게, 파랑은 짜 넣을 무늬 */
export function relief(src, soft = 6, flat = 60) { const { width: w, height: h } = src, a = canvas(w, h), x = a.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'lighter'; for (const [col, b] of [['#f00', soft], ['#0f0', flat], ['#00f', 1.2]]) { const k = canvas(w, h), y = k.getContext('2d'); if ('filter' in y) { y.filter = `blur(${b}px)`; y.drawImage(src, 0, 0); y.filter = 'none'; } else { const q = Math.max(2, b), s = canvas(w / q, h / q); s.getContext('2d').drawImage(src, 0, 0, w / q, h / q); y.drawImage(s, 0, 0, w, h); } y.globalCompositeOperation = 'source-in'; y.fillStyle = col; y.fillRect(0, 0, w, h); x.drawImage(k, 0, 0); } return a; }
