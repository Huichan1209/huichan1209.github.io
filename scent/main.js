import Lenis from 'lenis';
import { SCENT as ALL, WARE as EVERY, KEYS, $, $$, won, cl, ss, reduced, mobile, closeCart, setScroll } from './shell.js';
const P = mobile ? 'm' : 'd';
const SAY = { rose: '해 뜨기 전, <br>젖은 장미에 코를 <br>가까이 댄 순간.', apri: '볕에 데워진 살구를 <br>손으로 반 가를 때.', pear: '비 그친 과수원에 <br>흰 꽃잎이 <br>떨어지는 오후.', pome: '붉은 알을 <br>한 움큼 쥐고 <br>불을 끈 밤.' };
const SCENT = Object.fromEntries(KEYS.map(k => [k, { ...ALL[k], say: SAY[k] }])), WARE = EVERY.filter(w => !w.small);

/* ---------- panels, shelves */
$('#panels').innerHTML = KEYS.map(k => `<article class="panel" data-panel="${k}" aria-label="${SCENT[k].n}"><h2 aria-label="${SCENT[k].n}">${[...SCENT[k].n].map((c, i) => `<span aria-hidden="true" style="--i:${i}">${c}</span>`).join('')}<i lang="en" aria-hidden="true">${SCENT[k].en}</i></h2><div class="say"><p>${SCENT[k].say}</p><p class="notes">${SCENT[k].notes}</p><div class="buy"><span>${won(98000)}</span><button class="put" type="button" data-add="${k}">장바구니에 담기</button></div><a class="lnk more" href="${SCENT[k].url}" aria-label="${SCENT[k].n} 자세히 보기">자세히 보기</a></div></article>`).join('');
// two shelves: one wide picture each, the goods stand in it and their names stand underneath
const shelf = (id, src, alt, list, at) => { $(id).innerHTML = `<div class="plank"><picture><source media="(max-width:699px)" srcset="media/x/${src}-m.webp"><img src="media/x/${src}.webp" alt="${alt}" loading="lazy" decoding="async" width="2000" height="900"></picture><ul>${list.map((w, i) => `<li style="--x:${at[i]}"><a class="over" href="${w.url}" tabindex="-1" aria-hidden="true"></a><div class="inf"><h3><a href="${w.url}"><i lang="en">${w.en}</i>${w.n}</a></h3><small>${w.d}${SCENT[w.id] ? `<br>${SCENT[w.id].notes}` : ''}</small><div class="buy"><span class="won">${won(w.p)}</span><button class="put" type="button" data-add="${w.id}" aria-label="${w.n} 장바구니에 담기">담기</button></div></div></li>`).join('')}</ul></div>`;
  const pl = $('.plank', $(id)); $$('li', pl).forEach((li, i) => { const on = () => { pl.style.setProperty('--sx', at[i] * 100 + '%'); pl.classList.add('lit'); }; li.addEventListener('pointerenter', e => e.pointerType === 'mouse' && on()); li.addEventListener('focusin', on); li.addEventListener('pointerleave', () => pl.classList.remove('lit')); li.addEventListener('focusout', () => pl.classList.remove('lit')); }); };
shelf('#shelfA', 'family', '물 위에 나란히 선 향수 네 병과 장미, 살구, 배꽃, 석류', WARE.slice(0, 4), [.167, .379, .615, .848]);
shelf('#shelfB', 'body', '장미 곁의 바디 로션, 살구 곁의 바디 워시, 석류알 사이의 핸드크림, 배꽃 곁의 비누', WARE.slice(4, 5).concat(WARE.slice(5, 6), WARE.slice(7), WARE.slice(6, 7)), [.198, .407, .608, .868]);

/* ---------- smooth scroll */
const lenis = reduced ? null : new Lenis({ lerp: .085, wheelMultiplier: .95, anchors: false }); setScroll(lenis);
const go = h => { const el = $(h); if (!el) return; const y = (h === '#finder' ? fs.getBoundingClientRect().bottom - innerHeight : h === '#shop' ? $('#shelfA').getBoundingClientRect().top - 18 : el.getBoundingClientRect().top) + scrollY; lenis ? (lenis.start(), lenis.scrollTo(y, { duration: 1.9, easing: t => 1 - (1 - t) ** 4 })) : scrollTo(0, y); if (h !== '#stage' && h !== '#scents' && !el.classList.contains('stage')) { const f = el.querySelector('h2'); f?.setAttribute('tabindex', '-1'); f?.focus({ preventScroll: true }); } };

