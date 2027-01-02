// 내 저녁 짜기: 고른 무대, 겹치는 시간, 걷는 시간을 계산한다. 화면과 따로 두어 그대로 시험할 수 있다.
import { SETS, byId, ofNight, WALK, hm } from './data.js';
const KEY = 'bam-plan'; let st = { pick: [], stay: {} }; try { const v = JSON.parse(sessionStorage.getItem(KEY)); if (v && Array.isArray(v.pick)) st = { pick: v.pick.filter(i => byId[i]), stay: v.stay || {} }; } catch {}
const subs = new Set(), save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch {} subs.forEach(f => f()); };
export const plan = {
  get pick() { return st.pick; }, has: id => st.pick.includes(id), on: f => { subs.add(f); return () => subs.delete(f); },
  toggle(id) { st.pick = st.pick.includes(id) ? st.pick.filter(x => x !== id) : [...st.pick, id]; save(); return st.pick.includes(id); },
  /** stay[a-b] = 'a' 앞 무대를 끝까지, 'b' 뒤 무대를 처음부터 */
  prefer(a, b, v) { st.stay[a + '-' + b] = v; save(); }, clear(n) { st.pick = st.pick.filter(i => n && byId[i].night !== n); save(); }, set(ids) { st.pick = ids.slice(); save(); },
};
/** 하룻밤의 움직임: 무대마다 들어가고 나오는 시각, 걷는 구간, 놓치는 분 */
export function evening(night, pick = st.pick, stay = st.stay) {
  const L = ofNight(night).filter(s => pick.includes(s.id)).map(s => ({ s, in: s.a, out: s.b })), moves = [];
  for (let i = 0; i < L.length - 1; i++) {
    const A = L[i], B = L[i + 1], walk = A.s.stage === B.s.stage ? 0 : WALK, need = A.s.b + walk - B.s.a, key = A.s.id + '-' + B.s.id, mode = stay[key] || 'a'; 
    if (need > 0) { if (mode === 'a') B.in = Math.min(B.s.b, A.s.b + walk); else A.out = Math.max(A.in, B.s.a - walk); }
    moves.push({ a: A.s, b: B.s, walk, clash: Math.max(0, need), overlap: Math.max(0, A.s.b - B.s.a), mode, leave: A.out, wait: Math.max(0, B.in - A.out - walk) });
  }
  const lost = L.reduce((n, x) => n + (x.in - x.s.a) + (x.s.b - x.out), 0), heard = L.reduce((n, x) => n + Math.max(0, x.out - x.in), 0);
  return { list: L, moves, lost, heard, walk: moves.reduce((n, m) => n + m.walk, 0), from: L[0]?.in, to: L.at(-1)?.out };
}
export const dur = m => m < 60 ? `${m}분` : `${Math.floor(m / 60)}시간${m % 60 ? ` ${m % 60}분` : ''}`;
export { SETS, byId, ofNight, hm, WALK };
