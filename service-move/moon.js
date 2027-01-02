// 손 없는 날 달력. 날마다 그날 뜨는 달을 그린다.
import { $, $$, store } from './shell.js';
import { lunar, dayInfo, key, parse, say } from './price.js';
export function calendar({ host, pick, onpick, show }) {
  const today = new Date(); today.setHours(0, 0, 0, 0); const first = new Date(today); first.setDate(first.getDate() + 3); const last = new Date(today.getFullYear(), today.getMonth() + 5, 0);
  let sel = store.get('date'); if (sel && (parse(sel) < first || parse(sel) > last)) sel = null; let start = sel ? parse(sel) : (() => { const d = new Date(first); while (dayInfo(d).l.day !== 19) d.setDate(d.getDate() + 1); return d; })(); let view = new Date(start.getFullYear(), start.getMonth(), 1);
  host.innerHTML = `<div class="month"><button type="button" data-m="-1" aria-label="이전 달"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2"><path d="M11.500 3 5.500 9l6 6"/></svg></button><h3 aria-live="polite"></h3><button type="button" data-m="1" aria-label="다음 달"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2"><path d="m6.500 3 6 6-6 6"/></svg></button></div><div class="wk" aria-hidden="true">${[...'일월화수목금토'].map(x => `<span>${x}</span>`).join('')}</div><div class="days"></div>`;
  const days = $('.days', host), h = $('h3', host), [b0, b1] = $$('.month button', host);
  function draw() {
    h.textContent = `${view.getFullYear()}년 ${view.getMonth() + 1}월`; b0.disabled = view <= new Date(today.getFullYear(), today.getMonth(), 1); b1.disabled = new Date(view.getFullYear(), view.getMonth() + 1, 1) > last; days.textContent = '';
    const n = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate(); for (let i = 1; i <= n; i++) { const d = new Date(view.getFullYear(), view.getMonth(), i), f = dayInfo(d), b = document.createElement('button'); b.type = 'button'; b.className = 'day' + (f.free ? ' free' : '') + (f.free && f.l.day > 28 ? ' thin' : ''); if (i === 1) b.style.gridColumnStart = d.getDay() + 1; b.dataset.k = key(d); b.disabled = d < first || d > last; b.setAttribute('aria-pressed', key(d) === sel); b.setAttribute('aria-label', `${say(d)}, 음력 ${f.l.day}일${f.free ? ', 손 없는 날' : ''}`); b.innerHTML = `<i style="--d:${Math.min(29, f.l.day - 1)}"></i><span class="n">${i}</span>`; days.append(b); }
  }
  function tell(d, chosen) { const f = dayInfo(d); show?.(f.l.day, f.free); if (pick) pick.innerHTML = `<b>${say(d)}</b>음력 ${f.l.month ? f.l.month + '월 ' : ''}${f.l.day}일${f.free ? ', 손 없는 날' : ''}<br>${chosen ? '견적에 이 날짜를 넣어 두었습니다.' : ''}`; }
  host.addEventListener('click', e => { const m = e.target.closest('[data-m]'), d = e.target.closest('.day'); if (m) { view = new Date(view.getFullYear(), view.getMonth() + +m.dataset.m, 1); draw(); } if (d) { sel = d.dataset.k; store.set('date', sel); $$('.day', days).forEach(b => b.setAttribute('aria-pressed', b === d)); tell(parse(sel), true); onpick?.(sel); dispatchEvent(new CustomEvent('date', { detail: sel })); } });
  draw(); tell(start, !!sel); return { get value() { return sel; } };
}
