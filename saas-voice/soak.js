// 물드는 천. 말 한 줄에서 색이 번져 나와 흰 비단 전체를 물들입니다. 같은 주름의 그림 두 장 사이를 작은 셰이더가 잇습니다.
import { calm } from './scene.js';
const V = `#version 300 es
out vec2 v;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);v=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);}`;
const F = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D a,b;uniform vec2 uR,uS;uniform float p;uniform vec4 uL;uniform vec3 uC;
float h(vec2 q){vec3 k=fract(vec3(q.xyx)*.1031);k+=dot(k,k.yzx+33.33);return fract((k.x+k.y)*k.z);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y)-.5;}
void main(){float ar=uR.x/uR.y,ai=uS.x/uS.y;vec2 u=(v-.5)*(ar>ai?vec2(1.,ai/ar):vec2(ar/ai,1.))+.5;vec3 A=texture(a,u).rgb,B=texture(b,u).rgb;
 vec2 q=(u-.5)*vec2(ai,1.)*2.,s=vec2(clamp(q.x,uL.x,uL.z),uL.y);float d=length((q-s)*vec2(1.,.86));
 float w=n(q*1.3+3.)*.62+n(q*2.9+9.)*.30+n(q*6.5)*.13+n(q*17.)*.05,y=n(q*vec2(210.,26.))*.035+n(q*vec2(24.,190.))*.035; // 번지는 얼룩과 실을 타고 가는 물기
 float R=p*uL.w-.12,e=R-d-w*(.25+.75*smoothstep(0.,.5,p))-y;float m=smoothstep(-.012,.045,e),rim=smoothstep(-.01,.02,e)*smoothstep(.17,.03,e),wet=smoothstep(-.14,0.,e)*(1.-m);
 vec3 c=mix(A*mix(vec3(1.),uC,wet*.22),B,m);c=mix(c,B*B*mix(vec3(1.),uC,.35),rim*.55);o=vec4(c,1.);}`;
export function soak(el, { line, color, onchange, at = .5 }) {
  const pin = el.querySelector('.pin'), ims = [...el.querySelectorAll('.sk img')], c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); let g, P, p = 0, raf = 0, ok = false, seen = false, full = null;
  const goal = () => { const r = el.getBoundingClientRect(), t = (innerHeight * .42 - r.top) / (r.height - innerHeight * .62); return Math.min(1, Math.max(0, t)); };
  const U = n => g.getUniformLocation(P, n);
  const draw = () => { const q = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(pin.clientWidth * q), h = Math.round(pin.clientHeight * q); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } g.viewport(0, 0, w, h); g.uniform2f(U('uR'), w, h); g.uniform1f(U('p'), p); g.drawArrays(g.TRIANGLES, 0, 3); };
  const mark = () => { const on = !ok || p > at; if (on !== full) { full = on; el.classList.toggle('wet', on); onchange?.(on); } };
  const tick = () => { raf = 0; if (!ok || !seen || calm.on) return; const t = goal(), d = t - p; p = Math.abs(d) < .0008 ? t : p + d * .085; draw(); mark(); if (p !== t) raf = requestAnimationFrame(tick); };
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const off = () => { ok = false; c.remove(); el.classList.remove('run'); mark(); };
  async function start() { if (calm.on) return; ims.forEach(i => i.loading = 'eager'); await Promise.all(ims.map(i => i.decode()));
    g = c.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!g) return; P = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, V], [g.FRAGMENT_SHADER, F]]) { const k = g.createShader(t); g.shaderSource(k, s); g.compileShader(k); g.attachShader(P, k); } g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(P)); g.useProgram(P);
    ims.forEach((im, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, im); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); g.uniform1i(U('ab'[i]), i); });
    g.uniform2f(U('uS'), ims[0].naturalWidth, ims[0].naturalHeight); g.uniform4fv(U('uL'), line(ims[0].naturalWidth < ims[0].naturalHeight)); g.uniform3fv(U('uC'), color); c.addEventListener('webglcontextlost', off, { once: true }); ok = true; p = goal(); draw(); mark(); pin.prepend(c); el.classList.add('run'); wake(); }
  const io = new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; if (!seen) return; if (!g) start().catch(e => { console.info('물드는 천은 정지 그림으로 보여 드립니다.', e.message); off(); }); else wake(); }, { rootMargin: '60% 0px' }); io.observe(el);
  addEventListener('scroll', () => seen && ok && wake(), { passive: true }); addEventListener('resize', () => { if (ok) { draw(); wake(); } });
  addEventListener('calm', () => { if (calm.on) { if (ok) { el.classList.remove('run'); full = null; el.classList.add('wet'); onchange?.(true); } } else if (ok) { full = null; el.classList.add('run'); p = goal(); draw(); mark(); } else if (seen) start().catch(off); });
}