document.addEventListener('click', e => { const l = e.target.closest('a[href^="#"]'); if (l) { e.preventDefault(); go(l.getAttribute('href')); return; } const h = e.target.closest('a[data-close]'); if (h && h.hash && h.pathname === location.pathname) { e.preventDefault(); closeCart(); go(h.hash); } });

/* ---------- finder: three rows of pictures */
const ASK = [
  { q: '지금, 어느 쪽에 손이 가나요', o: [['젖은 꽃잎', 'media/x/rose.webp', { rose: 3 }], ['말랑한 과육', 'media/x/apricot.webp', { apri: 3 }], ['겹겹의 흰 꽃', 'media/x/blossom.webp', { pear: 3 }], ['투명한 붉은 알', 'media/x/aril.webp', { pome: 3 }, 1]] },
  { q: '언제 뿌리고 싶나요', o: [['눈 뜨자마자', 'media/x/dawn.webp', { rose: 2, pear: 1 }], ['볕 좋은 낮', 'media/x/noon.webp', { apri: 2 }], ['비 갠 오후', 'media/x/rain.webp', { pear: 2 }], ['불 끄기 전', 'media/x/night.webp', { pome: 2 }, 1]] },
  { q: '얼마나 멀리 남길까요', o: [['나만 아는 만큼', 'media/x/silk.webp', { pear: 1.2, rose: .6 }], ['옆자리까지', 'media/x/pair.webp', { rose: 1.1, apri: 1.2 }], ['지나간 자리에도', 'media/x/linger.webp', { pome: 1.4, apri: .5 }]] },
]; const WHEN = ['아침', '한낮', '오후', '밤'], FAR = ['손목 안쪽에 한 번만 뿌리세요', '손목과 목덜미에 한 번씩 뿌리세요', '옷을 입기 전에 몸에 두 번 뿌리세요'];
let picks = []; const fs = $('#finStage');
function ask(n, focus) { const a = ASK[n]; $('#finT').textContent = a.q; $('#finStep').textContent = n ? `${['', '두', '한'][n]} 번 남았습니다` : '세 번만 고르면 됩니다';
  const r = document.createElement('div'); r.className = 'row'; r.innerHTML = a.o.map((o, i) => `<button type="button" class="${o[3] ? 'dk' : ''}" style="--i:${i}"><img src="${o[1]}" alt="" loading="lazy" decoding="async"><span>${o[0]}</span></button>`).join(''); fs.append(r);
  $$('button', r).forEach((b, i) => b.onclick = () => { if (r.classList.contains('out')) return; picks[n] = i; b.dataset.picked = ''; r.classList.add('out'); setTimeout(() => { n < 2 ? ask(n + 1, true) : result(); setTimeout(() => r.remove(), reduced ? 0 : 1700); }, reduced ? 0 : 620); });
  if (focus) $('#finT').focus({ preventScroll: true }); }
function result() { const s = { rose: 0, apri: 0, pear: 0, pome: 0 }; picks.forEach((i, n) => Object.entries(ASK[n].o[i][2]).forEach(([k, v]) => s[k] += v)); const k = KEYS.reduce((a, b) => s[b] > s[a] ? b : a);
  const VEIL = { rose: '#f9dcd6', apri: '#fbe3cb', pear: '#f1f1e4', pome: '#eeb3b3' }; const d = document.createElement('div'); d.className = `hit hit-${k}`; d.style.setProperty('--veil', VEIL[k]);
  d.innerHTML = `<img src="media/${P}/${k}.webp" alt="${SCENT[k].n} 향수병"><h3>${SCENT[k].n}<i lang="en" aria-hidden="true">${SCENT[k].en}</i></h3><div class="txt"><p>${SCENT[k].notes}. ${WHEN[picks[1]]}에 어울립니다.</p><p>고르신 만큼 남기려면 ${FAR[picks[2]]}.</p><div class="act"><button class="pill" type="button" data-add="${k}">담기, ${won(98000)}</button><a class="lnk" href="${SCENT[k].url}">자세히 보기</a><button class="lnk" type="button" id="again">다시 고르기</button></div></div>`;
  fs.append(d); $('#finT').textContent = '이 향을 권해 드려요'; $('#finStep').textContent = '세 가지 답으로 골랐습니다'; $('#finT').focus({ preventScroll: true }); $('#again').onclick = () => { picks = []; ask(0, true); setTimeout(() => d.remove(), reduced ? 0 : 1700); }; }
ask(0);

