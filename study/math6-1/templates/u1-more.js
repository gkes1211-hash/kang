// 6학년 1학기 1단원 분수의 나눗셈 — 단계별 문제 종류 (📘 기본 → 응용 → 심화)
//   tiers: [1] 기본 = 개념과 한 번 계산, [2] 응용 = 두 단계·비교·거꾸로, [3] 심화 = 조건·범위·잘못 계산·여러 단계
//   단계가 오르면 숫자만 커지는 게 아니라 문제 종류가 바뀐다. (engine.js pickTemplate)
//   verify는 Number 계산으로 따로 구한 want와 정답을 비교한다.
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const F = M5.frac, T = M5.text, W = M5.words;
  const j = T.j;
  const U = M5.u1div;
  const K = F.key, M = F.mk;
  const fr = (n, d = 1) => F.make(n, d);
  const close = (a, b) => Math.abs(a - b) < 1e-9;
  const okF = (f, maxD = 100) => { f = F.parse(f); return !!f && f.n > 0 && f.d <= maxD && f.n / f.d < 500; };
  const FA = (f, unit) => (unit ? { type: 'frac', value: K(f), unit } : { type: 'frac', value: K(f) });
  const NA = (n, unit) => (unit ? { type: 'num', value: String(n), unit } : { type: 'num', value: String(n) });
  const pats = (ans, list) => {
    const seen = new Set([K(ans)]);
    return list.filter((pt) => { if (!pt.value || !okF(pt.value, 400)) return false; const k = K(pt.value); if (seen.has(k)) return false; seen.add(k); pt.value = k; pt.soft = true; return true; });
  };
  const ansNum = (p) => (p.answer.type === 'frac' ? F.toNumber(p.answer.value) : Number(p.answer.value));
  const vWant = (p) => close(ansNum(p), p.data.want);
  const A = (o) => Object.assign({ unit: 1, style: 'A', levels: [1, 4], verify: vWant }, o);
  const B = (o) => Object.assign({ unit: 1, style: 'B', levels: [1, 4] }, o);
  const TOP = (o) => Object.assign({ unit: 1, style: 'A', levels: [4, 4], tier: 'top', verify: vWant }, o);
  const form = M5.topForm;
  const who = (r) => r.pick(W.names);
  const show = U.show, val = U.val, imp = U.imp;
  const fnum = (x) => (x.w * x.d + x.n) / x.d;
  // 기호 고르기 (>, =, <)
  const SYM = (c) => (c > 0 ? '>' : c < 0 ? '<' : '=');
  function symChoice(c, msg) {
    return {
      type: 'choice',
      options: ['>', '=', '<'].map((s) => ({ text: s, correct: s === SYM(c), ...(s === SYM(c) ? {} : { pattern: { cause: 'calc', msg } }) })),
    };
  }

  // ======================================================================
  // u1s1 (자연수)÷(자연수)
  // ======================================================================
  // 기본: 몫이 1보다 큰 / 작은 나눗셈 모두 고르기
  const s1gt = A({
    id: 'u1s1-gt1', sub: 'u1s1', tiers: [1], styleName: '몫의 크기 어림하기',
    build(r) {
      const big = r.chance(0.5);
      const items = [];
      while (items.length < 5) {
        const b = r.int(2, 12), a = r.int(1, 20);
        if (a === b || a % b === 0 || items.some((it) => it.a === a && it.b === b)) continue;
        items.push({ a, b });
      }
      const opts = items.map((it) => {
        const yes = big ? it.a > it.b : it.a < it.b;
        return { text: `${it.a} ÷ ${it.b}`, correct: yes, ...(yes ? {} : { pattern: { cause: 'concept', msg: `${it.a} ÷ ${it.b} = ⟪${it.a}/${it.b}⟫이에요. 나누어지는 수가 나누는 수보다 ${it.a > it.b ? '크면 몫은 1보다 커요' : '작으면 몫은 1보다 작아요'}.` } }) };
      });
      return {
        text: `몫이 1보다 ${big ? '큰' : '작은'} 나눗셈을 모두 고르세요.`,
        answer: { type: 'multi', options: opts },
        keepOrder: true,
        hints: ['계산하지 않고 나누어지는 수와 나누는 수의 크기만 비교해도 알 수 있어요.', `(나누어지는 수) ${big ? '>' : '<'} (나누는 수)이면 몫은 1보다 ${big ? '커요' : '작아요'}.`, `몫이 1보다 ${big ? '큰' : '작은'} 것: ${items.filter((it) => (big ? it.a > it.b : it.a < it.b)).map((it) => `${it.a} ÷ ${it.b}`).join(', ')}`],
        solution: items.map((it) => `${it.a} ÷ ${it.b} = ⟪${it.a}/${it.b}⟫ → 1보다 ${it.a > it.b ? '커요' : '작아요'}`),
        key: `u1s1-gt1|${big}|${items.map((it) => it.a + '/' + it.b).join(',')}`,
        data: { items, big },
      };
    },
    verify(p) { const { items, big } = p.data; return p.answer.options.every((o) => { const [a, b] = o.text.split(' ÷ ').map(Number); return o.correct === (big ? a > b : a < b) && items.some((it) => it.a === a && it.b === b); }); },
  });

  // 기본: 분수를 나눗셈식으로
  const s1expr = A({
    id: 'u1s1-expr', sub: 'u1s1', tiers: [1], styleName: '분수를 나눗셈식으로',
    build(r) {
      const b = r.int(3, 12), a = r.int(1, 2 * b);
      if (a % b === 0 || F.gcd(a, b) !== 1 || a === 1) return null;
      const opts = [
        { text: `${a} ÷ ${b}`, correct: true },
        { text: `${b} ÷ ${a}`, correct: false, pattern: { cause: 'concept', msg: '분자가 나누어지는 수, 분모가 나누는 수예요. 순서가 바뀌었어요.' } },
        { text: `1 ÷ ${a * b}`, correct: false, pattern: { cause: 'concept', msg: `1 ÷ ${a * b} = ⟪1/${a * b}⟫이에요.` } },
        { text: `${a} × ${b}`, correct: false, pattern: { cause: 'concept', msg: '분수는 곱셈이 아니라 나눗셈의 몫이에요.' } },
      ];
      const f = fr(a, b);
      return {
        text: `${M(f)}과 크기가 같은 나눗셈식을 고르세요.`.replace(`${M(f)}과`, j(M(f), '와/과')),
        answer: { type: 'choice', options: opts },
        hints: ['(자연수) ÷ (자연수)의 몫은 분수로 나타낼 수 있어요.', '나누어지는 수 → 분자, 나누는 수 → 분모', `${M(f)} = ⟪${a}/${b}⟫ = ${a} ÷ ${b}`],
        solution: [`${M(f)} = ⟪${a}/${b}⟫ = ${a} ÷ ${b}`],
        key: `u1s1-expr|${a}|${b}`,
        data: { a, b },
      };
    },
    verify(p) { return p.answer.options[p.answer.value].text === `${p.data.a} ÷ ${p.data.b}`; },
  });

  // 응용: 몇 배인가요?
  const s1times = A({
    id: 'u1s1-times', sub: 'u1s1', tiers: [2], styleName: '몇 배인지 구하기',
    build(r, lv) {
      const b = r.int(2, lv <= 2 ? 9 : 15), a = r.int(1, 3 * b);
      if (a % b === 0) return null;
      const ans = fr(a, b);
      const S = r.pick([
        [`빨간 끈은 ${a} m, 파란 끈은 ${b} m예요. 빨간 끈의 길이는 파란 끈의 길이의 몇 배인가요?`, '배'],
        [`강아지의 무게는 ${a} kg이고 고양이의 무게는 ${b} kg이에요. 강아지의 무게는 고양이의 무게의 몇 배인가요?`, '배'],
        [`우리 반에서 안경을 쓴 학생은 ${a}명, 모자를 쓴 학생은 ${b}명이에요. 안경을 쓴 학생 수는 모자를 쓴 학생 수의 몇 배인가요?`, '배'],
      ]);
      return {
        text: S[0],
        answer: FA(ans, '배'),
        patterns: pats(ans, [{ value: fr(b, a), cause: 'concept', msg: '■는 ●의 몇 배 → ■ ÷ ●예요. 기준이 되는 수로 나눠요.' }]),
        hints: ['"■는 ●의 몇 배인가요?"는 ■ ÷ ●로 구해요.', `기준(●)은 ${b}이에요. ${a} ÷ ${b}`, `${a} ÷ ${b} = ${M(ans)}(배)`],
        solution: [`${a} ÷ ${b} = ${M(ans)}(배)`],
        key: `u1s1-times|${S[0].slice(0, 6)}|${a}|${b}`,
        data: { want: a / b },
      };
    },
  });

  // 응용: 몫의 크기 비교
  const s1cmp = A({
    id: 'u1s1-cmp', sub: 'u1s1', tiers: [2], styleName: '몫의 크기 비교',
    build(r) {
      const b = r.int(2, 9), d = r.int(2, 9), a = r.int(1, 15), c = r.int(1, 15);
      if (a % b === 0 || c % d === 0 || b === d) return null;
      const cmp = Math.sign(a * d - c * b);
      return {
        text: `두 나눗셈의 몫의 크기를 비교하여 ○ 안에 >, =, < 중 알맞은 것을 고르세요.\n${a} ÷ ${b} ○ ${c} ÷ ${d}`,
        answer: symChoice(cmp, '두 몫을 분수로 나타낸 다음 통분해서 비교해 봐요.'),
        keepOrder: true,
        hints: ['두 몫을 분수로 나타내요.', `${a} ÷ ${b} = ⟪${a}/${b}⟫, ${c} ÷ ${d} = ⟪${c}/${d}⟫`, `통분하면 ⟪${a * d}/${b * d}⟫ ${SYM(cmp)} ⟪${c * b}/${b * d}⟫`],
        solution: [`${a} ÷ ${b} = ⟪${a}/${b}⟫ = ⟪${a * d}/${b * d}⟫`, `${c} ÷ ${d} = ⟪${c}/${d}⟫ = ⟪${c * b}/${b * d}⟫`, `${a} ÷ ${b} ${SYM(cmp)} ${c} ÷ ${d}`],
        key: `u1s1-cmp|${a}|${b}|${c}|${d}`,
        data: { a, b, c, d },
      };
    },
    verify(p) { const { a, b, c, d } = p.data; return p.answer.options[p.answer.value].text === SYM(Math.sign(a / b - c / d)); },
  });

  // 응용: 두 단계 (병 여러 개를 나누기 / 1분 동안)
  const s1two = A({
    id: 'u1s1-two', sub: 'u1s1', tiers: [2], styleName: '두 단계 문장제',
    build(r) {
      const f = r.int(0, 1);
      if (f === 0) {
        const per = r.int(2, 5), m = r.int(2, 4), n = r.int(3, 9);
        const tot = per * m;
        if (tot % n === 0) return null;
        const ans = fr(tot, n);
        return {
          text: `${per} L씩 들어 있는 물통 ${m}개의 물을 모두 모아 ${n}명이 똑같이 나누어 마셨어요. 한 명이 마신 물은 몇 L인가요?`,
          answer: FA(ans, 'L'),
          patterns: pats(ans, [{ value: fr(per, n), cause: 'condition', msg: `물통 ${m}개의 물을 모두 모았어요. 전체 물의 양부터 구해요.` }, { value: fr(n, tot), cause: 'concept', msg: '(전체 양) ÷ (사람 수)예요.' }]),
          hints: ['먼저 전체 물의 양을 구해요.', `전체: ${per} × ${m} = ${tot}(L)`, `한 명: ${tot} ÷ ${n} = ${M(ans)}(L)`],
          solution: [`전체 물: ${per} × ${m} = ${tot}(L)`, `한 명: ${tot} ÷ ${n} = ${M(ans)}(L)`],
          key: `u1s1-two|0|${per}|${m}|${n}`,
          data: { want: tot / n },
        };
      }
      const t = r.int(3, 9), km = r.int(1, 3 * t), h = r.int(2, 5);
      if (km % t === 0) return null;
      const per = fr(km, t), ans = F.mul(per, h);
      if (F.isInt(ans)) return null;
      return {
        text: `자전거를 타고 일정한 빠르기로 ${t}분 동안 ${km} km를 갔어요. 같은 빠르기로 ${h}분 동안 가면 몇 km를 갈 수 있나요?`,
        answer: FA(ans, 'km'),
        patterns: pats(ans, [{ value: per, cause: 'condition', msg: `1분 동안 간 거리예요. ${h}분 동안 간 거리를 구해요.` }, { value: fr(km * h, 1), cause: 'concept', msg: `${km} km는 ${t}분 동안 간 거리예요.` }]),
        hints: ['먼저 1분 동안 간 거리를 구해요.', `1분: ${km} ÷ ${t} = ${M(per)}(km)`, `${h}분: ${M(per)} × ${h} = ${M(ans)}(km)`],
        solution: [`1분 동안: ${km} ÷ ${t} = ${M(per)}(km)`, `${h}분 동안: ${M(per)} × ${h} = ${M(ans)}(km)`],
        key: `u1s1-two|1|${t}|${km}|${h}`,
        data: { want: km / t * h },
      };
    },
  });

  // 심화: 누가 더 많이 먹을까 (차 구하기)
  const s1diff = A({
    id: 'u1s1-diff', sub: 'u1s1', tiers: [3], styleName: '한 명의 몫 비교',
    build(r) {
      const a = r.int(2, 7), b = r.int(3, 9), c = r.int(2, 7), d = r.int(3, 9);
      if (a * d === b * c || a % b === 0 || c % d === 0) return null;
      const x = fr(a, b), y = fr(c, d);
      const big = F.cmp(x, y) > 0;
      const diff = big ? F.sub(x, y) : F.sub(y, x);
      const [n1, n2] = r.shuffle(W.names).slice(0, 2);
      return {
        text: `${n1}네 모둠은 피자 ${a}판을 ${b}명이, ${n2}네 모둠은 피자 ${c}판을 ${d}명이 똑같이 나누어 먹었어요. 두 모둠에서 한 명이 먹은 피자의 양의 차는 몇 판인가요?`,
        answer: FA(diff, '판'),
        patterns: pats(diff, [{ value: fr(Math.abs(a - c) || 1, Math.abs(b - d) || 1), cause: 'concept', msg: '피자 수의 차와 사람 수의 차로 나누면 안 돼요. 모둠마다 한 명이 먹은 양을 먼저 구해요.' }, { value: big ? x : y, cause: 'condition', msg: '한 모둠의 한 명 몫이에요. 두 몫의 차를 구해요.' }]),
        hints: ['모둠마다 한 명이 먹은 양을 먼저 구해요.', `${n1}네: ${a} ÷ ${b} = ${M(x)}, ${n2}네: ${c} ÷ ${d} = ${M(y)}`, `${big ? n1 : n2}네 모둠이 ${big ? `${M(x)} - ${M(y)}` : `${M(y)} - ${M(x)}`} = ${M(diff)}(판) 더 많아요.`],
        solution: [`${n1}네 한 명: ${a} ÷ ${b} = ${M(x)}(판)`, `${n2}네 한 명: ${c} ÷ ${d} = ${M(y)}(판)`, `차: ${big ? `${M(x)} - ${M(y)}` : `${M(y)} - ${M(x)}`} = ${M(diff)}(판)`],
        key: `u1s1-diff|${a}|${b}|${c}|${d}`,
        data: { want: Math.abs(a / b - c / d) },
      };
    },
  });

  // 심화: 쓰고 남은 것을 나누기 / 어떤 수
  const s1left = A({
    id: 'u1s1-left', sub: 'u1s1', tiers: [3], styleName: '남은 양 나누기',
    build(r) {
      const f = r.int(0, 1);
      if (f === 0) {
        const tot = r.int(8, 30), used = r.int(2, tot - 3), n = r.int(3, 9);
        const left = tot - used;
        if (left % n === 0) return null;
        const ans = fr(left, n);
        return {
          text: `끈 ${tot} m 중에서 ${used} m로 상자를 묶고, 남은 끈을 ${n}명이 똑같이 나누어 가졌어요. 한 명이 가진 끈은 몇 m인가요?`,
          answer: FA(ans, 'm'),
          patterns: pats(ans, [{ value: fr(tot, n), cause: 'condition', msg: `${used} m는 이미 썼어요. 남은 끈만 나눠요.` }, { value: fr(used, n), cause: 'condition', msg: '쓴 끈이 아니라 남은 끈을 나눠요.' }]),
          hints: ['먼저 남은 끈의 길이를 구해요.', `남은 끈: ${tot} - ${used} = ${left}(m)`, `한 명: ${left} ÷ ${n} = ${M(ans)}(m)`],
          solution: [`남은 끈: ${tot} - ${used} = ${left}(m)`, `한 명: ${left} ÷ ${n} = ${M(ans)}(m)`],
          key: `u1s1-left|0|${tot}|${used}|${n}`,
          data: { want: left / n },
        };
      }
      // 어떤 자연수를 b로 나눈 몫이 ⟪a/b⟫ → 그 수를 c로 나눈 몫
      const b = r.int(2, 9), a = r.int(2, 20), c = r.int(2, 9);
      if (a % b === 0 || a % c === 0 || b === c) return null;
      const q = fr(a, b), ans = fr(a, c);
      return {
        text: `어떤 자연수를 ${j(String(b), '으로/로')} 나눈 몫은 ${M(q)}이에요. 이 자연수를 ${j(String(c), '으로/로')} 나눈 몫을 분수로 나타내세요.`,
        answer: FA(ans),
        patterns: pats(ans, [{ value: F.mul(q, fr(1, c)), cause: 'concept', msg: '몫을 다시 나눈 거예요. 먼저 어떤 자연수를 구해요.' }, { value: fr(c, a), cause: 'concept', msg: '나누어지는 수가 분자예요.' }]),
        hints: ['나눗셈을 거꾸로 생각해서 어떤 자연수를 먼저 구해요.', `어떤 수 = ${M(q)} × ${b} = ${a}`, `${a} ÷ ${c} = ${M(ans)}`],
        solution: [`어떤 수: ${M(q)} × ${b} = ${a}`, `바른 몫: ${a} ÷ ${c} = ${M(ans)}`],
        key: `u1s1-left|1|${a}|${b}|${c}`,
        data: { want: a / c },
      };
    },
  });

  // 심화: 몫의 합 (규칙)
  const s1sum = A({
    id: 'u1s1-sum', sub: 'u1s1', tiers: [3], styleName: '몫을 모두 더하기',
    build(r) {
      const n = r.int(5, 12), k = r.int(3, n - 1);
      const tot = (k * (k + 1)) / 2;
      const ans = fr(tot, n);
      if (F.isInt(ans)) return null;
      const terms = Array.from({ length: k }, (_, i) => `${i + 1} ÷ ${n}`);
      return {
        text: `계산해 보세요.\n${terms.join(' + ')}`,
        answer: FA(ans),
        patterns: pats(ans, [{ value: fr(tot, n * k), cause: 'concept', msg: '분모가 같은 분수의 덧셈은 분모는 그대로, 분자끼리 더해요.' }, { value: fr(k, n), cause: 'calc', msg: '분자를 모두 더해요.' }]),
        hints: ['몫을 각각 분수로 나타내 봐요. 분모가 모두 같아요.', `⟪1/${n}⟫ + ⟪2/${n}⟫ + … + ⟪${k}/${n}⟫ → 분자만 더해요.`, `분자의 합: 1 + 2 + … + ${k} = ${tot} → ⟪${tot}/${n}⟫ = ${M(ans)}`],
        solution: [`분자의 합: 1 + 2 + … + ${k} = ${tot}`, `⟪${tot}/${n}⟫ = ${M(ans)}`],
        key: `u1s1-sum|${n}|${k}`,
        data: { want: tot / n },
      };
    },
  });

  // ======================================================================
  // u1s2 (분수)÷(자연수)
  // ======================================================================
  // 기본: 단위분수가 몇 개
  const s2unit = A({
    id: 'u1s2-unit', sub: 'u1s2', tiers: [1], styleName: '단위분수의 개수로 생각하기',
    build(r) {
      const k = r.int(2, 5), q = r.int(1, 4), n = q * k;
      if (n > 14) return null;
      const d = r.int(n + 1, 16);
      if (F.gcd(n, d) !== 1) return null;
      return {
        text: `□ 안에 알맞은 수를 쓰세요.\n⟪${n}/${d}⟫ ÷ ${k}는 ⟪1/${d}⟫이 ${n}개인 것을 ${k}묶음으로 나눈 것 중 하나예요.\n그러므로 ⟪${n}/${d}⟫ ÷ ${k}는 ⟪1/${d}⟫이 □개예요.`.replace(`÷ ${k}는`, `÷ ${j(String(k), '은/는')}`).replace(`÷ ${k}는`, `÷ ${j(String(k), '은/는')}`),
        answer: NA(q, '개'),
        patterns: [{ value: String(n * k), cause: 'concept', msg: '나눗셈이에요. 개수를 나눠요.' }, { value: String(n), cause: 'condition', msg: '나누기 전의 개수예요.' }],
        hints: [`⟪${n}/${d}⟫은 ⟪1/${d}⟫이 ${n}개예요.`, `${n}개를 ${k}묶음으로 똑같이 나누면 한 묶음에 ${n} ÷ ${k}개`, `${n} ÷ ${k} = ${q}`],
        solution: [`⟪1/${d}⟫의 개수: ${n} ÷ ${k} = ${q}`, `⟪${n}/${d}⟫ ÷ ${k} = ⟪${q}/${d}⟫`],
        key: `u1s2-unit|${n}|${d}|${k}`,
        data: { want: q },
      };
    },
  });

  // 기본: 크기가 같은 분수로 바꾸기
  const s2equiv = A({
    id: 'u1s2-equiv', sub: 'u1s2', tiers: [1], styleName: '크기가 같은 분수로 바꾸어 나누기',
    build(r) {
      const k = r.int(2, 5), x = U.prop(r, 3, 9);
      if (x.n % k === 0) return null;
      const ask = r.pick(['n', 'res']);
      const ans = fr(x.n, x.d * k);
      if (ask === 'n') {
        return {
          text: `□ 안에 알맞은 수를 쓰세요.\n⟪${x.n}/${x.d}⟫ ÷ ${k} = ⟪□/${x.d * k}⟫ ÷ ${k}`,
          answer: NA(x.n * k),
          patterns: [{ value: String(x.n), cause: 'concept', msg: `분모에 ${j(String(k), '을/를')} 곱했으면 분자에도 똑같이 곱해야 크기가 같아요.` }],
          hints: ['분자가 나누는 수로 나누어떨어지지 않으면 크기가 같은 분수로 바꿔요.', `분모를 ${x.d} × ${k} = ${x.d * k}로 만들었으니 분자도 × ${k}`, `${x.n} × ${k} = ${x.n * k}`],
          solution: [`분자: ${x.n} × ${k} = ${x.n * k}`, `⟪${x.n}/${x.d}⟫ = ⟪${x.n * k}/${x.d * k}⟫`],
          key: `u1s2-equiv|n|${x.n}|${x.d}|${k}`,
          data: { want: x.n * k },
        };
      }
      return {
        text: `□ 안에 알맞은 분수를 쓰세요.\n⟪${x.n}/${x.d}⟫ ÷ ${k} = ⟪${x.n * k}/${x.d * k}⟫ ÷ ${k} = □`,
        answer: FA(ans),
        patterns: pats(ans, [{ value: fr(x.n * k, x.d * k * k), cause: 'concept', msg: '분자가 나누어떨어지니 분자만 나눠요. 분모는 그대로예요.' }]),
        hints: ['크기가 같은 분수로 바꾸었으니 이제 분자를 나눠요.', `분자: ${x.n * k} ÷ ${k} = ${x.n}`, `⟪${x.n}/${x.d * k}⟫ = ${M(ans)}`],
        solution: [`분자: ${x.n * k} ÷ ${k} = ${x.n}`, `⟪${x.n * k}/${x.d * k}⟫ ÷ ${k} = ${M(ans)}`],
        key: `u1s2-equiv|res|${x.n}|${x.d}|${k}`,
        data: { want: x.n / x.d / k },
      };
    },
  });

  // 기본: 정다각형의 한 변
  const POLY = [[3, '정삼각형'], [4, '정사각형'], [5, '정오각형'], [6, '정육각형']];
  const s2poly = A({
    id: 'u1s2-poly', sub: 'u1s2', tiers: [1], styleName: '정다각형의 한 변',
    build(r) {
      const [k, name] = r.pick(POLY);
      const x = U.prop(r, 3, 12);
      const ans = fr(x.n, x.d * k);
      if (!okF(ans)) return null;
      return {
        text: `둘레가 ${show(x)} m인 ${name}의 한 변의 길이는 몇 m인가요?`,
        answer: FA(ans, 'm'),
        patterns: pats(ans, [{ value: fr(x.n * k, x.d), cause: 'concept', msg: '한 변은 둘레를 변의 수로 나눠요.' }, { value: fr(x.n, x.d * 4), cause: 'condition', msg: `${name}의 변은 ${k}개예요.` }]),
        hints: [`${name}은 변의 길이가 모두 같고, 변이 ${k}개예요.`, `한 변 = (둘레) ÷ ${k}`, `${show(x)} ÷ ${k} = ${M(ans)}(m)`],
        solution: [`한 변: ${show(x)} ÷ ${k} = ${M(ans)}(m)`],
        key: `u1s2-poly|${k}|${show(x)}`,
        data: { want: fnum(x) / k },
      };
    },
  });

  // 응용: 몫의 크기 비교
  const s2cmp = A({
    id: 'u1s2-cmp', sub: 'u1s2', tiers: [2], styleName: '몫의 크기 비교',
    build(r) {
      const x = U.prop(r, 3, 9), y = U.prop(r, 3, 9), k = r.int(2, 6), m = r.int(2, 6);
      const a = fr(x.n, x.d * k), b = fr(y.n, y.d * m);
      const c = F.cmp(a, b);
      if (x.d === y.d && x.n === y.n) return null;
      return {
        text: `몫의 크기를 비교하여 ○ 안에 >, =, < 중 알맞은 것을 고르세요.\n${show(x)} ÷ ${k} ○ ${show(y)} ÷ ${m}`,
        answer: symChoice(c, '두 몫을 각각 구해서 통분한 다음 비교해요.'),
        keepOrder: true,
        hints: ['먼저 두 나눗셈의 몫을 각각 구해요.', `${show(x)} ÷ ${k} = ${M(a)}, ${show(y)} ÷ ${m} = ${M(b)}`, `${M(a)} ${SYM(c)} ${M(b)}`],
        solution: [`${show(x)} ÷ ${k} = ${M(a)}`, `${show(y)} ÷ ${m} = ${M(b)}`, `${M(a)} ${SYM(c)} ${M(b)}`],
        key: `u1s2-cmp|${show(x)}|${k}|${show(y)}|${m}`,
        data: { x, k, y, m },
      };
    },
    verify(p) { const { x, k, y, m } = p.data; return p.answer.options[p.answer.value].text === SYM(Math.sign(Math.round((fnum(x) / k - fnum(y) / m) * 1e9))); },
  });

  // 응용: 나누어 담은 것 중 몇 개 / 어떤 수의 몇 배
  const s2part = A({
    id: 'u1s2-part', sub: 'u1s2', tiers: [2], styleName: '나눈 것 중 몇 개',
    build(r) {
      const x = U.prop(r, 4, 12), k = r.int(3, 8), m = r.int(2, k - 1);
      const one = fr(x.n, x.d * k), ans = F.mul(one, m);
      if (!okF(ans)) return null;
      const S = r.pick([
        [`주스 ${show(x)} L를 컵 ${k}개에 똑같이 나누어 따랐어요. 컵 ${m}개에 담긴 주스는 모두 몇 L인가요?`, 'L'],
        [`색 테이프 ${show(x)} m를 ${k}도막으로 똑같이 잘랐어요. 그중 ${m}도막의 길이는 몇 m인가요?`, 'm'],
        [`밭 ${show(x)} km²를 ${k}칸으로 똑같이 나누어 ${m}칸에 감자를 심었어요. 감자를 심은 밭은 몇 km²인가요?`, 'km²'],
      ]);
      return {
        text: S[0],
        answer: FA(ans, S[1]),
        patterns: pats(ans, [{ value: one, cause: 'condition', msg: `한 개의 양이에요. ${m}개의 양을 구해요.` }, { value: fr(x.n * m, x.d), cause: 'concept', msg: `먼저 ${k}개로 나눈 것 하나의 양을 구해요.` }]),
        hints: ['먼저 하나의 양을 구해요.', `하나: ${show(x)} ÷ ${k} = ${M(one)}`, `${m}개: ${M(one)} × ${m} = ${M(ans)}`],
        solution: [`하나: ${show(x)} ÷ ${k} = ${M(one)}(${S[1]})`, `${m}개: ${M(one)} × ${m} = ${M(ans)}(${S[1]})`],
        key: `u1s2-part|${S[1]}|${show(x)}|${k}|${m}`,
        data: { want: fnum(x) / k * m },
      };
    },
  });

  // 응용: 어떤 수 구하기 (곱셈과 나눗셈의 관계)
  const s2back = A({
    id: 'u1s2-back', sub: 'u1s2', tiers: [2], styleName: '어떤 수 구하기',
    build(r) {
      const x = U.prop(r, 3, 12), k = r.int(2, 7);
      const ans = fr(x.n, x.d * k);
      const f = r.int(0, 1);
      return {
        text: f === 0 ? `어떤 수에 ${j(String(k), '을/를')} 곱했더니 ${show(x)}이 되었어요. 어떤 수를 구하세요.`.replace(`${show(x)}이`, j(show(x), '이/가')) : `${k}명이 똑같이 나누어 가진 리본을 모두 이었더니 ${show(x)} m가 되었어요. 한 명이 가진 리본은 몇 m인가요?`,
        answer: FA(ans, f === 0 ? undefined : 'm'),
        patterns: pats(ans, [{ value: fr(x.n * k, x.d), cause: 'concept', msg: '어떤 수 × (자연수) = (결과) → 어떤 수 = (결과) ÷ (자연수)' }]),
        hints: ['곱셈과 나눗셈의 관계를 이용해요.', `□ × ${k} = ${show(x)} → □ = ${show(x)} ÷ ${k}`, `${show(x)} ÷ ${k} = ${M(ans)}`],
        solution: [`□ = ${show(x)} ÷ ${k} = ${M(ans)}`],
        key: `u1s2-back|${f}|${show(x)}|${k}`,
        data: { want: fnum(x) / k },
      };
    },
  });

  // 심화: 잘못 계산한 어떤 수
  const s2wrong = A({
    id: 'u1s2-wrong', sub: 'u1s2', tiers: [3], styleName: '잘못 계산한 것 바르게 하기',
    build(r) {
      const x = U.prop(r, 3, 9), k = r.int(2, 5);
      const wrongV = fr(x.n * k, x.d);
      const ans = fr(x.n, x.d * k);
      if (!okF(ans)) return null;
      return {
        text: `어떤 분수를 ${j(String(k), '으로/로')} 나누어야 할 것을 잘못하여 ${j(String(k), '을/를')} 곱했더니 ${M(wrongV)}이 되었어요. 바르게 계산하면 얼마인가요?`.replace(`${M(wrongV)}이`, j(M(wrongV), '이/가')),
        answer: FA(ans),
        patterns: pats(ans, [{ value: val(x), cause: 'condition', msg: '어떤 분수까지만 구했어요. 바르게 계산한 값까지 구해요.' }, { value: fr(x.n * k, x.d * k), cause: 'concept', msg: '잘못 계산한 결과를 나누면 안 돼요. 먼저 어떤 분수를 구해요.' }]),
        hints: ['잘못 계산한 식을 세워서 어떤 분수를 먼저 구해요.', `어떤 분수 × ${k} = ${M(wrongV)} → 어떤 분수 = ${M(wrongV)} ÷ ${k} = ${M(val(x))}`, `바른 계산: ${M(val(x))} ÷ ${k} = ${M(ans)}`],
        solution: [`어떤 분수: ${M(wrongV)} ÷ ${k} = ${M(val(x))}`, `바른 계산: ${M(val(x))} ÷ ${k} = ${M(ans)}`],
        key: `u1s2-wrong|${show(x)}|${k}`,
        data: { want: fnum(x) / k },
      };
    },
  });

  // 심화: □ 안에 들어갈 수 있는 자연수
  const s2range = A({
    id: 'u1s2-range', sub: 'u1s2', tiers: [3], styleName: '□ 안에 들어갈 수 있는 수',
    build(r) {
      const d = r.int(5, 12), k = r.int(2, 5), m = r.int(2, 6);
      // ⟪□/d⟫ ÷ k < ⟪1/m⟫ → □ < d·k/m, □ < d (진분수)
      let c = 0;
      for (let s = 1; s < d; s++) if (s * m < d * k) c++;
      if (c === d - 1 || c < 2) return null;
      return {
        text: `⟪□/${d}⟫ ÷ ${j(String(k), '이/가')} ⟪1/${m}⟫보다 작을 때, □ 안에 들어갈 수 있는 자연수는 모두 몇 개인가요? (⟪□/${d}⟫은 진분수예요.)`,
        answer: NA(c, '개'),
        patterns: [{ value: String(c + 1), cause: 'condition', msg: '같은 경우는 작지 않아요. 경계를 꼭 확인해요.' }, { value: String(d - 1), cause: 'condition', msg: '진분수 조건만 봤어요. 몫이 ⟪1/' + m + '⟫보다 작은 것만 세요.' }].filter((pt) => pt.value !== String(c)),
        hints: [`⟪□/${d}⟫ ÷ ${k} = ⟪□/${d * k}⟫이에요.`, `⟪□/${d * k}⟫ < ⟪1/${m}⟫ → 통분하면 □ × ${m} < ${d * k}`, `□ × ${m} < ${d * k}이고 □ < ${d}인 자연수: ${c}개`],
        solution: [`⟪□/${d}⟫ ÷ ${k} = ⟪□/${d * k}⟫`, `□ × ${m} < ${d * k}, □ < ${d}`, `자연수의 개수 = ${c}`],
        key: `u1s2-range|${d}|${k}|${m}`,
        data: { want: c, d, k, m },
      };
    },
    verify(p) { const { d, k, m } = p.data; let c = 0; for (let s = 1; s < d; s++) if (s / d / k < 1 / m - 1e-12) c++; return Number(p.answer.value) === c; },
  });

  // 심화: 쓰고 남은 것을 나누기
  const s2left = A({
    id: 'u1s2-left', sub: 'u1s2', tiers: [3], styleName: '남은 양 나누기',
    build(r) {
      const d = r.int(4, 12), n = r.int(3, d - 1), u = r.int(1, n - 1), k = r.int(2, 6);
      if (F.gcd(n, d) !== 1) return null;
      const tot = fr(n, d), used = fr(u, d), left = fr(n - u, d);
      const ans = F.mul(left, fr(1, k));
      if (!okF(ans)) return null;
      return {
        text: `페인트 ${M(tot)} L 중에서 ${M(used)} L를 쓰고, 남은 페인트를 ${k}개의 통에 똑같이 나누어 담았어요. 한 통에 담은 페인트는 몇 L인가요?`,
        answer: FA(ans, 'L'),
        patterns: pats(ans, [{ value: F.mul(tot, fr(1, k)), cause: 'condition', msg: '쓴 페인트를 빼고 남은 양을 나눠요.' }, { value: left, cause: 'condition', msg: '남은 페인트 전체예요. 통 하나의 양을 구해요.' }]),
        hints: ['먼저 남은 페인트의 양을 구해요.', `남은 양: ${M(tot)} - ${M(used)} = ${M(left)}(L)`, `한 통: ${M(left)} ÷ ${k} = ${M(ans)}(L)`],
        solution: [`남은 양: ${M(tot)} - ${M(used)} = ${M(left)}(L)`, `한 통: ${M(left)} ÷ ${k} = ${M(ans)}(L)`],
        key: `u1s2-left|${n}|${d}|${u}|${k}`,
        data: { want: (n - u) / d / k },
      };
    },
  });

  // ======================================================================
  // u1s3 (분수)÷(자연수)를 분수의 곱셈으로
  // ======================================================================
  // 기본: 약분하고 계산하기
  const s3cancel = A({
    id: 'u1s3-cancel', sub: 'u1s3', tiers: [1], styleName: '약분하여 계산하기',
    build(r) {
      const g = r.int(2, 4), a = r.int(1, 4) * g, k = r.int(2, 4) * g, d = r.int(a + 1, 13);
      if (F.gcd(a, d) !== 1 || a % k === 0) return null;
      const ans = fr(a, d * k);
      return {
        text: `계산 과정에서 약분할 수 있는 수끼리 약분하여 계산해 보세요.\n⟪${a}/${d}⟫ ÷ ${k} = ⟪${a}/${d}⟫ × ⟪1/${k}⟫`,
        answer: FA(ans),
        patterns: pats(ans, [{ value: fr(a * k, d), cause: 'concept', msg: '÷ ' + k + '는 × ⟪1/' + k + '⟫이에요.' }]),
        hints: [`분자 ${j(String(a), '와/과')} 분모 ${k}에 공약수가 있는지 봐요.`, `${a}와 ${k}의 최대공약수로 약분해요.`.replace(`${a}와`, j(String(a), '와/과')), `⟪${a}/${d}⟫ × ⟪1/${k}⟫ = ${M(ans)}`],
        solution: [`⟪${a}/${d}⟫ × ⟪1/${k}⟫ = ⟪${a}/${d * k}⟫ = ${M(ans)}`],
        key: `u1s3-cancel|${a}|${d}|${k}`,
        data: { want: a / d / k },
      };
    },
  });

  // 응용: 가분수 ÷ 자연수, 곱셈과 나눗셈이 섞인 식
  const s3mix = A({
    id: 'u1s3-mix', sub: 'u1s3', tiers: [2], styleName: '곱셈과 나눗셈이 섞인 계산',
    build(r) {
      const f = r.int(0, 2);
      const d = r.int(2, 9), n = r.int(d + 1, 4 * d);
      if (F.gcd(n, d) !== 1) return null;
      const x = fr(n, d);
      if (f === 0) {
        const k = r.int(2, 9), ans = fr(n, d * k);
        if (!okF(ans) || n % k === 0) return null;
        return {
          text: `계산 결과를 기약분수로 나타내세요. (가분수는 대분수로)\n⟪${n}/${d}⟫ ÷ ${k}`,
          answer: FA(ans),
          patterns: pats(ans, [{ value: fr(n * k, d), cause: 'concept', msg: '나눗셈인데 곱했어요.' }]),
          hints: ['가분수도 진분수와 똑같이 × (1/자연수)로 바꿔 계산해요.', `⟪${n}/${d}⟫ × ⟪1/${k}⟫`, `= ⟪${n}/${d * k}⟫ = ${M(ans)}`],
          solution: [`⟪${n}/${d}⟫ × ⟪1/${k}⟫ = ⟪${n}/${d * k}⟫ = ${M(ans)}`],
          key: `u1s3-mix|0|${n}|${d}|${k}`,
          data: { want: n / d / k },
        };
      }
      const a = r.int(2, 6), b = r.int(2, 9);
      if (a === b) return null;
      const ans = f === 1 ? fr(n * a, d * b) : fr(n, d * a * b);
      if (!okF(ans)) return null;
      const expr = f === 1 ? `⟪${n}/${d}⟫ × ${a} ÷ ${b}` : `⟪${n}/${d}⟫ ÷ ${a} ÷ ${b}`;
      return {
        text: `계산해 보세요.\n${expr}`,
        answer: FA(ans),
        patterns: pats(ans, f === 1 ? [{ value: fr(n * b, d * a), cause: 'concept', msg: '× ' + a + '와 ÷ ' + b + '가 바뀌었어요.' }, { value: fr(n, d * a * b), cause: 'concept', msg: '앞에서부터 차례로 계산해요. × ' + a + '는 곱해요.' }] : [{ value: fr(n * a * b, d), cause: 'concept', msg: '나눗셈은 × (1/자연수)예요.' }, { value: fr(n, d * (a + b)), cause: 'concept', msg: '두 번 나누면 분모에 두 수를 모두 곱해요.' }]),
        hints: ['나눗셈을 분수의 곱셈으로 바꾸면 한 번에 계산할 수 있어요.', f === 1 ? `${expr} = ⟪${n}/${d}⟫ × ${a} × ⟪1/${b}⟫` : `${expr} = ⟪${n}/${d}⟫ × ⟪1/${a}⟫ × ⟪1/${b}⟫`, `${expr} = ${M(ans)}`],
        solution: [f === 1 ? `⟪${n}/${d}⟫ × ${a} × ⟪1/${b}⟫ = ⟪${n * a}/${d * b}⟫ = ${M(ans)}` : `⟪${n}/${d}⟫ × ⟪1/${a}⟫ × ⟪1/${b}⟫ = ⟪${n}/${d * a * b}⟫ = ${M(ans)}`],
        key: `u1s3-mix|${f}|${n}|${d}|${a}|${b}`,
        data: { want: f === 1 ? n / d * a / b : n / d / a / b },
      };
    },
  });

  // 응용: 나누고 또 나누기 문장제
  const s3story = A({
    id: 'u1s3-story', sub: 'u1s3', tiers: [2], styleName: '두 번 나누는 문장제',
    build(r) {
      const x = U.prop(r, 3, 9), k = r.int(2, 5), m = r.int(2, 4);
      const ans = fr(x.n, x.d * k * m);
      if (!okF(ans)) return null;
      const S = r.pick([
        [`우유 ${show(x)} L를 ${k}명이 똑같이 나누었어요. ${j(who(r), "은/는")} 자기 몫을 다시 컵 ${m}개에 똑같이 나누어 담았어요. 컵 한 개에 담긴 우유는 몇 L인가요?`, 'L'],
        [`밭 ${show(x)} m²를 ${k}명이 똑같이 나누어 가꾸기로 했어요. ${j(who(r), "은/는")} 자기 밭을 ${m}칸으로 똑같이 나누었어요. 한 칸의 넓이는 몇 m²인가요?`, 'm²'],
      ]);
      return {
        text: S[0],
        answer: FA(ans, S[1]),
        patterns: pats(ans, [{ value: fr(x.n, x.d * k), cause: 'condition', msg: '한 명의 몫이에요. 한 번 더 나눠요.' }, { value: fr(x.n, x.d * (k + m)), cause: 'concept', msg: '두 번 나누면 분모에 두 수를 곱해요.' }]),
        hints: ['두 번 나누었어요. 차례로 계산하거나 한 식으로 써요.', `${show(x)} ÷ ${k} ÷ ${m} = ${show(x)} × ⟪1/${k}⟫ × ⟪1/${m}⟫`, `= ${M(ans)}(${S[1]})`],
        solution: [`한 명: ${show(x)} ÷ ${k} = ${M(fr(x.n, x.d * k))}(${S[1]})`, `한 칸: ${M(fr(x.n, x.d * k))} ÷ ${m} = ${M(ans)}(${S[1]})`],
        key: `u1s3-story|${S[1]}|${show(x)}|${k}|${m}`,
        data: { want: fnum(x) / k / m },
      };
    },
  });

  // 응용: 계산하지 않고 크기 비교
  const s3think = A({
    id: 'u1s3-guess', sub: 'u1s3', tiers: [2], styleName: '계산하지 않고 비교하기',
    build(r) {
      const x = U.prop(r, 3, 9);
      const ks = r.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
      const big = r.chance(0.5);
      const best = big ? Math.min(...ks) : Math.max(...ks);
      const opts = ks.map((k) => ({ text: `${show(x)} ÷ ${k}`, correct: k === best, ...(k === best ? {} : { pattern: { cause: 'concept', msg: `같은 수를 나눌 때 나누는 수가 ${big ? '작을수록 몫이 커요' : '클수록 몫이 작아요'}.` } }) }));
      return {
        text: `계산하지 않고 몫이 가장 ${big ? '큰' : '작은'} 것을 고르세요.`,
        answer: { type: 'choice', options: opts },
        hints: ['나누어지는 수가 모두 같아요. 나누는 수만 비교해요.', '÷ (자연수) = × (1/자연수) → 나누는 수가 클수록 몫은 작아져요.', `몫이 가장 ${big ? '큰' : '작은'} 것: ${show(x)} ÷ ${best}`],
        solution: [`나누는 수가 가장 ${big ? '작은' : '큰'} 것: ${show(x)} ÷ ${best}`],
        key: `u1s3-guess|${show(x)}|${ks.join(',')}|${big}`,
        data: { ks, big },
      };
    },
    verify(p) { const { ks, big } = p.data; const best = big ? Math.min(...ks) : Math.max(...ks); return p.answer.options[p.answer.value].text.endsWith(`÷ ${best}`); },
  });

  // 심화: 몫이 ⟪1/m⟫보다 크게 하는 가장 큰 자연수
  const s3max = A({
    id: 'u1s3-max', sub: 'u1s3', tiers: [3], styleName: '조건에 맞는 가장 큰 수',
    build(r) {
      const x = U.prop(r, 3, 9), m = r.int(2, 9);
      // n/(d·□) > 1/m → □ < n·m/d
      const lim = (x.n * m) / x.d;
      const ans = Number.isInteger(lim) ? lim - 1 : Math.floor(lim);
      if (ans < 2) return null;
      return {
        text: `${show(x)} ÷ □의 몫이 ⟪1/${m}⟫보다 클 때, □ 안에 들어갈 수 있는 가장 큰 자연수를 구하세요.`,
        answer: NA(ans),
        patterns: [{ value: String(ans + 1), cause: 'condition', msg: '몫이 ⟪1/' + m + '⟫과 같아지거나 작아지는 수예요. 경계를 확인해요.' }].filter((pt) => pt.value !== String(ans)),
        hints: [`${show(x)} ÷ □ = ${show(x)} × ⟪1/□⟫이에요. 나누는 수가 클수록 몫은 작아져요.`, `${show(x)} ÷ □ > ⟪1/${m}⟫ → ${show(x)} × ${m} > □`, `${show(x)} × ${m} = ${M(fr(x.n * m, x.d))} → □는 ${M(fr(x.n * m, x.d))}보다 작은 자연수`],
        solution: [`${show(x)} × ${m} = ${M(fr(x.n * m, x.d))}`, `가장 큰 자연수 □ = ${ans}`],
        key: `u1s3-max|${show(x)}|${m}`,
        data: { want: ans, x, m },
      };
    },
    verify(p) { const { x, m } = p.data; const a = Number(p.answer.value); return fnum(x) / a > 1 / m + 1e-12 && !(fnum(x) / (a + 1) > 1 / m + 1e-12); },
  });

  // 심화: 수 카드로 (진분수) ÷ (자연수)
  const s3cards = A({
    id: 'u1s3-cards', sub: 'u1s3', tiers: [3], styleName: '수 카드로 만든 나눗셈',
    build(r) {
      const cards = r.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3).sort((a, b) => a - b);
      const small = r.chance(0.5);
      let best = null;
      for (const n of cards) for (const d of cards) for (const k of cards) {
        if (new Set([n, d, k]).size < 3 || n >= d) continue;
        const v = n / d / k;
        if (!best || (small ? v < best.v : v > best.v)) best = { n, d, k, v };
      }
      if (!best) return null;
      const ans = fr(best.n, best.d * best.k);
      return {
        text: `수 카드 ${j(cards.join(', '), '을/를')} 한 번씩만 사용하여 (진분수) ÷ (자연수)를 만들려고 해요.\n⟪□/□⟫ ÷ □\n몫이 가장 ${small ? '작은' : '큰'} 나눗셈의 몫을 구하세요.`,
        answer: FA(ans),
        patterns: [],
        hints: [`몫 = (분자) ÷ (분모 × 자연수)예요. 몫이 ${small ? '작으려면 분자는 작게, 분모 × 자연수는 크게' : '크려면 분자는 크게, 분모 × 자연수는 작게'} 해요.`, `진분수여야 하니 분자 < 분모예요. 남는 두 카드의 자리를 정해요.`, `⟪${best.n}/${best.d}⟫ ÷ ${best.k} = ${M(ans)}`],
        solution: [`가장 ${small ? '작은' : '큰'} 몫: ⟪${best.n}/${best.d}⟫ ÷ ${best.k} = ${M(ans)}`],
        key: `u1s3-cards|${cards.join(',')}|${small}`,
        data: { want: best.v },
      };
    },
  });

  // 심화: 어떤 수 ÷ k × m = 결과
  const s3back = A({
    id: 'u1s3-back2', sub: 'u1s3', tiers: [3], styleName: '거꾸로 계산하기',
    build(r) {
      const x = U.prop(r, 2, 9), k = r.int(2, 6), m = r.int(2, 5);
      if (k === m) return null;
      const res = fr(x.n * m, x.d * k);
      if (!okF(res)) return null;
      return {
        text: `□ 안에 알맞은 분수를 쓰세요.\n□ ÷ ${k} × ${m} = ${M(res)}`,
        answer: FA(val(x)),
        patterns: pats(val(x), [{ value: F.mul(res, fr(m, k)), cause: 'concept', msg: '거꾸로 계산할 때는 × ↔ ÷를 바꿔요.' }, { value: F.mul(res, fr(1, k * m)), cause: 'concept', msg: '거꾸로 할 때는 ÷ ' + k + '를 × ' + k + '로 바꿔요.' }]),
        hints: ['맨 뒤에서부터 거꾸로 계산해요. × ↔ ÷를 바꿔요.', `□ ÷ ${k} = ${M(res)} ÷ ${m} = ${M(fr(x.n, x.d * k))}`, `□ = ${M(fr(x.n, x.d * k))} × ${k} = ${M(val(x))}`],
        solution: [`□ ÷ ${k}: ${M(res)} ÷ ${m} = ${M(fr(x.n, x.d * k))}`, `□: ${M(fr(x.n, x.d * k))} × ${k} = ${M(val(x))}`],
        key: `u1s3-back2|${show(x)}|${k}|${m}`,
        data: { want: fnum(x) },
      };
    },
  });

  // ======================================================================
  // u1s4 (대분수)÷(자연수)
  // ======================================================================
  // 기본: 가분수로 바꾸는 첫 단계
  const s4first = A({
    id: 'u1s4-first', sub: 'u1s4', tiers: [1], styleName: '가분수로 바꾸어 나누기',
    build(r) {
      const x = U.mix(r, 1, 4, 2, 8), k = r.int(2, 6);
      const I = imp(x);
      const ask = r.pick(['n', 'res']);
      if (ask === 'n') {
        return {
          text: `□ 안에 알맞은 수를 쓰세요.\n${show(x)} ÷ ${k} = ⟪□/${x.d}⟫ ÷ ${k}`,
          answer: NA(I.n),
          patterns: [{ value: String(x.w + x.n), cause: 'concept', msg: `대분수를 가분수로 바꿀 때 분자는 ${x.w} × ${x.d} + ${x.n}이에요.` }, { value: String(x.w * x.n + x.d), cause: 'concept', msg: '(자연수) × (분모) + (분자)예요.' }].filter((pt) => pt.value !== String(I.n)),
          hints: ['대분수는 가분수로 바꿔서 나눠요.', `분자 = (자연수) × (분모) + (분자)`, `${x.w} × ${x.d} + ${x.n} = ${I.n}`],
          solution: [`분자: ${x.w} × ${x.d} + ${x.n} = ${I.n}`],
          key: `u1s4-first|n|${show(x)}|${k}`,
          data: { want: I.n },
        };
      }
      const D = U.divide(x, k, false);
      if (!okF(D.ans)) return null;
      return {
        text: `□ 안에 알맞은 분수를 쓰세요.\n${show(x)} ÷ ${k} = ⟪${I.n}/${I.d}⟫ ÷ ${k} = □`,
        answer: FA(D.ans),
        patterns: pats(D.ans, U.divMistakes(x, k).map((m) => ({ value: m.value, cause: m.cause, msg: m.msg }))),
        hints: ['가분수로 바꾼 다음 나눠요.', I.n % k === 0 ? `분자 ${I.n} ÷ ${k} = ${I.n / k}` : `⟪${I.n}/${I.d}⟫ × ⟪1/${k}⟫`, D.line],
        solution: [D.line],
        key: `u1s4-first|res|${show(x)}|${k}`,
        data: { want: fnum(x) / k },
      };
    },
  });

  // 응용: 크기 비교
  const s4cmp = A({
    id: 'u1s4-cmp', sub: 'u1s4', tiers: [2], styleName: '몫의 크기 비교',
    build(r) {
      const x = U.mix(r, 1, 5, 2, 6), y = U.mix(r, 1, 5, 2, 6), k = r.int(2, 6), m = r.int(2, 6);
      const a = F.mul(val(x), fr(1, k)), b = F.mul(val(y), fr(1, m));
      const c = F.cmp(a, b);
      if (!okF(a) || !okF(b)) return null;
      return {
        text: `몫의 크기를 비교하여 ○ 안에 >, =, < 중 알맞은 것을 고르세요.\n${show(x)} ÷ ${k} ○ ${show(y)} ÷ ${m}`,
        answer: symChoice(c, '대분수를 가분수로 바꾸어 몫을 구한 다음 비교해요.'),
        keepOrder: true,
        hints: ['두 몫을 각각 구해요. 대분수는 가분수로 바꿔요.', `${show(x)} ÷ ${k} = ${M(a)}, ${show(y)} ÷ ${m} = ${M(b)}`, `${M(a)} ${SYM(c)} ${M(b)}`],
        solution: [`${show(x)} ÷ ${k} = ${M(a)}`, `${show(y)} ÷ ${m} = ${M(b)}`, `${M(a)} ${SYM(c)} ${M(b)}`],
        key: `u1s4-cmp|${show(x)}|${k}|${show(y)}|${m}`,
        data: { x, k, y, m },
      };
    },
    verify(p) { const { x, k, y, m } = p.data; return p.answer.options[p.answer.value].text === SYM(Math.sign(Math.round((fnum(x) / k - fnum(y) / m) * 1e9))); },
  });

  // 응용: 두 양을 합쳐서 나누기
  const s4sum = A({
    id: 'u1s4-sum', sub: 'u1s4', tiers: [2], styleName: '합쳐서 나누기',
    build(r) {
      const d = r.int(2, 6), x = { w: r.int(1, 4), n: r.int(1, d - 1), d }, y = { w: r.int(1, 4), n: r.int(1, d - 1), d }, k = r.int(2, 7);
      if (F.gcd(x.n, d) !== 1 || F.gcd(y.n, d) !== 1) return null;
      const tot = F.add(val(x), val(y)), ans = F.mul(tot, fr(1, k));
      if (!okF(ans)) return null;
      return {
        text: `물통 두 개에 물이 각각 ${show(x)} L, ${show(y)} L 들어 있어요. 이 물을 모두 모아 ${k}개의 병에 똑같이 나누어 담으면 한 병에 몇 L씩 담을 수 있나요?`,
        answer: FA(ans, 'L'),
        patterns: pats(ans, [{ value: F.mul(val(x), fr(1, k)), cause: 'condition', msg: '두 물통의 물을 모두 모았어요.' }, { value: tot, cause: 'condition', msg: '전체 물의 양이에요. 병 하나의 양을 구해요.' }]),
        hints: ['먼저 물을 모두 모은 양을 구해요.', `전체: ${show(x)} + ${show(y)} = ${M(tot)}(L)`, `한 병: ${M(tot)} ÷ ${k} = ${M(ans)}(L)`],
        solution: [`전체: ${show(x)} + ${show(y)} = ${M(tot)}(L)`, `한 병: ${M(tot)} ÷ ${k} = ${M(ans)}(L)`],
        key: `u1s4-sum|${show(x)}|${show(y)}|${k}`,
        data: { want: (fnum(x) + fnum(y)) / k },
      };
    },
  });

  // 응용: 넓이로 길이 구하기
  const s4area = A({
    id: 'u1s4-area', sub: 'u1s4', tiers: [2], styleName: '넓이로 길이 구하기',
    build(r) {
      const x = U.mix(r, 2, 9, 2, 7), k = r.int(2, 8);
      const tri = r.chance(0.4);
      const ans = tri ? F.mul(val(x), fr(2, k)) : F.mul(val(x), fr(1, k));
      if (!okF(ans)) return null;
      const sh = tri ? '삼각형' : r.pick(['직사각형', '평행사변형']);
      const base = sh === '직사각형' ? '가로' : '밑변의 길이', h = sh === '직사각형' ? '세로' : '높이';
      return {
        text: `넓이가 ${show(x)} cm²이고 ${base}가 ${k} cm인 ${sh}이 있어요. 이 ${sh}의 ${h}는 몇 cm인가요?`,
        answer: FA(ans, 'cm'),
        patterns: pats(ans, tri ? [{ value: F.mul(val(x), fr(1, k)), cause: 'concept', msg: '삼각형의 넓이는 (밑변) × (높이) ÷ 2예요. 넓이에 2를 곱한 다음 나눠요.' }] : [{ value: F.mul(val(x), fr(k, 1)), cause: 'concept', msg: '길이는 넓이를 나누어 구해요.' }]),
        hints: [tri ? '삼각형의 넓이 = (밑변) × (높이) ÷ 2' : `${sh}의 넓이 = (${base}) × (${h})`, tri ? `높이 = (넓이) × 2 ÷ (밑변) = ${show(x)} × 2 ÷ ${k}` : `${h} = (넓이) ÷ (${base}) = ${show(x)} ÷ ${k}`, `= ${M(ans)}(cm)`],
        solution: tri ? [`넓이 × 2: ${show(x)} × 2 = ${M(F.mul(val(x), 2))}`, `높이: ${M(F.mul(val(x), 2))} ÷ ${k} = ${M(ans)}(cm)`] : [`${h}: ${show(x)} ÷ ${k} = ${M(ans)}(cm)`],
        key: `u1s4-area|${sh}|${show(x)}|${k}`,
        data: { want: fnum(x) * (tri ? 2 : 1) / k },
      };
    },
  });

  // 심화: 상자 무게 빼고 한 개의 무게
  const s4box = A({
    id: 'u1s4-box', sub: 'u1s4', tiers: [3], styleName: '빈 상자의 무게 빼기',
    build(r) {
      const d = r.int(2, 8), k = r.int(3, 8);
      const box = { w: 0, n: r.int(1, d - 1), d };
      const item = F.make(r.int(d + 1, 4 * d), d * r.int(1, 2));
      if (F.gcd(box.n, d) !== 1) return null;
      const all = F.add(val(box), F.mul(item, k));
      const ans = item;
      if (!okF(all) || F.isInt(ans)) return null;
      const thing = r.pick(['사과', '배', '감', '복숭아']);
      return {
        text: `똑같은 ${thing} ${k}개를 담은 상자의 무게는 ${M(all)} kg이에요. 빈 상자의 무게가 ${M(val(box))} kg이라면 ${thing} 한 개의 무게는 몇 kg인가요?`,
        answer: FA(ans, 'kg'),
        patterns: pats(ans, [{ value: F.mul(all, fr(1, k)), cause: 'condition', msg: '상자의 무게까지 나누었어요. 빈 상자의 무게를 먼저 빼요.' }, { value: F.sub(all, val(box)), cause: 'condition', msg: `${thing} ${k}개의 무게예요. 한 개의 무게를 구해요.` }]),
        hints: [`먼저 ${thing}만의 무게를 구해요.`, `${thing} ${k}개: ${M(all)} - ${M(val(box))} = ${M(F.sub(all, val(box)))}(kg)`, `한 개: ${M(F.sub(all, val(box)))} ÷ ${k} = ${M(ans)}(kg)`],
        solution: [`${thing} ${k}개: ${M(all)} - ${M(val(box))} = ${M(F.sub(all, val(box)))}(kg)`, `한 개: ${M(F.sub(all, val(box)))} ÷ ${k} = ${M(ans)}(kg)`],
        key: `u1s4-box|${K(all)}|${K(val(box))}|${k}`,
        data: { want: (F.toNumber(all) - F.toNumber(val(box))) / k },
      };
    },
  });

  // 심화: 잘못 계산 (대분수)
  const s4wrong = A({
    id: 'u1s4-wrong', sub: 'u1s4', tiers: [3], styleName: '잘못 계산한 것 바르게 하기',
    build(r) {
      const x = U.mix(r, 1, 4, 2, 6), k = r.int(2, 5);
      const f = r.int(0, 1);
      const wrongV = f === 0 ? F.mul(val(x), k) : F.add(val(x), fr(k));
      const ans = F.mul(val(x), fr(1, k));
      if (!okF(ans)) return null;
      return {
        text: `어떤 대분수를 ${j(String(k), '으로/로')} 나누어야 할 것을 잘못하여 ${f === 0 ? j(String(k), '을/를') + ' 곱했더니' : j(String(k), '을/를') + ' 더했더니'} ${M(wrongV)}이 되었어요. 바르게 계산하면 얼마인가요?`.replace(`${M(wrongV)}이`, j(M(wrongV), '이/가')),
        answer: FA(ans),
        patterns: pats(ans, [{ value: val(x), cause: 'condition', msg: '어떤 대분수까지만 구했어요.' }, { value: F.mul(wrongV, fr(1, k)), cause: 'concept', msg: '잘못 계산한 결과를 바로 나누면 안 돼요. 먼저 어떤 수를 구해요.' }]),
        hints: ['잘못 계산한 식을 거꾸로 풀어 어떤 대분수를 먼저 구해요.', f === 0 ? `어떤 수 = ${M(wrongV)} ÷ ${k} = ${show(x)}` : `어떤 수 = ${M(wrongV)} - ${k} = ${show(x)}`, `바른 계산: ${show(x)} ÷ ${k} = ${M(ans)}`],
        solution: [f === 0 ? `어떤 수: ${M(wrongV)} ÷ ${k} = ${show(x)}` : `어떤 수: ${M(wrongV)} - ${k} = ${show(x)}`, `바른 계산: ${show(x)} ÷ ${k} = ${M(ans)}`],
        key: `u1s4-wrong|${f}|${show(x)}|${k}`,
        data: { want: fnum(x) / k },
      };
    },
  });

  // 심화: 몫보다 큰 가장 작은 자연수 / 몫 사이 자연수
  const s4range = A({
    id: 'u1s4-range', sub: 'u1s4', tiers: [3], styleName: '몫의 범위',
    build(r) {
      const x = U.mix(r, 3, 12, 2, 6), y = U.mix(r, 12, 30, 2, 6), k = r.int(2, 4);
      const a = fnum(x) / k, b = fnum(y) / k;
      if (b - a < 2) return null;
      let c = 0;
      for (let n = Math.ceil(a - 1e-9); n <= b + 1e-9; n++) if (n > a + 1e-9 && n < b - 1e-9) c++;
      const A1 = F.mul(val(x), fr(1, k)), B1 = F.mul(val(y), fr(1, k));
      return {
        text: `${show(x)} ÷ ${k} < □ < ${show(y)} ÷ ${k}\n□ 안에 들어갈 수 있는 자연수는 모두 몇 개인가요?`,
        answer: NA(c, '개'),
        patterns: [{ value: String(c + 1), cause: 'condition', msg: '양 끝의 수는 들어가지 않아요. 경계를 확인해요.' }].filter((pt) => pt.value !== String(c)),
        hints: ['양쪽의 몫을 먼저 구해요.', `${show(x)} ÷ ${k} = ${M(A1)}, ${show(y)} ÷ ${k} = ${M(B1)}`, `${M(A1)}보다 크고 ${M(B1)}보다 작은 자연수를 세요.`],
        solution: [`${show(x)} ÷ ${k} = ${M(A1)}`, `${show(y)} ÷ ${k} = ${M(B1)}`, `자연수의 개수 = ${c}`],
        key: `u1s4-range|${show(x)}|${show(y)}|${k}`,
        data: { want: c, a, b },
      };
    },
    verify(p) { const { a, b } = p.data; let c = 0; for (let n = 1; n < 200; n++) if (n > a + 1e-9 && n < b - 1e-9) c++; return Number(p.answer.value) === c; },
  });

  // 심화: 일정하게 줄어드는 양 (하루에 얼마씩)
  const s4days = A({
    id: 'u1s4-days', sub: 'u1s4', tiers: [3], styleName: '날마다 똑같이',
    build(r) {
      const x = U.mix(r, 2, 6, 2, 5), k = r.int(3, 7), m = r.int(2, k - 1);
      const per = F.mul(val(x), fr(1, k)), left = F.mul(per, k - m);
      if (!okF(left)) return null;
      return {
        text: `물 ${show(x)} L를 ${k}일 동안 날마다 똑같이 나누어 마시려고 해요. ${m}일 동안 마시고 남은 물은 몇 L인가요?`,
        answer: FA(left, 'L'),
        patterns: pats(left, [{ value: F.mul(per, m), cause: 'condition', msg: '마신 물의 양이에요. 남은 물을 구해요.' }, { value: per, cause: 'condition', msg: '하루에 마시는 양이에요.' }]),
        hints: ['먼저 하루에 마시는 물의 양을 구해요.', `하루: ${show(x)} ÷ ${k} = ${M(per)}(L)`, `남은 날 ${k - m}일 → ${M(per)} × ${k - m} = ${M(left)}(L)`],
        solution: [`하루: ${show(x)} ÷ ${k} = ${M(per)}(L)`, `남은 날: ${k} - ${m} = ${k - m}(일)`, `남은 물: ${M(per)} × ${k - m} = ${M(left)}(L)`],
        key: `u1s4-days|${show(x)}|${k}|${m}`,
        data: { want: fnum(x) / k * (k - m) },
      };
    },
  });

  // ======================================================================
  // 🧩 사고력 (새로 더함)
  // ======================================================================
  // 논리: 어느 모둠이 가장 많이 먹을까
  const t1group = B({
    id: 'u1s1-think-group', sub: 'u1s1', styleName: '논리·추론',
    build(r) {
      const gs = [];
      for (let i = 0; i < 3; i++) gs.push({ a: r.int(2, 9), b: r.int(3, 12) });
      const v = gs.map((g) => g.a / g.b);
      if (new Set(v.map((x) => x.toFixed(9))).size < 3 || gs.some((g) => g.a % g.b === 0)) return null;
      const best = v.indexOf(Math.max(...v));
      const names = ['가', '나', '다'];
      const opts = gs.map((g, i) => ({ text: `${names[i]} 모둠`, correct: i === best, ...(i === best ? {} : { pattern: { cause: 'concept', msg: `${names[i]} 모둠의 한 명 몫은 ${g.a} ÷ ${g.b} = ⟪${g.a}/${g.b}⟫이에요. 세 몫을 통분해서 비교해요.` } }) }));
      return {
        text: `세 모둠이 피자를 똑같이 나누어 먹어요.\n• 가 모둠: 피자 ${gs[0].a}판, ${gs[0].b}명\n• 나 모둠: 피자 ${gs[1].a}판, ${gs[1].b}명\n• 다 모둠: 피자 ${gs[2].a}판, ${gs[2].b}명\n한 명이 먹는 피자가 가장 많은 모둠은 어디인가요?`,
        answer: { type: 'choice', options: opts },
        keepOrder: true,
        hints: ['피자가 많다고 한 명 몫이 많은 건 아니에요. 사람 수도 봐야 해요.', `한 명의 몫: 가 ⟪${gs[0].a}/${gs[0].b}⟫, 나 ⟪${gs[1].a}/${gs[1].b}⟫, 다 ⟪${gs[2].a}/${gs[2].b}⟫`, `가장 큰 분수: ${names[best]} 모둠`],
        solution: gs.map((g, i) => `${names[i]} 모둠 한 명: ${g.a} ÷ ${g.b} = ⟪${g.a}/${g.b}⟫`).concat([`가장 많은 모둠: ${names[best]} 모둠`]),
        key: `u1s1-think-group|${gs.map((g) => g.a + '/' + g.b).join(',')}`,
        data: { gs },
      };
    },
    verify(p) { const v = p.data.gs.map((g) => g.a / g.b); return p.answer.options[p.answer.value].text.startsWith(['가', '나', '다'][v.indexOf(Math.max(...v))]); },
  });

  // 규칙: 반으로 계속 접기
  const t2fold = B({
    id: 'u1s2-think-fold', sub: 'u1s2', styleName: '규칙 찾기',
    build(r) {
      const k = r.chance(0.7) ? 2 : 3, n = k === 2 ? r.int(2, 4) : 2;
      const x = r.chance(0.5) ? U.prop(r, 2, 9) : U.mix(r, 1, 4, 2, 5);
      const parts = k ** n;
      const ans = F.mul(val(x), fr(1, parts));
      if (!okF(ans)) return null;
      return {
        text: `길이가 ${show(x)} m인 색 테이프를 똑같이 ${k}등분이 되게 접는 일을 ${n}번 했어요. 펼쳤을 때 가장 작은 한 칸의 길이는 몇 m인가요?`,
        answer: FA(ans, 'm'),
        patterns: pats(ans, [{ value: F.mul(val(x), fr(1, k * n)), cause: 'concept', msg: `한 번 접을 때마다 칸 수가 ${k}배가 돼요. ${k} × ${n}이 아니라 ${k}를 ${n}번 곱해요.` }, { value: F.mul(val(x), fr(1, k)), cause: 'condition', msg: '한 번 접었을 때예요.' }]),
        hints: [`한 번 접으면 ${k}칸, 두 번 접으면 ${k * k}칸 … 칸 수가 몇 배씩 늘어나는지 봐요.`, `${n}번 접으면 ${Array(n).fill(k).join(' × ')} = ${parts}칸`, `${show(x)} ÷ ${parts} = ${M(ans)}(m)`],
        solution: [`칸 수: ${Array(n).fill(k).join(' × ')} = ${parts}`, `한 칸: ${show(x)} ÷ ${parts} = ${M(ans)}(m)`],
        key: `u1s2-think-fold|${show(x)}|${n}|${k}`,
        data: { want: fnum(x) / parts },
      };
    },
    verify: vWant,
  });

  // 논리: 바르게 말한 친구 모두 고르기
  const t3who = B({
    id: 'u1s3-think-who', sub: 'u1s3', styleName: '논리·추론',
    build(r) {
      const x = U.prop(r, 3, 9), k = r.int(2, 9);
      const A0 = show(x), ans = fr(x.n, x.d * k);
      const [p1, p2, p3, p4] = r.shuffle(W.names).slice(0, 4);
      const st = [
        { s: `"${A0} ÷ ${k}는 ${A0} × ⟪1/${k}⟫과 같아."`.replace(`÷ ${k}는`, `÷ ${j(String(k), '은/는')}`), ok: true, why: '' },
        { s: `"${A0} ÷ ${k}의 몫은 ${M(ans)}이야."`.replace(`${M(ans)}이야`, j(M(ans), '이야/야')), ok: true, why: '' },
        { s: `"${A0} ÷ ${k}는 ${A0}보다 커."`.replace(`÷ ${k}는`, `÷ ${j(String(k), '은/는')}`), ok: false, why: '1보다 큰 자연수로 나누면 처음 수보다 작아져요.' },
        { s: `"${A0} ÷ ${k}는 ⟪${x.d}/${x.n}⟫ × ${k}와 같아."`.replace(`÷ ${k}는`, `÷ ${j(String(k), '은/는')}`).replace(`× ${k}와`, `× ${j(String(k), '와/과')}`), ok: false, why: '앞의 분수는 그대로 두고 나누는 자연수만 (1/자연수)로 바꿔요.' },
        { s: `"${A0} ÷ ${k}는 분모에 ${j(String(k), '을/를')} 더하면 돼."`.replace(`÷ ${k}는`, `÷ ${j(String(k), '은/는')}`), ok: false, why: '분모에 더하지 않고 곱해요.' },
      ];
      const pick = r.shuffle(st).slice(0, 4);
      if (!pick.some((s) => s.ok) || pick.every((s) => s.ok)) return null;
      const names = [p1, p2, p3, p4];
      const opts = pick.map((s, i) => ({ key: names[i], text: `${names[i]}: ${s.s}`, correct: s.ok, ...(s.ok ? {} : { pattern: { cause: 'concept', msg: s.why } }) }));
      return {
        text: `바르게 말한 친구를 모두 고르세요.`,
        answer: { type: 'multi', options: opts },
        keepOrder: true,
        hints: ['한 사람씩 말이 맞는지 직접 계산해서 확인해요.', `${A0} ÷ ${k} = ${A0} × ⟪1/${k}⟫ = ${M(ans)}`, `바르게 말한 친구: ${pick.map((s, i) => (s.ok ? names[i] : null)).filter(Boolean).join(', ')}`],
        solution: [`${A0} ÷ ${k} = ${A0} × ⟪1/${k}⟫ = ${M(ans)}`, ...pick.filter((s) => !s.ok).map((s) => s.why)],
        key: `u1s3-think-who|${A0}|${k}|${pick.map((s) => s.ok).join(',')}|${pick.map((s) => s.s.length).join(',')}`,
        data: { oks: pick.map((s) => s.ok) },
      };
    },
    verify(p) { return p.answer.options.every((o, i) => o.correct === p.data.oks[i]); },
  });

  // 추론: 대분수의 자연수 부분과 분수 부분을 따로 나누어도 될 때
  const t4split = B({
    id: 'u1s4-think-split', sub: 'u1s4', styleName: '논리·추론',
    build(r) {
      const k = r.int(2, 4);
      const items = [];
      while (items.length < 4) {
        const d = r.int(2, 9), w = r.int(1, 9), n = r.int(1, d - 1);
        if (F.gcd(n, d) !== 1 || items.some((x) => x.w === w && x.n === n && x.d === d)) continue;
        items.push({ w, n, d });
      }
      const ok = (x) => x.w % k === 0 && x.n % k === 0;
      // 자연수 부분과 분자를 각각 k로 나누었을 때 바른 답이 나오는 것 (둘 다 나누어떨어짐)
      if (!items.some(ok)) { items[0] = { w: k * r.int(1, 3), n: k, d: r.int(k + 1, 9) }; if (F.gcd(items[0].n, items[0].d) !== 1) return null; }
      if (items.every(ok)) return null;
      const opts = items.map((x) => ({ text: `${show(x)} ÷ ${k}`, correct: ok(x), ...(ok(x) ? {} : { pattern: { cause: 'concept', msg: `${show(x)} ÷ ${k}에서 자연수 부분 ${x.w} 또는 분자 ${j(String(x.n), '이/가')} ${k}로 나누어떨어지지 않아서 따로 나누면 틀려요.` } }) }));
      return {
        text: `${j(who(r), "은/는")} 대분수를 나눌 때 자연수 부분과 분수 부분을 따로 ${j(String(k), '으로/로')} 나누었어요.\n예) ⟪${2 * k} ${k}/${k * 2 + 1}⟫ ÷ ${k} → ⟪2 1/${k * 2 + 1}⟫\n이 방법으로 계산해도 바른 몫이 나오는 나눗셈을 모두 고르세요.`,
        answer: { type: 'multi', options: opts },
        keepOrder: true,
        hints: ['대분수는 (자연수) + (진분수)예요. 각각을 나누어 더해도 같은 값이 나오는지 생각해 봐요.', `자연수 부분 ÷ ${k}가 자연수가 되고, 분자 ÷ ${k}도 자연수가 되면 따로 나누어도 결과가 같아요.`, `바른 것: ${items.filter(ok).map((x) => show(x) + ' ÷ ' + k).join(', ')}`],
        solution: items.map((x) => `${show(x)} ÷ ${k} = ${M(F.mul(val(x), fr(1, k)))} → ${ok(x) ? '따로 나누어도 같아요' : '따로 나누면 틀려요'}`),
        key: `u1s4-think-split|${k}|${items.map(show).join(',')}`,
        data: { items, k },
      };
    },
    verify(p) {
      const { items, k } = p.data;
      // 따로 나눈 값 (w/k + n/(d·k))이 바른 값과 같고, 그 결과가 "대분수 꼴"로 바로 읽히는 경우만 맞음 = 둘 다 나누어떨어짐
      return p.answer.options.every((o, i) => o.correct === (items[i].w % k === 0 && items[i].n % k === 0));
    },
  });

  // ======================================================================
  // 🏔️ 최상위 (새로 더함: 여러 단계 + 조건)
  // ======================================================================
  // u1s1: 나머지 없이 나누는 수 카드 — 두 조건
  const top1 = TOP({
    id: 'u1s1-top-two', sub: 'u1s1', styleName: '최상위: 두 조건을 만족하는 나눗셈',
    build(r, lv, v) {
      const f = form(r, v, 2);
      if (f === 0) {
        // ㉮ ÷ ㉯ = ⟪p/q⟫, ㉮ + ㉯ = S, ㉮ × ㉯ ≤ ? → ㉮ ÷ (㉯ + c)
        const p = r.int(1, 7), q = r.int(p + 1, 9), m = r.int(2, 6), c = r.int(1, 5);
        if (F.gcd(p, q) !== 1) return null;
        const a = p * m, b = q * m, S = a + b;
        const ans = fr(a, b + c);
        if (F.isInt(ans)) return null;
        return {
          text: `두 자연수 ㉮와 ㉯가 있어요.\n• ㉮ ÷ ㉯ = ⟪${p}/${q}⟫\n• ㉮ + ㉯ = ${S}\n㉮ ÷ (㉯ + ${c})의 몫을 분수로 나타내세요.`,
          answer: FA(ans),
          patterns: pats(ans, [{ value: fr(p, q + c), cause: 'concept', msg: '분자와 분모에 바로 더하면 안 돼요. ㉮와 ㉯를 먼저 구해요.' }, { value: fr(p, q), cause: 'condition', msg: '㉮ ÷ ㉯예요. 문제의 식을 다시 봐요.' }]),
          hints: [`㉮ ÷ ㉯ = ⟪${p}/${q}⟫이면 ㉮는 ${p}묶음, ㉯는 ${q}묶음이라고 생각해요.`, `${p} + ${q} = ${p + q}묶음이 ${S} → 한 묶음 = ${S} ÷ ${p + q} = ${m}`, `㉮ = ${a}, ㉯ = ${b} → ${a} ÷ (${b} + ${c}) = ${M(ans)}`],
          solution: [`한 묶음: ${S} ÷ ${p + q} = ${m}`, `㉮: ${p} × ${m} = ${a}`, `㉯: ${q} × ${m} = ${b}`, `${a} ÷ ${b + c} = ${M(ans)}`],
          key: `u1s1-top-two|0|${p}|${q}|${m}|${c}`,
          data: { want: a / (b + c) },
        };
      }
      // ㉮ ÷ ㉯ = ⟪p/q⟫, ㉯ - ㉮ = D, (㉮ + c) ÷ ㉯
      const p = r.int(1, 7), q = r.int(p + 1, 10), m = r.int(2, 6), c = r.int(1, 6);
      if (F.gcd(p, q) !== 1) return null;
      const a = p * m, b = q * m, D = b - a;
      const ans = fr(a + c, b);
      if (F.isInt(ans)) return null;
      return {
        text: `두 자연수 ㉮와 ㉯가 있어요.\n• ㉮ ÷ ㉯ = ⟪${p}/${q}⟫\n• ㉯ - ㉮ = ${D}\n(㉮ + ${c}) ÷ ㉯의 몫을 분수로 나타내세요.`,
        answer: FA(ans),
        patterns: pats(ans, [{ value: fr(p + c, q), cause: 'concept', msg: '분자에 바로 더하면 안 돼요. ㉮와 ㉯를 먼저 구해요.' }]),
        hints: [`㉮는 ${p}묶음, ㉯는 ${q}묶음이라고 생각해요.`, `차: ${q} - ${p} = ${q - p}묶음이 ${D} → 한 묶음 = ${D} ÷ ${q - p} = ${m}`, `㉮ = ${a}, ㉯ = ${b} → (${a} + ${c}) ÷ ${b} = ${M(ans)}`],
        solution: [`한 묶음: ${D} ÷ ${q - p} = ${m}`, `㉮: ${p} × ${m} = ${a}`, `㉯: ${q} × ${m} = ${b}`, `(${a} + ${c}) ÷ ${b} = ${M(ans)}`],
        key: `u1s1-top-two|1|${p}|${q}|${m}|${c}`,
        data: { want: (a + c) / b },
      };
    },
  });

  // u1s2: 정다각형 이어 붙이기 / 겹쳐 붙인 테이프
  const top2 = TOP({
    id: 'u1s2-top-tape', sub: 'u1s2', styleName: '최상위: 겹쳐 이어 붙인 테이프',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const k = r.int(3, 6), d = r.int(3, 9);
      const ov = fr(1, d * r.int(1, 2));
      const L = fr(r.int(d + 1, 5 * d), d);
      if (f === 0) {
        // 길이 L인 테이프 k장을 ov씩 겹쳐 이음 → 전체 길이 T 주어짐, 한 장 길이 구하기
        const T0 = F.sub(F.mul(L, k), F.mul(ov, k - 1));
        if (!okF(T0) || !okF(L) || F.isInt(L)) return null;
        return {
          text: `길이가 같은 색 테이프 ${k}장을 ${M(ov)} m씩 겹치게 한 줄로 이어 붙였더니 전체 길이가 ${M(T0)} m가 되었어요. 색 테이프 한 장의 길이는 몇 m인가요?`,
          answer: FA(L, 'm'),
          patterns: pats(L, [{ value: F.mul(T0, fr(1, k)), cause: 'condition', msg: '겹친 부분을 생각하지 않았어요. 겹친 곳은 ' + (k - 1) + '군데예요.' }, { value: F.mul(F.add(T0, F.mul(ov, k)), fr(1, k)), cause: 'condition', msg: `겹친 곳은 ${k}군데가 아니라 ${k - 1}군데예요.` }]),
          hints: [`${k}장을 이으면 겹친 곳은 ${k - 1}군데예요.`, `겹친 길이의 합: ${M(ov)} × ${k - 1} = ${M(F.mul(ov, k - 1))} → 테이프 ${k}장의 길이: ${M(T0)} + ${M(F.mul(ov, k - 1))} = ${M(F.mul(L, k))}`, `한 장: ${M(F.mul(L, k))} ÷ ${k} = ${M(L)}(m)`],
          solution: [`겹친 곳: ${k} - 1 = ${k - 1}(군데)`, `겹친 길이의 합: ${M(ov)} × ${k - 1} = ${M(F.mul(ov, k - 1))}(m)`, `${k}장의 길이: ${M(T0)} + ${M(F.mul(ov, k - 1))} = ${M(F.mul(L, k))}(m)`, `한 장: ${M(F.mul(L, k))} ÷ ${k} = ${M(L)}(m)`],
          key: `u1s2-top-tape|0|${K(L)}|${K(ov)}|${k}`,
          data: { want: F.toNumber(L) },
        };
      }
      // 통나무 자르기: 길이 L를 k도막 → 한 번 자르는데 t분, 쉬지 않고 → 한 도막 길이와 시간
      const t = r.int(2, 6);
      const piece = F.mul(L, fr(1, k));
      if (!okF(piece)) return null;
      const time = t * (k - 1);
      return {
        text: `길이가 ${M(L)} m인 통나무를 똑같이 ${k}도막으로 자르려고 해요. 한 번 자르는 데 ${t}분이 걸리고 쉬지 않고 자른다면, 한 도막의 길이(m)와 자르는 데 걸리는 시간(분)의 곱은 얼마인가요?`,
        answer: FA(F.mul(piece, time)),
        patterns: pats(F.mul(piece, time), [{ value: F.mul(piece, t * k), cause: 'condition', msg: `${k}도막으로 자르려면 ${k - 1}번만 자르면 돼요.` }]),
        hints: [`${k}도막이 되려면 몇 번 잘라야 하는지 그림을 그려 봐요.`, `한 도막: ${M(L)} ÷ ${k} = ${M(piece)}(m), 자르는 횟수: ${k - 1}번 → 시간: ${t} × ${k - 1} = ${time}(분)`, `${M(piece)} × ${time} = ${M(F.mul(piece, time))}`],
        solution: [`한 도막: ${M(L)} ÷ ${k} = ${M(piece)}(m)`, `자르는 횟수: ${k} - 1 = ${k - 1}(번)`, `시간: ${t} × ${k - 1} = ${time}(분)`, `곱: ${M(piece)} × ${time} = ${M(F.mul(piece, time))}`],
        key: `u1s2-top-tape|1|${K(L)}|${k}|${t}`,
        data: { want: F.toNumber(L) / k * time },
      };
    },
  });

  // u1s3: 같은 양을 나누는 두 사람 — 빠르기
  const top3 = TOP({
    id: 'u1s3-top-work', sub: 'u1s3', styleName: '최상위: 함께 일하기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = r.int(2, 6), b = r.int(2, 6);
      if (a === b) return null;
      if (f === 0) {
        // 전체 일을 1로: 가는 a일, 나는 b일 → 하루에 함께 하는 양
        const ans = F.add(fr(1, a), fr(1, b));
        const nm1 = who(r);
        return {
          text: `어떤 일을 ${j(nm1, '이/가')} 혼자 하면 ${a}일, 동생이 혼자 하면 ${b}일이 걸려요. 두 사람이 하루 동안 함께 하는 일의 양은 전체의 몇 분의 몇인가요?`,
          answer: FA(ans),
          patterns: pats(ans, [{ value: fr(1, a + b), cause: 'concept', msg: '걸리는 날수를 더하면 안 돼요. 하루에 하는 양을 각각 구해서 더해요.' }, { value: fr(2, a + b), cause: 'concept', msg: '하루에 하는 일의 양은 1 ÷ (날수)예요.' }]),
          hints: ['전체 일의 양을 1이라고 생각해요.', `하루에: ${nm1} 1 ÷ ${a} = ⟪1/${a}⟫, 동생 1 ÷ ${b} = ⟪1/${b}⟫`, `⟪1/${a}⟫ + ⟪1/${b}⟫ = ${M(ans)}`],
          solution: [`${nm1} 하루: 1 ÷ ${a} = ⟪1/${a}⟫`, `동생 하루: 1 ÷ ${b} = ⟪1/${b}⟫`, `함께 하루: ⟪1/${a}⟫ + ⟪1/${b}⟫ = ${M(ans)}`],
          key: `u1s3-top-work|0|${a}|${b}`,
          data: { want: 1 / a + 1 / b },
        };
      }
      // 물통: 수도꼭지 A는 a분에 가득, B는 b분에 가득 → 둘 다 틀고 m분 뒤 채워진 양
      const m = r.int(1, Math.min(a, b) - 1 || 1);
      const ans = F.mul(F.add(fr(1, a), fr(1, b)), m);
      if (F.cmp(ans, fr(1)) >= 0 || m < 1) return null;
      return {
        text: `빈 물통에 수도꼭지 ㉮만 틀면 ${a}분, ㉯만 틀면 ${b}분 만에 물이 가득 차요. 두 수도꼭지를 동시에 틀어 ${m}분 동안 물을 받으면 물통의 몇 분의 몇이 차나요?`,
        answer: FA(ans),
        patterns: pats(ans, [{ value: fr(m, a + b), cause: 'concept', msg: '1분 동안 각각 채우는 양을 구해서 더해요.' }, { value: F.add(fr(1, a), fr(1, b)), cause: 'condition', msg: '1분 동안 채우는 양이에요. ' + m + '분 동안을 구해요.' }]),
        hints: ['물통 전체를 1로 생각해요.', `1분에: ㉮ ⟪1/${a}⟫, ㉯ ⟪1/${b}⟫ → 함께 ${M(F.add(fr(1, a), fr(1, b)))}`, `${m}분: ${M(F.add(fr(1, a), fr(1, b)))} × ${m} = ${M(ans)}`],
        solution: [`1분에 함께: ⟪1/${a}⟫ + ⟪1/${b}⟫ = ${M(F.add(fr(1, a), fr(1, b)))}`, `${m}분: ${M(F.add(fr(1, a), fr(1, b)))} × ${m} = ${M(ans)}`],
        key: `u1s3-top-work|1|${a}|${b}|${m}`,
        data: { want: (1 / a + 1 / b) * m },
      };
    },
  });

  // u1s4: 시계가 늦어지는 문제 / 양초가 타는 문제
  const top4 = TOP({
    id: 'u1s4-top-candle', sub: 'u1s4', styleName: '최상위: 일정하게 줄어드는 양',
    build(r, lv, v) {
      const f = form(r, v, 2);
      if (f === 0) {
        // 길이 L cm 양초가 k분 동안 burned cm 탐 → 남은 길이가 다 타는 데 걸리는 시간
        const k = r.int(3, 8), burned = U.mix(r, 1, 3, 2, 5);
        const per = F.mul(val(burned), fr(1, k));
        const rest = r.int(4, 12);
        const L = F.add(val(burned), fr(rest));
        const time = F.mul(fr(rest), fr(per.d, per.n));
        if (!okF(time)) return null;
        return {
          text: `길이가 ${M(L)} cm인 양초에 불을 붙였더니 ${k}분 동안 ${show(burned)} cm가 탔어요. 일정한 빠르기로 탄다면 남은 양초가 모두 타는 데 몇 분이 더 걸리나요?`,
          answer: FA(time, '분'),
          patterns: pats(time, [{ value: F.mul(L, fr(per.d, per.n)), cause: 'condition', msg: '처음부터 모두 타는 시간이에요. 남은 양초만 생각해요.' }, { value: per, cause: 'condition', msg: '1분 동안 타는 길이예요.' }]),
          hints: ['먼저 1분 동안 타는 길이를 구해요.', `1분에: ${show(burned)} ÷ ${k} = ${M(per)}(cm), 남은 길이: ${M(L)} - ${show(burned)} = ${rest}(cm)`, `${rest} ÷ ${M(per)} = ${M(time)}(분)`],
          solution: [`1분에 타는 길이: ${show(burned)} ÷ ${k} = ${M(per)}(cm)`, `남은 길이: ${M(L)} - ${show(burned)} = ${rest}(cm)`, `걸리는 시간: ${rest} ÷ ${M(per)} = ${M(time)}(분)`],
          key: `u1s4-top-candle|0|${show(burned)}|${k}|${rest}`,
          data: { want: rest / (fnum(burned) / k) },
        };
      }
      // 하루에 ⟪x⟫분씩 늦어지는 시계 → k일 동안 x를 나눠서 … (거꾸로): k일 동안 T분 늦어짐 → m일 동안
      const k = r.int(3, 7), m = r.int(2, 12), T0 = U.mix(r, 1, 6, 2, 6);
      if (m === k) return null;
      const per = F.mul(val(T0), fr(1, k)), ans = F.mul(per, m);
      if (!okF(ans)) return null;
      return {
        text: `일정하게 늦어지는 시계가 있어요. 이 시계는 ${k}일 동안 ${show(T0)}분 늦어졌어요. 오늘 정오에 시계를 정확히 맞추었다면, ${m}일 뒤 정오에 이 시계는 정확한 시각보다 몇 분 늦나요?`,
        answer: FA(ans, '분'),
        patterns: pats(ans, [{ value: per, cause: 'condition', msg: '하루에 늦어지는 시간이에요.' }, { value: F.mul(val(T0), m), cause: 'concept', msg: `${show(T0)}분은 ${k}일 동안 늦어진 시간이에요. 먼저 하루에 늦어지는 시간을 구해요.` }]),
        hints: ['먼저 하루에 늦어지는 시간을 구해요.', `하루: ${show(T0)} ÷ ${k} = ${M(per)}(분)`, `${m}일: ${M(per)} × ${m} = ${M(ans)}(분)`],
        solution: [`하루에: ${show(T0)} ÷ ${k} = ${M(per)}(분)`, `${m}일 동안: ${M(per)} × ${m} = ${M(ans)}(분)`],
        key: `u1s4-top-candle|1|${show(T0)}|${k}|${m}`,
        data: { want: fnum(T0) / k * m },
      };
    },
  });


  // u1s2: 한 변이 같은 두 정다각형
  const top5 = TOP({
    id: 'u1s2-top-poly', sub: 'u1s2', styleName: '최상위: 한 변이 같은 정다각형',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const sets = f === 0 ? [[[4, '정사각형', 1], [3, '정삼각형', 1]], [[5, '정오각형', 1], [3, '정삼각형', 1]], [[6, '정육각형', 1], [4, '정사각형', 1]]]
        : [[[5, '정오각형', 2], [6, '정육각형', 1]], [[3, '정삼각형', 2], [4, '정사각형', 1]], [[4, '정사각형', 2], [6, '정육각형', 1]]];
      const [[k1, n1, c1], [k2, n2, c2]] = r.pick(sets);
      const tot = k1 * c1 + k2 * c2;
      const x = U.mix(r, 1, 5, 2, 7);
      const ans = F.mul(val(x), fr(1, tot));
      if (!okF(ans)) return null;
      const cnt = (c, n) => (c === 1 ? `${n} 1개` : `${n} ${c}개`);
      return {
        text: `철사 ${show(x)} m를 남김없이 사용하여 ${cnt(c1, n1)}와 ${cnt(c2, n2)}를 만들었어요. 만든 도형들의 한 변의 길이가 모두 같다면, 한 변의 길이는 몇 m인가요?`,
        answer: FA(ans, 'm'),
        patterns: pats(ans, [{ value: F.mul(val(x), fr(1, k1 + k2)), cause: 'condition', msg: '도형의 개수도 생각해서 변이 모두 몇 개인지 세요.' }, { value: F.mul(val(x), fr(1, c1 + c2)), cause: 'concept', msg: '도형의 수가 아니라 변의 수로 나눠요.' }]),
        hints: ['한 변의 길이가 모두 같으니, 철사는 똑같은 길이의 변 여러 개로 나누어진 거예요.', `변의 수: ${k1} × ${c1} + ${k2} × ${c2} = ${tot}(개)`, `한 변: ${show(x)} ÷ ${tot} = ${M(ans)}(m)`],
        solution: [`${n1}의 변: ${k1} × ${c1} = ${k1 * c1}(개)`, `${n2}의 변: ${k2} × ${c2} = ${k2 * c2}(개)`, `변의 수: ${k1 * c1} + ${k2 * c2} = ${tot}(개)`, `한 변: ${show(x)} ÷ ${tot} = ${M(ans)}(m)`],
        key: `u1s2-top-poly|${f}|${n1}|${n2}|${show(x)}`,
        data: { want: fnum(x) / tot },
      };
    },
  });

  // u1s2: 두 단계를 잘못 계산
  const top6 = TOP({
    id: 'u1s2-top-wrong2', sub: 'u1s2', styleName: '최상위: 잘못 계산한 식 두 단계',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const x = U.prop(r, 3, 9), k = r.int(2, 5), a = U.prop(r, 2, 6);
      const xk = F.mul(val(x), k);
      const W0 = f === 0 ? F.add(xk, val(a)) : F.sub(xk, val(a));
      if (F.cmp(W0, fr(0)) <= 0) return null;
      const right = f === 0 ? F.add(F.mul(val(x), fr(1, k)), val(a)) : F.sub(F.mul(val(x), fr(1, k)), val(a));
      if (F.cmp(right, fr(0)) <= 0 || !okF(right) || !okF(W0)) return null;
      const op = f === 0 ? '더해야' : '빼야';
      const op2 = f === 0 ? '더했더니' : '뺐더니';
      return {
        text: `어떤 분수를 ${j(String(k), '으로/로')} 나눈 다음 ${M(val(a))}을 ${op} 할 것을, 잘못하여 ${j(String(k), '을/를')} 곱한 다음 ${M(val(a))}을 ${op2} ${M(W0)}이 되었어요. 바르게 계산한 값을 구하세요.`.replace(new RegExp(`${M(val(a)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}을`, 'g'), j(M(val(a)), '을/를')).replace(`${M(W0)}이`, j(M(W0), '이/가')),
        answer: FA(right),
        patterns: pats(right, [{ value: val(x), cause: 'condition', msg: '어떤 분수까지만 구했어요.' }, { value: f === 0 ? F.add(F.mul(W0, fr(1, k)), val(a)) : F.sub(F.mul(W0, fr(1, k)), val(a)), cause: 'concept', msg: '잘못 계산한 결과에서 바로 바르게 계산하면 안 돼요. 먼저 어떤 분수를 구해요.' }]),
        hints: ['잘못 계산한 식을 세워서 거꾸로 어떤 분수를 구해요.', `□ × ${k} ${f === 0 ? '+' : '-'} ${M(val(a))} = ${M(W0)} → □ × ${k} = ${M(xk)} → □ = ${M(val(x))}`, `바른 계산: ${M(val(x))} ÷ ${k} ${f === 0 ? '+' : '-'} ${M(val(a))} = ${M(right)}`],
        solution: [`□ × ${k}: ${M(W0)} ${f === 0 ? '-' : '+'} ${M(val(a))} = ${M(xk)}`, `어떤 분수: ${M(xk)} ÷ ${k} = ${M(val(x))}`, `바른 계산: ${M(val(x))} ÷ ${k} ${f === 0 ? '+' : '-'} ${M(val(a))} = ${M(right)}`],
        key: `u1s2-top-wrong2|${f}|${show(x)}|${k}|${show(a)}`,
        data: { want: f === 0 ? fnum(x) / k + fnum(a) : fnum(x) / k - fnum(a) },
      };
    },
  });

  // u1s3: 튀어 오르는 공
  const top7 = TOP({
    id: 'u1s3-top-ball', sub: 'u1s3', styleName: '최상위: 튀어 오르는 공',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const k = r.int(2, 4), n = r.int(2, 3), H = U.mix(r, 2, 9, 2, 5);
      const h = F.mul(val(H), fr(1, k ** n));
      if (!okF(h)) return null;
      const nth = ['', '첫 번째', '두 번째', '세 번째'][n];
      if (f === 0) {
        return {
          text: `떨어진 높이의 ⟪1/${k}⟫만큼 튀어 오르는 공이 있어요. 이 공을 ${show(H)} m 높이에서 떨어뜨렸을 때, ${nth}로 튀어 오른 높이는 몇 m인가요?`,
          answer: FA(h, 'm'),
          patterns: pats(h, [{ value: F.mul(val(H), fr(1, k * n)), cause: 'concept', msg: `튀어 오를 때마다 ⟪1/${k}⟫이 돼요. ${k} × ${n}이 아니라 ÷ ${k}를 ${n}번 해요.` }, { value: F.mul(val(H), fr(1, k)), cause: 'condition', msg: '첫 번째로 튀어 오른 높이예요.' }]),
          hints: [`튀어 오른 높이 = (떨어진 높이) ÷ ${k}`, `첫 번째: ${show(H)} ÷ ${k} = ${M(F.mul(val(H), fr(1, k)))}(m)`, `${nth}: ${show(H)} ${Array(n).fill('÷ ' + k).join(' ')} = ${M(h)}(m)`],
          solution: Array.from({ length: n }, (_, i) => `${['첫 번째', '두 번째', '세 번째'][i]}: ${M(F.mul(val(H), fr(1, k ** i)))} ÷ ${k} = ${M(F.mul(val(H), fr(1, k ** (i + 1))))}(m)`),
          key: `u1s3-top-ball|0|${show(H)}|${k}|${n}`,
          data: { want: fnum(H) / k ** n },
        };
      }
      return {
        text: `떨어진 높이의 ⟪1/${k}⟫만큼 튀어 오르는 공이 있어요. 어떤 높이에서 이 공을 떨어뜨렸더니 ${nth}로 튀어 오른 높이가 ${M(h)} m였어요. 처음 공을 떨어뜨린 높이는 몇 m인가요?`,
        answer: FA(val(H), 'm'),
        patterns: pats(val(H), [{ value: F.mul(h, k), cause: 'condition', msg: '한 번만 거꾸로 계산했어요. ' + n + '번 거꾸로 해요.' }, { value: F.mul(h, k * n), cause: 'concept', msg: `× ${k}를 ${n}번 해요. ${k} × ${n}이 아니에요.` }]),
        hints: ['거꾸로 생각해요. 튀어 오른 높이에 ' + k + '를 곱하면 그 전에 떨어진 높이예요.', `${M(h)} ${Array(n).fill('× ' + k).join(' ')}`, `= ${show(H)}(m)`],
        solution: Array.from({ length: n }, (_, i) => `${n - i}번 전: ${M(F.mul(h, k ** i))} × ${k} = ${M(F.mul(h, k ** (i + 1)))}(m)`),
        key: `u1s3-top-ball|1|${show(H)}|${k}|${n}`,
        data: { want: fnum(H) },
      };
    },
  });

  // u1s4: 같은 간격으로 나무 심기
  const top8 = TOP({
    id: 'u1s4-top-trees', sub: 'u1s4', styleName: '최상위: 같은 간격으로 심기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const x = U.mix(r, 5, 30, 2, 6), k = r.int(4, 9);
      const gaps = f === 0 ? k - 1 : k;
      const ans = F.mul(val(x), fr(1, gaps));
      if (!okF(ans)) return null;
      const text = f === 0
        ? `길이가 ${show(x)} m인 길의 한쪽에 처음부터 끝까지 나무 ${k}그루를 같은 간격으로 심으려고 해요. 나무 사이의 간격을 몇 m로 해야 하나요? (나무의 두께는 생각하지 않아요.)`
        : `둘레가 ${show(x)} m인 원 모양의 연못 둘레에 나무 ${k}그루를 같은 간격으로 심으려고 해요. 나무 사이의 간격을 몇 m로 해야 하나요? (나무의 두께는 생각하지 않아요.)`;
      return {
        text,
        answer: FA(ans, 'm'),
        patterns: pats(ans, [{ value: F.mul(val(x), fr(1, f === 0 ? k : k - 1)), cause: 'condition', msg: f === 0 ? `양 끝에 모두 심으면 간격은 ${k - 1}군데예요.` : `둥글게 심으면 처음과 끝이 만나서 간격도 ${k}군데예요.` }]),
        hints: ['간격이 몇 군데인지 그림을 그려서 세어 봐요.', f === 0 ? `곧은 길 양 끝에 심으면 간격 = (나무 수) - 1 = ${gaps}` : `둥글게 심으면 간격 = (나무 수) = ${gaps}`, `${show(x)} ÷ ${gaps} = ${M(ans)}(m)`],
        solution: [`간격의 수: ${gaps}`, `간격: ${show(x)} ÷ ${gaps} = ${M(ans)}(m)`],
        key: `u1s4-top-trees|${f}|${show(x)}|${k}`,
        data: { want: fnum(x) / gaps },
      };
    },
  });

  // ---------- 사고력 더하기 ----------
  // 약속 연산
  const OPS = {
    u1s1: { sym: '★', rule: '가 ★ 나 = 가 ÷ (가 + 나)', mk(r) { const a = r.int(1, 9), b = r.int(2, 9); return { q: `${a} ★ ${b}`, v: fr(a, a + b), w: a / (a + b), steps: [`${a} ★ ${b} = ${a} ÷ (${a} + ${b})`, `${a} ÷ ${a + b} = ${M(fr(a, a + b))}`], bad: [{ value: fr(b, a + b), cause: 'concept', msg: '약속에서 나누어지는 수는 "가"예요.' }, { value: fr(a, b), cause: 'concept', msg: '가 + 나로 나누어야 해요.' }] }; } },
    u1s2: { sym: '◆', rule: '가 ◆ 나 = 가 ÷ 나 ÷ 2', mk(r) { const x = U.prop(r, 2, 9), a = r.int(2, 4), b = r.int(2, 3); const s1 = F.mul(val(x), fr(1, a * 2)), s2 = F.mul(s1, fr(1, b * 2)); if (!okF(s2)) return null; return { q: `(${show(x)} ◆ ${a}) ◆ ${b}`, v: s2, w: fnum(x) / a / 2 / b / 2, steps: [`${show(x)} ◆ ${a} = ${show(x)} ÷ ${a} ÷ 2 = ${M(s1)}`, `${M(s1)} ◆ ${b} = ${M(s1)} ÷ ${b} ÷ 2 = ${M(s2)}`], bad: [{ value: s1, cause: 'condition', msg: '괄호 안만 계산했어요. 한 번 더 약속대로 계산해요.' }, { value: F.mul(val(x), fr(1, a * b)), cause: 'concept', msg: '약속에 ÷ 2가 있어요.' }] }; } },
    u1s3: { sym: '●', rule: '가 ● 나 = 가 × 나 ÷ (가 + 나)', mk(r) { const x = U.prop(r, 2, 9), k = r.int(2, 6); const sum = F.add(val(x), fr(k)); const v = F.mul(F.mul(val(x), k), fr(sum.d, sum.n)); if (!okF(v)) return null; return { q: `${show(x)} ● ${k}`, v, w: (fnum(x) * k) / (fnum(x) + k), steps: [`곱: ${show(x)} × ${k} = ${M(F.mul(val(x), k))}`, `합: ${show(x)} + ${k} = ${M(sum)}`, `${M(F.mul(val(x), k))} ÷ ${M(sum)} = ${M(v)}`], bad: [{ value: F.mul(val(x), k), cause: 'condition', msg: '곱까지만 했어요. (가 + 나)로 나눠요.' }] }; } },
    u1s4: { sym: '▲', rule: '가 ▲ 나 = (가 + 나) ÷ 나', mk(r) { const x = U.mix(r, 1, 5, 2, 6), k = r.int(2, 6); const v = F.mul(F.add(val(x), fr(k)), fr(1, k)); if (!okF(v)) return null; return { q: `${show(x)} ▲ ${k}`, v, w: (fnum(x) + k) / k, steps: [`${show(x)} + ${k} = ${M(F.add(val(x), fr(k)))}`, `${M(F.add(val(x), fr(k)))} ÷ ${k} = ${M(v)}`], bad: [{ value: F.add(F.mul(val(x), fr(1, k)), fr(k)), cause: 'concept', msg: '괄호 안의 덧셈을 먼저 해요.' }] }; } },
  };
  const opTpls = Object.keys(OPS).map((sub) => B({
    id: `${sub}-think-op`, sub, styleName: '약속 연산',
    build(r) {
      const O = OPS[sub], g = O.mk(r);
      if (!g) return null;
      return {
        text: `기호 ${O.sym}를 다음과 같이 약속했어요.\n${O.rule}\n${g.q}를 계산하세요.`.replace(`${g.q}를`, j(g.q, '을/를')).replace(`기호 ${O.sym}를`, `기호 ${O.sym}를`),
        answer: FA(g.v),
        patterns: pats(g.v, g.bad),
        hints: ['약속에 나온 "가"와 "나" 자리에 수를 그대로 넣어요.', g.steps[0], g.steps.slice(1).join(' → ') || `= ${M(g.v)}`],
        solution: g.steps,
        key: `${sub}-think-op|${g.q}`,
        data: { want: g.w },
      };
    },
    verify: vWant,
  }));

  // u1s2: 두 나눗셈의 몫이 같도록
  const t2eq = B({
    id: 'u1s2-think-eq', sub: 'u1s2', styleName: '논리·추론',
    build(r) {
      const a = r.int(1, 8), b = r.int(a + 1, 9), ans = r.int(2, 9), k = r.int(2, 6);
      if (F.gcd(a, b) !== 1 || ans === k) return null;
      const cd = fr(a * k, b * ans);
      if (cd.n >= cd.d || (cd.n === a && cd.d === b)) return null;
      const c = cd.n, d = cd.d;
      return {
        text: `두 나눗셈의 몫이 같아요. □ 안에 알맞은 자연수를 구하세요.\n⟪${a}/${b}⟫ ÷ □ = ⟪${c}/${d}⟫ ÷ ${k}`,
        answer: NA(ans),
        patterns: [{ value: String(k), cause: 'concept', msg: '나누어지는 수가 다르니 나누는 수도 달라요.' }].filter((pt) => pt.value !== String(ans)),
        hints: ['오른쪽 몫을 먼저 구해요.', `⟪${c}/${d}⟫ ÷ ${k} = ${M(fr(c, d * k))} → ⟪${a}/${b}⟫ ÷ □ = ${M(fr(c, d * k))}`, `⟪${a}/${b}⟫ ÷ □ = ⟪${a}/${b} × □⟫이 ${M(fr(c, d * k))}과 같아지는 □를 찾아요. □ = ${ans}`.replace(`⟪${a}/${b} × □⟫이 ${M(fr(c, d * k))}과`, `${M(fr(c, d * k))}과`).replace(`${M(fr(c, d * k))}과 같아지는`, `${j(M(fr(c, d * k)), '와/과')} 같아지는`)],
        solution: [`⟪${c}/${d}⟫ ÷ ${k} = ${M(fr(c, d * k))}`, `⟪${a}/${b}⟫ ÷ ${ans} = ${M(fr(a, b * ans))}`, `□ = ${ans}`],
        key: `u1s2-think-eq|${a}|${b}|${c}|${d}|${k}`,
        data: { want: ans, a, b, c, d, k },
      };
    },
    verify(p) { const { a, b, c, d, k } = p.data; return close(a / b / Number(p.answer.value), c / d / k); },
  });

  // u1s3: ○ 안에 ×, ÷ 넣기
  const t3ops = B({
    id: 'u1s3-think-ops', sub: 'u1s3', styleName: '식 만들기',
    build(r) {
      const x = U.prop(r, 2, 9), a = r.int(2, 6), b = r.int(2, 6);
      if (a === b) return null;
      const combos = [['×', '×'], ['×', '÷'], ['÷', '×'], ['÷', '÷']];
      const calc = (c) => { let v = val(x); v = c[0] === '×' ? F.mul(v, a) : F.mul(v, fr(1, a)); v = c[1] === '×' ? F.mul(v, b) : F.mul(v, fr(1, b)); return v; };
      const vals = combos.map(calc);
      const i = r.int(1, 3); // 곱하기만 있는 식은 빼기
      const target = vals[i];
      if (vals.filter((v) => F.eq(v, target)).length !== 1 || !okF(target)) return null;
      const opts = combos.map((c, ci) => ({ text: `${show(x)} ${c[0]} ${a} ${c[1]} ${b}`, correct: ci === i, ...(ci === i ? {} : { pattern: { cause: 'calc', msg: `이 식의 값은 ${M(vals[ci])}이에요.` } }) }));
      return {
        text: `계산 결과가 ${M(target)}이 되도록 ○ 안에 × 또는 ÷를 알맞게 넣은 식을 고르세요.\n${show(x)} ○ ${a} ○ ${b} = ${M(target)}`.replace(`${M(target)}이 되도록`, `${j(M(target), '이/가')} 되도록`),
        answer: { type: 'choice', options: opts },
        keepOrder: true,
        hints: ['결과가 처음 수보다 큰지 작은지 먼저 봐요.', `÷ (자연수) = × (1/자연수)로 바꾸면 결과의 분모·분자를 비교할 수 있어요. ${M(target)} ÷ ${show(x)}를 생각해 봐요.`, `${show(x)} ${combos[i][0]} ${a} ${combos[i][1]} ${b} = ${M(target)}`],
        solution: [`${show(x)} ${combos[i][0]} ${a} ${combos[i][1]} ${b} = ${M(target)}`],
        key: `u1s3-think-ops|${show(x)}|${a}|${b}|${i}`,
        data: { x, a, b, want: F.toNumber(target) },
      };
    },
    verify(p) {
      const { x, a, b, want } = p.data;
      return p.answer.options.every((o) => {
        const t = o.text.split(' ');
        let v = fnum(x); v = t[t.length - 4] === '×' ? v * a : v / a; v = t[t.length - 2] === '×' ? v * b : v / b;
        return close(v, want) === o.correct;
      });
    },
  });

  // u1s4: 몫이 자연수가 되는 대분수
  const t4nat = B({
    id: 'u1s4-think-nat', sub: 'u1s4', styleName: '경우의 수',
    build(r) {
      const d = r.int(2, 7), n = r.int(1, d - 1), k = r.int(2, 7);
      if (F.gcd(n, d) !== 1) return null;
      const ok = [];
      for (let w = 1; w <= 9; w++) if ((w * d + n) % k === 0) ok.push(w);
      if (!ok.length || ok.length === 9) return null;
      return {
        text: `□⟪${n}/${d}⟫ ÷ ${j(String(k), '을/를')} 계산하려고 대분수를 가분수로 바꾸었더니, 분자가 ${j(String(k), '으로/로')} 나누어떨어졌어요. □ 안에 들어갈 수 있는 수를 1부터 9까지에서 찾으면 모두 몇 개인가요?`,
        answer: NA(ok.length, '개'),
        patterns: [],
        hints: [`□⟪${n}/${d}⟫을 가분수로 바꾸면 분모는 ${d}, 분자는 (□ × ${d} + ${n})이에요.`, `□ × ${d} + ${n}이 ${k}의 배수가 되는 □를 1부터 하나씩 넣어 찾아요.`, `들어갈 수 있는 수: ${ok.join(', ')} → ${ok.length}개`],
        solution: [`조건: □ × ${d} + ${n}이 ${k}의 배수`, `들어갈 수 있는 수: ${ok.join(', ')}`, `개수 = ${ok.length}`],
        key: `u1s4-think-nat|${n}|${d}|${k}`,
        data: { n, d, k },
      };
    },
    verify(p) { const { n, d, k } = p.data; let c = 0; for (let w = 1; w <= 9; w++) if (((w * d + n) / k) % 1 === 0) c++; return Number(p.answer.value) === c; },
  });

  M5.addTemplates([
    s1gt, s1expr, s1times, s1cmp, s1two, s1diff, s1left, s1sum,
    s2unit, s2equiv, s2poly, s2cmp, s2part, s2back, s2wrong, s2range, s2left,
    s3cancel, s3mix, s3story, s3think, s3max, s3cards, s3back,
    s4first, s4cmp, s4sum, s4area, s4box, s4wrong, s4range, s4days,
    t1group, t2fold, t3who, t4split, ...opTpls, t2eq, t3ops, t4nat,
    top1, top2, top3, top4, top5, top6, top7, top8,
  ]);

  // ---------- 원래 있던 틀의 단계 정하기 ----------
  //   기본 계산·객관식 → 기본, 문장제·□ 구하기·도형 → 응용, 예전 최상위의 쉬운 꼴 → 심화로 옮김
  const TIERS = {
    'u1s1-basic': [1], 'u1s1-units': [1], 'u1s1-share': [1], 'u1s1-blank': [2],
    'u1s2-basic': [1], 'u1s2-story': [1, 2], 'u1s2-area': [2], 'u1s2-choice': [1],
    'u1s3-basic': [1], 'u1s3-express': [1], 'u1s3-blank': [1, 2], 'u1s3-choice': [1],
    'u1s4-basic': [1], 'u1s4-story': [1, 2], 'u1s4-perim': [2], 'u1s4-back': [2], 'u1s4-choice': [1],
  };
  // 계산 결과 고르기는 사고력이 아니라 기본 문제로
  const TO_A = ['u1s2-choice', 'u1s3-choice', 'u1s4-choice'];
  // 예전 최상위 중 한두 단계짜리는 심화로
  const TOP_TO_DEEP = ['u1s2-top-square', 'u1s2-top-speed', 'u1s4-top-shape', 'u1s4-top-rice', 'u1s3-top-chain'];
  for (const t of M5.templates) {
    if (t.unit !== 1) continue;
    if (TO_A.includes(t.id)) { t.style = 'A'; t.styleName = '계산 결과 고르기'; }
    if (TOP_TO_DEEP.includes(t.id)) {
      // 심화에서는 예전 대표 문제(한 단계)는 빼고 두 단계 이상인 꼴만
      const b0 = t.build;
      t.build = (r, lv) => b0(r, lv, r.pick([2, 3]));
      delete t.tier; t.levels = [1, 4]; t.tiers = [3]; t.styleName = t.styleName.replace(/^최상위: /, '');
    }
    if (TIERS[t.id]) t.tiers = TIERS[t.id];
  }
})();
