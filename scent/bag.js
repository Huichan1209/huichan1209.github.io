import { $, $$, SCENT, KEYS, byId, won, cart, count, totals, setQ, clear, line, roll, FREE, GIFT, ROOT, reduced, header, scroller, save } from './shell.js';
header(); scroller();
const paper = $('#paper'), still = $('#still'), title = $('#gT');
/* ---------- 왼쪽: 담은 것들이 나란히 선다. 많이 담을수록 넓어진다 */
const shots = {}; function drawStill() {
  const n = {}; Object.entries(cart.items).forEach(([k, q]) => { const p = byId[k].small ? k : byId[k].pic; n[p] = (n[p] || 0) + q; }); const want = Object.keys(n).length ? n : { vials: 1 };
  Object.keys(shots).forEach(k => { if (!want[k]) { const d = shots[k]; delete shots[k]; d.style.setProperty('--n', .0001); setTimeout(() => d.remove(), reduced ? 0 : 1100); } });
  Object.entries(want).forEach(([k, q]) => { let d = shots[k]; if (!d) { d = shots[k] = document.createElement('div'); d.innerHTML = `<img src="${ROOT}media/${k === 'vials' ? 'n/n-musk' : k.endsWith('-10') ? `t/${k}` : `p/${k}-m`}.webp" alt="">`; if (still.childElementCount && !reduced) { d.className = 'new'; requestAnimationFrame(() => requestAnimationFrame(() => d.classList.remove('new'))); } still.append(d); } d.style.setProperty('--n', 1 + (q - 1) * .35); });
}
/* ---------- 날짜: 내일부터, 일요일은 쉰다 */
const days = () => { const o = [], d = new Date(); if (d.getHours() >= 14) d.setDate(d.getDate() + 1); while (o.length < 5) { d.setDate(d.getDate() + 1); if (d.getDay() && !(d.getMonth() === 0 && d.getDate() === 1)) o.push([`${d.getMonth() + 1}월 ${d.getDate()}일`, '일월화수목금토'[d.getDay()] + '요일']); } return o; };
const F = { name: '', tel: '', addr: '', addr2: '', memo: '', day: 0, pay: '무통장 입금', vial: null }; try { Object.assign(F, JSON.parse(sessionStorage.getItem('ongyeol-form')) || {}); } catch { } const keep = () => { try { sessionStorage.setItem('ongyeol-form', JSON.stringify(F)); } catch { } };
const D = days(), esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
if (!SCENT[F.vial]) F.vial = KEYS.find(k => !cart.items[k] && !cart.items[k + '-10']) || 'pear'; if (!D[F.day]) F.day = 0;
const lines = () => Object.entries(cart.items).map(([k, q]) => line(k, q)).join('');
const sums = () => { const t = totals(); return `<dl><dt>상품</dt><dd>${won(t.sub)}</dd><dt>배송</dt><dd>${t.ship ? won(t.ship) : '무료'}</dd>${t.gift ? `<dt>비단 보자기</dt><dd>${won(t.gift)}</dd>` : ''}<dt class="tot">합계</dt><dd class="tot" id="all"></dd></dl>`; };
let last = totals().all;
function refresh(focus) { if (!count()) return empty(true); $('.lines', paper).innerHTML = lines(); $('#sums').innerHTML = sums(); $('#freeT').textContent = totals().sub >= FREE ? '배송비 없이 보내 드립니다' : `${won(FREE - totals().sub)} 더 담으면 배송비가 없습니다`; roll($('#all'), totals().all, last); last = totals().all; drawStill(); if (focus) { const f = paper.querySelector(focus); (f && !f.disabled ? f : title).focus(); } }
function empty(focus) { document.body.classList.add('empty'); title.innerHTML = '아직 <br>비어 있습니다'; paper.innerHTML = `<div class="none"><p>어떤 향이 맞을지 모르겠다면 세 번만 골라 보세요. 네 가지 향 가운데 하나를 권해 드립니다.</p><a class="pill" href="${ROOT}#finder">내 향 찾기</a></div>`; drawStill(); if (focus) title.focus(); }
function form() { document.body.classList.remove('empty');
  title.textContent = '장바구니';
  paper.innerHTML = `<ul class="lines">${lines()}</ul><p id="freeT" style="margin-top:14px"></p>
<form id="form" novalidate>
  <fieldset class="blk" style="border:0;padding:0"><legend class="sr">함께 보낼 시향병</legend><h2>시향병 하나를 <br>더 골라 보세요</h2><div class="vial">${KEYS.map((k, i) => `<label><input type="radio" name="vial" value="${k}" ${F.vial === k ? 'checked' : ''}><span><i style="--v:${[.137, .38, .62, .862][i]}"></i>${SCENT[k].n}</span></label>`).join('')}</div>
  <label class="gift" style="margin-top:24px"><input type="checkbox" id="gift" ${cart.gift ? 'checked' : ''}>비단 보자기로 선물 포장, ${won(GIFT)}</label></fieldset>
  <div class="blk"><h2>받는 곳</h2><div class="f">
    <label>받는 분<input name="name" autocomplete="off" value="${esc(F.name)}" aria-describedby="e-name"><span class="er" id="e-name"></span></label>
    <label>연락처<input name="tel" type="tel" inputmode="tel" autocomplete="off" placeholder="010-0000-0000" value="${esc(F.tel)}" aria-describedby="e-tel"><span class="er" id="e-tel"></span></label>
    <label class="w">주소<input name="addr" autocomplete="off" placeholder="도로명과 건물 번호" value="${esc(F.addr)}" aria-describedby="e-addr"><span class="er" id="e-addr"></span></label>
    <label class="w">상세 주소<input name="addr2" autocomplete="off" placeholder="동, 호수 (없으면 비워 두세요)" value="${esc(F.addr2)}"></label>
    <label class="w">배송 기사님께<input name="memo" autocomplete="off" placeholder="문 앞에 두어 주세요" maxlength="60" value="${esc(F.memo)}"></label></div></div>
  <fieldset class="blk" style="border:0;padding:0"><legend class="sr">받는 날</legend><h2>받는 날</h2><div class="opt">${D.map((d, i) => `<label><input type="radio" name="day" value="${i}" ${+F.day === i ? 'checked' : ''}><span>${d[0]}<small>${d[1]}</small></span></label>`).join('')}</div></fieldset>
  <fieldset class="blk" style="border:0;padding:0"><legend class="sr">결제 방법</legend><h2>결제 방법</h2><div class="opt">${['무통장 입금', '간편결제', '카드'].map(p => `<label><input type="radio" name="pay" value="${p}" ${F.pay === p ? 'checked' : ''}><span>${p}</span></label>`).join('')}</div></fieldset>
  <div class="pay"><div id="sums"></div><button class="pill" type="submit">주문하기</button><p>데모 주문서입니다. 눌러도 결제되지 않고, 적은 내용은 어디에도 보내지 않습니다.</p></div>
</form>`;
  refresh();
}
const RULE = { name: v => v.trim().length > 1 ? '' : '받는 분 이름을 적어 주세요', tel: v => /^0\d{1,2}\d{7,8}$/.test(v.replace(/\D/g, '')) ? '' : '숫자 9자리에서 11자리로 적어 주세요', addr: v => v.trim().length > 4 ? '' : '도로명과 건물 번호를 적어 주세요' };
const check = n => { const i = paper.querySelector(`[name=${n}]`), m = RULE[n](i.value); $('#e-' + n).textContent = m; m ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'); return !m; };
document.addEventListener('click', e => { const q = e.target.closest('[data-q]'); if (q) { setQ(q.dataset.q, +q.dataset.d); refresh(`[data-q="${q.dataset.q}"][data-d="${q.dataset.d}"]`); } });
paper.addEventListener('input', e => { const n = e.target.name; if (!n) return; if (n === 'tel') { const d = e.target.value.replace(/\D/g, '').slice(0, 11), s = d.startsWith('02') ? 2 : 3; if (e.target.selectionStart === e.target.value.length) e.target.value = d.length > s + 4 ? `${d.slice(0, s)}-${d.slice(s, -4)}-${d.slice(-4)}` : d.length > s ? `${d.slice(0, s)}-${d.slice(s)}` : d; } F[n] = e.target.value; keep(); if (e.target.getAttribute('aria-invalid')) check(n); });
paper.addEventListener('focusout', e => { if (RULE[e.target.name] && e.target.value) check(e.target.name); });
paper.addEventListener('change', e => { if (e.target.id === 'gift') { cart.gift = e.target.checked; save(); refresh(); } });
paper.addEventListener('submit', e => { e.preventDefault(); const bad = Object.keys(RULE).filter(n => !check(n)); if (bad.length) { paper.querySelector(`[name=${bad[0]}]`).focus(); return; }
  const t = totals(), d = D[F.day], items = Object.entries(cart.items).map(([k, q]) => `${byId[k].n} ${byId[k].d}, ${q}개`); const who = esc(F.name.trim()), ad = esc(`${F.addr} ${F.addr2}`.trim());
  title.innerHTML = '주문서를 <br>확인했습니다'; paper.innerHTML = `<div class="done"><p>여기까지가 데모입니다. 결제도 발송도 이루어지지 않았고, 적으신 내용은 어디에도 보내지 않았습니다.</p><dl><dt>담은 것</dt><dd>${items.join('<br>')}<br>${SCENT[F.vial].n} 시향병 2 ml${cart.gift ? '<br>비단 보자기 포장' : ''}</dd><dt>받는 분</dt><dd>${who}</dd><dt>받는 곳</dt><dd>${ad}</dd><dt>받는 날</dt><dd>${d[0]} ${d[1]}</dd><dt>합계</dt><dd>${won(t.all)}, ${F.pay}</dd></dl><a class="pill" href="${ROOT}collection/">컬렉션으로 돌아가기</a></div>`;
  clear(); try { sessionStorage.removeItem('ongyeol-form'); } catch { } done = true; scrollTo(0, 0); title.focus({ preventScroll: true }); });
let done = false; count() ? form() : empty(); drawStill();
addEventListener('storage', e => { if (e.key === 'ongyeol' && !done) count() ? ($('#form') ? refresh() : form()) : empty(); });
