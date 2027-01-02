// 건물에 들어갈 작업 목록. 한 줄을 더하면 건물에 가게가 하나 생깁니다. 자료 만드는 순서는 _design/ADD-STOREY.md에 있습니다.
// floor: 층(같은 층에는 세 곳까지), slug: v2 폴더 이름, en: 큰 로마자 이름, tint: 그 층을 물들이는 빛
// guide(선택): 이 가게를 예로 든 업종 설명 페이지. [homepage 안의 폴더, 링크 글]. 그 페이지가 있을 때만 적습니다.
// view(선택): 창 앞에 설 때의 구도(아래 VIEWS). 적지 않으면 층마다 돌아가며 정해집니다.
// 이웃한 층끼리 색이 부딪히지 않고 또렷이 갈리게 놓습니다.
// tools/publish.mjs도 이 파일을 읽으므로 여기서는 다른 파일을 import하지 않습니다.
export const works = [
  { floor: 1, slug: 'bar', en: 'Night Garden', name: '밤의 정원', kind: '칵테일 그릴 바', line: '술잔의 색이 화면에 차오르고, 촛불이 켜진 자리를 골라 예약합니다.', tint: [1.0, .24, .10], guide: ['restaurant', '식당 홈페이지는 이렇게 만듭니다'] },
  { floor: 2, slug: 'beauty-nail', en: 'Nail Moon', name: '손톱달네일', kind: '네일 스튜디오', line: '유리 연꽃이 피고, 손가락마다 다른 마감을 발라 본 뒤 예약합니다.', tint: [.70, .66, 1.0], guide: ['nail', '네일샵 홈페이지는 이렇게 만듭니다'] },
  { floor: 3, slug: 'clinic-pet', en: 'Four Paws', name: '네발동물병원', kind: '동물병원', line: '몸무게로 진료비를 미리 보고, 생일로 접종 날짜를 계산합니다.', tint: [1.0, .62, .20], guide: ['pet-clinic', '동물병원 홈페이지는 이렇게 만듭니다'] },
  { floor: 4, slug: 'factory-box', en: 'Bandeut Box', name: '반듯상자', kind: '맞춤 상자 공장', line: '상자 크기를 넣으면 전개도가 펼쳐지고, 예상 금액과 출고일까지 바로 나옵니다.', tint: [.26, .60, 1.0], guide: ['manufacturing', '제조업 홈페이지는 이렇게 만듭니다'] },
  { floor: 5, slug: 'scent', en: 'Ongyeol', name: '온결', kind: '향수 온라인 숍', line: '향을 고를 때마다 물빛과 꽃이 함께 바뀌고, 그대로 장바구니에 담깁니다.', tint: [1.0, .56, .53], guide: ['brand-shop', '브랜드 홈페이지는 이렇게 만듭니다'] },
  { floor: 6, slug: 'stay', en: 'Padogyeol', name: '파도결', kind: '바닷가 호텔', line: '새벽부터 밤까지 바다가 흐르고, 묵고 싶은 방의 빈 날짜를 바로 고릅니다.', tint: [.20, .74, .80], guide: ['pension', '숙소 홈페이지는 이렇게 만듭니다'] },
  { floor: 7, slug: 'service-move', en: 'Sunrise', name: '해뜰이사', kind: '포장이사', line: '짐을 담으면 트럭 크기와 예상 금액이 나오고, 손 없는 날은 달을 보고 고릅니다.', tint: [1.0, .57, .32], guide: ['home-service', '이사업체 홈페이지는 이렇게 만듭니다'] },
  { floor: 8, slug: 'saas-voice', en: 'Noted', name: '받아적음', kind: '회의 기록 서비스', line: '샘플 회의를 틀면 말이 결정, 할 일, 질문으로 갈라지고, 내 메모도 바로 나눠 봅니다.', tint: [.16, .28, 1.0] },
].map(w => ({ clip: `${w.slug}.mp4`, clipS: `${w.slug}-s.mp4`, poster: `${w.slug}.webp`, page: `${w.slug}-page.webp`, pageM: `${w.slug}-page-m.webp`, still: `f-${w.slug}.webp`, stillM: `f-${w.slug}-m.webp`, href: `./${w.slug}/`, ...w }));

// '시안에서 완성까지' 장면에 쓰는 작업. 맨 위층에 있는 가게로 둔다(그 창이 비었다가 다시 켜진다)
export const sample = 'saas-voice';

export const storeys = [...new Set(works.map(w => w.floor))].sort((a, b) => a - b).map(f => ({ floor: f, works: works.filter(w => w.floor === f).slice(0, 3) }));

