// One travelling shot on a single WebGL2 canvas: a kitten that plays with the question mark, a cat under a pen light,
// a dog that tilts its head. Every cut goes through something round: the dot, the pupil, and last the window in the price list.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const VERT = `#version 300 es
in vec2 a;out vec2 p;void main(){p=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0,1);}`;
const HEAD = `#version 300 es
precision highp float;precision highp sampler2DArray;in vec2 p;out vec4 o;uniform vec2 res;uniform float t;
float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 grain(vec3 c,float k){vec2 g=floor(p*res);float r=h(g+fract(t)*vec2(61.,37.))+h(g*1.7+fract(t*1.3)*vec2(23.,71.))-1.;return c+r*k;}
`;
// m: film coordinate of the screen's top left corner, and the film size of one screen
const KIT = HEAD + `
uniform sampler2D film,tx,qx;uniform vec4 m,q,hole;uniform vec3 st;uniform vec2 ptr,cam,cz;uniform float fc,intro,zoom,open,plight;
vec2 cl(vec2 u){return clamp(u,vec2(.002,.003),vec2(.998,.997));}
vec3 kit(vec2 u){float uy=u.y>1.?2.-u.y:u.y;u.x=u.x>1.?2.-u.x:abs(u.x);vec3 c=textureLod(film,vec2(cl(u).x,cl(vec2(u.x,uy)).y*fc),0.).rgb;if(u.y<0.)c*=mix(1.,.55,smoothstep(0.,-.6,u.y));c*=1.-.86*smoothstep(.992,1.03,u.y);return c;}
float mat(vec2 u){if(u.y<0.)return 0.;vec2 c=cl(u);return smoothstep(.06,.94,textureLod(film,vec2(c.x*.5,fc+c.y*(1.-fc)),0.).r);}
void main(){
 float asp=res.x/res.y;vec2 s=cz+(p-cz)/zoom;
 vec2 u=m.xy+(s+cam*.35)*m.zw;vec3 c=kit(u);float k=mat(u);
 vec2 sun=vec2(1.12,-.34);vec2 dv=(s-sun)*vec2(asp,1.);float an=atan(dv.x,dv.y);
 float ray=n(vec2(an*7.+3.,t*.10))*n(vec2(an*16.-t*.05,4.))*1.9;ray=smoothstep(.18,.95,ray)*smoothstep(2.3,.2,length(dv));
 // letters hang between the forest and the kitten
 vec2 ts=s-cam*.55;vec2 e=vec2(0.);float id=textureLod(tx,vec2(ts.x,ts.y),0.).g;
 float du=clamp(intro*1.55-id*1.25,0.,1.);float ea=1.-pow(1.-du,4.);
 vec4 T=textureLod(tx,ts-vec2(0.,(1.-ea)*.020),0.);float a=T.r*smoothstep(0.,.45,du)*step(abs(T.g-id),.02);
 float gl=(textureLod(tx,ts,4.5).r*.5+textureLod(tx,ts,6.).r*.6)*smoothstep(.2,1.,intro);
 // the question mark: q = dot centre (screen), height, glyph aspect; st = lean, hop, stretch
 vec2 g=(s-cam*.8-q.xy)*vec2(asp,1.)/q.z;                       // units of glyph height, origin in the dot
 float ln=st.x;vec2 r=mat2(cos(ln),-sin(ln),sin(ln),cos(ln))*g;r.x+=ln*r.y*r.y*.35;r.y/=1.+st.z;
 vec2 qs=vec2(.5+r.x/2.,.75+r.y/2.)+vec2(0.,0.);float stem=(r.y<.12&&abs(r.x)<.98&&r.y>-1.4)?textureLod(qx,qs,0.).r:0.;
 vec2 gd=g-vec2(0.,-st.y);float R=q.w;float dot_=smoothstep(R+.012,R-.012,length(gd));
 float sg=textureLod(qx,vec2(.5+r.x/2.,.75+r.y/2.),5.).r*.8;
 float lit=.90+.16*ray+.10*n(s*vec2(5.,4.)+t*.12);vec3 ink=mix(vec3(1.,.975,.925),vec3(1.,.87,.66),smoothstep(.1,.72,s.y))*lit;
 float qa=smoothstep(.55,.8,intro);
 float under=1.-.26*clamp(gl+sg*qa,0.,1.)*(1.-k);c*=under;
 c=mix(c,ink,a*(1.-k));c=mix(c,ink*1.02,stem*qa*(1.-k));
 vec2 hd=(p-hole.xy)*vec2(asp,1.);float hr=length(hd),HR=hole.z;
 float dk=mix(1.-k,1.,smoothstep(0.,.06,open));c=mix(c,ink*1.03,dot_*qa*dk*(1.-smoothstep(.02,.2,open)));
 vec2 pd=(p-ptr)*vec2(asp,1.);c+=vec3(1.,.72,.34)*ray*(.095+.10*exp(-dot(pd,pd)*7.)*plight)*(1.-k*.75)*(.35+.65*intro);
 c*=1.-.34*smoothstep(.45,1.05,length((p-vec2(.56,.55))*vec2(1.,.92)));
 // the dot opens: next scene lies below this one
 float al=1.;if(open>0.){float w=.0022+HR*.012;float inside=smoothstep(HR+w,HR-w,hr);c=mix(c,ink*1.03,inside*(1.-smoothstep(.0,.35,open)));
  float rim=exp(-pow((hr-HR)/(.004+HR*.03),2.));c=mix(c,vec3(1.,.93,.80),rim*.55*(1.-smoothstep(.55,.95,open)));c*=1.-.55*exp(-max(0.,hr-HR)/(HR*.25+.004))*step(HR,hr)*smoothstep(.05,.3,open);
  al=1.-inside*smoothstep(.0,.30,open);}
 c=grain(c,.022);o=vec4(c*al,al);}`;
const CAT = HEAD + `
uniform sampler2DArray fr;uniform vec4 m,e1,e2,x0;uniform vec3 fi;uniform vec2 lp,R12;uniform float s,s2,on,amb,rev,wide,fade;
// e = pupil centre and radii in film units (height = 1)
vec2 iris(vec2 f,vec4 e,float R,float s){vec2 d=f-e.xy;float r=length(d);if(r>R||r<1e-5)return f;vec2 c=vec2(abs(d.x),d.y)/r;
 float t1=1./sqrt(c.x*c.x/(e.z*e.z)+c.y*c.y/(e.w*e.w));float kx=e.z*.20;float a=pow(c.y/(e.w*.92),2.)*kx;float ln=a>1e-3?(-c.x+sqrt(c.x*c.x+4.*a*kx))/(2.*a):kx/max(c.x,1e-3);
 float t0=s>=0.?mix(t1,ln,s):mix(t1,min(R*.93,t1*1.45),-s);float T=R*.985;float src=r<t0?r*t1/t0:t1+(r-t0)*(T-t1)/max(T-t0,1e-4);return e.xy+d*(src/r);}
