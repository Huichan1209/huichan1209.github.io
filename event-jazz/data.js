// 밤여울재즈의 두 밤. 출연진, 장소, 시각, 값은 모두 지어낸 것입니다.
export const WALK = 8;   // 두 무대 사이를 걷는 시간(분)
export const min = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; }, hm = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`;
export const NIGHTS = { fri: { id: 'fri', dir: 'first', name: '첫째 밤', en: 'First Night', date: '6월 11일 금요일', short: '금요일', price: 44000 }, sat: { id: 'sat', dir: 'second', name: '둘째 밤', en: 'Second Night', date: '6월 12일 토요일', short: '토요일', price: 48000 } };
export const STAGES = { w: '물가 무대', b: '버들 무대' };
const S = (id, night, stage, name, en, who, a, b, line) => ({ id, night, stage, name, en, who, a: min(a), b: min(b), from: a, to: b, line });
export const SETS = [
  S('hae', 'fri', 'w', '해거름 사중주', 'Last Light', '트럼펫 네 대', '19:55', '20:45', '해가 산을 넘는 순간, 첫 음을 냅니다.'),
  S('stair', 'fri', 'b', '느린계단 트리오', 'Slow Stairs', '피아노, 콘트라베이스, 드럼', '20:25', '21:15', '한 음에 한 칸씩, 밤으로 내려갑니다.'),
  S('breath', 'fri', 'w', '입김', 'Breath', '목소리와 기타', '21:05', '21:55', '가사보다 숨이 먼저 들립니다.'),
  S('glass', 'fri', 'b', '빈 잔', 'Empty Glass', '트롬본 두 대와 오르간', '21:40', '22:30', '잔이 비면 한 곡, 차면 또 한 곡.'),
  S('copper', 'fri', 'w', '구릿빛 행진단', 'Copper Parade', '관악기와 북, 여덟 명', '22:15', '23:05', '마지막 곡은 다 같이 걸으면서 듣습니다.'),
  S('woods', 'sat', 'w', '흰 숲', 'White Woods', '클라리넷과 플루트, 다섯 명', '19:55', '20:40', '숲에 들어선 것처럼 소리가 둘러섭니다.'),
  S('sand', 'sat', 'b', '젖은 모래', 'Wet Sand', '드럼 두 세트', '20:20', '21:05', '심벌은 물결처럼, 북은 발자국처럼.'),
  S('six', 'sat', 'w', '여섯 시 이후', 'After Six', '테너 색소폰, 피아노, 베이스', '21:00', '21:55', '퇴근한 사람의 걸음으로 시작합니다.'),
  S('tide', 'sat', 'b', '낮은음 클럽', 'Low Tide', '콘트라베이스 네 대', '21:35', '22:25', '낮은음 넷이면 배 한 척이 뜹니다.'),
  S('far', 'sat', 'w', '먼 불빛 오케스트라', 'Far Lights', '열일곱 명 빅밴드', '22:15', '23:15', '강 건너까지 들리는 마지막 무대.'),
];
export const byId = Object.fromEntries(SETS.map(s => [s.id, s])), ofNight = n => SETS.filter(s => s.night === n).sort((a, b) => a.a - b.a);
export const won = n => n.toLocaleString('ko-KR') + '원';
export const SEATS = { lawn: { name: '잔디 자리', add: 0, per: 'p', note: '입장권에 들어 있습니다. 돗자리는 빌려 드립니다.' }, chair: { name: '물가 의자', add: 15000, per: 'p', note: '물가 무대 앞 세 줄. 한 사람, 하룻밤 값입니다.' }, boat: { name: '나룻배 한 척', add: 90000, per: 'b', note: '무대 앞에 매어 둔 배에서 듣습니다. 네 사람까지, 하룻밤 값입니다.' } };
export const TWO = 80000;
/** 표 값: nights ['fri','sat'], people 어른, kids, seat */
export function total({ nights, people, kids = 0, seat }) { const n = nights.length, base = n === 2 ? TWO : n ? NIGHTS[nights[0]].price : 0, s = SEATS[seat], boats = seat === 'boat' ? Math.ceil((people + kids) / 4) : 0; return { base: base * people, save: n === 2 ? (NIGHTS.fri.price + NIGHTS.sat.price - TWO) * people : 0, extra: s.add * n * (seat === 'boat' ? boats : people + (seat === 'chair' ? kids : 0)), boats, get sum() { return this.base + this.extra; } }; }

// 강가에서 자기: 하룻밤 값
export const STAY = { none: { name: '자지 않고 돌아갑니다', price: 0, note: '마지막 셔틀은 밤 12시 10분에 떠납니다.' }, drum: { name: '북 오두막', price: 140000, note: '강 위의 둥근 방. 한 채에 두 사람.' }, cym: { name: '심벌 지붕 뗏목', price: 70000, note: '지붕만 있는 물 위의 침대. 한 대에 두 사람.' }, tri: { name: '트라이앵글 천막', price: 50000, note: '강둑 잔디 위. 한 채에 두 사람.' } };
export const stayCost = (k, people, nights) => { const n = k === 'none' ? 0 : Math.ceil(people / 2); return { n, sum: STAY[k].price * n * nights }; };