// 창 앞에 서는 구도. 3D 카메라와 미리 찍은 그림(stills)이 같은 값을 쓴다.
// turn: 창 정면에서 옆으로 돈 각도, rise: 창 가운데보다 높거나 낮은 눈높이, eye: 물 위 높이(rise 대신),
// zoom: 창 높이가 화면에서 차지하는 몫(휴대폰은 창 폭), x·y: 창 가운데가 놓이는 자리(-1~1),
// cap: 글자리, low·wing: 글자 밑에 까는 어둠
export const VIEWS = {
  lake: { desk: { turn: -.30, eye: 1.0, zoom: .46, x: .36, y: .27, fov: 36, cap: 'left', low: 0, wing: .93 }, phone: { turn: -.16, eye: 1.7, zoom: .98, x: 0, y: .33, low: .8 } },
  square: { desk: { turn: 0, rise: 0, zoom: .60, x: 0, y: .22, cap: 'low', low: .955 }, phone: { turn: 0, rise: 0, zoom: 1.14, x: 0, y: .20, low: .99 } },
  right: { desk: { turn: .46, rise: -1.0, zoom: .60, x: -.40, y: .06, cap: 'right', low: .12, wing: -.95 }, phone: { turn: .34, rise: -.8, zoom: 1.02, x: .05, y: .24, low: .99 } },
  terrace: { desk: { turn: -.20, rise: 1.9, zoom: .56, x: .34, y: .04, cap: 'left', low: .12, wing: .92 }, phone: { turn: -.16, rise: 2.3, zoom: 1.08, x: 0, y: .21, low: .99 } },
  left: { desk: { turn: -.50, rise: -1.0, zoom: .60, x: .38, y: .06, cap: 'left', low: .12, wing: .92 }, phone: { turn: -.36, rise: -.8, zoom: 1.02, x: -.05, y: .24, low: .99 } },
  roof: { desk: { turn: .34, rise: -3.4, zoom: .43, x: -.52, y: .08, fov: 34, cap: 'right', low: .1, wing: -.97 }, phone: { turn: .16, rise: -3.2, zoom: .92, x: 0, y: .24, low: .99 } },
};
const MID = ['square', 'right', 'terrace', 'left'];
export function viewName(w, k, i, n, storeys) { return VIEWS[w.view] ? w.view : k === 0 && n === 1 ? 'lake' : k === storeys - 1 && k && n === 1 ? 'roof' : MID[(k - 1 + i * 2 + 4) % 4]; }
export const viewOf = (name, tall) => ({ fov: tall ? 34 : 30, low: .9, wing: 0, ...VIEWS[name][tall ? 'phone' : 'desk'] });
// 첫 장면에서 건물이 놓이는 자리(-1~1). 휴대폰: 다섯 층까지는 글 아래 가운데, 일곱 층까지는 글 아래 조금 오른쪽, 여덟 층부터는 가늘어진 탑이 글 옆에 선다(many)
export const many = storeys.length > 7;
export const HERO = { desk: { x: .37 }, phone: { x: many ? .48 : storeys.length > 5 ? .22 : 0 } };
// 미리 찍은 그림에서 건물이 있는 가로 자리. index.html의 --tower와 같은 값(stills.mjs가 써 넣는다)
export const tower = 50 + HERO.phone.x * 50 + '%';
storeys.forEach((s, k) => s.works.forEach((w, i) => { const n = viewName(w, k, i, s.works.length, storeys.length); w.at = { d: viewOf(n, false), m: viewOf(n, true) }; }));

// 가게 한 곳의 HTML. 공개할 때 tools/publish.mjs가 이것으로 index.html에 목록을 미리 써 넣고, 내 컴퓨터에서는 main.js가 그린다
export const card = w => `
<section class="s work" id="${w.slug}" data-kind="work" data-slug="${w.slug}" data-cap="${w.at.d.cap || 'low'}" style="--tint:rgb(${w.tint.map(c => Math.round(255 * c ** (1 / 2.2))).join(' ')});--ox:${+(50 + w.at.d.x * 50).toFixed(2)}%;--oy:${+(50 - w.at.m.y * 50).toFixed(2)}%"><div class="stick">
<picture class="shot"><source media="(max-aspect-ratio:4/5)" srcset="./hub/media/${w.stillM}"><img src="./hub/media/${w.still}" alt="${w.floor}층 창에 비친 ${w.name} 홈페이지 첫 화면" width="1980" height="900" loading="lazy" decoding="async"></picture>
<div class="cap"><div class="name"><p class="fl"><b lang="en" aria-label="${w.floor}층">${w.floor}F</b>${w.kind}</p><h2><span class="en" lang="en">${w.en}</span> <span class="ko">${w.name}</span></h2></div><p class="line">${w.line}</p><div class="act"><a class="go solid" href="${w.href}" data-enter="${w.slug}">들어가 보기<span class="sr">: ${w.name}</span></a>${w.guide ? `<a class="guide" href="./homepage/${w.guide[0]}/">${w.guide[1]}</a>` : ''}</div></div>
</div></section>`;
