// 받아적음의 비단. 천의 움직임(질점과 끈)도 빛도 모두 WebGL2에서 바로 계산합니다. three.js 없이 이 파일 하나로 움직입니다.
// 길이 단위는 화면 짧은 변의 절반쯤이 1입니다. x 오른쪽, y 위, z 보는 사람 쪽.
const VS = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;
const HEAD = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform float uT;uniform ivec2 uN;uniform float uL;uniform int uCut;uniform int uStrips;
int strip(int y){return uCut==1?y*uStrips/uN.y:0;}
`;
// 천 아래에 있는 것들: 물결, 떠오르는 글자, 손끝
const GROUND = `
uniform sampler2D uRel;uniform vec4 uRelBox;uniform float uLift;uniform vec4 uWave;uniform vec4 uGust;uniform vec4 uPtr;uniform vec4 uFold;
float ground(vec2 p){
  float X=p.x,Y=p.y,t=uT,T=6.2831853;
  float ca=cos(uFold.x),sa=sin(uFold.x);vec2 F=vec2(X*ca-Y*sa,X*sa+Y*ca)*uFold.y;vec2 a0=p-vec2(-1.75,1.25);float ra=length(a0);X=mix(F.x,atan(a0.y,a0.x)*2.3,uFold.w)+uFold.z;Y=mix(F.y,ra*.55,uFold.w)+uFold.z*.6;
  float wx=X+.42*Y+.16*sin(1.7*Y+.8)+.07*sin(3.1*Y-1.1*X+t),z=0.;
  float s=.5+.5*sin(T*(wx/1.25)-t+.5*sin(1.3*Y));z+=.056*pow(s,1.6)*(.75+.35*sin(1.9*Y+X));
  s=.5+.5*sin(T*(wx/.74+.35)-t*1.13+.5*sin(1.3*Y+3.1));z+=.034*pow(s,1.9)*(.75+.35*sin(1.9*Y+2.4+X));
  s=.5+.5*sin(T*(wx/.47+.7)-t*1.7+.5*sin(1.3*Y+6.3));z+=.020*pow(s,1.5)*(.75+.35*sin(1.9*Y+4.9+X));
  z*=uWave.x*mix(1.,smoothstep(.1,2.2,ra)*1.25,uFold.w);X=p.x;Y=p.y;
  float g=(X+.3*Y+.1*sin(Y*2.6)-uGust.y)/uGust.z;z+=uGust.x*exp(-g*g);
  vec2 r=(p-uRelBox.xy)/uRelBox.zw+.5;
  vec2 R=textureLod(uRel,r,0.).rg*float(uLift>0.&&all(greaterThan(r,vec2(0.)))&&all(lessThan(r,vec2(1.))));z=mix(z,z*.25,R.g*min(1.,uLift*12.))+uLift*R.r;
  vec2 q=p-uPtr.xy;z+=uPtr.z*exp(-dot(q,q)/(uPtr.w*uPtr.w));
  return z;
}`;
const F_INIT = HEAD + `out vec4 o;uniform float uSeed;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+uSeed)*43758.5453);}
void main(){ivec2 i=ivec2(gl_FragCoord.xy);vec2 p=(vec2(i)-vec2(uN-1)*.5)*uL;o=vec4(p,h(vec2(i))*uL*.2,1.);}`;
const F_PRED = HEAD + `uniform sampler2D uP,uQ;uniform float uDt,uDamp,uG;uniform vec2 uPull[3];uniform float uHomes[3];uniform vec2 uSqueeze;uniform float uVm;out vec4 o;
void main(){ivec2 i=ivec2(gl_FragCoord.xy);vec3 p=texelFetch(uP,i,0).xyz,q=texelFetch(uQ,i,0).xyz;vec3 v=(p-q)*uDamp;float m=uL*uVm;float l=length(v);if(l>m)v*=m/l;
  vec2 h=(vec2(i)-vec2(uN-1)*.5)*uL*uSqueeze;
  p+=v;p.z-=uG*uDt*uDt;
  int k=strip(i.y);p.xy+=(h+uPull[k]-p.xy)*uHomes[k];
  o=vec4(p,1.);}`;
const F_CON = HEAD + `uniform sampler2D uP;uniform float uBend,uOm,uSm;out vec4 o;
// 잔주름 펴기: 두 칸 건너 양쪽의 가운데로 조금 끌어당긴다. 넓은 물결은 그대로 두고 꼬집힌 자국만 사라진다
vec3 lap(ivec2 i,ivec2 d,vec3 p){ivec2 a=i+d,b=i-d,q=clamp(a,ivec2(0),uN-1),r=clamp(b,ivec2(0),uN-1);if(a!=q||b!=r||strip(a.y)!=strip(i.y)||strip(b.y)!=strip(i.y))return vec3(0.);return (texelFetch(uP,q,0).xyz+texelFetch(uP,r,0).xyz)*.5-p;}
int sI;vec3 c(ivec2 i,ivec2 d,vec3 p,float L,float k,inout float w){ivec2 j=i+d,q=clamp(j,ivec2(0),uN-1);float ok=float(q==j&&strip(q.y)==sI)*k;w+=ok;vec3 e=texelFetch(uP,q,0).xyz-p;float l=length(e)+1e-9;return e*((l-L)/l*.5*ok);}
void main(){ivec2 i=ivec2(gl_FragCoord.xy);sI=strip(i.y);vec3 p=texelFetch(uP,i,0).xyz;float w=0.;vec3 s=vec3(0.);float D=uL*1.41421356;
  s+=c(i,ivec2(1,0),p,uL,1.,w)+c(i,ivec2(-1,0),p,uL,1.,w)+c(i,ivec2(0,1),p,uL,1.,w)+c(i,ivec2(0,-1),p,uL,1.,w);
  s+=c(i,ivec2(1,1),p,D,.4,w)+c(i,ivec2(-1,1),p,D,.4,w)+c(i,ivec2(1,-1),p,D,.4,w)+c(i,ivec2(-1,-1),p,D,.4,w);
  s+=c(i,ivec2(2,0),p,uL*2.,uBend,w)+c(i,ivec2(-2,0),p,uL*2.,uBend,w)+c(i,ivec2(0,2),p,uL*2.,uBend,w)+c(i,ivec2(0,-2),p,uL*2.,uBend,w);
  s+=c(i,ivec2(3,0),p,uL*3.,uBend*.9,w)+c(i,ivec2(-3,0),p,uL*3.,uBend*.9,w)+c(i,ivec2(0,3),p,uL*3.,uBend*.9,w)+c(i,ivec2(0,-3),p,uL*3.,uBend*.9,w);
  s+=c(i,ivec2(5,0),p,uL*5.,uBend*1.1,w)+c(i,ivec2(-5,0),p,uL*5.,uBend*1.1,w)+c(i,ivec2(0,5),p,uL*5.,uBend*1.1,w)+c(i,ivec2(0,-5),p,uL*5.,uBend*1.1,w);
  vec3 m=uSm>0.?(2.*(lap(i,ivec2(1,0),p)+lap(i,ivec2(0,1),p))+lap(i,ivec2(2,0),p)+lap(i,ivec2(0,2),p)+lap(i,ivec2(3,0),p)+lap(i,ivec2(0,3),p))*uSm:vec3(0.);o=vec4(p+s*uOm*3.2/max(w,1.)+m,1.);}`;
const F_COL = HEAD + GROUND + `uniform sampler2D uP,uQ;uniform float uMu;out vec4 o;
void main(){ivec2 i=ivec2(gl_FragCoord.xy);vec3 p=texelFetch(uP,i,0).xyz;float z=ground(p.xy),d=z-p.z;
  if(d>0.){float e=.006;vec2 g=vec2(ground(p.xy+vec2(e,0.))-z,ground(p.xy+vec2(0.,e))-z)/e;float k=d/(1.+dot(g,g));p+=vec3(-g*k,k);
    vec3 q=texelFetch(uQ,i,0).xyz;vec2 s=p.xy-q.xy;float l=length(s)+1e-9;p.xy-=s*min(1.,uMu*(d+3e-5)/l);}
  o=vec4(p,1.);}`;
// 3차 스플라인으로 촘촘하게
const F_UP = HEAD + `uniform sampler2D uP;uniform ivec2 uM;out vec4 o;
vec4 w(float f){float g=1.-f;return vec4(g*g*g,3.*f*f*f-6.*f*f+4.,-3.*f*f*f+3.*f*f+3.*f+1.,f*f*f)/6.;}
void main(){vec2 u=(gl_FragCoord.xy-.5)*vec2(uN-1)/vec2(uM-1);
  int st=0,y0=0,y1=uN.y-1;if(uCut==1){int R=uM.y/uStrips;st=int(gl_FragCoord.y)/R;int r=uN.y/uStrips;y0=st*r;y1=y0+r-1;u.y=float(y0)+float(int(gl_FragCoord.y)-st*R)*float(r-1)/float(R-1);}
  ivec2 b=ivec2(floor(u));vec2 f=u-vec2(b);vec4 wx=w(f.x),wy=w(f.y);vec3 s=vec3(0.);
  for(int j=0;j<4;j++)for(int i=0;i<4;i++){ivec2 q=b+ivec2(i-1,j-1);q=ivec2(clamp(q.x,0,uN.x-1),clamp(q.y,y0,y1));s+=texelFetch(uP,q,0).xyz*wx[i]*wy[j];}
  o=vec4(s,1.);}`;
const F_NRM = HEAD + `uniform sampler2D uU;uniform ivec2 uM;layout(location=0)out vec4 o;layout(location=1)out vec4 t;
int S(int y){return uCut==1?y*uStrips/uM.y:0;}
uniform float uFine;uniform vec4 uFold;
float crease(vec2 c){float ca=cos(uFold.x),sa=sin(uFold.x);c=vec2(c.x*ca-c.y*sa,c.x*sa+c.y*ca)+uFold.z;float q=c.x+.42*c.y,h=0.;
  float a=q*8.5+1.5*sin(c.y*1.9+q*1.2)+.7*sin(c.y*4.1-q*1.7),b=q*17.+2.1*sin(c.y*1.4-q)+1.1*sin(c.y*3.3+q*2.6);
  float ma=smoothstep(-.35,.8,sin(q*2.1+c.y*1.3)*sin(c.y*2.3-q+1.)),mb=smoothstep(.0,.9,sin(q*3.3-c.y*1.9+2.)*sin(c.y*1.7+q*1.1));
  h+=pow(.5+.5*sin(a),3.)*ma*.021+pow(.5+.5*sin(b),3.)*mb*.0075;return h*uFine;}
