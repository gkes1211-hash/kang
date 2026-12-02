// 영어 문장 블록: 역할(색)과 단계별 문장.
// 문장 쓰는 법 (한 줄에 한 문장)
//   ko : 자연스러운 한국어 문장을 덩어리로.  '역할:덩어리 / 역할:덩어리 ...'
//   en : 영어 순서대로.                      '역할:영어=영어 순서용 한국어 뜻 / ...'
//        (첫 낱말은 이름·I 가 아니면 소문자로. 문장 첫 글자는 앱이 대문자로 바꿔요)
//   trap: 헷갈리게 섞어 넣을 틀린 카드 하나 (영어 단계에서만).  why: 그 카드가 왜 틀렸는지
//   end : 문장 끝 부호 (없으면 '.')
'use strict';

window.ROLES = {
  S: { name: '누가', color: '#2f6fe0' },
  V: { name: '한다', color: '#e0463c' },
  O: { name: '무엇을', color: '#1f9a55' },
  C: { name: '어떤·무엇', color: '#e0820f' },
  M: { name: '어떻게', color: '#0e9aab' },
  P: { name: '어디서', color: '#8b5cf6' },
  T: { name: '언제', color: '#64748b' },
  X: { name: '도움말', color: '#a9531f' },
  A: { name: '꾸밈말', color: '#d6337a' },
};

