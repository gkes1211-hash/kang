// 6학년 1학기 1단원 분수의 나눗셈
//   (자연수)÷(자연수) / (분수)÷(자연수) / (분수)÷(자연수)를 분수의 곱셈으로 나타내기 / (대분수)÷(자연수)
// 분수는 M5.frac으로 분자·분모 정수 계산만 한다. 문장 속 분수는 ⟪2 3/4⟫ 표시.
// verify는 만드는 쪽과 다른 방법(Number 나눗셈)으로 정답을 다시 확인한다.
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const F = M5.frac, T = M5.text, W = M5.words;
  const j = T.j;

  M5.addUnit({
    id: 1,
    name: '분수의 나눗셈',
    subs: [
      { id: 'u1s1', name: '(자연수)÷(자연수)', concept: '(자연수)÷(자연수)의 몫은 분수로 나타낼 수 있어요.\n1 ÷ 3 = ⟪1/3⟫ (1을 3으로 똑같이 나눈 것 중 하나)\n2 ÷ 3 = ⟪2/3⟫ (⟪1/3⟫이 2개)\n나누어지는 수는 분자, 나누는 수는 분모가 돼요. 예) 7 ÷ 4 = ⟪7/4⟫ = ⟪1 3/4⟫' },
      { id: 'u1s2', name: '(분수)÷(자연수)', concept: '분자가 자연수로 나누어떨어지면 분자를 자연수로 나눠요.\n예) ⟪6/7⟫ ÷ 3 = (6 ÷ 3)/7 = ⟪2/7⟫\n나누어떨어지지 않으면 크기가 같은 분수로 바꾸어 나눠요.\n예) ⟪3/5⟫ ÷ 2 = ⟪6/10⟫ ÷ 2 = ⟪3/10⟫' },
      { id: 'u1s3', name: '(분수)÷(자연수)를 분수의 곱셈으로 나타내기', concept: '÷ (자연수)는 × (1/자연수)와 같아요.\n예) ⟪3/5⟫ ÷ 2 = ⟪3/5⟫ × ⟪1/2⟫ = ⟪3/10⟫\n나누는 수가 분모에 곱해진다고 생각하면 돼요.\n곱하기 전에 약분할 수 있으면 약분해요. 예) ⟪4/9⟫ ÷ 6 = ⟪4/9⟫ × ⟪1/6⟫ = ⟪2/27⟫' },
      { id: 'u1s4', name: '(대분수)÷(자연수)', concept: '대분수를 가분수로 바꾼 다음 나눠요.\n예) ⟪2 1/4⟫ ÷ 3 = ⟪9/4⟫ ÷ 3 = ⟪3/4⟫ (분자가 나누어떨어질 때)\n예) ⟪1 2/3⟫ ÷ 2 = ⟪5/3⟫ × ⟪1/2⟫ = ⟪5/6⟫\n자연수 부분만 나누면 안 돼요!' },
    ],
  });

  // ---------- 수 조각 { w, n, d } ----------
  function prop(r, d1, d2) { for (;;) { const d = r.int(d1, d2); const n = r.int(1, d - 1); if (F.gcd(n, d) === 1) return { w: 0, n, d }; } }
  function mix(r, w1, w2, d1, d2) { const f = prop(r, d1, d2); f.w = r.int(w1, w2); return f; }
  const imp = (x) => ({ n: x.w * x.d + x.n, d: x.d });
  const val = (x) => F.make(imp(x).n, imp(x).d);
  const show = (x) => F.mkRaw(x.n, x.d, x.w);
  const K = F.key, M = F.mk;
  const fnum = (x) => imp(x).n / imp(x).d;
  const close = (a, b) => Math.abs(a - b) < 1e-9;
  const reduced = (v) => F.key(F.parse(v)) === String(v);
  const okSize = (f, maxD = 100) => { f = F.parse(f); return f.d <= maxD && f.n / f.d < 500 && f.n > 0; };
  const FRAC = (f, unit) => (unit ? { type: 'frac', value: K(f), unit } : { type: 'frac', value: K(f) });
  const raw = (n, d) => (d === 1 ? String(n) : F.mkRaw(n, d));

  // 나눗셈 풀이 한 줄 (교과서 두 가지 방법)
  //   분자가 나누어떨어지면: ⟪6/7⟫ ÷ 3 = ⟪2/7⟫ (분자 ÷ 자연수)
  //   아니면(또는 곱셈으로): ⟪3/5⟫ ÷ 2 = ⟪3/5⟫ × ⟪1/2⟫ = ⟪3/10⟫
  function divide(x, k, viaMul) {
    const I = imp(x), ans = F.make(I.n, I.d * k);
    const conv = x.w ? `${show(x)} ÷ ${k} = ${raw(I.n, I.d)} ÷ ${k}` : `${show(x)} ÷ ${k}`;
    let line;
    if (!viaMul && I.n % k === 0) {
      const q = raw(I.n / k, I.d);
      line = `${conv} = ${q}${q !== M(ans) ? ' = ' + M(ans) : ''}`;
    } else {
      const p = raw(I.n, I.d * k);
      line = `${conv} = ${raw(I.n, I.d)} × ⟪1/${k}⟫ = ${p}${p !== M(ans) ? ' = ' + M(ans) : ''}`;
    }
    return { ans, I, line, div: I.n % k === 0 };
  }

  // 자주 하는 실수
  function divMistakes(x, k) {
    const out = [];
    const I = imp(x);
    const add = (id, f, cause, msg, reason) => { if (f && f.n > 0 && okSize(f, 400)) out.push({ id, value: f, cause, msg, reason }); };
    add('mul', F.make(I.n * k, I.d), 'concept', '나눗셈인데 곱했어요. ÷ (자연수)는 × (1/자연수)예요.', '나누지 않고 곱했어요');
    add('flip', F.make(I.d * k, I.n), 'concept', '나누는 순서가 바뀌었어요. 앞의 분수를 뒤의 자연수로 나눠요.', '나누는 순서를 바꿨어요');
    add('numDen', F.make(I.n, I.d + k), 'concept', '자연수를 분모에 더하지 않고 곱해요.', '분모에 자연수를 더했어요');
    if (x.w) {
      add('wholeOnly', F.add(F.make(x.w, k), F.make(x.n, x.d)), 'concept', '대분수의 자연수 부분만 나눴어요. 가분수로 바꾼 다음 나눠요.', '자연수 부분만 나눴어요');
      add('fracOnly', F.add(F.make(x.w), F.make(x.n, x.d * k)), 'concept', '대분수의 분수 부분만 나눴어요. 가분수로 바꾼 다음 나눠요.', '분수 부분만 나눴어요');
    }
    return out;
  }
  function distinctWrong(ms, ans) {
    const seen = new Set([K(ans)]);
    return ms.filter((m) => { const kk = K(m.value); if (seen.has(kk)) return false; seen.add(kk); return true; });
  }
  const toPatterns = (ms) => ms.map((m) => ({ value: K(m.value), cause: m.cause, msg: m.msg, soft: true }));

  // 소단원별 수 만들기 (난이도 1~4) → [분수 조각, 자연수]
  const GEN = {
    u1s2(r, lv) {
      // 1·2단계: 분자가 나누어떨어지는 것이 많게
      for (;;) {
        const k = r.int(2, lv <= 2 ? 5 : 9);
        const x = prop(r, lv <= 2 ? 3 : 4, lv <= 2 ? 9 : 15);
        const div = x.n % k === 0;
        if (lv === 1 && !div) continue;
        if (lv >= 3 && div && r.chance(0.7)) continue;
        return [x, k];
      }
    },
    u1s3(r, lv) {
      const k = r.int(2, lv <= 2 ? 6 : 12);
      const x = lv === 4 && r.chance(0.4) ? { w: 0, ...F.make(r.int(5, 20), r.int(2, 9)) } : prop(r, 2, lv <= 2 ? 9 : 15);
      if (x.n >= x.d) { const f = F.make(x.n, x.d); if (f.d === 1) return GEN.u1s3(r, lv); return [{ w: 0, n: f.n, d: f.d }, k]; }
      return [x, k];
    },
    u1s4(r, lv) {
      for (;;) {
        const k = r.int(2, lv <= 2 ? 5 : 9);
        const x = mix(r, 1, lv <= 2 ? 3 : 6, 2, lv <= 2 ? 6 : 9);
        const div = imp(x).n % k === 0;
        if (lv === 1 && !div) continue;
        return [x, k];
      }
    },
  };
  const tpl = (o) => Object.assign({ unit: 1 }, o);
  const verifyDiv = (p) => close(F.toNumber(p.answer.value), fnum(p.data.x) / p.data.k) && reduced(p.answer.value);
  function hintsFor(x, k, D, viaMul) {
    return [
      x.w ? '대분수는 먼저 가분수로 바꿔요.' : viaMul ? '÷ (자연수)를 × (1/자연수)로 바꿔서 계산해요.' : '분자가 자연수로 나누어떨어지는지 먼저 봐요.',
      x.w ? `${show(x)} = ${raw(D.I.n, D.I.d)}` + (D.div && !viaMul ? ` → 분자 ${D.I.n} ÷ ${k} = ${D.I.n / k}` : ` → ${raw(D.I.n, D.I.d)} × ⟪1/${k}⟫`)
        : D.div && !viaMul ? `분자 ${D.I.n} ÷ ${k} = ${D.I.n / k}, 분모는 그대로` : `${raw(D.I.n, D.I.d)} × ⟪1/${k}⟫ → 분모 ${D.I.d} × ${k} = ${D.I.d * k}`,
      `${D.line}\n답은 기약분수로, 가분수는 대분수로 나타내요.`,
    ];
  }

  // ======================================================================
  // u1s1 (자연수)÷(자연수)
  // ======================================================================
  function natPair(r, lv) {
    for (;;) {
      const b = r.int(2, lv <= 2 ? 9 : 15);
      const a = lv === 1 ? r.int(1, b - 1) : lv === 2 ? r.int(1, b + 6) : r.int(2, 4 * b);
      if (a % b === 0 || F.gcd(a, b) > 1 && lv === 1) continue;
      return [a, b];
    }
  }
  const natMistakes = (a, b) => [
    { value: K(F.make(b, a)), cause: 'concept', msg: '나누어지는 수가 분자, 나누는 수가 분모예요. 분자와 분모를 바꿔 썼어요.', soft: true },
  ];
  const tNatCalc = tpl({
    id: 'u1s1-basic', sub: 'u1s1', style: 'A', styleName: '기본 계산', levels: [1, 4], weak: ['form'],
    build(r, lv) {
      const [a, b] = natPair(r, lv);
      const ans = F.make(a, b);
      return {
        text: `나눗셈의 몫을 분수로 나타내세요.\n${a} ÷ ${b}`,
        answer: FRAC(ans),
        patterns: natMistakes(a, b).filter((pt) => !F.eq(pt.value, ans)),
        hints: ['나누어지는 수는 분자, 나누는 수는 분모가 돼요.', `${a} ÷ ${b} = ⟪${a}/${b}⟫`, `${a} ÷ ${b} = ${raw(a, b)}${raw(a, b) !== M(ans) ? ' = ' + M(ans) : ''}\n답은 기약분수로, 가분수는 대분수로 나타내요.`],
        solution: [`${a} ÷ ${b} = ${raw(a, b)}${raw(a, b) !== M(ans) ? ' = ' + M(ans) : ''}`],
        key: `u1s1-basic|${a}|${b}`,
        data: { a, b },
      };
    },
    verify(p) { return close(F.toNumber(p.answer.value), p.data.a / p.data.b) && reduced(p.answer.value); },
  });

  // [물건, 단위, 단위 뒤 조사, 띄어 쓰기]
  const SHARE = [['피자', '판', '을', ''], ['케이크', '개', '를', ''], ['식빵', '봉지', '를', ''], ['수박', '통', '을', ''], ['색 테이프', 'm', '를', ' '], ['주스', 'L', '를', ' '], ['찰흙', 'kg', '을', ' ']];
  const tShare = tpl({
    id: 'u1s1-share', sub: 'u1s1', style: 'A', styleName: '똑같이 나누기', levels: [1, 4],
    build(r, lv) {
      const [a, b] = natPair(r, lv);
      const [thing, unit, josa, sp] = r.pick(SHARE);
      const food = ['피자', '케이크', '식빵', '수박'].includes(thing);
      const ans = F.make(a, b);
      return {
        text: `${thing} ${a}${sp}${unit}${josa} ${b}명이 똑같이 나누어 ${food ? '먹으려고' : '가지려고'} 해요. 한 명이 ${food ? '먹을' : '가질'} 수 있는 양은 몇 ${unit}인가요?`,
        answer: FRAC(ans, unit),
        patterns: natMistakes(a, b).filter((pt) => !F.eq(pt.value, ans)),
        hints: ['똑같이 나누는 것은 나눗셈이에요. (전체) ÷ (나누는 사람 수)', `${a} ÷ ${b}의 몫을 분수로 나타내요.`, `${a} ÷ ${b} = ${M(ans)}(${unit})`],
        solution: [`${a} ÷ ${b} = ${raw(a, b)}${raw(a, b) !== M(ans) ? ' = ' + M(ans) : ''}(${unit})`],
        key: `u1s1-share|${thing}|${a}|${b}`,
        data: { a, b },
      };
    },
    verify(p) { return close(F.toNumber(p.answer.value), p.data.a / p.data.b); },
  });

  const tUnitCount = tpl({
    id: 'u1s1-units', sub: 'u1s1', style: 'A', styleName: '단위분수로 생각하기', levels: [1, 3],
    build(r, lv) {
      const b = r.int(3, lv === 1 ? 6 : 9), a = r.int(2, lv === 1 ? b - 1 : b + 4);
      if (a % b === 0) return null;
      const ask = r.pick(['count', 'unit']);
      const ans = ask === 'count' ? a : b;
      return {
        text: ask === 'count'
          ? `□ 안에 알맞은 수를 쓰세요.\n${a} ÷ ${b}의 몫은 ⟪1/${b}⟫이 □개예요.`
          : `□ 안에 알맞은 수를 쓰세요.\n${a} ÷ ${b}의 몫은 ⟪1/□⟫이 ${a}개예요.`,
        answer: { type: 'num', value: String(ans) },
        patterns: [{ value: String(ask === 'count' ? b : a), cause: 'concept', msg: `1 ÷ ${b} = ⟪1/${b}⟫이고, ${a} ÷ ${j(String(b), '은/는')} ⟪1/${b}⟫이 ${a}개예요.` }],
        hints: [`1 ÷ ${b} = ⟪1/${b}⟫이에요.`, `${a} ÷ ${j(String(b), '은/는')} 1 ÷ ${j(String(b), '이/가')} ${a}번 있는 것과 같아요.`, `${a} ÷ ${b} = ⟪${a}/${b}⟫ → ⟪1/${b}⟫이 ${a}개`],
        solution: [`1 ÷ ${b} = ⟪1/${b}⟫`, `${a} ÷ ${b} = ⟪${a}/${b}⟫ → ⟪1/${b}⟫이 ${a}개`, `□ = ${ans}`],
        key: `u1s1-units|${a}|${b}|${ask}`,
        data: { a, b, ask },
      };
    },
    verify(p) { return Number(p.answer.value) === (p.data.ask === 'count' ? p.data.a : p.data.b); },
  });

  const tNatBlank = tpl({
    id: 'u1s1-blank', sub: 'u1s1', style: 'A', styleName: '□ 구하기', levels: [2, 4],
    build(r, lv) {
      const b = r.int(2, 12), a = r.int(1, 3 * b);
      if (a % b === 0 || F.gcd(a, b) !== 1) return null;
      const f = F.make(a, b);
      const which = r.pick(['a', 'b']);
      const ans = which === 'a' ? a : b;
      return {
        text: `□ 안에 알맞은 자연수를 쓰세요.\n${which === 'a' ? `□ ÷ ${b} = ${M(f)}` : `${a} ÷ □ = ${M(f)}`}`,
        answer: { type: 'num', value: String(ans) },
        patterns: [{ value: String(which === 'a' ? b : a), cause: 'concept', msg: '나누어지는 수가 분자, 나누는 수가 분모예요.' }].filter((pt) => pt.value !== String(ans)),
        hints: ['나누어지는 수는 분자, 나누는 수는 분모예요.', f.n > f.d ? `${M(f)}을(를) 가분수로 바꾸면 ⟪${a}/${b}⟫이에요.`.replace(`${M(f)}을(를)`, j(M(f), '을/를')) : `${M(f)}의 분자와 분모를 봐요.`, `${a} ÷ ${b} = ⟪${a}/${b}⟫ → □ = ${ans}`],
        solution: [`${M(f)} = ⟪${a}/${b}⟫ = ${a} ÷ ${b}`, `□ = ${ans}`],
        key: `u1s1-blank|${a}|${b}|${which}`,
        data: { a, b, which },
      };
    },
    verify(p) { const { a, b, which } = p.data; return Number(p.answer.value) === (which === 'a' ? a : b); },
  });

  // ======================================================================
  // u1s2 · u1s3 · u1s4 계산 / 문장제
  // ======================================================================
  function tCalc(sub, viaMul) {
    return tpl({
      id: sub + '-basic', sub, style: 'A', styleName: '기본 계산', levels: [1, 4], weak: ['form'],
      build(r, lv) {
        const [x, k] = GEN[sub](r, lv);
        const D = divide(x, k, viaMul);
        if (!okSize(D.ans)) return null;
        return {
          text: viaMul ? `분수의 곱셈으로 나타내어 계산해 보세요.\n${show(x)} ÷ ${k}` : `계산해 보세요.\n${show(x)} ÷ ${k}`,
          answer: FRAC(D.ans),
          patterns: toPatterns(distinctWrong(divMistakes(x, k), D.ans)),
          hints: hintsFor(x, k, D, viaMul),
          solution: [D.line],
          key: `${sub}-basic|${show(x)}|${k}`,
          data: { x, k },
        };
      },
      verify: verifyDiv,
    });
  }
  // 객관식 (새로운 유형)
  function tChoice(sub, viaMul) {
    return tpl({
      id: sub + '-choice', sub, style: 'B', styleName: '객관식', levels: [1, 4],
      build(r, lv) {
        const [x, k] = GEN[sub](r, lv);
        const D = divide(x, k, viaMul);
        if (!okSize(D.ans)) return null;
        const ms = r.shuffle(distinctWrong(divMistakes(x, k), D.ans)).slice(0, 3);
        if (ms.length < 2) return null;
        const opts = [{ text: M(D.ans), v: K(D.ans), correct: true }, ...ms.map((m) => ({ text: M(m.value), v: K(m.value), correct: false, pattern: { cause: m.cause, msg: m.msg } }))];
        opts.sort((a, b) => F.cmp(a.v, b.v));
        return {
          text: `계산 결과를 고르세요.\n${show(x)} ÷ ${k}`,
          answer: { type: 'choice', options: opts },
          keepOrder: true,
          hints: hintsFor(x, k, D, viaMul),
          solution: [D.line],
          key: `${sub}-choice|${show(x)}|${k}`,
          data: { x, k },
        };
      },
      verify(p) { const want = fnum(p.data.x) / p.data.k; return p.answer.options.every((o, i) => close(F.toNumber(o.v), want) === (i === p.answer.value)); },
    });
  }

  const STORY = {
    u1s2: [
      (x, k) => [`우유 ${show(x)} L를 ${k}명이 똑같이 나누어 마시려고 해요. 한 명이 마실 수 있는 우유는 몇 L인가요?`, 'L'],
      (x, k) => [`길이가 ${show(x)} m인 리본을 ${k}도막으로 똑같이 잘랐어요. 한 도막의 길이는 몇 m인가요?`, 'm'],
      (x, k) => [`밀가루 ${show(x)} kg을 ${k}개의 그릇에 똑같이 나누어 담았어요. 한 그릇에 담은 밀가루는 몇 kg인가요?`, 'kg'],
    ],
    u1s4: [
      (x, k) => [`쌀 ${show(x)} kg을 ${k}봉지에 똑같이 나누어 담으려고 해요. 한 봉지에 담을 쌀은 몇 kg인가요?`, 'kg'],
      (x, k) => [`물 ${show(x)} L를 ${k}개의 병에 똑같이 나누어 담았어요. 한 병에 담은 물은 몇 L인가요?`, 'L'],
      (x, k) => [`철사 ${show(x)} m로 크기가 같은 고리 ${k}개를 만들었어요. 고리 한 개를 만드는 데 쓴 철사는 몇 m인가요?`, 'm'],
    ],
  };
  function tStory(sub) {
    return tpl({
      id: sub + '-story', sub, style: 'A', styleName: '문장제', levels: [1, 4],
      build(r, lv) {
        const [x, k] = GEN[sub](r, lv);
        const D = divide(x, k, false);
        if (!okSize(D.ans)) return null;
        const i = r.int(0, STORY[sub].length - 1);
        const [text, unit] = STORY[sub][i](x, k);
        return {
          text,
          answer: FRAC(D.ans, unit),
          patterns: toPatterns(distinctWrong(divMistakes(x, k), D.ans)),
          hints: ['똑같이 나누는 것은 나눗셈이에요. (전체) ÷ (나누는 수)', `식: ${show(x)} ÷ ${k}`, `${D.line}(${unit})`],
          solution: [`식: ${show(x)} ÷ ${k}`, `${D.line}(${unit})`],
          key: `${sub}-story|${i}|${show(x)}|${k}`,
          data: { x, k },
        };
      },
      verify: verifyDiv,
    });
  }

  // u1s2: 직사각형의 넓이 ÷ 가로 = 세로
  const tArea = tpl({
    id: 'u1s2-area', sub: 'u1s2', style: 'A', styleName: '도형에서 나눗셈', levels: [2, 4],
    build(r, lv) {
      const [x, k] = GEN.u1s2(r, lv);
      const D = divide(x, k, false);
      if (!okSize(D.ans)) return null;
      const tri = lv === 4 && r.chance(0.4);
      const sh = tri ? null : r.pick(['직사각형', '평행사변형']);
      if (tri) {
        // 삼각형: 넓이 × 2 ÷ 밑변
        const twice = F.mul(val(x), 2);
        const ans = F.mul(twice, F.make(1, k));
        return {
          text: `넓이가 ${show(x)} m²이고 밑변의 길이가 ${k} m인 삼각형이 있어요. 이 삼각형의 높이는 몇 m인가요?`,
          answer: FRAC(ans, 'm'),
          patterns: [{ value: K(D.ans), cause: 'concept', msg: '삼각형의 넓이는 (밑변) × (높이) ÷ 2예요. 넓이에 2를 곱한 다음 밑변으로 나눠요.', soft: true }].filter((pt) => !F.eq(pt.value, ans)),
          hints: ['삼각형의 넓이 = (밑변) × (높이) ÷ 2', `(밑변) × (높이) = ${show(x)} × 2 = ${M(twice)}`, `높이 = ${M(twice)} ÷ ${k} = ${M(ans)}(m)`],
          solution: [`(밑변) × (높이) = ${show(x)} × 2 = ${M(twice)}`, `높이: ${M(twice)} ÷ ${k} = ${M(ans)}(m)`],
          key: `u1s2-area|tri|${show(x)}|${k}`,
          data: { x, k, tri: true },
        };
      }
      return {
        text: `넓이가 ${show(x)} m²인 ${sh}의 ${sh === '직사각형' ? '가로' : '밑변의 길이'}가 ${k} m예요. 이 ${sh}의 ${sh === '직사각형' ? '세로' : '높이'}는 몇 m인가요?`,
        answer: FRAC(D.ans, 'm'),
        patterns: toPatterns(distinctWrong(divMistakes(x, k), D.ans)),
        hints: [`${sh}의 넓이 = ${sh === '직사각형' ? '(가로) × (세로)' : '(밑변) × (높이)'}`, `${sh === '직사각형' ? '세로' : '높이'} = (넓이) ÷ ${k}`, `${D.line}(m)`],
        solution: [`식: ${show(x)} ÷ ${k}`, `${D.line}(m)`],
        key: `u1s2-area|${sh}|${show(x)}|${k}`,
        data: { x, k },
      };
    },
    verify(p) { const want = p.data.tri ? (fnum(p.data.x) * 2) / p.data.k : fnum(p.data.x) / p.data.k; return close(F.toNumber(p.answer.value), want); },
  });

  // u1s3: 분수의 곱셈으로 바르게 나타낸 식 고르기
  const tExpress = tpl({
    id: 'u1s3-express', sub: 'u1s3', style: 'A', styleName: '곱셈식으로 나타내기', levels: [1, 4],
    build(r, lv) {
      const [x, k] = GEN.u1s3(r, lv);
      const I = imp(x);
      if (I.n === 1 || I.n === k) return null;
      const A = raw(I.n, I.d);
      const opts = [
        { text: `${A} × ⟪1/${k}⟫`, correct: true },
        { text: `${A} × ${k}`, correct: false, pattern: { cause: 'concept', msg: `÷ ${j(String(k), '은/는')} × ${j(String(k), '이/가')} 아니라 × ⟪1/${k}⟫이에요.` } },
        { text: `${raw(I.d, I.n)} × ⟪1/${k}⟫`, correct: false, pattern: { cause: 'concept', msg: '앞의 분수는 그대로 두고, 나누는 자연수만 (1/자연수)로 바꿔요.' } },
        { text: `⟪1/${I.n}⟫ × ⟪${I.d}/${k}⟫`, correct: false, pattern: { cause: 'concept', msg: '분자와 분모가 섞였어요. ÷ (자연수)는 × (1/자연수)예요.' } },
      ];
      return {
        text: `${show(x)} ÷ ${k}를 분수의 곱셈으로 바르게 나타낸 것을 고르세요.`.replace(`÷ ${k}를`, `÷ ${j(String(k), '을/를')}`),
        answer: { type: 'choice', options: opts },
        hints: ['÷ (자연수)는 × (1/자연수)와 같아요.', `÷ ${k} → × ⟪1/${k}⟫`, `${show(x)} ÷ ${k} = ${A} × ⟪1/${k}⟫`],
        solution: [`÷ ${k} = × ⟪1/${k}⟫`, `${show(x)} ÷ ${k} = ${A} × ⟪1/${k}⟫ = ${M(F.make(I.n, I.d * k))}`],
        key: `u1s3-express|${show(x)}|${k}`,
        data: { x, k },
      };
    },
    verify(p) { return p.answer.options[p.answer.value].text.endsWith(`× ⟪1/${p.data.k}⟫`) && !p.answer.options[p.answer.value].text.startsWith('⟪1/'); },
  });

  const tMulBlank = tpl({
    id: 'u1s3-blank', sub: 'u1s3', style: 'A', styleName: '□ 구하기', levels: [1, 4],
    build(r, lv) {
      const [x, k] = GEN.u1s3(r, lv);
      const I = imp(x);
      const ans = F.make(I.n, I.d * k);
      if (!okSize(ans)) return null;
      const form = lv <= 2 ? 'k' : r.pick(['k', 'res', 'back']);
      if (form === 'k') {
        return {
          text: `□ 안에 알맞은 수를 쓰세요.\n${show(x)} ÷ ${k} = ${show(x)} × ⟪1/□⟫`,
          answer: { type: 'num', value: String(k) },
          patterns: [],
          hints: ['÷ (자연수)는 × (1/자연수)와 같아요.', `÷ ${j(String(k), '은/는')} × ⟪1/${k}⟫이에요.`, `□ 안에 알맞은 수: ${k}`],
          solution: [`${show(x)} ÷ ${k} = ${show(x)} × ⟪1/${k}⟫`, `□: ${k}`],
          key: `u1s3-blank|k|${show(x)}|${k}`,
          data: { x, k, form },
        };
      }
      if (form === 'res') {
        return {
          text: `□ 안에 알맞은 분수를 쓰세요.\n${show(x)} ÷ ${k} = ${show(x)} × ⟪1/${k}⟫ = □`,
          answer: FRAC(ans),
          patterns: toPatterns(distinctWrong(divMistakes(x, k), ans)),
          hints: ['분자는 분자끼리, 분모는 분모끼리 곱해요.', `분모: ${I.d} × ${k} = ${I.d * k}`, `${divide(x, k, true).line}`],
          solution: [divide(x, k, true).line],
          key: `u1s3-blank|res|${show(x)}|${k}`,
          data: { x, k, form },
        };
      }
      // 거꾸로: □ ÷ k = 결과 → □ = 결과 × k
      return {
        text: `□ 안에 알맞은 분수를 쓰세요.\n□ ÷ ${k} = ${M(ans)}`,
        answer: FRAC(val(x)),
        patterns: [{ value: K(F.make(ans.n, ans.d * k)), cause: 'concept', msg: '□를 구하려면 거꾸로 곱해요. □ = (몫) × (나누는 수)', soft: true }].filter((pt) => !F.eq(pt.value, val(x))),
        hints: ['나눗셈과 곱셈의 관계를 이용해요.', `□ = ${M(ans)} × ${k}`, `□ = ${M(ans)} × ${k} = ${M(val(x))}`],
        solution: [`□ = ${M(ans)} × ${k} = ${M(val(x))}`],
        key: `u1s3-blank|back|${show(x)}|${k}`,
        data: { x, k, form },
      };
    },
    verify(p) {
      const { x, k, form } = p.data;
      if (form === 'k') return Number(p.answer.value) === k;
      if (form === 'res') return close(F.toNumber(p.answer.value), fnum(x) / k);
      return close(F.toNumber(p.answer.value), fnum(x));
    },
  });

  // u1s4: 정다각형의 둘레 → 한 변
  const POLY = [[3, '정삼각형'], [4, '정사각형'], [5, '정오각형'], [6, '정육각형'], [8, '정팔각형']];
  const tPerim = tpl({
    id: 'u1s4-perim', sub: 'u1s4', style: 'A', styleName: '도형에서 나눗셈', levels: [1, 4],
    build(r, lv) {
      const [k, nm] = r.pick(lv <= 2 ? POLY.slice(0, 3) : POLY);
      const x = mix(r, 1, lv <= 2 ? 4 : 9, 2, lv <= 2 ? 6 : 9);
      if (lv === 1 && imp(x).n % k) return null;
      const D = divide(x, k, false);
      if (!okSize(D.ans)) return null;
      return {
        text: `둘레가 ${show(x)} cm인 ${nm}이 있어요. 이 ${nm}의 한 변의 길이는 몇 cm인가요?`,
        answer: FRAC(D.ans, 'cm'),
        patterns: [...toPatterns(distinctWrong(divMistakes(x, k), D.ans)), ...(k !== 4 ? [{ value: K(F.make(imp(x).n, imp(x).d * 4)), cause: 'condition', msg: `${nm}은 변이 ${k}개예요.`, soft: true }] : [])].filter((pt) => !F.eq(pt.value, D.ans)),
        hints: [`${nm}은 길이가 같은 변이 ${k}개예요.`, `한 변 = (둘레) ÷ ${k}`, `${D.line}(cm)`],
        solution: [`${nm}의 변의 수: ${k}개`, `${D.line}(cm)`],
        key: `u1s4-perim|${nm}|${show(x)}`,
        data: { x, k },
      };
    },
    verify: verifyDiv,
  });

  const tBack = tpl({
    id: 'u1s4-back', sub: 'u1s4', style: 'A', styleName: '□ 구하기', levels: [2, 4],
    build(r, lv) {
      const [x, k] = GEN.u1s4(r, lv);
      const D = divide(x, k, false);
      if (!okSize(D.ans)) return null;
      return {
        text: `□ 안에 알맞은 분수를 쓰세요.\n□ × ${k} = ${show(x)}`,
        answer: FRAC(D.ans),
        patterns: toPatterns(distinctWrong(divMistakes(x, k), D.ans)),
        hints: ['곱셈과 나눗셈의 관계를 이용해요. □ = (곱) ÷ (곱한 수)', `□ = ${show(x)} ÷ ${k}`, D.line],
        solution: [`□ = ${show(x)} ÷ ${k}`, D.line],
        key: `u1s4-back|${show(x)}|${k}`,
        data: { x, k },
      };
    },
    verify: verifyDiv,
  });

  // O/X (새로운 유형)
  const tOX = M5.tb.oxWhy({
    id: 'u1s1-ox', unit: 1, sub: 'u1s1',
    gen(r) {
      const b = r.int(2, 9), a = r.int(1, 15);
      if (a % b === 0) return null;
      const cases = [
        { statement: `${a} ÷ ${b}의 몫은 ⟪${b}/${a}⟫이에요.`, truth: false, why: '나누어지는 수가 분자, 나누는 수가 분모라서 ⟪' + a + '/' + b + '⟫이에요', wrong: ['나누는 수가 분자가 되기 때문이에요', '몫은 항상 1보다 작기 때문이에요'] },
        { statement: `${a} ÷ ${b}의 몫은 1보다 ${a < b ? '작아요' : '커요'}.`, truth: true, why: a < b ? '나누어지는 수가 나누는 수보다 작으면 몫은 1보다 작아요' : '나누어지는 수가 나누는 수보다 크면 몫은 1보다 커요', wrong: ['나눗셈의 몫은 항상 1보다 작기 때문이에요', '분모가 분자보다 항상 크기 때문이에요'] },
        { statement: `${a} ÷ ${b}의 몫은 ⟪1/${b}⟫이 ${a}개예요.`, truth: true, why: `1 ÷ ${b} = ⟪1/${b}⟫이고 ${a} ÷ ${j(String(b), '은/는')} 그것이 ${a}개예요`, wrong: [`${b} ÷ ${a}와 몫이 같기 때문이에요`, `⟪1/${a}⟫이 ${b}개이기 때문이에요`] },
      ];
      const c = r.pick(cases);
      return Object.assign(c, { key: `${a}|${b}|${c.statement}`, hint: '작은 수로 직접 나누어 확인해 봐요.' });
    },
  });
  const tOX3 = M5.tb.oxWhy({
    id: 'u1s3-ox', unit: 1, sub: 'u1s3',
    gen(r) {
      const k = r.int(2, 9);
      const [x] = GEN.u1s3(r, 2);
      const cases = [
        { statement: `${show(x)} ÷ ${k}와 ${show(x)} × ⟪1/${k}⟫의 값은 같아요.`.replace(`÷ ${k}와`, `÷ ${j(String(k), '와/과')}`), truth: true, why: `÷ ${j(String(k), '은/는')} × ⟪1/${k}⟫과 같아요`, wrong: [`÷ ${j(String(k), '은/는')} × ${k}와 같기 때문이에요`, '나눗셈과 곱셈은 언제나 같은 값이기 때문이에요'] },
        { statement: `${show(x)} ÷ ${k}와 ${show(x)} × ${k}의 값은 같아요.`.replace(`÷ ${k}와`, `÷ ${j(String(k), '와/과')}`), truth: false, why: `÷ ${j(String(k), '은/는')} × ${j(String(k), '이/가')} 아니라 × ⟪1/${k}⟫이에요`, wrong: ['나눗셈은 곱셈으로 바꿀 수 있기 때문이에요', '자연수로 나누면 값이 커지기 때문이에요'] },
        { statement: `분수를 ${k}로 나누면 처음 분수보다 작아져요.`.replace(`${k}로`, j(String(k), '으로/로')), truth: true, why: '1보다 큰 자연수로 나누면 값이 작아져요', wrong: ['분모가 작아지기 때문이에요', '분자가 커지기 때문이에요'] },
      ];
      const c = r.pick(cases);
      return Object.assign(c, { key: `${show(x)}|${k}|${c.statement}`, hint: '÷ (자연수)를 × (1/자연수)로 바꿔 봐요.' });
    },
  });

  // 친구 풀이에서 틀린 줄 찾기 (새로운 유형)
  const tLine4 = M5.tb.lineFind({
    id: 'u1s4-line', unit: 1, sub: 'u1s4',
    gen(r, lv) {
      const [x, k] = GEN.u1s4(r, lv);
      const I = imp(x);
      const ans = F.make(I.n, I.d * k);
      const lines = [`${show(x)} = ${raw(I.n, I.d)}`, `${raw(I.n, I.d)} ÷ ${k} = ${raw(I.n, I.d)} × ⟪1/${k}⟫`, `= ${raw(I.n, I.d * k)}`, ...(raw(I.n, I.d * k) !== M(ans) ? [`= ${M(ans)}`] : [])];
      const bads = [
        { i: 0, line: `${show(x)} = ${raw(x.w + x.n, x.d)}`, msg: `대분수를 가분수로 바꿀 때는 ${x.w} × ${x.d} + ${x.n} = ${I.n}이 분자예요.`, after: [`${raw(x.w + x.n, x.d)} ÷ ${k} = ${raw(x.w + x.n, x.d)} × ⟪1/${k}⟫`, `= ${raw(x.w + x.n, x.d * k)}`] },
        { i: 1, line: `${raw(I.n, I.d)} ÷ ${k} = ${raw(I.n, I.d)} × ${k}`, msg: `÷ ${j(String(k), '은/는')} × ${j(String(k), '이/가')} 아니라 × ⟪1/${k}⟫이에요.`, after: [`= ${raw(I.n * k, I.d)}`] },
        { i: 2, line: `= ${raw(I.n, I.d + k)}`, msg: `분모끼리는 더하지 않고 곱해요: ${I.d} × ${k} = ${I.d * k}`, after: [] },
      ];
      const bad = r.pick(bads);
      return { problem: `${show(x)} ÷ ${j(String(k), '을/를')}`, lines, bad, after: bad.after, key: `${show(x)}|${k}`, data: { x, k } };
    },
  });

  M5.addTemplates([
    tNatCalc, tShare, tUnitCount, tNatBlank, tOX,
    tCalc('u1s2', false), tStory('u1s2'), tArea, tChoice('u1s2', false),
    tCalc('u1s3', true), tExpress, tMulBlank, tOX3, tChoice('u1s3', true),
    tCalc('u1s4', false), tStory('u1s4'), tPerim, tBack, tChoice('u1s4', false), tLine4,
  ]);
  M5.u1div = { prop, mix, imp, val, show, raw, divide, divMistakes, distinctWrong, toPatterns, okSize, FRAC, GEN };
})();
