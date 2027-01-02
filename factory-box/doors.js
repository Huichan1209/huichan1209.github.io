// 문 네 개. 물음은 문에 적혀 있고 대답은 문 안에 있습니다. 네 문이 함께 열리는 그림 열 장에서 문마다 제 자리만 오려 그립니다.
export function mountDoors(sec, { calm, reduced }) {
  const cv = sec.querySelector('canvas'), wall = sec.querySelector('.wall'), lis = [...sec.querySelectorAll('.doors li')], tall = matchMedia('(max-aspect-ratio:4/5),(max-width:759px)'), N = 10;
  const x = cv.getContext('2d'), at = lis.map(() => 0), aim = lis.map(() => 0); let fr = [], got = null, raf = 0, W = 1, H = 1;
  const lay = b => { const s = Math.max(W / b.width, H / b.height), w = b.width * s, h = b.height * s; return [(W - w) / 2, tall.matches ? 0 : (H - h) * .5, w, h]; };
  function draw() { raf = 0; if (fr.length < N) return; let go = false; const down = tall.matches; for (let i = 3; i >= 0; i--) { const d = aim[i] - at[i]; if (calm() || reduced || Math.abs(d) < .004) at[i] = aim[i]; else { at[i] += d * .12; go = true; }
      const p = at[i] * (N - 1), a = Math.min(N - 2, Math.floor(p)), k = p - a; const q = lay(fr[a]), X = u => Math.round(q[0] + q[2] * u), Y = u => Math.round(q[1] + q[3] * u), box = (l, t, r, b) => x.rect(X(l), Y(t), X(r) - X(l), Y(b) - Y(t)); x.save(); x.beginPath();
      if (down) { box(0, CUT.m[i], 1, CUT.m[i + 1]); if (i < 3 && i !== 1) box(.93, CUT.m[i + 1], 1, CUT.m[i + 1] + (i ? .015 : .035)); }
      else { const l = i ? CUT.d[i] : -.5, r = i < 3 ? CUT.d[i + 1] : 1.5; box(l, -.5, r, .8135); box(i ? CUT.s[i] : -.5, .8135, i < 3 ? CUT.s[i + 1] : 1.5, 1.5);
        // the third leaf, wide open, reaches a little over the fourth door
        if (i === 2 && at[i] > .9) { x.moveTo(X(.7007), Y(.47)); x.ellipse(X(.7305), Y(.47), q[2] * .0298, q[3] * .127, 0, Math.PI, 0); x.lineTo(X(.7603), Y(.851)); x.lineTo(X(.7007), Y(.84)); x.closePath(); } }
      x.clip(); x.drawImage(fr[a], ...q); if (k > .01) { x.globalAlpha = k; x.drawImage(fr[a + 1], ...q); x.globalAlpha = 1; } x.restore(); }
    cv.classList.add('on'); sec.classList.add('drawn'); if (go) kick(); }
  const CUT = { d: [0, .2972, .5217, .7455, 1], s: [0, .2795, .5135, .738, 1], m: [0, .2525, .5185, .76, 1] }, kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
  const size = () => { const d = Math.min(devicePixelRatio || 1, 1.75); W = cv.width = Math.max(1, Math.round(wall.clientWidth * d)); H = cv.height = Math.max(1, Math.round(wall.clientHeight * d)); x.imageSmoothingQuality = 'high'; kick(); };
  async function load() { const m = tall.matches ? '-m' : ''; if (got === m) return; got = m; const r = await Promise.all([...Array(N)].map(async (_, i) => createImageBitmap(await (await fetch(`media/door${m}/${String(i).padStart(2, '0')}.webp`)).blob()))); if (got === m) { fr.forEach(b => b.close()); fr = r; kick(); } }
  const set = (i, v) => { aim[i] = v; lis[i].classList.toggle('open', !!v); lis[i].querySelector('button').setAttribute('aria-expanded', !!v); kick(); };
  lis.forEach((l, i) => { l.querySelector('button').addEventListener('click', () => set(i, aim[i] > .5 ? 0 : 1)); });
  new ResizeObserver(size).observe(wall); size(); tall.addEventListener('change', () => load().catch(() => {}));
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); load().catch(() => {}); } }, { rootMargin: '900px' }).observe(sec);
  // the first door stirs once when the wall comes into view, so it is plain that they open
  if (!reduced) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); if (!calm() && !aim.some(Boolean)) { aim[0] = .16; kick(); setTimeout(() => { if (aim[0] === .16) { aim[0] = 0; kick(); } }, 620); } } }, { threshold: .55 }).observe(wall);
}
