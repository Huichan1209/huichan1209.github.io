import * as THREE from 'three';
import { A, B, P, H, Y0, ROT, OFF, ARC, arcOf, angleAt, common, vert, films, pack } from './glsl.js';
import { M, bitmap, drop, posterW } from './load.js';
import { viewName, viewOf, HERO, many } from './works.js';
// 밝은 빛과 맞닿은 가장자리도 매끈하도록 눌러 담은 값으로 그린다
const packed = fs => fs.replace(/void main\(\)\s*\{/, 'void draw(){') + ' void main(){ draw(); gl_FragColor.rgb = pk(gl_FragColor.rgb); }';

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const damp = (a, b, k, dt) => mix(a, b, 1 - Math.exp(-k * dt));

// 낮, 노을, 밤의 빛
const MOODS = {
  day: { sky: 'day', amb: [.86, .92, 1.0], glow: [.30, .26, .22], sun: [.20, .18, .16], ridge: [.115, .15, .19], fog: [.62, .67, .74], gain: 1.0, film: 1.0, snow: 1.0, line: .25, lamp: .25, zen: 0 },
  dusk: { sky: 'dusk', amb: [.32, .345, .47], glow: [.80, .38, .30], sun: [0, 0, 0], ridge: [.012, .017, .036], fog: [.25, .145, .175], gain: 1.7, film: 1.12, snow: .9, line: 1.5, lamp: 1, zen: 1 },
  night: { sky: 'night', amb: [.030, .046, .085], glow: [.02, .03, .05], sun: [.02, .03, .05], ridge: [.004, .007, .014], fog: [.028, .040, .062], gain: 1.7, film: .94, snow: .34, line: 1.5, lamp: 1, zen: 0 },
};
const PROFILE = {
  top: [[-6.4, 0], [-5, 0], [-3.4, 0], [-2, 0], [-1, 0], [-.4, 0], [-.1, 0], [.2, 0], [.6, 0], [1.0, 0], [1.35, 0], [1.65, 0], [1.72, -.018], [1.75, -.08]],
  bot: [[1.75, -.08], [1.73, -.18], [1.65, -.205], [1.4, -.222], [1.05, -.252], [.65, -.300], [.25, -.362], [-.08, -.42], [-.4, -.42], [-1, -.42], [-2, -.42], [-3.4, -.42], [-5, -.42], [-6.4, -.42]],
};

function slabGeometry(N) {
  const pos = [], nor = [], lm = [], idx = [], X = 2.0;
  for (const [half, pr0] of [[0, PROFILE.top], [1, [...PROFILE.bot].reverse()]]) {
    const pr = pr0, q = [pr[0][0]]; for (let i = 1; i < pr.length; i++) q.push(q[i - 1] + Math.hypot(pr[i][0] - pr[i - 1][0], pr[i][1] - pr[i - 1][1]));
    const base = pos.length / 3;
    pr.forEach(([o, y], r) => {
      const a = pr[Math.max(0, r - 1)], b = pr[Math.min(pr.length - 1, r + 1)]; let nr = -(b[1] - a[1]), ny = b[0] - a[0]; if (half) { nr = -nr; ny = -ny; if (r === pr.length - 1) { nr = 1; ny = -.1; } } else if (r === pr.length - 1) { nr = 1; ny = .3; } const L = Math.hypot(nr, ny); nr /= L; ny /= L; nr = Math.abs(nr);
      for (let i = 0; i <= N; i++) { const t = i / N * TAU, s = Math.sin(t), c = Math.cos(t); let nx = s * (B + o), nz = c * (A + o); const l = Math.hypot(nx, nz); nx /= l; nz /= l; pos.push((A + o) * s, y, (B + o) * c); nor.push(nx * nr, ny, nz * nr); lm.push(.5 + (A + q[r]) * s / (2 * (A + X)), (half + .5 - (B + q[r]) * c / (2 * (B + X))) / 2); }
    });
    for (let r = 0; r < pr.length - 1; r++) for (let i = 0; i < N; i++) { const a = base + r * (N + 1) + i, b = a + N + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('lm', new THREE.Float32BufferAttribute(lm, 2)); g.setIndex(idx); return g;
}
function drumGeometry(N) {
  const pos = [], nor = [], lm = [], idx = [];
  for (let i = 0; i <= N; i++) { const t = (i / N - .5) * TAU, s = Math.sin(t), c = Math.cos(t), nx = s * B, nz = c * A, l = Math.hypot(nx, nz); for (const y of [0, H]) { pos.push(A * s, y, B * c); nor.push(nx / l, 0, nz / l); lm.push(i / N, y / H); } }
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('lm', new THREE.Float32BufferAttribute(lm, 2)); g.setIndex(idx); return g;
}

const mark = n => performance.mark?.('hub:' + n);
export async function createWorld({ canvas, storeys, small, calm, sketch }) {
  const N = storeys.length, works = storeys.flatMap((s, k) => s.works.map((w, i) => ({ ...w, k, i, n: s.works.length })));
  const r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false }); r.autoClear = false; r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.info.autoReset = false; let broken = false; r.debug.onShaderError = (gl, p, v, f) => { broken = true; console.warn('셰이더 준비 실패', gl.getShaderInfoLog(f) || gl.getShaderInfoLog(v)); };
  const aniso = Math.min(8, r.capabilities.getMaxAnisotropy());
  // 셰이더는 그림을 기다리지 않고 먼저 준비한다. 그림은 오는 대로 자리에 넣는다
  const fresh = []; // 아직 그래픽 카드에 올리지 않은 그림
  const texs = {}, tex = (u, o) => u.includes('/') ? make(u, o) : texs[u] ||= make(u, o);
  const make = async (u, o = {}) => { const b = await bitmap(u, o.w), t = new THREE.Texture(b); t.flipY = false; t.colorSpace = o.srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = o.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; if (o.edge) t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = o.an || 1; t.generateMipmaps = o.mip !== false; t.minFilter = o.mip === false ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter; t.needsUpdate = true; t.name = u; t.userData.a = b.width / b.height; fresh.push(t); return t; };
  const upload = async () => { while (fresh.length) { const t = fresh.shift(); r.initTexture(t); t.image.close?.(); drop(t.name); await frame(); } };
  const black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); black.needsUpdate = true;
  const frame = () => new Promise(f => { let d = 0; const k = () => d++ || f(); requestAnimationFrame(k); setTimeout(k, 60); });
  const skies = {}; const skyFor = m => skies[m] ||= tex(`sky-${m}.webp`, { srgb: true, edge: true });
  const first = document.documentElement.dataset.mood || 'dusk';
  const G = Object.fromEntries(['sky', 'ridge', 'water', 'stone', 'sky0', 'sky1', 'skyr', 'own0', 'bel0', 'belr'].map(n => [n, { value: black }]));
  const loads = [skyFor(first), tex('ridge.webp', { edge: true }), tex('water.webp', { an: aniso }), tex('stone.webp', { srgb: true, an: aniso }), ...['sky0', 'sky1', 'skyr', 'own0', 'bel0', 'belr'].map(n => tex(`lm-${n}.webp`, { clamp: true }))].map((p, i) => p.then(t => { G[Object.keys(G)[i]].value = t; }));
  const waterView = { value: new THREE.Vector2(1, 1) };
  const hf = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, ...o });
  const stripRT = hf(160, 16 * N), avgRT = hf(3, N, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });

  const V3 = a => new THREE.Vector3(...a), L = MOODS[first];
  const U = { uSkyA: G.sky, uSkyB: { value: black }, uSkyMix: { value: 0 }, uRidge: G.ridge, uStrip: { value: stripRT.texture }, uAvg: { value: avgRT.texture }, uRows: { value: N }, uTime: { value: 0 }, uFlood: { value: 0 }, uGain: { value: L.gain }, uClip: { value: 0 }, uTint: { value: V3([1, 1, 1]) }, uAmb: { value: V3(L.amb) }, uGlowC: { value: V3(L.glow) }, uSunC: { value: V3(L.sun) }, uRidgeC: { value: V3(L.ridge) }, uFog: { value: V3(L.fog) }, uFilmG: { value: L.film }, uSnow: { value: L.snow }, uLine: { value: L.line }, uLamp: { value: L.lamp }, uDive: { value: 0 }, uIntro: { value: 1 }, uZen: { value: new THREE.Vector4(.74, .93, L.zen, 1) } };
  const mat = (fragmentShader, uniforms = {}, o = {}) => new THREE.ShaderMaterial({ vertexShader: o.vs || vert, fragmentShader: common + pack + packed(fragmentShader), uniforms: { ...U, ...uniforms }, side: THREE.DoubleSide, ...o.p });
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1.6, .5, 9000);

  /* 하늘 */
  const dome = new THREE.Mesh(new THREE.SphereGeometry(800, 48, 32), mat(`uniform vec4 uZen; uniform float uLamp; varying vec3 vL,vW,vN,vC;varying vec2 vM;void main(){ vec3 d = normalize(vW - cameraPosition); vec3 c = skyAt(d, 0.); { /* 건너편 물가 집들의 불빛 */ vec2 a = vec2(degrees(atan(d.x, -d.z)), degrees(asin(clamp(d.y, -1., 1.)))); if (a.y < 1.6) { for (float j = -1.; j < 1.5; j++) { float id = floor(a.x / .9) + j, r = hash(vec2(id * 1.31, 4.7)), q = hash(vec2(id * 2.7, 9.1)), town = smoothstep(.22, .62, vnoise(vec2(id * .13 + 3.3, 2.))); if (r < town * .85) { vec2 p = a - vec2((id + .2 + q * .6) * .9, .26 + q * q * .55); float l = dot(p, p); c += vec3(1., .60, .30) * (exp(-l * 900.) * 3.2 + exp(-l * 40.) * .16) * max(0., uLamp - .25) * (.5 + r); } } } } /* 하늘 위쪽은 먼저 어두워진다. 글자도 여기서 읽힌다 */ if (uClip < .5) c *= mix(vec3(1.), vec3(.27,.25,.36), smoothstep(uZen.x, uZen.y, gl_FragCoord.y / uZen.w) * uZen.z); gl_FragColor = vec4(c, 1.); }`, {}, { p: { depthWrite: false } })); dome.frustumCulled = false; dome.renderOrder = 4; scene.add(dome);

  /* 층: 유리통과 돌 판 */
  const seg = small ? 128 : 224, slabG = slabGeometry(seg), drumG = drumGeometry(seg);
  const drumFS = films + /* glsl */`
uniform sampler2D uSketch, uProcF, uPage; uniform vec2 uView; uniform vec4 uIn; uniform float uFilmG, uDive, uHover, uPower; varying vec3 vL,vW,vN,vC; varying vec2 vM;
vec3 paper(float y){ return vec3(1.0,.955,.89) * (.80 + .12 * y); }
vec3 process(vec2 uv, vec3 live){ // 빈 벽, 선으로 그린 시안, 색을 입힌 화면, 완성
  vec3 full = dec(texture2D(uProcF, uv).rgb); float ln = texture2D(uSketch, uv).r; vec3 pap = paper(uv.y); vec3 sk = pap * mix(vec3(.20,.17,.20), vec3(1.), ln); float g = lum(full); vec3 tone = mix(pap * (.35 + .65 * g), full, .18) * mix(.55, 1., ln);
  float n = (vnoise(uv * vec2(3., 5.)) - .5) * .10 + (vnoise(uv * 40.) - .5) * .02, w = .10; vec3 c = live;
  #define WIPE(k) smoothstep(0., w, (uProc - k) * (1. + w * 2.) - (uv.x + n) )
  float e;
  c = mix(c, pap, WIPE(0.)); c = mix(c, sk, WIPE(1.)); c = mix(c, tone, WIPE(2.)); c = mix(c, full, WIPE(3.));
  e = 0.; for (int k = 0; k < 4; k++) { float q = WIPE(float(k)); e += q * (1. - q) * 4.; } return c + vec3(1.,.86,.66) * e * .55; }
// 골이 진 유리 뒤에 비치는 사람과 화분, 매달린 등. x는 빛, y는 그림자
vec2 life(float s, float y, float row){ float lamp = 0., sh = 0.; const float W = 1.85;
  for (float j = -1.; j < 1.5; j++) { float id = floor(s / W) + j, r = hash(vec2(id * 1.7, row * 3.1 + 2.)), r2 = hash(vec2(id * 2.3 + 9., row * 1.3)); float x = s - (id + .5 + (r2 - .5) * .5) * W, m = y * H;
    if (r < .60) { x += sin(uTime * (.10 + r2 * .10) + r2 * 40.) * .38; float hgt = 1.52 + r2 * .24, sw = sin(uTime * .7 + r * 30.) * .02; float body = length(max(abs(vec2(x + sw * m, m - hgt * .43)) - vec2(mix(.15, .10, smoothstep(.9, 0., m)), hgt * .33), 0.)); float neck = length(max(abs(vec2(x, m - hgt * .84)) - vec2(.02, .06), 0.)), hd = length(vec2(x * 1.18, m - hgt * .95)); sh = max(sh, max(max(smoothstep(.20, .01, body), smoothstep(.13, .02, neck) * .9), smoothstep(.20, .09, hd)) * (.72 + .28 * r2)); }
    else if (r > .72) { float q = length(vec2(x, (m - 2.72 - r2 * .3) * 1.25)); lamp += exp(-q * q * 9.) * .9 + exp(-q * q * 1.2) * .22; sh = max(sh, smoothstep(.035, .0, abs(x)) * step(2.95, m) * .35); } }
  return vec2(lamp, sh); }
void main(){
  if (uClip > .5 && vW.y < 0.) discard;
  if (dot(vec2(vL.x / (A*A), vL.z / (B*B)), vC.xz - vL.xz) < 0.) discard; // 등지고 있는 면
  float th = atan(vL.x / A, vL.z / B), s = arcOf(th), y = vL.y / H; bool front = abs(th) < 1.5708;
  vec3 d = normalize(vL - vC), N = normalize(vec3(vL.x / (A*A), 0., vL.z / (B*B))), T = vec3(N.z, 0., -N.x); float cosv = abs(dot(d, N));
  float best = 99., ci = 0.; for (float i = 0.; i < 2.5; i++) { if (i > uN - .5) break; float e = abs(s - centre(i)); if (e < best) { best = e; ci = i; } }
  float c0 = centre(ci), half_ = uW * .5, px = fwidth(s); vec3 col; vec3 n = N; float inside = front ? smoothstep(half_ + px * .5, half_ - px * .5, best) : 0.;
  vec3 a = vec3(0.), g = vec3(0.);
  if (inside > 0.) { // 유리 너머 벽 전체가 영상이다
    float dp = max(.42 * (1. - uDive), .015), ra = A - dp, rb = B - dp, t = drum(vL, d, ra, rb); vec3 h = vL + d * max(t, 0.); float s2 = arcOf(atan(h.x / ra, h.z / rb)); vec2 uv = vec2((s2 - c0) / uW + .5, h.y / H);
    if (t < 0.) a = strip(uRow, s, y) * .5;
    else if (uv.y < 0. || uv.y > 1.) { float yy = uv.y < 0. ? -uv.y : 2. - uv.y; a = strip(uRow, s2, clamp(yy, 0., 1.)) * (uv.y < 0. ? .42 : .34) * exp(-abs(uv.y - clamp(uv.y, 0., 1.)) * 2.); }
    else if (uv.x < 0. || uv.x > 1.) a = strip(uRow, s2, uv.y) * .35;
    else { a = film(ci, uv); if (uProcS > .001) a = mix(a, process(uv, a), uProcS); a = max(mix(vec3(lum(a)), a, 1.14), 0.) * mix(vec3(1.), uTint / max(lum(uTint), .2), .12 * uFlood); a *= uFilmG * uPower * (1. + uHover * .10) * mix(1.10, .66, smoothstep(.30, .72, lum(avg(uRow, uN < 1.5 ? 1. : ci)) / max(uPower, .05))); float ed = min(min(uv.x, 1. - uv.x) * uW, min(uv.y, 1. - uv.y) * H); a *= mix(.72, 1., max(smoothstep(0., .5, ed), uIn.z)); if (uIn.x > .001 && abs(ci - uIn.w) < .5) { vec2 pv = gl_FragCoord.xy / uView; float ka = uView.x / uView.y / uIn.y; pv = (pv - .5) * vec2(min(1., ka), min(1., 1. / ka)) + .5; vec2 wv = (uv - .5) * vec2(min(1., uW / H / uIn.y), min(1., uIn.y * H / uW)) + .5; vec3 pg = dec(texture2D(uPage, clamp(mix(wv, pv, uIn.z), .001, .999)).rgb) * mix(uFilmG * .8, 1., uIn.z); float wp = smoothstep(0., .16, uIn.x * 1.34 - abs(uv.x - .5) * 2. - (vnoise(uv * vec2(3., 6.)) - .5) * .16); /* 가운데서 갈라지는 빛 */ a = mix(a, pg, wp) + mix(vec3(1.,.86,.66), uTint, .4) * wp * (1. - wp) * 2.4; } }
    float pj = (s - c0) / uW * 3. + 1.5, fj = abs(fract(pj) - .5) * uW / 3.; float joint = smoothstep(uW / 6. - .018 - px, uW / 6. - .018 + px, fj) * (1. - uDive); a *= 1. - joint * .42;
    float id = floor(pj) + uRow * 7. + ci * 3.; n = normalize(N + T * (hash(vec2(id, 1.)) - .5) * .02 + vec3(0., (hash(vec2(id, 2.)) - .5) * .022, 0.));
  }
  float ribE = 0.; vec3 ribC = vec3(0.);
  if (inside < 1.) { // 골이 진 유리. 골 하나하나가 볼록 렌즈라서 방 안이 좌우로 뒤집힌 가는 조각으로 비친다
    float ph = s / .26, fw = fwidth(ph), k = 1. - smoothstep(.20, .62, fw), u = fract(ph) - .5, fl = floor(ph); float over = max(0., best - half_);
    float s2 = (fl + .5) * .26 - u * 1.9 * k; g = strip(uRow, s2, y); vec3 hot = strip(uRow, c0 + sign(s - c0) * (half_ + .5), .5); float hl = max(hot.r, max(hot.g, hot.b));
    float body = exp(-over * .26) * .92 + .17; // 창에서 멀어질수록 잦아든다
    vec3 warm = hot / max(hl, .05); warm = mix(warm, vec3(1.,.90,.78), uProcS * smoothstep(.0, .6, uProc) * (1. - smoothstep(3.1, 4., uProc))); vec3 deepc = pow(warm, vec3(1.7)), pale = mix(warm, vec3(1.,.93,.84), .55); warm *= mix(1., .62 / max(lum(warm), .2), .45);
    float led = exp(-(1. - y) * 3.6) + exp(-y * 9.) * .34;
    vec3 e = g * .42 + (deepc * (.10 + .20 * led) + warm * led * .46 + pale * pow(led, 2.6) * .90) * body * uPower;
    // 방 안: 벽마다 다른 밝기, 선반과 그 위의 물건, 기둥
    float bay = floor(s2 / 2.42), hb = hash(vec2(bay, uRow * 5.3 + 1.)), bx = fract(s2 / 2.42); e *= .82 + .34 * hb; e *= mix(.50, 1., smoothstep(.0, .035, bx) * smoothstep(1., .965, bx));
    float mott = vnoise(vec2(s2 * 1.35 + 7., y * 2.6 + uRow * 5.)); e *= .80 + .44 * mott; e += pale * uPower * body * .16 * smoothstep(.62, .9, vnoise(vec2(s2 * 2.6 + 3., y * 5.2 + uRow * 9.))); // 흐릿한 가구와 벽의 얼룩
    float vis = smoothstep(half_ + .35, half_ + 1.1, best) * (1. - smoothstep(.09, .19, fw)); /* 멀리서는 골에 잘린 사람 그림자가 검은 점선으로 보여 지운다 */ if (vis > 0.) { vec2 lf = life(s2, y, uRow) * vis; e *= 1. - lf.y * .62; e += mix(vec3(1.,.80,.55), warm, .35) * lf.x * uPower * .80; }
    // 골의 단면: 가운데가 밝고 이음매에서 어두워지며, 이음매 곁에 가는 빛줄기가 선다
    float cr = 1. - 4. * u * u; e *= mix(1., .74 + .44 * cr, k * .85); float seam = smoothstep(.42, .5, abs(u)); e *= 1. - seam * .52 * k; e = mix(vec3(lum(e)), e, 1.16) * 1.12;
    float g0 = clamp(dot(T, -d) * .42, -.34, .34); vec3 glint = mix(vec3(1.,.90,.78), warm, .35) * (exp(-pow((u - g0) / .045, 2.)) * (.10 + .95 * exp(-(1. - y) * 3.0)) + exp(-pow((abs(u) - .385) / .028, 2.)) * .16) * uPower * (.35 + .65 * body); e += glint * k * mix(.32, .10, uSkyMix * 0.);
    float pn = ph / 4., pj = abs(fract(pn) - .5) * 1.04, pw = fwidth(s) ; float pjoint = smoothstep(.52 - .013 - pw, .52 - .013 + pw * .5, pj) * smoothstep(.06, .025, pw); e *= 1. - pjoint * .72;
    vec2 pid = vec2(floor(pn), uRow * 3.); n = normalize(N + T * (u * 1.5 * k + (hash(pid) - .5) * .05) + vec3(0., (hash(pid + 7.) - .5) * .03, 0.)); g = e; ribE = k; }
  col = mix(g, a, inside);
  float bar = smoothstep(.045 + px, .045 - px * .2, abs(best - half_)) * (front ? 1. : 0.); 
  float rail = smoothstep(.05, .035, vL.y) + smoothstep(H - .06, H - .045, vL.y);
  vec3 bz = vec3(.30,.215,.15); vec3 bronze = bz * (uAmb * .55 + avg(uRow, 1.) * .22 * uGain);
  mat3 mm = mat3(modelMatrix_); vec3 R = normalize(mm * reflect(d, n)); float F = .04 + .96 * pow(1. - mix(cosv, clamp(abs(dot(d, n)) * .55 + cosv * .45, 0., 1.), ribE), 5.); F = min(F + (1. - uPower) * .26, .8) * (1. - uDive); 
  vec3 env = skyAt(R, mix(3.5, 0., inside)); env *= mix(.30, 1., smoothstep(-.16, .03, R.y)); float shade = smoothstep(1.02, .55, y + max(0., -R.y) * 0.); env *= mix(.35, 1., shade);
  col += (uAmb * vec3(.10,.095,.10) + uGlowC * .012) * (1. - uPower) * (.5 + .5 * y); col = col * (1. - F) + env * F; col = mix(col, bronze + env * .18, clamp(max(bar, rail), 0., 1.) * (1. - uDive));
  gl_FragColor = vec4(col, 1.);
}`;
  const slabFS = /* glsl */`
uniform sampler2D uStone, uL0, uL1, uL2; uniform float uLine, uLamp, uLit, uK, uOwn, uBel, uMir, uMir2; uniform mat4 uRel; varying vec3 vL,vW,vN,vC; varying vec2 vM;
vec3 three(vec3 l, float k){ return l.r * avg(k, 0.) + l.g * avg(k, 1.) + l.b * avg(k, 2.); }
vec3 blur(float k, float s, float y, float r){ return (strip(k, s, y) * 2. + strip(k, s - r, y - r * .10) + strip(k, s + r, y + r * .10) + strip(k, s - r * 2.2, y + r * .16) + strip(k, s + r * 2.2, y - r * .16)) / 6.; }
void main(){
  if (uClip > .5 && vW.y < 0.) discard;
  vec3 N = normalize(vN), d = normalize(vL - vC); vec2 lm = vM, ln = vM; if (uMir > .5) lm.x = 1. - lm.x; if (uMir2 > .5) ln.x = 1. - ln.x;
  vec3 l0 = texture2D(uL0, lm).rgb, l1 = texture2D(uL1, ln).rgb, l2 = texture2D(uL2, ln).rgb; l0 *= l0 * 1.6; l1 *= l1; l2 *= l2; if (uMir2 > .5) { l1 = l1.bgr; l2 = l2.bgr; }
  float soff = smoothstep(-.02, -.2, N.y), th = atan(vL.x, vL.z), rad = length(vL.xz);
  vec2 suv = mix(vL.xz * .17, vec2(th * 1.3, vL.y * .17 + .3), smoothstep(.75, .3, abs(N.y))); vec3 st = texture2D(uStone, suv).rgb; float rimz = smoothstep(.75, .3, abs(N.y)) * smoothstep(-.32, -.05, vL.y); st = mix(st, st * texture2D(uStone, suv * 3.7 + .31).rgb * 1.32, .7);
  float e = length(vL.xz / vec2(A + 1.75, B + 1.75)); 
  vec3 al = mix(vec3(lum(st)), st, .6) * vec3(.74,.72,.70);
  // 처마 끝은 1.4m마다 이어 붙인 돌. 조각마다 색이 조금씩 다르고 줄눈이 보인다
  float pa = th * 34. / 6.2831853, pg = floor(pa), pw = fwidth(pa), pj = smoothstep(.5 - .0045 - pw, .5 - .0045 + pw * .4, abs(fract(pa) - .5)) * smoothstep(.12, .02, pw); al *= mix(1., (.86 + .24 * hash(vec2(pg, uK * 3.1))) * (1. - pj * .75), smoothstep(.62, .80, e) * step(-.2, vL.y)); al *= mix(vec3(1.), vec3(1.05,1.,.93), rimz);
  // 처마 밑은 결을 세운 황동 판
  float ph = th * 40. / 6.2831853, sm = smoothstep(.5 - fwidth(ph) - .012, .5, abs(fract(ph) - .5)); vec3 metal = vec3(.62,.50,.385); al = mix(al, metal * .55 * (1. - sm * .34), soff);
  vec3 irr = l0.r * uAmb + l0.g * uGlowC + l0.b * uSunC + (three(l1, uK) * uOwn + three(l2, uK - 1.) * uBel) * uGain * 1.5; irr = flood(irr, .5);
  // 눈
  float relief = 0.; float drift = vnoise(vL.xz * 1.1 + uK * 7.) * .6 + vnoise(vL.xz * 5.) * .3 + vnoise(vL.xz * 19.) * .1; float snow = smoothstep(.22, .50, drift + (e - .885) * 3.4) * smoothstep(.35, .75, N.y);
  float lipn = vnoise(vec2(th * 9., uK * 3.)) * .7 + vnoise(vec2(th * 26., uK)) * .3; float cap = smoothstep(-.095 - .05 * lipn, -.02 - .05 * lipn, vL.y) * smoothstep(.985, .992, e) * smoothstep(.20, .42, drift + .06); snow = max(snow, cap);
  { // 바람이 쓸고 간 눈의 결. 창 쪽을 보는 비탈만 밝다
    float cl = 1. - smoothstep(.02, .10, length(fwidth(vL.xz))); if (cl > 0. && snow > 0.) { vec2 q = vL.xz * 3.1, dr = normalize(vL.xz) * .16; float h0 = vnoise(q) + vnoise(q * 2.9) * .22, h1 = vnoise(q + dr) + vnoise((q + dr) * 2.9) * .22; relief = (h1 - h0) * 1.25 * cl; float gl = hash(floor(vL.xz * 95.)); relief += step(.9965, gl) * cl * 1.6 * smoothstep(.02, .006, length(fwidth(vL.xz))); } }
  al = mix(al, vec3(.90,.93,.98) * (1. + clamp(relief, -.42, 1.4)), snow);
  vec3 col = al * irr;
  // 반사: 위아래 유리통을 직접 좇는다
  vec3 n = N; n.xz += (st.r - .5) * .015; n = normalize(n + vec3(0., (st.g - .62) * .5 * rimz, 0.)); vec3 R = reflect(d, normalize(n)); float cosv = clamp(-dot(d, N), 0., 1.), Fr = pow(1. - cosv, 5.); vec3 hit = vec3(0.); float hw = 0.; 
  if (soff > .3 && uBel > .5) { vec3 o = (uRel * vec4(vL, 1.)).xyz, q = mat3(uRel) * R; float t = drum(o, q, A, B); if (t > 0.) { vec3 h = o + q * t; hw = smoothstep(.0, .45, -dot(normalize(vec3(h.x / (A*A), 0., h.z / (B*B))), q)); hit = blur(uK - 1., arcOf(atan(h.x / A, h.z / B)), h.y / H, .35 + t * .12) * smoothstep(-.6, .1, h.y) * (.12 + .88 * smoothstep(2.0, 1.1, abs(atan(h.x / A, h.z / B)))); } }
  else if (uOwn > .5) { float t = drum(vL + vec3(0.,.001,0.), R, A, B); if (t > 0.) { vec3 h = vL + R * t; hw = smoothstep(.0, .35, -dot(normalize(vec3(h.x / (A*A), 0., h.z / (B*B))), R)); hit = blur(uK, arcOf(atan(h.x / A, h.z / B)), h.y / H, .25 + t * .10) * smoothstep(H + .3, H - .3, h.y); } }
  vec3 Rw = normalize(mat3(modelMatrix_) * R); vec3 env = skyAt(vec3(Rw.x, abs(Rw.y) + .03, Rw.z), 5.) * (Rw.y < 0. ? .35 : 1.) * smoothstep(0., .5, l0.r + .08);
  vec3 F0 = mix(vec3(.035), metal * .62 * (1. - sm * .4), soff); vec3 F = F0 + (1. - F0) * Fr * mix(.55, .7, soff); F *= 1. - snow;
  col += F * mix(env, hit * uGain * .72, hw);
  // 처마 밑에 박은 작은 등
  if (soff > .3 && uBel > .5) { vec2 lp = vec2((e - .915) * (A + 1.75), (fract(ph) - .5) / 40. * 6.2831853 * rad); float q = length(lp), on = step(.5, fract(ph * .5)); vec3 lampc = vec3(1., .80, .56); float aa = fwidth(q); col += lampc * uLit * uLamp * on * (smoothstep(.075 + aa, .055 - aa * .5, q) * 3.4 + exp(-q * q * 9.) * .26); }
  // 처마 끝에 숨긴 가는 빛줄기
  float le = fwidth(e), line = smoothstep(.012 + le, .0, abs(e - .9905) - .0030) * step(N.y, -.1) * min(1., .012 / max(le, 1e-4)); vec3 lc = mix(vec3(1.,.83,.62), avg(max(uK - 1., 0.), 1.) / max(lum(avg(max(uK - 1., 0.), 1.)), .05) * .8, .35); col += lc * line * uLine * uLit + (al * .55 + .05) * lc * uLine * uLit * .55 * smoothstep(-.03, -.17, vL.y) * step(-.1, N.y) * smoothstep(.97, .985, e);
  gl_FragColor = vec4(col, 1.);
}`;
  // ShaderMaterial의 조각 셰이더에는 modelMatrix가 없어서 따로 넘긴다
  const withModel = (m, src) => { m.fragmentShader = m.fragmentShader.replace('precision highp float;', 'precision highp float; uniform mat4 modelMatrix_;'); return m; };
  const place = (o, k) => { const s = k % 2 ? -1 : 1; o.position.set(OFF * s, Y0 + k * P, 0); o.rotation.y = -ROT * s; o.updateMatrixWorld(); };
  const holder = new THREE.Group(); scene.add(holder); const drums = [], slabs = [];
  for (let k = 0; k <= N; k++) {
    const p = k % 2, roof = k === N;
    const m = withModel(mat(slabFS, { uStone: G.stone, uL0: roof ? G.skyr : p ? G.sky1 : G.sky0, uL1: roof ? { value: black } : G.own0, uL2: k === 0 ? { value: black } : roof ? G.belr : G.bel0, uK: { value: k }, uLit: { value: 1 }, uOwn: { value: roof ? 0 : 1 }, uBel: { value: k ? 1 : 0 }, uMir: { value: roof && !p ? 1 : 0 }, uMir2: { value: roof ? (p ? 0 : 1) : p }, uRel: { value: new THREE.Matrix4() }, modelMatrix_: { value: new THREE.Matrix4() } }));
    const q = new THREE.Mesh(slabG, m); place(q, k); m.uniforms.modelMatrix_.value = q.matrixWorld; holder.add(q); slabs.push(q);
    if (k) m.uniforms.uRel.value.copy(slabs[k - 1].matrixWorld).invert().multiply(q.matrixWorld);
    if (roof) break;
    const st = storeys[k], u = { uF0: { value: black }, uF1: { value: black }, uF2: { value: black }, uFit3: { value: V3([1, 1, 1]) }, uN: { value: st.works.length }, uW: { value: st.works.length === 1 ? 7.5 : 7.0 }, uRow: { value: k }, uProc: { value: 0 }, uProcS: { value: 0 }, uT0: { value: V3(st.works[0].tint) }, uT1: { value: V3((st.works[1] || st.works[0]).tint) }, uT2: { value: V3((st.works[2] || st.works[0]).tint) }, uSketch: { value: black }, uProcF: { value: black }, uHover: { value: 0 }, uPower: { value: 1 }, uPage: { value: black }, uView: waterView, uIn: { value: new THREE.Vector4(0, 1.6, 0, 0) }, modelMatrix_: { value: new THREE.Matrix4() } };
    const g = new THREE.Mesh(drumG, withModel(mat(drumFS, u))); place(g, k); u.modelMatrix_.value = g.matrixWorld; g.userData.k = k; g.renderOrder = -1; holder.add(g); drums.push(g);
  }
  // 물 위에 띄워 보이게 하는 어두운 받침
  const core = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 3, 96, 1, true), mat(`uniform float uLamp; varying vec3 vL,vW,vN,vC;varying vec2 vM;void main(){ if(uClip>.5&&vW.y<0.) discard; float g = smoothstep(-.1,.75,vW.y); gl_FragColor=vec4(uAmb*.03 + avg(0.,1.)*g*g*.05*uGain + mix(vec3(1.,.72,.42), avg(0.,1.) * 1.6, .5) * uLamp * (pow(g, 3.) * .42 + .02),1.); }`)); core.scale.set(A - 1.5, 1, B - 1.5); core.position.set(OFF, -.62, 0); core.rotation.y = -ROT; scene.add(core);

  /* 물에 놓인 디딤돌과 우산 쓴 사람 */
  const walk = new THREE.Group(); scene.add(walk);
  const litFS = /* glsl */`uniform vec3 uCol; uniform float uKind; uniform sampler2D uStone; varying vec3 vL,vW,vN,vC; varying vec2 vM;
void main(){ if (uClip > .5 && vW.y < 0.) discard; vec3 N = normalize(vN); if (dot(N, vL - vC) > 0. && uKind > 1.5) N = -N; vec3 d = normalize(vW - cameraPosition); vec3 to = vec3(${OFF.toFixed(2)}, Y0 + 3., 0.) - vW; float D = length(to.xz) - 6.5; vec3 bl = vec3(0.); for (int i = 0; i < 2; i++) { vec3 L = vec3(${OFF.toFixed(2)}, Y0 + PITCH * float(i) + 2.4, 5.5) - vW; float l = length(L); if (float(i) < uRows) bl += avg(float(i), 1.) * max(0., dot(N, L / l) * .8 + .2) * 26. / (l * l + 14.); }
  float up = N.y * .5 + .5; vec3 irr = uAmb * mix(.25, 1., up) + uGlowC * (max(0., dot(N, normalize(vec3(.4,.15,-.9)))) * .8) + bl * uGain * .62; vec3 al = uCol; float snow = 0.;
  if (uKind < .5) { vec3 st = texture2D(uStone, vW.xz * .21 + vW.y).rgb; al = st * vec3(.62,.59,.56); float n = vnoise(vW.xz * 2.1) * .55 + vnoise(vW.xz * 7.) * .3 + vnoise(vW.xz * 23.) * .15; float ds = length(vW - cameraPosition); snow = smoothstep(.36 - ds * .004, .52 + ds * .006, n + .14) * step(.5, N.y); float wet = 1. - snow; al = mix(al * .62, vec3(.90,.93,.99), snow); if (N.y < .5) al *= mix(.45, 1., smoothstep(0., .16, vW.y)); vec3 col = al * irr; vec3 R = reflect(d, normalize(N + vec3(n - .5, 0., st.r - .8) * .05)); float t = drum(vW - vec3(${OFF.toFixed(2)}, 0., 0.), R, A, B); vec3 rf = skyAt(vec3(R.x, abs(R.y) + .02, R.z), 4.); if (t > 0. && N.y > .5) { vec3 h = vW + R * t; float fl = (h.y - Y0) / PITCH; rf = strip(clamp(floor(fl), 0., uRows - 1.), arcOf(atan((h.x - ${OFF.toFixed(2)}) / A, h.z / B)), fract(fl) * PITCH / H) * step(0., fl) * uGain * .7; } col = mix(col, rf, wet * (.03 + .97 * pow(1. - max(0., -dot(d, N)), 5.)) * .8); gl_FragColor = vec4(col, 1.); return; }
  vec3 col = al * irr; if (uKind > 1.5) { float t = max(0., -N.y) ; col += al * bl * uGain * .5 + al * uGlowC * .25; col += vec3(.9,.92,1.) * irr * smoothstep(.75, 1., N.y) * .22; }
  gl_FragColor = vec4(col, 1.); }`;
  const lit = (col, kind, o) => mat(litFS, { uCol: { value: V3(col) }, uKind: { value: kind }, uStone: G.stone }, o); const plain = g => { g.setAttribute('lm', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; };
  { const m = lit([.6, .6, .6], 0), g = plain(new THREE.BoxGeometry(2.5, .34, 1.12)); for (let i = 0; i < 15; i++) { const q = new THREE.Mesh(g, m); q.position.set(OFF + .05 + Math.sin(i * 2.3) * .05, .05, 9.1 + i * 1.42); q.rotation.y = Math.sin(i * 1.7) * .012; walk.add(q); }
    const man = new THREE.Group(), L = (pts, n = 28) => plain(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n)), coat = lit([.030, .036, .055], 1), skin = lit([.045, .032, .030], 1), red = lit([.62, .035, .03], 2), add = (g, m, x, y, z, rx = 0, rz = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.rotation.set(rx, 0, rz); man.add(q); return q; };
    const body = add(L([[.001, .44], [.20, .44], [.215, .50], [.195, .80], [.165, 1.02], [.185, 1.22], [.205, 1.36], [.17, 1.44], [.075, 1.49], [.062, 1.56], [.001, 1.56]]), coat, 0, 0, 0); body.scale.z = .68;
    add(plain(new THREE.CylinderGeometry(.062, .050, .50, 14)), coat, -.085, .22, 0); add(plain(new THREE.CylinderGeometry(.062, .050, .50, 14)), coat, .085, .22, .05, -.10); add(plain(new THREE.SphereGeometry(.108, 24, 18)), skin, 0, 1.64, 0).scale.set(.9, 1.12, 1); add(plain(new THREE.CapsuleGeometry(.05, .42, 6, 12)), coat, -.215, 1.14, .02, 0, -.10); add(plain(new THREE.CapsuleGeometry(.048, .24, 6, 12)), coat, .20, 1.24, -.05, -.25, .22); add(plain(new THREE.CapsuleGeometry(.040, .20, 6, 12)), coat, .16, 1.25, -.17, -1.0, -.45);
    add(plain(new THREE.CylinderGeometry(.008, .008, 1.0, 8)), coat, .115, 1.62, -.18, 0, .07);
    const N8 = 8, R8 = 96, rr = 14, p = [], n = [], id = []; for (let j = 0; j <= rr; j++) for (let i = 0; i <= R8; i++) { const t = i / R8 * TAU, u = j / rr, seg = Math.abs(((i / R8 * N8) % 1) - .5) * 2, sc = 1 - .055 * (1 - seg) * u * u; const r0 = .62 * Math.sin(u * 1.12) / Math.sin(1.12) * sc, y = .30 * Math.cos(u * 1.50) - .015 * (1 - seg) * u; p.push(Math.cos(t) * r0, y, Math.sin(t) * r0); } for (let j = 0; j < rr; j++) for (let i = 0; i < R8; i++) { const a = j * (R8 + 1) + i, b = a + R8 + 1; id.push(a, a + 1, b, b, a + 1, b + 1); } const ug = new THREE.BufferGeometry(); ug.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); ug.setIndex(id); ug.computeVertexNormals(); add(plain(ug), red, .10, 1.86, -.17, .06, .07); void n;
    man.position.set(OFF - .1, .22, 9.1 + 1.42 * 7); man.rotation.y = .12; man.scale.setScalar(1.06); walk.add(man); }

  /* 호수 */
  const mirror = new THREE.PerspectiveCamera(), mirRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.UnsignedInt101111Type, format: THREE.RGBFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, samples: 0 }); mirRT.texture.minFilter = THREE.LinearMipmapLinearFilter;
  const waterM = mat(/* glsl */`
uniform sampler2D uMirror, uWaves; uniform vec2 uRes; varying vec3 vL,vW,vN,vC; varying vec2 vM;
vec2 wave(vec2 p){ float t = uTime; vec2 a = texture2D(uWaves, p * .043 + vec2(t * .0050, t * .0022)).rg, b = texture2D(uWaves, p * .137 + vec2(-t * .0065, t * .0087)).rg, c = texture2D(uWaves, p.yx * .011 + vec2(t * .0011, -t * .0017)).rg; return (a - .5) * .95 + (b - .5) * .55 + (c - .5) * .8; }
void main(){
  vec3 V = cameraPosition - vW; float dist = length(V); V /= dist; vec2 uv = gl_FragCoord.xy / uRes;
  float calmP = smoothstep(.30, .72, texture2D(uWaves, vW.xz * .0042 + uTime * .0006).b); float amp = mix(.030, .105, calmP); amp *= mix(1., .55, smoothstep(30., 160., dist));
  vec2 n0 = wave(vW.xz) * amp; float cosv = clamp(V.y + dot(n0, V.xz) , .002, 1.); float F = .022 + .978 * pow(1. - cosv, 5.); 
  vec3 acc = vec3(0.); float j = .5 + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) * .16; vec2 rt = normalize(vec2(V.x, V.z) + 1e-4);
  for (int i = 0; i < 7; i++) { float k = (float(i) + j) / 7. - .5; vec2 n = wave(vW.xz + rt * k * (1.0 + dist * .045)) * amp; float along = dot(n, rt), side = dot(n, vec2(rt.y, -rt.x)); vec2 o = vec2(side * .55, -along * 1.35 + k * amp * .42) ; o *= mix(1., .45, smoothstep(10., 120., dist)); vec2 q = clamp(uv + o, .001, .999); acc += min(textureLod(uMirror, q, mix(1.6, 3., clamp(length(o) * 14., 0., 1.))).rgb, vec3(.86)); }
  acc = un(acc / 7.); vec3 deep = uAmb * vec3(.020,.045,.060) + avg(0., 1.) * .004; deep = flood(deep, .6);
  vec3 col = mix(deep, acc, clamp(F * 1.02 + .05, 0., 1.)); 
  float fog = 1. - exp(-pow(dist / 230., 1.5)); vec3 hz = skyAt(normalize(vec3(-V.x, .0, -V.z)), 3.); col = mix(col, hz, clamp(fog * 1.04, 0., 1.));
  gl_FragColor = vec4(col, 1.);
}`, { uMirror: { value: mirRT.texture }, uWaves: G.water, uRes: { value: new THREE.Vector2(1, 1) } });
  const lake = new THREE.Mesh(new THREE.CircleGeometry(7000, 64), waterM); lake.rotation.x = -Math.PI / 2; lake.renderOrder = 5; scene.add(lake);

  /* 층마다 번지는 빛 */
  // 층마다 한 장씩 겹치지 않고, 건물 뒤에 세운 한 장에서 가까운 층의 빛만 더한다
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat(`varying vec3 vL,vW,vN,vC;varying vec2 vM; void main(){ if(uClip>.5&&vW.y<0.) discard; float x = vL.x * 2., f = (vW.y - Y0 - H * .5) / PITCH, r0 = floor(f + .5); vec3 c = vec3(0.); for (float j = -1.; j < 1.5; j++) { float row = r0 + j; if (row < 0. || row > uRows - .5) continue; float dy = (f - row) * PITCH / 8.5, q = x * x + dy * dy; c += mix(avg(row, 1.), avg(row, x < 0. ? 0. : 2.), smoothstep(.1, .6, abs(x))) * exp(-q * 3.6) * smoothstep(1., .36, q); } gl_FragColor = vec4(c * .16 * uGain * smoothstep(0., 4., vW.y), 1.); }`, {}, { p: { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false } })); halo.scale.set(44, N * P + 13, 1); halo.position.set(0, Y0 + (N - 1) * P / 2 + H / 2, 0); halo.renderOrder = 6; scene.add(halo);

  /* 첫눈 */
  const SN = small ? 1500 : 3200, sp = new Float32Array(SN * 3), sd = new Float32Array(SN * 2); for (let i = 0; i < SN; i++) { sp.set([Math.random(), Math.random(), Math.random()], i * 3); sd.set([Math.random(), Math.random()], i * 2); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('sd', new THREE.BufferAttribute(sd, 2));
  const snowM = new THREE.ShaderMaterial({ uniforms: { ...U, uPx: { value: 1 }, uFall: { value: 0 }, uAmt: { value: 1 } }, transparent: true, depthWrite: false, vertexShader: common + /* glsl */`
attribute vec2 sd; uniform float uPx, uFall, uSnow, uAmt; varying vec4 vC; varying float vS;
void main(){ vec3 box = vec3(46., 30., 46.); vec3 v = position * box; float sp = .75 + sd.x * .8; v.y -= uFall * sp; v.x += uFall * .28 + sin(uFall * (.5 + sd.y) + sd.x * 40.) * .35; v.z += cos(uFall * (.4 + sd.x) + sd.y * 40.) * .35; vec3 c = cameraPosition - viewMatrix_z * 17.; vec3 w = mod(v - c + box * .5, box) - box * .5 + c;
  vec4 m = viewMatrix * vec4(w, 1.); float dist = -m.z; gl_Position = projectionMatrix * m; float size = mix(.010, .034, sd.y * sd.y * sd.y); float focus = abs(1. / 17. - 1. / max(dist, .5)) * 1.1; float px = uPx * size / dist * projectionMatrix[1][1], bl = uPx * focus * .035 * projectionMatrix[1][1]; float tot = max(px + bl, 1.6); gl_PointSize = min(tot, uPx * .05); vS = px / tot;
  float row = clamp(floor((w.y - Y0) / PITCH), 0., uRows - 1.), rr = length(w.xz) - 7.; vec3 lit = (avg(row, 0.) + avg(row, 1.) * 1.4 + avg(row, 2.)) * exp(-max(rr, 0.) * .16) * step(0., w.z + 5.) * (1. - smoothstep(0., 4., w.y - Y0 - uRows * PITCH));
  float a = clamp(px * px / (tot * tot) * 2.6, .03, 1.) * mix(.35, 1., sd.x) * smoothstep(1.2, 4., dist) * smoothstep(44., 28., dist) * smoothstep(0., .3, w.y); vec3 sc = uAmb * .5 + uGlowC * .10 + vec3(.96,.95,1.) * uSnow + lit * .62 * uGain; vC = vec4(sc, a * uAmt); if (w.y < .02) gl_Position = vec4(2.,2.,2.,1.); }`.replace('viewMatrix_z', 'vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2])'), fragmentShader: `${pack} varying vec4 vC; varying float vS; void main(){ vec2 p = gl_PointCoord - .5; float r = length(p) * 2.; float a = mix(smoothstep(1., .72, r) * (.8 + .2 * r), exp(-r * r * 3.), smoothstep(.2, .7, vS)); gl_FragColor = vec4(pk(vC.rgb), vC.a * a * step(r, 1.)); }` });
  const snow = new THREE.Points(sg, snowM); snow.frustumCulled = false; snow.renderOrder = 8; scene.add(snow);

  /* 영상의 빛을 작은 띠로 모은다 */
  const fsq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null); fsq.frustumCulled = false; const fsS = new THREE.Scene(); fsS.add(fsq); const fsC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const fvs = `varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
  const pass = (m, rt, vp) => { fsq.material = m; r.setRenderTarget(rt); if (rt) { rt.viewport.set(...(vp || [0, 0, rt.width, rt.height])); r.setRenderTarget(rt); } r.render(fsS, fsC); if (rt) rt.viewport.set(0, 0, rt.width, rt.height); };
  const stripMs = drums.map((d, k) => new THREE.ShaderMaterial({ vertexShader: fvs, depthTest: false, depthWrite: false, uniforms: { ...U, ...Object.fromEntries(['uF0', 'uF1', 'uF2', 'uN', 'uW', 'uFit3', 'uProc', 'uProcS', 'uProcF', 'uHover', 'uPower', 'uT0', 'uT1', 'uT2'].map(n => [n, d.material.uniforms[n]])), uRow: { value: k } }, fragmentShader: common.replace(/uniform sampler2D uSkyA[^;]*;/, 'uniform sampler2D uSkyA, uSkyB, uRidge, uStrip, uAvg;') + films + /* glsl */`
