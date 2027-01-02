// 첫 화면: 해가 지고, 글자에 불이 들어오고, 나팔 속을 지나 두 밤으로 나옵니다.
import { $, $$, say, plan, calm, wide } from './shell.js'; import { River, clamp, mix, ss } from './river.js'; import { SC } from './scenes.js'; import { evening } from './plan.js'; import { hm } from './data.js';
const R = document.documentElement, stage = $('#stage'), host = $('#hero'), t0 = $('.t0'), jam = $('#jam'), bell = $('.bell'), bz = $('.bz'), bellt = $('.bellt'), nights = $('#nights');
const C = wide() ? SC.hero : SC['hero-m'], K = ['J', 'A', 'Z', 'T'], keyOf = { J: 'J', A: 'A', Z: 'Z1', T: 'Z2' };
let dusk = null, river = null, P = 0, band = null; const on = new Set(), hit = [0, 0, 0, 0];

// 붙들어 둔 장면: 0 노을, .1~.3 밤, .3~.56 합주, .56~.74 나팔 속, .8~.9 두 밤
function at(p) {
  P = p; const n = ss(.06, .27, p), z = ss(.54, .70, p), b = ss(.638, .662, p), ir = ss(.80, .90, p);
  t0.style.opacity = 1 - ss(.03, .13, p); t0.style.transform = `translateY(${-p * 420}px)`; t0.style.visibility = p > .135 ? 'hidden' : '';
  jam.classList.toggle('on', p > .25 && p < .56);
  if (river) { const B = C.bells.Z2; river.night = n; river.exp = mix(mix(1, 1.12, n), 1.9, z); river.view.s = 1 + z * z * 6.2; river.view.x = B[0]; river.view.y = B[1]; river.dirty = true; }
  // 움직이는 강이 준비되기 전에 내려가면 밤 그림을 겹쳐 둔다
  else if (n && !calm.on) { if (!dusk) { dusk = new Image(); dusk.alt = ''; dusk.src = $('.ni img').currentSrc || (wide() ? 'media/night.avif' : 'media/night-m.avif'); host.append(dusk); } dusk.style.opacity = n; }
  close(z, p);
 bell.classList.toggle('open', p > .742); if (river) { const h = p > .765; if (river.hold !== h) { river.hold = h; river.run(); } }
  bell.style.visibility = p > .636 && ir < 1 ? 'visible' : 'hidden'; bell.style.opacity = b; if (p < .75) bell.style.setProperty('--m', `${mix(46, 150, ss(.66, .74, p))}%`); bell.style.transform = `scale(${mix(.18, 1, ss(.638, .76, p)) + ir * .5})`;
  bellt.style.opacity = ss(.72, .765, p) * (1 - ir); bellt.style.transform = `scale(${mix(.9, 1, ss(.72, .8, p))})`;
  nights.style.visibility = ir > 0 ? 'visible' : 'hidden'; nights.style.clipPath = ir >= 1 ? 'none' : `circle(${ir * 76}% at 50% 50%)`;
}
// 나팔로 다가갈 때는 가까이서 따로 찍은 그림으로 넘어간다 (그림 좌표: 왼쪽, 오른쪽, 아래, 위)
const BZ = wide() ? [.62, 1, .25, .62] : [.5, 1, .215, .475];
function close(z, p) {
  const o = ss(.10, .34, z); if (!o || p > .76) { bz.style.visibility = 'hidden'; return; }
  const B = C.bells.Z2; Object.assign(fake.view, { s: 1 + z * z * 6.2, x: B[0], y: B[1] }); const a = fake.toScr(BZ[0], BZ[3]), c = fake.toScr(BZ[1], BZ[2]), w = 1200, h = w * (BZ[3] - BZ[2]) / (BZ[1] - BZ[0]) / C.asp; fake.view.s = 1;
  bz.style.visibility = 'visible'; bz.style.opacity = o; bz.style.width = w + 'px'; bz.style.height = h + 'px'; bz.style.transform = `translate(${a[0]}px,${a[1]}px) scale(${(c[0] - a[0]) / w},${(c[1] - a[1]) / h})`;
}
const prog = () => { const r = stage.getBoundingClientRect(); at(clamp(-r.top / (r.height - innerHeight))); };

function lamps(dt) {
  band?.tick(); const n = river.night, t = river.t, x = on.size > 0, z = ss(.55, .66, P);
  K.forEach((k, i) => { hit[i] *= Math.exp(-dt * 3.2); const wait = ss(.10 + i * .035, .16 + i * .035, P), idle = .10 + wait * (.62 + .07 * Math.sin(t * 1.1 + i * 2)); river.to[i] = x ? (on.has(k) ? .42 + hit[i] * 2.4 : .08) : idle; });
  river.to[3] = Math.max(river.to[3], z * 2.6); river.to[4] = .5 + n * .55 + Math.sin(t * 2.3) * .02;
}

