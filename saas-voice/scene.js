// 비단 한 장을 화면에 올리고 움직임을 돌보는 곳. 정지 그림이 먼저 보이고, 천이 같은 모양으로 자리를 잡으면 자연스럽게 바뀝니다.
import { Silk } from './silk.js';
import { FRAME, LIGHTS, base, isTall, fonts } from './looks.js';
const calmQ = matchMedia('(prefers-reduced-motion:reduce)');
let calmed = calmQ.matches; try { calmed = sessionStorage.getItem('badajeok-calm') === '1' || calmed; } catch {}
export const calm = { get on() { return calmed; }, reduced: calmQ.matches, set(v) { calmed = v; try { sessionStorage.setItem('badajeok-calm', v ? '1' : '0'); } catch {} dispatchEvent(new Event('calm')); } };

export class Scene {
  /** host: 천이 놓일 칸(.silk), look: 지금 모습을 돌려주는 함수, prepare: 무늬 준비 */
  constructor(host, { look, prepare, warm = 260, lights = LIGHTS, onFrame, hold = false, grid, later, idle, pace = 10 }) { this.idle = idle; this.pace = pace; this.grid = grid; this.later = later;
    this.host = host; this.look = look; this.prepare = prepare; this.warm = warm; this.lights = lights; this.onFrame = onFrame; this.hold = hold; this.live = false; this.ptr = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0 }; this.ms = 8; this.scale = 1;
    this.c = document.createElement('canvas'); this.c.setAttribute('aria-hidden', 'true'); this.seen = false;
    this.io = new IntersectionObserver(e => { this.seen = e.at(-1).isIntersecting; this.wake(); }, { rootMargin: '10%' }); this.io.observe(host);
    document.addEventListener('visibilitychange', () => this.wake()); addEventListener('calm', () => this.wake()); addEventListener('resize', () => this.resize());
    addEventListener('pointermove', e => { const r = this.host.getBoundingClientRect(); if (!r.width || !r.height) return; this.ptr.tx = (e.clientX - r.left) / r.width * 2 - 1; this.ptr.ty = 1 - (e.clientY - r.top) / r.height * 2; this.ptr.tz = e.pointerType === 'touch' ? .045 : .06; this.ptr.last = performance.now(); }, { passive: true });
    this.tick = this.tick.bind(this);
  }
  async start() {
    if (this.starting) return this.starting; return this.starting = (async () => {
      await Promise.all([fonts(), window.__vt]); /* 페이지가 넘어가는 동안에는 그래픽 준비로 화면을 붙잡지 않는다 */ this.tall = isTall(); this.f = FRAME[this.tall ? 'tall' : 'wide'];
      this.s = new Silk(this.c, { grid: this.grid?.(this.tall) || this.f.grid, lights: this.lights, u: { ...base(this.f), frame: this.f.frame } }); this.s.sub = 6; this.s.it = 3; this.c.addEventListener('webglcontextlost', () => this.lost(), { once: true });
      await this.s.ready(); await this.prepare(this.s, this.f, this.tall); this.host.append(this.c); this.size(); this.apply();
      for (let i = 0; i < this.warm; i += this.pace) { for (let k = 0; k < this.pace; k++) this.s.step(); this.s.g.flush(); await new Promise(r => document.hidden ? setTimeout(r, 0) : requestAnimationFrame(r)); }
      if (this.dead) return; this.s.draw(); this.live = true; await new Promise(requestAnimationFrame); this.host.classList.add('live'); this.wake(); for (const f of this.later?.(this.s, this.tall) || []) { await new Promise(r => setTimeout(r, 60)); f(); }
    })().catch(e => { console.info('비단은 정지 그림으로 보여 드립니다.', e.message); this.dead = true; this.c.remove(); dispatchEvent(new Event('nosilk')); });
  }
  /** 그래픽 장치가 잠깐 끊기면 정지 그림으로 돌아갔다가 새 천을 한 번 더 짠다 */
  lost() { this.live = false; this.dead = true; this.host.classList.remove('live'); if ((this.again = (this.again || 0) + 1) > 2) { dispatchEvent(new Event('nosilk')); return; } setTimeout(() => { this.c.remove(); this.c = document.createElement('canvas'); this.c.setAttribute('aria-hidden', 'true'); this.dead = false; this.starting = null; this.start(); }, 2500); }
  apply() { const o = this.look(this.f, this.tall), u = this.s.u; Object.assign(u, o); if (o.pa) u.prints = [{ name: o.n0, box: o.b0, a: o.pa[0] }, { name: o.n1, box: o.b1, a: o.pa[1] }]; if (o.light) this.s.lights = o.light;
    const p = this.ptr, k = .10; p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k; if (performance.now() - (p.last || 0) > 1600) p.tz = 0; p.z += (p.tz - p.z) * .05; const as = this.c.width / this.c.height || 1.6, d = Math.hypot(u.eye[0], u.eye[1] - .02, u.eye[2]), th = (as > u.frame ? u.fov * u.frame / as : u.fov) * d; u.ptr = [p.x * th * as, p.y * th * (1 + .35 * p.y * u.fov), p.z * (o.press ?? 1), .17]; }
  size() { const r = this.host.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, this.tall ? 1.75 : 1.5) * this.scale, w = Math.round(r.width * q), h = Math.round(r.height * q); if (w && h && (this.c.width !== w || this.c.height !== h)) { this.c.width = w; this.c.height = h; } }
  resize() { if (!this.s || this.dead) return; if (isTall() !== this.tall) { clearTimeout(this.rt); this.rt = setTimeout(() => location.reload(), 400); return; } this.size(); if (this.live) { this.apply(); this.s.draw(); } }
  get run() { return this.live && !this.dead && this.seen && !document.hidden && !(calm.on && !this.force) && !this.idle?.(); }
  /** 멈춘 화면에서 한 번만 새로 그린다 */
  once(n = 40) { if (!this.live || this.dead) return; for (let i = 0; i < n; i++) { if (i % 4 === 0) this.apply(); this.s.step(); } this.s.k = 0; this.s.draw(); }
  wake() { if (this.run && !this.raf) { this.last = 0; this.raf = requestAnimationFrame(this.tick); } }
  tick(now) { this.raf = 0; if (!this.run) return; const dt = this.last ? now - this.last : 16.7; this.last = now;
    if (dt < 200) { this.ms += (dt - this.ms) * .03; this.age = (this.age || 0) + 1; if (this.age > 90 && this.ms > 21) { this.age = 0; if (this.scale > .9) { this.scale = .85; this.size(); } else if (this.s.sub > 4) this.s.sub = 4; else if (this.scale > .75) { this.scale = .72; this.size(); } } }
    this.debt = Math.min(2, (this.debt || 0) + dt / 16.7); this.onFrame?.(now, dt); this.apply(); let n = 0; while (this.debt > .6 && n < 2) { this.s.step(); this.debt--; n++; } this.s.draw(); this.raf = requestAnimationFrame(this.tick); }
}
