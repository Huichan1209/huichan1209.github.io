// 떠다니는 재료, 돌아가는 병, 다가와 겹치는 두 장. 스크롤과 손끝을 함께 따라갑니다.
import { $, $$, reduced, cl, ROOT } from '../shell.js';
const calm = () => document.body.classList.contains('calm'); const lazy = (el, f, m = '100% 0px') => { const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { io.disconnect(); f(); } }, { rootMargin: m }); io.observe(el); };

/* ---------- 재료가 깊이대로 어긋난다 */
export function drift(sec) {
  const L = $$('.fl img', sec).map((e, i) => ({ e, z: +e.dataset.z, a: +e.dataset.a, p: i * 1.7 })); if (!L.length || reduced) return; let on = false, raf = 0, T = 0, last = 0, mx = 0, my = 0, tx = 0, ty = 0, s = null, r0 = 0, H = innerHeight;
  const size = () => { r0 = sec.getBoundingClientRect().top + scrollY; H = innerHeight; }; size(); addEventListener('resize', size); new ResizeObserver(size).observe(document.body);
  const loop = n => { raf = 0; if (!on) return; const dt = Math.min(.05, (n - last) / 1000 || .016); last = n; if (!calm()) T += dt; const k = 1 - Math.exp(-3 * dt), to = (r0 + sec.offsetHeight / 2 - scrollY - H / 2) / H; mx += (tx - mx) * k; my += (ty - my) * k; s = s === null ? to : s + (to - s) * (1 - Math.exp(-9 * dt));
    for (const o of L) { const y = s * o.z * H * .34 + Math.sin(T * .55 + o.p) * 9 * (.5 + o.z) + my * o.z * 22, x = Math.cos(T * .4 + o.p) * 6 * o.z + mx * o.z * -34; o.e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${(o.a + s * 16 * o.z + Math.sin(T * .33 + o.p) * 3).toFixed(2)}deg)`; } raf = requestAnimationFrame(loop); };
  new IntersectionObserver(e => { on = e[0].isIntersecting; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }, { rootMargin: '20% 0px' }).observe(sec);
  if (matchMedia('(hover:hover)').matches) sec.addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; });
}

/* ---------- 병이 돈다: 미리 그린 여러 각도를 이어 붙인다 */
export function turn(fig) {
  if (reduced) return; const cv = $('canvas', fig), g = cv.getContext('2d'), id = fig.dataset.turn;
  lazy(fig, async () => { try {
    const dir = innerWidth < 700 ? 'm' : 'd', list = (await (await fetch(ROOT + 'media/frames.json')).json())[id]; const get = async u => createImageBitmap(await (await fetch(u)).blob());
    const plate = await get(`${ROOT}media/${dir}/${id}.webp`); const fr = await Promise.all(list.map(async n => { const b = await get(`${ROOT}media/${dir}/${id}/${n}.webp`), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const x = c.getContext('2d'); x.drawImage(b, 0, 0); x.globalCompositeOperation = 'destination-in'; let q = x.createLinearGradient(0, 0, b.width, 0); q.addColorStop(0, 'transparent'); q.addColorStop(.08, '#000'); q.addColorStop(.92, '#000'); q.addColorStop(1, 'transparent'); x.fillStyle = q; x.fillRect(0, 0, b.width, b.height); q = x.createLinearGradient(0, 0, 0, b.height); q.addColorStop(0, 'transparent'); q.addColorStop(.05, '#000'); x.fillStyle = q; x.fillRect(0, 0, b.width, b.height); b.close(); return c; }));
    const N = fr.length; let W = 0, H = 0, cur = (N - 1) / 2, drag = 0, vel = 0, down = null, on = false, raf = 0, shown = -1;
    const size = () => { const d = Math.min(devicePixelRatio || 1, 2); W = cv.width = Math.round(cv.clientWidth * d); H = cv.height = Math.round(cv.clientHeight * d); shown = -1; };
    const draw = p => { const h = Math.max(H, W / plate.width * plate.height * 1), k = h / plate.height, w = plate.width * k, x = (W - w) / 2, y = (H - h) / 2, i = Math.min(N - 1, Math.floor(p)), f = p - i; const put = (c, a) => { g.globalAlpha = a; g.drawImage(c, x + w * .325, y + h * .08, w * .35, h * .92); }; g.globalAlpha = 1; g.drawImage(plate, x, y, w, h); put(fr[i], 1); if (f > .02 && i < N - 1) put(fr[i + 1], f); g.globalAlpha = 1; };
    const loop = () => { raf = 0; if (!on) return; const r = fig.getBoundingClientRect(), box = fig.parentElement.getBoundingClientRect(), t = cl((innerHeight - box.top) / (innerHeight + box.height)); if (!down) { drag += vel; vel *= .93; } const c = (N - 1) / 2, lim = c; let want = c + (calm() ? 0 : (t - .42) * N * 1.15) + drag; if (want < 0 || want > N - 1) { drag -= (want < 0 ? want : want - (N - 1)); want = cl(want, 0, N - 1); } cur += (want - cur) * (down ? .35 : .12); let p = cl(cur, 0, N - 1); if (Math.abs(want - cur) < .02 && !down) p = Math.round(p * 1) ; if (Math.abs(p - shown) > .004) { draw(p); shown = p; } raf = requestAnimationFrame(loop); };
    new ResizeObserver(size).observe(cv); size(); draw(cur); fig.classList.add('live'); new IntersectionObserver(e => { on = e[0].isIntersecting; if (on && !raf) raf = requestAnimationFrame(loop); }).observe(fig);
    const step = () => fig.clientWidth / N * .55; fig.addEventListener('pointerdown', e => { if (fig.classList.contains('small')) return; down = e.clientX; vel = 0; fig.setPointerCapture(e.pointerId); }); fig.addEventListener('pointermove', e => { if (down === null) return; const d = (e.clientX - down) / step(); drag += d; vel = d * .5; down = e.clientX; if (Math.abs(d) > .02) fig.classList.add('used'); }); const up = () => { down = null; }; fig.addEventListener('pointerup', up); fig.addEventListener('pointercancel', up); fig.addEventListener('lostpointercapture', up);
  } catch (x) { console.info('사진으로 보여 줍니다:', x.message); } });
}

/* ---------- 두 장이 다가와 겹친다. 다음 장은 창처럼 열린다 */
export function meet() {
  const p = $('.pair .two'), n = $('.next a'); if (reduced) return; const f = () => {
    if (p) { const r = p.getBoundingClientRect(); if (r.top < innerHeight * 1.1 && r.bottom > -50) { const t = cl((innerHeight - r.top) / (innerHeight * .55 + r.height * .5)); p.style.setProperty('--m', (1 - (1 - t) ** 2.2).toFixed(4)); } }
    if (n) { const r = n.getBoundingClientRect(); if (r.top < innerHeight * 1.1 && r.bottom > -50) n.style.setProperty('--o', cl((innerHeight - r.top) / (r.height * .9)).toFixed(4)); } };
  addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); f();
}
