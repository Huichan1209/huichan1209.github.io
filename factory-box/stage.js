// 거리에서 상자 속으로, 상자에서 전개도로, 전개도에서 네 가지 상자로 이어지는 한 편의 필름
export const tall = matchMedia('(max-aspect-ratio:4/5)').matches;
const S = tall ? '-m' : '', D = 'media/';
const VS = `#version 300 es
in vec4 p; in vec3 q; uniform vec4 F; out vec2 u; out vec3 s; void main(){ u=vec2(q.x,q.y); s=vec3(p.xy,q.z); gl_Position=vec4(p.xy*1.,0.,1.)*vec4(p.w,p.w,1.,p.w); }`;
const FS = `#version 300 es
precision highp float; in vec2 u; in vec3 s; out vec4 o;
uniform sampler2D A,B; uniform float K,G,T,SH,AR; uniform vec4 FA,FB; uniform vec2 M,PX; uniform vec4 V; uniform vec3 Q0,Q1,QT,QB; uniform vec3 X;
float ln(vec3 q,float x){ return x<X.y?mix(q.x,q.y,(x-X.x)/(X.y-X.x)):mix(q.y,q.z,(x-X.y)/(1.-X.y)); }
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
vec3 smp(sampler2D t,vec2 w,vec2 px){ vec3 c=texture(t,w).rgb; vec3 b=(texture(t,w+vec2(px.x,0)).rgb+texture(t,w-vec2(px.x,0)).rgb+texture(t,w+vec2(0,px.y)).rgb+texture(t,w-vec2(0,px.y)).rgb)*.25; return c+clamp((c-b)*.55,-.06,.06); }
void main(){
  vec2 a=FA.xy+u*FA.zw, b=FB.xy+u*FB.zw;
  vec3 c=smp(A,a,PX); if(K>0.) c=mix(c,smp(B,b,PX),K);
  // the board you point at keeps its light, the others step back
  if(X.z>0.){ float y=1.-a.y; float all=smoothstep(-.004,.004,y-ln(QT,a.x))*smoothstep(.004,-.004,y-ln(QB,a.x))*smoothstep(X.x-.012,X.x+.004,a.x); float on=smoothstep(-.005,.005,y-ln(Q0,a.x))*smoothstep(.005,-.005,y-ln(Q1,a.x)); c=mix(c,mix(c,vec3(.80,.87,.94),.58),X.z*all*(1.-on)); }
  // tooth of uncoated paper, fixed to the sheet
  vec2 g=mat2(.8,.6,-.6,.8)*(a*vec2(AR,1.))*430.; float f=n(g)*.5+n(mat2(.28,.96,-.96,.28)*g*1.9+7.)*.5; c*=1.+(f-.5)*.036*G;
  // light follows the pointer
  vec2 d=(u-M)*vec2(V.x/V.y,1.); c*=1.+.075*exp(-3.2*dot(d,d))*G;
  // fold: panels turning from the light, crease, and the shade a folded sheet throws on what lies beneath
  c*=mix(vec3(.58,.44,.50),vec3(1.),clamp(s.z,0.,1.))+max(0.,s.z-1.); if(SH>0.){ float e=V.z<.5?u.x:V.z<1.5?u.y:V.z<2.5?1.-u.x:1.-u.y; float w=(e-V.w); c*=mix(vec3(1.),vec3(.62,.46,.52),SH*exp(-9.*w)*step(0.,w)); }
  c+=(h(gl_FragCoord.xy+T)-.5)*.014;
  o=vec4(c,1);
}`;

