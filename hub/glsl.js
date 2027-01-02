// 건물 전체가 함께 쓰는 셰이더 조각
export const A = 7.6, B = 6.4, P = 5.1, H = 4.68, Y0 = 1.25, ROT = 12 * Math.PI / 180, OFF = .8, ARC = 21.6;

// 타원 둘레의 길이를 각도로 바로 구하기 위한 계수
export const fit = (() => {
  const n = 4000, h = Math.PI / 2 / n; let s = 0; const at = {};
  for (let i = 0; i < n; i++) { const t = (i + .5) * h; s += Math.hypot(A * Math.cos(t), B * Math.sin(t)) * h; if (i + 1 === n / 4) at.q = s; if (i + 1 === n * 3 / 4) at.r = s; }
  // s = x*t + y*sin(2t) + z*sin(4t)
  const x = s / (Math.PI / 2), q = at.q - x * Math.PI / 8, r = at.r - x * 3 * Math.PI / 8, k = Math.SQRT1_2;
  return [x, (q + r) / (2 * k), (q - r) / 2];
})();
export const arcOf = t => fit[0] * t + fit[1] * Math.sin(2 * t) + fit[2] * Math.sin(4 * t);
export const angleAt = s => { let t = s / fit[0]; for (let i = 0; i < 6; i++) t -= (arcOf(t) - s) / (fit[0] + 2 * fit[1] * Math.cos(2 * t) + 4 * fit[2] * Math.cos(4 * t)); return t; };

const f = n => Number(n).toFixed(5);
export const pack = `vec3 pk(vec3 c){ c = max(c, 0.); return c / (1. + max(c.r, max(c.g, c.b))); } vec3 un(vec3 c){ return c / max(1. - max(c.r, max(c.g, c.b)), .04); }\n`;
export const common = /* glsl */`
#define A ${f(A)}
#define B ${f(B)}
#define PITCH ${f(P)}
#define H ${f(H)}
#define Y0 ${f(Y0)}
#define ARC ${f(ARC)}
precision highp float;
uniform sampler2D uSkyA, uSkyB, uRidge, uStrip, uAvg;
uniform float uSkyMix, uRows, uTime, uFlood, uGain, uClip;
uniform vec3 uTint, uAmb, uGlowC, uSunC, uRidgeC, uFog;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){ vec2 i = floor(p), g = fract(p); g = g*g*(3.-2.*g); return mix(mix(hash(i), hash(i+vec2(1,0)), g.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), g.x), g.y); }
float lum(vec3 c){ return dot(c, vec3(.2126,.7152,.0722)); }
float arcOf(float t){ return ${f(fit[0])}*t + ${f(fit[1])}*sin(2.*t) + ${f(fit[2])}*sin(4.*t); }
vec3 flood(vec3 c, float k){ float l = lum(c); return mix(c, uTint * (l * 1.05 + .012), uFlood * k); }
vec3 sky0(float az, float el, float lod){ vec2 uv = vec2(az * .1591549 + .5, clamp((degrees(el) + 2.) / 64., .002, .998)); return mix(textureLod(uSkyA, uv, lod).rgb, textureLod(uSkyB, uv, lod).rgb, uSkyMix); }
vec3 skyAt(vec3 d, float lod){
  float az = atan(d.x, -d.z), el = asin(clamp(d.y, -1., 1.)); float e = abs(el); vec3 c = sky0(az, e, lod); float ed = degrees(e);
  if (ed < 9.4) { vec2 ru = vec2(az * .1591549 + .5, (ed + .5) / 10.); vec3 r = textureLod(uRidge, ru, lod * .7).rgb; r.r = textureLod(uRidge, vec2(ru.x * 2., ru.y), lod * .7).r; vec3 hc = sky0(az, .05, 5.);
    float m = exp(-ed * .8); // 물가에 깔린 안개
    vec3 mist = mix(hc, uFog, .45);
    c = mix(c, mix(uRidgeC, mist, clamp(.48 + m * .46, 0., 1.)), r.b * .92);
    c = mix(c, mix(uRidgeC, mist, clamp(.44 + m * .50, 0., 1.)), r.g * .95);
    c = mix(c, mix(uRidgeC, mist, clamp(.07 + m * .66, 0., 1.)), r.r * .97);
    c = mix(c, mist, max(exp(-ed * 1.9) * .55, exp(-ed * 2.4))); /* 물과 산이 만나는 줄은 안개에 묻힌다 */ }
  return flood(c, .80);
}
vec3 strip(float row, float s, float y){ float k = clamp(s / ARC + .5, .006, .994), over = max(0., abs(s) - ARC * .5); return texture2D(uStrip, vec2(k, (row + (.6 + clamp(y, 0., 1.) * 14.8) / 16.) / uRows)).rgb * exp(-over * .35); }
vec3 avg(float row, float c){ return texture2D(uAvg, vec2((c + .5) / 3., (row + .5) / uRows)).rgb; }
// 광선이 유리통에 닿는 곳. 닿지 않으면 t < 0
float drum(vec3 o, vec3 d, float ra, float rb){ vec2 p = o.xz / vec2(ra, rb), q = d.xz / vec2(ra, rb); float a = dot(q,q), b = dot(p,q), c = dot(p,p) - 1., D = b*b - a*c; if (D < 0.) return -1.; return (-b - sqrt(D)) / a; }
`;

export const vert = /* glsl */`
attribute vec2 lm;
varying vec3 vL, vW, vN, vC; varying vec2 vM;
void main(){ vL = position; vN = normal; vM = lm; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vC = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * w; }
`;

export const films = /* glsl */`
uniform sampler2D uF0, uF1, uF2; uniform float uN, uW, uRow, uProc, uProcS; uniform vec3 uFit3;
float centre(float i){ return (i - (uN - 1.) * .5) * (ARC / 3.); }
#define SHARP -.7 // 멀리 선 간판의 글자가 뭉개지지 않게 한 단계 또렷한 그림을 쓴다
vec3 dec(vec3 c){ return pow(c, vec3(2.2)); }
vec3 film(float i, vec2 uv){ float k = i < .5 ? uFit3.x : i < 1.5 ? uFit3.y : uFit3.z; uv = (uv - .5) * vec2(min(1., k), min(1., 1. / k)) + .5; uv = clamp(uv, .002, .998); return dec(i < .5 ? texture2D(uF0, uv, SHARP).rgb : i < 1.5 ? texture2D(uF1, uv, SHARP).rgb : texture2D(uF2, uv, SHARP).rgb); }
`;