window.STAGES = [
  {
    id: 1, emoji: '🏃', title: '누가 + 한다',
    rule: [['S'], ['V'], ['M', true]],
    tip: "한국어는 '한다'가 맨 끝이지만, 영어는 '누가' 바로 뒤에 와요. '어떻게'는 그 뒤에 붙어요.",
    pattern: /^SVM?$/,
    items: [
      { ko: 'S:아기가 / V:잔다', en: 'S:the baby=아기가 / V:sleep+s=잔다', trap: 'V:sleep', why: '아기 한 명이 할 때는 sleeps처럼 s를 붙여요.' },
      { ko: 'S:새들이 / V:노래한다', en: 'S:birds=새들이 / V:sing=노래한다', trap: 'V:sings', why: '새가 여러 마리(birds)라서 s를 붙이지 않아요.' },
      { ko: 'S:나는 / M:빨리 / V:달린다', en: 'S:I=나는 / V:run=달린다 / M:fast=빨리' },
      { ko: 'S:강아지가 / M:신나게 / V:짖는다', en: 'S:the dog=강아지가 / V:bark+s=짖는다 / M:happily=신나게' },
      { ko: 'S:우리 엄마는 / M:일찍 / V:일어나신다', en: 'S:my mom=우리 엄마는 / V:get+s up=일어나신다 / M:early=일찍' },
      { ko: 'S:그는 / M:천천히 / V:걷는다', en: 'S:he=그는 / V:walk+s=걷는다 / M:slowly=천천히', trap: 'V:walk', why: 'he(그)는 한 사람이라 walks처럼 s를 붙여요.' },
      { ko: 'S:아이들이 / M:크게 / V:웃는다', en: 'S:the children=아이들이 / V:laugh=웃는다 / M:loudly=크게' },
      { ko: 'S:거북이는 / M:아주 느리게 / V:움직인다', en: 'S:the turtle=거북이는 / V:move+s=움직인다 / M:very slowly=아주 느리게' },
      { ko: 'S:민수는 / M:열심히 / V:공부한다', en: 'S:Minsu=민수는 / V:stud+ies=공부한다 / M:hard=열심히', trap: 'V:study', why: '민수 한 사람이 할 때는 studies처럼 바꿔 써요.' },
      { ko: 'S:해가 / M:밝게 / V:빛난다', en: 'S:the sun=해가 / V:shine+s=빛난다 / M:brightly=밝게' },
    ],
  },
  {
    id: 2, emoji: '🍎', title: '누가 + 한다 + 무엇을',
    rule: [['S'], ['V'], ['O']],
    tip: "한국어: 누가 → 무엇을 → 한다.  영어: 누가 → 한다 → 무엇을! '한다'가 앞으로 와요.",
    pattern: /^SVO$/,
    items: [
      { ko: 'S:나는 / O:사과를 / V:먹는다', en: 'S:I=나는 / V:eat=먹는다 / O:an apple=사과를', trap: 'V:eats', why: 'I(나) 뒤에는 s를 붙이지 않아요.' },
      { ko: 'S:그녀는 / O:고양이를 / V:좋아한다', en: 'S:she=그녀는 / V:like+s=좋아한다 / O:cats=고양이를', trap: 'V:like', why: 'she(그녀)는 한 사람이라 likes처럼 s를 붙여요.' },
      { ko: 'S:우리는 / O:축구를 / V:한다', en: 'S:we=우리는 / V:play=한다 / O:soccer=축구를' },
      { ko: 'S:아빠는 / O:신문을 / V:읽으신다', en: 'S:my dad=아빠는 / V:read+s=읽으신다 / O:the newspaper=신문을' },
      { ko: 'S:지호는 / O:빨간 모자를 / V:쓴다', en: 'S:Jiho=지호는 / V:wear+s=쓴다 / O:a red cap=빨간 모자를' },
      { ko: 'S:나는 / O:물을 / V:마신다', en: 'S:I=나는 / V:drink=마신다 / O:water=물을' },
      { ko: 'S:그들은 / O:큰 집을 / V:짓는다', en: 'S:they=그들은 / V:build=짓는다 / O:a big house=큰 집을' },
      { ko: 'S:우리 선생님은 / O:영어를 / V:가르치신다', en: 'S:our teacher=우리 선생님은 / V:teach+es=가르치신다 / O:English=영어를' },
      { ko: 'S:수아는 / O:편지를 / V:쓴다', en: 'S:Sua=수아는 / V:write+s=쓴다 / O:a letter=편지를' },
      { ko: 'S:내 남동생은 / O:게임을 / V:좋아한다', en: 'S:my little brother=내 남동생은 / V:like+s=좋아한다 / O:games=게임을', trap: 'V:like', why: '남동생 한 명이라 likes처럼 s를 붙여요.' },
    ],
  },
  {
    id: 3, emoji: '🌟', title: '누가 + 이다(be) + 어떤',
    rule: [['S'], ['V'], ['C']],
    tip: "'~이다, ~하다(상태), ~에 있다'는 am·is·are로 말해요. am·is·are는 '누가' 바로 뒤!",
    pattern: /^SV[CP]$/,
    items: [
      { ko: 'S:나는 / C:학생이다', en: 'S:I=나는 / V:am=~이다 / C:a student=학생', trap: 'V:is', why: 'I(나) 뒤에는 am을 써요.' },
      { ko: 'S:그는 / C:키가 크다', en: 'S:he=그는 / V:is=~이다 / C:tall=키가 큰' },
      { ko: 'S:그 꽃들은 / C:예쁘다', en: 'S:the flowers=그 꽃들은 / V:are=~이다 / C:pretty=예쁜', trap: 'V:is', why: '꽃이 여럿(flowers)이라 are를 써요.' },
      { ko: 'S:우리는 / C:친구다', en: 'S:we=우리는 / V:are=~이다 / C:friends=친구' },
      { ko: 'S:날씨가 / C:덥다', en: 'S:the weather=날씨가 / V:is=~이다 / C:hot=더운' },
      { ko: 'S:고양이가 / P:상자 안에 / V:있다', en: 'S:the cat=고양이가 / V:is=있다 / P:in the box=상자 안에' },
      { ko: 'S:내 가방은 / P:의자 위에 / V:있다', en: 'S:my bag=내 가방은 / V:is=있다 / P:on the chair=의자 위에', trap: 'V:are', why: '가방 하나라서 is를 써요.' },
      { ko: 'S:그 책은 / C:재미있다', en: 'S:the book=그 책은 / V:is=~이다 / C:interesting=재미있는' },
      { ko: 'S:우리 엄마는 / C:의사이시다', en: 'S:my mom=우리 엄마는 / V:is=~이다 / C:a doctor=의사' },
      { ko: 'S:할머니는 / P:부엌에 / V:계신다', en: 'S:my grandma=할머니는 / V:is=계신다 / P:in the kitchen=부엌에' },
    ],
  },
  {
    id: 4, emoji: '🗺️', title: '어디서 + 언제는 뒤로',
    rule: [['S'], ['V'], ['O', true], ['P'], ['T']],
    tip: "한국어는 '언제'를 앞에 말하지만, 영어는 '어디서' 다음 맨 끝에 '언제'를 말해요.",
    pattern: /^SVO?PT$/,
    items: [
      { ko: 'S:나는 / T:어제 / P:공원에서 / V:놀았다', en: 'S:I=나는 / V:played=놀았다 / P:in the park=공원에서 / T:yesterday=어제' },
      { ko: 'S:우리는 / T:토요일마다 / P:도서관에서 / O:책을 / V:읽는다', en: 'S:we=우리는 / V:read=읽는다 / O:books=책을 / P:at the library=도서관에서 / T:on Saturdays=토요일마다' },
      { ko: 'S:그는 / T:매일 / P:학교에 / V:걸어간다', en: 'S:he=그는 / V:walk+s=걸어간다 / P:to school=학교에 / T:every day=매일' },
      { ko: 'S:수진이는 / T:오늘 밤 / P:집에서 / O:숙제를 / V:한다', en: 'S:Sujin=수진이는 / V:do+es=한다 / O:her homework=숙제를 / P:at home=집에서 / T:tonight=오늘 밤' },
      { ko: 'S:아빠는 / T:아침에 / P:부엌에서 / O:커피를 / V:마신다', en: 'S:my dad=아빠는 / V:drink+s=마신다 / O:coffee=커피를 / P:in the kitchen=부엌에서 / T:in the morning=아침에' },
      { ko: 'S:우리는 / T:지난여름에 / P:바다에서 / V:수영했다', en: 'S:we=우리는 / V:swam=수영했다 / P:in the sea=바다에서 / T:last summer=지난여름에' },
      { ko: 'S:나는 / T:방과 후에 / P:운동장에서 / O:축구를 / V:한다', en: 'S:I=나는 / V:play=한다 / O:soccer=축구를 / P:on the playground=운동장에서 / T:after school=방과 후에' },
      { ko: 'S:고양이는 / T:낮에 / P:소파 위에서 / V:잔다', en: 'S:the cat=고양이는 / V:sleep+s=잔다 / P:on the sofa=소파 위에서 / T:during the day=낮에' },
      { ko: 'S:우리 가족은 / T:일요일마다 / P:식당에서 / O:저녁을 / V:먹는다', en: 'S:my family=우리 가족은 / V:eat+s=먹는다 / O:dinner=저녁을 / P:at a restaurant=식당에서 / T:on Sundays=일요일마다' },
      { ko: 'S:민호는 / T:매일 저녁 / P:자기 방에서 / O:피아노를 / V:친다', en: 'S:Minho=민호는 / V:play+s=친다 / O:the piano=피아노를 / P:in his room=자기 방에서 / T:every evening=매일 저녁' },
    ],
  },
  {
    id: 5, emoji: '💪', title: 'can · will',
    rule: [['S'], ['X'], ['V'], ['O', true], ['…', true]],
    tip: "'~할 수 있다(can)', '~할 것이다(will)'는 한국어에선 끝에 오지만, 영어는 '한다' 바로 앞에 와요.",
    pattern: /^SXVO?M?P?T?$/,
    items: [
      { ko: 'S:나는 / V:수영할 / X:수 있다', en: 'S:I=나는 / X:can=~할 수 있다 / V:swim=수영하다', trap: 'V:swims', why: 'can 뒤에는 원래 모양(swim)을 써요. s를 붙이지 않아요.' },
      { ko: 'S:그녀는 / O:피아노를 / V:칠 / X:수 있다', en: 'S:she=그녀는 / X:can=~할 수 있다 / V:play=치다 / O:the piano=피아노를', trap: 'V:plays', why: 'can 뒤에는 원래 모양(play)을 써요.' },
      { ko: 'S:새들은 / P:하늘을 / V:날 / X:수 있다', en: 'S:birds=새들은 / X:can=~할 수 있다 / V:fly=날다 / P:in the sky=하늘에서' },
      { ko: 'S:우리는 / T:내일 / P:동물원에 / V:갈 / X:것이다', en: 'S:we=우리는 / X:will=~할 것이다 / V:go=가다 / P:to the zoo=동물원에 / T:tomorrow=내일', trap: 'V:went', why: 'will 뒤에는 원래 모양(go)을 써요. went는 이미 지난 일이에요.' },
      { ko: 'S:나는 / O:너를 / V:도와줄 / X:수 있다', en: 'S:I=나는 / X:can=~할 수 있다 / V:help=돕다 / O:you=너를' },
      { ko: 'S:아빠는 / T:오늘 밤 / O:저녁을 / V:요리하실 / X:것이다', en: 'S:my dad=아빠는 / X:will=~할 것이다 / V:cook=요리하다 / O:dinner=저녁을 / T:tonight=오늘 밤', trap: 'V:cooks', why: 'will 뒤에는 원래 모양(cook)을 써요.' },
      { ko: 'S:민지는 / O:영어를 / M:잘 / V:말할 / X:수 있다', en: 'S:Minji=민지는 / X:can=~할 수 있다 / V:speak=말하다 / O:English=영어를 / M:well=잘' },
      { ko: 'S:그들은 / T:다음 주에 / P:새집으로 / V:이사할 / X:것이다', en: 'S:they=그들은 / X:will=~할 것이다 / V:move=이사하다 / P:to a new house=새집으로 / T:next week=다음 주에' },
      { ko: 'S:너는 / O:이 상자를 / V:열 / X:수 있다', en: 'S:you=너는 / X:can=~할 수 있다 / V:open=열다 / O:this box=이 상자를' },
      { ko: 'S:나는 / M:일찍 / V:잘 / X:것이다', en: 'S:I=나는 / X:will=~할 것이다 / V:go to bed=자다 / M:early=일찍' },
    ],
  },
  {
    id: 6, emoji: '❓', title: '안 해요 · 해요?',
    rule: [['X'], ['S'], ['V'], ['O', true]],
    ruleText: "안 할 때: 누가 → don't·doesn't → 한다 · 물을 때: Do·Does·Can → 누가 → 한다 ?",
    tip: "한국어는 '~하지 않는다', '~하니?'가 끝에 붙어요. 영어는 don't·doesn't가 '한다' 앞에, Do·Does·Can은 문장 맨 앞에 와요.",
    pattern: /^(SXVO?P?T?|XSVO?P?)$/,
    items: [
      { ko: 'S:나는 / O:우유를 / V:좋아하지 / X:않는다', en: "S:I=나는 / X:don't=~하지 않는다 / V:like=좋아하다 / O:milk=우유를" },
      { ko: 'S:그는 / O:고기를 / V:먹지 / X:않는다', en: "S:he=그는 / X:doesn't=~하지 않는다 / V:eat=먹다 / O:meat=고기를", trap: "X:don't", why: "he(그)는 한 사람이라 doesn't를 써요." },
      { ko: 'S:우리는 / T:일요일에는 / P:학교에 / V:가지 / X:않는다', en: "S:we=우리는 / X:don't=~하지 않는다 / V:go=가다 / P:to school=학교에 / T:on Sundays=일요일에는" },
      { ko: 'S:그녀는 / O:텔레비전을 / V:보지 / X:않는다', en: "S:she=그녀는 / X:doesn't=~하지 않는다 / V:watch=보다 / O:TV=텔레비전을", trap: 'V:watches', why: "doesn't 뒤에는 원래 모양(watch)을 써요." },
      { ko: 'S:나는 / T:오늘 / O:숙제가 / V:없다', en: "S:I=나는 / X:don't=~하지 않는다 / V:have=가지고 있다 / O:homework=숙제를 / T:today=오늘" },
      { ko: 'S:너는 / O:사과를 / V:좋아하니', en: 'X:do=(묻기) ~하니? / S:you=너는 / V:like=좋아하다 / O:apples=사과를', end: '?' },
      { ko: 'S:그는 / O:축구를 / V:하니', en: 'X:does=(묻기) ~하니? / S:he=그는 / V:play=하다 / O:soccer=축구를', end: '?', trap: 'X:do', why: 'he(그)는 한 사람이라 Does로 물어요.' },
      { ko: 'S:너는 / V:수영할 / X:수 있니', en: 'X:can=(묻기) ~할 수 있니? / S:you=너는 / V:swim=수영하다', end: '?' },
      { ko: 'S:그들은 / P:서울에 / V:사니', en: 'X:do=(묻기) ~하니? / S:they=그들은 / V:live=살다 / P:in Seoul=서울에', end: '?' },
      { ko: 'S:너의 언니는 / O:피아노를 / V:치니', en: 'X:does=(묻기) ~하니? / S:your sister=너의 언니는 / V:play=치다 / O:the piano=피아노를', end: '?', trap: 'V:plays', why: 'Does로 물을 때는 원래 모양(play)을 써요.' },
    ],
  },
  {
    id: 7, emoji: '🎁', title: '뒤에서 꾸며 주기',
    rule: [['S'], ['A'], ['V'], ['…', true]],
    ruleText: "책상 위의 책 → the book + on the desk (꾸밈말이 뒤에!)",
    tip: "한국어는 '책상 위의 책'처럼 꾸며 주는 말이 앞에 오지만, 영어는 'the book on the desk'처럼 뒤에 붙어요.",
    pattern: /^(SAVC|SAV|SVOA|SVPA)$/,
    items: [
      { ko: 'A:책상 위의 / S:책은 / C:내 것이다', en: 'S:the book=책은 / A:on the desk=책상 위의 / V:is=~이다 / C:mine=내 것' },
      { ko: 'A:모자를 쓴 / S:소녀가 / V:웃는다', en: 'S:the girl=소녀가 / A:with a hat=모자를 쓴 / V:smile+s=웃는다' },
      { ko: 'S:나는 / A:수영장에 있는 / O:소년을 / V:안다', en: 'S:I=나는 / V:know=안다 / O:the boy=소년을 / A:in the pool=수영장에 있는' },
      { ko: 'A:상자 안의 / S:고양이는 / C:귀엽다', en: 'S:the cat=고양이는 / A:in the box=상자 안의 / V:is=~이다 / C:cute=귀여운' },
      { ko: 'S:나는 / A:긴 머리의 / O:소녀를 / V:만났다', en: 'S:I=나는 / V:met=만났다 / O:a girl=소녀를 / A:with long hair=긴 머리의' },
      { ko: 'A:벽에 걸린 / S:그림은 / C:아름답다', en: 'S:the picture=그림은 / A:on the wall=벽에 걸린 / V:is=~이다 / C:beautiful=아름다운' },
      { ko: 'S:그는 / A:파란 지붕의 / P:집에 / V:산다', en: 'S:he=그는 / V:live+s=산다 / P:in the house=집에 / A:with a blue roof=파란 지붕의' },
      { ko: 'A:창가의 / S:소년은 / C:내 친구이다', en: 'S:the boy=소년은 / A:by the window=창가의 / V:is=~이다 / C:my friend=내 친구' },
      { ko: 'A:냉장고 안의 / S:우유는 / C:차갑다', en: 'S:the milk=우유는 / A:in the fridge=냉장고 안의 / V:is=~이다 / C:cold=차가운' },
      { ko: 'S:우리는 / A:공원 옆의 / P:식당에 / V:갔다', en: 'S:we=우리는 / V:went=갔다 / P:to the restaurant=식당에 / A:next to the park=공원 옆의' },
    ],
  },
];

