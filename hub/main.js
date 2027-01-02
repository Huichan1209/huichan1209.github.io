import config from '../site.config.js';
import { storeys, works, sample, card, many, tower } from './works.js';
import { M, base, bitmap, posterW } from './load.js';

// 처음 온 사람에게는 첫 화면부터 그려 보인 다음 나머지를 준비한다
if (performance.getEntriesByType('navigation')[0]?.type === 'navigate' && !document.documentElement.classList.contains('back')) await new Promise(r => { requestAnimationFrame(() => setTimeout(r)); setTimeout(r, 400); });

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
const root = document.documentElement, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, small = matchMedia('(max-width: 760px), (pointer: coarse) and (max-width: 1000px)').matches;
const keep = { get: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} }, del: k => { try { sessionStorage.removeItem(k); } catch {} } };
const tall = () => innerWidth / innerHeight < .8;

/* 가게 목록 */
root.classList.toggle('many', many); root.style.setProperty('--tower', tower); const order = storeys.flatMap(s => s.works), box = $('#works');
// 공개된 페이지에는 목록이 이미 HTML에 들어 있다
if (!$('.work', box)) box.innerHTML = order.map(card).join('');
const show = i => { const n = order[i] && $('.shot img', document.getElementById(order[i].slug)); if (n) n.loading = 'eager'; };
const lift = $('.lift'); [...storeys].reverse().forEach(s => { const a = el('a', { href: `#${s.works[0].slug}` }, el('i', { textContent: s.floor }), el('span', { className: 'sr', textContent: `층 ${s.works.map(w => w.name).join(', ')}` })); a.dataset.f = s.floor; lift.append(a); });

/* site.config.js */
if (config.name) { $('[data-name]').textContent = config.name; }
if (config.intro) { const p = $('[data-intro]'); p.textContent = config.intro; p.hidden = false; }
{ const c = config.contact || {}, r = $('[data-reach]'); let any = false; const add = n => { r.append(n); any = true; };
  if (/^https:\/\//.test(c.kakao)) add(el('a', { href: c.kakao, textContent: '카카오톡으로 이야기하기', target: '_blank', rel: 'noopener' }));
  if (c.phone) add(el('a', { href: `tel:${c.phone.replace(/[^\d+]/g, '')}`, textContent: c.phone })); if (c.email) add(el('a', { href: `mailto:${c.email}`, textContent: c.email })); if (c.email) { const m = $('.send .mail'), b = $('.send .solid'); m.hidden = false; if (!c.kakao && !c.phone) { m.classList.add('solid'); b.classList.remove('solid'); b.before(m); } } if (c.hours) r.append(el('p', { textContent: c.hours }));
  if (any) $('#m-out').textContent = c.email && !c.kakao && !c.phone ? '메일 앱에 글이 채워집니다.' : '복사한 글을 아래 연락처로 보내 주세요.'; else if (!c.hours) r.hidden = true;
  if (config.prices?.length) { const ul = el('ul', { className: 'prices' }, ...config.prices.map(x => el('li', {}, el('b', { textContent: x.name }), el('strong', { textContent: `${Number(x.from).toLocaleString('ko-KR')}원부터` }), el('span', { textContent: [x.for, (x.includes || []).join(', ')].filter(Boolean).join('. ') })))); $('.memo').before(ul); }
  const p = config.policy || {}, li = $$('.steps li p'); if (p.revisions) li[1].append(` 수정은 ${p.revisions}회까지 견적에 들어 있습니다.`); if (p.supportMonths) li[3].append(` 오픈 후 ${p.supportMonths}개월 동안 오류는 비용 없이 고쳐 드립니다.`);
  const b = config.business || {}, names = { company: '상호', owner: '대표', number: '사업자등록번호', address: '주소', mailOrder: '통신판매업신고' }, bt = Object.entries(names).filter(([k]) => b[k]).map(([k, n]) => `${n} ${b[k]}`).join('  '); const bp = $('[data-business]'); bt ? bp.textContent = bt : bp.remove();
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !new URLSearchParams(location.search).has('clean')) { const e = [[!config.name, '이름'], [!c.kakao && !c.phone && !c.email, '연락처'], [!config.prices?.length, '시작 가격']].filter(x => x[0]).map(x => x[1]); if (e.length) { const n = $('[data-setup]'); n.hidden = false; n.textContent = `내 컴퓨터에서만 보이는 안내: site.config.js에서 ${e.join(', ')} 항목을 채울 수 있습니다.`; } } }

