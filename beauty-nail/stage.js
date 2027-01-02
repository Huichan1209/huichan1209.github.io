export const mobile = matchMedia('(max-width:699px)').matches;
const VS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v=p*.5+.5; gl_Position=vec4(p,0,1); }`;
const LIB = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform vec2 R; uniform float T; uniform vec2 M;
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+17.1; a*=.5; } return s; }
vec3 spec(float t){ return .5+.5*cos(6.2832*(t+vec3(0.,.33,.67))); }
vec3 wall(vec2 q){                       // pearl: aqua from the left, lilac from the right, a pool of light in the middle
  vec3 c=mix(vec3(.735,.862,.900),vec3(.905,.895,.945),smoothstep(-.85,.12,q.x*.8+q.y*.35));
  c=mix(c,vec3(.800,.755,.905),smoothstep(-.02,1.0,q.x*.85-q.y*.30));
  c=mix(c,vec3(.965,.955,.975),.80*exp(-2.4*dot(q-vec2(0.,.05),(q-vec2(0.,.05))*vec2(.75,1.25))));
  return c; }
float ray(vec2 q,float k){               // light thrown through the glass, fanned out from the flower
  vec2 d=q-vec2(.02+M.x*.03,-.62); float r=length(d), a=atan(d.x,d.y);
  float w=fbm(vec2(a*2.2+k*.05,r*1.4-T*.015))*1.5;
  float n=vn(vec2(a*5.5+w*1.6+k*.09,r*1.15+w-T*.03));
  float e=1.-abs(n*2.-1.); e=pow(e,7.);
  return e*smoothstep(.35,.95,r)*smoothstep(2.0,.9,r); }
vec3 dither(vec3 c){ return c+(h21(gl_FragCoord.xy+fract(T)*61.)-.5)*.018; }
`;
const HERO = LIB + `
uniform sampler2D V,S,X; uniform vec4 F; uniform float K,HAS,IN,ZO,NI,W,FL;  // F: flower rect in uv (x,y,w,h), K: film -> still
vec3 nightw(vec2 q){ vec3 c=mix(vec3(.055,.040,.125),vec3(.115,.075,.225),smoothstep(-.6,.5,-q.y+q.x*.25)); vec2 m=(q-vec2(.03,-.16))*vec2(.8,1.); float r=length(m);
  c+=(vec3(.36,.30,.62)*exp(-3.4*r)*.40+vec3(.10,.20,.28)*exp(-3.*length(q-vec2(.8,-.3)))*.6)*FL; return c; }
vec4 flower(vec2 f){ if(f.x<0.||f.x>1.||f.y<0.||f.y>1.) return vec4(0);
  vec4 s=texture(S,vec2(f.x,f.y)); if(HAS<.5) return s*vec4(1,1,1,1.);
  vec3 c=texture(V,vec2(f.x,.5+f.y*.5)).rgb; float a=texture(V,vec2(f.x,f.y*.5*.998+.0005)).r; a=clamp((a-.02)/.96,0.,1.)*smoothstep(.998,.972,f.y);
  return mix(vec4(c,a),s,K); }
uniform vec4 G[3];
vec4 glyph(vec2 p){ for(int i=0;i<3;i++){ vec2 u=(p-G[i].xy)/G[i].zw; if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.) return texture(X,vec2((u.x*.998+.001+float(i))/3.,u.y)); } return vec4(0); }
float IN2(vec2 p){ return smoothstep(0.,.35,IN*1.6-p.x*.55-.15); }
vec3 chrome(vec3 N,vec2 p,vec2 q){           // thin lacquer line, one band of colour slides along it
  vec3 c=mix(vec3(.205,.145,.33),vec3(.17,.31,.41),smoothstep(-.75,.75,q.x+q.y*.4));
  float b=q.x*.9+q.y*.5-M.x*1.1-.35*sin(T*.22); float w=exp(-22.*b*b);
  c=mix(c,mix(vec3(.60,.47,.86),vec3(.30,.66,.74),smoothstep(-.12,.12,b)),w*.85);
  return c+.10*smoothstep(.2,.9,N.y); }
void main(){
  vec2 as=vec2(R.x/R.y,1.); vec2 pc=F.xy+F.zw*vec2(.5475,.4085); vec2 w=pc+(v-pc)/ZO+(vec2(.5)-pc)*(1.-1./ZO)*0.; w=mix(v,w,1.);
  vec2 q0=(v-.5)*as, q=(w-.5)*as;
  vec3 c=wall(q); if(NI>0.) c=mix(c,nightw(q0),NI);
  c+=vec3(ray(q,-1.),ray(q,0.),ray(q,1.))*vec3(.15,.14,.18)*IN*(1.-NI*.8)*mix(1.,FL,NI);
  vec2 f=(w-F.xy)/F.zw; f+=(M*vec2(.006,.003))*smoothstep(0.,1.,f.y);
  vec4 g=flower(f); vec2 px=vec2(1.5)/vec2(1600.,1080.);
  const vec3 Y=vec3(.3,.5,.2); float l=dot(g.rgb,Y); vec2 p1=px*7., p2=px*15.; float lx=dot(flower(f+vec2(p1.x,0)).rgb-flower(f-vec2(p1.x,0)).rgb,Y)+dot(flower(f+vec2(p2.x,p1.y)).rgb-flower(f-vec2(p2.x,p1.y)).rgb,Y), ly=dot(flower(f+vec2(0,p1.y)).rgb-flower(f-vec2(0,p1.y)).rgb,Y)+dot(flower(f+vec2(-p1.x,p2.y)).rgb-flower(f-vec2(-p1.x,p2.y)).rgb,Y);
  { vec3 e=vec3(px*30.,0.); vec2 s=vec2(dot(textureLod(S,f+e.xz,4.6).rgb-textureLod(S,f-e.xz,4.6).rgb,Y),dot(textureLod(S,f+e.zy,4.6).rgb-textureLod(S,f-e.zy,4.6).rgb,Y))*1.5; lx=mix(lx,s.x,K); ly=mix(ly,s.y,K); } vec2 bend=vec2(lx,ly)*g.a*g.a*.013;
  vec2 tv=w+bend; float ca=.0016*g.a;
  float sh=textureLod(S,f+vec2(-.02,.03),6.2).a; c*=mix(vec3(1.),vec3(.865,.85,.92),sh*.55);
  vec4 n=glyph(tv); if(g.a>.05){ vec2 z=vec2(0.,.0022)*g.a; n=(n*2.+glyph(tv+z)+glyph(tv-z)+glyph(tv+z*2.)+glyph(tv-z*2.))/6.; } if(n.a>.002){ vec3 N=normalize(n.rgb*2.-1.); vec3 k=chrome(N,tv,q); c=mix(c-vec3(.10,.11,.07)*0.,k,n.a*IN2(tv)*(1.-NI)); }
  // the film of light on the glass turns with the pointer
  float ph=fbm(f*3.+M*.5+T*.02)*1.4+M.x*.35;
  vec3 ir=spec(ph+l*.9); float edge=smoothstep(.25,.75,l)*(1.-smoothstep(.9,1.,l));
  float sat=max(g.r,max(g.g,g.b))-min(g.r,min(g.g,g.b)); vec3 gc=g.rgb; gc=mix(gc,gc*(.72+.56*ir),.5*edge*smoothstep(.04,.22,sat));
  float hl=smoothstep(.80,.99,l); vec2 lp=vec2(.5+M.x*.35,.62+M.y*.25);
  gc+=hl*.12*exp(-5.*dot(f-lp,f-lp));
  if(NI>0.){ float gl=dot(gc,vec3(.3,.5,.2)); vec3 nc=mix(vec3(gl),gc,.8); nc=pow(nc,vec3(1.95))*vec3(.84,.90,1.30)+vec3(.035,.03,.09)+(.09*ir+vec3(.10,.10,.18))*edge; gc=mix(gc,nc,NI); g.a*=mix(1.,smoothstep(0.,.30,f.y+max(0.,.1-F.y)*9.),NI); }
  c=mix(c,gc,g.a*mix(1.,.93*FL,NI));
  // the pearl opens into the next picture
  vec2 e=(f-vec2(.5475,.4085))*vec2(1600.,1080.)/132.; float pr=length(e); vec3 milk=vec3(.945,.941,.961);
  c=mix(c,milk+.05*exp(-3.*length(q0-vec2(.1,-.05))),smoothstep(1.5,5.,ZO)*(1.-smoothstep(.86,1.04+ZO*.02,pr)));
  c=mix(c,milk,W);
  o=vec4(dither(c),1);
}`;

