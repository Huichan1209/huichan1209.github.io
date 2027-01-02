// 소리는 누를 때만. 녹음 파일 없이 이 자리에서 만듭니다. 짧은 네 마디가 스윙으로 돌고, 켜진 악기만 들어옵니다.
let ac, out, wet, noise; const f = n => 440 * 2 ** ((n - 69) / 12);
export async function wake() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)(); const cp = ac.createDynamicsCompressor(); cp.threshold.value = -16; cp.ratio.value = 3.5; cp.attack.value = .006; cp.release.value = .22; out = ac.createGain(); out.gain.value = .62; out.connect(cp); cp.connect(ac.destination);
    const n = ac.sampleRate * 2.6 | 0, b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { const t = i / ac.sampleRate, k = .9 - .62 * Math.min(1, t / 1.4); lp += ((Math.random() * 2 - 1) - lp) * k; d[i] = lp * Math.exp(-t * 2.5) * (t < .012 ? t / .012 : 1); } } // 강 건너에서 돌아오는 울림
    const cv = ac.createConvolver(); cv.buffer = b; const g = ac.createGain(); g.gain.value = .55; wet = ac.createGain(); wet.connect(cv); cv.connect(g); g.connect(cp);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state !== 'running') await ac.resume(); return ac;
}
const env = (p, t, a, d, s, r, dur, pk) => { p.setValueAtTime(0.0001, t); p.linearRampToValueAtTime(pk, t + a); p.setTargetAtTime(pk * s, t + a, d); p.setTargetAtTime(0.0001, t + dur, r); };
const osc = (type, fr, t, e, det = 0) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = fr; o.detune.value = det; o.start(t); o.stop(e); return o; };
const node = (pan, send) => { const g = ac.createGain(), p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(out); const s = ac.createGain(); s.gain.value = send; p.connect(s); s.connect(wet); return g; };
const hiss = (t, e, type, fr, q) => { const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; s.start(t, Math.random() * .6); s.stop(e); const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = fr; b.Q.value = q; s.connect(b); return b; };
const peak = (fr, q, g) => { const b = ac.createBiquadFilter(); b.type = 'peaking'; b.frequency.value = fr; b.Q.value = q; b.gain.value = g; return b; };
function blown(n, t, d, v, o) { // 관악기: 배음이 숨을 따라 열린다
  const fr = f(n), e = t + d + .5, g = node(o.pan, o.send), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = o.q ?? .8; lp.frequency.setValueAtTime(fr * 1.2, t); lp.frequency.linearRampToValueAtTime(fr * o.open * (0.7 + v * .5), t + o.att * 1.6); lp.frequency.setTargetAtTime(fr * o.open * .55, t + o.att * 2, .22); lp.frequency.setTargetAtTime(fr * 1.1, t + d, .07);
  const vib = osc('sine', 5.1, t, e), vg = ac.createGain(); vg.gain.setValueAtTime(0, t); vg.gain.setTargetAtTime(d > .45 ? o.vib : 0, t + .28, .18); vib.connect(vg);
  for (const [ty, det, a] of o.osc) { const x = osc(ty, fr, t, e, det); x.frequency.setValueAtTime(fr * .965, t); x.frequency.exponentialRampToValueAtTime(fr, t + .05); vg.connect(x.detune); const ga = ac.createGain(); ga.gain.value = a; x.connect(ga); ga.connect(lp); }
  const br = hiss(t, e, 'bandpass', Math.min(5200, fr * 5), .8), bg = ac.createGain(); env(bg.gain, t, .02, .09, .35, .05, d, o.breath * v); br.connect(bg); bg.connect(lp); let last = lp; for (const p of o.form || []) { const b = peak(...p); last.connect(b); last = b; } if (o.mute) { const m = ac.createBiquadFilter(); m.type = 'bandpass'; m.frequency.value = 1700; m.Q.value = .9; last.connect(m); last = m; }
  const a = ac.createGain(); env(a.gain, t, o.att, .25, .72, .07, d, o.vol * v); last.connect(a); a.connect(g);
}
function pluck(n, t, d, v, o) { const fr = f(n), e = t + d + .9, g = node(o.pan, o.send), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(fr * 9, t); lp.frequency.exponentialRampToValueAtTime(fr * 1.6, t + .28); const a = ac.createGain(); a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(o.vol * v, t + .008); a.gain.setTargetAtTime(.0001, t + .03, o.dec); a.gain.setTargetAtTime(.0001, t + d, .06); [['triangle', 0, 1], ['sawtooth', 4, .22], ['sine', 0, .6]].forEach(([ty, de, am]) => { const x = osc(ty, fr, t, e, de), m = ac.createGain(); m.gain.value = am; x.connect(m); m.connect(lp); }); const th = hiss(t, t + .05, 'bandpass', 900, .7), tg = ac.createGain(); tg.gain.setValueAtTime(.12 * v, t); tg.gain.exponentialRampToValueAtTime(.001, t + .045); th.connect(tg); tg.connect(a); lp.connect(a); a.connect(g); }
function keys(n, t, d, v, o) { const fr = f(n), e = t + 2.6, g = node(o.pan + (n - 62) / 60, o.send), a = ac.createGain(); a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(o.vol * v, t + .004); a.gain.setTargetAtTime(.0001, t + .01, .55 * 2 ** ((60 - n) / 24)); a.gain.setTargetAtTime(.0001, t + d + .25, .12); [1, 2.001, 3.003, 4.01, 5.02, 6.04].forEach((h, i) => { const x = osc('sine', fr * h, t, e), m = ac.createGain(); m.gain.setValueAtTime([1, .5, .24, .16, .08, .05][i] * (.6 + v * .5), t); m.gain.setTargetAtTime(0, t, .9 / h); x.connect(m); m.connect(a); }); a.connect(g); }
function cym(t, v, long, o = {}) { const g = node(o.pan ?? .3, .35), h = hiss(t, t + (long ? 1.6 : .3), 'highpass', long ? 5200 : 7000, .4), a = ac.createGain(); a.gain.setValueAtTime(v * .16, t); a.gain.exponentialRampToValueAtTime(.0001, t + (long ? 1.5 : .12)); h.connect(a); a.connect(g); if (long) [3120, 4210, 5470, 6830].forEach(fr => { const x = osc('square', fr, t, t + 1.1), m = ac.createGain(); m.gain.setValueAtTime(v * .007, t); m.gain.exponentialRampToValueAtTime(.0001, t + .9); x.connect(m); m.connect(g); }); }
function brush(t, v) { const g = node(-.15, .2), h = hiss(t, t + .3, 'bandpass', 2600, .5), a = ac.createGain(); a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(v * .13, t + .03); a.gain.exponentialRampToValueAtTime(.0001, t + .24); h.connect(a); a.connect(g); }
function tom(n, t, d, v) { const g = node((n - 50) / 20, .35), fr = f(n), x = osc('sine', fr, t, t + .7), a = ac.createGain(); x.frequency.setValueAtTime(fr * 1.5, t); x.frequency.exponentialRampToValueAtTime(fr, t + .06); a.gain.setValueAtTime(v * .5, t); a.gain.exponentialRampToValueAtTime(.0001, t + .5); x.connect(a); a.connect(g); }
const V = {
  sax: (n, t, d, v) => blown(n, t, d, v, { pan: -.4, send: .34, open: 6.5, att: .035, vib: 16, vol: .38, breath: .35, osc: [['sawtooth', -4, .6], ['square', 3, .32]], form: [[520, 1.6, 6], [1250, 2, 5], [2800, 1.4, 3]] }),
  tpt: (n, t, d, v) => blown(n, t, d, v, { pan: -.12, send: .42, open: 9, att: .022, vib: 12, vol: .62, breath: .12, mute: 1, osc: [['sawtooth', 0, .8], ['sawtooth', 5, .4]] }),
  open: (n, t, d, v) => blown(n, t, d, v, { pan: 0, send: .5, open: 7, att: .03, vib: 13, vol: .28, breath: .12, osc: [['sawtooth', -3, .7], ['sawtooth', 4, .4]], form: [[1200, 1.2, 4]] }),
  tbn: (n, t, d, v) => blown(n, t, d, v, { pan: .22, send: .36, open: 5.5, att: .045, vib: 9, vol: .24, breath: .15, osc: [['sawtooth', -5, .7], ['sawtooth', 5, .5]], form: [[650, 1.3, 4]] }),
  tuba: (n, t, d, v) => blown(n, t, d, v, { pan: .42, send: .18, open: 4.2, att: .03, vib: 0, vol: .42, breath: .10, osc: [['sawtooth', 0, .5], ['triangle', 0, .9], ['sine', 0, .5]] }),
  cla: (n, t, d, v) => blown(n, t, d, v, { pan: .1, send: .5, open: 7, att: .04, vib: 7, vol: .32, breath: .25, osc: [['square', 0, .6], ['triangle', 0, .5]], form: [[1500, 1.2, 3]] }),
  voc: (n, t, d, v) => blown(n, t, d, v, { pan: 0, send: .6, open: 8, att: .09, vib: 22, vol: .44, breath: .9, osc: [['sawtooth', -6, .5], ['sawtooth', 6, .5]], form: [[760, 3, 11], [1180, 4, 9], [2700, 3, 5]] }),
  hrn: (n, t, d, v) => blown(n, t, d, v, { pan: 0, send: .7, open: 4, att: .07, vib: 5, vol: .34, breath: .08, osc: [['sawtooth', -5, .6], ['sawtooth', 5, .5]], form: [[420, 1.2, 4]] }),
  bass: (n, t, d, v) => pluck(n, t, d, v, { pan: 0, send: .16, vol: .62, dec: .42 }), pno: (n, t, d, v) => keys(n, t, d, v, { pan: 0, send: .4, vol: .46 }), tom, cym: (n, t, d, v) => cym(t, v, d > .6, { pan: (n - 60) / 30 }), br: (n, t, d, v) => brush(t, v),
};
// [박, 음, 길이, 세기] 네 마디 = 열여섯 박
const q = (...a) => a, W = [31, 34, 38, 37, 36, 40, 43, 42, 41, 33, 36, 40, 38, 36, 33, 32].map((n, i) => [i, n, .86, i % 2 ? .95 : .8]);
export const BAND = {
  J: ['sax', [q(0, 58, .9, .8), q(1, 57, .45, .6), q(1.5, 55, 1.5, .8), q(5, 55, .45, .6), q(5.5, 58, .45, .7), q(6, 60, .45, .7), q(6.5, 64, 1.3, .9), q(8, 62, .45, .7), q(8.5, 60, .45, .6), q(9, 57, 2, .8), q(14, 54, .45, .6), q(14.5, 57, .45, .7), q(15, 60, .45, .8), q(15.5, 63, .45, .9)]],
  A: ['tpt', [q(1.5, 74, .45, .7), q(2, 77, .45, .8), q(2.5, 81, .95, 1), q(3.5, 79, .45, .8), q(4, 76, 1.4, .9), q(5.5, 72, .45, .7), q(7, 70, .8, .7), q(8, 69, 2.3, .9), q(11, 72, .45, .7), q(11.5, 74, .45, .8), q(12, 75, .45, .9), q(12.5, 74, .45, .8), q(13, 72, .45, .7), q(13.5, 69, 1.4, .8)]],
  Z: ['tbn', [q(0, 53, 1.3, .8), q(0, 58, 1.3, .8), q(1.5, 53, .4, .9), q(1.5, 58, .4, .9), q(4, 52, 1.3, .8), q(4, 58, 1.3, .8), q(5.5, 52, .4, .9), q(5.5, 58, .4, .9), q(8, 52, 1.3, .8), q(8, 57, 1.3, .8), q(9.5, 52, .4, .9), q(9.5, 57, .4, .9), q(12, 54, 2.6, .8), q(12, 60, 2.6, .8)]],
  T: ['tuba', W],
};
const sw = b => { const i = Math.floor(b), x = b - i; return i + (x < .5 ? x / .5 * .64 : .64 + (x - .5) / .5 * .36); };
/** 네 마디 반복. parts에 켠 악기만 울린다. onNote(악기, 세기, 길이) 는 소리와 같은 때에 불린다 */
export class Jam { constructor(band, onNote, bpm = 104, drums = true) { this.b = band; this.cb = onNote; this.sp = 60 / bpm; this.dr = drums; this.parts = new Set(); this.q = []; }
  async set(k, on) { await wake(); on ? this.parts.add(k) : this.parts.delete(k); if (this.parts.size && !this.tm) { this.t0 = ac.currentTime + .08; this.i = 0; this.ev = null; this.loop(); } if (!this.parts.size) this.stop(); }
  stop() { clearTimeout(this.tm); this.tm = null; this.q = []; this.parts.clear(); }
  list() { const L = []; for (const k in this.b) for (const [b, n, d, v] of this.b[k][1]) L.push([sw(b), k, this.b[k][0], n, d, v]); if (this.dr) for (let b = 0; b < 16; b++) { L.push([b, '*', 'cym', 72, .7, b % 2 ? .8 : .55]); if (b % 2) { L.push([sw(b + .5), '*', 'cym', 72, .7, .42], [b, '*', 'br', 60, .2, .8]); } else L.push([b, '*', 'br', 60, .2, .45]); } return L.sort((a, b) => a[0] - b[0]); }
  loop() { this.ev ||= this.list(); const len = this.ev.length; for (;;) { const c = Math.floor(this.i / len), e = this.ev[this.i % len], t = this.t0 + (c * 16 + e[0]) * this.sp; if (t > ac.currentTime + .28) break; this.i++; if (t < ac.currentTime - .05) continue; if (e[1] === '*' || this.parts.has(e[1])) { V[e[2]](e[3], Math.max(t, ac.currentTime), e[4] * this.sp, e[5]); if (e[1] !== '*') this.q.push([t, e[1], e[5], e[4] * this.sp]); } } this.tm = setTimeout(() => this.loop(), 90); }
  /** 화면을 그릴 때마다 부른다 */
  tick() { const now = ac?.currentTime ?? 0; while (this.q.length && this.q[0][0] <= now) { const e = this.q.shift(); this.cb(e[1], e[2], e[3]); } }
}
/** 한 번만 부는 짧은 가락: [박, 음, 길이, 세기, 악기?] */
export async function phrase(voice, notes, onNote, bpm = 92) { await wake(); const s = 60 / bpm, t0 = ac.currentTime + .06, T = []; for (const [b, n, d, v, w] of notes) { const t = t0 + sw(b) * s; V[w || voice](n, t, d * s, v); T.push(setTimeout(() => onNote?.(v, d * s), (t - ac.currentTime) * 1000)); } return { end: Math.max(...notes.map(x => (x[0] + x[2]) * s)) * 1000, stop: () => T.forEach(clearTimeout) }; }
export const PHRASES = {
  hae: ['open', [[0, 65, .9, .7], [1, 69, .45, .7], [1.5, 72, 1.5, .9], [3, 74, .45, .8], [3.5, 77, 2.4, 1], [3.5, 69, 2.4, .5], [3.5, 72, 2.4, .5], [3.5, 65, 2.4, .5]]],
  stair: ['pno', [[0, 84, .5, .8], [.5, 81, .5, .7], [1, 79, .5, .75], [1.5, 77, .5, .7], [2, 74, .5, .75], [2.5, 72, .5, .7], [3, 69, .5, .75], [3.5, 67, .5, .7], [4, 65, 2.5, .8], [4, 57, 2.5, .6], [4, 52, 2.5, .6], [4, 41, 2.5, .8]]],
  breath: ['voc', [[0, 65, 1.4, .8], [1.5, 68, .5, .7], [2, 70, 1.4, .9], [3.5, 72, .5, .7], [4, 68, 2.6, .8]]],
  glass: ['tbn', [[0, 53, .45, .8], [.5, 57, .45, .8], [1, 60, 1.4, 1], [2.5, 62, .45, .8], [3, 60, .9, .8], [4, 57, 2.4, .9], [4, 52, 2.4, .7]]],
  copper: ['tuba', [[0, 41, .7, 1], [1, 36, .7, .8], [2, 41, .7, 1], [2.5, 65, .4, .8, 'open'], [3, 69, .4, .8, 'open'], [3, 36, .7, .8], [3.5, 72, .9, .9, 'open'], [4, 38, .7, 1], [5, 40, .7, .9], [5, 74, .9, .9, 'open'], [6, 41, 1.6, 1], [6, 77, 1.6, 1, 'open'], [6, 69, 1.6, .7, 'open']]],
  woods: ['cla', [[0, 65, .45, .6], [.5, 69, .45, .6], [1, 72, .45, .7], [1.5, 76, .45, .7], [2, 79, 2, .9], [4, 77, .45, .7], [4.5, 76, .45, .7], [5, 72, 2.2, .8], [5, 64, 2.2, .5]]],
  sand: ['cym', [[0, 48, .5, .9, 'tom'], [.5, 52, .5, .7, 'tom'], [1, 66, .9, .9], [1.5, 48, .5, .8, 'tom'], [2, 45, .5, 1, 'tom'], [2.5, 55, .9, .7], [3, 52, .5, .8, 'tom'], [3.5, 48, .5, .7, 'tom'], [4, 41, .6, 1, 'tom'], [4, 72, 1.5, 1]]],
  six: ['sax', [[0, 58, .9, .8], [1, 57, .45, .6], [1.5, 55, 1, .8], [2.5, 53, .45, .6], [3, 55, .45, .7], [3.5, 58, .45, .8], [4, 60, .45, .8], [4.5, 63, .45, .9], [5, 62, 2.4, 1]]],
  tide: ['bass', [[0, 31, .9, 1], [1, 34, .9, .9], [2, 38, .9, 1], [3, 37, .45, .8], [3.5, 36, .45, .8], [4, 36, .9, 1], [5, 43, .9, .9], [6, 41, 1.8, 1], [6, 48, 1.8, .6]]],
  far: ['hrn', [[0, 48, 1.9, .8], [0, 55, 1.9, .7], [2, 53, 1.9, .9], [2, 60, 1.9, .8], [4, 57, 3, 1], [4, 65, 3, 1], [4, 72, 3, .8], [4, 41, 3, .8]]],
};
/** 관종: 길수록 낮게. 바 음계에서 고른 음만 울린다 */
export async function chime(min) { await wake(); const sc = [53, 56, 58, 60, 63, 65, 68, 70, 72, 75, 77], n = sc[Math.max(0, Math.min(10, 15 - min))], fr = f(n + 12), t = ac.currentTime + .02, g = node(0, .55); [[.5, .30, 2.6], [1, .55, 2.2], [1.506, .32, 1.5], [2, .26, 1.2], [2.67, .16, .8], [3.01, .10, .6], [4.18, .06, .35]].forEach(([h, a, d]) => { const x = osc('sine', fr * h, t, t + d * 2.4), m = ac.createGain(); m.gain.setValueAtTime(.0001, t); m.gain.linearRampToValueAtTime(a * .42, t + .004); m.gain.setTargetAtTime(.0001, t + .01, d * .45); x.connect(m); m.connect(g); }); const th = hiss(t, t + .04, 'bandpass', 3200, .8), tg = ac.createGain(); tg.gain.setValueAtTime(.10, t); tg.gain.exponentialRampToValueAtTime(.001, t + .035); th.connect(tg); tg.connect(g); }