/* 문의 글 */
const jong = t => { const c = t.trim().charCodeAt(t.trim().length - 1) - 0xAC00; return c >= 0 && c < 11172 && c % 28 > 0; };
const memo = $('.memo'), fitSel = s => { const c = fitSel.c ||= document.createElement('canvas').getContext('2d'); const cs = getComputedStyle(s); c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; s.style.width = Math.ceil(c.measureText(s.selectedOptions[0].textContent).width + parseFloat(cs.letterSpacing || 0) * s.selectedOptions[0].textContent.length + parseFloat(cs.fontSize) * .56) + 'px'; };
function phrase() { const k = $('#m-kind'), n = $('#m-need'), j = $$('[data-j]'); j[0].textContent = jong(k.selectedOptions[0].textContent) ? '을' : '를'; j[1].textContent = jong(n.selectedOptions[0].textContent) ? '이' : '가'; $$('select', memo).forEach(fitSel); }
memo.addEventListener('change', phrase); document.fonts?.ready.then(phrase); document.fonts?.load('300 30px "Storey Display"', '가').then(phrase); addEventListener('resize', phrase); phrase();
const more = $('#m-more'); more.addEventListener('input', () => { more.style.height = 'auto'; more.style.height = more.scrollHeight + 'px'; });
memo.addEventListener('submit', async e => { e.preventDefault(); const o = $('#m-out'), k = $('#m-kind'); if (!k.value) { o.textContent = '어떤 가게인지 먼저 골라 주세요.'; k.focus(); return; }
  const t = ['[홈페이지 제작 문의]', `업종: ${k.value}`, `필요한 것: ${$('#m-need').value}`, `희망 시기: ${$('#m-when').value}`, more.value.trim() && `하고 싶은 말: ${more.value.trim()}`].filter(Boolean).join('\n');
  if (e.submitter?.value === 'mail') { location.href = `mailto:${config.contact.email}?subject=${encodeURIComponent('홈페이지 제작 문의, ' + k.value)}&body=${encodeURIComponent(t.replace(/\n/g, '\r\n'))}`; o.textContent = '메일 앱이 열리지 않으면 글을 복사해 아래 주소로 보내 주세요.'; return; }
  try { await navigator.clipboard.writeText(t); o.textContent = '복사했습니다. 메시지 창에 붙여 넣어 보내 주세요.'; } catch { const a = el('textarea', { value: t, readOnly: true, className: 'copy', rows: 5 }); a.setAttribute('aria-label', '문의 글'); $('.copy')?.remove(); $('.send').after(a); a.focus(); a.select(); o.textContent = '아래 글을 길게 눌러 복사해 주세요.'; } });