/* ---------- scroll-driven scenes */
const stage = $('#stage'), panels = $$('[data-panel]'), matter = $('#matter'), track = $('.track'), pics = $$('.matter .pic');
let vh = innerHeight, vw = innerWidth, gl = null, calm = reduced, lastY = 0, cur = '', trackW = 0, tops = null;
const END = 7.5, WAVES = [[1.72, 2.52], [3.05, 3.85], [4.38, 5.18]], DIVE = [5.72, 6.62];
const HOLD = reduced ? [['hero', -1, .62], ['rose', .62, 2.12], ['apri', 2.12, 3.45], ['pear', 3.45, 4.78], ['pome', 4.78, 6.17], ['film', 6.17, 99]] : [['hero', -1, .62], ['rose', .84, 1.86], ['apri', 2.38, 3.18], ['pear', 3.72, 4.5], ['pome', 5.04, 5.86], ['film', 6.46, 99]];
const INK = [['hero', -2, -1, .12, .62], ['rose', .72, 1.18, 1.70, 1.92], ['apri', 2.26, 2.62, 3.03, 3.24], ['pear', 3.60, 3.96, 4.36, 4.56], ['pome', 4.92, 5.28, 5.66, 5.88], ['film', 6.26, 6.80, 98, 99]];
// camera: scroll position, zoom, where the bottle stands (share of the width), tilt towards the water
const camOf = port => port ? [[0, 1, .5, 0], [1, .97, .5, .035], [5.72, .97, .5, .035], [6.62, 1.5, .5, .20]] : [[0, 1, .5, 0], [1, 1.12, .545, .10], [1.72, 1.145, .55, .10], [2.52, 1.15, .455, .10], [3.05, 1.17, .45, .10], [3.85, 1.12, .545, .10], [4.38, 1.145, .55, .10], [5.18, 1.18, .45, .10], [5.72, 1.20, .445, .10], [6.62, 1.95, .47, .50]];
const CP = camOf(true), CL = camOf(false); let CAM = CL; const cam = u => { CAM = vw < vh * .8 ? CP : CL; let i = 0; while (i < CAM.length - 2 && u >= CAM[i + 1][0]) i++; const a = CAM[i], b = CAM[i + 1], t = ss(a[0], b[0], u); return [1, 2, 3].map(k => a[k] + (b[k] - a[k]) * t); };
const show = id => { if (id === cur) return; cur = id; panels.forEach(p => p.classList.toggle('on', p.dataset.panel === id)); if (KEYS.includes(id)) document.body.dataset.scent = id; if (!gl && (KEYS.includes(id) || id === 'film' || id === 'hero')) { const k = id === 'film' ? 'pool' : id === 'hero' ? 'rose' : id, i = $('.still img'), so = $('.still source'); i.src = `media/d/${k}.webp`; so.srcset = `media/m/${k}.webp`; $('.still').classList.toggle('flat', id === 'film'); } };
const wide = !mobile && !reduced; document.body.classList.toggle('wide', wide);
if (reduced && !mobile) { const p = $('.mat-pin'); p.tabIndex = 0; p.setAttribute('role', 'group'); p.setAttribute('aria-label', '재료 사진, 옆으로 넘겨 보세요'); }
const measure = () => { vh = innerHeight; vw = innerWidth; if (wide) { trackW = track.scrollWidth - document.documentElement.clientWidth; matter.style.height = trackW + vh + 'px'; } }; measure();
let lastWave = 0;
function frame() { const y = scrollY, r = stage.getBoundingClientRect(), u = cl(-r.top / (r.height - vh)) * END;
  document.body.classList.toggle('past', y > vh * .6); $('#top').classList.toggle('away', y > lastY + 2 && y > r.height - vh * .4 ? true : y < lastY - 2 ? false : $('#top').classList.contains('away') && y > vh); lastY = y;
  let i = 0, w = 0; WAVES.forEach(([a, b], n) => { if (u >= a) { i = n; w = cl((u - a) / (b - a)); } });
  show((HOLD.find(([, a, b]) => u >= a && u < b) || [''])[0]);
  if (gl) { const s = gl.st, [z, bx, lift] = cam(u), k = INK.find(q => u < q[4]) || INK[5]; s.u = u; s.a = KEYS[i]; s.b = KEYS[i + 1]; s.wave = reduced ? +(w > .5) : w; s.zoom = z; s.bx = bx; s.lift = lift; s.dive = reduced ? +(u > (DIVE[0] + DIVE[1]) / 2) : cl((u - DIVE[0]) / (DIVE[1] - DIVE[0])); s.sink = cl((u - DIVE[1]) / (END - DIVE[1]));
    s.key = k[0]; s.name = (k[1] < 0 ? 1 : ss(k[1], k[2], u)) * (1 - ss(k[3], k[4], u)); if (reduced) { const h = HOLD.find(q => u < q[2]) || HOLD[5]; s.key = h[0]; s.name = 1; } s.scrollTurn = Math.sin(u * 2.5) * .75 * ss(0, .8, u) * (1 - ss(5.6, 6, u));
    if (!reduced && w > .06 && lastWave <= .06) gl.addDrop(bx, .86, 1.5); if (s.dive > .12 && lastDive <= .12 && !reduced) { gl.addDrop(.5, .5, 1.6); } lastWave = w; lastDive = s.dive;
    const vis = r.bottom > 0; gl.setRun(vis && !document.hidden); if (calm) gl.wake(); near(i, w); }
  stage.style.setProperty('--out', ss(6.95, END, u).toFixed(3));
  document.body.classList.toggle('moving', r.bottom > vh * .2);
  if (wide) { const m = matter.getBoundingClientRect(); if (m.top < vh && m.bottom > 0) { const p = cl(-m.top / Math.max(1, trackW)); matter.style.setProperty('--q', ss(0, .55, 1 - m.bottom / vh).toFixed(3)); track.style.transform = `translate3d(${(-p * trackW).toFixed(1)}px,0,0)`; if (!calm) pics.forEach(g => { const b = g.parentElement.getBoundingClientRect(); if (b.left < vw * 1.2 && b.right > -vw * .2) g.style.setProperty('--p', (((b.left + b.width / 2) / vw - .5) * 2).toFixed(3)); }); } } }
