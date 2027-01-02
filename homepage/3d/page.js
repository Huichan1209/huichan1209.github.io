// the small folding box. three.js is fetched only when the visitor asks for it.
const S = document.querySelector('#fold'), stage = S.querySelector('.stage'), cv = S.querySelector('canvas'), bt = S.querySelector('.load'), form = S.querySelector('.ctrl');
bt.addEventListener('click', async () => { bt.disabled = true; bt.textContent = '종이를 꺼내는 중입니다';
  try { const T = await import('../../vendor/three/build/three.module.js'); build(T); bt.remove(); form.hidden = false; form.elements.w.focus({ preventScroll: true }); }
  catch (e) { bt.textContent = '이 기기에서는 3D가 켜지지 않아 그림으로 보여 드립니다'; } });
function build(T) {
  const r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }), sc = new T.Scene(), cam = new T.PerspectiveCamera(24, 2, .1, 60); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  const out = new T.MeshStandardMaterial({ color: '#ea7663', roughness: .86 }), inn = new T.MeshStandardMaterial({ color: '#f6cd84', roughness: .9 }), edge = new T.MeshStandardMaterial({ color: '#e0b98a', roughness: 1 }), mats = [edge, edge, inn, out, edge, edge], unit = new T.BoxGeometry(1, 1, 1);
  const panel = () => { const g = new T.Group(), m = new T.Mesh(unit, mats); m.castShadow = m.receiveShadow = true; g.add(m); g.m = m; return g; };
  const box = new T.Group(), base = panel(), back = panel(), front = panel(), left = panel(), right = panel(), lid = panel(), lip = panel(), earL = panel(), earR = panel(); box.add(base, back, front, left, right); back.add(lid); lid.add(lip, earL, earR); sc.add(box);
  const floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ color: '#7a2230', opacity: .3 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.012; floor.receiveShadow = true; sc.add(floor);
  sc.add(new T.HemisphereLight('#fff2e6', '#f2a894', 2.1)); const sun = new T.DirectionalLight('#fff3dc', 3); sun.position.set(-5.6, 4.6, 3.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 7; sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }); sc.add(sun);
  const t = .022, H = Math.PI / 2, c = v => Math.min(1, Math.max(0, v)), e = v => v * v * (3 - 2 * v); const val = { w: 2.4, d: 1.8, h: .9, f: 0 }, goal = { ...val }; let ry = -.52, gy = ry, raf = 0, wide = true;
  const size = (g, w, d, x, z) => { g.m.scale.set(w - t, t, d - t); g.m.position.set(x, 0, z); };
  const draw = () => { const { w, d, h, f } = val, u = e(c(f / .55)), v = e(c((f - .42) / .58)); size(base, w, d, 0, 0);
    back.position.set(0, 0, -d / 2); size(back, w, h, 0, -h / 2); back.rotation.x = H * u; front.position.set(0, 0, d / 2); size(front, w, h, 0, h / 2); front.rotation.x = -H * u;
    left.position.set(-w / 2, 0, 0); size(left, h, d, -h / 2, 0); left.rotation.z = -H * u; right.position.set(w / 2, 0, 0); size(right, h, d, h / 2, 0); right.rotation.z = H * u;
    lid.position.set(0, 0, -h); size(lid, w, d, 0, -d / 2); lid.rotation.x = H * v * 1; const k = Math.min(h * .8, .7); lip.position.set(0, 0, -d); size(lip, w - .06, k, 0, -k / 2); lip.rotation.x = H * v * .98;
    const q = Math.min(k, d * .3); earL.position.set(-w / 2, 0, -d / 2); size(earL, q, d - .12, -q / 2, 0); earL.rotation.z = -H * v * .98; earR.position.set(w / 2, 0, -d / 2); size(earR, q, d - .12, q / 2, 0); earR.rotation.z = H * v * .98;
    box.rotation.y = ry; const far = (wide ? 11.4 : 17) * (1 + .3 * (1 - f) + .1 * Math.max(0, w + h - 3.3)); cam.position.set(0, far * .4, far * .92); cam.lookAt(0, wide ? .62 : .5, 0); r.render(sc, cam); };
  const fit = () => { const W = stage.clientWidth, h = stage.clientHeight; r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(W, h, false); cam.aspect = W / h; wide = W / h > 1.4; cam.updateProjectionMatrix(); draw(); };
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches; let slow = !still;
  const step = () => { raf = 0; let m = 0; for (const k in val) { const g = goal[k] - val[k]; val[k] += still ? g : g * (slow && k === 'f' ? .035 : .16); m = Math.max(m, Math.abs(g)); } ry += (gy - ry) * (still ? 1 : .16); m = Math.max(m, Math.abs(gy - ry)); draw(); if (m > .0008) go(); }; const go = () => { raf ||= requestAnimationFrame(step); };
  form.addEventListener('input', x => { const i = x.target, k = i.name; slow = false; i.closest('label').querySelector('output').textContent = i.value; goal[k] = +i.value / 100; go(); });
  let sx = null; cv.addEventListener('pointerdown', x => { sx = x.clientX; cv.setPointerCapture(x.pointerId); }); cv.addEventListener('pointermove', x => { if (sx === null) return; gy += (x.clientX - sx) * .008; sx = x.clientX; go(); }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { sx = null; });
  new ResizeObserver(fit).observe(stage); cv.hidden = false; fit(); stage.querySelector('img').style.visibility = 'hidden'; goal.f = .64; go(); if (location.hash === '#shot') window.__shot = () => { draw(); return cv.toDataURL('image/png'); };
}
