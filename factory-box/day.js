import { $, $$, shell, ss, clamp, reduced, onCalm, isCalm, root } from './shell.js';
import { strip } from './strip.js'; import { TYPES, PRINTS, load, link, day, ship } from './state.js';
shell(); { const q = load(); if (q) $$('[data-quote]').forEach(a => a.href = '../quote/' + link(q)); }
const sec = $('.day'), cv = $('.day-p>canvas'), tall = matchMedia('(max-aspect-ratio:4/5)').matches, lis = $$('.day-l li'), nav = $$('.day-n a'), clock = $('.day-c b'), S = 6, SEG = 6, HR = [9, 10, 11, 13, 15, 17, 18];
const STOP = tall ? [5, 13.3, 22.8, 31.8, 40.8, 48.9, 59.1] : [2.6, 13.5, 22.5, 31.5, 40.5, 49.5, 58]; // where the camera stood, in the units of the model
const film = reduced ? null : strip(cv, { n: S * SEG + 1, url: i => `../media/day/f${tall ? '-m' : ''}/${String(i).padStart(2, '0')}.webp`, dpr: tall ? 1.5 : 1.75, at: i => { const s = Math.min(S - 1, Math.floor(i / SEG)), q = i / SEG - s, e = q * q * (3 - 2 * q); return (STOP[s] + (STOP[s + 1] - STOP[s]) * e) * (tall ? .109 : .0596); } });
if (!film) sec.classList.add('still-l'); else {
  sec.classList.add('live'); film.load(0); film.still(isCalm()); onCalm.push(v => film.still(v)); const HOLD = .5; // the share of every stop in which the picture stands still
  // p runs 0..6. Each unit holds first, then travels to the next room
  const go = p => { const i = Math.min(S - 1, Math.floor(p)), k = p - i; return i + ss(HOLD, 1, k); };
  const show = (e, o, y = 0) => { e.style.opacity = o; e.style.visibility = o > .01 ? 'visible' : 'hidden'; if (y) e.style.transform = o < 1 ? `translateY(${(1 - o) * y}px)` : ''; };
  const frame = () => { const r = sec.getBoundingClientRect(), vh = innerHeight, span = r.height - vh; if (r.bottom < 0) return; const p = clamp(-r.top / span) * (S + HOLD), x = p >= S ? S : go(p); film.to(x * SEG);
    lis.forEach((l, i) => { const d = Math.abs(x - i), box = l.lastElementChild; l.style.visibility = d < .5 ? 'visible' : 'hidden'; l.style.opacity = d < .5 ? 1 : 0; show(box, 1 - ss(.16, .46, d), 22); l.classList.toggle('rest', d < .004); }); show($('.day-h'), 1 - ss(.03, .3, x)); const on = ss(.34, .62, x); show($('.day-c'), on); show($('.day-n'), on);
    const i = Math.min(S - 1, Math.floor(x)), h = HR[i] + (HR[i + 1] - HR[i]) * (x - i), q = Math.round(h * 6) / 6; clock.textContent = String(Math.floor(q + .001)).padStart(2, '0') + ':' + String(Math.round((q % 1) * 60) % 60).padStart(2, '0'); nav.forEach((a, k) => a.classList.toggle('on', Math.round(x) === k)); sec.toggleAttribute('data-dusk', x > 5.45); root.dataset.tone = tall && x > 5.45 && r.bottom > vh * .1 ? 'light' : ''; };
  addEventListener('scroll', () => requestAnimationFrame(frame), { passive: true }); addEventListener('resize', frame); frame();
  nav.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); const span = sec.offsetHeight - innerHeight; scrollTo({ top: sec.offsetTop + span * (i + (i === S ? .2 : HOLD * .5)) / (S + HOLD), behavior: isCalm() ? 'instant' : 'smooth' }); }));
  // the resting pictures are sharper than the film; fetch each one a room ahead
  const io = new IntersectionObserver(() => {}, {}); $$('.still img', sec).forEach(i => { i.loading = 'eager'; }); io.disconnect();
}
// ---- if you order today ----
{ const NAME = { mail: 'mailer', tuck: 'carton', rigid: 'rigid', gable: 'gable' }; $('.lead-l').innerHTML = Object.entries(TYPES).map(([k, t]) => `<li><b><a href="../${NAME[k]}/">${t.name}</a></b><span>평일 ${t.days}일, 컬러 인쇄는 ${t.days + PRINTS.full.days}일</span><strong>${day(ship(t.days)).replace('요일', '')}</strong></li>`).join(''); }
