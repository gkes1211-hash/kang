// 🔧 문법 연습장 데이터: 동사 꼬리(s·es·ies) 연습.
//   GRAM_SUBJECTS : 누가.  one: true 면 '한 명(하나)이고 나·너가 아님' → 동사에 꼬리를 붙인다
//   GRAM_TAIL     : 🐾 동사 꼬리 게임 문제 재료.  [원래 모양, 꼬리 붙인 모양, 뒤에 오는 말, 한국어 '~를 한다']
//   GRAM_BASKET   : 🧺 바구니 게임 동사.  [원래 모양, 꼬리 붙인 모양, 뜻]
'use strict';

window.GRAM_SUBJECTS = [
  { en: 'I', ko: '나는', one: false, icon: '🙋', who: 'I(나)' },
  { en: 'You', ko: '너는', one: false, icon: '👉', who: 'You(너)' },
  { en: 'We', ko: '우리는', one: false, icon: '👨‍👩‍👧', who: 'We(우리)' },
  { en: 'They', ko: '그들은', one: false, icon: '👥', who: 'They(그들)' },
  { en: 'My friends', ko: '내 친구들은', one: false, icon: '👫', who: 'My friends(친구들)' },
  { en: 'The birds', ko: '새들은', one: false, icon: '🐦🐦', who: 'The birds(새들)' },
  { en: 'Tom and Jane', ko: '톰과 제인은', one: false, icon: '🧒👧', who: 'Tom and Jane(두 사람)' },
  { en: 'He', ko: '그는', one: true, icon: '👦', who: 'He(그)' },
  { en: 'She', ko: '그녀는', one: true, icon: '👧', who: 'She(그녀)' },
  { en: 'My mom', ko: '엄마는', one: true, icon: '👩', who: 'My mom(엄마 한 명)' },
  { en: 'The dog', ko: '강아지는', one: true, icon: '🐕', who: 'The dog(강아지 한 마리)' },
  { en: 'Minsu', ko: '민수는', one: true, icon: '🧒', who: 'Minsu(민수 한 명)' },
  { en: 'My teacher', ko: '우리 선생님은', one: true, icon: '🧑‍🏫', who: 'My teacher(선생님 한 명)' },
  { en: 'The cat', ko: '고양이는', one: true, icon: '🐈', who: 'The cat(고양이 한 마리)' },
];

window.GRAM_TAIL = [
  ['play', 'plays', 'soccer', '축구를 한다'],
  ['watch', 'watches', 'TV', '텔레비전을 본다'],
  ['go', 'goes', 'to school', '학교에 간다'],
  ['study', 'studies', 'English', '영어를 공부한다'],
  ['have', 'has', 'a bike', '자전거를 가지고 있다'],
  ['eat', 'eats', 'lunch', '점심을 먹는다'],
  ['like', 'likes', 'music', '음악을 좋아한다'],
  ['wash', 'washes', 'the dishes', '설거지를 한다'],
  ['fly', 'flies', 'a kite', '연을 날린다'],
  ['do', 'does', 'homework', '숙제를 한다'],
  ['read', 'reads', 'books', '책을 읽는다'],
  ['catch', 'catches', 'the ball', '공을 잡는다'],
  ['drink', 'drinks', 'milk', '우유를 마신다'],
  ['sing', 'sings', 'songs', '노래를 부른다'],
  ['fix', 'fixes', 'bikes', '자전거를 고친다'],
  ['swim', 'swims', 'every day', '매일 수영한다'],
  ['miss', 'misses', 'the bus', '버스를 놓친다'],
  ['carry', 'carries', 'a big bag', '큰 가방을 든다'],
  ['enjoy', 'enjoys', 'games', '게임을 즐긴다'],
];

window.GRAM_BASKET = [
  // +s (대부분)
  ['play', 'plays', '놀다'], ['run', 'runs', '달리다'], ['like', 'likes', '좋아하다'], ['eat', 'eats', '먹다'],
  ['read', 'reads', '읽다'], ['sing', 'sings', '노래하다'], ['jump', 'jumps', '뛰다'], ['make', 'makes', '만들다'],
  ['enjoy', 'enjoys', '즐기다'], ['buy', 'buys', '사다'], ['say', 'says', '말하다'],
  // +es (s·x·sh·ch·o 로 끝남)
  ['watch', 'watches', '보다'], ['go', 'goes', '가다'], ['do', 'does', '하다'], ['wash', 'washes', '씻다'],
  ['fix', 'fixes', '고치다'], ['catch', 'catches', '잡다'], ['teach', 'teaches', '가르치다'], ['brush', 'brushes', '닦다'],
  ['miss', 'misses', '놓치다'], ['pass', 'passes', '건네주다'], ['mix', 'mixes', '섞다'],
  // y → ies (자음 + y 로 끝남)
  ['study', 'studies', '공부하다'], ['cry', 'cries', '울다'], ['fly', 'flies', '날다'], ['try', 'tries', '해 보다'],
  ['carry', 'carries', '나르다'], ['worry', 'worries', '걱정하다'],
  // 특별
  ['have', 'has', '가지고 있다'],
];

// 꼬리 붙이는 방법: 's' | 'es' | 'ies' | 'special'
window.gramKind = (base, third) => {
  if (base === 'have') return 'special';
  if (/[^aeiou]y$/.test(base) && third === `${base.slice(0, -1)}ies`) return 'ies';
  if (/(s|x|z|sh|ch|o)$/.test(base) && third === `${base}es`) return 'es';
  if (third === `${base}s`) return 's';
  return null;
};
