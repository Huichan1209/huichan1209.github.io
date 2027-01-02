// 상자 백 개가 차례로 열리며 '100'이 되는 장면. 스크롤이 필름을 넘깁니다.
const N = 38, SPAN = 40, clamp = x => Math.min(1, Math.max(0, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export function mountField(sec, { reduced, calm, tall }) {
  if (reduced) { sec.classList.add('quiet'); return () => {}; }
  const cv = sec.querySelector('canvas'), txt = sec.querySelector('.htxt'), pin = sec.querySelector('.hpin'), x = cv.getContext('2d', { alpha: false }); if (!x) { sec.classList.add('quiet'); return () => {}; }
  sec.classList.add('live');
  const S = tall ? '-m' : '', blobs = [], bmp = new Map(), busy = new Set(); let started = false, have = 0, W = 1, H = 1, pos = 0, aim = 0, raf = 0, shown = '', moved = 0;
  async function load() {
    if (started) return; started = true; const ord = []; for (let st = 16; st >= 1; st >>= 1) for (let i = 0; i < N; i += st) if (!ord.includes(i)) ord.push(i);
    let k = 0; const job = async () => { while (k < ord.length) { const i = ord[k++]; try { const r = await fetch(`media/field${S}/${String(i).padStart(2, '0')}.webp`); if (r.ok) { blobs[i] = await r.blob(); have++; kick(); } } catch {} } }; await Promise.all([job(), job(), job(), job()]); if (!have) { sec.classList.remove('live'); sec.classList.add('quiet'); }
  }
  const want = c => { for (const k of bmp.keys()) if (Math.abs(k - c) > 6 && k !== N - 1) { bmp.get(k).close(); bmp.delete(k); } for (let d = 0; d < 5; d++) for (const i of d ? [c + d, c - d] : [c]) if (blobs[i] && !bmp.has(i) && !busy.has(i) && busy.size < 4) { busy.add(i); createImageBitmap(blobs[i]).then(b => { bmp.set(i, b); kick(); }).catch(() => {}).finally(() => busy.delete(i)); } };
  const near = i => { if (bmp.has(i)) return i; let b = -1; for (const k of bmp.keys()) if (b < 0 || Math.abs(k - i) < Math.abs(b - i)) b = k; return b; };
  const bit = document.createElement('canvas'), bx = bit.getContext('2d'); bit.width = 6; bit.height = 1;
  const edge = (b, from, sy, y, h) => { bx.drawImage(b, b.width * from, sy, b.width * (.95 - from), 2, 0, 0, 6, 1); x.drawImage(bit, .5, 0, 5, 1, 0, y, W, h); };
  const lay = (b, a) => { x.globalAlpha = a; const wide = !tall && W / H < b.width / b.height, s = wide ? W / b.width : Math.max(W / b.width, H / b.height), w = b.width * s, h = b.height * s;
    // a narrower window keeps the whole number and simply sees more ground
    if (wide) { const o = W < H ? Math.round((H - h) * .3) : 0; if (o) edge(b, .3, 1, 0, o + 1); edge(b, 0, b.height - 3, o + h - 1, H - h - o + 2); x.drawImage(b, 0, o, w, h); } else x.drawImage(b, (W - w) / 2, (H - h) * .3, w, h); };
  function tick(now) {
    raf = 0; const rest = now - moved > 140, goal = rest || calm() ? Math.round(aim) : aim, d = goal - pos; pos = calm() || Math.abs(d) > 9 ? goal : pos + d * .24; if (Math.abs(goal - pos) < .015) pos = goal;
    const i = Math.min(N - 1, Math.floor(pos)); want(Math.round(pos)); const a = near(i), b = near(Math.min(N - 1, i + 1)), k = a === b ? 0 : ss(.25, .75, pos - i), key = a + '|' + (k ? b : a) + '|' + k.toFixed(2) + W + H;
    if (a >= 0 && key !== shown) { shown = key; lay(bmp.get(a), 1); if (k > 0) lay(bmp.get(b), k); x.globalAlpha = 1; cv.classList.add('on'); }
    if (pos !== goal || !rest) kick();
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const size = () => { const d = Math.min(devicePixelRatio || 1, tall ? 1.5 : 1.75); W = cv.width = Math.round(pin.clientWidth * d); H = cv.height = Math.round(pin.clientHeight * d); x.imageSmoothingQuality = 'high'; shown = ''; kick(); }; new ResizeObserver(size).observe(pin); size();
  new IntersectionObserver((e, o) => { if (e.some(q => q.isIntersecting)) { o.disconnect(); load(); } }, { rootMargin: '220% 0px' }).observe(sec);
  return vh => {
    const r = sec.getBoundingClientRect(); if (r.top > vh || r.bottom < 0) return; const p = clamp((vh * .28 - r.top) / Math.max(1, r.height - vh * 1.05)), t = ss(.02, .86, p) * .35 + clamp(p / .86) * .65; const n = Math.min(N - 1, Math.min(1, t) * SPAN); if (Math.abs(n - aim) > .001) { aim = n; moved = performance.now(); kick(); }
    const q = ss(.66, .86, p); txt.style.opacity = q; txt.style.visibility = q > .01 ? 'visible' : 'hidden'; txt.style.transform = `translateY(${(1 - q) * 24}px)`;
  };
}
