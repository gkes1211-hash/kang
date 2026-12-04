// 💎 놀이동산 기념품 가게: 롤러코스터에서 모은 보석으로만 사는 꾸미기 (칸마다 하나씩 켤 수 있다)
export const GIFT_CATS = [
  { id: 'head', emoji: '👑', name: '머리 위' },
  { id: 'step', emoji: '👣', name: '발자국' },
  { id: 'hold', emoji: '🧸', name: '들기·입기' },
  { id: 'follow', emoji: '🐾', name: '따라오는 친구' },
  { id: 'fx', emoji: '🎆', name: '특별 효과' },
];
export const GIFTS = [
  { id: 'nametag', cat: 'head', emoji: '💎', name: '보석 이름표', desc: '이름표가 보석 색으로 반짝', price: 3 },
  { id: 'stars', cat: 'head', emoji: '💫', name: '별 빙글빙글', desc: '별 3개가 머리 위를 빙글', price: 6 },
  { id: 'crown', cat: 'head', emoji: '👑', name: '보석 왕관', desc: '무지개빛으로 반짝이는 왕관', price: 10 },
  { id: 'sparkle', cat: 'step', emoji: '✨', name: '반짝이 발자국', desc: '별가루가 남았다 사라져요', price: 3 },
  { id: 'note', cat: 'step', emoji: '🎵', name: '음표 발자국', desc: '걸으면 음표가 통통', price: 6 },
  { id: 'rainbow', cat: 'step', emoji: '🌈', name: '무지개 발자국', desc: '무지개색 발자국이 콩콩', price: 10 },
  { id: 'cotton', cat: 'hold', emoji: '🍭', name: '솜사탕', desc: '손에 분홍 솜사탕을 들어요', price: 3 },
  { id: 'cape', cat: 'hold', emoji: '🌙', name: '밤하늘 망토', desc: '별이 박힌 망토가 펄럭', price: 6 },
  { id: 'wings', cat: 'hold', emoji: '🪽', name: '천사 날개', desc: '등에서 날개가 파닥파닥', price: 10 },
  { id: 'butterfly', cat: 'follow', emoji: '🦋', name: '나비 친구', desc: '나비가 주변을 팔랑팔랑', price: 3 },
  { id: 'balloons', cat: 'follow', emoji: '🎈', name: '풍선 다발', desc: '풍선 3개가 둥실둥실', price: 6 },
  { id: 'minicoaster', cat: 'follow', emoji: '🎢', name: '꼬마 코스터', desc: '작은 코스터 차가 졸졸', price: 10 },
  { id: 'hearts', cat: 'fx', emoji: '💗', name: '하트 뿅뿅', desc: '인사하면 하트가 뿅뿅', price: 3 },
  { id: 'bubbles', cat: 'fx', emoji: '🫧', name: '비눗방울', desc: '가만히 있으면 방울이 퐁퐁', price: 6 },
  { id: 'firework', cat: 'fx', emoji: '🎆', name: '점프 불꽃', desc: '점프하면 불꽃이 팡!', price: 10 },
];
export const GIFT = Object.fromEntries(GIFTS.map((g) => [g.id, g]));
// 꾸민 모습의 기념품: { head:'crown', step:'note', … } (산 것만, 칸에 맞는 것만)
export function cleanGift(g, owned = null) {
  const out = {};
  if (!g || typeof g !== 'object') return out;
  for (const c of GIFT_CATS) {
    const id = g[c.id];
    if (typeof id === 'string' && GIFT[id]?.cat === c.id && (owned === null || owned.includes(`gift:${id}`))) out[c.id] = id;
  }
  return out;
}