const FLOWER = LIB + `
uniform sampler2D A,B,N; uniform vec2 C,NP; uniform float E,RO,MX,EA,EB,GR,NE,NW,WH,DK;
vec4 sm(sampler2D t,vec2 p,float e){ return texture(t,p/(2.*e)+.5); }
void main(){
  vec2 q=(v-.5)*vec2(R.x/R.y,1.); vec2 p=(q-C+M*vec2(-.006,-.006))*2.*E; float s=sin(RO),k=cos(RO); p=mat2(k,-s,s,k)*p;
  vec4 a=sm(A,p,EA); a.a=clamp((a.a-.02)/.98,0.,1.); vec3 c=a.rgb;
  if(MX>0.){ vec4 b=sm(B,p/GR,EB); c=mix(c,b.rgb,smoothstep(0.,.35,MX)); c=mix(c,a.rgb,a.a*(1.-smoothstep(.72,1.,MX))); }
  if(NW>0.){ vec2 u=(p-NP)/(2.*NE); vec2 z=smoothstep(vec2(.5),vec2(.40),abs(u)); c=mix(c,texture(N,u+.5).rgb,z.x*z.y*NW); }
  float l=dot(c,vec3(.3,.5,.2)); vec2 d=q-M*vec2(.5*R.x/R.y,.5); c+=smoothstep(.82,.99,l)*.06*exp(-7.*dot(d,d));
  c*=mix(vec3(1.),wall(q)/vec3(.945,.941,.961),.80); float bg=smoothstep(.60,.80,l); c+=vec3(ray(q,-1.),ray(q,0.),ray(q,1.))*vec3(.13,.12,.16)*mix(.16,1.,bg)*(1.-.8*smoothstep(1.3,.9,length(p)));
  c=mix(c,mix(vec3(.018,.012,.050),vec3(.070,.046,.155),v.y),DK); c=mix(c,vec3(.945,.941,.961),WH);
  o=vec4(dither(c),1);
}`;
const SKY = LIB + `
uniform float LI; uniform vec2 MS;
void main(){ vec2 q=(v-.5)*vec2(R.x/R.y,1.); vec3 c=mix(vec3(.018,.012,.050),vec3(.070,.046,.155),smoothstep(-.6,.6,q.y-.2*q.x));
  c+=vec3(.26,.22,.52)*exp(-3.2*length((q-MS)*vec2(.8,1.)))*.55*LI; c+=vec3(.03,.09,.14)*fbm(q*1.6+T*.02)*.7*LI; o=vec4(dither(c),1); }`;
