// 강 그림에 빛을 섞는 화면. 저녁 빛, 밤빛, 악기마다 켜지는 등을 따로 찍어 두고 여기서 더합니다. 물은 이 자리에서 흔들립니다.
export const calm = { on: matchMedia('(prefers-reduced-motion:reduce)').matches || (() => { try { return sessionStorage.getItem('bam-calm') === '1'; } catch {} })(), subs: [], set(v) { calm.on = v; try { sessionStorage.setItem('bam-calm', v ? '1' : '0'); } catch {} calm.subs.forEach(f => f(v)); } };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const VS = `#version 300 es
in vec2 p; out vec2 q; void main(){ q=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;
const FS = `#version 300 es
precision highp float; in vec2 q; out vec4 o;
uniform sampler2D D,N,A,B; uniform vec4 V; uniform vec3 C; uniform float T,K,X,Y,F,G; uniform float L[5]; uniform vec4 R[8]; uniform vec3 S[5]; uniform vec2 P; uniform float Z;
// 저장할 때 접은 밝기를 편다
vec3 un(vec3 c){ return c*c*c*4.; } float ul(float c){ return c*c*c*8.; }
vec3 agx(vec3 c){
  c=mat3(.6274,.0691,.0164,.3293,.9195,.0880,.0433,.0113,.8956)*c;
  c=mat3(.856627153315983,.137318972929847,.11189821299995,.0951212405381588,.761241990602591,.0767994186031903,.0482516061458583,.101439036467562,.811302368396859)*c;
  c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.); vec3 x2=c*c,x4=x2*x2; c=15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232;
  c=pow(max(c,0.),vec3(1.16)); float l=dot(c,vec3(.2126,.7152,.0722)); c=l+1.16*(c-l);
  c=mat3(1.1271005818144368,-.1413297634984383,-.14132976349843826,-.11060664309660323,1.157823702216272,-.11060664309660294,-.016493938717834573,-.016493938717834257,1.2519364065950405)*c;
  c=pow(max(c,0.),vec3(2.2)); c=mat3(1.6605,-.1246,-.0182,-.5876,1.1329,-.1006,-.0728,-.0083,1.1187)*c; c=clamp(c,0.,1.); return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); }
float h(vec2 p){ vec3 a=fract(vec3(p.xyx)*.1031); a+=dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); }
float wv(vec2 w,float t){ return sin(w.x*.9+w.y*.55+t*.9)*.5+sin(-w.x*1.7+w.y*1.9+t*1.3)*.28+sin(w.x*3.4+w.y*3.1-t*1.9)*.16+sin(-w.x*5.9+w.y*6.3+t*2.6)*.10; }
#ifdef TWO
#define WM(c) texture(B,c).b
#else
#define WM(c) texture(A,c).b
#endif
vec3 tint(float l,vec3 s){ return l*mix(s*vec3(1.12,.74,.55),mix(s,vec3(1.,.72,.42),.45),smoothstep(.02,1.6,l)); }
vec3 pic(vec2 u){ vec3 d=un(texture(D,u).rgb);
#ifdef TWO
  d=mix(d,un(texture(N,u).rgb),K);
#endif
  return d; }
vec3 lamps(vec2 u,float b){ vec3 a=texture(A,u,b).rgb,c=vec3(0.);
#ifdef TWO
  vec3 e=texture(B,u,b).rgb; c+=tint(ul(a.r)*L[0],S[0])+tint(ul(a.g)*L[1],S[1])+tint(ul(a.b)*L[2],S[2])+tint(ul(e.r)*L[3],S[3])+tint(ul(e.g)*L[4],S[4]);
#else
  c+=tint(ul(a.r)*L[0],S[0])+tint(ul(a.g)*L[1],S[1]);
#endif
  return c; }
