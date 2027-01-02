// A room's page: the first picture opens into a walk through the room, then its things, its nightly rates and the other rooms.
import { shell, $, $$, clamp, ss, lerp, calm, phone, state } from './shell.js';
import { open, spline } from './view.js';
import { tide } from './tide.js';
import { WALKS } from './walks.js';

export function room(name) {
  const w = WALKS[name], K = phone ? w.KM : w.K, { lenis } = shell(); tide(name);
  const me = $('#me'), trail = $('#trail'), at = t => { const [x, y, , yaw] = spline(K, t); return [(x + 3.3) * 20 + 14, (6.2 - y) * 20 + 26, yaw]; };
  trail.setAttribute('d', [...Array(41)].map((_, i) => { const [x, y] = at(i / 40); return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }).join(''));
  const put = t => { const [x, y, a] = at(t); me.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})`); }; put(0);
  const len = trail.getTotalLength(); trail.style.strokeDasharray = len;
  if (calm) { put(1); return; }

  // the sea may drift a little while the camera turns, so the sun (or the open water) ends up in the middle of the last picture
  const drift = t => { const D = w.sh; if (!D) return 0; let i = 0; while (i < D.length - 2 && t > D[i + 1][0]) i++; const [a, x] = D[i], [b, y] = D[i + 1]; return lerp(x, y, ss(a, b, t)); };

  open({ lenis }).then(async V => {
    const { sea } = V, hero = V.still('h-' + name, { hr: phone ? w.hrM : w.hr, tan: 36 / (phone ? w.lensM : w.lens), sea: w.sea, aim: w.aim * Math.PI / 180, k: w.k, film: phone ? [w.fm[0], w.fm[1]] : [8, 5] });
    await new Promise((ok, no) => { const t = setInterval(() => { if (hero.i.ready && hero.m.ready && V.clip(w.sea).tex.ready) { clearInterval(t); ok(); } }, 40); setTimeout(() => { clearInterval(t); no(new Error('slow')); }, 15000); });
    document.documentElement.classList.add('gl'); dispatchEvent(new Event('resize'));
    const sec = $('#walk'), openEl = $('#open'), stops = $$('#stops li'), planEl = $('.plan'); let film = null, on = false;
    // the camera rests at three places; in between it moves with the page
    const S = [0, ...w.stops], N = S.length - 1, path = p => { const x = clamp(p) * N, i = Math.min(N - 1, Math.floor(x)), u = clamp((x - i) / .80); return lerp(S[i], S[i + 1], u * u * (3 - 2 * u)); };
    V.run(() => {
      const b = sec.getBoundingClientRect(), H = V.H, p = clamp(-b.top / Math.max(1, b.height - innerHeight)); if (b.bottom < -40) return;
      const m = clamp((p - .03) / .94), t = path(m); if (!film && (p > .002 || performance.now() > 6000)) film = V.film(`walk-${name}${phone ? '-m' : ''}.mp4`, w.frames, 24);
      const u = ss(.02, .13, p); openEl.style.opacity = 1 - u; openEl.style.transform = `translate3d(0,${-u * 5}vh,0)`; openEl.style.visibility = u > .99 ? 'hidden' : ''; planEl.style.opacity = u;
      stops.forEach((li, i) => { const c = (i + 1) / N, d = (m - c) * N, o = ss(-.36, -.14, d) * (i === N - 1 ? 1 : 1 - ss(.10, .26, d)); li.style.opacity = o; li.style.visibility = o < .01 ? 'hidden' : 'visible'; li.style.transform = `translate3d(0,${((1 - ss(-.36, -.14, d)) * 30 - (i === N - 1 ? 0 : ss(.10, .26, d) * 30)).toFixed(1)}px,0)`; });
      put(film?.ready ? film.at : t); trail.style.strokeDashoffset = len * (1 - (film?.ready ? film.at : t)); if (film) film.to(t);
      const rect = [0, 0, V.W, H], mix = film?.ready ? ss(.004, .05, p) : 0, yaw0 = K[0][4] * Math.PI / 180;
      if (mix < 1) V.paint(sea.view, hero, { rect, yaw: yaw0, z: 1 + (film?.ready ? 0 : t * .5), fo: w.fo || [.5, .5] });
      if (mix > 0) V.paint(sea.walk, hero, { atlas: film.tex, rect, yaw: spline(K, film.at)[3] * Math.PI / 180, alpha: mix, shift: drift(film.at), fo: w.fo || [.5, .5] });
      if (!on) { on = true; requestAnimationFrame(() => document.documentElement.classList.add('live')); }
    });
  }).catch(e => { document.documentElement.classList.remove('gl'); put(1); console.info('still version', e?.message); });
}
