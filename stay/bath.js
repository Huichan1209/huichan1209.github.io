// The sea bath through one day: scrolling or pressing a time changes the sea in the window and the light in the room.
import { shell, $, $$, clamp, ss, lerp, calm, phone } from './shell.js';
import { open } from './view.js';
import { load, save } from './rates.js';
// tint: daylight in the room, water: tone of the sea, fire: candles, sea: which clip stands in the window
const H = [
  { sea: 'dawn', tint: [.70, .50, .54], water: [.82, .74, .84], sky: [.62, .50, .58], fire: .55 },
  { sea: 'dawn', tint: [1.08, .84, .74], water: [1, 1, 1], sky: [.86, .78, .84], fire: 0 },
  { sea: 'wave', tint: [1, 1, 1], water: [1, 1, 1], sky: [.49, .74, .78], fire: 0 },
  { sea: 'wave', tint: [1.06, .93, .78], water: [1.04, .96, .84], sky: [.51, .71, .66], fire: 0 },
  { sea: 'dusk', tint: [1.0, .62, .42], water: [1, 1, 1], sky: [.80, .55, .50], fire: .25 },
  { sea: 'blue', tint: [.34, .46, .62], water: [1, 1, 1], sky: [.28, .52, .64], fire: .75 },
  { sea: 'blue', tint: [.14, .22, .34], water: [.52, .60, .74], sky: [.14, .28, .38], fire: 1.1 },
  { sea: 'blue', tint: [.06, .10, .18], water: [.24, .30, .44], sky: [.05, .11, .18], fire: 1.2 }];
const START = 2, mixA = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

export function bath() {
  const { lenis } = shell(), s = load(), btn = $$('.s-line button'), time = $('#s-time'), name = $('#s-name'), note = $('#s-note'); let shown = -1, picked = btn.findIndex(b => b.dataset.t === s.bath);
  const show = i => { if (i === shown) return; shown = i; btn.forEach((b, j) => b.classList.toggle('on', j === i)); time.textContent = btn[i].dataset.t; name.textContent = btn[i].dataset.n; };
  const say = () => { btn.forEach((b, j) => b.setAttribute('aria-pressed', j === picked)); note.textContent = picked < 0 ? '묵는 동안 하루 한 번, 따로 받는 돈은 없습니다. 원하는 시간을 눌러 두면 예약에 담깁니다.' : `${btn[picked].dataset.t} 시간을 담아 두었습니다. 예약 화면에서 바꿀 수 있습니다.`; };
  show(picked < 0 ? START : picked); say(); const sec = $('#walk'), slots = $('#hours'); let jump = null;
  btn.forEach((b, i) => b.addEventListener('click', () => {
    picked = i; s.bath = b.dataset.t; save(s); say(); show(i); if (!document.documentElement.classList.contains('gl')) return;
    const r = sec.getBoundingClientRect(), y = scrollY + r.top + (r.height - innerHeight) * (.17 + .80 * i / 7); jump = i; lenis?.scrollTo(y, { duration: 1.5, easing: x => 1 - Math.pow(1 - x, 4), onComplete: () => { jump = null; } });
  }));
  $('a[href="#hours"]').addEventListener('click', e => { if (!document.documentElement.classList.contains('gl')) return; e.preventDefault(); e.stopImmediatePropagation(); const r = sec.getBoundingClientRect(); lenis.scrollTo(scrollY + r.top + (r.height - innerHeight) * .19, { duration: 1.8, easing: x => 1 - Math.pow(1 - x, 4) }); }, true);
  if (calm) return;

  open({ lenis }).then(async V => {
    const { sea } = V, hero = V.still('h-bath', { hr: phone ? .4253 : .356, tan: 36 / (phone ? 30 : 21), sea: 'wave', aim: (phone ? 22 : 40) * Math.PI / 180, wat: 1 }), fire = sea.image(new URL(`./media/h-bath-fire${phone ? '-m' : ''}.webp`, import.meta.url).href);
    await new Promise((ok, no) => { const t = setInterval(() => { if (hero.i.ready && hero.m.ready && V.clip('wave').tex.ready) { clearInterval(t); ok(); } }, 40); setTimeout(() => { clearInterval(t); no(new Error('slow')); }, 15000); });
    document.documentElement.classList.add('gl'); dispatchEvent(new Event('resize')); const op = $('#open'); let on = false, cur = START; const table = $('.table');
    V.run((now, dt) => {
      const b = sec.getBoundingClientRect(), h = V.H, p = clamp(-b.top / Math.max(1, b.height - innerHeight)); if (b.bottom < -40) return;
      const u = ss(.02, .10, p), q = clamp((p - .17) / .80) * 7, want = p < .03 ? START : lerp(START, q, ss(.03, .17, p)); cur += (want - cur) * (1 - Math.exp(-dt * 6));
      op.style.opacity = 1 - u; op.style.transform = `translate3d(0,${-u * 5}vh,0)`; op.style.visibility = u > .99 ? 'hidden' : ''; const v = ss(.09, .17, p); slots.style.opacity = v; slots.style.visibility = v < .01 ? 'hidden' : 'visible';
      show(jump ?? clamp(Math.round(cur), 0, 7)); if (p > .1) for (const n of ['dawn', 'dusk', 'blue']) V.clip(n).load();
      // each hour is held for a while, then flows into the next
      const i = Math.min(6, Math.floor(cur)), f = ss(.22, .78, cur - i), A = H[i], B = H[i + 1], same = A.sea === B.sea; hero.sea = f > .999 && !same ? B.sea : A.sea;
      V.paint(sea.view, hero, { rect: [0, 0, V.W, h], yaw: hero.aim, z: 1 + .05 * p, tint: mixA(A.tint, B.tint, f), seaTint: mixA(A.water, B.water, f), sky: mixA(A.sky, B.sky, f), candle: fire.ready ? lerp(A.fire, B.fire, f) : 0, candleTex: fire, next: same || f > .999 ? null : B.sea, wave: same ? 0 : f, glow: .34 });
      if (!on) { on = true; requestAnimationFrame(() => document.documentElement.classList.add('live')); }
    });
  }).catch(e => { document.documentElement.classList.remove('gl'); console.info('still version', e?.message); });
}