void main(){
  vec2 u=V.xy+q*V.zw; float dy=C.x-u.y, m=WM(vec2(u.x,1.-u.y)); vec2 k=u; float gl=0.,wk=1.;
  if(m>.75&&dy>.002){ // 물
    float z=C.y/dy; vec2 w=vec2((u.x-C.z)*z*X,z); float n=wv(w,T)*Z; 
    for(int i=0;i<8;i++){ if(R[i].w<=0.) continue; float a=T-R[i].z; if(a>6.) continue; float r=distance(w,R[i].xy),f=r-a*2.6; n+=R[i].w*sin(f*5.)*exp(-f*f*1.1)*exp(-a*.75)*2.6*smoothstep(0.,.25,a); }
    float s=clamp(dy*5.,.0,1.); vec2 e=u+vec2(n*.0035,n*.0125)*s; e.y=abs(e.y); e.x=1.-abs(1.-abs(e.x)); wk=smoothstep(.70,.98,WM(vec2(e.x,1.-e.y)))*smoothstep(.75,.99,m); k=e; gl=n*s*wk;
  } else if(m>.25&&m<.75&&Z>0.&&dy<0.){ // 구름은 아주 천천히 흐른다
    float a=fract(T/46.),b=fract(a+.5); vec2 e=u+vec2((a-.5)*.030,0.),g=u+vec2((b-.5)*.030,0.); vec3 c1=pic(vec2(e.x,1.-e.y)),c2=pic(vec2(g.x,1.-g.y)),c0=pic(vec2(u.x,1.-u.y));
    float m1=WM(vec2(e.x,1.-e.y)),m2=WM(vec2(g.x,1.-g.y)); if(abs(m1-.5)>.05) c1=c0; if(abs(m2-.5)>.05) c2=c0; vec3 c=mix(c1,c2,abs(a-.5)*2.); float st=0.;
#ifdef TWO
    vec2 sg=floor(vec2(u.x*X,u.y)*420.); float r=h(sg); vec2 sf=fract(vec2(u.x*X,u.y)*420.)-.5; if(r>.9965) st=exp(-dot(sf,sf)*26.)*(.35+.65*sin(T*(.6+r*3.)+r*900.)*.5+.3)*smoothstep(C.x+.06,C.x+.4,u.y)*K*K*.34*fract(r*771.);
#endif
    c+=vec3(.8,.9,1.)*st; c+=lamps(vec2(u.x,1.-u.y),5.)*.05; c=agx(c*G); c+=(h(gl_FragCoord.xy+fract(T)*61.)-.5)*.018; o=vec4(c*F,1.)*1.; o.a=1.; return; }
  vec2 t=vec2(k.x,1.-k.y); vec3 c=pic(t),l0=lamps(t,0.); if(wk<1.){ vec2 t0=vec2(u.x,1.-u.y); c=mix(pic(t0),c,wk); l0=mix(lamps(t0,0.),l0,wk); } c*=1.+gl*.10; c+=l0*(1.+gl*.5); c+=(lamps(t,4.)*.05+lamps(t,6.)*.05);
  c=agx(c*G); c+=(h(gl_FragCoord.xy+fract(T)*61.)-.5)*.018; o=vec4(c*F,1.);
}`;
const img = async s => { const r = await fetch(s, { priority: 'low' }); if (!r.ok) throw new Error(s); return createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); };
export class River {
  /** o: { day, night, la, lb, size:[w,h], hor, hf, cx, asp, tint:[...] }  files are relative to the page */
  constructor(host, o) { this.host = host; this.o = o; this.t = 0; this.night = 0; this.lv = [0, 0, 0, 0, 0]; this.to = [0, 0, 0, 0, 0]; this.fade = 1; this.exp = o.exp ?? 1; this.view = { x: .5, y: .5, s: 1 }; this.rings = Array.from({ length: 8 }, () => [0, 0, 0, 0]); this.ri = 0; this.on = false; this.tick = null; }
  async init() {
    const c = this.c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); const gl = this.gl = c.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' }); if (!gl) return false;
    const o = this.o, two = !!o.night, im = await Promise.all([o.day, o.la, ...(two ? [o.night, o.lb] : [])].map(img));
    const par = gl.getExtension('KHR_parallel_shader_compile'), nap = ms => new Promise(f => setTimeout(f, ms)), sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, pr = this.pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); const fs = sh(gl.FRAGMENT_SHADER, two ? FS.replace('es\n', 'es\n#define TWO\n') : FS); gl.attachShader(pr, fs); gl.linkProgram(pr); gl.flush();
    // 그늘에서 엮는 동안 화면을 붙잡지 않는다. 그사이에는 정지 그림이 보인다
    if (par) while (!gl.getProgramParameter(pr, par.COMPLETION_STATUS_KHR)) { await nap(30); if (gl.isContextLost()) return false; } else await nap(0);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn(gl.getShaderInfoLog(fs)); return false; }
    gl.useProgram(pr); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    const U = this.U = new Proxy({}, { get: (t, k) => t[k] ??= gl.getUniformLocation(pr, k) }); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    for (const [i, m] of im.entries()) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, m); m.close(); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); const mip = i === 1 || i === 3; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.flush(); await new Promise(f => { requestAnimationFrame(f); setTimeout(f, 120); }); }
    gl.uniform1i(U.D, 0); gl.uniform1i(U.A, 1); if (two) { gl.uniform1i(U.N, 2); gl.uniform1i(U.B, 3); }
    const W = [1, .56, .19], RO = [1, .44, .20]; gl.uniform3fv(U['S[0]'], new Float32Array((o.tint || [W, W, W, RO, W]).flat())); gl.uniform3f(U.C, o.hor, o.hf, o.cx ?? .5); gl.uniform1f(U.X, o.asp);
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.dead = true; c.remove(); });
    this.size(); new ResizeObserver(() => this.size()).observe(this.host); new IntersectionObserver(e => { this.vis = e.at(-1).isIntersecting; this.run(); }, { rootMargin: '5%' }).observe(this.host); document.addEventListener('visibilitychange', () => this.run()); calm.subs.push(() => { this.dirty = true; this.run(); });
    this.draw(0); gl.flush(); await nap(60); this.host.append(c); this.ready = true; requestAnimationFrame(() => c.classList.add('on')); return true;
  }
  size() { const r = this.host.getBoundingClientRect(), w = r.width || 1, h = r.height || 1, d = Math.min(devicePixelRatio || 1, 1.75, Math.sqrt(2.6e6 / (w * h))) * (this.q || 1); this.w = w; this.h = h; this.c.width = Math.round(w * d); this.c.height = Math.round(h * d); this.dirty = true; if (!this.on) this.draw(0); }
  /** image coordinates (0..1, y up) of a point on the screen, and back */
  box() { const a = this.w / this.h, v = this.view, A = this.o.asp; let w, h; if (a > A) { w = 1; h = A / a; } else { h = 1; w = a / A; } w /= v.s; h /= v.s; const fx = this.o.fx ?? .5, fy = this.o.fy ?? .5; const k = clamp(v.s - 1), X = mix(fx * (1 - w), v.x - w / 2, k), Y = mix((1 - fy) * (1 - h), v.y - h / 2, k); return [clamp(X, 0, 1 - w), clamp(Y, 0, 1 - h), w, h]; }
  toImg(x, y) { const b = this.box(); return [b[0] + x / this.w * b[2], b[1] + (1 - y / this.h) * b[3]]; }
  toScr(u, v) { const b = this.box(); return [(u - b[0]) / b[2] * this.w, (1 - (v - b[1]) / b[3]) * this.h]; }
  world(u, v) { const o = this.o, dy = o.hor - v; if (dy < .004) return null; const z = o.hf / dy; return [(u - (o.cx ?? .5)) * z * o.asp, z]; }
  ring(w, s = .5) { if (!w || calm.on) return; const r = this.rings[this.ri = (this.ri + 1) % 8]; r[0] = w[0]; r[1] = w[1]; r[2] = this.t; r[3] = s; }
  touch(el = this.host) { let lx = 0, ly = 0; el.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = this.host.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (Math.hypot(x - lx, y - ly) < 54) return; lx = x; ly = y; this.ring(this.world(...this.toImg(x, y)), .34); }, { passive: true }); }
  run() { const go = this.ready && this.vis && !this.hold && !document.hidden && !this.dead; if (go && !this.on) { this.on = true; let last = performance.now(), slow = 0, n = 0; const f = now => { if (!(this.vis && !this.hold && !document.hidden && !this.dead)) { this.on = false; return; } const dt = Math.min(.05, (now - last) / 1000); if (++n > 40 && n < 400) { slow = slow * .95 + (now - last) * .05; if (slow > 27 && (this.q || 1) > .55) { this.q = (this.q || 1) * .84; slow = 16; n = 20; this.size(); } } last = now; this.tick?.(dt, this); const moving = this.lv.some((v, i) => Math.abs(v - this.to[i]) > .002); if (!calm.on || this.dirty || moving) this.draw(dt); requestAnimationFrame(f); }; requestAnimationFrame(f); } }
  draw(dt) { const gl = this.gl, U = this.U; if (!gl || this.dead) return; if (!calm.on) this.t += dt; for (let i = 0; i < 5; i++) { const a = this.lv[i], b = this.to[i]; this.lv[i] = dt ? a + (b - a) * (1 - Math.exp(-dt * (b > a ? 16 : 3.6))) : b; } gl.viewport(0, 0, this.c.width, this.c.height); gl.useProgram(this.pr); gl.uniform4f(U.V, ...this.box()); gl.uniform1f(U.T, this.t); gl.uniform1f(U.K, this.night); gl.uniform1f(U.F, this.fade); gl.uniform1f(U.G, this.exp); gl.uniform1f(U.Z, calm.on ? 0 : 1); gl.uniform1fv(U['L[0]'], this.lv); gl.uniform4fv(U['R[0]'], this.rings.flat()); gl.drawArrays(gl.TRIANGLES, 0, 3); this.dirty = false; }
}
