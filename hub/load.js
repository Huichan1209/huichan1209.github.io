// 그림을 받아 화면을 멈추지 않고 풀어 둔다. main.js가 먼저 부르고 world.js가 같은 것을 이어 쓴다
export const M = './hub/media/';
const kept = {};
export const bitmap = (u, w) => kept[u] ||= fetch(u.includes('/') ? u : M + u, { priority: 'low' }).then(r => { if (!r.ok) throw new Error(`${u} ${r.status}`); return r.blob(); }).then(b => createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...(w && { resizeWidth: w, resizeQuality: 'high' }) }));
// 가게가 많거나 휴대폰이면 창 그림을 줄여 그래픽 메모리를 아낀다. 가까이 가면 어차피 영상이 대신한다
export const posterW = (n, small) => small || n > 10 ? 800 : 0;
export const drop = u => { delete kept[u]; };
export const base = mood => [`sky-${mood}.webp`, 'ridge.webp', 'water.webp', 'stone.webp', ...['sky0', 'sky1', 'skyr', 'own0', 'bel0', 'belr'].map(n => `lm-${n}.webp`)];
