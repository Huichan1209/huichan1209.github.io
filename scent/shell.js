// 모든 페이지가 함께 쓰는 것: 장바구니, 서랍, 알림, 머리말, 페이지 사이의 이동
import { SCENT, WARE, byId, won } from './data.js';
export { SCENT, WARE, byId, won }; export { KEYS } from './data.js';
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches, mobile = matchMedia('(max-width:699px)').matches;
export const ROOT = new URL('./', import.meta.url).href;
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const thumb = w => `${ROOT}media/t/${w.small ? w.id : w.pic}-s.webp`;

/* ---------- 장바구니 */
export const MAXQ = 9, FREE = 70000, SHIP = 3000, GIFT = 3000; export const cart = { items: {}, gift: false };
const read = () => { try { const s = JSON.parse(localStorage.getItem('ongyeol')); cart.items = Object.fromEntries(Object.entries(s?.items || {}).filter(([k, q]) => byId[k] && Number.isInteger(q) && q > 0 && q <= MAXQ)); cart.gift = !!s?.gift; } catch { } }; read();
export const count = () => Object.values(cart.items).reduce((a, b) => a + b, 0);
export const totals = () => { const sub = Object.entries(cart.items).reduce((a, [k, q]) => a + byId[k].p * q, 0), ship = !sub || sub >= FREE ? 0 : SHIP, gift = cart.gift && sub ? GIFT : 0; return { sub, ship, gift, all: sub + ship + gift }; };
export const save = () => { try { localStorage.setItem('ongyeol', JSON.stringify(cart)); } catch { } const n = $('#bagN'); if (n) n.textContent = count(); dispatchEvent(new CustomEvent('ongyeol:cart')); };
export const clear = () => { cart.items = {}; cart.gift = false; save(); };
let toastT; export const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2400); };
export const setQ = (k, d) => { const q = cart.items[k] || 0, n = d === 0 ? 0 : q + d; if (n > MAXQ) { toast(`한 번에 ${MAXQ}개까지 담을 수 있습니다`); return false; } if (n < 1) delete cart.items[k]; else cart.items[k] = n; save(); return true; };
// 합계 숫자가 굴러간다
const shown = new WeakMap(); export const roll = (el, to, from = shown.get(el) ?? to) => { if (!el) return; shown.set(el, to); if (reduced || from === to) { el.textContent = won(to); return; } const t0 = performance.now(), f = n => { if (shown.get(el) !== to || !el.isConnected) return; const t = cl((n - t0) / 600), e = 1 - (1 - t) ** 4; el.textContent = won(Math.round((from + (to - from) * e) / 100) * 100); t < 1 && requestAnimationFrame(f); }; el.textContent = won(from); requestAnimationFrame(f); setTimeout(() => { if (shown.get(el) === to) el.textContent = won(to); }, 700); };
export const line = (k, q) => { const w = byId[k]; return `<li class="line"><a href="${ROOT + w.url}" tabindex="-1" aria-hidden="true"><img src="${thumb(w)}" alt="" width="400" height="500"></a><div class="r"><h3><a href="${ROOT + w.url}">${w.n}</a></h3><button class="rm" type="button" data-q="${k}" data-d="0" aria-label="${w.n} ${w.d} 빼기">빼기</button><small>${w.d}</small><div class="qty"><button type="button" data-q="${k}" data-d="-1" aria-label="${w.n} 하나 줄이기" ${q < 2 ? 'disabled' : ''}>−</button><output aria-label="수량">${q}</output><button type="button" data-q="${k}" data-d="1" aria-label="${w.n} 하나 늘리기" ${q >= MAXQ ? 'disabled' : ''}>+</button></div><span class="amt">${won(w.p * q)}</span></div></li>`; };

/* ---------- 서랍 */
const onBag = document.body.dataset.page === 'bag'; let dlg = $('#cart'), hold = { stop() { }, start() { } }, last = 0;
export const setScroll = l => { if (l) hold = l; };
if (!dlg && !onBag) { document.body.insertAdjacentHTML('beforeend', `<dialog class="cart" id="cart" aria-labelledby="cartT"><div class="cart-in"><header><h2 id="cartT">장바구니</h2><button type="button" class="x" id="cartX">닫기</button></header><div id="cartBody"></div></div></dialog>`); dlg = $('#cart'); }
if (!$('#toast')) document.body.insertAdjacentHTML('beforeend', '<div class="toast" id="toast" role="status"></div>');
function drawCart(focus) {
  const b = $('#cartBody'), t = totals(), keep = $('.lines', b)?.scrollTop || 0;
  if (!count()) { last = 0; b.innerHTML = `<div class="nil"><img src="${ROOT}media/x/vials.webp" alt=""><div><p>아직 담은 향이<br>없습니다</p><p class="s">어떤 향이 맞을지 모르겠다면 세 번만 골라 보세요.</p></div><a class="pill" href="${ROOT}#finder" data-close>내 향 찾기</a></div>`; if (focus) $('.pill', b).focus(); return; }
  b.innerHTML = `<ul class="lines">${Object.entries(cart.items).map(([k, q]) => line(k, q)).join('')}</ul>
  <div class="sum"><p>${t.sub >= FREE ? '배송비 없이 보내 드립니다' : `${won(FREE - t.sub)} 더 담으면 배송비가 없습니다`}</p><div class="free"><i style="transform:scaleX(${cl(t.sub / FREE)})"></i></div>
  <dl><dt>상품</dt><dd>${won(t.sub)}</dd><dt>배송</dt><dd>${t.ship ? won(t.ship) : '무료'}</dd><dt class="tot">합계</dt><dd class="tot" id="totV"></dd></dl><a class="pill" id="order" href="${ROOT}bag/">주문서로 가기</a></div>`;
  roll($('#totV'), t.sub + t.ship, last || t.sub + t.ship); last = t.sub + t.ship; $('.lines', b).scrollTop = keep; if (focus) { const f = b.querySelector(focus); (f && !f.disabled ? f : $('#order')).focus(); }
}
export const openCart = () => { if (onBag) return; drawCart(); if (!dlg.open) dlg.showModal(); hold.stop(); }; export const closeCart = () => dlg?.close();
if (dlg) { dlg.addEventListener('close', () => hold.start()); dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) closeCart(); }); $('#cartX').onclick = closeCart; }
$('#bagBtn')?.addEventListener('click', openCart);
document.addEventListener('click', e => {
  const a = e.target.closest('[data-add]'); if (a) { const n = Math.max(1, +a.dataset.n || 1); let ok = false; for (let i = 0; i < n; i++) { if (!setQ(a.dataset.add, 1)) break; ok = true; } if (ok) openCart(); return; }
  const q = e.target.closest('[data-q]'); if (q && !onBag) { setQ(q.dataset.q, +q.dataset.d); drawCart(`[data-q="${q.dataset.q}"][data-d="${q.dataset.d}"]`); }
}); addEventListener('storage', e => { if (e.key === 'ongyeol') { read(); save(); if (dlg?.open) drawCart(); } }); addEventListener('pageshow', e => { if (e.persisted) { read(); save(); closeCart(); document.body.classList.remove('leaving'); } }); save();

