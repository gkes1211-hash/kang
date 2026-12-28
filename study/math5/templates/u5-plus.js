// 5학년 2학기 5단원 직육면체 — 응용·심화 문제 종류 더하기 + 🏔️ 최상위 유형 더하기 (2026-12)
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const T = M5.text, X = M5.plus, B = M5.box, U = M5.u5;
  const j = T.j;
  const { NA, P } = X;
  const A = X.mkA(5), TOP = X.mkTOP(5);
  const form = M5.topForm;
  const cm = (v) => `${v} cm`;
  const box = (a, b, c, lens = true) => B.boxFig(U.drawDims({ a, h: c, c: b }), lens ? { lens: { a: cm(a), h: cm(c), c: cm(b) } } : {});
  const dims = (r) => { const a = r.int(3, 15), b = r.int(2, 12), c = r.int(2, 12); return a === b && b === c ? null : [a, b, c]; };

  // ======================================================================
  // u5s1 직육면체와 정육면체
  const s1cube = A({
    id: 'u5s1-cubeface', sub: 'u5s1', tiers: [2], styleName: '모서리의 합으로 한 면의 넓이',
    build(r) {
      const s = r.int(2, 15);
      return {
        text: `모든 모서리의 길이의 합이 ${cm(12 * s)}인 정육면체가 있어요. 이 정육면체의 한 면의 넓이는 몇 cm²인가요?`,
        answer: NA(s * s, 'cm²'),
        patterns: P([{ value: 6 * s * s, cause: 'condition', msg: '여섯 면 전체가 아니라 한 면의 넓이예요.' }, { value: (12 * s / 4) ** 2, cause: 'concept', msg: '정육면체의 모서리는 12개예요.' }, { value: s, cause: 'condition', msg: '한 모서리의 길이예요. 넓이를 구해요.' }], s * s),
        hints: ['정육면체는 모서리 12개의 길이가 모두 같아요.', `한 모서리: ${12 * s} ÷ 12 = ${s}(cm)`, `한 면: ${s} × ${s} = ${s * s}(cm²)`],
        solution: [`한 모서리: ${12 * s} ÷ 12 = ${s}`, `한 면의 넓이: ${s} × ${s} = ${s * s}`],
        key: `u5s1-cubeface|${s}`,
        data: { want: s * s },
      };
    },
  });

  const s1same = A({
    id: 'u5s1-samecube', sub: 'u5s1', tiers: [3], styleName: '모서리의 합이 같은 정육면체',
    build(r) {
      const d = dims(r);
      if (!d) return null;
      const [a, b, c] = d, S = a + b + c;
      if (S % 3) return null;
      const s = S / 3;
      return {
        text: `가로 ${cm(a)}, 세로 ${cm(b)}, 높이 ${cm(c)}인 직육면체와 모든 모서리의 길이의 합이 같은 정육면체가 있어요. 이 정육면체의 한 모서리는 몇 cm인가요?`,
        figure: box(a, b, c),
        answer: NA(s, 'cm'),
        patterns: P([{ value: 4 * S, cause: 'condition', msg: '모서리의 합이에요. 한 모서리를 구해요.' }, { value: (4 * S) / 6, cause: 'concept', msg: '정육면체의 모서리는 12개예요.' }], s),
        hints: [`직육면체의 모서리의 합: (${a} + ${b} + ${c}) × 4 = ${4 * S}(cm)`, '정육면체의 모서리 12개의 길이는 모두 같아요.', `한 모서리: ${4 * S} ÷ 12 = ${s}(cm)`],
        solution: [`직육면체의 모서리의 합: (${a} + ${b} + ${c}) × 4 = ${4 * S}`, `한 모서리: ${4 * S} ÷ 12 = ${s}`],
        key: `u5s1-samecube|${a}|${b}|${c}`,
        data: { want: s },
      };
    },
  });

  // u5s2 직육면체의 겨냥도
  const s2diff = A({
    id: 'u5s2-solidminusdash', sub: 'u5s2', tiers: [3], styleName: '실선과 점선의 길이의 차',
    build(r) {
      const d = dims(r);
      if (!d) return null;
      const [a, b, c] = d, S = a + b + c;
      return {
        text: `가로 ${cm(a)}, 세로 ${cm(b)}, 높이 ${cm(c)}인 직육면체의 겨냥도를 그렸어요. 실선으로 그린 모서리의 길이의 합은 점선으로 그린 모서리의 길이의 합보다 몇 cm 더 긴가요?`,
        figure: box(a, b, c),
        answer: NA(2 * S, 'cm'),
        patterns: P([{ value: 3 * S, cause: 'condition', msg: '실선의 합이에요. 점선의 합을 빼요.' }, { value: 4 * S, cause: 'concept', msg: '보이는 모서리는 9개, 보이지 않는 모서리는 3개예요.' }], 2 * S),
        hints: ['보이는 모서리(실선) 9개 = 가로, 세로, 높이가 3개씩 / 보이지 않는 모서리(점선) 3개 = 하나씩', `실선: (${a} + ${b} + ${c}) × 3 = ${3 * S}(cm), 점선: ${a} + ${b} + ${c} = ${S}(cm)`, `${3 * S} - ${S} = ${2 * S}(cm)`],
        solution: [`실선: (${a} + ${b} + ${c}) × 3 = ${3 * S}`, `점선: ${a} + ${b} + ${c} = ${S}`, `차: ${3 * S} - ${S} = ${2 * S}`],
        key: `u5s2-solidminusdash|${a}|${b}|${c}`,
        data: { want: 2 * S },
      };
    },
  });

  const s2expr = A({
    id: 'u5s2-countexpr', sub: 'u5s2', tiers: [2], styleName: '보이는 것과 보이지 않는 것의 수로 계산',
    build(r) {
      const V = { 면: 3, 모서리: 9, 꼭짓점: 7 }, H = { 면: 3, 모서리: 3, 꼭짓점: 1 };
      const [x, y] = r.sample(['면', '모서리', '꼭짓점'], 2);
      const op = r.pick(['+', '-', '×']);
      const p = V[x], q = H[y];
      const want = op === '+' ? p + q : op === '-' ? p - q : p * q;
      if (want <= 0) return null;
      return {
        text: `직육면체의 겨냥도에서 (보이는 ${x}의 수) ${op} (보이지 않는 ${y}의 수)는 얼마인가요?`,
        figure: box(5, 3, 3, false),
        answer: NA(want),
        patterns: P([{ value: op === '+' ? V[x] + V[y] : op === '-' ? V[x] - V[y] : V[x] * V[y], cause: 'condition', msg: `보이지 않는 ${y}의 수를 넣어요.` }, { value: op === '+' ? H[x] + q : op === '-' ? H[x] - q : H[x] * q, cause: 'condition', msg: `보이는 ${x}의 수를 넣어요.` }], want),
        hints: ['보이는 것: 면 3개, 모서리 9개, 꼭짓점 7개', '보이지 않는 것: 면 3개, 모서리 3개, 꼭짓점 1개', `${p} ${op} ${q} = ${want}`],
        solution: [`보이는 ${x}: ${p}개`, `보이지 않는 ${y}: ${q}개`, `${p} ${op} ${q} = ${want}`],
        key: `u5s2-countexpr|${x}|${y}|${op}`,
        data: { want },
      };
    },
  });

  const s2cube = A({
    id: 'u5s2-cubedash', sub: 'u5s2', tiers: [3], styleName: '정육면체 겨냥도의 실선과 점선',
    build(r) {
      const s = r.int(2, 20);
      const back = r.chance(0.5);
      const want = back ? 9 * s : 3 * s;
      return {
        text: back ? `정육면체의 겨냥도에서 점선으로 그린 모서리의 길이의 합이 ${cm(3 * s)}예요. 실선으로 그린 모서리의 길이의 합은 몇 cm인가요?` : `정육면체의 겨냥도에서 실선으로 그린 모서리의 길이의 합이 ${cm(9 * s)}예요. 점선으로 그린 모서리의 길이의 합은 몇 cm인가요?`,
        figure: box(4, 4, 4, false),
        answer: NA(want, 'cm'),
        patterns: P([{ value: back ? 12 * s : 12 * s, cause: 'concept', msg: '모든 모서리의 합이에요. 실선과 점선을 나누어 세요.' }, { value: back ? 6 * s : 6 * s, cause: 'concept', msg: '실선은 9개, 점선은 3개예요.' }], want),
        hints: ['정육면체의 겨냥도: 실선 9개, 점선 3개', back ? `한 모서리: ${3 * s} ÷ 3 = ${s}(cm)` : `한 모서리: ${9 * s} ÷ 9 = ${s}(cm)`, back ? `실선: ${s} × 9 = ${9 * s}(cm)` : `점선: ${s} × 3 = ${3 * s}(cm)`],
        solution: [back ? `한 모서리: ${3 * s} ÷ 3 = ${s}` : `한 모서리: ${9 * s} ÷ 9 = ${s}`, back ? `실선: ${s} × 9 = ${9 * s}` : `점선: ${s} × 3 = ${3 * s}`],
        key: `u5s2-cubedash|${s}|${back}`,
        data: { want },
      };
    },
  });

  const s2vis = A({
    id: 'u5s2-visiblesum', sub: 'u5s2', tiers: [2], styleName: '보이는 모서리의 길이의 합',
    build(r) {
      const d = dims(r);
      if (!d) return null;
      const [a, b, c] = d, S = a + b + c;
      return {
        text: `가로 ${cm(a)}, 세로 ${cm(b)}, 높이 ${cm(c)}인 직육면체의 겨냥도에서 보이는 모서리의 길이의 합은 몇 cm인가요?`,
        figure: box(a, b, c),
        answer: NA(3 * S, 'cm'),
        patterns: P([{ value: 4 * S, cause: 'condition', msg: '모든 모서리의 합이에요. 보이지 않는 모서리는 빼요.' }, { value: S, cause: 'concept', msg: '보이지 않는 모서리의 합이에요.' }], 3 * S),
        hints: ['보이는 모서리는 9개: 가로 3개, 세로 3개, 높이 3개', `(${a} + ${b} + ${c}) × 3`, `= ${3 * S}(cm)`],
        solution: [`보이는 모서리의 합: (${a} + ${b} + ${c}) × 3 = ${3 * S}`],
        key: `u5s2-visiblesum|${a}|${b}|${c}`,
        data: { want: 3 * S },
      };
    },
  });

  // u5s3 직육면체의 성질
  const s3count = A({
    id: 'u5s3-relcount', sub: 'u5s3', tiers: [2], styleName: '수직·평행인 면과 모서리의 수',
    build(r) {
      const Q = [['한 면과 수직인 면의 수', 4], ['한 면과 평행한 면의 수', 1], ['한 모서리와 평행한 다른 모서리의 수', 3], ['한 꼭짓점에서 만나는 면의 수', 3], ['한 꼭짓점에서 만나는 모서리의 수', 3], ['한 면의 둘레를 이루는 모서리의 수', 4]];
      const [x, y] = r.sample(Q, 2);
      const op = r.pick(['+', '×']);
      const want = op === '+' ? x[1] + y[1] : x[1] * y[1];
      return {
        text: `직육면체에서 (${x[0]}) ${op} (${y[0]})는 얼마인가요?`,
        figure: box(5, 3, 3, false),
        answer: NA(want),
        patterns: P([{ value: op === '+' ? x[1] + y[1] + 1 : x[1] * (y[1] + 1), cause: 'concept', msg: '겨냥도를 보며 하나씩 세어요.' }, { value: op === '+' ? 2 + y[1] : 2 * y[1], cause: 'concept', msg: `${x[0]}: ${x[1]}개예요.` }], want),
        hints: ['한 면과 수직인 면 4개, 평행한 면 1개 / 한 꼭짓점에서 면 3개, 모서리 3개가 만나요.', `${x[0]}: ${x[1]}, ${y[0]}: ${y[1]}`, `${x[1]} ${op} ${y[1]} = ${want}`],
        solution: [`${x[0]}: ${x[1]}`, `${y[0]}: ${y[1]}`, `${x[1]} ${op} ${y[1]} = ${want}`],
        key: `u5s3-relcount|${x[0]}|${y[0]}|${op}`,
        data: { want },
      };
    },
  });

  const s3perpedge = A({
    id: 'u5s3-perpedges', sub: 'u5s3', tiers: [3], styleName: '한 면과 수직인 모서리의 합',
    build(r) {
      const d = dims(r);
      if (!d) return null;
      const [a, b, c] = d;
      const want = 4 * c;
      return {
        text: `가로 ${cm(a)}, 세로 ${cm(b)}, 높이 ${cm(c)}인 직육면체가 있어요. 바닥에 닿은 면과 수직인 모서리의 길이를 모두 더하면 몇 cm인가요?`,
        figure: box(a, b, c),
        answer: NA(want, 'cm'),
        patterns: P([{ value: 2 * (a + b), cause: 'concept', msg: '바닥에 닿은 면의 둘레예요. 그 면과 수직으로 만나는 모서리를 찾아요.' }, { value: c, cause: 'condition', msg: '수직인 모서리는 4개예요.' }], want),
        hints: ['바닥에 닿은 면과 수직인 모서리 = 높이를 나타내는 모서리', '그런 모서리는 4개예요.', `${c} × 4 = ${want}(cm)`],
        solution: [`수직인 모서리: 4개`, `합: ${c} × 4 = ${want}`],
        key: `u5s3-perpedges|${a}|${b}|${c}`,
        data: { want },
      };
    },
  });

  const s3dice = A({
    id: 'u5s3-dicehide', sub: 'u5s3', tiers: [2], styleName: '보이지 않는 주사위 눈의 합',
    build(r) {
      const t = r.int(1, 6);
      const opts = [1, 2, 3, 4, 5, 6].filter((x) => x !== t && x !== 7 - t);
      const [f1, s1] = r.sample(opts, 2);
      if (f1 + s1 === 7) return null;
      const want = 21 - (t + f1 + s1);
      return {
        text: `주사위는 마주 보는 두 면의 눈의 수의 합이 7이에요. 주사위를 놓았더니 보이는 세 면의 눈이 ${t}, ${f1}, ${s1}이었어요. 보이지 않는 세 면의 눈의 수의 합은 얼마인가요?`,
        answer: NA(want),
        patterns: P([{ value: t + f1 + s1, cause: 'condition', msg: '보이는 면의 합이에요.' }, { value: 21, cause: 'concept', msg: '보이지 않는 세 면은 보이는 세 면과 각각 마주 봐요.' }], want),
        hints: ['보이지 않는 면은 보이는 면과 마주 보는 면이에요.', `${7 - t}, ${7 - f1}, ${7 - s1}`, `${7 - t} + ${7 - f1} + ${7 - s1} = ${want}`],
        solution: [`보이지 않는 면: ${7 - t}, ${7 - f1}, ${7 - s1}`, `합: ${7 - t} + ${7 - f1} + ${7 - s1} = ${want}`],
        key: `u5s3-dicehide|${t}|${f1}|${s1}`,
        data: { want },
      };
    },
  });

  const s3perim = A({
    id: 'u5s3-perpperim', sub: 'u5s3', tiers: [3], styleName: '수직인 면들의 둘레의 합',
    build(r) {
      const d = dims(r);
      if (!d) return null;
      const [a, b, c] = d;
      const want = 4 * (a + 2 * b + c);
      return {
        text: `가로 ${cm(a)}, 세로 ${cm(b)}, 높이 ${cm(c)}인 직육면체에서 앞면(가로 ${cm(a)}, 높이 ${cm(c)}인 면)과 수직인 면 4개의 둘레를 모두 더하면 몇 cm인가요?`,
        figure: box(a, b, c),
        answer: NA(want, 'cm'),
        patterns: P([{ value: 2 * (a + c), cause: 'concept', msg: '앞면의 둘레예요. 앞면과 수직인 면은 옆면 2개와 윗면·아랫면이에요.' }, { value: 2 * (2 * (b + c)) + 2 * (a + c), cause: 'concept', msg: '윗면과 아랫면은 가로 ' + a + ' cm, 세로 ' + b + ' cm예요.' }], want),
        hints: ['앞면과 수직인 면: 왼쪽·오른쪽 옆면(세로 × 높이), 윗면·아랫면(가로 × 세로)', `옆면 하나의 둘레: (${b} + ${c}) × 2 = ${2 * (b + c)}, 윗면 하나의 둘레: (${a} + ${b}) × 2 = ${2 * (a + b)}`, `${2 * (b + c)} × 2 + ${2 * (a + b)} × 2 = ${want}(cm)`],
        solution: [`옆면 하나: (${b} + ${c}) × 2 = ${2 * (b + c)}`, `윗면 하나: (${a} + ${b}) × 2 = ${2 * (a + b)}`, `합: ${2 * (b + c)} × 2 + ${2 * (a + b)} × 2 = ${want}`],
        key: `u5s3-perpperim|${a}|${b}|${c}`,
        data: { want },
      };
    },
  });

  // u5s4 정육면체의 전개도
  const s4area = A({
    id: 'u5s4-netarea', sub: 'u5s4', tiers: [2], styleName: '정육면체 전개도의 넓이',
    build(r) {
      const s = r.int(2, 15);
      return {
        text: `한 모서리의 길이가 ${cm(s)}인 정육면체의 전개도를 그렸어요. 전개도의 넓이는 몇 cm²인가요?`,
        answer: NA(6 * s * s, 'cm²'),
        patterns: P([{ value: s * s, cause: 'condition', msg: '한 면의 넓이예요. 면은 6개예요.' }, { value: 4 * s * s, cause: 'concept', msg: '정육면체의 면은 6개예요.' }, { value: 6 * s, cause: 'calc', msg: '한 면의 넓이는 한 모서리 × 한 모서리예요.' }], 6 * s * s),
        hints: ['정육면체의 전개도는 합동인 정사각형 6개로 되어 있어요.', `한 면: ${s} × ${s} = ${s * s}(cm²)`, `${s * s} × 6 = ${6 * s * s}(cm²)`],
        solution: [`한 면: ${s} × ${s} = ${s * s}`, `전개도: ${s * s} × 6 = ${6 * s * s}`],
        key: `u5s4-netarea|${s}`,
        data: { want: 6 * s * s },
      };
    },
  });

  const s4back = A({
    id: 'u5s4-areatoedge', sub: 'u5s4', tiers: [3], styleName: '전개도의 넓이로 모서리의 합',
    build(r) {
      const s = r.int(2, 12);
      return {
        text: `넓이가 ${6 * s * s} cm²인 정육면체의 전개도가 있어요. 이 전개도를 접어서 만든 정육면체의 모든 모서리의 길이의 합은 몇 cm인가요?`,
        answer: NA(12 * s, 'cm'),
        patterns: P([{ value: s, cause: 'condition', msg: '한 모서리예요. 모서리 12개의 합을 구해요.' }, { value: 6 * s, cause: 'concept', msg: '정육면체의 모서리는 12개예요.' }], 12 * s),
        hints: [`한 면: ${6 * s * s} ÷ 6 = ${s * s}(cm²)`, `${s} × ${s} = ${s * s}이므로 한 모서리는 ${s} cm`, `${s} × 12 = ${12 * s}(cm)`],
        solution: [`한 면: ${6 * s * s} ÷ 6 = ${s * s}`, `한 모서리: ${s}`, `모서리의 합: ${s} × 12 = ${12 * s}`],
        key: `u5s4-areatoedge|${s}`,
        data: { want: 12 * s },
      };
    },
  });

  const s4cut = A({
    id: 'u5s4-cutlength', sub: 'u5s4', tiers: [3], styleName: '잘라야 하는 모서리의 길이',
    build(r) {
      const s = r.int(2, 15);
      const ask = r.pick(['cut', 'fold']);
      const want = ask === 'cut' ? 7 * s : 5 * s;
      return {
        text: `한 모서리가 ${cm(s)}인 정육면체 모양 상자의 모서리를 잘라서 펼쳐 전개도를 만들려고 해요. ${ask === 'cut' ? '잘라야 하는 모서리의 길이의 합은 몇 cm인가요?' : '자르지 않고 접힌 채로 남는 모서리의 길이의 합은 몇 cm인가요?'}`,
        answer: NA(want, 'cm'),
        patterns: P([{ value: ask === 'cut' ? 5 * s : 7 * s, cause: 'condition', msg: ask === 'cut' ? '접힌 모서리예요.' : '자른 모서리예요.' }, { value: 12 * s, cause: 'condition', msg: '모든 모서리의 합이에요.' }], want),
        hints: ['면 6개가 한 장으로 이어지려면 접힌 모서리가 6 - 1 = 5개 필요해요.', '자른 모서리: 12 - 5 = 7개', ask === 'cut' ? `${s} × 7 = ${want}(cm)` : `${s} × 5 = ${want}(cm)`],
        solution: [`접힌 모서리: 6 - 1 = 5`, `자른 모서리: 12 - 5 = 7`, ask === 'cut' ? `합: ${s} × 7 = ${want}` : `합: ${s} × 5 = ${want}`],
        key: `u5s4-cutlength|${s}|${ask}`,
        data: { want },
      };
    },
  });

  // u5s5 직육면체의 전개도
  const s5area = A({
    id: 'u5s5-twoface', sub: 'u5s5', tiers: [2], styleName: '마주 보는 두 면의 둘레',
    build(r) {
      const d = dims(r);
      if (!d) return null;
      const [a, b, c] = d, want = 4 * (a + c);
      return {
        text: `가로 ${cm(a)}, 세로 ${cm(b)}, 높이 ${cm(c)}인 직육면체의 전개도에서 가로 ${cm(a)}, 높이 ${cm(c)}인 면과 그 면과 마주 보는 면의 둘레를 모두 더하면 몇 cm인가요?`,
        figure: box(a, b, c),
        answer: NA(want, 'cm'),
        patterns: P([{ value: 2 * (a + c), cause: 'condition', msg: '마주 보는 면까지 2개의 둘레예요.' }, { value: 4 * (a + b), cause: 'concept', msg: `그 면의 변은 ${a} cm와 ${c} cm예요.` }], want),
        hints: ['마주 보는 두 면은 서로 합동이에요.', `한 면의 둘레: (${a} + ${c}) × 2 = ${2 * (a + c)}(cm)`, `${2 * (a + c)} × 2 = ${want}(cm)`],
        solution: [`한 면의 둘레: (${a} + ${c}) × 2 = ${2 * (a + c)}`, `두 면: ${2 * (a + c)} × 2 = ${want}`],
        key: `u5s5-twoface|${a}|${b}|${c}`,
        data: { want },
      };
    },
  });

  const s5wide = A({
    id: 'u5s5-widenarrow', sub: 'u5s5', tiers: [3], styleName: '가장 넓은 면과 가장 좁은 면',
    build(r) {
      const d = dims(r);
      if (!d) return null;
      const [a, b, c] = d;
      const fs = [a * b, b * c, a * c].sort((x, y) => x - y);
      if (fs[0] === fs[2]) return null;
      const want = 2 * (fs[2] - fs[0]);
      return {
        text: `가로 ${cm(a)}, 세로 ${cm(b)}, 높이 ${cm(c)}인 직육면체의 전개도에서 가장 넓은 면 2개의 넓이의 합은 가장 좁은 면 2개의 넓이의 합보다 몇 cm² 더 넓은가요?`,
        figure: box(a, b, c),
        answer: NA(want, 'cm²'),
        patterns: P([{ value: fs[2] - fs[0], cause: 'condition', msg: '면은 2개씩이에요.' }, { value: 2 * (fs[2] + fs[0]), cause: 'condition', msg: '합이 아니라 차예요.' }], want),
        hints: [`세 가지 면: ${a * b}, ${b * c}, ${a * c} cm²`, `가장 넓은 면 ${fs[2]} cm², 가장 좁은 면 ${fs[0]} cm²`, `(${fs[2]} - ${fs[0]}) × 2 = ${want}(cm²)`],
        solution: [`가장 넓은 면: ${fs[2]}`, `가장 좁은 면: ${fs[0]}`, `차: (${fs[2]} - ${fs[0]}) × 2 = ${want}`],
        key: `u5s5-widenarrow|${a}|${b}|${c}`,
        data: { want },
      };
    },
  });

  // ======================================================================
  // 🏔️ 최상위
  const t1wire = TOP({
    id: 'u5s1-top-wirebox', sub: 'u5s1', styleName: '최상위: 철사로 만든 직육면체 뼈대',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const d = dims(r);
      if (!d) return null;
      const [a, b, c] = d, x = r.int(3, 40), L = 4 * (a + b + c) + x;
      if (f === 0) {
        return {
          text: `길이가 ${cm(L)}인 철사로 가로 ${cm(a)}, 세로 ${cm(b)}인 직육면체의 뼈대를 만들었더니 철사가 ${cm(x)} 남았어요. 이 직육면체의 높이는 몇 cm인가요?`,
          answer: NA(c, 'cm'),
          patterns: P([{ value: L - x - a - b, cause: 'concept', msg: '가로, 세로, 높이 모서리가 4개씩 있어요. 먼저 4로 나누어요.' }, { value: (L - x) / 4, cause: 'condition', msg: '가로 + 세로 + 높이예요. 가로와 세로를 빼요.' }], c),
          hints: [`쓴 철사: ${L} - ${x} = ${L - x}(cm)`, `가로 + 세로 + 높이: ${L - x} ÷ 4 = ${(L - x) / 4}(cm)`, `높이: ${(L - x) / 4} - ${a} - ${b} = ${c}(cm)`],
          solution: [`쓴 철사: ${L} - ${x} = ${L - x}`, `가로 + 세로 + 높이: ${L - x} ÷ 4 = ${(L - x) / 4}`, `높이: ${(L - x) / 4} - ${a} - ${b} = ${c}`],
          key: `u5s1-top-wirebox|0|${a}|${b}|${c}|${x}`,
          data: { want: c },
        };
      }
      const s = r.int(2, 9), k = Math.floor((L) / (12 * s));
      if (k < 1 || L % (12 * s) === 0) return null;
      const want = L - 12 * s * k;
      return {
        text: `길이가 ${cm(L)}인 철사로 한 모서리가 ${cm(s)}인 정육면체의 뼈대를 최대한 많이 만들었어요. 남은 철사는 몇 cm인가요?`,
        answer: NA(want, 'cm'),
        patterns: P([{ value: L - 6 * s * Math.floor(L / (6 * s)), cause: 'concept', msg: '정육면체의 모서리는 12개예요.' }, { value: k, cause: 'condition', msg: '만든 개수예요. 남은 철사를 구해요.' }], want),
        hints: [`정육면체 하나: ${s} × 12 = ${12 * s}(cm)`, `${L} ÷ ${12 * s} = ${k} … ${want}`, `남은 철사: ${want} cm`],
        solution: [`정육면체 하나: ${s} × 12 = ${12 * s}`, `만든 개수: ${k}`, `남은 철사: ${L} - ${12 * s} × ${k} = ${want}`],
        key: `u5s1-top-wirebox|1|${L}|${s}`,
        data: { want },
      };
    },
  });

  const t1row = TOP({
    id: 'u5s1-top-cuberow', sub: 'u5s1', styleName: '최상위: 정육면체를 이어 붙인 직육면체',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const s = r.int(2, 9), k = r.int(2, 6);
      const want = f === 0 ? 4 * (k * s + 2 * s) : s * s * (4 * k + 2);
      return {
        text: `한 모서리가 ${cm(s)}인 정육면체 ${k}개를 한 줄로 꼭 맞게 이어 붙여서 직육면체를 만들었어요. ${f === 0 ? '만든 직육면체의 모든 모서리의 길이의 합은 몇 cm인가요?' : '만든 직육면체의 여섯 면의 넓이의 합은 몇 cm²인가요?'}`,
        figure: box(k * 2, 2, 2, false),
        answer: NA(want, f === 0 ? 'cm' : 'cm²'),
        patterns: P(f === 0 ? [{ value: 12 * s * k, cause: 'concept', msg: '붙은 곳의 모서리는 직육면체의 모서리가 아니에요.' }, { value: 4 * (k * s + s), cause: 'calc', msg: '세로와 높이도 4개씩 있어요.' }] : [{ value: 6 * s * s * k, cause: 'concept', msg: '붙은 면은 겉에 보이지 않아요.' }, { value: s * s * (4 * k), cause: 'condition', msg: '양 끝의 정사각형 면 2개도 더해요.' }], want),
        hints: [`직육면체: 가로 ${s} × ${k} = ${k * s}(cm), 세로 ${s} cm, 높이 ${s} cm`, f === 0 ? `모서리의 합 = (가로 + 세로 + 높이) × 4` : `긴 면 4개: ${k * s} × ${s} × 4, 양 끝 면 2개: ${s} × ${s} × 2`, f === 0 ? `(${k * s} + ${s} + ${s}) × 4 = ${want}(cm)` : `${k * s * s * 4} + ${s * s * 2} = ${want}(cm²)`],
        solution: f === 0 ? [`가로: ${s} × ${k} = ${k * s}`, `모서리의 합: (${k * s} + ${s} + ${s}) × 4 = ${want}`] : [`가로: ${s} × ${k} = ${k * s}`, `긴 면 4개: ${k * s} × ${s} × 4 = ${k * s * s * 4}`, `양 끝 면 2개: ${s} × ${s} × 2 = ${s * s * 2}`, `합: ${k * s * s * 4} + ${s * s * 2} = ${want}`],
        key: `u5s1-top-cuberow|${f}|${s}|${k}`,
        data: { want },
      };
    },
  });

  const t2dash = TOP({
    id: 'u5s2-top-dashsum', sub: 'u5s2', styleName: '최상위: 점선의 합으로 모서리 구하기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const b = r.int(2, 10), a = 2 * b, h = r.int(2, 15);
      const Sd = a + b + h;
      if (f === 0) {
        return {
          text: `가로가 세로의 2배인 직육면체의 겨냥도를 그렸더니 점선으로 그린 모서리의 길이의 합이 ${cm(Sd)}였어요. 높이가 ${cm(h)}일 때 가로는 몇 cm인가요?`,
          answer: NA(a, 'cm'),
          patterns: P([{ value: b, cause: 'condition', msg: '세로예요. 가로는 세로의 2배예요.' }, { value: Sd - h, cause: 'concept', msg: '점선 3개는 가로, 세로, 높이 하나씩이에요.' }], a),
          hints: ['점선 3개 = 가로 1개 + 세로 1개 + 높이 1개', `가로 + 세로 = ${Sd} - ${h} = ${a + b}(cm), 가로 = 세로 × 2이므로 세로 × 3 = ${a + b}`, `세로 ${b} cm → 가로: ${b} × 2 = ${a}(cm)`],
          solution: [`가로 + 세로: ${Sd} - ${h} = ${a + b}`, `세로: ${a + b} ÷ 3 = ${b}`, `가로: ${b} × 2 = ${a}`],
          key: `u5s2-top-dashsum|0|${b}|${h}`,
          data: { want: a },
        };
      }
      const want = 3 * Sd;
      return {
        text: `가로가 세로의 2배인 직육면체의 겨냥도에서 세로는 ${cm(b)}, 높이는 ${cm(h)}예요. 실선으로 그린 모서리의 길이의 합은 몇 cm인가요?`,
        answer: NA(want, 'cm'),
        patterns: P([{ value: 4 * Sd, cause: 'condition', msg: '모든 모서리의 합이에요. 점선 3개는 빼요.' }, { value: 3 * (b + b + h), cause: 'condition', msg: '가로는 세로의 2배예요.' }], want),
        hints: [`가로: ${b} × 2 = ${a}(cm)`, '실선 9개 = 가로, 세로, 높이 3개씩', `(${a} + ${b} + ${h}) × 3 = ${want}(cm)`],
        solution: [`가로: ${b} × 2 = ${a}`, `실선의 합: (${a} + ${b} + ${h}) × 3 = ${want}`],
        key: `u5s2-top-dashsum|1|${b}|${h}`,
        data: { want },
      };
    },
  });

  const t2two = TOP({
    id: 'u5s2-top-twocube', sub: 'u5s2', styleName: '최상위: 정육면체 두 개를 붙인 겨냥도',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const s = r.int(2, 12);
      if (f === 0) {
        return {
          text: `한 모서리가 ${cm(s)}인 정육면체 2개를 꼭 맞게 붙여서 직육면체를 만들고 겨냥도를 그렸어요. 실선으로 그린 모서리의 길이의 합은 몇 cm인가요?`,
          figure: box(4, 2, 2, false),
          answer: NA(12 * s, 'cm'),
          patterns: P([{ value: 18 * s, cause: 'concept', msg: '정육면체 2개의 실선을 더하면 안 돼요. 붙여 만든 직육면체 하나로 생각해요.' }, { value: 16 * s, cause: 'condition', msg: '모든 모서리의 합이에요. 점선을 빼요.' }], 12 * s),
          hints: [`직육면체: 가로 ${2 * s} cm, 세로 ${s} cm, 높이 ${s} cm`, '실선 9개 = 가로, 세로, 높이 3개씩', `(${2 * s} + ${s} + ${s}) × 3 = ${12 * s}(cm)`],
          solution: [`가로: ${s} × 2 = ${2 * s}`, `실선의 합: (${2 * s} + ${s} + ${s}) × 3 = ${12 * s}`],
          key: `u5s2-top-twocube|0|${s}`,
          data: { want: 12 * s },
        };
      }
      return {
        text: `똑같은 정육면체 2개를 꼭 맞게 붙여서 만든 직육면체의 겨냥도에서 실선으로 그린 모서리의 길이의 합이 ${cm(12 * s)}예요. 점선으로 그린 모서리의 길이의 합은 몇 cm인가요?`,
        figure: box(4, 2, 2, false),
        answer: NA(4 * s, 'cm'),
        patterns: P([{ value: 3 * s, cause: 'concept', msg: '가로는 정육면체 한 모서리의 2배예요.' }, { value: s, cause: 'condition', msg: '한 모서리예요. 점선의 합을 구해요.' }], 4 * s),
        hints: ['실선의 합 = (가로 + 세로 + 높이) × 3', `가로 + 세로 + 높이 = ${12 * s} ÷ 3 = ${4 * s}(cm)`, `점선의 합 = 가로 + 세로 + 높이 = ${4 * s}(cm)`],
        solution: [`가로 + 세로 + 높이: ${12 * s} ÷ 3 = ${4 * s}`, `점선의 합: ${4 * s}`],
        key: `u5s2-top-twocube|1|${s}`,
        data: { want: 4 * s },
      };
    },
  });

  const t2gap = TOP({
    id: 'u5s2-top-gap', sub: 'u5s2', styleName: '최상위: 실선과 점선의 차로 높이 구하기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const d = dims(r);
      if (!d) return null;
      const [a, b, c] = d, S = a + b + c;
      if (f === 0) {
        return {
          text: `직육면체의 겨냥도에서 실선으로 그린 모서리의 길이의 합은 점선으로 그린 모서리의 길이의 합보다 ${cm(2 * S)} 더 길어요. 가로가 ${cm(a)}, 세로가 ${cm(b)}일 때 높이는 몇 cm인가요?`,
          answer: NA(c, 'cm'),
          patterns: P([{ value: 2 * S - a - b, cause: 'concept', msg: '실선과 점선의 차 = (가로 + 세로 + 높이) × 2' }, { value: S, cause: 'condition', msg: '가로 + 세로 + 높이예요.' }], c),
          hints: ['실선: (가로 + 세로 + 높이) × 3, 점선: (가로 + 세로 + 높이) × 1', `차 = (가로 + 세로 + 높이) × 2 → ${2 * S} ÷ 2 = ${S}(cm)`, `높이: ${S} - ${a} - ${b} = ${c}(cm)`],
          solution: [`가로 + 세로 + 높이: ${2 * S} ÷ 2 = ${S}`, `높이: ${S} - ${a} - ${b} = ${c}`],
          key: `u5s2-top-gap|0|${a}|${b}|${c}`,
          data: { want: c },
        };
      }
      return {
        text: `직육면체의 겨냥도에서 실선과 점선으로 그린 모서리의 길이를 모두 더했더니 ${cm(4 * S)}였어요. 가로가 ${cm(a)}, 높이가 ${cm(c)}일 때 실선으로 그린 모서리의 길이의 합은 몇 cm인가요?`,
        answer: NA(3 * S, 'cm'),
        patterns: P([{ value: S, cause: 'condition', msg: '점선의 합이에요.' }, { value: b, cause: 'condition', msg: '세로예요. 실선의 합까지 구해요.' }], 3 * S),
        hints: [`모든 모서리 = (가로 + 세로 + 높이) × 4 → ${4 * S} ÷ 4 = ${S}(cm)`, `세로: ${S} - ${a} - ${c} = ${b}(cm)`, `실선: ${S} × 3 = ${3 * S}(cm)`],
        solution: [`가로 + 세로 + 높이: ${4 * S} ÷ 4 = ${S}`, `실선의 합: ${S} × 3 = ${3 * S}`],
        key: `u5s2-top-gap|1|${a}|${b}|${c}`,
        data: { want: 3 * S },
      };
    },
  });

  const t3paint = TOP({
    id: 'u5s3-top-paintbox', sub: 'u5s3', styleName: '최상위: 겉면을 칠한 직육면체 나누기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = r.int(3, 7), b = r.int(3, 6), c = r.int(3, 5);
      if (a === b && b === c) return null;
      const two = 4 * ((a - 2) + (b - 2) + (c - 2)), none = (a - 2) * (b - 2) * (c - 2);
      const want = f === 0 ? two : none;
      if (want <= 0) return null;
      return {
        text: `한 모서리가 1 cm인 정육면체를 쌓아서 가로 ${cm(a)}, 세로 ${cm(b)}, 높이 ${cm(c)}인 직육면체를 만들고 겉면을 모두 빨간색으로 칠했어요. 다시 작은 정육면체로 떼어 놓았을 때, ${f === 0 ? '두 면만 빨간색으로 칠해진 정육면체' : '어느 면도 칠해지지 않은 정육면체'}는 몇 개인가요?`,
        figure: box(a, b, c, false),
        answer: NA(want, '개'),
        patterns: P(f === 0 ? [{ value: 4 * (a + b + c), cause: 'concept', msg: '모서리의 양 끝(꼭짓점)에 있는 정육면체는 세 면이 칠해져요.' }, { value: 8, cause: 'concept', msg: '세 면이 칠해진 것은 꼭짓점의 8개예요.' }] : [{ value: a * b * c - 2 * (a * b + b * c + a * c), cause: 'concept', msg: '겉에서 한 겹씩 벗겨 낸 안쪽의 직육면체를 생각해요.' }, { value: (a - 1) * (b - 1) * (c - 1), cause: 'calc', msg: '양쪽에서 한 겹씩 벗겨 내면 2씩 줄어요.' }], want),
        hints: f === 0 ? ['두 면만 칠해진 것: 모서리 위에 있되 꼭짓점이 아닌 것', `모서리마다 양 끝을 빼면: 가로 ${a - 2}개, 세로 ${b - 2}개, 높이 ${c - 2}개 (각각 4개의 모서리)`, `(${a - 2} + ${b - 2} + ${c - 2}) × 4 = ${want}(개)`] : ['칠해지지 않은 것: 겉면에 닿지 않는 안쪽', `안쪽 직육면체: ${a - 2} × ${b - 2} × ${c - 2}`, `${(a - 2)} × ${b - 2} × ${c - 2} = ${want}(개)`],
        solution: f === 0 ? [`한 모서리에서 꼭짓점을 뺀 수: ${a - 2}, ${b - 2}, ${c - 2}`, `두 면만 칠해진 것: (${a - 2} + ${b - 2} + ${c - 2}) × 4 = ${want}`] : [`안쪽 가로: ${a} - 2 = ${a - 2}`, `안쪽 세로: ${b} - 2 = ${b - 2}`, `안쪽 높이: ${c} - 2 = ${c - 2}`, `칠해지지 않은 것: ${a - 2} × ${b - 2} × ${c - 2} = ${want}`],
        key: `u5s3-top-paintbox|${f}|${a}|${b}|${c}`,
        data: { want },
      };
    },
  });

  const t3dice = TOP({
    id: 'u5s3-top-dicetower', sub: 'u5s3', styleName: '최상위: 쌓은 주사위의 보이지 않는 눈',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const k = f === 0 ? 3 : r.int(4, 6), t = r.int(1, 6);
      const want = 7 * k - t;
      return {
        text: `마주 보는 두 면의 눈의 수의 합이 7인 주사위 ${k}개를 바닥 위에 한 줄로 높이 쌓았어요. 맨 위 주사위의 윗면의 눈은 ${t}이에요. 서로 맞닿은 면과 바닥에 닿은 면의 눈의 수를 모두 더하면 얼마인가요?`.replace(`${t}이에요`, j(String(t), '이에요/예요')),
        answer: NA(want),
        patterns: P([{ value: 7 * k, cause: 'condition', msg: '맨 위의 윗면은 보이는 면이라 빼요.' }, { value: 7 * (k - 1), cause: 'concept', msg: '주사위마다 윗면과 아랫면의 합이 7이에요.' }], want),
        hints: ['주사위마다 윗면 + 아랫면 = 7', `${k}개의 윗면과 아랫면의 합: 7 × ${k} = ${7 * k}`, `맨 위의 윗면 ${t}은 보이니까 빼요: ${7 * k} - ${t} = ${want}`.replace(`${t}은`, j(String(t), '은/는'))],
        solution: [`윗면과 아랫면의 합: 7 × ${k} = ${7 * k}`, `보이지 않는 면의 합: ${7 * k} - ${t} = ${want}`],
        key: `u5s3-top-dicetower|${k}|${t}`,
        data: { want },
      };
    },
  });

  const t4perim = TOP({
    id: 'u5s4-top-perimback', sub: 'u5s4', styleName: '최상위: 전개도의 둘레로 거꾸로 구하기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const s = r.int(2, 12), Pn = 14 * s;
      const want = f === 0 ? 12 * s : 6 * s * s;
      return {
        text: `정육면체의 전개도의 둘레가 ${cm(Pn)}예요. ${f === 0 ? '이 전개도를 접어 만든 정육면체의 모든 모서리의 길이의 합은 몇 cm인가요?' : '이 전개도의 넓이는 몇 cm²인가요?'}`,
        answer: NA(want, f === 0 ? 'cm' : 'cm²'),
        patterns: P([{ value: f === 0 ? Pn : (Pn / 4) ** 2, cause: 'concept', msg: '정육면체 전개도의 둘레는 한 모서리의 14배예요.' }, { value: f === 0 ? s : s * s, cause: 'condition', msg: f === 0 ? '한 모서리예요.' : '한 면의 넓이예요.' }], want),
        hints: ['정육면체의 전개도는 어떤 모양이든 둘레에 한 모서리 길이의 선분이 14개 있어요.', `한 모서리: ${Pn} ÷ 14 = ${s}(cm)`, f === 0 ? `${s} × 12 = ${want}(cm)` : `${s} × ${s} × 6 = ${want}(cm²)`],
        solution: [`한 모서리: ${Pn} ÷ 14 = ${s}`, f === 0 ? `모서리의 합: ${s} × 12 = ${want}` : `넓이: ${s} × ${s} × 6 = ${want}`],
        key: `u5s4-top-perimback|${f}|${s}`,
        data: { want },
      };
    },
  });

  const t4paper = TOP({
    id: 'u5s4-top-sheet', sub: 'u5s4', styleName: '최상위: 전개도를 오리고 남은 종이',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const s = r.int(2, 10), k = r.int(2, 6);
      const one = 12 * s * s - 6 * s * s;
      const want = f === 0 ? one : one * k;
      return {
        text: `한 모서리가 ${cm(s)}인 정육면체의 전개도를 가운데 줄에 정사각형 4개, 그 위와 아래에 1개씩 붙인 모양으로 그렸어요. 이 전개도가 꼭 맞게 들어가는 가장 작은 직사각형 종이${f === 0 ? '에 그리고 오리면 남는 종이는 몇 cm²인가요?' : ` ${k}장에 하나씩 그리고 오리면 남는 종이는 모두 몇 cm²인가요?`}`,
        answer: NA(want, 'cm²'),
        patterns: P([{ value: f === 0 ? 12 * s * s : 12 * s * s * k, cause: 'condition', msg: '종이 전체의 넓이예요. 전개도를 빼요.' }, { value: f === 0 ? 6 * s * s + s * s : one, cause: 'calc', msg: f === 0 ? '종이는 가로 4칸, 세로 3칸이에요.' : `종이는 ${k}장이에요.` }], want),
        hints: [`종이: 가로 ${s} × 4 = ${4 * s}(cm), 세로 ${s} × 3 = ${3 * s}(cm) → ${12 * s * s} cm²`, `전개도: ${s} × ${s} × 6 = ${6 * s * s}(cm²)`, f === 0 ? `${12 * s * s} - ${6 * s * s} = ${want}(cm²)` : `한 장에 ${one} cm² → ${one} × ${k} = ${want}(cm²)`],
        solution: [`종이: ${4 * s} × ${3 * s} = ${12 * s * s}`, `전개도: ${s} × ${s} × 6 = ${6 * s * s}`, `한 장에서 남는 종이: ${12 * s * s} - ${6 * s * s} = ${one}`, ...(f === 0 ? [] : [`모두: ${one} × ${k} = ${want}`])],
        key: `u5s4-top-sheet|${f}|${s}|${k}`,
        data: { want },
      };
    },
  });

  const t4cut = TOP({
    id: 'u5s4-top-cutback', sub: 'u5s4', styleName: '최상위: 자른 모서리의 길이로 구하기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const s = r.int(2, 12);
      const want = f === 0 ? 6 * s * s : 5 * s;
      return {
        text: `정육면체 모양 상자의 모서리를 잘라 펼쳐서 전개도를 만들었어요. 자른 모서리의 길이의 합이 ${cm(7 * s)}일 때, ${f === 0 ? '이 전개도의 넓이는 몇 cm²인가요?' : '접힌 채로 남아 있는 모서리의 길이의 합은 몇 cm인가요?'}`,
        answer: NA(want, f === 0 ? 'cm²' : 'cm'),
        patterns: P([{ value: f === 0 ? (7 * s / 6) ** 2 * 6 : 7 * s, cause: 'concept', msg: '정육면체 전개도를 만들려면 모서리 7개를 잘라요.' }, { value: f === 0 ? s * s : 12 * s, cause: 'condition', msg: f === 0 ? '한 면의 넓이예요.' : '모든 모서리의 합이에요.' }], want),
        hints: ['정육면체를 펼치려면 모서리 12개 중 7개를 자르고 5개는 접힌 채로 남아요.', `한 모서리: ${7 * s} ÷ 7 = ${s}(cm)`, f === 0 ? `넓이: ${s} × ${s} × 6 = ${want}(cm²)` : `접힌 모서리: ${s} × 5 = ${want}(cm)`],
        solution: [`한 모서리: ${7 * s} ÷ 7 = ${s}`, f === 0 ? `넓이: ${s} × ${s} × 6 = ${want}` : `접힌 모서리의 합: ${s} × 5 = ${want}`],
        key: `u5s4-top-cutback|${f}|${s}`,
        data: { want },
      };
    },
  });

  const t5paint = TOP({
    id: 'u5s5-top-paintcans', sub: 'u5s5', styleName: '최상위: 겉면을 칠하는 데 필요한 양',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const d = dims(r);
      if (!d) return null;
      const [a, b, c] = d, S = 2 * (a * b + b * c + a * c);
      if (f === 0) {
        const k = r.int(2, 6), can = r.pick([100, 150, 200, 250]);
        const tot = S * k, need = Math.ceil(tot / can);
        if (tot % can === 0) return null;
        return {
          text: `가로 ${cm(a)}, 세로 ${cm(b)}, 높이 ${cm(c)}인 직육면체 모양 상자 ${k}개의 겉면을 모두 칠하려고 해요. 물감 한 통으로 ${can} cm²를 칠할 수 있다면 물감은 적어도 몇 통 필요한가요?`,
          figure: box(a, b, c),
          answer: NA(need, '통'),
          patterns: P([{ value: Math.floor(tot / can), cause: 'concept', msg: '모자라면 안 되니 올림해요.' }, { value: Math.ceil(S / can), cause: 'condition', msg: `상자는 ${k}개예요.` }], need),
          hints: [`상자 하나의 겉넓이: (${a * b} + ${b * c} + ${a * c}) × 2 = ${S}(cm²)`, `${k}개: ${S} × ${k} = ${tot}(cm²)`, `${tot} ÷ ${can} = ${Math.floor(tot / can)} … ${tot % can} → ${need}통`],
          solution: [`상자 하나: (${a * b} + ${b * c} + ${a * c}) × 2 = ${S}`, `${k}개: ${S} × ${k} = ${tot}`, `물감: ${need}통`],
          key: `u5s5-top-paintcans|0|${a}|${b}|${c}|${k}|${can}`,
          data: { want: need },
        };
      }
      return {
        text: `가로 ${cm(a)}, 세로 ${cm(b)}인 직육면체의 전개도의 넓이가 ${S} cm²예요. 이 직육면체의 높이는 몇 cm인가요?`,
        answer: NA(c, 'cm'),
        patterns: P([{ value: (S - a * b) / (2 * (a + b)), cause: 'concept', msg: '가로 × 세로인 면은 2개예요.' }, { value: (S / 2 - a * b), cause: 'calc', msg: '옆면 넓이의 합을 (가로 + 세로)로 나누어요.' }], c),
        hints: [`가로 × 세로인 면 2개: ${a} × ${b} × 2 = ${2 * a * b}(cm²)`, `나머지 4개 면: ${S} - ${2 * a * b} = ${S - 2 * a * b}(cm²) = (가로 + 세로) × 2 × 높이`, `높이: ${S - 2 * a * b} ÷ ${2 * (a + b)} = ${c}(cm)`],
        solution: [`가로 × 세로인 면 2개: ${2 * a * b}`, `나머지 면: ${S} - ${2 * a * b} = ${S - 2 * a * b}`, `높이: ${S - 2 * a * b} ÷ ${2 * (a + b)} = ${c}`],
        key: `u5s5-top-paintcans|1|${a}|${b}|${c}`,
        data: { want: c },
      };
    },
  });

  const t5open = TOP({
    id: 'u5s5-top-openbox', sub: 'u5s5', styleName: '최상위: 뚜껑 없는 상자의 전개도',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const d = dims(r);
      if (!d) return null;
      const [a, b, c] = d, S = a * b + 2 * (a * c + b * c);
      if (f === 0) {
        return {
          text: `가로 ${cm(a)}, 세로 ${cm(b)}, 높이 ${cm(c)}인 뚜껑 없는 직육면체 모양 상자의 전개도를 그렸어요. 전개도의 넓이는 몇 cm²인가요?`,
          figure: box(a, b, c),
          answer: NA(S, 'cm²'),
          patterns: P([{ value: 2 * (a * b + b * c + a * c), cause: 'condition', msg: '뚜껑이 없으니 윗면은 빼요.' }, { value: a * b + a * c + b * c, cause: 'concept', msg: '옆면은 2개씩 있어요.' }], S),
          hints: ['뚜껑 없는 상자: 바닥 1개 + 옆면 4개', `바닥: ${a} × ${b} = ${a * b}, 옆면: (${a} × ${c} + ${b} × ${c}) × 2 = ${2 * (a * c + b * c)}`, `${a * b} + ${2 * (a * c + b * c)} = ${S}(cm²)`],
          solution: [`바닥: ${a} × ${b} = ${a * b}`, `옆면: (${a * c} + ${b * c}) × 2 = ${2 * (a * c + b * c)}`, `합: ${a * b} + ${2 * (a * c + b * c)} = ${S}`],
          key: `u5s5-top-openbox|0|${a}|${b}|${c}`,
          data: { want: S },
        };
      }
      return {
        text: `가로 ${cm(a)}, 세로 ${cm(b)}인 뚜껑 없는 직육면체 모양 상자의 전개도의 넓이가 ${S} cm²예요. 상자의 높이는 몇 cm인가요?`,
        answer: NA(c, 'cm'),
        patterns: P([{ value: (S - 2 * a * b) / (2 * (a + b)), cause: 'concept', msg: '뚜껑이 없으니 바닥은 1개예요.' }, { value: S - a * b, cause: 'condition', msg: '옆면 넓이의 합이에요. 높이를 구해요.' }], c),
        hints: [`바닥: ${a} × ${b} = ${a * b}(cm²)`, `옆면 4개: ${S} - ${a * b} = ${S - a * b}(cm²) = (${a} + ${b}) × 2 × 높이`, `높이: ${S - a * b} ÷ ${2 * (a + b)} = ${c}(cm)`],
        solution: [`바닥: ${a} × ${b} = ${a * b}`, `옆면: ${S} - ${a * b} = ${S - a * b}`, `높이: ${S - a * b} ÷ ${2 * (a + b)} = ${c}`],
        key: `u5s5-top-openbox|1|${a}|${b}|${c}`,
        data: { want: c },
      };
    },
  });

  const t5cut = TOP({
    id: 'u5s5-top-cutbox', sub: 'u5s5', styleName: '최상위: 잘라서 늘어난 겉넓이',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = r.int(2, 8) * 2, b = r.int(2, 8) * 2, c = r.int(2, 12);
      if (a === b) return null;
      const want = f === 0 ? 2 * b * c : 2 * b * c + 2 * a * c;
      return {
        text: f === 0 ? `가로 ${cm(a)}, 세로 ${cm(b)}, 높이 ${cm(c)}인 직육면체를 가로의 가운데를 지나도록 세로 방향으로 곧게 잘라 직육면체 2개를 만들었어요. 두 직육면체의 겉넓이(여섯 면의 넓이)의 합은 처음 직육면체의 겉넓이보다 몇 cm² 늘어났나요?` : `가로 ${cm(a)}, 세로 ${cm(b)}, 높이 ${cm(c)}인 직육면체를 위에서 보았을 때 십자 모양이 되도록 가로의 가운데와 세로의 가운데를 지나게 두 번 곧게 잘라 직육면체 4개를 만들었어요. 4개의 겉넓이의 합은 처음보다 몇 cm² 늘어났나요?`,
        figure: box(a, b, c),
        answer: NA(want, 'cm²'),
        patterns: P(f === 0 ? [{ value: b * c, cause: 'concept', msg: '자르면 잘린 면이 2개 생겨요.' }, { value: 2 * a * c, cause: 'concept', msg: '잘린 면은 세로 × 높이 모양이에요.' }] : [{ value: b * c + a * c, cause: 'concept', msg: '한 번 자를 때마다 잘린 면이 2개씩 생겨요.' }, { value: 4 * b * c, cause: 'concept', msg: '두 번 자른 면의 모양이 서로 달라요.' }], want),
        hints: f === 0 ? ['자르면 잘린 자리에 새 면이 2개 생겨요.', `새 면 하나: 세로 × 높이 = ${b} × ${c} = ${b * c}(cm²)`, `${b * c} × 2 = ${want}(cm²)`] : ['한 번 자를 때마다 새 면이 2개씩 생겨요.', `첫 번째(세로 × 높이): ${b * c} × 2 = ${2 * b * c}, 두 번째(가로 × 높이): ${a * c} × 2 = ${2 * a * c}`, `${2 * b * c} + ${2 * a * c} = ${want}(cm²)`],
        solution: f === 0 ? [`새 면 하나: ${b} × ${c} = ${b * c}`, `늘어난 넓이: ${b * c} × 2 = ${want}`] : [`첫 번째로 생긴 면: ${b} × ${c} × 2 = ${2 * b * c}`, `두 번째로 생긴 면: ${a} × ${c} × 2 = ${2 * a * c}`, `늘어난 넓이: ${2 * b * c} + ${2 * a * c} = ${want}`],
        key: `u5s5-top-cutbox|${f}|${a}|${b}|${c}`,
        data: { want },
      };
    },
  });

  M5.addTemplates([s1cube, s1same, s2diff, s2expr, s2cube, s2vis, s3count, s3perpedge, s3dice, s3perim, s4area, s4back, s4cut, s5area, s5wide, t1wire, t1row, t2dash, t2two, t2gap, t3paint, t3dice, t4perim, t4paper, t4cut, t5paint, t5open, t5cut]);
})();