float pup(vec2 f,vec4 e,float R,float s){vec2 d=f-e.xy;float r=length(d);vec2 c=vec2(abs(d.x),d.y)/max(r,1e-5);float t1=1./sqrt(c.x*c.x/(e.z*e.z)+c.y*c.y/(e.w*e.w));float t0=mix(t1,min(R*.93,t1*1.45),max(-s,0.));return smoothstep(t0*.98,t0*.80,r);}
vec3 one(vec2 f,float i,float off){vec2 uv=vec2((f.x-off)/wide,f.y);float ins=step(0.,uv.x)*step(uv.x,1.);uv=clamp(uv,vec2(.002),vec2(.998));return textureLod(fr,vec3(uv,i),0.).rgb*ins;}
void main(){float asp=res.x/res.y;vec2 f=m.xy+p*m.zw;
 vec2 g=iris(iris(f,e1,R12.x,s2),e2,R12.y,s2);vec3 c=fi.z<.01?one(g,fi.x,x0.x):mix(one(g,fi.x,x0.x),one(g,fi.y,x0.y),fi.z);
 vec2 d=(p-lp)*vec2(asp,1.);float r2=dot(d,d);vec2 fc=(f-vec2(x0.z,.50))*vec2(1.1,1.);vec2 ld=normalize(vec3(d,.42)).xy;float rel=clamp(1.-dot(normalize(vec3(fc,.55)).xy,ld)*.9,.35,1.5);
 float pool=exp(-r2*2.5)*rel*1.08+exp(-r2*26.)*.26;float L=amb+pool*on;vec3 col=mix(vec3(.74,.70,.56),vec3(1.06,.985,.86),smoothstep(.05,.7,L));
 c=c*c*(.35)+c*.65;c*=col*L*1.12;c=c/(1.+max(vec3(0.),c-.82)*.7);
 for(int i=0;i<2;i++){vec4 e=i==0?e1:e2;vec2 es=(e.xy-m.xy)/m.zw;vec2 gp=e.xy+clamp((lp-es)*vec2(asp,1.)*.05,-.022,.022)+vec2(0.,-.006);float gd=length(f-gp);c+=vec3(1.,.96,.86)*(smoothstep(.0085,.005,gd)*.9+exp(-gd*gd*9000.)*.35)*on*exp(-dot((lp-es)*vec2(asp,1.),(lp-es)*vec2(asp,1.))*2.2);}
 c+=vec3(.016,.016,.008);c*=fade;float al=1.;if(rev>0.)al=1.-max(pup(f,e1,R12.x,s2)*0.,pup(f,e2,R12.y,s2))*rev;
 c=grain(c,.020);o=vec4(c*al,al);}`;
const DOG = HEAD + `
uniform sampler2D film;uniform vec4 m,ring;uniform vec3 paper;uniform float shut,fade;
void main(){float asp=res.x/res.y;vec2 u=m.xy+p*m.zw;vec3 c=textureLod(film,clamp(u,vec2(.002,.004),vec2(.998)),0.).rgb;
 c*=1.-.20*smoothstep(.55,1.15,length((p-vec2(.52,.45))*vec2(.95,1.)))*(1.-shut);c*=fade;c=grain(c,.013);
 if(shut>0.){vec2 d=(p-ring.xy)*vec2(asp,1.);float r=length(d);float w=1.2/res.y;float in_=smoothstep(ring.z+w,ring.z-w,r);
  float sh=exp(-pow(max(0.,length(d-vec2(-.004,.026))-ring.z*.965)/.05,1.))*.20*smoothstep(.6,1.,shut);c=mix(paper*(1.-sh*vec3(.7,.95,1.25)),c,in_);}
 o=vec4(c,1);}`;
const PV = `#version 300 es
in vec4 a;uniform float t,asp,k;uniform vec2 res,ptr;out float al;out float bl;
void main(){float sp=.012+a.w*.02;vec2 q=vec2(fract(a.x+t*sp*.5+.03*sin(t*.35+a.z*40.)),fract(a.y-t*sp+.02*sin(t*.5+a.w*30.)));vec2 d=(q-ptr)*vec2(asp,1.);q+=d/vec2(asp,1.)*exp(-dot(d,d)*26.)*.35;
 bl=a.z;gl_PointSize=mix(2.5,26.,a.z*a.z*a.z)*res.y/900.;al=k*mix(.75,.16,a.z)*(.55+.45*sin(t*(.6+a.w)+a.x*50.))*smoothstep(0.,.12,q.y)*smoothstep(1.,.86,q.y);gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0,1);}`;
const PF = `#version 300 es
precision mediump float;in float al;in float bl;out vec4 o;void main(){float r=length(gl_PointCoord*2.-1.);float a=mix(exp(-r*r*3.5),smoothstep(1.,.82,r)*.8,bl)*al*step(r,1.);o=vec4(vec3(1.,.86,.52)*a,0.);}`;

// pupil centres and radii for every pose, film pixels of 1920 x 1080: far x y rx ry R, near x y rx ry R, left edge of the phone crop
const EYES = [[731,416,47,55,82,1154,422,49,56,86,545],[722,422.8,46.2,55,82,1145,427.2,49,56,86,521],[714,427.5,45.8,55,81.5,1136.2,429.5,49,56,86,506],[704,432.5,45.2,55,80.5,1124.8,430.5,49,56,86,491],[692,437,44.2,54.8,78.8,1111.3,429.8,49,56,86,475],[678,441,42.5,54.5,76.5,1096,427.5,49,56,86,460],[664,445,40.8,54.2,74.2,1080.7,425.2,49,56,86,444],[657,447,40,54,73,1073,424,49,56,86,437],[643.8,449.8,39.2,53.2,70.8,1053.8,424,49,56,86,429],[630.6,452.6,38.4,52.4,68.6,1034.6,424,49,56,86,421],[617.4,455.4,37.6,51.6,66.4,1015.4,424,49,56,86,413],[591,461,36,50,62,977,424,49,56,86,398],[577,460.6,36,49.2,59.6,961.4,422.4,49,56,86,383],[556,460,36,48,56,938,420,49,56,86,360]];
export const T = { d1: [.32, 1.18], cat: [1.05, 2.45], d2: [2.45, 3.25], dog: [3.2, 4.3], shut: [4.3, 5.1], end: 5.5 };

export function createStage({ canvas, reduced, base = './media/' }) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const sh = (ty, s) => { const x = gl.createShader(ty); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const prog = (v, f) => { const g = gl.createProgram(); gl.attachShader(g, sh(gl.VERTEX_SHADER, v)); gl.attachShader(g, sh(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(g, 0, 'a'); gl.linkProgram(g); if (!gl.getProgramParameter(g, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(g)); const u = {}; for (let i = 0, c = gl.getProgramParameter(g, gl.ACTIVE_UNIFORMS); i < c; i++) { const k = gl.getActiveUniform(g, i).name; u[k] = gl.getUniformLocation(g, k); } return { g, u }; };
  const P = { kit: prog(VERT, KIT), cat: prog(VERT, CAT), dog: prog(VERT, DOG), dust: prog(PV, PF) };
  const quad = gl.createVertexArray(); gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 2, 0, 0, 2]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const ND = 54, dust = gl.createVertexArray(); { let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, a = new Float32Array(ND * 4).map(rnd); gl.bindVertexArray(dust); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); }
  const tex = (min = gl.LINEAR) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return x; };
  const up = (x, src, mip) => { gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); if (mip) gl.generateMipmap(gl.TEXTURE_2D); };
  const X = { kit: tex(), tx: tex(gl.LINEAR_MIPMAP_LINEAR), q: tex(gl.LINEAR_MIPMAP_LINEAR), dog: tex(), cat: null };
  const phone = matchMedia('(max-aspect-ratio:3/5)').matches;
  const vid = (src, poster) => { const v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = base + src; v.fresh = false; if ('requestVideoFrameCallback' in v) { const f = () => { v.fresh = true; v.requestVideoFrameCallback(f); }; v.requestVideoFrameCallback(f); } else v.addEventListener('timeupdate', () => { v.fresh = true; }); return v; };
  const A = { u: 0, mx: 0, my: 0, px: .5, py: .4, lx: .3, ly: .3, tlx: .3, tly: .3, touched: 0, intro: 0, lean: 0, vlean: 0, hop: 0, vhop: 0, str: 0, vstr: 0, pose: 0, slit: 0, on: 0, calm: false, ready: false, t: 0 };
  let W = 1, H = 1, asp = 1.6, V = {}, qm = { x: .86, y: .43, h: .34, r: .07 }, lastTap = 0;

  // lettering: red = letters, green = order in which they arrive
  function drawText(lines, font) {
    const c = document.createElement('canvas'), k = Math.min(1, 2048 / Math.max(W, H)); c.width = Math.round(W * k); c.height = Math.round(H * k); const x = c.getContext('2d'); x.scale(k, k); x.fillStyle = '#000'; x.fillRect(0, 0, W, H); let i = 0; const N = lines.reduce((s, l) => s + l.s.length, 0); const d = W / innerWidth;
    for (const l of lines) { x.font = `${l.size * d}px ${font}`; x.textBaseline = 'alphabetic'; let px = l.x * d; for (const ch of l.s) { const w = x.measureText(ch).width; x.globalCompositeOperation = 'source-over'; x.fillStyle = `rgb(0,${Math.round(i / N * 255)},0)`; x.fillRect(px - 4, (l.y - l.size * .95) * d, w + 8, l.size * 1.08 * d); px += w * (l.track || 1); i++; } px = l.x * d; for (const ch of l.s) { const w = x.measureText(ch).width; x.globalCompositeOperation = 'lighter'; x.fillStyle = '#f00'; x.fillText(ch, px, l.y * d); px += w * (l.track || 1); } }
    up(X.tx, c, true);
    // the question mark on its own: stem in the texture, the dot is drawn by the shader so that it can bounce and open
    const S = 512, qc = document.createElement('canvas'); qc.width = qc.height = S; const y = qc.getContext('2d'); y.font = `300px ${font}`; y.fillStyle = '#fff'; const m = y.measureText('?'); y.fillText('?', 100, 380); const im = y.getImageData(0, 0, S, S).data; const row = r => { let a = S, b = -1; for (let i = 0; i < S; i++) if (im[(r * S + i) * 4 + 3] > 127) { a = Math.min(a, i); b = i; } return b < 0 ? null : [a, b]; };
    let top = 0; while (!row(top)) top++; let bot = S - 1; while (!row(bot)) bot--; let gap = bot; while (row(gap)) gap--; let g2 = gap; while (!row(g2)) g2--; const dc = (gap + 1 + bot) / 2, dr = (bot - gap) / 2, mid = row(Math.round(dc)), dx = (mid[0] + mid[1]) / 2, gh = bot - top; qm.r = dr / gh; qm.w = gh;
    const oc = document.createElement('canvas'); oc.width = oc.height = 1024; const z = oc.getContext('2d'); z.fillStyle = '#000'; z.fillRect(0, 0, 1024, 1024); z.save(); z.translate(512, 768); z.scale(512 / gh, 512 / gh); z.beginPath(); z.rect(-S, -S * 2, S * 2, S * 2 - dr - 2); z.clip(); z.font = `300px ${font}`; z.fillStyle = '#fff'; z.fillText('?', 100 - dx, 380 - dc); z.restore(); up(X.q, oc, true);
  }
  // framing -----------------------------------------------------------------
  function frame() {
    asp = W / H; const tall = asp < 1; V.tall = tall;
    if (phone) { const fa = 1120 / 1500; let w = .95, h = w * fa / asp; if (h < 1) { h = 1; w = asp / fa; } const x = tall ? .035 : (1 - w) / 2; V.kit = [x, (tall ? 1.075 : 1) - h, w, h]; V.q = [.825, .478]; }
    else { const fa = 2560 / 1500; let w = asp / fa, h = 1; if (w > 1) { w = 1; h = fa / asp; } V.kit = [Math.min(.05, 1 - w), 1 - h, w, h]; V.q = [.8555, .462]; if (w < .8) V.kit[0] = 1 - w - .02;
      if (tall) { h = 1.14; w = h * asp / fa; const x = clamp(.60 - w * .5, 0, 1 - w); V.kit = [x, 1.01 - h, w, h]; V.q = [x + w * .82, .33]; } }
    qm.h = tall ? .235 : .345; qm.x = (V.q[0] - V.kit[0]) / V.kit[2]; qm.y = (V.q[1] - V.kit[1]) / V.kit[3] - qm.r * qm.h;
    // cat: film units with height 1, wide 1.7778. Desktop puts the face right of the middle, black glass on the left holds the words
    if (tall) { V.catH = .72; V.catS = [.5, .60]; } else { V.catH = Math.max(1, asp / 1.9); V.catS = [clamp(.5 + (asp - 1) * .20, .5, .63), .5]; }
  }
  const catMap = (cx, cy, z, sx, sy) => { const h = 1 / (V.catH * z), w = asp * h; return [cx - sx * w, cy - sy * h, w, h]; };
  // loading -----------------------------------------------------------------
  const v1 = vid(phone ? 'kitten-m.mp4' : 'kitten.mp4'); let v2 = null;
  const arr = async (dir, n, w, h) => { const ims = await Promise.all([...Array(n)].map(async (_, i) => createImageBitmap(await (await fetch(`${base}${dir}/${String(i).padStart(2, '0')}.webp`)).blob()))); const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, x); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, w, h, n); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, gl.CLAMP_TO_EDGE); for (let i = 0; i < n; i++) { gl.bindTexture(gl.TEXTURE_2D_ARRAY, x); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, w, h, 1, gl.RGBA, gl.UNSIGNED_BYTE, ims[i]); ims[i].close(); await new Promise(r => setTimeout(r, 12)); } return x; };
  let more = null; const loadMore = () => more ||= (async () => { X.cat = await arr(phone ? 'cm' : 'c', 14, phone ? 600 : 1440, 810); v2 = vid('dog.mp4'); v2.load(); })().catch(e => { more = null; console.warn(e.message); });
  // drawing -------------------------------------------------------------------
  const use = (k, vao = quad) => { const q = P[k]; gl.useProgram(q.g); gl.bindVertexArray(vao); gl.uniform2f(q.u.res, W, H); gl.uniform1f(q.u.t, A.t); return q.u; };
  const bind = (loc, i, x, ty = gl.TEXTURE_2D) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(ty, x); gl.uniform1i(loc, i); };
  const seq = (f, n) => { const i = Math.floor(clamp(f, 0, n - 1)), j = Math.min(n - 1, i + 1); return [i, j, clamp(f - i)]; };
  function drawKit(o) {
    const u = use('kit'); bind(u.film, 0, X.kit); bind(u.tx, 1, X.tx); bind(u.qx, 2, X.q); const k = V.kit, z = Math.exp(o * o * (3 - 2 * o) * 1.35);
    const dx = qm.x + A.mx * .8 * (1 - o), dy = qm.y + A.my * .8 * (1 - o) - A.hop * qm.h; const cx = mix(dx, .5, ss(.1, .9, o)), cy = mix(dy, .5, ss(.1, .9, o)); const R0 = qm.r * qm.h, Rm = Math.hypot(.5 * asp, .5) * 1.12; const R = R0 * Math.pow(Rm / R0, Math.pow(o, .92));
    gl.uniform1f(u.fc, 2 / 3); gl.uniform4f(u.m, ...k); gl.uniform4f(u.q, qm.x, qm.y, qm.h, qm.r); gl.uniform3f(u.st, A.lean, A.hop, A.str); gl.uniform2f(u.ptr, A.px, A.py); gl.uniform2f(u.cam, A.mx * (1 - o), A.my * (1 - o)); gl.uniform1f(u.intro, A.intro); gl.uniform1f(u.zoom, z); gl.uniform1f(u.plight, 1); gl.uniform1f(u.open, o); gl.uniform4f(u.hole, o > 0 ? cx : dx, o > 0 ? cy : dy, R, 0);
    // the camera moves towards the dot: keep the dot under the hole
    const cz = (d, c) => z > 1.0005 ? clamp(d + (d - c) / (z - 1), -6, 6) : d; gl.uniform2f(u.cz, cz(dx, cx), cz(dy, cy)); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function drawCat(z01, enter) {
    if (!X.cat) { gl.clearColor(.05, .07, .03, 1); return; }
    const [i, j, f] = seq(A.pose, 14), E = EYES[i].map((v, k) => mix(v, EYES[j][k], f)), s = 1 / 1080, off = phone; const u = use('cat'); bind(u.fr, 0, X.cat, gl.TEXTURE_2D_ARRAY);
    const fx = off ? (E[10] + 400) * s : 935 * s, cy0 = off ? .47 : .5, z = Math.exp(Math.pow(z01, 1.25) * 3.35); const base = catMap(fx, cy0, 1, V.catS[0], V.catS[1]); const ex = E[5] * s, ey = E[6] * s, esx = (ex - base[0]) / base[2], esy = (ey - base[1]) / base[3], k = ss(0, .75, z01); const pre = 1 + (1 - enter) * .22; const m = catMap(z01 > 0 ? ex : fx, z01 > 0 ? ey : cy0, z * pre, z01 > 0 ? mix(esx, .5, k) : V.catS[0], z01 > 0 ? mix(esy, .5, k) : V.catS[1]);
    gl.uniform4f(u.m, ...m); gl.uniform4f(u.e1, E[0] * s, E[1] * s, E[2] * s, E[3] * s); gl.uniform4f(u.e2, ex, ey, E[7] * s, E[8] * s); gl.uniform2f(u.R12, E[4] * s, E[9] * s); gl.uniform4f(u.x0, off ? EYES[i][10] * s : 0, off ? EYES[j][10] * s : 0, 940 * s, 0); gl.uniform1f(u.wide, off ? 800 * s : 1920 * s); gl.uniform3f(u.fi, i, j, f);
    gl.uniform2f(u.lp, A.lx, A.ly); gl.uniform1f(u.s2, z01 > 0 ? mix(A.slit, -1, ss(0, .35, z01)) : A.slit); gl.uniform1f(u.on, A.on * (1 - ss(.0, .4, z01) * .75)); gl.uniform1f(u.amb, mix(.20, .92, ss(0, .45, z01))); gl.uniform1f(u.rev, ss(.12, .5, z01)); gl.uniform1f(u.fade, 1); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function drawDog(shut, enter) {
    const u = use('dog'); bind(u.film, 0, X.dog); const fa = 1.6; const tab = V.tall && asp > .6; let w = tab ? .68 : V.tall ? .56 : .90, h = w * fa / asp; if (!V.tall && h > 1) { h = 1; w = asp / fa; } let x = tab ? .085 : V.tall ? .155 : 1 - w, y = V.tall ? .985 - h : (1 - h) * .5;
    // closing: the room draws in to a round window that keeps the face
    const R1 = V.tall ? .195 : Math.min(.395, asp * .238), cx = V.tall ? .5 : .268, cy = V.tall ? .262 : .515, k = ss(0, 1, shut), Rm = Math.hypot(.5 * asp, .55) * 1.25; const R = mix(Rm, R1, 1 - Math.pow(1 - k, 1.6)) * (1 + (shut > .98 ? Math.sin(A.t * 1.05) * .004 : 0));
    const th = 1 / (R1 * 2) * .84, tw = th * asp / fa, fx = .425, fy = .50, mx0 = fx - cx * tw, my0 = fy - cy * th; 
    // seen through the pupil first: close on the face, then the camera steps back
    if (enter < 1) { const e = 1 + (1 - enter) * (V.tall ? .95 : .42), b = 1 - enter; w /= e; h /= e; x = clamp(mix(x + w * .5 * (e - 1), .425 - w * .5, b), 0, 1 - w); y = Math.min(mix(y + h * .5 * (e - 1), .43 - h * .5, b), .992 - h); }
    const mw = mix(w, tw, k), mh = mix(h, th, k), px = mix(x, mx0, k), py = shut > 0 ? Math.min(mix(y, my0, k), .992 - Math.min(1, mix(.5, cy, k) + R) * mh) : y;
    gl.uniform4f(u.m, px, py, mw, mh); gl.uniform4f(u.ring, mix(.5, cx, k), mix(.5, cy, k), R, 0); gl.uniform3f(u.paper, 252 / 255, 244 / 255, 229 / 255); gl.uniform1f(u.shut, shut); gl.uniform1f(u.fade, mix(.82, 1, ss(.1, .7, enter))); gl.drawArrays(gl.TRIANGLES, 0, 3); A.ring = [cx, cy, R1]; A.shut = shut;
  }
  const kickQ = f => { A.vlean += f * 5.2; A.vhop += Math.abs(f) * 1.25; A.vstr -= Math.abs(f) * 2.4; };
  function physics(dt) {
    dt = Math.min(dt, .034); for (let i = 0; i < 2; i++) { const d = dt / 2; A.vlean += (-A.lean * 74 - A.vlean * 2.6) * d; A.lean += A.vlean * d; A.vstr += (-A.str * 190 - A.vstr * 7) * d; A.str += A.vstr * d; A.vhop -= 5.2 * d; A.hop += A.vhop * d; if (A.hop < 0) { A.hop = 0; if (A.vhop < -.18) { A.vstr -= 1.1 * Math.min(1, -A.vhop); A.vhop *= -.42; } else A.vhop = 0; } } A.lean = clamp(A.lean, -.6, .6);
  }
  function tick(dt) {
    if (!A.calm) A.t += dt; const e = 1 - Math.exp(-dt * 5), e2 = 1 - Math.exp(-dt * 9); A.mx += ((A.touched ? (.5 - A.px) : 0) * .020 - A.mx) * e; A.my += ((A.touched ? (.5 - A.py) : 0) * .014 - A.my) * e;
    if (!A.calm) { physics(dt); const c = v1.currentTime; if (A.u < .5 && A.intro > .9) for (const k of [3.93, 9.72]) if (lastTap < k && c >= k && c - k < .3) kickQ(k < 5 ? -.55 : .5); lastTap = c; }
    // pen light: the pointer holds it, otherwise it wanders from eye to eye
    if (!A.lightHeld) { const s = A.t * .55; A.tlx = V.catS[0] + (V.tall ? .30 : .20) * Math.sin(s); A.tly = (V.tall ? .52 : .40) + .10 * Math.sin(s * 1.7 + 1); } else { A.tlx = A.px; A.tly = A.py; }
    A.lx += (A.tlx - A.lx) * e2; A.ly += (A.tly - A.ly) * e2; const inCat = ss(.45, .8, A.u) * (1 - ss(2.5, 2.8, A.u)); A.on += (inCat - A.on) * e;
    const want = clamp((V.catS[0] - .02 - A.lx) / (V.tall ? .42 : .34)) * 13; A.pose += (Math.round(want) - A.pose) * (1 - Math.exp(-dt * 6.5)); if (Math.abs(A.pose - Math.round(A.pose)) < .04) A.pose = Math.round(A.pose);
    { const i = Math.round(clamp(A.pose, 0, 13)), E = EYES[i], fx = phone ? E[10] + 400 : 935, b = catMap(fx / 1080, phone ? .47 : .5, 1, ...V.catS), d = k => Math.hypot(((E[k] / 1080 - b[0]) / b[2] - A.lx) * asp, (E[k + 1] / 1080 - b[1]) / b[3] - A.ly); const near = Math.min(d(0), d(5)), g = ss(V.tall ? .22 : .30, .07, near) * A.on; A.slit += (g - A.slit) * (1 - Math.exp(-dt * (g > A.slit ? 7 : 1.9))); }
  }
  function render() {
    const u = A.u; gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.clearColor(.05, .07, .03, 1); gl.clear(gl.COLOR_BUFFER_BIT); if (v1.fresh && u < T.d1[1] && v1.readyState > 1) { up(X.kit, v1); v1.fresh = false; A.ready = A.kitReady = true; } if (u >= T.d1[1]) A.ready = true; if (v2 && v2.fresh && v2.readyState > 1) { up(X.dog, v2); v2.fresh = false; A.dogReady = true; }
    const pr = ([a, b]) => clamp((u - a) / (b - a)), o1 = pr(T.d1), o2 = pr(T.d2), sh_ = pr(T.shut); const on = () => { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); };
    if (u >= T.d2[0] && A.dogReady) { drawDog(sh_, ss(.25, 1, o2)); on(); }
    if (o1 > 0 && o2 < 1) { drawCat(o2, ss(.2, 1, o1)); on(); }
    if (o1 < 1 && A.kitReady) { drawKit(o1); on(); }
    if (u < 1) { const q = use('dust', dust); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform1f(q.asp, asp); gl.uniform1f(q.k, .62 * A.intro * (1 - ss(.05, .55, o1))); gl.uniform2f(q.ptr, A.px, A.py); gl.drawArrays(gl.POINTS, 0, ND); }
  }
  function size() { const d = Math.min(devicePixelRatio || 1, innerWidth < 800 ? 1.75 : 1.4), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d); if (w === W && h === H) return false; W = canvas.width = w; H = canvas.height = h; frame(); return true; }
  function play() { const u = A.u; const go = (v, y) => { if (!v) return; if (y && !A.calm) { if (v.paused) v.play().catch(() => {}); } else if (!v.paused) v.pause(); }; go(v1, u < T.d1[1] || A.night); if (v2 && u > T.d2[0] + .25 && !A.met && v2.readyState > 1) { A.met = 1; v2.currentTime = .4; } go(v2, u > T.d2[0] - .3 && !A.off); }
  size();
  return { A, V, qm, size, drawText, tick, render, play, loadMore, kickQ, get dogReady() { return A.dogReady; }, get catReady() { return !!X.cat; }, gl, v1, tall: () => V.tall };
}
