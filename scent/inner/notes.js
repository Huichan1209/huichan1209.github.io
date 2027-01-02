// 향의 세 단계. 스크롤이 시간을 흘려보내고, 재료가 향마다 다른 방식으로 바뀝니다.
import { start, NOISE, bitmap } from './gl.js';
const FS = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform vec2 uRes,uMouse; uniform vec4 uC0,uC1,uC2; uniform float uT,uP,uMode,uDark; uniform sampler2D n0,n1,n2;
${NOISE}
vec3 pic(int i,vec2 px,float z){ vec4 c=i==0?uC0:i==1?uC1:uC2; vec2 q=(px-uRes*.5)/z+uRes*.5+uMouse*vec2(-9.,-6.); vec2 u=clamp((q-c.xy)/c.zw,.001,.999); return i==0?texture(n0,u).rgb:i==1?texture(n1,u).rgb:texture(n2,u).rgb; }
// 경계까지의 부호 있는 거리: 양수면 새 재료
float field(vec2 px,float t){ vec2 q=(px-uRes*.5)/uRes.y; float A=uRes.x/uRes.y;
  if(uMode<.5){ float r=length(q),a=atan(q.y,q.x); float R=t*(.62*A+.72); R*=.80+.20*sqrt(abs(sin(a*2.5+1.1+t*.9))+.015)+.018*sin(a*7.+2.); return R-r; }
  if(uMode<1.5){ float e=t*t*(3.-2.*t); vec2 c=vec2(.0,.62-.62*min(1.,t*1.35)); return e*(.62*A+.62)-length(q-c); }
  if(uMode<2.5){ float x=px.x/uRes.y; float d=vn(vec2(x*2.3,3.))*.40; for(int k=0;k<2;k++){ float z=k==0?6.5:13.; float q=x*z+vn(vec2(px.y/uRes.y*3.,float(k)))*.22, id=floor(q), c=(fract(q)-.5)/(.30+.16*h21(vec2(id,7.))); d-=sqrt(max(0.,1.-c*c))*(.10+.62*h21(vec2(id,2.+float(k))))*(k==0?.55:.28)*min(1.,t*2.4)*(1.-t*.5); } return t*1.75-.10-(px.y/uRes.y)-d; }
  return t*1.75-fbm(q*2.7+4.)*1.05-length(q)*.42-.02; }
void main(){ vec2 px=v*uRes; float i=min(floor(uP),1.), t=clamp(uP-i,0.,1.); int a=int(i); float za=1.06+.10*(uP-i), zb=1.16-.10*t; vec3 c;
  if(t<=.0005) c=pic(a,px,za); else if(t>=.9995) c=pic(a+1,px,zb); else {
    float e=3., f=field(px,t); vec2 g=vec2(field(px+vec2(e,0.),t)-f,field(px+vec2(0.,e),t)-f)/e*uRes.y; float gn=length(g)+1e-4; vec2 n=g/gn; float d=f/gn*uRes.y;           // 픽셀 단위 거리
    float w=uMode<.5?90.:uMode<1.5?150.:uMode<2.5?30.:110.; float lens=exp(-pow(d/w,2.))*smoothstep(.02,.16,length((px-uRes*.5)/uRes.y))*smoothstep(0.,.12,t); vec2 of=n*lens*(uMode<1.5&&uMode>.5?16.:uMode<2.5&&uMode>1.5?-26.:34.);
    vec3 A=pic(a,px+of,za), B=pic(a+1,px-of*.7,zb); lens*=smoothstep(0.,.07,t); float s=uMode>2.5?28.:uMode>.5&&uMode<1.5?60.:1.6; float m=smoothstep(-s,s,d)*smoothstep(0.,.07,t); c=mix(A,B,m);
    float k0=smoothstep(0.,.07,t); if(uMode<.5){ c*=1.-k0*.34*exp(-pow(min(d,0.)/70.,2.))*step(d,0.); c+=k0*vec3(1.,.80,.78)*.16*exp(-pow((d-7.)/9.,2.)); }
    else if(uMode<1.5) c=1.-(1.-min(c,1.))*(1.-vec3(1.,.72,.40)*.80*exp(-pow(d/120.,2.)));
    else if(uMode<2.5){ c*=1.-.13*exp(-pow((d+5.)/7.,2.)); c+=.22*exp(-pow((d-8.)/5.,2.))*(.4+vn(px*.02)); }
    else { c=mix(c,vec3(.20,.01,.04),.75*exp(-pow((d+14.)/42.,2.))); c+=vec3(1.,.16,.14)*.34*exp(-pow((d-10.)/18.,2.)); }
  }
  vec2 pm=(v-uMouse*.5-.5)*vec2(uRes.x/uRes.y,1.); c*=1.+exp(-dot(pm,pm)*4.)*.07; c+=(h21(px+fract(uT)*91.)-.5)*.018; o=vec4(c,1.); }`;
export async function notes(sec, mode) {
  const cv = sec.querySelector('canvas'), im = [...sec.querySelectorAll('.np img')]; const S = await start(cv, FS, { onDraw: S => { const { gl, u } = S; T.forEach((t, i) => gl.uniform4f(u('uC' + i), ...S.cover(t.ar || 1.6, .5, .5))); gl.uniform1f(u('uP'), S.p); } });
  const T = [0, 1, 2].map(i => S.tex('n' + i)); S.p = 0; S.gl.uniform1f(S.u('uMode'), mode); const b = await Promise.all(im.map(i => bitmap(i.src))); b.forEach((x, i) => T[i].put(x)); S.ready = true; S.wake(1); cv.classList.add('live');
  sec.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { S.mouse = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; if (S.calm) S.wake(); } }); return p => { S.p = p; if (S.calm) S.wake(.3); };
}