/* 스크롤 위치를 건물 안의 위치로 바꾼다 */
const secs = $$('.s'), N = secs.length, iProc = secs.findIndex(s => s.dataset.kind === 'proc'); let tops = [], askTop = 1e9, world = null, lenis = null, V = 0, endY = 1e9, aim = location.hash.slice(1), calm = reduced, userMood = keep.get('mood'), vh = innerHeight;
const measure = () => { vh = $('.space').clientHeight || innerHeight; tops = secs.map(s => { const r = s.getBoundingClientRect(); return [r.top + scrollY, r.height]; }); askTop = $('#askT').getBoundingClientRect().top + scrollY; endY = document.documentElement.scrollHeight - innerHeight; if (aim && document.getElementById(aim)) to(aim, true); onScroll(); };
// 주소 끝의 #ask처럼 자리를 정해 들어온 손님은 글꼴과 3D가 준비되는 동안에도 그 자리에 둔다. 손을 대면 그만둔다
if (aim) { const free = () => { aim = ''; }; if (keep.get('from')) free(); for (const n of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(n, free, { once: true, passive: true }); setTimeout(free, 8000); }
const stickies = secs.map(s => $('.stick', s));
function valueAt(y) { const c = y + vh * .5, z = vh * .5; let i = tops.findIndex(([t, h]) => c < t + h); if (i < 0) i = N - 1; const [t, h] = tops[i]; let v = i; if (i < N - 1) v += Math.min(.5, Math.max(0, (c - (t + h - z)) / (2 * z))); if (i > 0) v -= Math.min(.5, Math.max(0, (t + z - c) / (2 * z))); return v; }
function onScroll() {
  const y = scrollY; V = valueAt(y); world?.raise(tall() ? Math.max(0, y / vh + .25 - askTop / vh) : 0); world?.foot(1 - (askTop - y) / vh + .02); world?.go(V); if (!world && V > .12 && V < iProc) { const i = Math.round(V) - 1; show(clamp(i, 0, order.length - 1)); if (V > 1) show(Math.floor(V)); }
  if (root.classList.contains('gl')) stickies.forEach((s, i) => { if (!s) return; const d = V - i, o = i === iProc ? 1 - (d > 0 ? ss(.03, .17, d) : ss(.22, .42, -d)) : 1 - ss(.12, .34, Math.abs(d)); s.style.opacity = o; s.style.pointerEvents = o < .3 ? 'none' : ''; s.style.setProperty('--lag', clamp(d * 2.4, -1, 1).toFixed(3)); });
  const [t, h] = tops[iProc], p = clamp((y - t + vh * .15) / (h - vh * .95)) ; const q = p * 4.3; world?.process(V > iProc - .55 ? p * 4.3 : 0, 1 - ss(.5, .85, V - iProc)); $$('.steps li').forEach((l, i) => { l.classList.toggle('on', q >= i && (q < i + 1 || i === 3)); l.style.setProperty('--p', clamp(q - i).toFixed(3)); });
  const w = order[Math.round(V) - 1]; $$('a', lift).forEach(a => { const on = w && +a.dataset.f === w.floor; on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); lift.classList.toggle('show', V > .6 && V < iProc - .4);
  root.classList.toggle('late', V > iProc - .4); root.classList.toggle('shade', V > .62 && V < iProc - .42); root.classList.toggle('under', y + 84 > askTop); root.classList.toggle('lifted', V > .5 && (V < N - 1.4 || y < endY - 30)); if (!userMood) mood(V > N - 1.55 ? 'night' : 'dusk', true);
}
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', measure); new ResizeObserver(measure).observe($('main'));

/* 빛 */
const pic = $('.still'); let lit = root.dataset.mood;
function relight(m) { if (root.classList.contains('ready') || lit === m) return; lit = m; const n = pic.cloneNode(true); n.classList.add('next'); n.children[0].srcset = `${M}lit-${m}-t.webp`; n.children[1].srcset = `${M}lit-${m}-m.webp`; const i = n.children[2]; i.src = `${M}lit-${m}.webp`; $$('.still.next').forEach(e => e.remove()); i.decode().catch(() => {}).then(() => { if (lit !== m) return; pic.after(n); n.getBoundingClientRect(); n.classList.add('on'); setTimeout(() => { if (lit === m) { pic.children[0].srcset = n.children[0].srcset; pic.children[1].srcset = n.children[1].srcset; pic.children[2].src = i.src; } n.remove(); }, 1700); }); }
function mood(m, auto) { if (root.dataset.mood === m) return; root.dataset.mood = m; relight(m); $(`.mood input[value="${m}"]`).checked = true; world?.setMood(m); $('meta[name="theme-color"]').content = { day: '#9fb0c9', dusk: '#2a3550', night: '#0c1322' }[m]; if (!auto) { userMood = m; keep.set('mood', m); } }
$('.mood').addEventListener('change', e => mood(e.target.value)); if (userMood) { root.dataset.mood = userMood; $(`.mood input[value="${userMood}"]`).checked = true; }
const calmB = $('#calm'); calmB.addEventListener('click', () => { calm = !calm; calmB.setAttribute('aria-pressed', calm); const t = calm ? '움직임 켜기' : '움직임 멈추기'; calmB.setAttribute('aria-label', t); calmB.title = t; root.classList.toggle('paused', calm); world?.calm(calm); onScroll(); });

/* 층으로 이동 */
const to = (id, now) => { const s = id === 'top' ? secs[0] : id === 'works' ? secs[1] : document.getElementById(id); if (!s) return; const i = secs.indexOf(s), [t, h] = tops[i] || [s.getBoundingClientRect().top + scrollY, 0]; const y = i <= 0 ? 0 : secs[i].dataset.kind === 'work' ? t + (h - vh) / 2 : t - (parseFloat(getComputedStyle(s).scrollMarginTop) || 0); lenis && !now && !calm ? lenis.scrollTo(y, { duration: clamp(Math.abs(y - scrollY) / vh * .55, 1.2, 3.2), easing: x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2 }) : scrollTo({ top: y, behavior: 'instant' }); };
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); const id = a.hash.slice(1); to(id); const s = document.getElementById(id === 'works' ? order[0].slug : id); if (s && s.tagName === 'SECTION') { s.tabIndex = -1; s.focus({ preventScroll: true }); } } });
// 탭으로 옮겨 다닐 때는 초점이 간 가게 앞으로 데려간다
box.addEventListener('focusin', e => { const s = e.target.closest('.work'); if (s && world && e.target.matches(':focus-visible') && Math.abs(V - secs.indexOf(s)) > .1) to(s.id); });
$('#top').addEventListener('focusin', e => { if (world && e.target.matches('.hero .go:focus-visible') && scrollY > vh * .2) to('top'); });
addEventListener('keydown', e => { if (e.target.closest('input,select,textarea')) return; const d = e.key === 'ArrowDown' || e.key === 'PageDown' ? 1 : e.key === 'ArrowUp' || e.key === 'PageUp' ? -1 : 0; if (!d || !root.classList.contains('gl') || e.altKey || e.ctrlKey || e.metaKey) return; const i = Math.round(V) + d; if (i < 0 || i > iProc || Math.round(V) >= iProc) return; e.preventDefault(); i === 0 ? to('top') : to(secs[i].id); });

