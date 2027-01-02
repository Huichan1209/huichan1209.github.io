// The vaccination calendar is one fern frond: it unrolls from a curl as the weeks go by, and the leaflets of a vaccination week catch the sun.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const V = `#version 300 es
in vec2 a;in vec3 b;uniform vec2 res,off;out vec2 uv;out float s;out vec2 q;void main(){uv=b.xy;s=b.z;vec2 p=(a+off)/res;q=a/res;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0,1);}`;
const F = `#version 300 es
precision highp float;in vec2 uv,q;in float s;out vec4 o;uniform sampler2D leaf;uniform float shade,now,t,asp;uniform float ev[8];uniform int nx,ne;uniform vec2 ptr;
void main(){
 float sl=s+abs(uv.x-.5)*2.*.042*pow(1.-s,1.4);                 // leaflets hang towards the foot: follow them out to the tip
 if(shade<0.){float a=(textureLod(leaf,uv,4.2).a+textureLod(leaf,uv,5.6).a)*.5;float g=0.;for(int i=0;i<ne;i++){float b=smoothstep(.034,.0,abs(sl-ev[i]));g=max(g,b*(i==nx?.85+.12*sin(t*2.2):.34));}o=vec4(vec3(1.,.60,.16)*a*g*.62,0.);return;}
 if(shade>0.){float a=(textureLod(leaf,uv,shade).a+textureLod(leaf,uv,shade+1.).a)*.5;a*=.62;o=vec4(vec3(.020,.032,.006)*a,a);return;}
 vec4 c=texture(leaf,uv,-.6);float a=smoothstep(.25,.7,c.a);vec3 k=c.rgb;float l=dot(k,vec3(.3,.6,.1));
 // the sun stands behind the leaf: thin parts let it through, folds stay dark
 float sun=.50+.95*exp(-length((q-vec2(1.02,-.25))*vec2(asp*.62,1.))*1.1);float ls=dot(textureLod(leaf,uv,3.).rgb,vec3(.3,.6,.1));float th=smoothstep(.06,.60,mix(l,ls,.45));
 vec3 lit=mix(vec3(.13,.21,.040),mix(vec3(.62,.74,.15),vec3(.80,.90,.36),smoothstep(.0,.9,s)),th);
 float young=smoothstep(now-.03,now+.05,s);k=lit*sun*mix(.92,1.10,young);
 float g=0.;for(int i=0;i<ne;i++){float b=smoothstep(.0165,.0115,abs(sl-ev[i]));g=max(g,b*(i==nx?1.:.80));}float hot=0.;if(nx>=0)hot=smoothstep(.0165,.0115,abs(sl-ev[nx]));
 k=mix(k,mix(vec3(.74,.40,.05),vec3(1.,.87,.46),th)*(.78+.30*sun)*(1.+hot*(.09+.05*sin(t*2.2))),clamp(g,0.,1.));
 vec2 d=(q-ptr)*vec2(asp,1.);k+=k*vec3(1.1,.95,.45)*exp(-dot(d,d)*22.)*.8;
 o=vec4(k*a,a);}`;
export function createFrond(canvas, { reduced }) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true }), box = canvas.parentElement, N = 220;
  const S = { calm: false, ev: [], next: -1, now: 0, g: 0, goal: 0, t: 0, px: -1, py: -1, tx: -1, ty: -1, ready: false, seen: false, on: null }; let W = 1, H = 1, D = 1, tall = false, L = 1, uni = {}, prog, vb, idx, tex, run = false, last = 0;
  if (gl) try {
    const sh = (ty, s) => { const x = gl.createShader(ty); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, V)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, F)); gl.bindAttribLocation(prog, 0, 'a'); gl.bindAttribLocation(prog, 1, 'b'); gl.linkProgram(prog);
    for (const k of ['res', 'off', 'shade', 'now', 't', 'asp', 'ev', 'nx', 'ne', 'ptr', 'leaf']) uni[k] = gl.getUniformLocation(prog, k);
    vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 20, 8);
    idx = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx); const ix = []; for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j, b = a + 5; ix.push(a, a + 1, b, a + 1, b + 1, b); } gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); S.n = ix.length;
    tex = gl.createTexture(); const im = new Image(); im.onload = () => { gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); S.ready = true; size(); if (reduced) { S.g = 1; draw(0); S.on?.(S); } }; S.load = () => { if (!im.src) im.src = 'media/frond.webp'; };
  } catch (e) { console.warn(e); prog = null; }
  function size() { D = Math.min(devicePixelRatio || 1, 1.6); W = box.clientWidth; H = box.clientHeight; canvas.width = W * D; canvas.height = H * D; tall = W < 760; L = tall ? H * .975 : W * 1.02; }
  // stem line: returns points, headings and width for a growth g
  function line(g, sway) {
    const P = [], ds = 1 / N, K = 1 - ss(.80, 1, g), turns = Math.PI * 2 * 2.35; let x = tall ? -W * .16 : -W * .035, y = tall ? L * .062 : H * .56, side = tall ? 1 : -1; const h0 = tall ? Math.PI / 2 - .05 : -.075;
    for (let i = 0; i <= N; i++) { const s = i * ds, r = clamp((s - g) / (1 - g + 1e-4)), cu = K * turns * Math.pow(r, 1.35), h = h0 + (tall ? .10 * s - 1.15 * (1 - ss(0, .30, s)) : .19 * s * s) + side * cu + sway * s * s * (1 + Math.sin(s * 5)); P.push([x, y, h, 1 - .60 * K * ss(0, .16, r)]); const st = L * ds * (1 - .34 * K * ss(0, .3, r)); x += Math.cos(h) * st; y += Math.sin(h) * st; }
    return P;
  }
  function draw(sway) {
    if (!S.ready || !prog) return; const P = line(S.g, sway), a = new Float32Array((N + 1) * 25), hw = L * .125 * (tall ? 1.12 : 1.05); let o = 0;
    for (let i = 0; i <= N; i++) { const [x, y, h, w] = P[i], s = i / N, nx = -Math.sin(h), ny = Math.cos(h); for (let j = 0; j < 5; j++) { const v = j / 2 - 1, lift = Math.abs(v) * hw * .10 * Math.sin(S.t * .9 + s * 7 + j) * (S.calm ? 0 : .35); a[o++] = x + nx * v * hw * w + Math.cos(h) * lift; a[o++] = y + ny * v * hw * w + Math.sin(h) * lift; a[o++] = .5 + v * .5; a[o++] = 1 - s; a[o++] = s; } }
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW); gl.bindTexture(gl.TEXTURE_2D, tex); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform2f(uni.res, W, H); gl.uniform1f(uni.asp, W / H); gl.uniform1f(uni.t, S.t); gl.uniform1f(uni.now, S.now); gl.uniform1fv(uni.ev, Float32Array.from({ length: 8 }, (_, i) => S.ev[i] ?? -9)); gl.uniform1i(uni.ne, S.ev.length); gl.uniform1i(uni.nx, S.next); gl.uniform2f(uni.ptr, S.px, S.py);
    gl.uniform1f(uni.shade, 3.4); gl.uniform2f(uni.off, -14, 34); gl.drawElements(gl.TRIANGLES, S.n, gl.UNSIGNED_SHORT, 0); gl.uniform1f(uni.shade, 0); gl.uniform2f(uni.off, 0, 0); gl.drawElements(gl.TRIANGLES, S.n, gl.UNSIGNED_SHORT, 0); gl.uniform1f(uni.shade, -1); gl.drawElements(gl.TRIANGLES, S.n, gl.UNSIGNED_SHORT, 0);
  }
  // how far the leaflets reach at s, in half widths
  const reach = s => { const T = [.80, .82, .86, .80, .68, .60, .53, .46, .38, .26, .04], f = clamp(s) * 10, i = Math.min(9, Math.floor(f)); return mix(T[i], T[i + 1], f - i); };
  // where the date labels go: above and below on wide screens, all on the right on phones
  function spots() { const P = line(1, 0), hw = L * .125 * (tall ? 1.12 : 1.05); return S.ev.map((s, i) => { const [x, y, h] = P[Math.round(clamp(s) * N)], r = reach(s) * hw; return tall ? { x: x + r + 6, y, side: 0 } : { x, y: y + (i % 2 ? 1 : -1) * r, side: i % 2 ? 1 : -1 }; }); }
  function tick(n) { if (!run) return; requestAnimationFrame(tick); const dt = Math.min(.05, (n - last) / 1000 || 0); last = n; if (S.calm) { if (S.g !== S.goal || S.dirty) { S.g = S.goal; S.dirty = false; draw(0); S.on?.(S); } return; }
    S.t += dt; const dg = S.goal - S.g; S.g = Math.abs(dg) < .0015 ? S.goal : S.g + dg * (1 - Math.exp(-dt * (dg > 0 ? 1.75 : 6))); S.px += (S.tx - S.px) * .12; S.py += (S.ty - S.py) * .12; draw(Math.sin(S.t * .7) * .018 + Math.sin(S.t * 1.13) * .010); S.on?.(S); }
  const api = { S, spots, size, draw: () => draw(0),
    // the whole unrolled frond at print size, for the saved picture
    copyTo(x, ...at) { const g = S.g, d = D; D = 2; canvas.width = W * 2; canvas.height = H * 2; S.g = 1; draw(0); x.drawImage(canvas, ...at); D = d; canvas.width = W * D; canvas.height = H * D; S.g = g; draw(0); }, get tall() { return tall; }, get W() { return W; }, get H() { return H; }, ok: !!prog, canvas, set calm(v) { S.calm = v; S.dirty = true; },
    set({ ev, next, now, again }) { S.ev = ev; S.next = next; S.now = now; S.dirty = true; if (reduced) { S.g = S.goal = 1; draw(0); S.on?.(S); return; } if (again && S.seen) { S.goal = .22; setTimeout(() => { S.goal = 1; }, 520); } } };
  size(); addEventListener('resize', () => { size(); S.dirty = true; if (reduced) draw(0); S.on?.(S, true); });
  box.addEventListener('pointermove', e => { const r = box.getBoundingClientRect(); S.tx = (e.clientX - r.left) / r.width; S.ty = (e.clientY - r.top) / r.height; if (S.px < 0) { S.px = S.tx; S.py = S.ty; } }, { passive: true }); box.addEventListener('pointerleave', () => { S.tx = -1; });
  new IntersectionObserver(es => es.forEach(e => { const on = e.isIntersecting; if (on) S.load?.(); if (on && !run && !reduced && prog) { run = true; last = performance.now(); requestAnimationFrame(tick); } else if (!on) run = false; }), { rootMargin: '15%' }).observe(box);
  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !S.seen) { S.seen = true; S.goal = 1; } }), { threshold: .45 }).observe(box); if (!reduced) { S.g = .16; S.goal = .16; }
  return api;
}
