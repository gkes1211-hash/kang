// 💬 오늘의 대화: 날마다 바뀌는 일상 주제. 상대가 영어로 묻고(소리), 나는 오늘 내 답을 골라 영어로 말한다.
// 주제: [id, 이모지, 이름, Claude에게 할 말, [ [상대 질문, 질문 뜻, 내 대답 틀({}), 대답 뜻 틀({}), [ '한국어 보기|영어', ... ]], ... ]]
'use strict';

window.TALKS = [
  ['weather', '☀️', '오늘 날씨', '오늘 날씨 이야기로 영어 대화해 줘', [
    ['How\'s the weather today?', '오늘 날씨 어때요?', 'It\'s {} today.', '오늘은 {}.', ['맑아요|sunny', '흐려요|cloudy', '비가 와요|rainy', '눈이 와요|snowy', '바람이 불어요|windy']],
    ['Is it cold outside?', '밖에 추워요?', 'It\'s {}.', '{}.', ['정말 추워요|really cold', '좀 쌀쌀해요|a little chilly', '따뜻해요|warm', '꽤 더워요|pretty hot']],
    ['What are you wearing today?', '오늘 뭐 입었어요?', 'I\'m wearing {}.', '{} 입었어요.', ['두꺼운 패딩을|a thick padded coat', '가벼운 재킷을|a light jacket', '스웨터를|a sweater', '티셔츠를|a T-shirt']],
    ['Do you like this kind of weather?', '이런 날씨 좋아해요?', '{}', '{}', ['네, 정말 좋아요.|Yes, I love it.', '그저 그래요.|It\'s okay.', '아니요, 별로예요.|Not really.']],
  ]],
  ['mood', '🙂', '오늘 기분', '오늘 기분 이야기로 영어 대화해 줘', [
    ['How are you feeling today?', '오늘 기분 어때요?', 'I feel {} today.', '오늘 {}.', ['아주 좋아요|great', '괜찮아요|okay', '피곤해요|tired', '좀 스트레스받아요|a little stressed', '행복해요|happy']],
    ['Why is that?', '왜 그래요?', 'Because {}.', '{}.', ['잠을 잘 자서요|I slept well', '바쁜 하루라서요|I had a busy day', '날씨가 좋아서요|the weather is nice', '좋은 소식이 있어서요|I got some good news', '잠을 잘 못 자서요|I didn\'t sleep well']],
    ['What will you do to relax?', '쉬려고 뭘 할 거예요?', 'I\'m going to {} tonight.', '오늘 밤엔 {}.', ['따뜻한 물에 목욕할 거예요|take a hot bath', '영화를 볼 거예요|watch a movie', '일찍 잘 거예요|go to bed early', '산책할 거예요|take a walk']],
  ]],
  ['food', '🍚', '오늘 먹은 것', '오늘 먹은 음식 이야기로 영어 대화해 줘', [
    ['What did you have for lunch today?', '오늘 점심 뭐 먹었어요?', 'I had {} for lunch.', '점심으로 {} 먹었어요.', ['김치찌개를|kimchi stew', '샌드위치를|a sandwich', '국수를|noodles', '밥이랑 국을|rice and soup', '샐러드를|a salad']],
    ['How was it?', '어땠어요?', 'It was {}.', '{}.', ['맛있었어요|delicious', '그냥 그랬어요|just okay', '너무 짰어요|too salty', '좀 매웠어요|a little spicy']],
    ['What do you want for dinner?', '저녁엔 뭐 먹고 싶어요?', 'I want to have {} for dinner.', '저녁엔 {} 먹고 싶어요.', ['치킨을|chicken', '피자를|pizza', '가벼운 걸|something light', '한식을|Korean food']],
  ]],
  ['day', '📝', '오늘 한 일', '오늘 하루 이야기로 영어 대화해 줘', [
    ['What did you do today?', '오늘 뭐 했어요?', 'Today, I {}.', '오늘은 {}.', ['하루 종일 일했어요|worked all day', '집 청소를 했어요|cleaned the house', '친구를 만났어요|met a friend', '장을 봤어요|went grocery shopping', '집에 있었어요|stayed home']],
    ['Was it a busy day?', '바쁜 하루였어요?', 'It was {} day.', '{} 하루였어요.', ['바쁜|a busy', '여유로운|a relaxing', '긴|a long', '좋은|a good']],
    ['What was the best part of your day?', '오늘 제일 좋았던 건 뭐예요?', 'The best part was {}.', '제일 좋았던 건 {}.', ['점심시간이었어요|lunch', '커피 마신 거였어요|my coffee break', '가족과 이야기한 거였어요|talking with my family', '집에 온 거였어요|coming home']],
  ]],
  ['sleep', '😴', '어젯밤 잠', '잠 이야기로 영어 대화해 줘', [
    ['Did you sleep well last night?', '어젯밤 잘 잤어요?', '{}', '{}', ['네, 잘 잤어요.|Yes, I slept well.', '별로요. 자꾸 깼어요.|Not really. I kept waking up.', '아니요, 너무 늦게 잤어요.|No, I went to bed too late.']],
    ['What time did you go to bed?', '몇 시에 잤어요?', 'I went to bed at {}.', '{}에 잤어요.', ['10시|ten', '11시|eleven', '12시|midnight', '1시|one']],
    ['How do you feel now?', '지금은 어때요?', 'I feel {}.', '{}.', ['개운해요|refreshed', '졸려요|sleepy', '괜찮아요|okay']],
  ]],
  ['coffee', '☕', '오늘 마신 것', '커피나 음료 이야기로 영어 대화해 줘', [
    ['Did you drink coffee today?', '오늘 커피 마셨어요?', 'I had {} today.', '오늘 {} 마셨어요.', ['커피 한 잔|one cup of coffee', '커피 두 잔|two cups of coffee', '커피 말고 차를|tea, not coffee', '커피 말고 물만|only water']],
    ['Where did you get it?', '어디서 샀어요?', 'I got it {}.', '{}.', ['회사 근처 카페에서요|at a cafe near my office', '집에서 만들었어요|at home', '편의점에서요|from a convenience store']],
    ['When do you usually drink it?', '보통 언제 마셔요?', 'I usually drink it {}.', '보통 {} 마셔요.', ['아침에|in the morning', '점심 먹고|after lunch', '하루 종일|all day']],
  ]],
  ['tonight', '🌙', '오늘 밤 계획', '오늘 저녁 계획 이야기로 영어 대화해 줘', [
    ['What are you doing tonight?', '오늘 밤에 뭐 해요?', 'Tonight, I\'m going to {}.', '오늘 밤엔 {}.', ['저녁을 만들 거예요|cook dinner', '드라마를 볼 거예요|watch a drama', '영어 공부할 거예요|study English', '친구를 만날 거예요|meet a friend', '집에서 쉴 거예요|rest at home']],
    ['What time will you go to bed?', '몇 시에 잘 거예요?', 'I\'ll go to bed around {}.', '{}쯤 잘 거예요.', ['10시|ten', '11시|eleven', '12시|midnight']],
    ['Do you have plans for tomorrow?', '내일 계획 있어요?', 'Tomorrow, I have to {}.', '내일은 {}.', ['일찍 일어나야 해요|get up early', '출근해야 해요|go to work', '아이를 학교에 데려다줘야 해요|take my kid to school', '은행에 가야 해요|go to the bank']],
  ]],
  ['weekend', '🗓', '이번 주말', '주말 계획 이야기로 영어 대화해 줘', [
    ['Any plans for the weekend?', '주말에 계획 있어요?', 'This weekend, I\'m going to {}.', '이번 주말엔 {}.', ['푹 쉴 거예요|relax at home', '등산 갈 거예요|go hiking', '부모님 댁에 갈 거예요|visit my parents', '쇼핑 갈 거예요|go shopping']],
    ['Who are you going with?', '누구랑 해요?', 'I\'m going with {}.', '{} 같이 해요.', ['가족과|my family', '친구와|a friend', '아이와|my kid']],
    ['Sounds fun! What are you looking forward to?', '재밌겠네요! 뭐가 기대돼요?', 'I\'m looking forward to {}.', '{} 기대돼요.', ['맛있는 음식이|the food', '푹 쉬는 게|getting some rest', '가족과의 시간이|time with my family']],
  ]],
  ['shopping', '🛒', '오늘 산 것', '오늘 쇼핑한 이야기로 영어 대화해 줘', [
    ['Did you buy anything today?', '오늘 뭐 샀어요?', 'I bought {} today.', '오늘 {} 샀어요.', ['장거리를|some groceries', '옷을|some clothes', '책을|a book', '아무것도 안|nothing']],
    ['Where did you buy it?', '어디서 샀어요?', 'I bought it {}.', '{}.', ['인터넷으로요|online', '마트에서요|at the supermarket', '시장에서요|at the market']],
    ['Was it expensive?', '비쌌어요?', 'It was {}.', '{}.', ['쌌어요|cheap', '좀 비쌌어요|a little expensive', '할인 중이었어요|on sale']],
  ]],
  ['walk', '🚶', '오늘 운동', '운동이나 산책 이야기로 영어 대화해 줘', [
    ['Did you exercise today?', '오늘 운동했어요?', '{}', '{}', ['네, 산책했어요.|Yes, I went for a walk.', '네, 헬스장에 갔어요.|Yes, I went to the gym.', '아니요, 너무 바빴어요.|No, I was too busy.']],
    ['How many steps did you walk?', '몇 걸음 걸었어요?', 'I walked about {} steps.', '{} 걸음쯤 걸었어요.', ['3천|three thousand', '5천|five thousand', '1만|ten thousand']],
    ['What do you want to do more?', '더 하고 싶은 건요?', 'I want to {} more.', '{} 더 하고 싶어요.', ['걷기를|walk', '스트레칭을|stretch', '운동을|exercise']],
  ]],
  ['watch', '📺', '오늘 본 것', '드라마나 영상 이야기로 영어 대화해 줘', [
    ['What did you watch today?', '오늘 뭐 봤어요?', 'I watched {}.', '{} 봤어요.', ['한국 드라마를|a Korean drama', '뉴스를|the news', '요리 프로그램을|a cooking show', '유튜브 영상을|some YouTube videos']],
    ['How was it?', '어땠어요?', 'It was {}.', '{}.', ['웃겼어요|funny', '슬펐어요|sad', '재밌었어요|interesting', '지루했어요|boring']],
    ['When do you usually watch TV?', '보통 언제 TV를 봐요?', 'I usually watch TV {}.', '보통 {} 봐요.', ['저녁 먹고|after dinner', '자기 전에|before bed', '주말에|on weekends']],
  ]],
  ['family', '👨‍👩‍👧', '오늘 우리 집', '가족 이야기로 영어 대화해 줘', [
    ['How\'s your family?', '가족은 잘 지내요?', 'My family is {}.', '우리 가족은 {}.', ['잘 지내요|doing well', '좀 바빠요|a little busy', '건강해요|healthy']],
    ['What did your kid do today?', '오늘 아이는 뭐 했어요?', 'Today, my kid {}.', '오늘 우리 아이는 {}.', ['학교에 갔어요|went to school', '밖에서 놀았어요|played outside', '숙제를 했어요|did homework', '좀 아팠어요|was a little sick']],
    ['What will you do together tonight?', '오늘 밤 같이 뭐 할 거예요?', 'We\'re going to {} together.', '같이 {}.', ['저녁을 먹을 거예요|have dinner', '영화를 볼 거예요|watch a movie', '산책할 거예요|take a walk', '보드게임을 할 거예요|play a board game']],
  ]],
].map(([id, emoji, title, claude, qs]) => ({
  id, emoji, title, claude,
  qs: qs.map(([ask, askKo, en, ko, opts]) => ({ ask, askKo, en, ko, opts: opts.map((o) => { const [k, e] = o.split('|'); return { ko: k, en: e }; }) })),
}));