/* 창 안으로 들어간다 */
const door = $('#door'), dimg = $('img', door); let going = false;
const pageSrc = w => M + (innerWidth / innerHeight < .8 ? w.pageM : w.page);
// 3D 없이도 창이 화면 가득 열리고, 돌아오면 그 창으로 닫힌다
function frameOf(w) { const t = tall(), v = w.at[t ? 'm' : 'd'], W = innerWidth, H = innerHeight, q = t ? W * v.zoom / 7.5 : H * v.zoom / 4.68, ww = 7.5 * q * Math.cos(v.turn || 0), hh = 4.68 * q; return `translate(${((v.x) * W / 2).toFixed(1)}px, ${(-v.y * H / 2).toFixed(1)}px) scale(${(ww / W).toFixed(4)}, ${(hh / H).toFixed(4)})`; }
async function zoom(w, out) { const small_ = frameOf(w); dimg.src = pageSrc(w); const i = order.indexOf(w); show(i); const behind = document.getElementById(w.slug).querySelector('.shot img'); await Promise.race([Promise.all([dimg, behind].map(n => n.decode().catch(() => {}))), new Promise(r => setTimeout(r, 900))]); const T = out ? 1050 : 900, o = { duration: T, easing: 'cubic-bezier(.6,.02,.2,1)', fill: 'both' }; const K = out ? [{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .55 }, { transform: small_, opacity: 0 }] : [{ transform: small_, opacity: 0 }, { opacity: 1, offset: .4 }, { transform: 'none', opacity: 1 }]; const a = door.animate(K, o); await a.finished.catch(() => {}); if (out) { a.cancel(); door.style.opacity = 0; } else { door.style.opacity = 1; } }
function enter(slug) { const o = order.find(w => w.slug === slug); if (!o || going) return; going = true; keep.set('from', slug); lenis?.stop(); const w = world?.works.find(w => w.slug === slug); if (!w) { root.classList.add('diving'); zoom(o).then(() => { location.href = o.href; }); return; } root.classList.add('diving'); dimg.src = pageSrc(w); const t0 = performance.now(); Promise.race([world.page(w, pageSrc(w)), new Promise(r => setTimeout(r, 500))]).then(() => { world.dive(w, 1); tick(); }); const tick = () => { const t = world.diving(); door.style.opacity = ss(.88, .995, t); if (t >= 1 || performance.now() - t0 > 3200) { door.style.opacity = 1; setTimeout(() => location.href = w.href, 60); } else requestAnimationFrame(tick); }; }
function leave(slug) { const w = world?.works.find(w => w.slug === slug); going = false; keep.del('from'); if (!w) { door.style.opacity = 0; root.classList.remove('diving'); return; } to(slug, true); onScroll(); world.go(V, true); dimg.src = pageSrc(w); door.style.opacity = 1; root.classList.add('diving'); world.dive(w, 0, 1); Promise.all([world.page(w, pageSrc(w)), new Promise(r => setTimeout(r, 160))]).then(() => { world.dive(w, -1); const tick = () => { const t = world.diving(); door.style.opacity = ss(.88, .995, t); if (t > 0) requestAnimationFrame(tick); else { root.classList.remove('diving'); door.style.opacity = 0; lenis?.start(); } }; tick(); }); }
// 데모에서 돌아온 첫 순간: 그 층의 그림 앞에 바로 세운다
function arrive() { const o = order.find(w => w.slug === keep.get('from')); keep.del('from'); if (!o) { root.classList.remove('back'); return; } history.scrollRestoration = 'manual'; measure(); to(o.slug, true); onScroll(); if (calm) { root.classList.remove('back'); return; } root.classList.add('diving'); door.style.opacity = 1; root.classList.remove('back'); zoom(o, true).then(() => { root.classList.remove('diving'); history.scrollRestoration = 'auto'; if (world) lenis?.start(); }); }
document.addEventListener('click', e => { const a = e.target.closest('[data-enter]'); if (!a || calm || root.classList.contains('flat') || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); enter(a.dataset.enter); });
addEventListener('pageshow', e => { if (e.persisted && !world) { going = false; keep.del('from'); root.classList.remove('diving'); door.getAnimations().forEach(a => a.cancel()); door.style.opacity = 0; } if (e.persisted && world && going) leave(keep.get('from') || order[clamp(Math.round(V) - 1, 0, order.length - 1)].slug); });

