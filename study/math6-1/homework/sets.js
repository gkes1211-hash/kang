// 문제집 오답 세트 (부모님이 보낸 문제집 사진에서 Claude가 옮겨 적은 문제)
//
// 세트를 추가하는 방법 (Claude가 할 일):
//   1. 사진 속 문제를 글(text)과 그림(figure, draw/figure.js의 geo·digits 등)으로 옮겨 적어요. 사진 파일은 올리지 않아요.
//   2. 정답(answer)을 직접 계산해 확인하고, 아이가 쓴 답(childAnswer, childValue)이 있으면 왜 틀렸는지(diagnosis)를 적어요.
//      diagnosis.cause: concept(개념 부족) | calc(계산 실수) | condition(조건 놓침) | form(약분·표현 미완성)
//   3. 풀이(solution)는 한 단계씩 열어 보는 줄 목록, 힌트(hints)는 꼭 3개.
//   4. 연습 문제(practice)는 같은 유형의 문제 틀 { tid, level }을 먼저 쓰고, 맞는 틀이 없으면 { custom: 문제 }를 직접 적어요.
//   5. node tests/run.js 로 검사한 뒤 main에 올려요.
//   kind: 'wrong'(틀린 문제) | 'unknown'(모르는 문제, childAnswer·diagnosis 없이 풀이부터)
//   틀린 표시만 있고 아이 답이 문제집에 없을 때(다른 곳에 풀었을 때): childAnswer·diagnosis 대신
//     mistakes: [{ value: 그 실수를 했을 때 나오는 답, cause, title, msg }, …] (2개 이상)
//     → 아이가 앱에서 다시 풀 때 낸 답이 이 중 하나와 같으면 그 원인을 보여 주고, 아니면 목록을 보여 줘요.
(function () {
  'use strict';
  const M5 = globalThis.M5;
  // 6학년 1학기 문제집 사진을 받으면 여기에 세트를 넣어요. (형식은 5학년 앱 study/math5/homework/sets.js 를 참고)
  M5.addHomework([]);
})();