let lastDive = 0, lastNear = -1, first = false; const near = (i, w) => { const c = i + (w > .5 ? 1 : 0); if (c === lastNear) return; if (first) lastNear = c; KEYS.forEach((k, j) => { if (Math.abs(j - c) <= 1) { if (first) gl.load(k); } else gl.drop(k); }); };
lenis?.on('scroll', frame); addEventListener('scroll', frame, { passive: true }); addEventListener('resize', () => { measure(); frame(); }); addEventListener('load', () => { measure(); frame(); }); document.addEventListener('visibilitychange', frame);
const raf = t => { lenis?.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);

/* ---------- opening */
document.body.classList.add('opening'); show('hero'); frame(); const reveal = () => { document.body.classList.remove('opening'); document.body.classList.add('ready'); }; setTimeout(reveal, reduced ? 0 : 1500);
addEventListener('ongyeol:calm', e => { calm = e.detail; if (gl) { gl.st.paused = calm; gl.wake(); } });
if (location.hash) addEventListener('load', () => setTimeout(() => { if (document.querySelector(location.hash)) { measure(); frame(); go(location.hash); } }, 60));
(async () => {
  try {
    const [{ createStage }, manifest] = await Promise.all([import('./scene.js'), fetch('media/frames.json').then(r => r.json())]);
    const c = $('#gl'); const s = await createStage(c, { mobile, reduced, manifest, onLost: () => { document.body.classList.remove('gl'); gl = null; } });
    gl = s; s.st.paused = calm; document.body.classList.add('gl'); s.setRun(true); s.st.run = true; s.wake(); frame();
    const late = performance.now() > 2600; if (late) { c.style.transition = 'opacity .8s'; s.st.open = 1; } if (!reduced && !late) { const t0 = performance.now(); s.onTick(() => { s.st.open = cl((performance.now() - t0) / 2900); if (s.st.open < 1) s.st.open = 1 - (1 - s.st.open) ** 2.2; }); setTimeout(() => { s.addDrop(.5, .84, 1.6); }, 500); setTimeout(() => s.addDrop(.3, .9, 1), 1100); }
    s.load('rose').then(async () => { first = true; lastNear = -1; for (const k of KEYS.slice(1)) await s.plateOf(k).catch(() => { }); frame(); await s.poolOf(); await s.warm(); s.st.warm = true; if (calm) s.wake(); frame(); });
    let lx = 0, ly = 0, lt = 0; const pin = $('.pin');
    pin.addEventListener('pointermove', e => { const r = pin.getBoundingClientRect(), x = e.clientX, y = e.clientY - r.top; s.st.mouse = [(x / r.width) * 2 - 1, (y / r.height) * 2 - 1]; const now = performance.now(); if (s.waterAt(x, y) && now - lt > 130 && Math.hypot(x - lx, y - ly) > 26) { s.addDrop(x / r.width, y / r.height, .8); lx = x; ly = y; lt = now; } if (calm) s.wake(); });
    pin.addEventListener('pointerdown', e => { const r = pin.getBoundingClientRect(), y = e.clientY - r.top; if (s.waterAt(e.clientX, y)) s.addDrop(e.clientX / r.width, y / r.height, 1.6); });
    pin.addEventListener('pointerleave', () => { s.st.mouse = [0, 0]; });
  } catch (e) { console.info('정지 화면으로 표시합니다:', e.message); }
})();
