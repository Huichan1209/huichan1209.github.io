// The pictures behind the inner pages: a rendered room, the live sea in its windows and, while scrolling, a walk through it.
import { $, clamp, calm, phone, state } from './shell.js';
const root = new URL('./media/', import.meta.url).href;
// hs horizon in the clip, k how much of the clip one radian shows, c what lies straight ahead, sky the colour above the clip
export const SEAS = {
  dawn: { hs: .164, k: .62, km: .50, c: .56, sky: [.86, .78, .84] }, wave: { hs: .380, k: .62, km: .50, c: .5, sky: [0.49, 0.74, 0.78] },
  dusk: { hs: .684, k: .74, km: .50, c: .52, sky: [.80, .55, .50] }, blue: { hs: .39, k: .60, km: .50, c: .5, sky: [.28, .52, .64] } };

export async function open(opt = {}) {
  const canvas = $('#sea'); if (!canvas || calm || !document.createElement('canvas').getContext('webgl2')) throw new Error('still');
  const { createSea } = await import('./gl.js'), sfx = phone ? '-m' : '';
  const sea = createSea(canvas, { mobile: phone, need: ['view', ...(opt.need || [])] });
  const clips = {}, clip = n => { const x = SEAS[n].km ? '' : sfx; return clips[n] ||= sea.clip(`${root}${n}${x}.mp4`, `${root}${n}${x}.webp`); }, kk = (z, k) => phone ? z.km || k * .8 : k;
  let W = 1, H = 1; const size = () => { W = document.documentElement.clientWidth; H = canvas.clientHeight || innerHeight; sea.resize(W, H); }; size(); addEventListener('resize', size);
  const mouse = [0, 0], ms = [0, 0], rip = sea.rip.value; let ri = 0, lx = -999, ly = -999;
  addEventListener('pointermove', e => {
    mouse[0] = e.clientX / W * 2 - 1; mouse[1] = e.clientY / H * 2 - 1;
    if (Math.hypot(e.clientX - lx, e.clientY - ly) > 70) { lx = e.clientX; ly = e.clientY; const r = rip[ri++ % 6]; r[0] = lx; r[1] = ly; r[2] = .02; }
  }, { passive: true });
  const V = { sea, clip, clips, get W() { return W; }, get H() { return H; }, use: new Set() };

  // v: what was rendered (picture, mask, horizon, lens, direction, which sea). o: how it is shown now
  V.paint = (mesh, v, o) => {
    const U = mesh.program.uniforms, s = SEAS[v.sea], t = clip(v.sea).get(), f = o.atlas || v.i; V.use.add(v.sea); if (!f.dim) return;
    const ri_ = o.atlas ? v.film : f.dim, k = kk(s, v.k || s.k), aim = v.aim || 0;
    U.tI.value = f; U.uAtlas.value = o.atlas ? 1 : 0; U.uRI.value = ri_; if (!o.atlas) U.tM.value = v.m;
    U.tC.value = o.candleTex || sea.blank; U.uCandle.value = o.candle || 0; U.tV.value = t; U.uRV.value = t.dim; U.uTan.value = v.tan;
    const lay = (s, k, d) => [k, s.c - aim * k + (o.shift || 0), s.hs, k * v.tan / (ri_[0] / ri_[1]) * (d[0] / d[1])]; U.uSea.value = lay(s, k, t.dim);
    if (o.next && o.wave > .002) { const n = clip(o.next).get(), z = SEAS[o.next]; U.tW.value = n; U.uSeaB.value = lay(z, kk(z, z.k), n.dim); U.uWave.value = o.wave; V.use.add(o.next); } else U.uWave.value = 0;
    U.uHr.value = v.hr; U.uYaw.value = o.yaw || 0; U.uSky.value = o.sky || s.sky; U.uTint.value = o.tint || [1, 1, 1]; U.uSeaTint.value = o.seaTint || [1, 1, 1];
    U.uZ.value = o.z || 1; U.uFo.value = o.fo || [.5, .5]; U.uRect.value = o.rect; U.uPt.value = ms; U.uAlpha.value = o.alpha ?? 1;
    U.uGlow.value = o.glow ?? .3; U.uWat.value = v.wat || 0; U.uDark.value = o.dark || 0; sea.draw(mesh);
  };
  V.still = (name, d) => ({ ...d, i: sea.image(`${root}${name}${sfx}-r.webp`), m: sea.image(`${root}${name}${sfx}-k.webp`) });

  let last = performance.now(), time = 0;
  V.run = draw => {
    const loop = now => {
      requestAnimationFrame(loop); opt.lenis?.raf(now); const raw = now - last, dt = Math.min(.05, raw / 1000); last = now; if (document.hidden) return; sea.pace(raw);
      if (!state.paused) time += dt; sea.uT.value = time;
      let live = 0; for (const r of rip) if (r[2] > 0) { r[2] += dt; if (r[2] > 2.6) r[2] = -1; else live++; } if (live) rip.sort((a, b) => b[2] - a[2]); sea.uRn.value = live;
      ms[0] += (mouse[0] - ms[0]) * .05; ms[1] += (mouse[1] - ms[1]) * .05;
      V.use.clear(); draw(now, dt, time); for (const n in clips) clips[n].play(!state.paused && V.use.has(n));
    }; requestAnimationFrame(loop);
  };

  // a film that is scrubbed by scrolling. It reports which frame is really on screen, so the sea turns together with it
  V.film = (url, frames, fps) => {
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = root + url;
    const tex = new sea.Texture(sea.gl, { generateMipmaps: false, minFilter: sea.gl.LINEAR, flipY: false }), f = { tex, at: 0, ready: false }; let cur = 0, busy = false;
    const put = t => { if (!v.videoWidth) return; tex.image = v; tex.width = v.videoWidth; tex.height = v.videoHeight; tex.dim = [v.videoWidth, v.videoHeight]; tex.needsUpdate = true; f.at = clamp(t * fps / (frames - 1)); f.ready = true; };
    if (v.requestVideoFrameCallback) { const cb = (n, m) => { put(m.mediaTime); v.requestVideoFrameCallback(cb); }; v.requestVideoFrameCallback(cb); } else v.addEventListener('seeked', () => put(v.currentTime));
    v.addEventListener('seeked', () => { busy = false; }); v.addEventListener('loadeddata', () => { v.currentTime = .001; }); v.play().then(() => v.pause()).catch(() => { });
    f.to = t => {
      const want = t * (frames - 1) / fps; cur += (want - cur) * .22; if (Math.abs(want - cur) < .004) cur = want;
      if (!busy && v.readyState >= 2 && Math.abs(v.currentTime - cur) > .4 / fps) { busy = true; v.currentTime = Math.min(cur + .001, (frames - .5) / fps); }
    }; return f;
  };
  return V;
}

// the camera path, the same curve the walk was rendered with: [t, x, y, z, yaw]
export function spline(K, t) {
  const n = K.length - 1; let i = 0; while (i < n - 1 && t > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], h = b[0] - a[0], u = clamp((t - a[0]) / h), p = K[i - 1], q = K[i + 2];
  return a.slice(1).map((_, j) => {
    const k = j + 1, ma = p ? (b[k] - p[k]) / (b[0] - p[0]) * h : 0, mb = q ? (q[k] - a[k]) / (q[0] - a[0]) * h : 0;
    return (2 * u ** 3 - 3 * u * u + 1) * a[k] + (u ** 3 - 2 * u * u + u) * ma + (-2 * u ** 3 + 3 * u * u) * b[k] + (u ** 3 - u * u) * mb;
  });
}
