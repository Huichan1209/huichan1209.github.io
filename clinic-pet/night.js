// The last picture: the first one again, after dark. A firefly takes the place of the question mark, and it lights whatever it passes.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), N = 13;
const V = `#version 300 es
in vec2 a;out vec2 p;void main(){p=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0,1);}`;
const F = `#version 300 es
precision highp float;in vec2 p;out vec4 o;uniform vec2 res;uniform float t,fc,dusk;uniform sampler2D film;uniform vec4 m,f[${N}];
float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
vec2 cl(vec2 u){return clamp(u,vec2(.002,.003),vec2(.998,.997));}
vec3 kit(vec2 u){float uy=u.y>1.?2.-u.y:u.y;u.x=u.x>1.?2.-u.x:abs(u.x);vec3 c=textureLod(film,vec2(cl(u).x,cl(vec2(u.x,uy)).y*fc),0.).rgb;if(u.y<0.)c*=mix(1.,.55,smoothstep(0.,-.6,u.y));c*=1.-.86*smoothstep(.992,1.03,u.y);return c;}
float mat(vec2 u){if(u.y<0.)return 0.;vec2 c=cl(u);return smoothstep(.06,.94,textureLod(film,vec2(c.x*.5,fc+c.y*(1.-fc)),0.).r);}
void main(){float asp=res.x/res.y;vec2 u=m.xy+p*m.zw;vec3 c=kit(u);float k=mat(u);float L=dot(c,vec3(.3,.6,.1));
 // moonlight comes from where the sun was
 vec3 n=vec3(.115,.205,.215)*pow(L,1.15)*1.5+vec3(.24,.40,.42)*pow(smoothstep(.35,1.,L),1.6)*.42+vec3(.010,.020,.021);
 n+=vec3(.03,.065,.07)*exp(-length((p-vec2(1.02,-.1))*vec2(asp,1.))*1.5);n*=mix(1.,1.22,k);n=mix(n,c*vec3(.40,.36,.33)*(.55+L*.9),k*.62);
 vec3 warm=vec3(0.),glow=vec3(0.);
 for(int i=0;i<${N};i++){vec2 d=(p-f[i].xy)*vec2(asp,1.);float r=length(d)*(asp<1.?1.75:1.),z=f[i].z,b=f[i].w;float front=smoothstep(.35,.65,z);
  float s=mix(.055,.185,z);float att=exp(-r/s*1.15)+.30*exp(-r/(s*3.));warm+=vec3(1.45,.94,.40)*att*b*mix(1.-k,1.,front);
  float R=mix(.0016,.0046,z);float veil=mix(1.-k,1.,front);glow+=(vec3(1.,.93,.62)*smoothstep(R*1.5,R*.5,r)*1.3+vec3(1.,.74,.26)*(exp(-r/R*.42)*.75+exp(-r/R*.11)*.16))*b*veil;}
 vec3 x=n+pow(c,vec3(.92))*warm*(asp<1.?.95:1.2);x=mix(x,c*.8,dusk);x+=glow;x*=1.-.42*smoothstep(.5,1.1,length((p-vec2(.6,.55))*vec2(.95,1.)));
 x=mix(x,1.-exp(-(x-.7)/.3)*.3,step(.7,x));vec2 g=floor(p*res);float q=h(g+fract(t)*vec2(61.,37.))+h(g*1.7+fract(t*1.3)*vec2(23.,71.))-1.;o=vec4(x+q*.018,1);}`;
