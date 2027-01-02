// 양탄자 한 장을 그리는 WebGL. 가장자리만 바람에 흔들리고, 스크롤하면 미리 찍은 장면이 이어진다.
const VS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v=vec2(p.x*.5+.5,.5-p.y*.5); gl_Position=vec4(p,0.,1.); }`;
const FS = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D t,w; uniform float T,amp,asp;
void main(){ vec2 u=v; if(amp>.001){ vec4 k=texture(w,u); float a=k.r*amp; float s=sin(k.g*10.-T*2.1+k.b*2.)*.0105+sin(k.g*21.+k.b*8.-T*3.3)*.0036; u.y+=a*s*asp; u.x+=a*sin(k.b*9.+k.g*3.-T*1.7)*.0042; } o=texture(t,u); }`;
export async function room(cv, { still, weight, dir, n, has = () => true }) {
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) throw new Error('no webgl2');
  const P = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(P, h); }
  gl.linkProgram(P); gl.useProgram(P); const L = n => gl.getUniformLocation(P, n); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(P, 'p'), 2, gl.FLOAT, false, 0, 0);
  const mk = u => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return t; };
  const bmp = async u => createImageBitmap(await (await fetch(u)).blob()); const T0 = mk(0), TW = mk(1), T1 = mk(2); const put = (u, t, b) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); };
  const [a, b] = await Promise.all([bmp(still), bmp(weight)]); put(0, T0, a); put(1, TW, b); a.close(); b.close(); gl.uniform1i(L('w'), 1);
  // 장면은 압축된 채로 모두 받아 두고, 보이는 곳 둘레만 풀어 둔다
  const blobs = Array(n), pics = new Map(); let want = 0, shown = -1, busy = 0, started = false;
  const load = () => { if (started) return; started = true; const order = [...Array(n).keys()].filter(has).sort((x, y) => (x % 8 ? x % 4 ? x % 2 ? 3 : 2 : 1 : 0) - (y % 8 ? y % 4 ? y % 2 ? 3 : 2 : 1 : 0)); let k = 0; const go = async () => { while (k < order.length) { const i = order[k++]; try { const r = await fetch(`${dir}/${String(i).padStart(3, '0')}.webp`); if (r.ok) blobs[i] = await r.blob(); } catch { /* 다음 장면으로 대신한다 */ } if (Math.abs(i - want) < 5) pump(); } }; for (let q = 0; q < 6; q++) go(); };
  const pump = () => { for (let d = 0; d < 7; d++) for (const i of d ? [want + d, want - d] : [want]) if (i >= 0 && i < n && blobs[i] && !pics.has(i) && busy < 3) { busy++; pics.set(i, null); createImageBitmap(blobs[i]).then(p => { pics.set(i, p); }, () => pics.delete(i)).finally(() => { busy--; pump(); }); } for (const [i, p] of pics) if (p && Math.abs(i - want) > 9) { p.close(); pics.delete(i); } };
  const u = { T: L('T'), amp: L('amp'), t: L('t'), asp: L('asp') }; let W = 0, H = 0;
  const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.6), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (w === W && h === H || !w) return; cv.width = W = w; cv.height = H = h; gl.viewport(0, 0, w, h); shown = -2; };
  new ResizeObserver(size).observe(cv); size(); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cv.classList.remove('on'); cv.previousElementSibling.firstElementChild && cv.dispatchEvent(new Event('gone')); });
  return { load, get ready() { return blobs.filter(Boolean).length; }, draw(f, T, amp) { // f: 0 첫 장면, 1 바로 위
    const flying = f > .004; if (flying) { load(); want = Math.round(f * (n - 1)); pump(); let best = -1; for (const [i, p] of pics) if (p && (best < 0 || Math.abs(i - want) < Math.abs(best - want))) best = i; if (best < 0) return; if (best !== shown) { put(2, T1, pics.get(best)); shown = best; } else if (shown >= 0 && !cv._d) return; cv._d = false; gl.uniform1i(u.t, 2); gl.uniform1f(u.amp, 0); }
    else { shown = -1; gl.uniform1i(u.t, 0); gl.uniform1f(u.amp, amp); } gl.uniform1f(u.T, T); gl.uniform1f(u.asp, W / H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } };
}