export function makeStage(cv, onReady) {
  const gl = cv.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P)); gl.useProgram(P);
  const U = {}; for (const k of ['A', 'B', 'K', 'G', 'T', 'SH', 'AR', 'FA', 'FB', 'M', 'PX', 'V', 'Q0', 'Q1', 'QT', 'QB', 'X']) U[k] = gl.getUniformLocation(P, k);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); const lp = gl.getAttribLocation(P, 'p'), lq = gl.getAttribLocation(P, 'q'); gl.enableVertexAttribArray(lp); gl.enableVertexAttribArray(lq); gl.vertexAttribPointer(lp, 4, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(lq, 3, gl.FLOAT, false, 28, 16);
  gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return { t, w: 1, h: 1, key: null }; };
  const put = (T, src, w, h, key) => { gl.bindTexture(gl.TEXTURE_2D, T.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); T.w = w; T.h = h; T.key = key; };

  // ---- pictures ----
  const flip = async r => createImageBitmap(await r.blob(), { imageOrientation: 'flipY' }).catch(() => null);
  const bitmap = async url => { const r = await fetch(url); if (!r.ok) throw new Error(url); return flip(r); };
  const still = {}; const want = {};
  const loadStill = n => want[n] ||= bitmap(D + n + S + '.webp').then(b => { if (!b) return; const t = tex(); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); put(t, b, b.width, b.height, n); t.ax = AX[n]; still[n] = t; b.close(); dirty = true; });
  // ---- film strips: blobs are kept small, only frames near the playhead are decoded ----
  const strip = (dir, n) => { const blobs = [], bmp = new Map(), busy = new Set(), T = [tex(), tex()]; let started = false, have = 0;
    const s = { n, dir, get ready() { return have > n * .5; },
      async load() { if (started) return; started = true; const ord = [0, n - 1]; for (let st = 16; st >= 1; st >>= 1) for (let i = 0; i < n; i += st) if (!ord.includes(i)) ord.push(i);
        let k = 0; const job = async () => { while (k < ord.length) { const i = ord[k++]; try { const r = await fetch(`${D}${dir}${S}/${String(i).padStart(2, '0')}.webp`); if (r.ok) { blobs[i] = await r.blob(); have++; dirty = true; } } catch {} } }; await Promise.all([job(), job(), job(), job()]); },
      near(i) { for (; i >= 0 && !blobs[i]; i--); return i; },
      want(x) { const c = Math.round(x); for (const k of bmp.keys()) if (Math.abs(k - c) > 7) { bmp.get(k).close(); bmp.delete(k); }
        for (let d = 0; d <= 5; d++) for (const i of d ? [c + d, c - d] : [c]) if (i >= 0 && i < n && blobs[i] && !bmp.has(i) && !busy.has(i) && busy.size < 4) { busy.add(i); createImageBitmap(blobs[i], { imageOrientation: 'flipY' }).then(b => { bmp.set(i, b); dirty = true; }).catch(() => {}).finally(() => busy.delete(i)); } },
      pair(x) { s.want(x); const pick = i => { if (bmp.has(i)) return i; let b = -1; for (const k of bmp.keys()) if (b < 0 || Math.abs(k - i) < Math.abs(b - i)) b = k; return b; };
        const i0 = Math.floor(x), a = pick(i0), b = pick(Math.min(i0 + 1, n - 1)); if (a < 0) return T[0].key === null ? null : [T[0], T[0], 0];
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); const slot = i => { let t = T.find(t => t.key === i); return t; }; let ta = slot(a); if (!ta) { ta = T.find(t => t.key !== b) || T[0]; const m = bmp.get(a); put(ta, m, m.width, m.height, a); }
        let tb = slot(b); if (!tb) { tb = T.find(t => t !== ta); const m = bmp.get(b); put(tb, m, m.width, m.height, b); } return [ta, tb, a === b ? 0 : x - i0]; } }; return s; };
  const walk = strip('walk', 49), unf = strip('unf', 49);
  // ---- opening and breeze ----
  const vid = (name, loop) => { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.loop = loop; v.preload = 'auto'; v.src = D + name + S + '.mp4'; v.tex = tex(); return v; };
  const up = v => { if (v.readyState >= 2 && (v.currentTime !== v.last || v.tex.key === null)) { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); put(v.tex, v, v.videoWidth, v.videoHeight, 1); v.last = v.currentTime; } return v.tex.key ? v.tex : null; };
  let opening = null, wind = null, phase = 'wait', tEnd = 0, dirty = true, W = 1, H = 1, calm = false, mouse = [.7, .7], mt = [.7, .7], started = 0;

  const anchor = tall ? [.12, .16] : [0, .12];
  const AX = tall ? { mail: .5, tuck: .5, rigid: .5, gable: .5, edge: .5 } : {}; let ax = anchor[0];
  const fit = (t, z = 1, c = [.5, .5]) => { const ta = t.w / t.h, va = W / H; let w = 1, h = 1; if (va > ta) h = ta / va; else w = va / ta; const x = (1 - w) * (t.ax ?? ax), y = (1 - h) * (1 - anchor[1]); return [x + w * (1 - 1 / z) * c[0], y + h * (1 - 1 / z) * c[1], w / z, h / z]; };
  // place a point of the picture (u right, v down) on the screen
  const where = (u, v, ar) => { const f = fit({ w: ar, h: 1, ax: tall ? .5 : 0 }); return [(u - f[0]) / f[2] * W, (1 - ((1 - v) - f[1]) / f[3]) * H]; };
  const quad = (x0, x1, y0, y1) => new Float32Array([[x0, y0], [x1, y0], [x0, y1], [x1, y1]].flatMap(([x, y]) => [x * 2 - 1, y * 2 - 1, 0, 1, x, y, 1]));
  const full = quad(0, 1, 0, 1);
  function paint(mesh, a, b, k, g, sh, edge, vert, z = 1) {
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, (b || a).t); gl.activeTexture(gl.TEXTURE0);
    gl.uniform4fv(U.FA, fit(a, z)); gl.uniform4fv(U.FB, fit(b || a, z)); gl.uniform1f(U.K, k); gl.uniform1f(U.G, g); gl.uniform1f(U.SH, sh); gl.uniform1f(U.AR, a.w / a.h); gl.uniform2f(U.PX, 1 / a.w, 1 / a.h); gl.uniform4f(U.V, W, H, vert, edge);
    gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.DYNAMIC_DRAW); gl.drawArrays(mesh === full ? gl.TRIANGLE_STRIP : gl.TRIANGLES, 0, mesh.length / 7);
  }
  // the picture closes like a folded leaflet: n panels, turning by turns towards and away from the light
  function leaflet(p, vert, flipSide) {
    const n = vert ? 5 : 4, th = p * Math.PI * .5, c = Math.cos(th), si = Math.sin(th), out = []; const w = 1 / n; let x = 0; const V = [];
    for (let i = 0; i <= n; i++) { V.push([x, (i % 2 ? si * w * .9 : 0)]); x += w * c; } const slide = Math.max(0, p - .82) / .18; const lead = slide * slide * .25;
    const P = (i, y) => { const [a, z] = V[i]; let e = a - lead; let s = 1 / (1 + z * .55 - p * .0); let X = flipSide ? 1 - e : e; const u = flipSide ? 1 - i * w : i * w; const cx = .5 + (X - .5) * 1, cy = .5 + (y - .5) * (2 - s); return vert ? [cy, cx, y, u, 1 / s] : [cx, cy, u, y, 1 / s]; };
    for (let i = 0; i < n; i++) { const odd = i % 2; const l = odd ? 1 + .06 * si - .02 * p : 1 - .55 * si; const l2 = odd ? 1 + .02 * si : 1 - .85 * si; const A = P(i, 0), B = P(i + 1, 0), C = P(i, 1), E = P(i + 1, 1); const v = (q, s) => out.push(q[0] * 2 - 1, q[1] * 2 - 1, 0, q[4], q[2], q[3], s); const la = odd ? l2 : l, lb = odd ? l : l2; v(A, la); v(B, lb); v(C, la); v(C, la); v(B, lb); v(E, lb); }
    return { mesh: new Float32Array(out), edge: Math.max(0, V[n][0] - lead) };
  }
  // what the film shows at x: a list of [texture, texture, mix]
  let st = { seg: 'hero', p: 0 };
  const NAMES = ['mail', 'tuck', 'rigid', 'gable', 'edge'];
  function heroNow(now) {
    const h = still.hero; if (calm && h) return [h, h, 0];
    if (phase === 'open') { const t = up(opening); if (opening.ended) { phase = 'air'; tEnd = now; } if (t) { if (h && opening.duration - opening.currentTime < .14) return [t, h, 0]; return [t, t, 0]; } return null; }
    if (phase === 'air') { const w = wind && wind.readyState >= 2 && !wind.paused ? up(wind) : null; const base = h || (opening && opening.tex.key ? opening.tex : null); if (!base) return w ? [w, w, 0] : null; if (!w) return [base, base, 0]; wind.t0 ||= now; const k = Math.min(1, (now - wind.t0) / 1400); return k >= 1 ? [w, w, 0] : [base, w, k * k * (3 - 2 * k)]; }
    return h ? [h, h, 0] : null;
  }
  // the film follows the hand and comes to rest on a whole frame, so a stopped picture is always sharp
  const roll = { walk: 0, unf: 0 }; let moved = 0;
  function frameAt(seg, p, now, f) { const t = p * 48, still = now - moved > 150, aim = still ? Math.round(t) : t; let x = roll[seg]; x = calm || Math.abs(aim - x) > 7 ? aim : x + (aim - x) * .3; if (Math.abs(aim - x) < .015) x = aim; roll[seg] = x; if (!still || x !== aim) dirty = true; const a = f.pair(x); if (a) { const k = Math.min(1, Math.max(0, (a[2] - .3) / .4)); a[2] = k * k * (3 - 2 * k); } return a; }
  function draw(now) {
    const { seg, p } = st; let a = null; ax = !tall || seg === 'hero' ? anchor[0] : seg === 'walk' ? anchor[0] + (.5 - anchor[0]) * Math.min(1, p * 1.6) : .5; gl.viewport(0, 0, cv.width, cv.height); gl.uniform1f(U.T, calm ? 0 : (now * .06 % 97)); for (let i = 0; i < 2; i++) mouse[i] += (mt[i] - mouse[i]) * .06; gl.uniform2fv(U.M, mouse);
    if (seg === 'hero') { const x = heroNow(now); if (x) paint(full, x[0], x[1], x[2], 1, 0, 0, 0); return !!x; }
    if (seg === 'walk') { a = frameAt('walk', p, now, walk); if (!a) { const x = heroNow(now); if (x) paint(full, x[0], x[1], x[2], 1, 0, 0, 0); return !!x; }
      if (p < .05) { const x = heroNow(now); if (x) { const k = p / .05; paint(full, x[2] > .5 ? x[1] : x[0], a[0], k, 1, 0, 0, 0); return true; } }
      if (p > .93) { const b = unf.pair(0); if (b) { paint(full, a[1], b[0], (p - .93) / .07, 1, 0, 0, 0); return true; } } paint(full, ...a, 1, 0, 0, 0); return true; }
    if (seg === 'unf') { a = frameAt('unf', p, now, unf); if (a) { paint(full, ...a, 1, 0, 0, 0); return true; } return false; }
    // folds
    const i = st.i, next = still[NAMES[i]]; let cur; if (i === 0) { const b = unf.pair(48); cur = b && b[0]; } else cur = still[NAMES[i - 1]];
    if (seg === 'hold') { const t = still[NAMES[i]]; if (i === 4 && t) lamp(p); if (t) paint(full, t, t, 0, 1, 0, 0, 0, 1 + .035 * p); gl.uniform3f(U.X, 0, 1, 0); return !!t; }
    if (seg === 'fold') { if (!cur) return false; const e = p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2; const L = leaflet(e, tall, i % 2 === 1); if (next) paint(full, next, next, 0, 1, Math.min(1, e * 6) * (1 - e * .5), L.edge, (tall ? 1 : 0) + (i % 2 ? 2 : 0), 1); if (e < .995) paint(L.mesh, cur, cur, 0, 1, 0, 0, 0, i ? 1.035 : 1); return !!next; }
  }
  // where the four boards lie in the picture: height of each seam at the far end, the corner and the right edge
  const SEAMS = tall ? { x: [0, .5], y: [[.582, .616, .650], [.693, .705, .717], [.843, .828, .812], [.991, .944, .898], [1.12, 1.045, .966]] } : { x: [.358, .626], y: [[.322, .139, .203], [.443, .370, .394], [.606, .688, .665], [.768, .985, .905], [.90, 1.2, 1.12]] };
  let sel = 1, mix4 = null;
  function lamp(p) { const a = SEAMS.y[sel], b = SEAMS.y[sel + 1]; mix4 ||= [[...a], [...b]]; let mv = 0; for (const [m, t] of [[mix4[0], a], [mix4[1], b]]) for (let i = 0; i < 3; i++) { const d = t[i] - m[i]; mv += Math.abs(d); m[i] += calm ? d : d * .14; } if (mv > .002) dirty = true; const k = Math.min(1, Math.max(0, (p - .06) / .14)); gl.uniform3fv(U.Q0, mix4[0]); gl.uniform3fv(U.Q1, mix4[1]); gl.uniform3fv(U.QT, SEAMS.y[0]); gl.uniform3fv(U.QB, SEAMS.y[4]); gl.uniform3f(U.X, SEAMS.x[0], SEAMS.x[1], k); }
  let run = true, raf = 0, shown = false, last = 0, live = true;
  function tick(now) { raf = requestAnimationFrame(tick); if (!run || document.hidden || !live) return; const moving = !calm && (phase === 'open' || st.seg === 'hero' || Math.abs(mt[0] - mouse[0]) > .002); if (!dirty && !moving && now - last < 400) return; dirty = false; last = now; const ok = draw(now); if (ok && !shown) { shown = true; cv.classList.add('on'); onReady?.(); } }
  const size = () => { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; const d = Math.min(devicePixelRatio || 1, tall ? 1.5 : 1.75); cv.width = Math.round(W * d); cv.height = Math.round(H * d); dirty = true; };
  new ResizeObserver(size).observe(cv); size();
  new IntersectionObserver(e => { run = e[e.length - 1].isIntersecting; if (wind && phase === 'air' && !calm) run ? wind.play().catch(() => {}) : wind.pause(); }).observe(cv);
  addEventListener('pointermove', e => { mt = [e.clientX / W, 1 - e.clientY / H]; }, { passive: true });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); live = false; document.documentElement.classList.add('flat'); });
  const startWind = () => { if (calm || wind) return; wind = vid('wind', true); wind.play().catch(() => {}); };
  const settle = () => { if (phase !== 'air') { phase = 'air'; tEnd = performance.now(); } dirty = true; };
  return {
    where, strips: [walk, unf], get W() { return W; }, get H() { return H; },
    begin(still0) { // still0: skip the opening
      calm = still0; const first = loadStill('hero');
      if (!still0) { opening = vid('open', false); phase = 'open'; opening.addEventListener('ended', () => setTimeout(startWind, 300)); const t = setTimeout(() => { if (opening.currentTime < .02) { settle(); startWind(); } }, 1800); opening.play().then(() => {}).catch(() => { clearTimeout(t); settle(); startWind(); }); } else phase = 'air';
      raf = requestAnimationFrame(tick); return first;
    },
    more() { walk.load().then(() => unf.load()); }, loadStill,
    skip() { if (phase === 'open') { opening.pause(); settle(); startWind(); } },
    set(s) { if (s.p !== st.p || s.seg !== st.seg) moved = performance.now(); st = s; dirty = true; if (s.seg === 'walk') { walk.want(s.p * 48); if (s.p > .8) unf.want(0); } if (s.seg === 'unf' && s.p > .7) loadStill('mail'); if ('i' in s) NAMES.slice(0, s.i + 2).forEach(loadStill); if (wind && !calm) { if (s.seg === 'hero' && run) { if (wind.paused) wind.play().catch(() => {}); } else if (!wind.paused && s.p > .05) wind.pause(); } },
    board(i) { sel = i; dirty = true; },
    calm(v) { calm = v; if (v) { opening?.pause(); wind?.pause(); settle(); } else { if (!wind) startWind(); else wind.play().catch(() => {}); } dirty = true; }
  };
}