export function createNight(canvas, stage) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false }); if (!gl) return null; const v = stage.v1;
  const sh = (ty, s) => { const x = gl.createShader(ty); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const g = gl.createProgram(); gl.attachShader(g, sh(gl.VERTEX_SHADER, V)); gl.attachShader(g, sh(gl.FRAGMENT_SHADER, F)); gl.bindAttribLocation(g, 0, 'a'); gl.linkProgram(g); if (!gl.getProgramParameter(g, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(g)); gl.useProgram(g);
  const U = {}; for (const k of ['res', 't', 'fc', 'film', 'm', 'f', 'dusk']) U[k] = gl.getUniformLocation(g, k);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 2, 0, 0, 2]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, w] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, w);
  let W = 0, H = 0, T = 0, seen = -1, last = 0, sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, fl = Array.from({ length: N }, (_, i) => ({ a: rnd() * 6.28, b: rnd() * 6.28, x: .06 + .9 * rnd(), y: .12 + .74 * rnd(), z: i < 4 ? .72 : rnd() * .55, s: .5 + rnd() * .7 })), buf = new Float32Array(N * 4);
  const lead = { x: .8, y: .4, vx: 0, vy: 0 }, S = { px: -1, py: -1, held: false, ready: false, calm: false, dusk: 1 };
  function size() { const d = Math.min(devicePixelRatio || 1, innerWidth < 800 ? 1.5 : 1.25), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d); if (w !== W || h !== H) { W = canvas.width = w; H = canvas.height = h; } }
  function draw(dt) {
    size(); if (!W || v.readyState < 2) return; if (v.currentTime !== seen || !S.ready) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v); seen = v.currentTime; } if (!S.calm) T += dt; const k = stage.V.kit, asp = W / H, q = stage.V.q;
    // it hovers over the leaf the kitten reaches for, and darts away when the paw comes; a pointer can lead it anywhere
    const hx = (q[0] - k[0]) / k[2] - .035, hy = (q[1] - k[1]) / k[3] - .075, tx = S.held ? S.px : hx + .040 * Math.sin(T * .9) + .022 * Math.sin(T * 2.3), ty = S.held ? S.py : hy + .034 * Math.sin(T * 1.3 + 1) + .014 * Math.sin(T * 3.1);
    if (!S.calm) { const st = S.held ? 34 : 13, dm = S.held ? 9 : 4.6; lead.vx += ((tx - lead.x) * st - lead.vx * dm) * dt; lead.vy += ((ty - lead.y) * st - lead.vy * dm) * dt; lead.x += lead.vx * dt; lead.y += lead.vy * dt; const c = v.currentTime; if (!S.held) for (const hit of [3.86, 9.65]) if (last < hit && c >= hit && c - hit < .3) { lead.vx += .55; lead.vy -= 1.15; } last = c; }
    fl.forEach((f, i) => { const o = i * 4; if (!i) { buf[o] = lead.x; buf[o + 1] = lead.y; buf[o + 2] = .95; buf[o + 3] = .92 + .08 * Math.sin(T * 5); return; } const w = T * f.s; buf[o] = f.x + .05 * Math.sin(w * .6 + f.a) + .02 * Math.sin(w * 1.7 + f.b); buf[o + 1] = f.y + .045 * Math.sin(w * .5 + f.b) + .02 * Math.cos(w * 1.4 + f.a); buf[o + 2] = f.z; const s = Math.sin(w * .9 + f.a * 3); buf[o + 3] = clamp(s * 1.3 + .35) * (f.z > .6 ? .5 : .62); });
    gl.viewport(0, 0, W, H); gl.uniform2f(U.res, W, H); gl.uniform1f(U.t, T); gl.uniform1f(U.fc, 2 / 3); gl.uniform4f(U.m, ...k); gl.uniform1f(U.dusk, S.dusk); gl.uniform4fv(U.f, buf); gl.drawArrays(gl.TRIANGLES, 0, 3); if (!S.ready) { S.ready = true; canvas.classList.add('on'); }
  }
  const at = e => { const r = canvas.getBoundingClientRect(); S.px = (e.clientX - r.left) / r.width; S.py = (e.clientY - r.top) / r.height; S.held = true; };
  const box = canvas.parentElement; box.addEventListener('pointermove', at, { passive: true }); box.addEventListener('pointerdown', at, { passive: true }); box.addEventListener('pointerleave', () => { S.held = false; }); box.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') setTimeout(() => { S.held = false; }, 2200); });
  return { S, draw };
}
