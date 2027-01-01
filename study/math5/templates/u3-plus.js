// 5학년 2학기 3단원 합동과 대칭 — 응용·심화 문제 종류 더하기 + 🏔️ 최상위 유형 더하기 (2026-12)
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const T = M5.text, X = M5.plus;
  const j = T.j;
  const { NA, P } = X;
  const A = X.mkA(3), TOP = X.mkTOP(3);
  const form = M5.topForm;
  const cm = (v) => `${v} cm`;
  const choice = (r, right, wrongs, msg) => ({ type: 'choice', options: r.shuffle([{ text: right, correct: true }, ...r.sample(wrongs, 3).map((t) => ({ text: t, correct: false, pattern: { cause: 'concept', msg } }))]) });
  const REG = { 3: '정삼각형', 4: '정사각형', 5: '정오각형', 6: '정육각형', 8: '정팔각형' };

  // ======================================================================
  // u3s1 도형의 합동
  const s1always = A({
    id: 'u3s1-always', sub: 'u3s1', tiers: [2], styleName: '항상 합동인 두 도형',
    build(r) {
      const YES = ['둘레가 같은 두 정사각형', '한 변의 길이가 같은 두 정삼각형', '세 변의 길이가 각각 같은 두 삼각형', '넓이가 같은 두 정사각형', '두 변의 길이와 그 사이의 각의 크기가 각각 같은 두 삼각형', '한 변의 길이와 그 양 끝 각의 크기가 각각 같은 두 삼각형'];
      const NO = ['넓이가 같은 두 직사각형', '둘레가 같은 두 직사각형', '세 각의 크기가 각각 같은 두 삼각형', '넓이가 같은 두 삼각형', '둘레가 같은 두 삼각형', '네 각이 모두 직각인 두 사각형', '한 변의 길이가 같은 두 직사각형', '둘레가 같은 두 마름모'];
      const right = r.pick(YES);
      return {
        text: '두 도형이 항상 서로 합동인 것을 고르세요.',
        answer: choice(r, right, NO, '모양과 크기가 같은지 생각해요. 모양이나 크기가 달라질 수 있으면 항상 합동은 아니에요.'),
        hints: ['합동: 모양과 크기가 같아서 포개었을 때 완전히 겹치는 도형', '넓이나 둘레만 같으면 모양이 다를 수 있어요.', `항상 합동인 것: ${right}`],
        solution: [`항상 합동: ${right}`],
        key: `u3s1-always|${right}`,
        data: { ans: right },
      };
    },
  });

  const s1tile = A({
    id: 'u3s1-tilecut', sub: 'u3s1', tiers: [3], styleName: '합동인 직사각형 잘라 내기',
    build(r) {
      const c = r.int(2, 6), d = r.int(2, 6), W = c * r.int(2, 6) + r.int(0, c - 1), H = d * r.int(2, 6) + r.int(0, d - 1);
      if (c === d) return null;
      const want = Math.floor(W / c) * Math.floor(H / d);
      return {
        text: `가로 ${cm(W)}, 세로 ${cm(H)}인 직사각형 모양의 종이가 있어요. 이 종이에서 가로 ${cm(c)}, 세로 ${cm(d)}인 서로 합동인 직사각형을 같은 방향으로 잘라 내려고 해요. 최대 몇 장까지 잘라 낼 수 있나요?`,
        answer: NA(want, '장'),
        patterns: P([{ value: Math.floor((W * H) / (c * d)), cause: 'concept', msg: '넓이로 나누면 안 돼요. 가로와 세로에 각각 몇 장씩 들어가는지 세어요.' }, { value: Math.ceil(W / c) * Math.ceil(H / d), cause: 'calc', msg: '모자란 부분으로는 자를 수 없으니 버림해요.' }], want),
        hints: [`가로에 들어가는 수: ${W} ÷ ${c} → ${Math.floor(W / c)}장`, `세로에 들어가는 수: ${H} ÷ ${d} → ${Math.floor(H / d)}장`, `${Math.floor(W / c)} × ${Math.floor(H / d)} = ${want}(장)`],
        solution: [`가로: ${Math.floor(W / c)}장`, `세로: ${Math.floor(H / d)}장`, `모두: ${Math.floor(W / c)} × ${Math.floor(H / d)} = ${want}(장)`],
        key: `u3s1-tilecut|${W}|${H}|${c}|${d}`,
        data: { want },
      };
    },
  });

  const s1row = A({
    id: 'u3s1-rowsq', sub: 'u3s1', tiers: [2], styleName: '합동인 정사각형을 이어 붙인 둘레',
    build(r) {
      const s = r.int(2, 12), k = r.int(2, 7);
      const want = s * (2 * k + 2);
      return {
        text: `둘레가 ${cm(4 * s)}인 정사각형과 합동인 정사각형 ${k}개를 겹치지 않게 한 줄로 이어 붙여 직사각형을 만들었어요. 만든 직사각형의 둘레는 몇 cm인가요?`,
        figure: { type: 'geo', polys: Array.from({ length: k }, (_, i) => ({ pts: [[i, 0], [i + 1, 0], [i + 1, 1], [i, 1]], cls: 'shape-a' })), scale: 34, pad: 0.4 },
        answer: NA(want, 'cm'),
        patterns: P([{ value: 4 * s * k, cause: 'concept', msg: '붙은 변은 둘레가 아니에요.' }, { value: s * (k + 1), cause: 'calc', msg: '위와 아래의 변을 모두 세어요.' }], want),
        hints: [`정사각형의 한 변: ${4 * s} ÷ 4 = ${s}(cm)`, `직사각형의 가로 ${s * k} cm, 세로 ${s} cm`, `(${s * k} + ${s}) × 2 = ${want}(cm)`],
        solution: [`한 변: ${4 * s} ÷ 4 = ${s}(cm)`, `가로: ${s} × ${k} = ${s * k}(cm)`, `둘레: (${s * k} + ${s}) × 2 = ${want}(cm)`],
        key: `u3s1-rowsq|${s}|${k}`,
        data: { want },
      };
    },
  });

  const s1fold = A({
    id: 'u3s1-foldhalf', sub: 'u3s1', tiers: [3], styleName: '반으로 접어 생긴 합동인 도형',
    build(r) {
      const h = r.int(2, 12), b = r.int(2, 15);
      const a = 2 * h;
      if (h === b) return null;
      const Hp = 2 * (h + b), want = 2 * (a + b);
      return {
        text: `직사각형 모양의 종이를 가로의 가운데에서 반으로 접어 서로 합동인 직사각형 2개가 생기게 했어요. 처음 종이의 가로는 ${cm(a)}이고, 접어서 생긴 직사각형 하나의 둘레는 ${cm(Hp)}예요. 처음 종이의 둘레는 몇 cm인가요?`,
        answer: NA(want, 'cm'),
        patterns: P([{ value: 2 * Hp, cause: 'concept', msg: '접은 선은 처음 종이의 둘레가 아니에요.' }, { value: Hp + h, cause: 'calc', msg: '처음 종이의 세로를 먼저 구해요.' }], want),
        hints: [`작은 직사각형: 가로 ${a} ÷ 2 = ${h}(cm)`, `작은 직사각형의 세로: ${Hp} ÷ 2 - ${h} = ${b}(cm) → 처음 종이의 세로와 같아요.`, `처음 종이의 둘레: (${a} + ${b}) × 2 = ${want}(cm)`],
        solution: [`작은 직사각형의 가로: ${a} ÷ 2 = ${h}`, `세로: ${Hp} ÷ 2 - ${h} = ${b}`, `처음 둘레: (${a} + ${b}) × 2 = ${want}`],
        key: `u3s1-foldhalf|${h}|${b}`,
        data: { want },
      };
    },
  });

  // u3s2 합동인 도형의 성질: 합동인 두 직사각형을 붙이기 (심화)
  const s2join = A({
    id: 'u3s2-tworect', sub: 'u3s2', tiers: [3], styleName: '합동인 직사각형 두 개를 붙이면',
    build(r) {
      const a = r.int(2, 9), L = r.int(2 * a + 1, 2 * a + 15);
      const Pb = 2 * (L + 2 * a), want = L * a;
      return {
        text: `서로 합동인 직사각형 2개를 긴 변끼리 맞붙여서 큰 직사각형을 만들었더니 둘레가 ${cm(Pb)}가 되었어요. 처음 직사각형의 짧은 변이 ${cm(a)}일 때, 처음 직사각형 하나의 넓이는 몇 cm²인가요?`,
        figure: { type: 'geo', polys: [{ pts: [[0, 0], [4, 0], [4, 1.2], [0, 1.2]], cls: 'shape-a' }, { pts: [[0, 1.2], [4, 1.2], [4, 2.4], [0, 2.4]], cls: 'shape-b' }], scale: 34, pad: 0.4 },
        answer: NA(want, 'cm²'),
        patterns: P([{ value: 2 * L * a, cause: 'condition', msg: '큰 직사각형의 넓이예요. 하나의 넓이를 구해요.' }, { value: (Pb / 2 - a) * a, cause: 'concept', msg: '큰 직사각형의 세로는 짧은 변 2개예요.' }], want),
        hints: [`큰 직사각형: 가로 = 긴 변, 세로 = ${a} × 2 = ${2 * a}(cm)`, `긴 변: ${Pb} ÷ 2 - ${2 * a} = ${L}(cm)`, `넓이: ${L} × ${a} = ${want}(cm²)`],
        solution: [`큰 직사각형의 세로: ${a} × 2 = ${2 * a}`, `긴 변: ${Pb} ÷ 2 - ${2 * a} = ${L}`, `넓이: ${L} × ${a} = ${want}`],
        key: `u3s2-tworect|${a}|${L}`,
        data: { want },
      };
    },
  });

  // ======================================================================
  // 🏔️ 최상위
  // u3s1: 방향을 골라 가장 많이 자르기
  const t1max = TOP({
    id: 'u3s1-top-mostcut', sub: 'u3s1', styleName: '최상위: 방향을 바꾸어 가장 많이 자르기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const c = r.int(2, 6), d = r.int(c + 1, 9), W = r.int(10, 40), H = r.int(10, 40);
      const n1 = Math.floor(W / c) * Math.floor(H / d), n2 = Math.floor(W / d) * Math.floor(H / c);
      if (n1 === n2) return null;
      const best = Math.max(n1, n2);
      const want = f === 0 ? best : W * H - best * c * d;
      if (want <= 0) return null;
      return {
        text: `가로 ${cm(W)}, 세로 ${cm(H)}인 직사각형 모양 종이에서 가로 ${cm(c)}, 세로 ${cm(d)}인 서로 합동인 직사각형을 잘라 내려고 해요. 모두 같은 방향으로 자르되, 종이를 돌려서 방향을 골라도 돼요. ${f === 0 ? '최대 몇 장까지 잘라 낼 수 있나요?' : '가장 많이 잘라 냈을 때 남는 종이의 넓이는 몇 cm²인가요?'}`,
        answer: NA(want, f === 0 ? '장' : 'cm²'),
        patterns: P([{ value: f === 0 ? Math.min(n1, n2) : W * H - Math.min(n1, n2) * c * d, cause: 'condition', msg: '방향을 바꾸어 두 가지를 모두 계산해 비교해요.' }, { value: f === 0 ? Math.floor((W * H) / (c * d)) : W * H - Math.floor((W * H) / (c * d)) * c * d, cause: 'concept', msg: '넓이로 나누면 안 돼요.' }], want),
        hints: [`그대로: ${Math.floor(W / c)} × ${Math.floor(H / d)} = ${n1}(장)`, `돌려서: ${Math.floor(W / d)} × ${Math.floor(H / c)} = ${n2}(장)`, f === 0 ? `더 많은 쪽: ${best}장` : `남는 종이: ${W} × ${H} - ${c} × ${d} × ${best} = ${want}(cm²)`],
        solution: [`그대로: ${Math.floor(W / c)} × ${Math.floor(H / d)} = ${n1}`, `돌려서: ${Math.floor(W / d)} × ${Math.floor(H / c)} = ${n2}`, ...(f === 0 ? [`최대: ${best}`] : [`남는 종이: ${W * H} - ${c * d} × ${best} = ${want}`])],
        key: `u3s1-top-mostcut|${f}|${W}|${H}|${c}|${d}`,
        data: { want },
      };
    },
  });

  // u3s1: 두 번 접어 합동인 4칸
  const t1fold4 = TOP({
    id: 'u3s1-top-foldtwice', sub: 'u3s1', styleName: '최상위: 두 번 접어 생긴 합동인 4칸',
    build(r, lv, v) {
      const f = form(r, v, 2);
      if (f === 0) {
        const q = r.int(2, 6), b = r.int(2, 15);
        const a = 4 * q;
        if (q === b) return null;
        const Q = 2 * (q + b), want = 2 * (a + b);
        return {
          text: `가로가 ${cm(a)}인 직사각형 모양 종이를 가로 방향으로 반씩 두 번 접었다 펴서 서로 합동인 길쭉한 직사각형 4칸이 생기게 했어요. 한 칸의 둘레가 ${cm(Q)}일 때, 처음 종이의 둘레는 몇 cm인가요?`,
          answer: NA(want, 'cm'),
          patterns: P([{ value: 4 * Q, cause: 'concept', msg: '접은 선은 처음 종이의 둘레가 아니에요.' }, { value: 2 * (a / 2 + b), cause: 'condition', msg: '반씩 두 번 접으면 4칸이에요.' }], want),
          hints: [`한 칸의 가로: ${a} ÷ 4 = ${q}(cm)`, `한 칸의 세로: ${Q} ÷ 2 - ${q} = ${b}(cm) = 처음 종이의 세로`, `처음 둘레: (${a} + ${b}) × 2 = ${want}(cm)`],
          solution: [`한 칸의 가로: ${a} ÷ 4 = ${q}`, `세로: ${Q} ÷ 2 - ${q} = ${b}`, `처음 둘레: (${a} + ${b}) × 2 = ${want}`],
          key: `u3s1-top-foldtwice|0|${q}|${b}`,
          data: { want },
        };
      }
      const x = r.int(2, 9), y = r.int(2, 9);
      if (x === y) return null;
      const Q = 2 * (x + y), want = 2 * (2 * x + 2 * y);
      const S = x * y;
      return {
        text: `직사각형 모양 종이를 가로로 한 번, 세로로 한 번 반씩 접었다 펴서 서로 합동인 직사각형 4칸이 생기게 했어요. 한 칸의 넓이는 ${S} cm²이고 둘레는 ${cm(Q)}예요. 처음 종이의 둘레는 몇 cm인가요?`,
        answer: NA(want, 'cm'),
        patterns: P([{ value: Q, cause: 'condition', msg: '한 칸의 둘레예요. 처음 종이는 가로와 세로가 각각 2배예요.' }, { value: 4 * Q, cause: 'concept', msg: '접은 선은 둘레가 아니에요.' }], want),
        hints: [`한 칸의 가로와 세로의 합: ${Q} ÷ 2 = ${x + y}(cm)`, '처음 종이의 가로와 세로는 한 칸의 가로, 세로의 2배예요.', `처음 둘레: ${x + y} × 2 × 2 = ${want}(cm)`],
        solution: [`한 칸의 가로 + 세로: ${Q} ÷ 2 = ${x + y}`, `처음 종이의 가로 + 세로: ${x + y} × 2 = ${2 * (x + y)}`, `처음 둘레: ${2 * (x + y)} × 2 = ${want}`],
        key: `u3s1-top-foldtwice|1|${x}|${y}`,
        data: { want },
      };
    },
  });

  // u3s2: 합동인 두 삼각형을 붙인 사각형
  const t2tri = TOP({
    id: 'u3s2-top-jointri', sub: 'u3s2', styleName: '최상위: 합동인 삼각형 두 개를 붙인 사각형',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = r.int(4, 15), b = r.int(4, 15), c = r.int(Math.abs(a - b) + 1, a + b - 1);
      if (a === b || c === a || c === b) return null;
      const Pq = 2 * (a + b);
      if (f === 0) {
        return {
          text: `세 변의 길이가 ${cm(a)}, ${cm(b)}, ${cm(c)}인 삼각형과 이 삼각형과 합동인 삼각형을 ${cm(c)}인 변끼리 꼭 맞게 붙여서 사각형을 만들었어요. 만든 사각형의 둘레는 몇 cm인가요?`,
          answer: NA(Pq, 'cm'),
          patterns: P([{ value: 2 * (a + b + c), cause: 'concept', msg: '붙인 변은 사각형의 둘레가 아니에요.' }, { value: a + b, cause: 'condition', msg: '삼각형 2개의 변이 모두 둘레가 돼요.' }], Pq),
          hints: [`붙인 변 ${c} cm는 안쪽으로 들어가요.`, `사각형의 변: ${a}, ${b}, ${a}, ${b} cm`, `둘레: (${a} + ${b}) × 2 = ${Pq}(cm)`],
          solution: [`삼각형 2개의 둘레의 합: (${a} + ${b} + ${c}) × 2 = ${2 * (a + b + c)}`, `붙인 변 2개: ${c} × 2 = ${2 * c}`, `사각형의 둘레: ${2 * (a + b + c)} - ${2 * c} = ${Pq}`],
          key: `u3s2-top-jointri|0|${a}|${b}|${c}`,
          data: { want: Pq },
        };
      }
      return {
        text: `한 삼각형과 이 삼각형과 합동인 삼각형을 한 변끼리 꼭 맞게 붙여서 둘레가 ${cm(Pq)}인 사각형을 만들었어요. 처음 삼각형의 둘레가 ${cm(a + b + c)}일 때, 붙인 변의 길이는 몇 cm인가요?`,
        answer: NA(c, 'cm'),
        patterns: P([{ value: a + b + c - Pq / 2, cause: 'calc', msg: '삼각형 2개의 둘레의 합에서 사각형의 둘레를 빼요.' }, { value: 2 * c, cause: 'condition', msg: '붙인 변 2개의 길이예요. 한 변을 구해요.' }], c),
        hints: [`삼각형 2개의 둘레의 합: ${a + b + c} × 2 = ${2 * (a + b + c)}(cm)`, `붙인 변 2개가 둘레에서 빠졌어요: ${2 * (a + b + c)} - ${Pq} = ${2 * c}(cm)`, `붙인 변: ${2 * c} ÷ 2 = ${c}(cm)`],
        solution: [`삼각형 2개의 둘레: ${a + b + c} × 2 = ${2 * (a + b + c)}`, `빠진 길이: ${2 * (a + b + c)} - ${Pq} = ${2 * c}`, `붙인 변: ${2 * c} ÷ 2 = ${c}`],
        key: `u3s2-top-jointri|1|${a}|${b}|${c}`,
        data: { want: c },
      };
    },
  });

  // u3s2: 바람개비 모양 (합동인 직사각형 4개)
  const t2pin = TOP({
    id: 'u3s2-top-pinwheel', sub: 'u3s2', styleName: '최상위: 합동인 직사각형 4개로 만든 정사각형',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = r.int(2, 8), L = r.int(2 * a + 1, 2 * a + 12);
      const c = L - 2 * a;
      const fig = { type: 'geo', polys: [
        { pts: [[0, 0], [3.5, 0], [3.5, 1.5], [0, 1.5]], cls: 'shape-a' }, { pts: [[3.5, 0], [5, 0], [5, 3.5], [3.5, 3.5]], cls: 'shape-a' },
        { pts: [[1.5, 3.5], [5, 3.5], [5, 5], [1.5, 5]], cls: 'shape-a' }, { pts: [[0, 1.5], [1.5, 1.5], [1.5, 5], [0, 5]], cls: 'shape-a' },
        { pts: [[1.5, 1.5], [3.5, 1.5], [3.5, 3.5], [1.5, 3.5]], cls: 'shape-b' }], scale: 30, pad: 0.4 };
      if (f === 0) {
        return {
          text: `한 변이 ${cm(L)}인 정사각형을 그림처럼 서로 합동인 직사각형 4개와 가운데 정사각형 1개로 나누었어요. 직사각형의 짧은 변이 ${cm(a)}일 때, 가운데 정사각형의 넓이는 몇 cm²인가요?`,
          figure: fig,
          answer: NA(c * c, 'cm²'),
          patterns: P([{ value: (L - a) * (L - a), cause: 'concept', msg: '가운데 정사각형의 한 변은 (긴 변) - (짧은 변)이에요.' }, { value: c * 4, cause: 'calc', msg: '넓이는 한 변 × 한 변이에요.' }], c * c),
          hints: [`직사각형의 긴 변: ${L} - ${a} = ${L - a}(cm)`, `가운데 정사각형의 한 변: ${L - a} - ${a} = ${c}(cm)`, `넓이: ${c} × ${c} = ${c * c}(cm²)`],
          solution: [`긴 변: ${L} - ${a} = ${L - a}`, `가운데 한 변: ${L - a} - ${a} = ${c}`, `넓이: ${c} × ${c} = ${c * c}`],
          key: `u3s2-top-pinwheel|0|${a}|${L}`,
          data: { want: c * c },
        };
      }
      const Pr = 2 * L;
      return {
        text: `정사각형을 그림처럼 서로 합동인 직사각형 4개와 가운데 정사각형 1개로 나누었어요. 직사각형 하나의 둘레가 ${cm(Pr)}이고 짧은 변이 ${cm(a)}일 때, 가운데 정사각형의 둘레는 몇 cm인가요?`,
        figure: fig,
        answer: NA(4 * c, 'cm'),
        patterns: P([{ value: 4 * (L - a), cause: 'concept', msg: '가운데 정사각형의 한 변은 (긴 변) - (짧은 변)이에요.' }, { value: c, cause: 'condition', msg: '한 변이에요. 둘레를 구해요.' }], 4 * c),
        hints: [`직사각형의 긴 변: ${Pr} ÷ 2 - ${a} = ${L - a}(cm)`, `가운데 정사각형의 한 변: ${L - a} - ${a} = ${c}(cm)`, `둘레: ${c} × 4 = ${4 * c}(cm)`],
        solution: [`긴 변: ${Pr} ÷ 2 - ${a} = ${L - a}`, `가운데 한 변: ${L - a} - ${a} = ${c}`, `둘레: ${c} × 4 = ${4 * c}`],
        key: `u3s2-top-pinwheel|1|${a}|${L}`,
        data: { want: 4 * c },
      };
    },
  });

  // u3s2: 합동인 두 사각형의 각과 변
  const t2quad = TOP({
    id: 'u3s2-top-quad', sub: 'u3s2', styleName: '최상위: 합동인 두 사각형의 각과 변',
    build(r, lv, v) {
      const f = form(r, v, 2);
      if (f === 0) {
        const A1 = r.int(6, 13) * 10, B1 = r.int(6, 13) * 10, C1 = r.int(6, 13) * 10;
        const D1 = 360 - A1 - B1 - C1;
        if (D1 < 40 || D1 > 160) return null;
        return {
          text: `사각형 ㄱㄴㄷㄹ과 사각형 ㅁㅂㅅㅇ은 서로 합동이에요. (점 ㄱ과 점 ㅁ, 점 ㄴ과 점 ㅂ, 점 ㄷ과 점 ㅅ, 점 ㄹ과 점 ㅇ이 대응점) 각 ㄱ은 ${A1}°, 각 ㅂ은 ${B1}°, 각 ㄷ은 ${C1}°일 때, 각 ㅇ은 몇 도인가요?`,
          answer: NA(D1, '°'),
          patterns: P([{ value: 180 - (A1 + B1 + C1 - 180), cause: 'concept', msg: '사각형의 네 각의 합은 360°예요.' }, { value: B1, cause: 'concept', msg: '각 ㅇ의 대응각은 각 ㄹ이에요.' }], D1),
          hints: ['대응각의 크기는 같아요: 각 ㅂ = 각 ㄴ', `각 ㄹ = 360° - ${A1}° - ${B1}° - ${C1}° = ${D1}°`, `각 ㅇ = 각 ㄹ = ${D1}°`],
          solution: [`각 ㄴ = 각 ㅂ = ${B1}°`, `각 ㄹ: 360 - ${A1} - ${B1} - ${C1} = ${D1}`, `각 ㅇ: ${D1}`],
          key: `u3s2-top-quad|0|${A1}|${B1}|${C1}`,
          data: { want: D1 },
        };
      }
      const a = r.int(3, 12), b = r.int(3, 12), c = r.int(3, 12), d = r.int(3, 12);
      const Pq = a + b + c + d;
      return {
        text: `사각형 ㄱㄴㄷㄹ과 사각형 ㅁㅂㅅㅇ은 서로 합동이에요. (점 ㄱ과 점 ㅁ, 점 ㄴ과 점 ㅂ, 점 ㄷ과 점 ㅅ, 점 ㄹ과 점 ㅇ이 대응점) 사각형 ㄱㄴㄷㄹ의 둘레는 ${cm(Pq)}이고, 변 ㄱㄴ은 ${cm(a)}, 변 ㅂㅅ은 ${cm(b)}, 변 ㄷㄹ은 ${cm(c)}예요. 변 ㅇㅁ은 몇 cm인가요?`,
        answer: NA(d, 'cm'),
        patterns: P([{ value: Pq - a - c, cause: 'concept', msg: '변 ㅂㅅ은 변 ㄴㄷ과 같아요. 세 변을 모두 빼요.' }, { value: b, cause: 'concept', msg: '변 ㅇㅁ의 대응변은 변 ㄹㄱ이에요.' }], d),
        hints: ['대응변의 길이는 같아요: 변 ㄴㄷ = 변 ㅂㅅ, 변 ㄹㄱ = 변 ㅇㅁ', `변 ㄹㄱ = ${Pq} - ${a} - ${b} - ${c} = ${d}(cm)`, `변 ㅇㅁ = 변 ㄹㄱ = ${d} cm`],
        solution: [`변 ㄴㄷ = 변 ㅂㅅ = ${b}`, `변 ㄹㄱ: ${Pq} - ${a} - ${b} - ${c} = ${d}`, `변 ㅇㅁ: ${d}`],
        key: `u3s2-top-quad|1|${a}|${b}|${c}|${d}`,
        data: { want: d },
      };
    },
  });

  // u3s3: 선대칭도형인 삼각형
  const t3iso = TOP({
    id: 'u3s3-top-isotri', sub: 'u3s3', styleName: '최상위: 선대칭도형인 삼각형',
    build(r, lv, v) {
      const f = form(r, v, 2);
      if (f === 0) {
        const a = r.int(3, 15), e = r.int(Math.ceil(a / 2) + 1, a + 12);
        const Pt = a + 2 * e;
        return {
          text: `대칭축이 한 꼭짓점과 마주 보는 변의 가운데를 지나는 선대칭도형인 삼각형이 있어요. 이 삼각형의 둘레는 ${cm(Pt)}이고, 대칭축이 지나는 변의 길이는 ${cm(a)}예요. 나머지 한 변의 길이는 몇 cm인가요?`,
          answer: NA(e, 'cm'),
          patterns: P([{ value: Pt - a, cause: 'concept', msg: '나머지 두 변은 대응변이라 길이가 같아요. 2로 나누어요.' }, { value: (Pt - a / 2) / 2, cause: 'calc', msg: '변 전체를 빼요.' }], e),
          hints: ['대칭축으로 접으면 나머지 두 변이 겹쳐요 → 두 변의 길이가 같아요.', `두 변의 합: ${Pt} - ${a} = ${2 * e}(cm)`, `한 변: ${2 * e} ÷ 2 = ${e}(cm)`],
          solution: [`두 변의 합: ${Pt} - ${a} = ${2 * e}`, `한 변: ${2 * e} ÷ 2 = ${e}`],
          key: `u3s3-top-isotri|0|${a}|${e}`,
          data: { want: e },
        };
      }
      const x = r.int(2, 14) * 10, want = (180 - x) / 2;
      return {
        text: `대칭축이 한 꼭짓점과 마주 보는 변의 가운데를 지나는 선대칭도형인 삼각형이 있어요. 대칭축이 지나는 꼭짓점의 각이 ${x}°일 때, 나머지 한 각의 크기는 몇 도인가요?`,
        answer: NA(want, '°'),
        patterns: P([{ value: 180 - x, cause: 'concept', msg: '나머지 두 각은 대응각이라 크기가 같아요. 2로 나누어요.' }, { value: 90 - x, cause: 'calc', msg: '삼각형의 세 각의 합은 180°예요.' }], want),
        hints: ['대칭축으로 접으면 나머지 두 각이 겹쳐요 → 두 각의 크기가 같아요.', `두 각의 합: 180° - ${x}° = ${180 - x}°`, `한 각: ${180 - x}° ÷ 2 = ${want}°`],
        solution: [`두 각의 합: 180 - ${x} = ${180 - x}`, `한 각: ${180 - x} ÷ 2 = ${want}`],
        key: `u3s3-top-isotri|1|${x}`,
        data: { want },
      };
    },
  });

  // u3s3: 정다각형의 대칭축
  const t3axes = TOP({
    id: 'u3s3-top-regaxes', sub: 'u3s3', styleName: '최상위: 정다각형의 대칭축',
    build(r, lv, v) {
      const f = form(r, v, 2);
      if (f === 0) {
        const ks = r.sample([3, 4, 5, 6, 8], 3);
        const want = ks.reduce((s, k) => s + k, 0);
        return {
          text: `${ks.map((k) => REG[k]).join(', ')}의 대칭축의 수를 모두 더하면 몇 개인가요?`,
          answer: NA(want, '개'),
          patterns: P([{ value: ks.reduce((s, k) => s + (k % 2 === 0 ? k / 2 : k), 0), cause: 'concept', msg: '꼭짓점끼리 잇는 축뿐 아니라 변의 가운데끼리 잇는 축도 세요.' }, { value: ks.length * 2, cause: 'concept', msg: '정다각형의 대칭축은 변의 수만큼 있어요.' }], want),
          hints: ['정다각형의 대칭축의 수 = 변의 수', ks.map((k) => `${REG[k]} ${k}개`).join(', '), `${ks.join(' + ')} = ${want}(개)`],
          solution: [ks.map((k) => `${REG[k]} ${k}개`).join(', '), `합: ${ks.join(' + ')} = ${want}`],
          key: `u3s3-top-regaxes|0|${ks.join(',')}`,
          data: { want },
        };
      }
      const k = r.pick([3, 4, 5, 6, 8]), s = r.int(2, 15);
      return {
        text: `대칭축이 ${k}개인 정다각형의 둘레가 ${cm(k * s)}예요. 이 정다각형의 한 변의 길이는 몇 cm인가요?`,
        answer: NA(s, 'cm'),
        patterns: P([{ value: k % 2 === 0 ? (k * s) / (k / 2) : (k * s) / 4, cause: 'concept', msg: `대칭축이 ${k}개인 정다각형은 ${REG[k]}이에요. 변이 ${k}개예요.` }], s),
        hints: ['정다각형의 대칭축의 수 = 변의 수', `대칭축 ${k}개 → ${REG[k]}`, `한 변: ${k * s} ÷ ${k} = ${s}(cm)`],
        solution: [`변의 수: ${k}`, `한 변: ${k * s} ÷ ${k} = ${s}`],
        key: `u3s3-top-regaxes|1|${k}|${s}`,
        data: { want: s },
      };
    },
  });

  // u3s4: 점대칭도형인 평행사변형
  const t4pg = TOP({
    id: 'u3s4-top-pgram', sub: 'u3s4', styleName: '최상위: 점대칭도형인 평행사변형',
    build(r, lv, v) {
      const f = form(r, v, 2);
      if (f === 0) {
        const a = r.int(3, 15), b = r.int(3, 15);
        if (a === b) return null;
        const Pp = 2 * (a + b);
        return {
          text: `점대칭도형인 평행사변형 ㄱㄴㄷㄹ의 둘레는 ${cm(Pp)}이고, 변 ㄱㄴ은 ${cm(a)}예요. 변 ㄴㄷ은 몇 cm인가요?`,
          answer: NA(b, 'cm'),
          patterns: P([{ value: Pp - a, cause: 'concept', msg: '대칭의 중심을 지나 마주 보는 변은 길이가 같아요.' }, { value: Pp / 2, cause: 'calc', msg: '변 ㄱㄴ의 길이를 빼요.' }], b),
          hints: ['점대칭도형에서 대응변의 길이는 같아요: 변 ㄱㄴ = 변 ㄷㄹ, 변 ㄴㄷ = 변 ㄹㄱ', `변 ㄱㄴ + 변 ㄴㄷ = ${Pp} ÷ 2 = ${Pp / 2}(cm)`, `변 ㄴㄷ: ${Pp / 2} - ${a} = ${b}(cm)`],
          solution: [`변 ㄱㄴ + 변 ㄴㄷ: ${Pp} ÷ 2 = ${Pp / 2}`, `변 ㄴㄷ: ${Pp / 2} - ${a} = ${b}`],
          key: `u3s4-top-pgram|0|${a}|${b}`,
          data: { want: b },
        };
      }
      const d1 = r.int(2, 12), d2 = r.int(2, 12);
      const want = 2 * (d1 + d2);
      return {
        text: `점대칭도형인 평행사변형 ㄱㄴㄷㄹ에서 대칭의 중심을 점 ㅇ이라고 해요. 선분 ㄱㅇ은 ${cm(d1)}, 선분 ㄴㅇ은 ${cm(d2)}일 때, 두 대각선 ㄱㄷ과 ㄴㄹ의 길이의 합은 몇 cm인가요?`,
        answer: NA(want, 'cm'),
        patterns: P([{ value: d1 + d2, cause: 'concept', msg: '대칭의 중심은 대각선을 똑같이 둘로 나누어요.' }, { value: 4 * d1, cause: 'calc', msg: '두 대각선을 각각 구해요.' }], want),
        hints: ['대칭의 중심에서 대응점까지의 거리는 같아요: 선분 ㄱㅇ = 선분 ㄷㅇ', `대각선 ㄱㄷ: ${d1} × 2 = ${2 * d1}(cm), 대각선 ㄴㄹ: ${d2} × 2 = ${2 * d2}(cm)`, `${2 * d1} + ${2 * d2} = ${want}(cm)`],
        solution: [`대각선 ㄱㄷ: ${d1} × 2 = ${2 * d1}`, `대각선 ㄴㄹ: ${d2} × 2 = ${2 * d2}`, `합: ${2 * d1} + ${2 * d2} = ${want}`],
        key: `u3s4-top-pgram|1|${d1}|${d2}`,
        data: { want },
      };
    },
  });

  // u3s4: 점대칭도형의 각
  const t4ang = TOP({
    id: 'u3s4-top-pgangle', sub: 'u3s4', styleName: '최상위: 점대칭도형의 각 구하기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const x = r.int(4, 8) * 10 + r.pick([0, 5]);
      if (x >= 90) return null;
      const y = 180 - x;
      const want = f === 0 ? y : 2 * y;
      return {
        text: `점대칭도형인 평행사변형 ㄱㄴㄷㄹ에서 각 ㄱ이 ${x}°예요. ${f === 0 ? '각 ㄴ의 크기는 몇 도인가요?' : '네 각 중에서 둔각인 두 각의 크기의 합은 몇 도인가요?'} (평행사변형에서 이웃한 두 각의 합은 180°예요.)`,
        answer: NA(want, '°'),
        patterns: P([{ value: f === 0 ? x : 2 * x, cause: 'concept', msg: '각 ㄱ과 대응하는 각은 마주 보는 각 ㄷ이에요.' }, { value: f === 0 ? 360 - x : y, cause: 'calc', msg: f === 0 ? '이웃한 두 각의 합은 180°예요.' : '둔각은 두 개예요.' }], want),
        hints: ['점대칭도형에서 마주 보는 각(대응각)은 크기가 같아요: 각 ㄱ = 각 ㄷ, 각 ㄴ = 각 ㄹ', `각 ㄴ = 180° - ${x}° = ${y}°`, f === 0 ? `각 ㄴ = ${y}°` : `둔각: 각 ㄴ, 각 ㄹ → ${y}° × 2 = ${want}°`],
        solution: [`각 ㄴ: 180 - ${x} = ${y}`, ...(f === 0 ? [] : [`둔각의 합: ${y} × 2 = ${want}`])],
        key: `u3s4-top-pgangle|${f}|${x}`,
        data: { want },
      };
    },
  });

  // u3s4: 선대칭이면서 점대칭인 도형 세기
  const t4both = TOP({
    id: 'u3s4-top-bothsym', sub: 'u3s4', styleName: '최상위: 선대칭과 점대칭을 함께 따지기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const SH = { 정사각형: [1, 1], 직사각형: [1, 1], 마름모: [1, 1], 정육각형: [1, 1], 원: [1, 1], 평행사변형: [0, 1], 정삼각형: [1, 0], 정오각형: [1, 0], 이등변삼각형: [1, 0], 사다리꼴: [0, 0] };
      const list = r.sample(Object.keys(SH), 6);
      const test = f === 0 ? (k) => SH[k][0] && SH[k][1] : (k) => SH[k][0] && !SH[k][1];
      const ok = list.filter(test);
      if (!ok.length || ok.length === 6) return null;
      const want = ok.length;
      return {
        text: `${list.join(', ')} 중에서 ${f === 0 ? '선대칭도형이면서 점대칭도형인 것' : '선대칭도형이지만 점대칭도형이 아닌 것'}은 모두 몇 개인가요? (사다리꼴은 평행한 변의 길이가 다르고 다른 두 변의 길이도 다른 것으로 생각해요.)`,
        answer: NA(want, '개'),
        patterns: P([{ value: list.filter((k) => SH[k][0]).length, cause: 'condition', msg: '두 조건을 모두 확인해요.' }, { value: list.filter((k) => SH[k][1]).length, cause: 'condition', msg: '선대칭도형인지도 확인해요.' }], want),
        hints: ['선대칭: 한 직선으로 접어 완전히 겹침 / 점대칭: 한 점을 중심으로 180° 돌려 겹침', list.map((k) => `${k}(${SH[k][0] ? '선○' : '선×'}, ${SH[k][1] ? '점○' : '점×'})`).join(', '), `${ok.join(', ')} → ${want}개`],
        solution: [`조건에 맞는 도형: ${ok.join(', ')}`, `개수: ${want}`],
        key: `u3s4-top-bothsym|${f}|${list.join(',')}`,
        data: { want },
      };
    },
  });

  M5.addTemplates([s1always, s1tile, s1row, s1fold, s2join, t1max, t1fold4, t2tri, t2pin, t2quad, t3iso, t3axes, t4pg, t4ang, t4both]);
})();