uniform sampler2D uProcF; uniform float uFilmG, uHover, uPower; uniform vec3 uT0, uT1, uT2; varying vec2 vU;
vec3 px(float i, vec2 uv){ vec3 c = film(i, uv); if (uProcS > .001) { float p = uProc; vec3 full = dec(texture2D(uProcF, uv).rgb), pap = vec3(1.0,.955,.89) * .82; c = mix(c, pap, smoothstep(uv.x, uv.x + .1, p)); c = mix(c, mix(pap * (.35 + .65 * lum(full)), full, .2), smoothstep(uv.x, uv.x + .1, p - 2.)); c = mix(c, full, smoothstep(uv.x, uv.x + .1, p - 3.)); } return mix(film(i, uv), c, uProcS); }
void main(){ float s = (vU.x - .5) * ARC, y = clamp((vU.y * 16. - .6) / 14.8, 0., 1.); float best = 99., ci = 0.; for (float i = 0.; i < 2.5; i++) { if (i > uN - .5) break; float e = abs(s - centre(i)); if (e < best) { best = e; ci = i; } }
  float u = (s - centre(ci)) / uW + .5; vec3 c = vec3(0.);
  if (best < uW * .5) { for (int a = 0; a < 3; a++) for (int b = 0; b < 3; b++) c += px(ci, clamp(vec2(u + (float(a) - 1.) * .012, y + (float(b) - 1.) * .035), .01, .99)); c /= 9.; }
  else { float over = best - uW * .5, side = sign(s - centre(ci)); for (int a = 0; a < 4; a++) for (int b = 0; b < 4; b++) c += px(ci, vec2(.5 + side * (.47 - float(a) * .075), mix((float(b) + .5) / 4., y, .45))); c /= 16.; float l = lum(c); vec3 tn = ci < .5 ? uT0 : ci < 1.5 ? uT1 : uT2; tn = mix(tn, vec3(1.,.93,.85), clamp(uProc - 1., 0., 1.) * uProcS * .6); c = mix(vec3(l), c, 1.2) * .55 + tn * (.20 + .45 * sqrt(l)) ; c *= .16 + .84 * exp(-over / 5.4); }
  gl_FragColor = vec4(max(c, 0.) * uFilmG * uPower * (1. + uHover * .1), 1.); }` }));
  const avgM = new THREE.ShaderMaterial({ vertexShader: fvs, depthTest: false, depthWrite: false, uniforms: { t: { value: stripRT.texture }, n: { value: N } }, fragmentShader: `uniform sampler2D t; uniform float n; varying vec2 vU; void main(){ float c = floor(vU.x * 3.), w = floor(vU.y * n); vec3 s = vec3(0.); for (int i = 0; i < 8; i++) for (int j = 0; j < 4; j++) s += texture2D(t, vec2((c + (float(i) + .5) / 8.) / 3., (w + (1.5 + float(j) * 4.3) / 16.) / n)).rgb; gl_FragColor = vec4(s / 32., 1.); }` });

  /* 마무리: 빛 번짐, 색, 입자 */
  const AA = r.getPixelRatio && devicePixelRatio >= 1.5 ? 2 : 4; // 촘촘한 화면은 2배면 충분하다
  const mainRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.UnsignedInt101111Type, format: THREE.RGBFormat, samples: AA, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }); const LV = 5, dn = Array.from({ length: LV }, () => hf(4, 4)), up = Array.from({ length: LV - 1 }, () => hf(4, 4));
  const fm = (fs, u) => new THREE.ShaderMaterial({ vertexShader: fvs, fragmentShader: `precision highp float; varying vec2 vU; ${pack} ${fs}`, uniforms: u, depthTest: false, depthWrite: false });
  const downM = fm(`uniform sampler2D t; uniform vec2 px; uniform float first; vec3 s(vec2 o){ vec3 c = texture2D(t, vU + o * px).rgb; if (first > .5) { c = un(c); float l = max(c.r, max(c.g, c.b)); c *= smoothstep(.35, 1.1, l) * .8 + .02; c = min(c, vec3(4.)); } return c; } void main(){ gl_FragColor = vec4((s(vec2(0.)) * 4. + s(vec2(-1.)) + s(vec2(1.)) + s(vec2(1.,-1.)) + s(vec2(-1.,1.)) + s(vec2(2.,0.)) + s(vec2(-2.,0.)) + s(vec2(0.,2.)) + s(vec2(0.,-2.))) / 12., 1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } });
  const upM = fm(`uniform sampler2D t, b; uniform vec2 px; uniform float k; void main(){ vec3 c = vec3(0.); for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) c += texture2D(t, vU + vec2(x, y) * px).rgb * (x == 0 ? 2. : 1.) * (y == 0 ? 2. : 1.); gl_FragColor = vec4(c / 16. * k + texture2D(b, vU).rgb, 1.); }`, { t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() }, k: { value: .95 } });
  const outM = fm(`uniform sampler2D t, b; uniform vec2 res; uniform float time, scrim, roof, sh, fall, deep, bloom, expo, side, wing; uniform vec2 win; uniform vec3 tint; 
  float h(vec2 p, float s){ uvec3 v = uvec3(uint(p.x), uint(p.y), uint(s)); v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; return float(v.x >> 8u) / 16777216.; }
  vec3 curve(vec3 c){ float p = max(c.r, max(c.g, c.b)), s = .78; if (p < s) return c; float d = 1. - s, n = 1. - d * d / (p + d - s); c *= n / p; float g = 1. - 1. / (.12 * (p - n) + 1.); return mix(c, vec3(n), g); }
  void main(){ vec3 c = un(texture2D(t, vU).rgb) + texture2D(b, vU).rgb * bloom; c *= expo; float vx = clamp((vU.x - win.x) / win.y, 0., 1.); vec2 q = vec2(vx, vU.y) - .5; c *= 1. - dot(q, q) * .42; float sc = smoothstep(sh, sh - fall, vU.y) * scrim + smoothstep(.81, .92, vU.y) * scrim * roof + smoothstep(.56, .10, vx) * side + smoothstep(.64, .15, wing < 0. ? 1. - vx : vx) * abs(wing); c = mix(c, c * deep + tint * .010, clamp(sc, 0., .98)); c = max(c, 0.); float lm = dot(c, vec3(.2126,.7152,.0722)); c *= mix(1., pow(max(lm, 1e-4) / .22, .22), .85 * smoothstep(.9, .1, lm)); c = curve(c); c = mix(c * 12.92, 1.055 * pow(max(c, vec3(1e-5)), vec3(1. / 2.4)) - .055, step(.0031308, c));
  float fr = floor(time * 24.), g = h(gl_FragCoord.xy, fr) + h(gl_FragCoord.xy, fr + 977.) - 1.; float l = dot(c, vec3(.3,.6,.1)); c += g * mix(.008, .016, 4. * l * (1. - l)); gl_FragColor = vec4(c, 1.); }`, { t: { value: mainRT.texture }, b: { value: null }, res: { value: new THREE.Vector2() }, time: { value: 0 }, scrim: { value: 0 }, roof: { value: .93 }, sh: { value: .34 }, fall: { value: .28 }, deep: { value: .13 }, side: { value: 0 }, wing: { value: 0 }, win: { value: new THREE.Vector2(0, 1) }, bloom: { value: .16 }, expo: { value: 1 }, tint: { value: V3([0, 0, 0]) } });

  /* 화면 크기 */
  let W = 0, HH = 0, tall = false, dpr = 1, dpr0 = 1, quality = 1;
  function resize() { const w = innerWidth, h = canvas.clientHeight || innerHeight; if (w === W && h === HH) return; W = w; HH = h; tall = w / h < .8; setSize(); poses = makePoses(); }
  function setSize() { dpr0 = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.4); dpr = dpr0 * quality; r.setPixelRatio(dpr); r.setSize(W, HH, false); const w = Math.round(W * dpr), h = Math.round(HH * dpr); mainRT.setSize(w, h); mirRT.setSize(Math.round(w * .48), Math.round(h * .48)); dn.forEach((t, i) => t.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); up.forEach((t, i) => t.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); waterM.uniforms.uRes.value.set(w, h); waterView.value.set(w, h); U.uZen.value.w = h; outM.uniforms.res.value.set(w, h); outM.uniforms.b.value = up[0].texture; snowM.uniforms.uPx.value = h; }

  /* 카메라 자리. 건물 축을 도는 각도와 거리로 적어 둔다 */
  let poses = [], lens = 0; // lens: 첫 그림을 긴 휴대폰 화면의 거리로 찍을 때만 쓴다
  const topY = Y0 + N * P;
  function winPose(w, name = viewName(w, w.k, w.i, w.n, N)) {
    const c = (w.i - (w.n - 1) / 2) * (ARC / 3), t = angleAt(c), s = w.k % 2 ? -1 : 1, ry = -ROT * s; const lx = A * Math.sin(t), lz = B * Math.cos(t); let nx = Math.sin(t) * B, nz = Math.cos(t) * A; const l = Math.hypot(nx, nz); nx /= l; nz /= l;
    const rot = (x, z) => [x * Math.cos(ry) + z * Math.sin(ry), -x * Math.sin(ry) + z * Math.cos(ry)]; const [px, pz] = rot(lx, lz), [dx, dz] = rot(nx, nz), cx = px + OFF * s; const v = viewOf(name, tall), as = W / HH, ww = w.n === 1 ? 7.5 : 7.0;
    const half = Math.tan(v.fov * Math.PI / 360), hv = tall ? ww / v.zoom / as : H / v.zoom, dist = Math.max(hv, tall ? 0 : ww / .82 / as) / 2 / half; const face = Math.atan2(dx, dz), turn = face + v.turn, wy = Y0 + w.k * P + H / 2, y = v.eye ?? wy + v.rise;
    const x = cx + Math.sin(turn) * dist, z = pz + Math.cos(turn) * dist; // 고개를 들지 않고 렌즈만 밀어 세로선을 곧게 둔다
    return { phi: Math.atan2(x, z), r: Math.hypot(x, z), y, yaw: turn, pitch: 0, fov: v.fov, sx: v.x, sy: v.y - (wy - y) / dist / half, n: [dx, dz], c: [cx, pz], dist, face, low: v.low, wing: v.wing, w };
  }
  function makePoses() {
    const as = lens || W / HH, list = [], hgt = topY; // 첫 장면: 물가에서 올려다본다
    const over = Math.max(0, hgt - 17); const fov = tall ? 34 : N > 3 ? 36 : 31;
    const high = N > 3, need = tall ? many ? Math.max(41.6 / as, (hgt + 2) / .62) : Math.max(20.5 / as, (hgt + 2) / (N > 5 ? .46 : high ? .48 : .45)) : (hgt + 1.6) / (high ? .755 : .615), d = need / 2 / Math.tan(fov * Math.PI / 360);
    list.push({ phi: tall ? -.06 : -.16, r: d + 6, y: tall ? 1.7 : 1.35, yaw: tall ? -.06 : -.16, pitch: 0, fov, sx: tall ? HERO.phone.x : HERO.desk.x, sy: 0, hero: 1 });
    // sy: 렌즈를 위로 밀어 세로선을 곧게 둔 채 올려다본다
    if (!tall) list[0].sy = -(1 - 2 * (high ? .175 : .285)); else list[0].sy = -(1 - 2 * (high ? .145 : .19));
    works.forEach(w => list.push(winPose(w)));
    const last = winPose(works[works.length - 1], 'square'), ty = Y0 + (N - 1) * P + H / 2;
    { const o = last.phi - (tall ? .06 : .16) , d2 = tall ? last.dist * 1.26 + 7 : last.dist * 1.74 + 6.4; list.push({ phi: o, r: d2, y: ty + (tall ? .6 : 1.2), yaw: last.yaw - (tall ? .06 : .16), pitch: 0, fov: last.fov, sx: tall ? 0 : .585, sy: tall ? .62 : .06, proc: 1 }); }
    list.push({ phi: tall ? -.35 : -.62, r: (tall ? 122 + hgt : 64 + hgt * .5) + (tall ? Math.min(over, 10) * 6.2 + Math.max(0, over - 10) * 3.6 : over * 2.1), y: tall ? 20 + over * .4 : 15 + hgt * .25 + over * .1, yaw: tall ? -.35 : -.62, pitch: tall ? -.11 : -.12, fov: tall ? 34 : 30, sx: tall ? 0 : .30, sy: tall ? .60 - Math.min(over, 10) * .009 - Math.max(0, over - 10) * .0046 : .30 - over * .0175, end: 1 });
    return list;
  }
  const cur = {}, KEYS = ['phi', 'r', 'y', 'yaw', 'pitch', 'fov', 'sx', 'sy'];
  function poseAt(v) { v = clamp(v, 0, poses.length - 1); const i = Math.min(poses.length - 2, Math.floor(v)), a = poses[i], b = poses[i + 1]; let t = v - i; t = t * t * t * (t * (6 * t - 15) + 10); for (const k of KEYS) cur[k] = mix(a[k], b[k], t); const hop = Math.sin(Math.PI * t); if (a.w && b.w) { const far = a.w.k !== b.w.k; cur.r += hop * (far ? 5.2 : 2.4); cur.phi += hop * (far ? .16 : 0) * (a.w.k % 2 ? -1 : 1); cur.yaw += hop * (far ? .10 : 0) * (a.w.k % 2 ? -1 : 1); } return cur; }

  /* 가게별 영상 */
  const slotU = ['uF0', 'uF1', 'uF2'];
  for (const w of works) { w.u = drums[w.k].material.uniforms; w.on = false; }
  const frameAspect = w => (w.n === 1 ? 7.5 : 7.0) / H;
  const setTex = (w, t, a) => { w.u[slotU[w.i]].value = t; w.u.uFit3.value.setComponent(w.i, frameAspect(w) / a); w.dirty = 3; };
  const posters = Promise.all(works.map(async w => { const t = await tex(w.poster, { an: aniso, clamp: true, w: posterW(works.length, small) }); w.pt = t; w.pa = t.userData.a; if (!w.live) setTex(w, t, w.pa); }));
  function wake(w) { if (w.on || calmed) return; w.on = true; if (!w.v) { const v = w.v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = M + (small ? w.clipS : w.clip); w.vt = new THREE.VideoTexture(v); w.vt.colorSpace = THREE.NoColorSpace; w.vt.generateMipmaps = true; w.vt.minFilter = THREE.LinearMipmapLinearFilter; w.vt.anisotropy = 4; v.addEventListener('playing', () => { if (w.on && !w.live) { w.live = true; setTex(w, w.vt, v.videoWidth / v.videoHeight); } }); } w.v.play().catch(() => {}); }
  function sleep(w, drop) { if (w.on) { w.on = false; w.v.pause(); } if (drop && w.v) { w.live = false; if (w.pt) setTex(w, w.pt, w.pa); w.vt.dispose(); w.v.removeAttribute('src'); w.v.load(); w.v = null; } }
  function tend(v) { const y = cur.y ?? 0; const rank = works.map((w, i) => ({ w, d: Math.abs(i + 1 - v) + (cur.r > 30 ? w.k * .001 : 0) })).sort((a, b) => a.d - b.d); const max = small ? 2 : 3; rank.forEach(({ w, d }, i) => { if (i < max && (d < 1.6 || N <= 3 || v < .6)) wake(w); else sleep(w, d > 4); }); void y; }

  /* 분위기 */
  let mood = first, calmed = calm, footH = .66, raise = 0;
  const now = { amb: V3(L.amb), glow: V3(L.glow), sun: V3(L.sun), ridge: V3(L.ridge), fog: V3(L.fog), gain: L.gain, film: L.film, snow: L.snow };
  async function setMood(m, instant) { if (m === mood && !instant) return; mood = m; const t = await skyFor(MOODS[m].sky); if (mood !== m) return; if (U.uSkyMix.value > .5) U.uSkyA.value = U.uSkyB.value; await upload(); U.uSkyB.value = t; U.uSkyMix.value = instant || calmed ? 1 : 0; skyGo = true; if (instant) snapMood(1); poke(); }
  let skyGo = false; const tv = new THREE.Vector3();
  function snapMood(k) { const m = MOODS[mood]; for (const [a, b] of [['amb', U.uAmb], ['glow', U.uGlowC], ['sun', U.uSunC], ['ridge', U.uRidgeC], ['fog', U.uFog]]) b.value.lerp(tv.set(...m[a]), k); U.uGain.value = mix(U.uGain.value, m.gain, k); U.uFilmG.value = mix(U.uFilmG.value, m.film, k); U.uSnow.value = mix(U.uSnow.value, m.snow, k); U.uLine.value = mix(U.uLine.value, m.line, k); U.uLamp.value = mix(U.uLamp.value, m.lamp, k); U.uZen.value.z = mix(U.uZen.value.z, m.zen, k); }

  /* 그리기 */
  let view = 0, viewT = 0, px = 0, py = 0, mx = 0, my = 0, dive = { w: null, t: 0 }, running = false, raf = 0, last = 0, fall = 0, hover = -1, still = 0, slow = 0, frames = 0;
  const S = new THREE.Matrix4().makeScale(1, -1, 1), tint = V3([1, 1, 1]);
  const scr = () => { const p = poses, i = clamp(Math.round(view), 0, p.length - 1), d = Math.abs(view - i); return { w: p[i]?.w, near: 1 - ss(.10, .42, d), p: p[i] }; };
  function setCamera(dt) {
    poseAt(view); let { phi, r: rr, y, yaw, pitch, fov, sx, sy } = cur; sy += raise * 2;
    const amt = calmed ? 0 : 1; phi += mx * .030 * amt; yaw += mx * .022 * amt; y += -my * .30 * amt; let x = Math.sin(phi) * rr, z = Math.cos(phi) * rr;
    if (dive.w) { const p = poses[1 + works.indexOf(dive.w)], t = dive.t, q = t * t * (3 - 2 * t); const d2 = Math.max(H / 1.0, 7.5 / (W / HH)) ; const need = Math.min(H * .87, (dive.w.n === 1 ? 6.15 : 5.7) / (W / HH)) / 2 / Math.tan(30 * Math.PI / 360); void d2; const tx = p.c[0] + p.n[0] * need, tz = p.c[1] + p.n[1] * need; x = mix(x, tx, q); z = mix(z, tz, q); y = mix(y, Y0 + p.w.k * P + H / 2, q); yaw = mix(yaw, p.face, q); pitch = mix(pitch, 0, q); sx = mix(sx, 0, q); sy = mix(sy, 0, q); }
    if (dive.w) fov = mix(fov, 30, dive.t); cam.fov = fov; cam.aspect = W / HH; cam.position.set(x, y, z); cam.rotation.set(pitch, yaw, 0, 'YXZ'); cam.updateProjectionMatrix(); cam.projectionMatrix.elements[8] = -sx; cam.projectionMatrix.elements[9] = -sy; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld();
    halo.rotation.y = yaw; halo.updateMatrixWorld();
  }
  function render(t) {
    if (shrink) { shrink = false; setSize(); } /* 크기를 바꾸면 화면이 비므로 바로 이어 그린다 */ const dt = Math.min(.05, Math.max(0, (t - last) / 1000 || .016)); last = t; 
    if (!calmed) { fall += dt * .8; U.uTime.value += dt; }
    view = calmed ? viewT : damp(view, viewT, 7, dt); mx = damp(mx, px, 2.4, dt); my = damp(my, py, 2.4, dt);
    if (U.uSkyMix.value < 1 && skyGo) U.uSkyMix.value = Math.min(1, U.uSkyMix.value + dt / 1.8); snapMood(1 - Math.exp(-dt * 2.2));
    if (dive.w && dive.go) { dive.t = clamp(dive.t + dive.go * dt / 1.35); if (dive.t === 0 && dive.go < 0) { dive.w = null; } }
    setCamera(dt); tend(viewT); if (sketch && viewT > works.length - .6) sketchUp();
    if (dive.w) dive.w.u.uIn.value.set(dive.w.pg ? ss(.10, .66, dive.t) : 0, dive.pa || 1.6, ss(.52, 1, dive.t), dive.w.i); else if (dive.old) { dive.old.u.uIn.value.x = 0; dive.old = null; }
    const s = scr(), n = Math.max(s.w ? s.near : 0, dive.w ? dive.t : 0), tw = dive.w || s.w; if (tw) tint.lerp(tv.set(...tw.tint), 1 - Math.exp(-dt * 5)); U.uTint.value.copy(tint); U.uFlood.value = damp(U.uFlood.value, n * .92, 6, dt); U.uDive.value = dive.w ? ss(.25, 1, dive.t) : 0;
    const scale = tall ? 1 : 1; outM.uniforms.bloom.value = mix(.15, .085, n); outM.uniforms.fall.value = tall ? s.p.proc ? .08 : .13 : .20; outM.uniforms.deep.value = tall ? .034 : .085; outM.uniforms.sh.value = tall ? damp(outM.uniforms.sh.value, s.p.proc ? .69 : s.p.end ? footH : .50, 5, dt) : .37; outM.uniforms.scrim.value = damp(outM.uniforms.scrim.value, dive.w ? 0 : s.w ? s.near * s.p.low * scale : tall && s.p.proc ? s.near * .95 : tall && s.p.end ? s.near * (.62 + ss(.70, .82, footH) * .24) : 0, 6, dt); outM.uniforms.tint.value.copy(tint); outM.uniforms.roof.value = damp(outM.uniforms.roof.value, s.p.end && mood !== 'day' ? .25 : .93, 6, dt); outM.uniforms.wing.value = damp(outM.uniforms.wing.value, dive.w || !s.w ? 0 : s.near * s.p.wing, 6, dt);
    const pr = poses.findIndex(p => p.proc), pn = 1 - ss(.35, .9, Math.abs(view - pr)); const he = 1 - ss(.2, .7, view); outM.uniforms.side.value = tall ? 0 : Math.max(pn * .40, he * .36 * U.uZen.value.z); U.uZen.value.x = tall ? mix(.74, .41, he) : .50; U.uZen.value.y = tall ? mix(.95, .60, he) : .98;
    drums.forEach((d, k) => { const u = d.material.uniforms, h = hover === k ? 1 : 0; u.uHover.value = damp(u.uHover.value, h, 6, dt); });
    // 빛 띠
    for (const w of works) if (w.live && w.on) w.dirty = Math.max(w.dirty || 0, 1);
    const rows = new Set(works.filter(w => w.dirty).map(w => w.k)); if (proc.dirty) rows.add(N - 1); works.forEach(w => w.dirty = Math.max(0, (w.dirty || 0) - 1)); const old = r.autoClear;
    if (!skip.strip) for (const k of rows) pass(stripMs[k], stripRT, [0, k * 16, 160, 16]); if (rows.size) pass(avgM, avgRT); r.autoClear = old;
    // 물에 비친 모습
    const wet = cam.position.y < 26 || cam.rotation.x < -.05; lake.visible = wet;
    odd = !odd; if (wet && !skip.mir && (odd || calmed)) { // 물결에 부서지는 그림이라 두 번에 한 번만 새로 그려도 된다
      mirror.matrixWorld.multiplyMatrices(S, cam.matrixWorld); mirror.matrixWorldInverse.copy(mirror.matrixWorld).invert(); mirror.projectionMatrix.copy(cam.projectionMatrix); mirror.projectionMatrixInverse.copy(cam.projectionMatrixInverse); mirror.matrixAutoUpdate = mirror.matrixWorldAutoUpdate = false; lake.visible = false; snow.visible = false; U.uClip.value = 1; r.setRenderTarget(mirRT); r.clear(); r.render(scene, mirror); U.uClip.value = 0; lake.visible = true; }
    snow.visible = snowM.uniforms.uAmt.value > .01; snowM.uniforms.uFall.value = fall; r.setRenderTarget(mainRT); r.clear(); r.render(scene, cam);
    // 빛 번짐
    let src = mainRT; if (!skip.bloom) { dn.forEach((d, i) => { downM.uniforms.t.value = src.texture; downM.uniforms.px.value.set(1 / src.width, 1 / src.height); downM.uniforms.first.value = i ? 0 : 1; pass(downM, d); src = d; }); let top = dn[LV - 1]; for (let i = LV - 2; i >= 0; i--) { upM.uniforms.t.value = top.texture; upM.uniforms.b.value = dn[i].texture; upM.uniforms.px.value.set(1 / top.width, 1 / top.height); pass(upM, up[i]); top = up[i]; } }
    outM.uniforms.time.value = calmed ? .5 : t * .001 % 10; outM.uniforms.expo.value = 1; pass(outM, null);
    // 느린 기기에서는 해상도를 낮춘다
    if (running && document.visibilityState === 'visible') { frames++; slow = mix(slow, Math.min(70, t - (render.t || t)), .03); render.t = t; if (frames > 70 && slow > 21 && quality > .7 && quality * dpr0 > .8) { if (mainRT.samples > 2) { mainRT.samples = 2; mainRT.dispose(); } else { quality *= .86; shrink = true; } frames = 0; slow = 16; } }
  }
  const proc = { dirty: 0 }, skip = {}; let odd = false, shrink = false;
  function loop(t) { raf = 0; if (!running) return; render(t); if (calmed && still++ > 40) { return; } raf = requestAnimationFrame(loop); }
  function poke() { still = 0; if (running && !raf) raf = requestAnimationFrame(loop); }
  // 시안 그림은 그 장면이 가까워지면 부른다
  let sk = null; const sketchUp = () => sk ||= Promise.all([tex(sketch.lines, { clamp: true, an: aniso }), tex(sketch.film, { clamp: true, an: aniso })]).then(async ([a, b]) => { await upload(); const u = drums[N - 1].material.uniforms; u.uSketch.value = a; u.uProcF.value = b; poke(); }).catch(() => {});
  resize(); snapMood(1);
  { const warm = new THREE.Scene(); for (const m of [...stripMs, avgM, downM, upM, outM]) { const q = new THREE.Mesh(fsq.geometry, m); q.frustumCulled = false; warm.add(q); } r.setRenderTarget(mainRT); const done = Promise.all([r.compileAsync(scene, cam), r.compileAsync(warm, fsC)]).catch(() => {}); r.setRenderTarget(null); mark('compile');
    await Promise.all([Promise.race([done, new Promise(f => setTimeout(f, 9000))]).then(() => mark('compiled')), Promise.all([...loads, posters]).then(() => mark('loaded'))]); U.uSkyB.value = G.sky.value; await upload(); mark('uploaded'); if (broken) throw new Error('shader'); }
  addEventListener('resize', () => { resize(); poke(); });
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  function pick(x, y) { v2.set(x / W * 2 - 1, 1 - y / HH * 2); ray.setFromCamera(v2, cam); const q = ray.intersectObjects(drums, false).find(h => h.object); if (!q) return null; const p = q.object.worldToLocal(q.point.clone()), t = Math.atan2(p.x / A, p.z / B); if (Math.abs(t) > 1.57) return null; const s = arcOf(t); return works.filter(w => w.k === q.object.userData.k).find(w => Math.abs(s - (w.i - (w.n - 1) / 2) * ARC / 3) < (w.n === 1 ? 3.75 : 3.5)) || null; }
  return {
    works, poses: () => poses, scene, walk, U, mat, THREE,
    go(v, now_) { viewT = v; if (now_) view = v; poke(); },
    start() { running = true; last = performance.now(); poke(); }, stop() { running = false; cancelAnimationFrame(raf); raf = 0; for (const w of works) if (w.on) sleep(w); },
    point(x, y) { px = x; py = y; }, pick, hover(k) { if (hover !== k) { hover = k; poke(); } }, setMood,
    process(p, f = 1) { const u = drums[N - 1].material.uniforms; f = p > 0 ? f : 0; if (u.uProc.value !== p || u.uProcS.value !== f) { u.uProc.value = p; u.uProcS.value = f; proc.dirty = 1; works[works.length - 1].dirty = 2; poke(); } },
    async page(w, src) { const t = await tex(src, { mip: false, clamp: true }).catch(() => null); if (!t) return; dive.pa = t.image.width / t.image.height; await upload(); dive.pt?.dispose(); dive.pt = t; w.u.uPage.value = t; w.pg = true; },
    dive(w, dir = 1, from) { dive.w = dive.old = w; dive.go = dir; if (from !== undefined) dive.t = from; poke(); }, diving: () => dive.t,
    calm(c) { calmed = c; if (c) works.forEach(w => sleep(w)); still = 0; poke(); }, snow(a) { snowM.uniforms.uAmt.value = a; },
    /* 휴대폰: 문의 글이 화면보다 길면 건물이 글에 밀려 위로 지나간다 */ raise(f) { if (raise !== f) { raise = f; poke(); } }, /* 글이 올라온 높이까지만 어둡게 해서 건물은 글 위에서 환하게 남는다 */ foot(f) { footH = clamp(f, .3, .97); }, clock(t) { U.uTime.value = t; fall = 0; },
    // 첫 화면에 쓰는 그림을 찍는다(tools): v 자리에 세우고 움직임을 멈춘 채 여러 번 그려 값이 다 자리 잡게 한 다음 돌려준다
    async photo(v, m, ox, seen, as = 0) { this.stop(); calmed = true; works.forEach(w => sleep(w, true)); await setMood(m, true); mainRT.samples = 4; quality = 1; W = 0; lens = as; resize(); snowM.uniforms.uAmt.value = 0; U.uTime.value = 20; const a = W / HH; outM.uniforms.win.value.set(ox * (1 - seen / a), seen / a); view = viewT = v; px = py = mx = my = 0; for (let i = 0; i < 70; i++) { render(last + 50); if (i % 10 === 9) await frame(); } render(last + 50); return await new Promise(ok => canvas.toBlob(b => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); }, 'image/png')); }, settle(n = 90) { for (let i = 0; i < n; i++) render(last + 40); }, upload, frame, canvas, get dbg() { const vis = o => off => { o.visible = !off; }, all = l => off => l.forEach(o => { o.visible = !off; }); return { drums: all(drums), slabs: all(slabs), dome: vis(dome), halo: vis(halo), walk: vis(walk), msaa: off => { mainRT.samples = off ? 0 : 4; mainRT.dispose(); }, mirror: off => { skip.mir = off; }, bloom: off => { skip.bloom = off; }, strips: off => { skip.strip = off; } }; },
    size: () => ({ quality, dpr, slow, info: r.info.render }), renderAt: t => render(t),
  };
}
