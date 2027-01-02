// 작은 WebGL2 도우미. 안쪽 페이지의 장면들이 함께 씁니다.
const VS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v=p*.5+.5; v.y=1.-v.y; gl_Position=vec4(p,0.,1.); }`;
export const NOISE = `
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec2 h22(vec2 p){ return vec2(h21(p),h21(p+17.17)); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15; }`;
// 셰이더는 따로 도는 스레드에서 준비합니다. 그동안에도 화면은 멈추지 않습니다.
export async function link(gl, vs, fs) {
  const ext = gl.getExtension('KHR_parallel_shader_compile'), P = gl.createProgram(), hs = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(P, h); return h; });
  gl.linkProgram(P); if (ext) while (!gl.isContextLost() && !gl.getProgramParameter(P, ext.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 30));
  if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(hs.map(h => gl.getShaderInfoLog(h)).join('') || gl.getProgramInfoLog(P) || 'link'); return P;
}
export async function start(canvas, FS, { max = 1.5, onDraw, onSize, keep = false }) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('no webgl2');
  const P = await link(gl, VS, FS); gl.useProgram(P);
  const loc = {}; const u = n => n in loc ? loc[n] : loc[n] = gl.getUniformLocation(P, n);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); const a = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  let unit = 0; const S = { gl, u, W: 1, H: 1, D: 1, T: 0, mouse: [0, 0], m: [0, 0], dead: false };
  const set = t => { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, t); };
  S.tex = (name, mip) => { const t = { t: gl.createTexture(), i: unit++, mip }; gl.activeTexture(gl.TEXTURE0 + t.i); gl.bindTexture(gl.TEXTURE_2D, t.t); set(mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.uniform1i(u(name), t.i);
    t.put = src => { gl.activeTexture(gl.TEXTURE0 + t.i); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); t.ar = src.width / src.height; if (mip) gl.generateMipmap(gl.TEXTURE_2D); return t; };
    t.data = (w, h, arr) => { gl.activeTexture(gl.TEXTURE0 + t.i); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, w, h, 0, gl.RG, gl.FLOAT, arr); }; return t; };
  // object-fit: cover, in the same way the still picture is laid out
  S.cover = (ar, px, py, z = 1) => { const h = Math.max(S.W / ar, S.H) * z, w = h * ar; return [(S.W - w) * px, (S.H - h) * py, w, h]; };
  let scale = 1, raf = 0, last = 0, on = false, slow = 0, n = 0; S.calm = false; S.kick = 0;
  const draw = dt => { gl.uniform2f(u('uRes'), S.W, S.H); gl.uniform1f(u('uT'), S.T); gl.uniform2f(u('uMouse'), S.m[0], S.m[1]); onDraw(S, dt); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  const size = () => { const r = canvas.getBoundingClientRect(); if (!r.width || S.dead) return; S.W = canvas.clientWidth; S.H = canvas.clientHeight; S.D = Math.min(devicePixelRatio || 1, max) * scale; canvas.width = Math.round(S.W * S.D); canvas.height = Math.round(S.H * S.D); gl.viewport(0, 0, canvas.width, canvas.height); onSize?.(S); S.ready && draw(0); };
  const loop = now => { raf = 0; if (!on || S.dead) return; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (!S.calm) S.T += dt; const k = 1 - Math.exp(-3.2 * dt); S.m[0] += (S.mouse[0] - S.m[0]) * k; S.m[1] += (S.mouse[1] - S.m[1]) * k;
    if (S.T > 2.5 && !S.calm) { slow += dt; if (++n === 50) { if (slow / 50 > .027 && scale > .6) { scale -= .13; size(); } slow = n = 0; } } S.ready && draw(dt); if (!S.calm || (S.kick = Math.max(0, S.kick - dt)) > 0) raf = requestAnimationFrame(loop); };
  S.wake = (s = .8) => { S.kick = s; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const vis = v => { if (v === on) return; on = v; if (v) S.wake(); }; let seen = false; new IntersectionObserver(e => { seen = e[0].isIntersecting; vis(seen && !document.hidden); }).observe(canvas); document.addEventListener('visibilitychange', () => vis(seen && !document.hidden));
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); S.dead = true; canvas.classList.remove('live'); });
  addEventListener('ongyeol:calm', e => { S.calm = e.detail; S.wake(); }); S.calm = document.body.classList.contains('calm'); new ResizeObserver(size).observe(canvas); size(); S.size = size; return S;
}
export const bitmap = async src => createImageBitmap(await (await fetch(src)).blob());
export const chosen = img => img.currentSrc || img.src;