/* the big nail is a real surface, so its light can follow the magnet */
const NVS = `#version 300 es
in vec3 p; in vec3 n; uniform mat4 PM; uniform mat3 NM; out vec3 nn; out vec2 vp;
void main(){ nn=NM*n; vp=p.xy; gl_Position=PM*vec4(p,1); }`;
const NAIL = LIB.replace('in vec2 v;','in vec3 nn; in vec2 vp;') + `
uniform vec2 MC; uniform float PH,LI,FU,MR;
vec2 h22(vec2 p){ vec3 a=fract(p.xyx*vec3(123.34,234.34,345.65)); a+=dot(a,a+34.45); return fract(vec2(a.x*a.y,a.y*a.z)); }
vec3 flakes(vec2 P,vec3 n,vec3 h,float sc){ vec2 g=P*sc, i=floor(g); vec3 r=vec3(0);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 j=i+vec2(x,y),w=h22(j); float d=length(g-j-w); vec2 t=h22(j+7.7)*2.-1.; vec3 m=normalize(n+vec3(t*.6,0.)); float s=pow(max(dot(m,h),0.),30.); r+=s*smoothstep(.60,.05,d)*mix(vec3(.86,.84,1.),.45+.9*spec(w.x*.55+.42),.55); }
  return r; }
void main(){
  vec3 n=normalize(nn); vec2 q=(gl_FragCoord.xy/R-.5)*vec2(R.x/R.y,1.); float s0=sin(-.5236),c0=cos(-.5236); vec2 W=mat2(c0,s0,-s0,c0)*(vp-vec2(0.,.95));
  vec3 r=vec3(2.*n.z*n.xy,2.*n.z*n.z-1.); float fr=pow(1.-clamp(n.z,0.,1.),3.2);
  vec3 b=mix(vec3(.022,.016,.070),vec3(.060,.040,.165),smoothstep(-.6,1.,W.y+W.x*.4)); b+=vec3(.05,.08,.20)*pow(max(n.z,0.),3.)*.5;
  vec2 z=(W-MC)*vec2(1.,.50); float d1=length(z)-MR; vec2 of=normalize(vec2(-.80,.62))*(PH*2.12*MR); float d2=length(z-of)-MR*1.04;
  float disc=smoothstep(.018,-.03,d1), lit=mix(smoothstep(-.012,.075,d2),1.,smoothstep(.88,1.,PH)), cres=disc*lit;
  float halo=(exp(-9.*max(d1,0.))*.30+exp(-2.6*length(z))*.20)*mix(.55,1.,smoothstep(-.5,.6,dot(normalize(z+1e-4),-normalize(of))));
  vec3 h=normalize(vec3(M.x*.3-z.x*.6,M.y*.3-z.y*.6+.30,1.)); vec3 fl=flakes(vp,n,h,95.)*.8+flakes(vp+3.1,n,h,210.)*1.1+flakes(vp+7.7,n,h,330.)*1.1;
  vec3 tone=mix(vec3(.34,.50,1.),vec3(.95,.96,1.),cres); tone=mix(tone,vec3(.74,.55,1.),smoothstep(.12,.75,length(z-vec2(-.15,.12)))*(1.-cres*.7));
  float rimg=smoothstep(-.085,.0,d1)*disc; b+=tone*(cres*(.20+.16*rimg+fl*.62)+halo*(.10+fl*1.0))*LI+fl*.05+disc*vec3(.035,.030,.10)*LI;
  vec2 w=mat2(.93,.36,-.36,.93)*(r.xy-vec2(-.60+M.x*.10,.50+M.y*.08)); float win=smoothstep(.09,-.03,abs(w.x)-.13)*smoothstep(.09,-.03,abs(w.y)-.30);
  b+=vec3(.80,.84,1.)*win*.34; b+=mix(vec3(.46,.38,.98),vec3(.40,.82,1.),smoothstep(-.3,.8,q.x))*fr*1.25;
  b+=vec3(.75,.74,.95)*smoothstep(0.,1.,FU)*.0;
  float a=smoothstep(.015,.11,n.z); o=vec4(dither(b),a);
}`;
const VEIL = LIB + `
uniform float FU; uniform vec2 MS; void main(){ vec2 q=(v-.5)*vec2(R.x/R.y,1.); float l=length(q-MS); float f=smoothstep(0.,1.,FU); float g=exp(-l*l*mix(34.,.4,f))*smoothstep(0.,.45,f)*1.15; g=max(g,smoothstep(.55,1.,f)); o=vec4(.945,.941,.961,clamp(g,0.,1.)); }`;
const MOON = LIB + `
uniform sampler2D MN,MA; uniform vec3 MO; uniform float EL,LI;   // MO: centre and radius in half heights, EL: distance from the sun in radians
void main(){ vec2 q=(v-.5)*vec2(R.x/R.y,1.)*2.; vec2 p=(q-MO.xy)/MO.z; float r=length(p); vec3 L=normalize(vec3(sin(EL)*.97,-sin(EL)*.22,-cos(EL)));
  float lit=.5-.5*cos(EL); vec3 c=vec3(0); float a=0.;
  float h=max(r-1.,0.); vec2 side=normalize(p+1e-4); float s=mix(1.,.5+.5*dot(side,normalize(L.xy+1e-4)),abs(sin(EL))*.85);
  c+=(vec3(.62,.56,.98)*exp(-9.*h)*.34+vec3(.30,.26,.62)*exp(-2.1*h)*.26)*(.22+.78*lit)*mix(.35,1.,s)*LI;
  vec2 u=p*.985*.5+.5; float in1=smoothstep(1.0,1.-2.6/(MO.z*R.y),r);
  if(in1>0.){ vec3 n=normalize(texture(MN,u).rgb*2.-1.); float k=texture(MA,u).r; k=pow(k,1.18)*1.52; float d=dot(n,L); float l=pow(clamp(d*1.12,0.,1.),.60);
    vec3 nac=spec(d*.75+p.y*.35-p.x*.2+M.x*.22); vec3 day=k*l*mix(vec3(.98,.95,1.02),.60+.65*nac*vec3(1.05,.86,1.1),.17*(1.-.6*l)+.05); vec3 dark=k*vec3(.060,.052,.135)+vec3(.10,.085,.24)*pow(r,5.);
    vec2 g=p-vec2(M.x*.8,M.y*.8); day+=vec3(.55,.50,.80)*exp(-2.6*dot(g,g))*.10*k*l; dark+=vec3(.16,.13,.36)*exp(-2.2*dot(g,g))*k*.55;
    vec3 m=day*mix(2.3,1.04,smoothstep(0.,.42,lit))+dark; c=mix(c,m,in1); a=in1; }
  o=vec4((c+(h21(gl_FragCoord.xy+fract(T)*61.)-.5)*.014)*LI,a*LI); }`;
