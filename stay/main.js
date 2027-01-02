import './shell.js';
import gsap from 'gsap';
import Lenis from 'lenis';
import { initBooking } from './booking.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
const { pick, room: chosen } = initBooking();
let lenis = null, bathY = null;
const go = (t, o) => { if (lenis) lenis.scrollTo(t.id === 'bath' ? bathY() : t, o); else t.scrollIntoView(); };
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = $(a.hash); if (!t) return; e.preventDefault(); history.replaceState(null, '', a.hash); go(t, { immediate: true });
}));
$$('[data-pick]').forEach(b => b.addEventListener('click', () => { pick(b.dataset.pick); go($('#book'), { immediate: true }); }));

if (root.classList.contains('gl')) start().catch(e => { console.info('static version', e?.message); fail(); });
else fail();
function fail() { root.className = ''; $('#still').hidden = true; tint(); addEventListener('scroll', tint, { passive: true }); }
function tint() { const y = 40, b = $('#book').getBoundingClientRect(); $('#bar').classList.toggle('ink', b.top < y && b.bottom > y ); $('#bar').classList.toggle('on', scrollY > innerHeight * .8); }

async function start() {
  const mobile = innerWidth <= 760, sfx = mobile ? '-m' : '', M = n => `./media/${n}`;
  const { createSea } = await import('./gl.js');
  const sea = createSea($('#sea'), { mobile });
  const Wd = sea.word.program.uniforms, Mx = sea.mix.program.uniforms, Pp = sea.paper.program.uniforms;
  const clips = Object.fromEntries(['hero', 'dawn', 'noon', 'dusk', 'night', 'wave', 'blue'].map(n => { const x = n === 'dusk' || n === 'wave' ? '' : sfx; return [n, sea.clip(M(n + x + '.mp4'), M((n === 'hero' ? 'hero-first' : n) + x + '.webp'))]; }));
  const word = await new Promise((ok, no) => { const t = sea.image(M(`word-sdf${sfx}.png`), ok); setTimeout(() => t.ready || no(new Error('slow')), 6000); });
  Wd.tW.value = word; Wd.uWS.value = word.dim; Wd.uAnchor.value = mobile ? [.4995, .543] : [.4997, .598];
  const focus = mobile ? { night: [.5, .3], dusk: [.52, .5] } : { hero: [.5, .5], dawn: [.6, .4], noon: [.4, .5], dusk: [.5, .5], night: [.42, .2] };

  // rooms: sea clip, horizon in the render, horizon in the clip, scale of the view, sideways shift, where the camera walks to
  const SPEC = {
    dawn: { sea: 'dawn', hr: .452, hs: .164, k: .92, fx: .56, to: [.63, .36], sky: [.86, .78, .84], glow: .30 },
    wave: { sea: 'wave', hr: .476, hs: .380, k: .92, fx: .50, to: [.40, .42], sky: [0.49, 0.74, 0.78], glow: .34 },
    dusk: { sea: 'dusk', hr: .308, hs: .684, k: 1.04, fx: .50, to: [.44, .27], sky: [.80, .55, .50], glow: .34 },
    suite: { sea: 'blue', hr: .452, hs: .390, k: 1.0, fx: .50, to: [.17, .42], sky: [.28, .52, .64], glow: .30 },
    bath: { sea: 'dawn', hr: .420, hs: .164, k: .90, fx: .56, to: [.50, .34], sky: [.86, .78, .84], glow: .42, wat: 1 } };
  if (mobile) { const m = { dawn: [.4514, .78, .56, [.80, .36]], wave: [.4563, .78, .5, [.22, .37]], dusk: [.4067, .55, .57, [.36, .37]], suite: [.4514, .8, .5, [.16, .40]], bath: [.4223, .78, .56, [.42, .33]] }; for (const n in m) { const s = SPEC[n]; [s.hr, s.k, s.fx, s.to] = m[n]; } }
  const order = ['dawn', 'wave', 'dusk', 'suite', 'bath'], tex = {};
  const roomTex = n => tex[n] ||= { i: sea.image(M(`r-${n}${sfx}.webp`)), m: sea.image(M(`r-${n}${sfx}-mask.webp`)) };

  lenis = new Lenis({ lerp: .085, wheelMultiplier: .9, syncTouch: false });
  gsap.ticker.lagSmoothing(0);

  // rooms timeline, in screen heights from the top of the section
  const R0 = 1.0, IN = mobile ? .75 : .85, HOLD = mobile ? .65 : .7, OUT = .55, SW = .40, P = IN + HOLD + OUT + SW, RE = R0 + P * 4 + IN + HOLD + .3, ZM = 3.4;
  $('#rooms').style.height = `${(RE + 1) * 100}vh`;
  const S = {}; let W = 1, H = 1; const bookEl = $('#book'), pic = $('.b-pic');
  bathY = () => S.rooms.y + (R0 + P * 4 + IN + HOLD * .3) * H;
  const abs = el => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top + scrollY, w: r.width, h: r.height }; };
  function measure() { W = document.documentElement.clientWidth; H = $('#sea').clientHeight || innerHeight; sea.resize(W, H); for (const id of ['film', 'rooms', 'book', 'visit']) S[id] = abs($('#' + id)); S.pic = abs(pic); }
  measure(); let rt; const later = () => { clearTimeout(rt); rt = setTimeout(measure, 120); }; new ResizeObserver(later).observe(document.body); addEventListener('resize', later); document.fonts.ready.then(measure);

  // the calendar's window shows the chosen room
  const bk = { cur: chosen(), prev: null, a: 1 };
  bookEl.addEventListener('room', e => { if (e.detail === bk.cur) return; bk.prev = bk.cur; bk.cur = e.detail; bk.a = 0; gsap.killTweensOf(bk, 'a'); gsap.to(bk, { a: 1, duration: 1.3, ease: 'power2.inOut' }); });

  // pointer ripples
  let ri = 0, lx = -999, ly = -999; const rip = sea.rip.value; const mouse = [0, 0], ms = [0, 0];
  addEventListener('pointermove', e => { mouse[0] = e.clientX / W * 2 - 1; mouse[1] = e.clientY / H * 2 - 1; if (Math.hypot(e.clientX - lx, e.clientY - ly) > 70) { lx = e.clientX; ly = e.clientY; const r = rip[ri++ % 6]; r[0] = lx; r[1] = ly; r[2] = .02; } }, { passive: true });

  // titles
  const split = h => { const lines = h.innerHTML.split(/<br\s*\/?>/); h.setAttribute('aria-label', h.innerText.replace(/\s+/g, ' ')); h.innerHTML = lines.map(t => `<span class="ln" aria-hidden="true">${[...t].map(c => `<span>${c === ' ' ? '<i></i>' : c}</span>`).join('')}</span>`).join(''); return $$('.ln', h).map(l => [...l.children]); };
  const scenes = $$('.scene').map(el => ({ el, p: $('p', el), ln: split($('h2', el)) }));
  const rooms = $$('.room').map(el => ({ el, info: $('.info', el), en: $('.tt p', el), cap: $('.cap', el), ln: split($('h2,h3', el)), last: -1 }));
  const say = $('#say');
  const spread = (ln, i0, o0, o) => ln.forEach(ch => { const m = (ch.length - 1) / 2; ch.forEach((c, j) => { c.style.opacity = o; c.style.transform = `translate3d(${(j - m) * ((1 - i0) * .42 + o0 * .30)}em,${(1 - i0) * .10 - o0 * .10}em,0)`; }); });
  const Z = 1.55, T = [[2.45, 3.2], [4.0, 4.75], [5.55, 6.3]], names = ['dawn', 'noon', 'dusk', 'night'];
  const win = [[1.35, 1.75, 2.35, 2.7], [2.95, 3.3, 3.9, 4.25], [4.5, 4.85, 5.45, 5.8], [6.05, 6.4, 6.95, 7.3]];
  const intro = { v: 1, ui: 1 }; const heroUI = [$('.hero p'), $('.hero .cta')];
  let paused = false, time = 0, last = performance.now();
  $('#still').addEventListener('click', e => { paused = !paused; e.currentTarget.setAttribute('aria-pressed', paused); e.currentTarget.textContent = paused ? '움직임 켜기' : '움직임 멈추기'; });

  function box(cx, cy) { let w, h; const [tw, th] = word.dim; if (mobile) { h = Math.min(H * .70, W * 1.9 / .43 * .86); w = h * tw / th; } else { w = Math.min(W * .93, H * .70 / th * tw); h = w * th / tw; } const gx = mobile ? .504 : .489, gy = mobile ? .494 : .4935; return [cx - w * gx, cy - h * gy, w, h]; }
  const use = new Set(), set = (F, u, n) => { use.add(n); const t = clips[n].get(); F['t' + u].value = t; F['uR' + u].value = t.dim; F['uF' + u].value = focus[n] || [.5, .5]; };
  function room(mesh, n, z, e, rect, o = {}) {
    const s = SPEC[n], t = roomTex(n), U = mesh.program.uniforms; use.add(s.sea); const v = clips[s.sea].get();
    U.tI.value = t.i; U.tM.value = t.m; U.tV.value = v; U.uRI.value = t.i.dim; U.uRV.value = v.dim; U.uFo.value = o.fo || [lerp(s.to[0], .5, 0), s.to[1]]; U.uFV.value = focus[s.sea] || [.5, .5];
    U.uSea.value = [s.k, s.fx, s.hs, s.k * (v.dim[0] / v.dim[1]) / (t.i.dim[0] / t.i.dim[1])]; U.uHr.value = s.hr; U.uSky.value = s.sky; U.uZ.value = z; U.uE.value = e; U.uRect.value = rect; U.uPt.value = ms; U.uAlpha.value = o.alpha ?? 1; U.uWat.value = s.wat || 0; U.uGlow.value = s.glow * (1 - e); sea.draw(mesh);
  }

  function frame(now) {
    lenis.raf(now); const raw = now - last, dt = Math.min(.05, raw / 1000); last = now; if (document.hidden) return; sea.pace(raw);
    if (!paused) time += dt; sea.uT.value = time; let live = 0; for (const r of rip) if (r[2] > 0) { r[2] += dt; if (r[2] > 2.6) r[2] = -1; else live++; } if (live) rip.sort((a, b) => b[2] - a[2]); sea.uRn.value = live; ms[0] += (mouse[0] - ms[0]) * .05; ms[1] += (mouse[1] - ms[1]) * .05;
    const y = window.scrollY, u = (y - S.film.y) / H, r = (y - S.rooms.y) / H, bt = S.book.y - y, ct = S.visit.y - y; use.clear();
    // words over the film
    const hv = 1 - ss(.04, .42, u); $('#hero').style.setProperty('--o', hv * intro.ui); heroUI.forEach((e, i) => { e.style.opacity = hv < 1 ? hv : ''; e.style.visibility = hv < .01 ? 'hidden' : ''; });
    if (u < 9) scenes.forEach((s, i) => { const [a, b, c, d] = win[i], i0 = ss(a, b, u), o0 = ss(c, d, u), o = i0 * (1 - o0); if (o < .004) { if (s.v) { s.v = 0; s.el.style.visibility = 'hidden'; } return; } s.v = 1; s.el.style.visibility = 'visible'; s.el.style.setProperty('--o', o); spread(s.ln, i0, o0, o); s.p.style.opacity = ss(.55, 1, i0) * (1 - ss(0, .5, o0)); });
    if (r > -1.1 && r < RE + 1.1) {
      const so = ss(-.5, -.05, r) * (1 - ss(.42, .74, r)); say.style.opacity = so; say.style.visibility = so < .01 ? 'hidden' : 'visible'; say.style.transform = `translate3d(0,${(1 - ss(-.5, -.05, r)) * 5 - ss(.42, .74, r) * 5}vh,0)`;
      rooms.forEach((m, i) => { const q = r - R0 - i * P, i0 = ss(IN * .62, IN * 1.02, q), o0 = ss(IN + HOLD, IN + HOLD + .3, q), o = i0 * (1 - o0); if (o < .004) { if (m.v) { m.v = 0; m.el.style.visibility = 'hidden'; } return; } m.v = 1; m.el.style.visibility = 'visible'; m.el.style.setProperty('--o', o); spread(m.ln, i0, o0, o); m.info.style.opacity = ss(.45, 1, i0) * (1 - ss(0, .6, o0)); m.en.style.opacity = ss(.10, .8, i0) * (1 - ss(0, .5, o0)); m.info.style.transform = `translate3d(0,${(1 - ss(.45, 1, i0)) * 18}px,0)`; });
    }
    const paperOn = bt < H * .22 && ct > H * .30;
    $('#bar').classList.toggle('on', u > 1.1); const onPic = S.pic.y - y < 34 && S.pic.y + S.pic.h - y > 78, wide = S.pic.w > W * .8; $('#bar').classList.toggle('ink', paperOn && !(onPic && wide)); $('#bar').classList.toggle('pic', paperOn && onPic && !wide); if (onPic) $('#bar').style.setProperty('--pw', S.pic.w + 'px'); $('#bar').classList.toggle('warm', (u > 1.1 && u < 2.8) || (u > 4.4 && u < 5.9) || (r > .8 && ct > H * .3 && ![1, 3].includes(Math.floor((r - R0) / P)))); $('#still').classList.toggle('ink', bt < H * .98 && ct > H * .98);

    {
      const tf = bt / H - .20, bf = ct / H - .26, wall = tf < -.35 && bf > 1.35;
      if (tf >= -.35) {
      if (u < Z) { const p = clamp(u / Z), z = Math.exp(4.62 * Math.pow(p, 1.35)); Wd.uIntro.value = Math.max(intro.v, ss(.02, .4, u)); Wd.uZoom.value = z; Wd.uFill.value = ss(1.25, 6, z); Wd.uThin.value = 2.6 * (1 - ss(1, 8, z)); Wd.uZA.value = 1.02 + p * .5 + (1 - intro.v) * .10; Wd.uFoam.value = 1; Wd.uDim.value = .26; Wd.uCalm.value = 0; Wd.uBox.value = box(W / 2, H * (mobile ? .425 : .43)); set(Wd, 'A', 'hero'); if (u > .05) set(Wd, 'B', 'dawn'); else { Wd.tB.value = clips.dawn.tex; Wd.uRB.value = clips.dawn.tex.dim; } sea.draw(sea.word); }
        else if (r < R0 - .4) { let i = 0, m = 0; for (let j = 0; j < 3; j++) { if (u >= T[j][1]) i = j + 1; else if (u > T[j][0]) { i = j; m = clamp((u - T[j][0]) / (T[j][1] - T[j][0])); break; } } Mx.uMix.value = m; Mx.uZA.value = Mx.uZB.value = 1.06; Mx.uDim.value = ss(-1, 0, r) * .34; set(Mx, 'A', names[i]); if (m > 0) set(Mx, 'B', names[i + 1]); sea.draw(sea.mix); }
        else if (r < R0) { Mx.uMix.value = clamp((r - R0 + .4) / .4); Mx.uZA.value = Mx.uZB.value = 1.06; Mx.uDim.value = (1 - Mx.uMix.value) * .34; set(Mx, 'A', 'night'); set(Mx, 'B', 'dawn'); sea.draw(sea.mix); }
        else {
          const i = Math.min(4, Math.floor((r - R0) / P)), q = r - R0 - i * P, n = order[i];
          if (i < 4 && q > IN + HOLD + OUT) { Mx.uMix.value = (q - IN - HOLD - OUT) / SW; Mx.uZA.value = Mx.uZB.value = 1.06; Mx.uDim.value = 0; set(Mx, 'A', SPEC[n].sea); set(Mx, 'B', SPEC[order[i + 1]].sea); sea.draw(sea.mix); }
          else { const a = 1 - clamp(q / IN), b = clamp((q - IN - HOLD) / (i === 4 ? 1.1 : OUT)), t = Math.max(1 - Math.pow(1 - a, 2.2) * (1 - 0), 0) * (a > 0 ? 1 : 0), w = b * b * (1.6 - .6 * b); const e = a > 0 ? a * a * (3 - 2 * a) : w; const drift = 1.045 + .05 * clamp((q - IN * .6) / (HOLD + IN * .4)); room(sea.room, n, drift * Math.exp(e * Math.log(ZM)), ss(.18, 1, e), [0, 0, W, H]); }
        }
      } else if (!wall) closing(ct);
      if (tf < 1.35 && bf > -.4) {
        Pp.uTop.value = tf < -.35 ? -1 : tf; Pp.uBot.value = bf > 1.35 ? 2 : bf; Pp.uOff.value = y / H * .35; sea.draw(sea.paper);
        const px = S.pic.x, py = S.pic.y - y, cw = S.pic.w, chh = S.pic.h; if (py < H && py + chh > 0) { const rc = [px, py, cw, chh]; sea.clipTo(...rc); if (bk.a < 1 && bk.prev) { room(sea.room, bk.prev, (BZ[bk.prev] || 1) + .5 * bk.a, 0, rc, { fo: BF[bk.prev] }); room(sea.over, bk.cur, (BZ[bk.cur] || 1) + .35 * (1 - bk.a), 0, rc, { alpha: ss(.15, .9, bk.a), fo: BF[bk.cur] }); } else room(sea.room, bk.cur, BZ[bk.cur] || 1, 0, rc, { fo: BF[bk.cur] }); sea.unclip(); }
      }
    }
    for (const n in clips) clips[n].play(!paused && use.has(n));
    // fetch the next reel a little before it is needed
    if (u > .25) clips.dawn.load(); if (u > 1.7) clips.noon.load(); if (u > 3.2) clips.dusk.load(); if (u > 4.7) { clips.night.load(); roomTex('dawn'); } if (r > R0) { clips.wave.load(); roomTex('wave'); } if (r > R0 + P) roomTex('dusk'); if (r > R0 + P * 2) { clips.blue.load(); roomTex('suite'); } if (r > R0 + P * 3) roomTex('bath');
  }
  const BF = mobile ? { dawn: [.5, .42], wave: [.5, .42], dusk: [.5, .42], suite: [.5, .42] } : { dawn: [.30, .5], wave: [.86, .5], dusk: [.52, .5], suite: [.40, .5] }, BZ = mobile ? {} : { wave: 1.0 };
  function closing(ct) { const c = ss(H, H * .1, ct); Wd.uZoom.value = 1; Wd.uFill.value = 0; Wd.uThin.value = 2.6; Wd.uIntro.value = .4 + clamp((H * .75 - ct) / (H * .75)) * .6; Wd.uFoam.value = 0; Wd.uDim.value = .5; Wd.uCalm.value = .62; Wd.uZA.value = 1.06; set(Wd, 'A', 'night'); const b = box(W / 2, ct + S.visit.h - H + H * .40); if (mobile) { const s = .51; Wd.uBox.value = [W / 2 - b[2] * s * .504, ct + S.visit.h - H + H * .08, b[2] * s, b[3] * s]; } else Wd.uBox.value = b; sea.draw(sea.word); }

  if (!clips.hero.tex.ready) await new Promise(r => { const t = setInterval(() => { if (clips.hero.tex.ready) { clearInterval(t); r(); } }, 30); setTimeout(() => { clearInterval(t); r(); }, 2500); });
  // the still picture has been opening by itself; the living sea takes its place once both show the same thing
  const skip = scrollY > H * .3, left = 2700 - performance.now(); if (left > 0 && !skip) await new Promise(r => setTimeout(r, left));
  clearTimeout(window.__late); if (!root.classList.contains('gl')) return; requestAnimationFrame(function loop(t) { frame(t); requestAnimationFrame(loop); }); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('ready')));
}
