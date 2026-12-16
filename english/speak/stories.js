// 🙋 나의 이야기: 내 답을 고르면 내 생활 영어 문단이 만들어진다.
// 질문마다 [질문, 영어 문장 틀({}), 한국어 문장 틀({}), [ '한국어 보기|영어', ... ]]
// 보기 대신 'name' 이면 이름을 직접 써요 (한글로 쓰면 영어 글자로 바꿔 줌).
'use strict';

window.STORIES = [
  ['me', '🙋', '자기소개', [
    ['이름이 뭐예요? (직접 써요)', 'Hi, I\'m {}.', '안녕하세요, 저는 {}.', 'name'],
    ['어디에 살아요?', 'I live in {}.', '저는 {}에 살아요.', ['서울|Seoul', '부산|Busan', '인천|Incheon', '대구|Daegu', '대전|Daejeon', '광주|Gwangju', '경기도|Gyeonggi-do']],
    ['나이대는요?', 'I\'m in my {}.', '저는 {}예요.', ['30대|thirties', '40대|forties', '50대|fifties']],
    ['영어 공부하는 까닭은요?', 'I\'m learning English {}.', '{} 영어를 배우고 있어요.', ['여행 가려고|for my trip', '아이와 함께하려고|with my kid', '일 때문에|for work', '그냥 재미로|for fun']],
  ]],
  ['day', '⏰', '나의 하루', [
    ['아침에 보통 몇 시에 일어나요?', 'I usually get up at {}.', '보통 {}에 일어나요.', ['6시|six', '7시|seven', '8시|eight', '9시|nine']],
    ['하루 시작은 어떻게 해요?', 'I go to work {}.', '{} 출근해요.', ['버스로|by bus', '지하철로|by subway', '차로|by car', '걸어서|on foot']],
    ['낮에는 주로 뭐 해요?', 'During the day, I {}.', '낮에는 {}', ['사무실에서 일해요|work in an office', '집안일을 해요|do housework', '손님을 만나요|meet customers', '집에서 일해요|work from home']],
    ['일 끝나고 뭐 해요?', 'After work, I {}.', '일 끝나고 {}', ['가족 저녁을 해요|cook dinner for my family', '운동해요|go to the gym', '쉬어요|take a rest', '아이 숙제를 봐 줘요|help my kid with homework']],
    ['보통 몇 시에 자요?', 'I go to bed at {}.', '{}에 자요.', ['10시|ten', '11시|eleven', '12시|midnight']],
  ]],
  ['family', '👨‍👩‍👧', '우리 가족', [
    ['누구랑 살아요?', 'I live with {}.', '{} 살아요.', ['남편, 아이와|my husband and my kid', '아내, 아이와|my wife and my kid', '남편과|my husband', '아내와|my wife', '부모님과|my parents']],
    ['아이가 있다면 몇 명이에요?', 'I have {}.', '{} 있어요.', ['아이 한 명|one child', '아이 두 명|two children', '아이 세 명|three children', '아직 없어요|no children']],
    ['아이(가족)는 어떤 사람이에요?', 'My kid is {}.', '우리 아이는 {}', ['정말 활발해요|very active', '호기심이 많아요|very curious', '좀 조용해요|a little quiet', '정말 재밌어요|really funny']],
    ['가족과 주말에 뭘 해요?', 'On weekends, we {}.', '주말엔 우리 가족은 {}', ['공원에 가요|go to the park', '외식해요|eat out', '영화를 봐요|watch movies', '집에서 쉬어요|relax at home']],
  ]],
  ['work', '💼', '하는 일', [
    ['무슨 일을 해요?', 'I work {}.', '저는 {} 일해요.', ['회사에서|for a company', '가게에서|at a store', '학교에서|at a school', '병원에서|at a hospital', '집에서 가족을 돌보며|at home, taking care of my family']],
    ['일은 어때요?', 'My job is {}.', '제 일은 {}', ['바빠요|busy', '재밌어요|interesting', '좀 힘들어요|a little hard', '괜찮아요|okay']],
    ['일주일에 며칠 일해요?', 'I work {} days a week.', '일주일에 {}일 일해요.', ['5|five', '4|four', '6|six', '3|three']],
    ['일에서 좋은 점은요?', 'I like my job because {}.', '{} 제 일이 좋아요.', ['사람들이 좋아서|the people are nice', '배우는 게 많아서|I learn a lot', '시간이 자유로워서|the hours are flexible', '집에서 가까워서|it\'s close to my home']],
  ]],
  ['hobby', '🎨', '취미', [
    ['쉬는 날 뭘 좋아해요?', 'In my free time, I like {}.', '쉬는 날엔 {} 좋아해요.', ['걷는 걸|walking', '드라마 보는 걸|watching dramas', '요리하는 걸|cooking', '등산하는 걸|hiking', '책 읽는 걸|reading']],
    ['얼마나 자주 해요?', 'I do it {}.', '{} 해요.', ['거의 매일|almost every day', '일주일에 한 번|once a week', '주말마다|every weekend', '가끔|sometimes']],
    ['누구랑 해요?', 'I usually do it {}.', '보통 {} 해요.', ['혼자|alone', '가족과|with my family', '친구와|with my friends']],
    ['해 보고 싶은 새 취미는요?', 'I want to try {}.', '{} 해 보고 싶어요.', ['요가를|yoga', '수영을|swimming', '사진 찍기를|photography', '기타를|playing the guitar']],
  ]],
  ['food', '🍜', '좋아하는 음식', [
    ['가장 좋아하는 음식은요?', 'My favorite food is {}.', '제일 좋아하는 음식은 {}.', ['김치찌개예요|kimchi stew', '파스타예요|pasta', '초밥이에요|sushi', '치킨이에요|fried chicken', '떡볶이예요|tteokbokki']],
    ['매운 음식은 어때요?', 'I {} spicy food.', '매운 음식을 {}.', ['정말 좋아해요|love', '좋아해요|like', '잘 못 먹어요|can\'t eat']],
    ['커피는 어떻게 마셔요?', 'I drink {}.', '{} 마셔요.', ['아이스 아메리카노를|iced americano', '라떼를|lattes', '커피는 안 마시고 차를|tea, not coffee']],
    ['못 먹거나 안 먹는 게 있어요?', 'I don\'t eat {}.', '{} 안 먹어요.', ['날 음식은|raw food', '고기는|meat', '해산물은|seafood', '너무 단 음식은|very sweet food']],
  ]],
  ['weekend', '📅', '지난 주말', [
    ['지난 주말에 어디 갔어요?', 'Last weekend, I went to {}.', '지난 주말에 {}에 갔어요.', ['공원|the park', '부모님 댁|my parents\' house', '마트|the supermarket', '바닷가|the beach']],
    ['누구랑 있었어요?', 'I was with {}.', '{} 같이 있었어요.', ['가족과|my family', '친구들과|my friends', '아이와|my kid']],
    ['뭘 했어요?', 'We {}.', '우리는 {}', ['맛있는 걸 먹었어요|ate something delicious', '많이 걸었어요|walked a lot', '영화를 봤어요|watched a movie', '푹 쉬었어요|got some good rest']],
    ['어땠어요?', 'It was {}.', '{}', ['정말 좋았어요|really nice', '재밌었어요|fun', '좀 피곤했어요|a little tiring', '평범했어요|just a normal weekend']],
  ]],
  ['home', '🏠', '사는 곳', [
    ['어떤 곳에 살아요?', 'I live in {}.', '{}에 살아요.', ['아파트|an apartment', '주택|a house', '작은 원룸|a small studio']],
    ['동네는 어때요?', 'My neighborhood is {}.', '우리 동네는 {}', ['조용해요|quiet', '편리해요|convenient', '좀 시끄러워요|a little noisy', '자연이 많아요|full of nature']],
    ['근처에 뭐가 있어요?', 'There is {} near my home.', '집 근처에 {} 있어요.', ['큰 공원이|a big park', '지하철역이|a subway station', '좋은 카페가|a nice cafe', '시장이|a market']],
    ['집에서 제일 좋아하는 곳은요?', 'My favorite place at home is {}.', '집에서 제일 좋아하는 곳은 {}.', ['거실이에요|the living room', '부엌이에요|the kitchen', '내 방이에요|my room', '베란다예요|the balcony']],
  ]],
  ['trip', '✈️', '여행 계획', [
    ['어디로 가고 싶어요?', 'I\'m planning a trip to {}.', '{} 여행을 계획하고 있어요.', ['미국으로|the United States', '유럽으로|Europe', '호주로|Australia', '동남아로|Southeast Asia', '캐나다로|Canada']],
    ['누구랑 가요?', 'I\'m going with {}.', '{} 같이 가요.', ['가족과|my family', '친구와|a friend', '아이와|my kid']],
    ['얼마나 있을 거예요?', 'I\'m going to stay for {}.', '{} 있을 거예요.', ['일주일|a week', '열흘|ten days', '2주|two weeks', '한 달|a month']],
    ['가서 제일 하고 싶은 건요?', 'I really want to {}.', '정말 {} 싶어요.', ['현지 음식을 먹어 보고|try the local food', '박물관에 가 보고|visit museums', '자연을 보고|see the nature', '현지 사람과 이야기해 보고|talk with local people']],
  ]],
  ['feel', '🌤', '요즘 나', [
    ['요즘 기분은 어때요?', 'These days, I feel {}.', '요즘 {}', ['좋아요|good', '좀 피곤해요|a little tired', '바빠요|busy', '설레요|excited']],
    ['요즘 신경 쓰는 건요?', 'I\'m trying to {}.', '{} 노력하고 있어요.', ['건강하게 먹으려고|eat healthy', '운동을 더 하려고|exercise more', '일찍 자려고|sleep earlier', '영어를 매일 하려고|practice English every day']],
    ['요즘 즐거운 일은요?', 'I enjoy {} these days.', '요즘 {} 즐거워요.', ['아침 산책이|my morning walks', '새 드라마가|a new drama', '아이와 노는 게|playing with my kid', '영어 공부가|studying English']],
    ['올해 목표는요?', 'This year, I want to {}.', '올해는 {} 싶어요.', ['영어로 대화하고|have a conversation in English', '여행을 가고|go on a trip', '건강해지고|get healthier', '새로운 걸 배우고|learn something new']],
  ]],
].map(([id, emoji, title, qs]) => ({
  id, emoji, title,
  qs: qs.map(([q, en, ko, opts]) => (opts === 'name' ? { q, en, ko, free: 'name', opts: [] }
    : { q, en, ko, opts: opts.map((o) => { const [k, e] = o.split('|'); return { ko: k, en: e }; }) })),
}));