const SETS = LIB + `
uniform sampler2D A,B; uniform vec4 FA,FB; uniform float MX,ZA,ZB,HA,MI;  // cover rects, mix, zooms
vec3 pic(sampler2D t,vec4 f,vec2 p,float z){ vec2 u=(p-f.xy)/f.zw; u=(u-.5)/z+.5; return texture(t,clamp(u,.002,.998)).rgb; }
void main(){
  float as=R.x/R.y; vec2 q=(v-.5)*vec2(as,1.); vec3 milk=vec3(.945,.941,.961); vec2 par=M*.006;
  float bul=(1.-2.*MX)*1.05; float hw=as*.5+.62; float x0=mix(hw,-hw,MX); float d=q.x-(x0+bul*(q.y*q.y-.10)*1.7); d=d/sqrt(1.+pow(2.*bul*1.7*q.y,2.));
  float e=exp(-d*d*130.)*step(.0001,MX)*step(MX,.9999); vec2 bend=vec2(d*1.4*e,-q.y*e*.10*sign(bul));
  vec3 a=HA>.5?pic(A,FA,v+par+bend,ZA):milk; vec3 b=MI>.5?milk:vec3(pic(B,FB,v+par-bend,ZB).r,pic(B,FB,v+par-bend*1.12,ZB).g,pic(B,FB,v+par-bend*1.24,ZB).b);
  vec3 c=mix(a,b,smoothstep(-.004,.004,d)); 
  c+=e*(.10+.30*spec(d*7.+q.y*.6))*vec3(.8,.8,1.)*.55; c+=exp(-d*d*9000.)*.5*step(.0001,MX)*step(MX,.9999);
  o=vec4(dither(c),1);
}`;