/* ---------- 움직임 멈추기 */
const calmBtn = $('#calm'); let calm = reduced; if (calmBtn) { if (reduced) calmBtn.hidden = true; const set = v => { calm = v; calmBtn.setAttribute('aria-pressed', v); const t = v ? '움직임 켜기' : '움직임 멈추기'; $('span', calmBtn).textContent = t; calmBtn.title = t; document.body.classList.toggle('calm', v); try { sessionStorage.setItem('calm', v ? 1 : ''); } catch { } dispatchEvent(new CustomEvent('ongyeol:calm', { detail: v })); }; calmBtn.addEventListener('click', () => set(!calm)); let was; try { was = sessionStorage.getItem('calm'); } catch { } if (was && !reduced) queueMicrotask(() => set(true)); }

/* ---------- 페이지 사이: 누른 사진이 다음 페이지의 첫 화면이 된다 */
const key = u => { try { const p = new URL(u).pathname; return Object.values(byId).find(w => p.endsWith('/' + w.url) || p.endsWith('/' + w.url + 'index.html'))?.id; } catch { } };
const mark = (el, on) => { if (el) el.style.viewTransitionName = on ? 'pic' : ''; };
let from = null; document.addEventListener('click', e => { const l = e.target.closest('a[href]'); if (!l || e.metaKey || e.ctrlKey || l.target) return; from = l.closest('[data-vt]')?.querySelector('[data-pic]') || l.querySelector('[data-pic]') || null; }, true);
const quiet = v => { for (const k of ['ready', 'finished', 'updateCallbackDone']) v[k]?.catch(() => { }); };
addEventListener('pageswap', e => { if (!e.viewTransition) return; quiet(e.viewTransition); const to = e.activation?.entry?.url; if (!to) return; const hero = $('[data-hero]'); const k = key(to); if (k && from) { mark(hero, false); if (hero) hero.style.viewTransitionName = 'none'; mark(from, true); e.viewTransition.finished.catch(() => { }).finally(() => { mark(from, false); if (hero) hero.style.viewTransitionName = ''; from = null; }); } });
addEventListener('pagereveal', e => { if (!e.viewTransition) return; quiet(e.viewTransition); const f = window.navigation?.activation?.from?.url, k = f && key(f); if (!k || $('[data-hero]')) return; const el = $(`[data-back="${k}"]`); if (!el) return; const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return; mark(el, true); e.viewTransition.finished.catch(() => { }).finally(() => mark(el, false)); });

/* ---------- 부드러운 스크롤, 숨는 머리말, 나타나는 글 */
export async function scroller() {
  if (reduced) return null; const { default: Lenis } = await import('lenis'); const l = new Lenis({ lerp: .09, wheelMultiplier: .95, anchors: false }); setScroll(l); const f = t => { l.raf(t); requestAnimationFrame(f); }; requestAnimationFrame(f); return l;
}
// 화면이 다 뜨고 한가해지면 아래쪽 사진을 미리 받아 둡니다. 빨리 넘겨도 빈자리가 보이지 않습니다.
const early = () => setTimeout(() => $$('main img[loading=lazy]').forEach((e, i) => setTimeout(() => { e.loading = 'eager'; }, i * 90)), 1200);
export function header() { if (!navigator.connection?.saveData) { if (document.readyState === 'complete') early(); else addEventListener('load', early); } let y0 = scrollY; const t = $('#top'), f = () => { const y = scrollY; document.body.classList.toggle('past', y > innerHeight * .5); t.classList.toggle('away', y > y0 + 2 && y > innerHeight * .8 ? true : y < y0 - 2 || y < innerHeight * .5 ? false : t.classList.contains('away')); y0 = y; }; addEventListener('scroll', f, { passive: true }); f(); }
export function reveal(sel = '.rv') { const els = $$(sel); if (reduced || !('IntersectionObserver' in window)) return; const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' }); els.forEach(e => { if (e.getBoundingClientRect().top > innerHeight * .9) { e.classList.add('wait'); io.observe(e); } }); }