// 글로 쓴 문장을 앱이 쓰는 모양으로 바꾼다
(() => {
  const split = (s) => s.split(' / ').map((part) => {
    const i = part.indexOf(':');
    return { role: part.slice(0, i), text: part.slice(i + 1) };
  });
  for (const st of window.STAGES) {
    st.items = st.items.map((it, n) => {
      const en = split(it.en).map((c, i) => {
        const [raw, gloss] = c.text.split('=');
        // 'walk+s' 처럼 + 뒤는 동사 꼬리(s·es·ies): 정답 화면에서 색으로 보여 준다
        const m = raw.match(/^(.*?)\+([a-z]+)(.*)$/);
        const tail = m ? { pre: m[1], tail: m[2], post: m[3] } : null;
        return { id: `e${i}`, role: c.role, text: raw.replace('+', ''), gloss, tail };
      });
      let trap = null;
      if (it.trap) {
        trap = { id: 'trap', ...split(it.trap)[0], why: it.why, trap: true };
        // 누가에 따라 s 꼬리를 붙이는지 헷갈리게 하는 카드인지 (도움말 X 가 없는 문장의 동사)
        const v = en.find((c) => c.role === 'V');
        const stem = (w) => w.replace(/ies$/, 'y').replace(/(sh|ch|x|o|s)es$/, '$1').replace(/s$/, '');
        if (trap.role === 'V' && !en.some((c) => c.role === 'X') && stem(trap.text) === stem(v.text)) trap.kind = 's';
      }
      return { key: `${st.id}-${n + 1}`, ko: split(it.ko), en, trap, end: it.end || '.' };
    });
  }
})();
