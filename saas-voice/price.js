// 요금. 홈과 요금 페이지가 같은 셈을 씁니다. 모두 예시 금액입니다.
export const PLANS = [{ id: 'free', name: '맛보기', h: 3, won: 0, d: '한 달 3시간까지' }, { id: 'team', name: '작은 팀', h: 20, won: 12000, d: '한 달 20시간까지' }, { id: 'office', name: '사무실', h: 60, won: 29000, d: '한 달 60시간까지' }];
export const EXTRA = 400;
export function price(h) { const p = PLANS.find(p => h <= p.h) || PLANS[2], over = Math.max(0, h - 60); return { plan: p, over, won: p.won + over * EXTRA }; }
export const won = n => n.toLocaleString('ko-KR') + '원';