const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);}, mix=(a,b,t)=>a+(b-a)*t, eio=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
/* every state of the flower: half extent of its picture, radius, screen half height at its stop */
const ST=[0,{e:2.1,r:1.13},{e:3.7,r:2.02},{e:5.6,r:3.08},{e:7.6,r:4.25},{e:9.6,r:5.55}];
export const T={dive:[.15,1.25],stop:[1.95,3.15,4.35,5.55,6.75],hold:.62,go:[7.55,8.55],moon:[8.45,10.7],end:11.1};
export class Stage {
  constructor(cv,o={}){ this.cv=cv; this.m=[0,0]; this.mt=[0,0]; this.t0=performance.now(); this.tx={}; this.u=0; this.sets=[]; this.sp=0; this.night=0; this.mode='stage'; this.calm=!!o.calm; this.vis=true; }
  sizeOf(b){ return [b.width,b.height]; }
  async img(s){ const r=await fetch(s); if(!r.ok) throw new Error(s); return createImageBitmap(await r.blob(),{premultiplyAlpha:'none',imageOrientation:'flipY',colorSpaceConversion:'none'}); }
  bmp(b,mip){ const g=this.g,t=g.createTexture(); g.bindTexture(g.TEXTURE_2D,t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    if(b) g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,b); else g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([241,239,246,0]));
    if(b&&mip) g.generateMipmap(g.TEXTURE_2D);
    for(const [k,w] of [[g.TEXTURE_MIN_FILTER,b&&mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D,k,w); if(b){ t.w=b.width; t.h=b.height; b.close?.(); } return t; }
  prog(fs,vs=VS){ const g=this.g,p=g.createProgram(); for(const [t,s] of [[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]]){ const h=g.createShader(t); g.shaderSource(h,s); g.compileShader(h); if(!g.getShaderParameter(h,g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(h)); g.attachShader(p,h); }
    g.bindAttribLocation(p,0,'p'); g.bindAttribLocation(p,1,'n'); g.linkProgram(p); const u={}; for(let i=0,n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i<n;i++){ const a=g.getActiveUniform(p,i); u[a.name.replace('[0]','')]={l:g.getUniformLocation(p,a.name),t:a.type}; } return {p,u}; }
  use(P,U,mesh){ const g=this.g; g.useProgram(P.p); let i=0; const all={R:[this.cv.width,this.cv.height],T:this.t,M:this.m,...U};
    for(const k in P.u){ const {l,t}=P.u[k],x=all[k]; if(x===undefined) continue; if(t===g.SAMPLER_2D){ g.activeTexture(g.TEXTURE0+i); g.bindTexture(g.TEXTURE_2D,x||this.nil); g.uniform1i(l,i++); } else if(t===g.FLOAT) g.uniform1f(l,x); else if(t===g.FLOAT_VEC2) g.uniform2f(l,x[0],x[1]); else if(t===g.FLOAT_VEC3) g.uniform3fv(l,x); else if(t===g.FLOAT_MAT4) g.uniformMatrix4fv(l,false,x); else if(t===g.FLOAT_MAT3) g.uniformMatrix3fv(l,false,x); else g.uniform4fv(l,x); }
    if(mesh){ g.bindVertexArray(mesh.v); g.drawElements(g.TRIANGLES,mesh.n,g.UNSIGNED_INT,0); g.bindVertexArray(null); } else g.drawArrays(g.TRIANGLES,0,3); }
  video(s){ const v=document.createElement('video'); v.muted=true; v.playsInline=true; v.setAttribute('playsinline',''); v.preload='auto'; v.src=s; return v; }
  feed(v,key){ const g=this.g; if(v&&v.readyState>1&&(v.currentTime>0)){ const t=this.tx[key]||=this.bmp(null); if(v.currentTime!==t.at){ g.bindTexture(g.TEXTURE_2D,t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true); g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,v); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false); t.at=v.currentTime; } return 1; } return 0; }
  async start(){
    const g=this.g=this.cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'}); if(!g) throw new Error('no webgl2');
    const b=g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER,b); g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
    this.nil=this.bmp(null); this.P={hero:this.prog(HERO)}; const x=this.sfx=mobile?'-m':'';
    const [o,ty,bd]=await Promise.all([this.img(`media/open${x}.webp`),this.img('media/type.webp'),this.img(`media/bud${x}.webp`)]);
    this.tx.open=this.bmp(o,1); this.tx.type=this.bmp(ty,1); this.tx.bud=this.bmp(bd,1); this.k=this.calm?1:0; this.has=0; this.k0=0;
    this.size(); addEventListener('resize',()=>this.size()); addEventListener('pointermove',e=>{ if(e.pointerType==='mouse'||this.mode==='stage') this.mt=[e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2]; },{passive:true});
    document.addEventListener('visibilitychange',()=>{ this.vis=!document.hidden; if(this.vis) this.loop(); });
    if(!this.calm){ this.vd=this.video(`media/bloom${x}.mp4`); const pl=this.vd.play(); pl?.catch(()=>{ this.k=1; }); setTimeout(()=>{ if(!this.has) this.k=1; },5000); }
    this.t=0; this.loop();
  }
  loop(){ if(this.on||!this.vis) return; this.on=1; const f=()=>{ if(!this.vis||this.off){ this.on=0; return; } this.draw(); requestAnimationFrame(f); }; f(); }
  async more(){ // the rest of the film, in the order it is met
    const g=this.g, x=this.sfx; this.P.flower=this.prog(FLOWER); this.P.sky=this.prog(SKY); this.P.nail=this.prog(NAIL,NVS); this.P.veil=this.prog(VEIL); this.nail=this.nailMesh(); this.P.sets=this.prog(SETS); this.P.moon=this.prog(MOON); const one=async(k,s,m=1)=>{ this.tx[k]=this.bmp(await this.img(s),m); };
    for(let i=1;i<6;i++) await one('s'+i,`media/f/s${i}${x}.webp`); await one('mg',`media/f/near${x}.webp`);
    for(const k of this.setKeys) await one('set-'+k,`media/sets/${k}${x}.webp`); await one('mn',`media/moon-n${x}.webp`); await one('ma',`media/moon-c${x}.webp`); this.ready=1; }
  size(){ const d=Math.min(devicePixelRatio||1,mobile?1.5:1.6),w=this.cv.clientWidth,h=this.cv.clientHeight; if(!w||(this.w===w&&mobile&&Math.abs(this.h-h)<120)) return; this.cv.width=w*d; this.cv.height=h*d; this.w=w; this.h=h;
    const fh=mobile?w*1.36:h*.74, fw=fh*1600/1080; this.F=[.5-.51*fw/w,0,fw/w,fh/h];
    const z=mobile?w*.36:Math.min(h*.36,w*.23), gap=mobile?w*.315:Math.min(w*.245,h*.41), y=mobile?h*.300:h*.292; this.G=[-1,0,1].flatMap(i=>[(w/2+i*gap-z/2)/w,1-(y+z/2)/h,z/w,z/h]); }
  cover(t,fx=.5,fy=.5){ const a=this.w/this.h, b=t?t.w/t.h:1.6; let w=1,h=1; if(a>b) h=a/b; else w=b/a; return [-(w-1)*fx,-(h-1)*fy,w,h]; }
  draw(){ const g=this.g; const now=performance.now(); if(!this.calm) this.t=(now-this.t0)/1000; for(const i of [0,1]) this.m[i]+=((this.calm?0:this.mt[i])-this.m[i])*.05; g.viewport(0,0,this.cv.width,this.cv.height);
    if(this.mode==='off') return; if(this.mode==='night') return this.dNight(); if(this.mode==='sets') return this.dSets(); const u=this.u;
    if(u<T.dive[1]||!this.tx.s1) return this.dHero(u); if(u<T.go[1]-.02||!this.tx.mg) return this.dFlower(u); this.dMoon(u); }
  dHero(u){ if(this.vd&&!this.vd.ended) this.has=this.feed(this.vd,'vd')||this.has; if(this.vd?.ended||this.k0){ this.k=Math.min(1,this.k+.04); } if(this.vd&&u>.9&&!this.vd.ended) this.k=1;
    const e=eio(cl((u-T.dive[0])/(T.dive[1]-T.dive[0]))), zo=Math.exp(e*Math.log(mobile?17:19)); const st=this.has||this.k>=1?this.tx.open:this.tx.bud;
    this.use(this.P.hero,{V:this.tx.vd,S:st,X:this.tx.type,F:this.F,G:this.G,K:this.k,HAS:this.has&&this.k<1?1:0,IN:this.calm?1:Math.min(1,this.t/3),ZO:zo,NI:0,FL:1,W:ss(1.05,1.25,u)}); }
  view(u){ // continuous camera over the five states
    const S=T.stop,h=T.hold, mob=mobile, H=i=>ST[i].r*(mob?1.12*(this.h/this.w)*.92/1:1.24); const Cn=i=>mob?[0,.17]:[[.36,-.01],[-.40,.0],[.40,.01],[-.40,.0],[.17,.01]][i-1];
    const pearl=.17; let k=1,m=0,E,C; if(u<S[0]){ const t=eio(cl((u-T.dive[1])/(S[0]-T.dive[1]))); E=Math.exp(mix(Math.log(pearl),Math.log(H(1)),t)); C=[Cn(1)[0]*t,Cn(1)[1]*t]; return {k:1,m:0,E,C}; }
    for(let i=0;i<4;i++){ const a=S[i]+h,b=S[i+1]; if(u>=a){ if(u<b){ const t=eio((u-a)/(b-a)); k=i+1; m=t; E=Math.exp(mix(Math.log(H(i+1)),Math.log(H(i+2)),t)); C=[mix(Cn(i+1)[0],Cn(i+2)[0],t),mix(Cn(i+1)[1],Cn(i+2)[1],t)]; return {k,m,E,C}; } k=i+2; } }
    E=H(k); C=Cn(k); return {k,m:0,E,C}; }
  dFlower(u){ const w=this.view(u); let {k,m,E,C}=w; let nw=0, ro=-1.1+u*.17; const N=this.near; 
    if(u>T.go[0]){ const t=eio(cl((u-T.go[0])/(T.go[1]-T.go[0]))); const E1=.20, a=Math.log(E),b=Math.log(E1); E=Math.exp(mix(a,b,t)); const s=Math.sin(-ro),c=Math.cos(-ro), rx=c*N.x-s*N.y, ry=s*N.x+c*N.y; // keep the chosen nail coming to the middle
      const f=(Math.exp(a)-E)/(Math.exp(a)-E1); const px=rx*f,py=ry*f; C=[C[0]*(1-f)-px/(2*E)*1, C[1]*(1-f)-py/(2*E)*1]; nw=ss(.35,.6,t); }
    const A=this.tx['s'+k],B=this.tx['s'+(k+1)]; const gr=k<5?mix(ST[k].r/ST[k+1].r*1.04,1,m):1;
    this.use(this.P.flower,{A,B:B||A,N:this.tx.mg,C,NP:[N.x,N.y],E,RO:ro,MX:m,EA:ST[k].e,EB:ST[Math.min(5,k+1)].e,GR:gr,NE:N.e,NW:this.tx.mg?nw:0,WH:1-ss(1.25,1.55,u),DK:ss(8.02,8.48,u)}); }
  nailMesh(){ const g=this.g,L=1.95,W=.5,ar=.34,bow=.20,th=.085,NR=56,NT=220,cy=L*.46; const hf=y=>W*Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(cl(y/L),.86))),.56);
    const out=[]; for(let i=0;i<=NT/2;i++){ const y=L*(1-Math.cos(Math.PI*i/(NT/2)))/2; out.push([hf(y),y]); } for(let i=NT/2-1;i>0;i--) out.push([-out[i][0],out[i][1]]); const n=out.length;
    const H=(x,y,r)=>ar*(Math.sqrt(Math.max(0,1-(x/(W*1.12))**2))-1)+bow*(1-((y-cy)/(L*.62))**2)+th*Math.sqrt(Math.max(0,1-r**7));
    const P=[0,cy,H(0,cy,0)],I=[]; const at=(j,k)=>1+(j-1)*n+(k+n)%n; for(let j=1;j<=NR;j++){ const r=1-(1-j/NR)**1.8; for(const [x,y] of out){ const X=x*r,Y=cy+(y-cy)*r; P.push(X,Y,H(X,Y,r)); } }
    for(let k=0;k<n;k++) I.push(0,at(1,k),at(1,k+1)); for(let j=1;j<NR;j++) for(let k=0;k<n;k++) I.push(at(j,k),at(j+1,k),at(j+1,k+1),at(j,k),at(j+1,k+1),at(j,k+1));
    const N=new Float32Array(P.length); for(let i=0;i<I.length;i+=3){ const [a,b,c]=[I[i]*3,I[i+1]*3,I[i+2]*3]; const u=[P[b]-P[a],P[b+1]-P[a+1],P[b+2]-P[a+2]],w=[P[c]-P[a],P[c+1]-P[a+1],P[c+2]-P[a+2]]; const x=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]]; for(const q of [a,b,c]) for(let d=0;d<3;d++) N[q+d]+=x[d]; }
    for(let i=0;i<N.length;i+=3){ const l=Math.hypot(N[i],N[i+1],N[i+2])*(N[i+2]<0?-1:1)||1; N[i]/=l; N[i+1]/=l; N[i+2]/=l; }
    const v=g.createVertexArray(); g.bindVertexArray(v); const bf=(d,i)=>{ const b=g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER,b); g.bufferData(g.ARRAY_BUFFER,d,g.STATIC_DRAW); g.enableVertexAttribArray(i); g.vertexAttribPointer(i,3,g.FLOAT,false,0,0); }; bf(new Float32Array(P),0); bf(N,1);
    const e=g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,e); g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint32Array(I),g.STATIC_DRAW); g.bindVertexArray(null); return {v,n:I.length}; }
  nailCam(t){ // object -> world (turned -30 degrees, a little live tilt) -> camera
    const mob=mobile, rise=1-ss(0,.30,t), eye=mob?[0,-1.9,1.75]:[.2,-1.9,1.3], tg=mob?[-.02,.70+rise*.35,0]:[-.5,.25+rise*.30,.05]; const sub=(a,b)=>a.map((x,i)=>x-b[i]),nr=a=>{const l=Math.hypot(...a);return a.map(x=>x/l);},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
    const z=nr(sub(eye,tg)),x=nr(cr([0,0,1],z)),y=cr(z,x); const a=mob?-.4538:-.5236, tx=this.m[1]*-.035, ty=this.m[0]*.05; const ca=Math.cos(a),sa=Math.sin(a);
    const o=p=>{ let X=p[0],Y=p[1]-.95,Z=p[2]; [X,Z]=[X*Math.cos(ty)+Z*Math.sin(ty),-X*Math.sin(ty)+Z*Math.cos(ty)]; [Y,Z]=[Y*Math.cos(tx)-Z*Math.sin(tx),Y*Math.sin(tx)+Z*Math.cos(tx)]; return [X*ca-Y*sa,X*sa+Y*ca,Z]; };
    const O=o([0,0,0]),B=[[1,0,0],[0,1,0],[0,0,1]].map(e=>sub(o(e),O)); const as=this.w/this.h, f=mob?50/36*2*1:0; const sy=mob?2*50/36:2*50/36*Math.max(as,1.45), sx=mob?sy/as:sy/as; // same framing as the still tests
    const mv=c=>[dt(x,c),dt(y,c),dt(z,c)], T0=mv(sub(O,eye)), C=B.map(mv), nN=.1,F=20; const col=c=>[c[0]*sx,c[1]*sy,(F+nN)/(nN-F)*c[2],-c[2]]; const M4=[...C.flatMap(col),T0[0]*sx,T0[1]*sy,(F+nN)/(nN-F)*T0[2]+2*F*nN/(nN-F),-T0[2]];
    const pj=p=>{ const w=[0,1,2,3].map(i=>M4[i]*p[0]+M4[4+i]*p[1]+M4[8+i]*p[2]+M4[12+i]); return [w[0]/w[3]*.5*as,w[1]/w[3]*.5]; }; return {M4,NM:C.flat(),pj,a}; }
  dMoon(u){ const a=T.moon[0],b=T.moon[1],t=cl((u-a)/(b-a)), g=this.g, K=this.nailCam(t); const ph=mix(.20,1,ss(.30,.88,t)), LI=ss(.02,.24,t); const mob=mobile;
    const mc=[(mob?.0:-.06)+this.m[0]*.20,(mob?-.02:.02)+this.m[1]*.16+(t-.5)*.10]; const ca=Math.cos(-K.a),sa=Math.sin(-K.a), ob=[mc[0]*ca-mc[1]*sa,mc[0]*sa+mc[1]*ca+.95]; const MS=K.pj([ob[0],ob[1],.24]);
    this.use(this.P.sky,{LI,MS}); g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA); this.use(this.P.nail,{PM:new Float32Array(K.M4),NM:new Float32Array(K.NM),MC:mc,PH:ph,LI,FU:0,MR:mob?.27:.25},this.nail); if(t>.84) this.use(this.P.veil,{FU:cl((t-.84)/.16),MS}); g.disable(g.BLEND); }
  dSets(){ const n=this.setKeys.length, p=this.sp; const i=Math.floor(p), f=eio(cl(p-i)); const kA=this.setKeys[i-1], kB=this.setKeys[i]; const A=this.tx['set-'+kA],B=this.tx['set-'+kB]; const fx=mobile?.5:.5;
    this.use(this.P.sets,{A,B,FA:this.cover(A,fx),FB:this.cover(B,fx),MX:i>=n+0?f:f,ZA:1.05+.05*f,ZB:1.12-.07*f,HA:kA&&A?1:0,MI:kB&&B?0:1}); }
  dNight(){ const fl=this.fl??1, g=this.g; if(!this.vn&&fl>.3&&!this.calm){ this.vn=this.video('media/close.mp4'); this.vn.play()?.catch(()=>{}); } const h=this.feed(this.vn,'vn'); this.kn=this.vn?.ended?Math.min(1,(this.kn||0)+.03):(this.calm?1:0);
    const s=mobile?.74:.82, w=this.F[2]*s, F=[.5-.51*w,(mobile?.228:0)-(1-fl)*.10,w,this.F[3]*s];
    this.use(this.P.hero,{V:this.tx.vn,S:h||this.calm?this.tx.bud:this.tx.open,X:this.tx.type,F,G:this.G,K:this.kn,HAS:h&&this.kn<1?1:0,IN:1,ZO:1,NI:1,W:0,FL:fl});
    const m=this.moon; if(m&&this.tx.ma&&m.r>1){ g.enable(g.BLEND); g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA); this.use(this.P.moon,{MN:this.tx.mn,MA:this.tx.ma,MO:[(m.x-this.w/2)/(this.h/2),(this.h/2-m.y)/(this.h/2),m.r/(this.h/2)],EL:m.a*Math.PI/180,LI:m.l}); g.disable(g.BLEND); } }
}