/* 불 켜진 그림이 먼저 서 있고, 3D 건물은 준비가 끝나면 같은 자리에서 이어받는다 */
const small3d = small;
function flat() { root.classList.remove('gl', 'ready', 'back', 'diving'); root.classList.add('flat'); stickies.forEach(s => s?.removeAttribute('style')); measure(); }
async function start() {
  if (reduced) { keep.del('from'); flat(); return; }
  try {
    if (!document.createElement('canvas').getContext('webgl2')) throw new Error('no webgl2');
    const mood0 = root.dataset.mood; base(mood0).forEach(u => bitmap(u)); works.forEach(w => bitmap(w.poster, posterW(works.length, small))); // 코드와 그림을 한꺼번에 받는다
    const [{ createWorld }, { default: Lenis }] = await Promise.all([import('./world.js'), import('lenis')]);
    const w = await createWorld({ canvas: $('#gl'), storeys, small: small3d, calm, sketch: { lines: 'sketch.webp', film: works.find(x => x.slug === sample).poster } });
    lenis = new Lenis({ lerp: .09, wheelMultiplier: .9, anchors: false }); const lf = t => { lenis.raf(t); requestAnimationFrame(lf); }; requestAnimationFrame(lf); if (going) lenis.stop();
    w.snow(0); w.clock(20); if (root.dataset.mood !== mood0) w.setMood(root.dataset.mood, true); w.start(); w.go(V, true); world = w; measure(); w.go(V, true);
    await new Promise(r => { let n = 0; const f = () => ++n < 5 ? requestAnimationFrame(f) : r(); f(); }); root.classList.add('ready'); performance.mark('hub:ready');
    const t0 = performance.now(), sn = t => { const k = clamp((t - t0 - 500) / 2600); w.snow(k); if (k < 1) requestAnimationFrame(sn); }; requestAnimationFrame(sn);
    addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; w.point(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); const over = !e.target.closest('a,button,label,select,textarea,.memo') && V < iProc - .3 && w.pick(e.clientX, e.clientY); w.hover(over ? over.k : -1); root.classList.toggle('over', !!over); });
    $('main').addEventListener('click', e => { if (e.target.closest('a,button,label,select,textarea,.memo') || V > iProc - .3) return; const h = w.pick(e.clientX, e.clientY); if (!h) return; const i = order.findIndex(o => o.slug === h.slug) + 1; if (Math.abs(V - i) < .3 && !calm) enter(h.slug); else to(h.slug); });
    document.addEventListener('visibilitychange', () => document.hidden ? w.stop() : w.start());
    $('#gl').addEventListener('webglcontextlost', e => { e.preventDefault(); w.stop(); world = null; root.classList.remove('ready'); order.forEach((_, i) => show(i)); });
    if (new URLSearchParams(location.search).has('debug')) { window.__w = w; window.__at = v => { let a = 0, b = document.documentElement.scrollHeight; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; valueAt(m) < v ? a = m : b = m; } return b; }; window.__top = i => tops[i]; }
  } catch (err) { world = null; flat(); if (err.message !== 'no webgl2') console.warn('건물 대신 그림으로 보여 줍니다.', err); }
}
measure(); if (!reduced && root.classList.contains('back')) arrive();
// 구성 파일에 새 글자가 들어오면 그 글자를 가진 원래 글꼴도 부른다
if (config.name || config.intro || config.prices?.length || Object.values(config.business || {}).some(Boolean)) document.head.append(el('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Hahmlet:wght@200;300;400&display=swap' }));
{ const im = $('.still img'); (im.complete ? Promise.resolve() : new Promise(r => { im.onload = im.onerror = r; setTimeout(r, 1500); })).then(() => setTimeout(start, 60)); }