vec3 f(ivec2 i,ivec2 d){ivec2 j=clamp(i+d,ivec2(0),uM-1);if(S(j.y)!=S(i.y))j=i;return texelFetch(uU,j,0).xyz;}
void main(){ivec2 i=ivec2(gl_FragCoord.xy);vec3 x=f(i,ivec2(1,0))-f(i,ivec2(-1,0)),y=f(i,ivec2(0,1))-f(i,ivec2(0,-1)),n=normalize(cross(x,y));{vec2 L=vec2(uN-1)*uL,c=(vec2(i)/vec2(uM-1)-.5)*L;float e=.004,h=crease(c);n=normalize(n-normalize(x)*(crease(c+vec2(e,0.))-h)/e-normalize(y)*(crease(c+vec2(0.,e))-h)/e);}o=vec4(n,0.);t=vec4(normalize(x),0.);}`;
// 주름 사이로 들어오는 빛(가림)과 큰 등이 만드는 그림자
const F_OCC = HEAD + `uniform sampler2D uU,uNr;uniform ivec2 uM;uniform vec3 uLp[3];out vec4 o;
float SS(float y){return uCut==1?floor(y*float(uStrips)):0.;}
void main(){ivec2 i=ivec2(gl_FragCoord.xy*2.);vec2 uv=(vec2(i)+.5)/vec2(uM);vec3 p=textureLod(uU,uv,0.).xyz,n=textureLod(uNr,uv,0.).xyz;float r0=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)*.0;
  float cell=uL*float(uN.x-1)/float(uM.x-1);float a=0.;const int D=10;
  for(int k=0;k<D;k++){float th=(float(k)+.5+r0)*6.2831853/float(D);vec2 d=vec2(cos(th),sin(th));float h=0.;float s=2.;for(int j=0;j<7;j++){vec2 q=uv+d*s/vec2(uM);if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||SS(q.y)!=SS(uv.y))break;vec3 e=textureLod(uU,q,0.).xyz-p;float l=length(e);h=max(h,dot(e/l,n)*smoothstep(.55,.0,l));s*=1.62;}a+=h*h*.45+h*.55;}
  vec3 sh;for(int k=0;k<3;k++){vec3 L=normalize(uLp[k]-p);float el=L.z/length(L.xy);vec2 d=normalize(L.xy);float v=1.,s=1.6;for(int j=0;j<16;j++){vec2 q=uv+d*s/vec2(uM);if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||SS(q.y)!=SS(uv.y))break;vec3 e=textureLod(uU,q,0.).xyz-p;float hd=max(length(e.xy),1e-4);v=min(v,smoothstep(-.20,.16,el-e.z/hd+.02));s*=1.32;}sh[k]=v;}
  o=vec4(sh,1.-a/float(D));}`;
const F_BLUR = `#version 300 es
precision highp float;uniform sampler2D uS;uniform vec2 uD;out vec4 o;void main(){vec2 r=1./vec2(textureSize(uS,0)),u=gl_FragCoord.xy*r;vec4 s=texture(uS,u)*.29;s+=(texture(uS,u+uD*r*1.4)+texture(uS,u-uD*r*1.4))*.245;s+=(texture(uS,u+uD*r*3.3)+texture(uS,u-uD*r*3.3))*.11;o=s;}`;
const V_MESH = `#version 300 es
precision highp float;precision highp sampler2D;uniform sampler2D uU;uniform ivec2 uM;uniform mat4 uVP;uniform vec2 uShift;in vec2 a;out vec2 vUv;out vec3 vP;
void main(){ivec2 i=ivec2(a);vP=texelFetch(uU,i,0).xyz;vUv=a/vec2(uM-1);vec3 p=vP;gl_Position=uVP*vec4(p,1.);}`;
// 빛은 화면이 아니라 천 위에서 계산해 둔다. 부드러운 광택이라 천의 칸만큼만 재도 충분하고, 화면이 커져도 느려지지 않는다
const F_LIT = HEAD + `uniform sampler2D uU,uNr,uTa,uOc;uniform vec3 uEye,uLp[3],uLu[3],uLc[3];uniform float uRough,uAniso;uniform vec2 uR;out vec4 oD;
float ggx(vec3 H,vec3 T,vec3 B,vec3 N,float ax,float ay){float x=dot(H,T)/ax,y=dot(H,B)/ay,z=dot(H,N);float d=x*x+y*y+z*z;return 1./(3.14159*ax*ay*d*d);}
void main(){vec2 uv=gl_FragCoord.xy/uR;vec3 P=textureLod(uU,uv,0.).xyz,N=normalize(textureLod(uNr,uv,0.).xyz),T=textureLod(uTa,uv,0.).xyz;vec4 oc=textureLod(uOc,uv,0.);vec3 V=normalize(uEye-P);if(dot(N,V)<0.)N=-N;T=normalize(T-N*dot(T,N));vec3 B=cross(N,T);
  float ax=uRough*uRough*(1.+uAniso),ay=uRough*uRough*(1.-uAniso*.6),r2=min(1.,uRough*1.9),bx=r2*r2,by=bx*.7,nv=max(dot(N,V),.04),dif=0.;vec2 sp=vec2(0.);
  for(int k=0;k<3;k++){int n=k==0?8:k==1?5:3;float dk=0.;vec2 sk=vec2(0.);for(int j=0;j<n;j++){vec3 L=uLp[k]+uLu[k]*((float(j)+.5)/float(n)*2.-1.)-P;float d2=dot(L,L);L/=sqrt(d2);float nl=dot(N,L);dk+=max((nl+.06)/1.06,0.)/d2;if(nl>0.){vec3 H=normalize(L+V);float vis=.25/max(mix(nl,1.,.35)*mix(nv,1.,.35),.05),f=.35+.65*pow(1.-max(dot(H,V),0.),3.),wide=ggx(H,T,B,N,bx,by)*.14;sk+=nl/d2*vis*f*(vec2(ggx(H,T,B,N,ax,ay),ggx(H,B,T,N,ax*1.5,ay*1.5))*.70+wide);}}
    float sh=oc[k],c=uLc[k].y/float(n);dif+=dk*c*mix(sh,1.,.04);sp+=sk*c*sh;}
  oD=vec4(dif,sp,oc.a);}`;
const F_MESH = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
in vec2 vUv;in vec3 vP;out vec4 o;
uniform sampler2D uLd,uPr0,uPr1,uNoise;uniform ivec2 uM;uniform vec3 uBase[3],uSheen[3],uDeep[3];uniform float uWeave;uniform int uCut,uStrips;uniform vec2 uCloth;uniform vec4 uPBox0,uPBox1;uniform vec2 uPA;uniform float uGrain,uPx,uExp;uniform vec2 uWipe;uniform vec3 uFill;uniform sampler2D uRel;uniform vec4 uRelBox;uniform float uLift;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 tone(vec3 c){c=max(c,0.);c=mix(c,1.-exp(-(c-.72)/.28)*.28,step(.72,c));return pow(c,vec3(1./2.2));}
void main(){
  vec2 uv=(vUv*vec2(uM-1)+.5)/vec2(uM);vec4 D=texture(uLd,uv);vec2 cp=(vUv-.5)*uCloth;bool back=!gl_FrontFacing;
  float near=clamp(1.-uPx/.0022,0.,1.),wv=(texture(uNoise,cp*vec2(.62,5.9)).r-.5)*1.5*near+(texture(uNoise,cp*vec2(.086,1.64)).r-.5); // 직물의 결
  int s=uCut==1?min(int(vUv.y*float(uStrips)),uStrips-1):0;vec3 base=uBase[s],lite=uSheen[s],deep=uDeep[s];
  vec2 q0=(cp-uPBox0.xy)/uPBox0.zw+.5,q1=(cp-uPBox1.xy)/uPBox1.zw+.5;vec4 i0=texture(uPr0,vec2(q0.x,1.-q0.y)),i1=texture(uPr1,vec2(q1.x,1.-q1.y));
  if(any(lessThan(q0,vec2(0.)))||any(greaterThan(q0,vec2(1.))))i0=vec4(0.);if(any(lessThan(q1,vec2(0.)))||any(greaterThan(q1,vec2(1.))))i1=vec4(0.);
  float wp=smoothstep(-uWipe.y,uWipe.y,cp.x+.3*cp.y-uWipe.x),bk=back?.3:1.,m0=i0.a*uPA.x*bk*(1.-wp),m1=i1.a*uPA.y*bk*mix(1.,wp,step(uWipe.x,50.));vec3 c0=pow(i0.rgb/max(i0.a,.004),vec3(2.2)),c1=pow(i1.rgb/max(i1.a,.004),vec3(2.2));
  // 찍은 글자는 천의 색을 조금 머금은 그늘을 갖는다
  vec3 hue=base/max(max(base.r,base.g),max(base.b,.02)),pd=mix(vec3(.40),hue*.62+.14,.60);
  float sp=D.y;vec2 rq=(cp-uRelBox.xy)/uRelBox.zw+.5;float wo=0.;if(uWeave>0.&&all(greaterThan(rq,vec2(0.)))&&all(lessThan(rq,vec2(1.))))wo=smoothstep(.34,.60,texture(uRel,rq).b)*uWeave*bk; // 짜 넣은 무늬: 실의 방향이 달라 빛을 반대로 받는다
  float lit=D.x*.318*uExp*(1.+wv*.08),hi=D.y*uExp*(1.+wv*.20),ao=D.a;
  if(wo>0.){float wv2=(texture(uNoise,cp.yx*vec2(.55,5.2)).r-.5),l2=mix(2.7,.06,smoothstep(.12,1.35,lit+hi*.5))*(1.+wv2*.34);lit=mix(lit,l2,wo);ao=mix(ao,1.,wo*.6);hi=mix(hi,D.z*uExp*.35+exp(-hi*3.)*.30*smoothstep(.0,.5,l2-.4),wo);}
  vec3 d3=mix(mix(deep,c0*pd,m0),c1*pd,m1),b3=mix(mix(base,c0,m0),c1,m1),l3=mix(mix(lite,mix(c0,vec3(1.),.42),m0),mix(c1,vec3(1.),.42),m1);
  float x=lit*mix(.35,1.,ao)+.10*ao;
  vec3 c=mix(d3*mix(.42,1.,ao),b3,smoothstep(.10,.98,x));c=mix(c,l3,smoothstep(1.0,2.4,x)*.5);
  c+=(l3*.6+b3*.4)*hi*.62;c+=b3*b3*(1.-ao)*x*.25; // 접힌 안쪽은 제 색이 되비쳐 진해진다
  c=tone(c)+(hash(gl_FragCoord.xy+fract(uGrain)*91.)-.5)*.020;o=vec4(c,1.);
}`;
// 천이 걷힌 바닥에 떨어지는 그림자: 등에서 본 천을 바닥(z=0)에 눌러 작은 그림에 담고 번지게 한다
const V_SH = `#version 300 es
precision highp float;precision highp sampler2D;uniform sampler2D uU;uniform mat4 uVP;uniform vec3 uFrom;in vec2 a;out float vZ;void main(){vec3 p=texelFetch(uU,ivec2(a),0).xyz;vZ=p.z;p.xy+=(p.xy-uFrom.xy)/max(uFrom.z-p.z,.2)*p.z;gl_Position=uVP*vec4(p.xy,0.,1.);}`;
const F_SH = `#version 300 es
precision highp float;in float vZ;out vec4 o;void main(){o=vec4(1.);}`;
const F_SHP = `#version 300 es
precision highp float;uniform sampler2D uS;uniform vec2 uR;uniform vec4 uC;out vec4 o;void main(){float a=texture(uS,gl_FragCoord.xy/uR).r;a*=uC.a;o=vec4(uC.rgb*a,a);}`;

