// 상품 정보 한 곳. 장바구니와 모든 페이지가 함께 씁니다.
export const SCENT = {
  rose: { n: '첫장미', en: 'First Rose', url: 'perfume/first-rose/', notes: '장미 꽃잎, 리치, 화이트 머스크' },
  apri: { n: '살구볕', en: 'Apricot Sun', url: 'perfume/apricot-sun/', notes: '살구, 금목서, 샌들우드' },
  pear: { n: '배꽃비', en: 'Blossom Rain', url: 'perfume/blossom-rain/', notes: '배꽃, 젖은 잎, 시더우드' },
  pome: { n: '석류밤', en: 'Garnet Night', url: 'perfume/garnet-night/', notes: '석류, 다마스크 장미, 패출리' },
};
export const KEYS = Object.keys(SCENT);
export const WARE = [
  ...KEYS.map(k => ({ id: k, n: SCENT[k].n, en: SCENT[k].en, d: '오 드 퍼퓸 50 ml', p: 98000, scent: k, pic: k, url: SCENT[k].url, alt: `${SCENT[k].n} 향수병` })),
  { id: 'lotion', n: '첫장미 로션', en: 'Rose Milk', d: '바디 로션 250 ml', p: 38000, scent: 'rose', pic: 'lotion', url: 'body/rose-milk/', alt: '로션 위에 선 진주빛 바디 로션 병과 장미' },
  { id: 'wash', n: '살구볕 워시', en: 'Sun Wash', d: '바디 워시 300 ml', p: 34000, scent: 'apri', pic: 'wash', url: 'body/sun-wash/', alt: '비눗방울 사이에 선 살구빛 바디 워시 병' },
  { id: 'soap', n: '배꽃비 비누', en: 'Rain Soap', d: '고체 비누 100 g', p: 16000, scent: 'pear', pic: 'soap', url: 'body/rain-soap/', alt: '얕은 물 위에 세운 둥근 상아빛 비누와 배꽃' },
  { id: 'cream', n: '석류밤 크림', en: 'Night Cream', d: '핸드크림 50 ml', p: 22000, scent: 'pome', pic: 'cream', url: 'body/night-cream/', alt: '붉은 바탕에 펴 바른 크림과 와인색 핸드크림 튜브' },
  ...KEYS.map(k => ({ id: `${k}-10`, n: SCENT[k].n, en: SCENT[k].en, d: '휴대용 10 ml', p: 29000, scent: k, pic: k, url: SCENT[k].url, alt: `${SCENT[k].n} 향수병`, small: true })),
];
export const byId = Object.fromEntries(WARE.map(w => [w.id, w]));
export const won = n => n.toLocaleString('ko-KR') + '원';