// 글자 위에 누르는 자리를 맞춘다 (그림 좌표: 왼쪽, 아래, 너비, 높이)
const AREA = wide() ? { J: [.03, .24, .23, .42], A: [.275, .24, .195, .34], Z: [.475, .24, .17, .43], T: [.655, .24, .33, .40] } : { J: [.02, .50, .44, .27], A: [.54, .49, .44, .24], Z: [.02, .20, .47, .28], T: [.50, .20, .49, .28] };
const fake = Object.assign(Object.create(River.prototype), { o: C, view: { x: .5, y: .5, s: 1 }, w: innerWidth, h: innerHeight });
const keys = $$('.keys button');
const LX = wide() ? { J: 64, A: 50, Z: 52, T: 32 } : { J: 54, A: 46, Z: 30, T: 24 }; keys.forEach(b => LX[b.dataset.k] && b.style.setProperty('--l', LX[b.dataset.k] + '%'));
const place = () => keys.forEach(b => { const [u, v, w, h] = AREA[b.dataset.k], a = fake.toScr(u, v + h), c = fake.toScr(u + w, v); Object.assign(b.style, { transform: `translate(${a[0]}px,${a[1]}px)`, width: `${c[0] - a[0]}px`, height: `${c[1] - a[1]}px` }); });

const all = $('.all'), name = { J: '색소폰', A: '트럼펫', Z: '트롬본', T: '튜바' };
async function set(k, v) {
  v ? on.add(k) : on.delete(k); keys.find(x => x.dataset.k === k).setAttribute('aria-pressed', v);
  all.setAttribute('aria-pressed', on.size === 4); all.textContent = on.size === 4 ? '모두 끄기' : '모두 켜기';
  if (!band) {
    const { Jam, BAND } = await import('./sound.js');
    band ||= new Jam(BAND, (q, vel) => { hit[K.indexOf(q)] = vel; if (river && !calm.on) { const B = C.bells[keyOf[q]]; river.ring([(B[0] - C.cx) * C.ref * C.asp, C.ref], .55 * vel); } });
  }
  await band.set(k, on.has(k));
}
keys.forEach(b => b.addEventListener('click', () => { const k = b.dataset.k, v = !on.has(k); set(k, v); say(`${name[k]} ${v ? '들어왔습니다' : '쉽니다'}`); }));
all.addEventListener('click', () => { const v = on.size < 4; K.forEach(k => { if (on.has(k) !== v) set(k, v); }); });
const hush = () => [...on].forEach(k => set(k, false));
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });

const flat = () => {
  const f = calm.on; R.classList.toggle('flat', f);
  if (!f) { prog(); return; }
  [t0, bell, bellt, nights, bz].forEach(e => e.removeAttribute('style')); jam.classList.add('on'); if (river) { river.night = 0; river.exp = 1; river.view.s = 1; river.dirty = true; }
};
addEventListener('scroll', () => { if (calm.on) return; prog(); if (P > .6 && on.size) hush(); }, { passive: true });
addEventListener('resize', () => { fake.w = innerWidth; fake.h = innerHeight; place(); if (!calm.on) prog(); });
calm.subs.push(flat); flat(); place();

const start = async () => {
  const r = new River(host, C); r.tick = lamps; r.night = ss(.06, .27, P); river = r; K.forEach((k, i) => { r.lv[i] = r.to[i] = .10; }); r.lv[4] = r.to[4] = .5;
  try { if (!await r.init()) { river = null; return; } } catch { river = null; return; }
  r.touch($('.pin')); flat(); window.__river = r; (window.requestIdleCallback || (f => setTimeout(f, 400)))(async () => { for (const i of $$('.bell img,.bz img,#nights img')) { i.loading = 'eager'; await i.decode?.().catch(() => {}); } });
};
if (document.readyState === 'complete') setTimeout(start, 60); else addEventListener('load', () => setTimeout(start, 60), { once: true });

const past = () => R.classList.toggle('past', scrollY > innerHeight * .5); addEventListener('scroll', past, { passive: true }); past();

// 무대 고르기
const tiles = $$('.wall button'), sayEl = $('.sum .say');
function paint() {
  tiles.forEach(b => b.setAttribute('aria-pressed', plan.has(b.dataset.id)));
  const f = evening('fri'), s = evening('sat'), one = e => `${hm(e.from)}에 시작해 ${hm(e.to)}에 끝납니다.`, c = [...f.moves, ...s.moves].filter(m => m.clash).length;
  if (!plan.pick.length) sayEl.textContent = '아직 켠 무대가 없습니다. 건반을 눌러 불을 켜 보세요.';
  else if (f.list.length && s.list.length) sayEl.textContent = `이틀 밤, ${plan.pick.length}개 무대를 듣습니다.${c ? ` ${c}곳이 겹칩니다.` : ' 겹치는 곳이 없습니다.'}`;
  else sayEl.textContent = `${f.list.length ? '금요일' : '토요일'} ${one(f.list.length ? f : s)}${c ? ` ${c}곳이 겹칩니다.` : ''}`;
}
tiles.forEach(b => b.addEventListener('click', () => plan.toggle(b.dataset.id))); plan.on(paint); paint(); addEventListener('pageshow', e => { if (e.persisted) paint(); });
if ('IntersectionObserver' in window) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); e[0].target.classList.add('seen'); } }, { threshold: .35 }).observe($('.wall'));
if ('IntersectionObserver' in window) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); document.querySelectorAll('.wall img').forEach(i => i.loading = 'eager'); } }, { rootMargin: '0px 0px 150% 0px' }).observe(nights);