export const hex = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => { const x = parseInt(h.slice(i, i + 2), 16) / 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); };
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
function look(e, a, u = [0, 1, 0]) { const n = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; const z = n(e.map((v, i) => v - a[i])), s = n(x(u, z)), y = x(z, s); return new Float32Array([s[0], y[0], z[0], 0, s[1], y[1], z[1], 0, s[2], y[2], z[2], 0, -d(s, e), -d(y, e), -d(z, e), 1]); }

export class Silk {
  constructor(canvas, o = {}) {
    this.o = o;
    const g = this.g = canvas.getContext('webgl2', { alpha: true, antialias: o.aa ?? true, premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!o.keep }); if (!g) throw Error('webgl2');
    if (!g.getExtension('EXT_color_buffer_float')) throw Error('float target'); g.getExtension('OES_texture_float_linear'); this.c = canvas;
    this.N = o.grid || [320, 186]; this.up = o.up || 2; this.strips = 3; this.M = this.N.map(n => n * this.up); this.L = o.L || .0125;
    this.cloth = [(this.N[0] - 1) * this.L, (this.N[1] - 1) * this.L];
    this.u = { wave: [1, .9], gust: [0, 0, .3], lift: 0, relBox: [0, 0, 1, 1], ptr: [0, 0, 0, .16], fold: [0, 1, 0, 0], pull: [[0, 0], [0, 0], [0, 0]], homes: [.003, .003, .003], vm: .8, squeeze: [.93, 1.01], g: 9.8, damp: .985, mu: .08, bend: .25, om: 1.0, sm: 0, cut: 0, only: -1, wipe: [99, .05], prints: [], base: ['#1530c8', '#1530c8', '#1530c8'].map(hex), sheen: ['#8fa4ff', '#8fa4ff', '#8fa4ff'].map(hex), deep: ['#060b52', '#060b52', '#060b52'].map(hex),
      eye: [0, -1.5, 3.0], at: [0, .02, 0], fov: .5, rough: .5, aniso: .55, exp: 1, frame: 1.6, shadow: 0, fine: 1, weave: 0, fill: [.10, .13, .32], ...o.u };
    this.lights = o.lights || [{ p: [-2.6, 1.2, 1.3], u: [0, 1.3, 0], c: [10, 10.4, 12] }, { p: [1.5, 2.6, 1.2], u: [1.2, 0, 0], c: [3.4, 3.9, 5.6] }, { p: [.5, -1.5, 3.5], u: [1, 0, 0], c: [2.2, 2.2, 2.4] }];
    this.t = 0; this.sub = o.sub || 8; this.it = o.it || 3; this.build();
  }
  prog(v, f) { const g = this.g, p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); g.attachShader(p, h); this._sh = (this._sh || []).concat([[h, p]]); } g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); return { p, l: {} }; }
  loc(P, n) { return n in P.l ? P.l[n] : (P.l[n] = this.g.getUniformLocation(P.p, n)); }
  tex(w, h, f = 'RGBA32F', lin = false, data = null) { const g = this.g, t = g.createTexture(), T = { RGBA32F: [g.RGBA32F, g.RGBA, g.FLOAT], RGBA16F: [g.RGBA16F, g.RGBA, g.HALF_FLOAT], RGBA8: [g.RGBA8, g.RGBA, g.UNSIGNED_BYTE] }[f]; g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, T[0], w, h, 0, T[1], T[2], data); const q = lin ? g.LINEAR : g.NEAREST; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, q); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, q); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); return { t, w, h }; }
  fb(...ts) { const g = this.g, f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); ts.forEach((t, i) => g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0 + i, g.TEXTURE_2D, t.t, 0)); if (ts.length > 1) g.drawBuffers(ts.map((_, i) => g.COLOR_ATTACHMENT0 + i)); return { f, w: ts[0].w, h: ts[0].h, ts }; }
  build() {
    const g = this.g, [n, m] = this.N, [N, M] = this.M; this.P = { init: this.prog(VS, F_INIT), pred: this.prog(VS, F_PRED), con: this.prog(VS, F_CON), col: this.prog(VS, F_COL), up: this.prog(VS, F_UP), nrm: this.prog(VS, F_NRM), occ: this.prog(VS, F_OCC), blur: this.prog(VS, F_BLUR), lit: this.prog(VS, F_LIT), mesh: this.prog(V_MESH, F_MESH), sh: this.prog(V_SH, F_SH), shp: this.prog(VS, F_SHP) }; this.S = [0, 1].map(() => this.fb(this.tex(480, 300, 'RGBA8', true)));
    this.pp = [0, 1, 2].map(() => this.fb(this.tex(n, m))); this.cur = 0; this.old = 1; this.tmp = 2; const lin32 = !!g.getExtension('OES_texture_float_linear');
    this.U = this.fb(this.tex(N, M, lin32 ? 'RGBA32F' : 'RGBA16F', true)); this.NT = this.fb(this.tex(N, M, 'RGBA16F', true), this.tex(N, M, 'RGBA16F', true)); const h = [N >> 1, M >> 1]; this.O = [0, 1].map(() => this.fb(this.tex(...h, 'RGBA16F', true)));
    const q = this.N.map(n => Math.round(n * (this.o.lit || 2))); this.LT = this.fb(this.tex(...q, 'RGBA16F', true)); this.rel = this.tex(1, 1, 'RGBA8', true, new Uint8Array(4)); { const d = new Uint8Array(256 * 256 * 4); let q = 7; for (let i = 0; i < d.length; i += 4) { q = q * 48271 % 2147483647; d[i] = q >> 8 & 255; d[i + 3] = 255; } this.noise = this.tex(256, 256, 'RGBA8', true, d); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.REPEAT); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.REPEAT); } this.img = {}; this.none = this.tex(1, 1, 'RGBA8', true, new Uint8Array(4)); this.quad = g.createVertexArray();
    // 그물은 두 칸에 하나씩만 세운다(굴곡은 빛 그림이 맡는다). 띠로 갈릴 자리에는 꼭 줄을 둔다
    const R = M / this.strips, xs = [], ys = []; for (let i = 0; i < N - 1; i += 2) xs.push(i); xs.push(N - 1); for (let k = 0; k < this.strips; k++) { for (let j = 0; j < R - 1; j += 2) ys.push(k * R + j); ys.push(k * R + R - 1); }
    const X = xs.length, Y = ys.length, a = new Uint16Array(X * Y * 2); { let k = 0; for (const j of ys) for (const i of xs) { a[k++] = i; a[k++] = j; } }
    const idx = new Uint32Array((X - 1) * (Y - 1) * 6); let k = 0; const cell = j => { for (let i = 0; i < X - 1; i++) { const q = j * X + i; idx[k++] = q; idx[k++] = q + 1; idx[k++] = q + X; idx[k++] = q + 1; idx[k++] = q + X + 1; idx[k++] = q + X; } }; const seam = [];
    for (let j = 0; j < Y - 1; j++) (ys[j] + 1) % R ? cell(j) : seam.push(j); this.nCut = k; seam.forEach(cell); this.nAll = k;
    this.vao = g.createVertexArray(); g.bindVertexArray(this.vao); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, a, g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.UNSIGNED_SHORT, false, 0, 0); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, idx, g.STATIC_DRAW); g.bindVertexArray(null);
  }
  /** 셰이더는 뒤에서 나란히 굽는다. 다 될 때까지 화면을 붙잡지 않는다 */
  async ready() { const g = this.g, e = g.getExtension('KHR_parallel_shader_compile'); if (e) for (const k in this.P) { while (!g.isContextLost() && !g.getProgramParameter(this.P[k].p, e.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 16)); this.onprog?.(k); } if (g.isContextLost()) throw Error('context'); for (const [h] of this._sh) if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(h)); this.reset(); }
  use(P, U = {}) { const g = this.g; g.useProgram(P.p); let unit = 0; const base = { uT: this.t, uN: this.N, uL: this.L, uCut: this.u.cut, uStrips: this.strips, uM: this.M, ...U };
    for (const n in base) { const l = this.loc(P, n); if (!l) continue; const v = base[n]; if (v?.t) { g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, v.t); g.uniform1i(l, unit++); } else if (n === 'uN' || n === 'uM') g.uniform2i(l, v[0], v[1]); else if (n === 'uCut' || n === 'uStrips') g.uniform1i(l, v); else if (n === 'uHomes') g.uniform1fv(l, v); else if (n === 'uPull') g.uniform2fv(l, v.flat()); else if (n === 'uVP') g.uniformMatrix4fv(l, false, v); else if (Array.isArray(v) && Array.isArray(v[0])) g.uniform3fv(l, v.flat()); else if (v.length) g['uniform' + v.length + 'fv'](l, v); else g.uniform1f(l, v); } }
  pass(P, U, F) { const g = this.g; this.use(P, U); g.bindFramebuffer(g.FRAMEBUFFER, F.f); g.viewport(0, 0, F.w, F.h); g.disable(g.DEPTH_TEST); g.disable(g.BLEND); g.bindVertexArray(this.quad); g.drawArrays(g.TRIANGLES, 0, 3); }
  reset() { for (const f of this.pp) this.pass(this.P.init, { uSeed: 1 }, f); }
  ground() { const u = this.u; return { uRel: this.rel, uRelBox: u.relBox, uLift: u.lift, uWave: [u.wave[0], u.wave[1], 0, 0], uGust: [...u.gust, 0], uPtr: u.ptr, uFold: u.fold }; }
  step(dt = 1 / 60) { const u = this.u, d = dt / this.sub, tx = i => this.pp[i].ts[0];
    for (let s = 0; s < this.sub; s++) { this.t += d * u.wave[1]; this.pass(this.P.pred, { uP: tx(this.cur), uQ: tx(this.old), uDt: d, uDamp: u.damp, uHomes: u.homes, uG: u.g, uPull: u.pull, uSqueeze: u.squeeze, uVm: u.vm }, this.pp[this.tmp]); const p0 = this.cur; let a = this.tmp, b = this.old;
      for (let i = 0; i < this.it; i++) { this.pass(this.P.con, { uP: tx(a), uBend: u.bend, uOm: u.om, uSm: u.sm }, this.pp[b]); [a, b] = [b, a]; }
      this.pass(this.P.col, { uP: tx(a), uQ: tx(p0), uMu: u.mu, ...this.ground() }, this.pp[b]); this.cur = b; this.old = p0; this.tmp = a; } }
  setImage(slot, cv) { const g = this.g, o = slot === 'rel' ? this.rel : (this.img[slot] ||= this.tex(1, 1, 'RGBA8', true, new Uint8Array(4))); g.bindTexture(g.TEXTURE_2D, o.t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, slot !== 'rel'); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, slot === 'rel'); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, cv); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); const e = g.getExtension('EXT_texture_filter_anisotropic'); if (e) g.texParameterf(g.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
  draw(clear = true) { const g = this.g, u = this.u, tx = i => this.pp[i].ts[0], Lp = this.lights.map(l => l.p), W = this.c.width, H = this.c.height;
    this.pass(this.P.up, { uP: tx(this.cur) }, this.U); this.pass(this.P.nrm, { uU: this.U.ts[0], uFine: u.fine, uFold: u.fold }, this.NT); this.k = (this.k || 0) + 1; if (u.still || this.k < 3 || this.k % 2) { /* 주름 속 그늘은 천천히 변해서 한 장 걸러 한 번만 잰다 */ this.pass(this.P.occ, { uU: this.U.ts[0], uNr: this.NT.ts[0], uLp: Lp }, this.O[0]); this.pass(this.P.blur, { uS: this.O[0].ts[0], uD: [1, 0] }, this.O[1]); this.pass(this.P.blur, { uS: this.O[1].ts[0], uD: [0, 1] }, this.O[0]); }
    this.pass(this.P.lit, { uU: this.U.ts[0], uNr: this.NT.ts[0], uTa: this.NT.ts[1], uOc: this.O[0].ts[0], uEye: u.eye, uLp: Lp, uLu: this.lights.map(l => l.u), uLc: this.lights.map(l => l.c), uRough: u.rough, uAniso: u.aniso, uR: [this.LT.w, this.LT.h] }, this.LT);
    const as = W / H, th = as > u.frame ? u.fov * u.frame / as : u.fov, n = .1, f = 20, pr = new Float32Array([1 / (th * as), 0, 0, 0, 0, 1 / th, 0, 0, 0, 0, -(f + n) / (f - n), -1, 0, 0, -2 * f * n / (f - n), 0]), vp = mul(pr, look(u.eye, u.at)); this.vp = vp;
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, W, H); if (clear) { g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); } g.enable(g.DEPTH_TEST);
    if (u.shadow) { const S = this.S; this.use(this.P.sh, { uU: this.U.ts[0], uVP: vp, uFrom: u.from || Lp[0] }); g.bindFramebuffer(g.FRAMEBUFFER, S[0].f); g.viewport(0, 0, S[0].w, S[0].h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.disable(g.DEPTH_TEST); g.bindVertexArray(this.vao); this.elems();
      for (const r of [1, 2.2, 3.6]) { this.pass(this.P.blur, { uS: S[0].ts[0], uD: [r, 0] }, S[1]); this.pass(this.P.blur, { uS: S[1].ts[0], uD: [0, r] }, S[0]); }
      this.pass(this.P.shp, { uS: S[0].ts[0], uR: [W, H], uC: [.02, .03, .12, u.shadow] }, { f: null, w: W, h: H }); g.enable(g.DEPTH_TEST); }
    const px = Math.hypot(...u.eye.map((v, i) => v - u.at[i])) * th * 2 / H;
    this.use(this.P.mesh, { uU: this.U.ts[0], uNoise: this.noise, uLd: this.LT.ts[0], uDeep: u.deep, uWeave: u.weave, uPr0: this.img[u.prints[0]?.name] || this.none, uPr1: this.img[u.prints[1]?.name] || this.none, uVP: vp, uBase: u.base, uSheen: u.sheen, uCloth: this.cloth, uPBox0: u.prints[0]?.box || [0, 0, 1, 1], uPBox1: u.prints[1]?.box || [0, 0, 1, 1], uPA: [u.prints[0]?.a || 0, u.prints[1]?.a || 0], uWipe: u.wipe, uGrain: u.still ? .3 : Math.random(), uPx: px, uFill: u.fill, uExp: u.exp, uRel: this.rel, uRelBox: u.relBox, uLift: u.lift });
    g.bindVertexArray(this.vao); this.elems(); g.bindVertexArray(null); }
  elems() { const g = this.g, u = this.u, n = this.nCut / 3; u.cut && u.only >= 0 ? g.drawElements(g.TRIANGLES, n, g.UNSIGNED_INT, u.only * n * 4) : g.drawElements(g.TRIANGLES, u.cut ? this.nCut : this.nAll, g.UNSIGNED_INT, 0); }
}
