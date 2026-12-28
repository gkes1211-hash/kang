// 5학년 2학기 2단원 분수의 곱셈 — 단계별 문제 더하기 (📘 기본 → 응용 → 심화, 🏔️ 최상위)
//   tiers: [1] 기본 = 계산 한 번, [2] 응용 = 생활 속·두 단계, [3] 심화 = 거꾸로·범위·여러 단계
//   verify는 소수 Number 계산이나 하나씩 넣어 보기로 정답을 다시 확인한다.
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const F = M5.frac, T = M5.text, W = M5.words;
  const j = T.j, n = T.num;
  const K = F.key, M = F.mk;
  const form = M5.topForm;
  const close = (a, b) => Math.abs(a - b) < 1e-9;
  const fv = (v) => F.toNumber(v);
  const NA = (v, unit) => (unit ? { type: 'num', value: String(v), unit } : { type: 'num', value: String(v) });
  const FA = (f, unit) => (unit ? { type: 'frac', value: K(f), unit } : { type: 'frac', value: K(f) });
  const pats = (ans, list) => {
    const seen = new Set([String(ans)]);
    return list.filter((pt) => {
      const v = Number(pt.value);
      if (!Number.isFinite(v) || v <= 0 || !Number.isInteger(v * 1000)) return false;
      const s = String(v);
      if (seen.has(s)) return false;
      seen.add(s); pt.value = s; return true;
    });
  };
  const fpats = (ans, list) => {
    const seen = new Set([K(ans)]);
    return list.filter((pt) => {
      let f;
      try { f = F.parse(pt.value); } catch (e) { return false; }
      if (!f || f.n <= 0 || f.d > 100 || f.n / f.d >= 500) return false;
      const k = K(f);
      if (seen.has(k)) return false;
      seen.add(k); pt.value = k; return true;
    });
  };
  const A = (o) => Object.assign({ unit: 2, style: 'A', levels: [1, 4] }, o);
  const TOP = (o) => Object.assign({ unit: 2, style: 'A', levels: [4, 4], tier: 'top' }, o);
  const who = (r) => r.pick(W.names);
  const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
  // 진분수·대분수 만들기
  const prop = (r, d1, d2) => { for (;;) { const d = r.int(d1, d2), m = r.int(1, d - 1); if (F.gcd(m, d) === 1) return F.make(m, d); } };
  const mixd = (r, w1, w2, d1, d2) => F.add(r.int(w1, w2), prop(r, d1, d2));
  // 가분수로 바꾼 꼴 (풀이용)
  const imp = (f) => { f = F.parse(f); return f.d === 1 ? String(f.n) : `⟪${f.n}/${f.d}⟫`; };
  const okF = (f, maxD = 100) => { f = F.parse(f); return f.n > 0 && f.d <= maxD && f.n / f.d < 500; };

  const list = [];

  // ======================================================================
  // u2s1 (분수)×(자연수)
  // ======================================================================
  // 응용·심화: 매일 □시간씩 → 모두 몇 분
  const ROUT = [['책을 읽었어요', '책을 읽은'], ['운동을 했어요', '운동을 한'], ['피아노를 연습했어요', '피아노를 연습한'], ['줄넘기를 했어요', '줄넘기를 한']];
  list.push(A({
    id: 'u2s1-time', sub: 'u2s1', tiers: [2, 3], styleName: '시간을 분으로',
    build(r, lv) {
      const d = r.pick(lv <= 2 ? [2, 3, 4, 5, 6] : [3, 4, 5, 6, 10, 12, 15]);
      const a = lv >= 4 ? F.add(1, prop(r, d, d)) : prop(r, d, d);
      if (F.parse(a).d !== d) return null;
      const weeks = lv >= 3 && r.chance(0.6);
      const days = weeks ? 7 * r.int(1, 3) : r.int(3, 9);
      const hours = F.mul(a, days), ans = F.mul(hours, 60);
      if (!F.isInt(ans)) return null;
      const [act, act2] = r.pick(ROUT);
      const nm = who(r);
      return {
        text: `${j(nm, '은/는')} 하루에 ${M(a)}시간씩 ${weeks ? `${days / 7}주일` : `${days}일`} 동안 ${act}. ${nm}${j(nm, '이/가').slice(nm.length)} ${act2} 시간은 모두 몇 분인가요?`,
        answer: NA(K(ans), '분'),
        patterns: pats(K(ans), [
          { value: fv(F.mul(a, 60)), cause: 'condition', msg: `하루 동안만 구했어요. ${weeks ? `${days / 7}주일은 ${days}일` : `${days}일`} 동안이에요.` },
          { value: fv(hours), cause: 'condition', msg: '시간으로 구했어요. 1시간 = 60분이니까 60을 곱해 분으로 바꿔요.' },
          ...(weeks ? [{ value: fv(F.mul(a, days / 7, 60)), cause: 'concept', msg: `1주일은 7일이에요. ${days / 7}주일은 ${days}일이에요.` }] : []),
          { value: fv(F.mul(a, days, 100)), cause: 'concept', msg: '1시간은 100분이 아니라 60분이에요.' },
        ]),
        hints: [
          `${weeks ? `${days / 7}주일은 ${days}일이에요. ` : ''}먼저 모두 몇 시간인지 구해요: ${M(a)} × ${days}`,
          `${M(a)} × ${days} = ${M(hours)}(시간)`,
          `1시간 = 60분 → ${M(hours)} × 60 = ${K(ans)}(분)`,
        ],
        solution: [`모두 = ${M(a)} × ${days} = ${M(hours)}(시간)`, `분으로 바꾸기 = ${M(hours)} × 60 = ${K(ans)}(분)`],
        key: `u2s1-time|${K(a)}|${days}|${weeks}`,
        data: { a: K(a), days },
      };
    },
    verify(p) { return close(fv(p.data.a) * p.data.days * 60, Number(p.answer.value)); },
  }));

  // 응용·심화: 정다각형의 둘레 / 둘레로 이어 붙이기
  const POLY = [[3, '정삼각형'], [4, '정사각형'], [5, '정오각형'], [6, '정육각형'], [8, '정팔각형']];
  list.push(A({
    id: 'u2s1-poly', sub: 'u2s1', tiers: [2, 3], styleName: '정다각형의 둘레',
    build(r, lv) {
      const [k, nm] = r.pick(POLY);
      const a = lv <= 2 ? prop(r, 3, 9) : mixd(r, 1, 4, 3, 9);
      if (lv >= 3 && r.chance(0.5)) {
        // 정사각형 c개를 한 줄로 이어 붙인 직사각형의 둘레 = 변 (2c + 2)개
        const c = r.int(2, 5), sides = 2 * c + 2;
        const ans = F.mul(a, sides);
        if (!okF(ans)) return null;
        return {
          text: `한 변의 길이가 ${M(a)} cm인 정사각형 ${c}개를 겹치지 않게 한 줄로 이어 붙여 직사각형을 만들었어요. 만든 직사각형의 둘레는 몇 cm인가요?`,
          answer: FA(ans, 'cm'),
          patterns: fpats(ans, [
            { value: F.mul(a, 4 * c), cause: 'concept', msg: '이어 붙인 곳의 변은 둘레가 아니에요. 바깥쪽 변만 세요.' },
            { value: F.mul(a, 4), cause: 'condition', msg: '정사각형 하나의 둘레예요. 이어 붙인 직사각형의 둘레를 구해요.' },
            { value: F.mul(a, 2 * c), cause: 'calc', msg: `가로는 변 ${c}개, 세로는 변 1개예요. 둘레는 (가로 + 세로) × 2예요.` },
          ]),
          hints: [`직사각형의 가로는 정사각형의 변 ${c}개, 세로는 변 1개예요.`, `둘레 = (${c} + 1) × 2 = ${sides}개의 변`, `${M(a)} × ${sides} = ${imp(F.parse(a))} × ${sides} = ${M(ans)}`],
          solution: [`둘레의 변의 수 = (${c} + 1) × 2 = ${sides}(개)`, `둘레 = ${M(a)} × ${sides} = ${M(ans)}(cm)`],
          key: `u2s1-poly|row|${K(a)}|${c}`,
          data: { a: K(a), sides },
        };
      }
      const ans = F.mul(a, k);
      return {
        text: `한 변의 길이가 ${M(a)} cm인 ${nm}${j(nm, '이/가').slice(nm.length)} 있어요. 이 ${nm}의 둘레는 몇 cm인가요?`,
        answer: FA(ans, 'cm'),
        patterns: fpats(ans, [
          { value: F.make(F.parse(a).n * k, F.parse(a).d * k), cause: 'concept', msg: '분모에는 곱하지 않아요. 분자에만 자연수를 곱해요.' },
          { value: F.mul(a, k === 4 ? 3 : 4), cause: 'condition', msg: `${nm}의 변은 ${k}개예요.` },
        ]),
        hints: [`${nm}${j(nm, '은/는').slice(nm.length)} 변이 ${k}개이고 길이가 모두 같아요.`, `둘레 = (한 변) × ${k}`, `${M(a)} × ${k} = ${M(ans)}`],
        solution: [`둘레 = ${M(a)} × ${k} = ${M(ans)}(cm)`],
        key: `u2s1-poly|${k}|${K(a)}`,
        data: { a: K(a), sides: k },
      };
    },
    verify(p) { return close(fv(p.data.a) * p.data.sides, fv(p.answer.value)); },
  }));

  // 심화: 곱이 자연수가 되는 가장 작은 (두 자리) 수
  list.push(A({
    id: 'u2s1-natural', sub: 'u2s1', tiers: [3], styleName: '곱이 자연수가 되는 수',
    build(r, lv) {
      const d = r.pick([6, 8, 9, 10, 12, 14, 15, 16, 18, 20]), m = r.int(1, d - 1);
      if (F.gcd(m, d) !== 1) return null;
      const f = r.int(0, 2);
      const lo = f === 0 ? 1 : f === 1 ? 10 : 100;
      const ok = range(lo, lo * 10 - 1).filter((x) => (m * x) % d === 0);
      if (!ok.length) return null;
      const ans = f === 2 ? ok[ok.length - 1] : ok[0];
      const what = f === 0 ? '가장 작은 자연수' : f === 1 ? '가장 작은 두 자리 수' : '가장 큰 세 자리 수';
      return {
        text: `${M(F.make(m, d))} × □의 계산 결과가 자연수가 되도록 하려고 해요. □ 안에 들어갈 수 있는 ${j(what, '을/를')} 구하세요.`,
        answer: NA(ans),
        patterns: pats(ans, [
          { value: m, cause: 'concept', msg: '분자와 같은 수를 곱하는 것이 아니라, 분모를 약분해 없앨 수 있는 수를 곱해요.' },
          ...(f > 0 ? [{ value: d, cause: 'condition', msg: `${d}의 배수이면 되지만, ${what}를 찾아야 해요.` }] : []),
          { value: f === 2 ? ok[ok.length - 2] : ok[1], cause: 'condition', msg: `${what}를 찾아요.` },
        ]),
        hints: [`분수 × □가 자연수가 되려면 □가 분모 ${d}와 약분되어 분모가 1이 되어야 해요.`, `${m}과 ${d}는 더 약분되지 않으니까 □는 ${d}의 배수여야 해요.`, `${d}의 배수 중에서 ${what} → ${ans}`],
        solution: [`□는 ${d}의 배수 = ${ok.slice(0, 3).join(', ')}, …`, `${what} = ${ans}`],
        key: `u2s1-natural|${m}/${d}|${f}`,
        data: { m, d, f },
      };
    },
    verify(p) {
      const { m, d, f } = p.data, x = Number(p.answer.value);
      const lo = f === 0 ? 1 : f === 1 ? 10 : 100;
      const isNat = (y) => Number.isInteger(Math.round(((m * y) / d) * 1e6) / 1e6);
      if (!isNat(x) || x < lo || x >= lo * 10) return false;
      return f === 2 ? range(x + 1, lo * 10 - 1).every((y) => !isNat(y)) : range(lo, x - 1).every((y) => !isNat(y));
    },
  }));

  // ======================================================================
  // u2s2 (자연수)×(분수)
  // ======================================================================
  // 심화: 쓰고 남은 돈 (세 단계)
  list.push(A({
    id: 'u2s2-money', sub: 'u2s2', tiers: [3], styleName: '쓰고 남은 양',
    build(r) {
      const d1 = r.pick([3, 4, 5]), d2 = r.pick([2, 3, 4, 5]);
      const a = F.make(r.int(1, d1 - 1), d1), b = F.make(r.int(1, d2 - 1), d2);
      const total = 1000 * r.int(6, 40);
      const used1 = fv(F.mul(total, a)), rest1 = total - used1;
      if (!Number.isInteger(used1) || used1 % 100) return null;
      const used2 = fv(F.mul(rest1, b)), left = rest1 - used2;
      if (!Number.isInteger(used2) || used2 % 100) return null;
      const f = r.int(0, 1);
      const ans = f === 0 ? left : used2;
      const nm = who(r);
      return {
        text: `${j(nm, '은/는')} 용돈 ${n(total)}원 중에서 ${M(a)}만큼 책을 사고, 남은 돈의 ${M(b)}만큼 학용품을 샀어요. ${f === 0 ? '남은 돈은 얼마인가요?' : '학용품을 사는 데 쓴 돈은 얼마인가요?'}`,
        answer: NA(ans, '원'),
        patterns: pats(ans, [
          { value: fv(F.mul(total, b)), cause: 'concept', msg: `학용품은 처음 돈의 ${M(b)}가 아니라 '남은 돈'의 ${M(b)}만큼이에요.` },
          ...(f === 0 ? [{ value: rest1, cause: 'condition', msg: '책을 사고 남은 돈이에요. 학용품을 산 다음 남은 돈을 구해요.' }, { value: used2, cause: 'condition', msg: '학용품 값이에요. 남은 돈을 구해요.' }, { value: total - used1 - fv(F.mul(total, b)), cause: 'concept', msg: `학용품은 남은 돈 ${n(rest1)}원의 ${M(b)}예요.` }]
            : [{ value: left, cause: 'condition', msg: '남은 돈이에요. 학용품 값을 구해요.' }]),
        ]),
        hints: [`책 값 = ${n(total)} × ${M(a)} = ${n(used1)}(원)`, `책을 사고 남은 돈 = ${n(total)} - ${n(used1)} = ${n(rest1)}(원), 학용품 값 = ${n(rest1)} × ${M(b)} = ${n(used2)}(원)`, f === 0 ? `남은 돈 = ${n(rest1)} - ${n(used2)} = ${n(left)}(원)` : `학용품 값 = ${n(used2)}(원)`],
        solution: [`책 값 = ${n(total)} × ${M(a)} = ${n(used1)}(원)`, `남은 돈 = ${n(total)} - ${n(used1)} = ${n(rest1)}(원)`, `학용품 값 = ${n(rest1)} × ${M(b)} = ${n(used2)}(원)`, ...(f === 0 ? [`마지막에 남은 돈 = ${n(rest1)} - ${n(used2)} = ${n(left)}(원)`] : [])],
        key: `u2s2-money|${total}|${K(a)}|${K(b)}|${f}`,
        data: { total, a: K(a), b: K(b), f },
      };
    },
    verify(p) {
      const { total, a, b, f } = p.data;
      const r1 = total * (1 - fv(a)), u2 = r1 * fv(b);
      return close(Number(p.answer.value), f === 0 ? r1 - u2 : u2);
    },
  }));

  // 심화: 어떤 수의 ⟪a⟫가 □일 때, 어떤 수의 ⟪b⟫
  list.push(A({
    id: 'u2s2-whole', sub: 'u2s2', tiers: [3], styleName: '부분으로 전체 구하기',
    build(r) {
      const d1 = r.int(3, 9), m1 = r.int(1, d1 - 1);
      if (F.gcd(m1, d1) !== 1) return null;
      const unit = r.int(2, 12), whole = unit * d1, part = unit * m1;
      const d2 = r.pick([2, 3, 4, 5, 6, 8]), m2 = r.int(1, d2 - 1);
      if (F.gcd(m2, d2) !== 1 || whole % d2 || (m2 === m1 && d2 === d1)) return null;
      const ans = (whole / d2) * m2;
      const C = r.pick([['반 학생', '명'], ['구슬', '개'], ['리본', 'cm'], ['책', '쪽']]);
      return {
        text: `${C[0]} 전체의 ${j(M(F.make(m1, d1)), '은/는')} ${part}${C[1]}예요. ${C[0]} 전체의 ${j(M(F.make(m2, d2)), '은/는')} 몇 ${C[1]}인가요?`.replace(`${part}${C[1]}예요`, `${j(part + C[1], '이에요/예요')}`),
        answer: NA(ans, C[1]),
        patterns: pats(ans, [
          { value: part * m2 / d2, cause: 'concept', msg: `${part}${C[1]}는 전체가 아니라 전체의 ${M(F.make(m1, d1))}예요. 먼저 전체를 구해요.` },
          { value: whole, cause: 'condition', msg: `전체는 ${whole}${C[1]}예요. 전체의 ${M(F.make(m2, d2))}를 구해요.` },
          { value: unit * m2, cause: 'calc', msg: `전체의 ⟪1/${d1}⟫과 ⟪1/${d2}⟫은 달라요. 전체를 먼저 구해요.` },
        ]),
        hints: [`전체의 ${M(F.make(m1, d1))}가 ${part}이니까 전체의 ⟪1/${d1}⟫은 ${part} ÷ ${m1} = ${unit}이에요.`, `전체 = ${unit} × ${d1} = ${whole}`, `전체의 ${M(F.make(m2, d2))} = ${whole} × ${M(F.make(m2, d2))} = ${ans}`],
        solution: [`전체의 ⟪1/${d1}⟫ = ${part} ÷ ${m1} = ${unit}`, `전체 = ${unit} × ${d1} = ${whole}(${C[1]})`, `전체의 ${M(F.make(m2, d2))} = ${whole} × ${M(F.make(m2, d2))} = ${ans}(${C[1]})`],
        key: `u2s2-whole|${m1}/${d1}|${part}|${m2}/${d2}`,
        data: { m1, d1, part, m2, d2 },
      };
    },
    verify(p) {
      const { m1, d1, part, m2, d2 } = p.data;
      for (let w = 1; w <= 1000; w++) if (close((w * m1) / d1, part)) return close((w * m2) / d2, Number(p.answer.value));
      return false;
    },
  }));

  // 응용·심화: 하루의 몇 분의 몇 → 시간·분
  list.push(A({
    id: 'u2s2-day', sub: 'u2s2', tiers: [2, 3], styleName: '하루·1시간의 몇 분의 몇',
    build(r, lv) {
      if (lv <= 2) {
        const d = r.pick([3, 4, 5, 6, 10, 12, 15, 20, 30]), m = r.int(1, d - 1);
        if (F.gcd(m, d) !== 1) return null;
        const ans = (60 / d) * m;
        return {
          text: `1시간의 ${j(M(F.make(m, d)), '은/는')} 몇 분인가요?`,
          answer: NA(ans, '분'),
          patterns: pats(ans, [{ value: (100 / d) * m, cause: 'concept', msg: '1시간은 60분이에요.' }, { value: 60 / d, cause: 'condition', msg: `⟪1/${d}⟫만 구했어요. ${m}배를 해요.` }]),
          hints: ['1시간 = 60분', `60 × ${M(F.make(m, d))}`, `60 ÷ ${d} × ${m} = ${ans}`],
          solution: [`60 × ${M(F.make(m, d))} = ${ans}(분)`],
          key: `u2s2-day|h|${m}/${d}`,
          data: { tot: 60, fr: [[m, d]], f: 0 },
        };
      }
      // 하루 중 잠 ⟪a⟫, 학교 ⟪b⟫ → 남은 시간
      const a = r.pick([[1, 3], [3, 8], [1, 4], [5, 12], [7, 24]]), b = r.pick([[1, 4], [1, 6], [1, 8], [1, 3], [5, 24]]);
      const s1 = (24 / a[1]) * a[0], s2 = (24 / b[1]) * b[0];
      if (s1 + s2 >= 22 || (a[0] === b[0] && a[1] === b[1])) return null;
      const f = r.int(0, 1);
      const ans = f === 0 ? 24 - s1 - s2 : (24 - s1 - s2) * 60;
      return {
        text: `${j(who(r), '은/는')} 하루의 ${M(F.make(...a))}만큼 잠을 자고, 하루의 ${M(F.make(...b))}만큼 학교에서 지내요. 잠자는 시간과 학교에 있는 시간을 빼고 남은 시간은 하루에 몇 ${f === 0 ? '시간' : '분'}인가요?`,
        answer: NA(ans, f === 0 ? '시간' : '분'),
        patterns: pats(ans, [
          { value: f === 0 ? s1 + s2 : (s1 + s2) * 60, cause: 'condition', msg: '잠과 학교 시간의 합이에요. 하루 24시간에서 빼요.' },
          { value: f === 0 ? 100 - s1 - s2 : (100 - s1 - s2) * 60, cause: 'concept', msg: '하루는 24시간이에요.' },
          ...(f === 1 ? [{ value: 24 - s1 - s2, cause: 'condition', msg: '시간으로 구했어요. 분으로 바꿔요 (× 60).' }] : []),
        ]),
        hints: ['하루 = 24시간', `잠 = 24 × ${M(F.make(...a))} = ${s1}(시간), 학교 = 24 × ${M(F.make(...b))} = ${s2}(시간)`, `남은 시간 = 24 - ${s1} - ${s2} = ${24 - s1 - s2}(시간)${f === 1 ? ` = ${ans}분` : ''}`],
        solution: [`잠 = 24 × ${M(F.make(...a))} = ${s1}(시간)`, `학교 = 24 × ${M(F.make(...b))} = ${s2}(시간)`, `남은 시간 = 24 - ${s1} - ${s2} = ${24 - s1 - s2}(시간)`, ...(f === 1 ? [`분으로 = ${24 - s1 - s2} × 60 = ${ans}(분)`] : [])],
        key: `u2s2-day|d|${a}|${b}|${f}`,
        data: { tot: 24, fr: [a, b], f, rest: true },
      };
    },
    verify(p) {
      const { tot, fr, f, rest } = p.data;
      if (!rest) return close((tot * fr[0][0]) / fr[0][1], Number(p.answer.value));
      const h = tot - fr.reduce((s, [m, d]) => s + (tot * m) / d, 0);
      return close(f === 0 ? h : h * 60, Number(p.answer.value));
    },
  }));

  // ======================================================================
  // u2s3 진분수의 곱셈
  // ======================================================================
  // 심화: 전체의 몇 분의 몇 (나머지·아닌 것)
  const GRP = [
    { all: '반 학생', a: '여학생', b: '안경을 쓴 여학생', bn: '안경을 쓰지 않은 여학생' },
    { all: '도서관의 책', a: '동화책', b: '외국 동화책', bn: '외국 동화책이 아닌 동화책' },
    { all: '밭', a: '채소를 심은 부분', b: '배추를 심은 부분', bn: '채소를 심은 부분 중에서 배추를 심지 않은 부분' },
    { all: '과수원의 나무', a: '사과나무', b: '올해 처음 열매를 맺은 사과나무', bn: '올해 처음 열매를 맺지 않은 사과나무' },
  ];
  list.push(A({
    id: 'u2s3-notpart', sub: 'u2s3', tiers: [3], styleName: '전체의 몇 분의 몇 (나머지)',
    build(r) {
      const c = r.pick(GRP);
      const a = prop(r, 3, 9), b = prop(r, 2, 8);
      const f = r.int(0, 1);
      const ab = F.mul(a, b), anb = F.mul(a, F.sub(1, b));
      const ans = f === 0 ? anb : F.sub(1, ab);
      if (!okF(ans) || F.cmp(ans, 1) >= 0) return null;
      const wa = c.a;
      const ask = f === 0 ? c.bn : `${j(c.b, '을/를')} 뺀 나머지`;
      return {
        text: `${c.all} 전체의 ${j(M(a), '은/는')} ${j(wa, '이에요/예요')}. ${wa}의 ${j(M(b), '은/는')} ${j(c.b, '이에요/예요')}. ${j(ask, '은/는')} ${c.all} 전체의 몇 분의 몇인가요?`,
        answer: FA(ans),
        patterns: fpats(ans, [
          { value: ab, cause: 'condition', msg: f === 0 ? `'${c.b}' 쪽을 구했어요. '아닌' 쪽은 ${wa}의 (1 - ${M(b)})예요.` : `'${c.b}' 쪽을 구했어요. 전체(1)에서 빼요.` },
          { value: F.sub(1, b), cause: 'concept', msg: `${wa}의 몇 분의 몇이 아니라 전체의 몇 분의 몇을 구해요. ${M(a)}를 곱해요.` },
          ...(f === 1 ? [{ value: anb, cause: 'condition', msg: `${wa}${j(wa, '이/가').slice(wa.length)} 아닌 것도 나머지에 들어가요.` }] : [{ value: F.sub(1, ab), cause: 'condition', msg: `${wa} 중에서만 구해요.` }]),
        ]),
        hints: [
          `${c.b} = 전체의 ${M(a)} × ${M(b)} = ${M(ab)}`,
          f === 0 ? `${c.bn} = ${wa}의 (1 - ${M(b)}) = ${wa}의 ${M(F.sub(1, b))}` : `나머지 = 1 - ${M(ab)}`,
          f === 0 ? `${M(a)} × ${M(F.sub(1, b))} = ${M(ans)}` : `1 - ${M(ab)} = ${M(ans)}`,
        ],
        solution: f === 0 ? [`${wa} 중 아닌 쪽 = 1 - ${M(b)} = ${M(F.sub(1, b))}`, `전체의 = ${M(a)} × ${M(F.sub(1, b))} = ${M(ans)}`] : [`${c.b} = ${M(a)} × ${M(b)} = ${M(ab)}`, `나머지 = 1 - ${M(ab)} = ${M(ans)}`],
        key: `u2s3-notpart|${c.all}|${K(a)}|${K(b)}|${f}`,
        data: { a: K(a), b: K(b), f },
      };
    },
    verify(p) {
      const { a, b, f } = p.data;
      return close(fv(p.answer.value), f === 0 ? fv(a) * (1 - fv(b)) : 1 - fv(a) * fv(b));
    },
  }));

  // 심화: 단위분수의 곱 사이에 들어갈 □의 개수
  list.push(A({
    id: 'u2s3-between', sub: 'u2s3', tiers: [3], styleName: '단위분수의 곱과 범위',
    build(r) {
      const a = r.int(2, 9), lo = r.int(10, 40), hi = lo + r.int(15, 45);
      const ok = range(1, 200).filter((x) => a * x > lo && a * x < hi);
      if (ok.length < 2) return null;
      const f = r.int(0, 1);
      const ans = f === 0 ? ok.length : ok[ok.length - 1];
      const wrongDir = range(1, 200).filter((x) => x > lo / a && x < hi / a).length;
      return {
        text: `⟪1/${hi}⟫ < ⟪1/${a}⟫ × ⟪1/□⟫ < ⟪1/${lo}⟫\n□ 안에 들어갈 수 있는 자연수 ${f === 0 ? '는 모두 몇 개인가요?' : '중에서 가장 큰 수를 구하세요.'}`.replace('자연수 는', '자연수는'),
        answer: NA(ans, f === 0 ? '개' : ''),
        patterns: pats(ans, f === 0 ? [
          { value: range(1, 200).filter((x) => a * x >= lo && a * x <= hi).length, cause: 'concept', msg: '<는 같을 때가 들어가지 않아요. 경계에서 같아지는 수는 빼요.' },
          { value: hi - lo - 1, cause: 'condition', msg: `⟪1/${a}⟫ × ⟪1/□⟫는 분모가 ${a} × □인 단위분수예요. ${a} × □가 ${lo}와 ${hi} 사이에 있어야 해요.` },
        ] : [
          { value: Math.floor(hi / a), cause: 'concept', msg: `${a} × □가 ${j(hi, '과/와')} 같으면 안 돼요 (<).` },
          { value: ok[0], cause: 'condition', msg: '가장 작은 수예요. 가장 큰 수를 구해요.' },
        ]).concat(wrongDir !== ok.length && f === 0 ? [] : []),
        hints: [`⟪1/${a}⟫ × ⟪1/□⟫는 분모가 ${a} × □인 단위분수예요. 단위분수는 분모가 클수록 작아요.`, `그래서 ${lo} < ${a} × □ < ${hi}이어야 해요.`, `□ = ${ok.join(', ')}${f === 0 ? ` → ${ok.length}개` : ` → 가장 큰 수 ${ans}`}`],
        solution: [`${lo} < ${a} × □ < ${hi}`, `□ = ${ok.join(', ')}`, f === 0 ? `개수 = ${ok.length}(개)` : `가장 큰 수 = ${ans}`],
        key: `u2s3-between|${a}|${lo}|${hi}|${f}`,
        data: { a, lo, hi, f },
      };
    },
    verify(p) {
      const { a, lo, hi, f } = p.data;
      const ok = [];
      for (let x = 1; x <= 300; x++) { const v = 1 / (a * x); if (v > 1 / hi + 1e-12 && v < 1 / lo - 1e-12) ok.push(x); }
      return Number(p.answer.value) === (f === 0 ? ok.length : ok[ok.length - 1]);
    },
  }));

  // ======================================================================
  // u2s4 (대분수)×(대분수)
  // ======================================================================
  // 응용·심화: 1분에 □ L씩 □분 / 세로는 가로의 □배
  list.push(A({
    id: 'u2s4-rate', sub: 'u2s4', tiers: [2, 3], styleName: '생활 속 대분수 곱셈',
    build(r, lv) {
      if (lv >= 3 && r.chance(0.6)) {
        const w = mixd(r, 1, 4, 2, 6), t = mixd(r, 1, 2, 2, 5);
        const h = F.mul(w, t), ans = F.mul(w, h);
        if (!okF(h) || !okF(ans)) return null;
        return {
          text: `직사각형 모양 꽃밭의 가로는 ${M(w)} m이고, 세로는 가로의 ${M(t)}배예요. 꽃밭의 넓이는 몇 m²인가요?`,
          answer: FA(ans, 'm²'),
          patterns: fpats(ans, [
            { value: h, cause: 'condition', msg: '세로의 길이예요. 넓이 = 가로 × 세로를 구해요.' },
            { value: F.mul(w, t), cause: 'condition', msg: '세로를 구한 다음 넓이를 구해요.' },
            { value: F.mul(F.add(Math.floor(fv(w)), Math.floor(fv(h))), 1), cause: 'concept', msg: '대분수는 가분수로 바꾼 다음 곱해요.' },
          ]),
          hints: [`세로 = 가로 × ${M(t)} = ${M(w)} × ${M(t)}`, `세로 = ${imp(w)} × ${imp(t)} = ${M(h)}(m)`, `넓이 = ${M(w)} × ${M(h)} = ${M(ans)}(m²)`],
          solution: [`세로 = ${M(w)} × ${M(t)} = ${M(h)}(m)`, `넓이 = ${M(w)} × ${M(h)} = ${M(ans)}(m²)`],
          key: `u2s4-rate|area|${K(w)}|${K(t)}`,
          data: { xs: [K(w), K(w), K(t)] },
        };
      }
      const C = r.pick([
        { q: (a, b) => `수도꼭지에서 1분에 ${M(a)} L씩 물이 나와요. ${M(b)}분 동안 받은 물은 몇 L인가요?`, u: 'L' },
        { q: (a, b) => `1 m의 무게가 ${M(a)} kg인 철근이 있어요. 이 철근 ${M(b)} m의 무게는 몇 kg인가요?`, u: 'kg' },
        { q: (a, b) => `한 시간에 ${M(a)} km를 걷는 빠르기로 ${M(b)}시간 동안 걸었어요. 걸은 거리는 몇 km인가요?`, u: 'km' },
        { q: (a, b) => `1 m²의 벽을 칠하는 데 페인트가 ${M(a)} L 들어요. ${M(b)} m²의 벽을 칠하려면 페인트가 몇 L 필요한가요?`, u: 'L' },
      ]);
      const a = mixd(r, 1, 4, 2, 7), b = mixd(r, 1, 3, 2, 6), ans = F.mul(a, b);
      if (!okF(ans)) return null;
      const pa = F.parts(a), pb = F.parts(b);
      return {
        text: C.q(a, b),
        answer: FA(ans, C.u),
        patterns: fpats(ans, [
          { value: F.add(pa.w * pb.w, F.mul(F.make(pa.n, pa.d), F.make(pb.n, pb.d))), cause: 'concept', msg: '자연수끼리, 분수끼리 따로 곱하면 안 돼요. 가분수로 바꾼 다음 곱해요.' },
          { value: F.add(a, b), cause: 'concept', msg: '더하지 말고 곱해요.' },
        ]),
        hints: ['(1만큼의 양) × (얼마만큼)으로 곱셈식을 세워요.', `${M(a)} × ${M(b)} = ${imp(a)} × ${imp(b)}`, `계산하면 ${M(ans)}(${C.u})예요.`],
        solution: [`식 = ${M(a)} × ${M(b)}`, `= ${imp(a)} × ${imp(b)} = ${M(ans)}(${C.u})`],
        key: `u2s4-rate|${K(a)}|${K(b)}`,
        data: { xs: [K(a), K(b)] },
      };
    },
    verify(p) { return close(p.data.xs.reduce((s, x) => s * fv(x), 1), fv(p.answer.value)); },
  }));

  // 응용·심화: 대분수의 곱보다 작은(사이) 자연수
  list.push(A({
    id: 'u2s4-box', sub: 'u2s4', tiers: [2, 3], styleName: '곱의 크기와 자연수',
    build(r, lv) {
      const a = mixd(r, 1, 3, 2, 6), b = mixd(r, 1, 3, 2, 6), P = F.mul(a, b);
      if (F.isInt(P)) return null;
      if (lv <= 2) {
        const ans = Math.floor(fv(P));
        return {
          text: `□ 안에 들어갈 수 있는 자연수는 모두 몇 개인가요?\n□ < ${M(a)} × ${M(b)}`,
          answer: NA(ans, '개'),
          patterns: pats(ans, [
            { value: F.parts(a).w * F.parts(b).w, cause: 'concept', msg: '자연수 부분끼리만 곱하면 안 돼요. 가분수로 바꾸어 정확히 곱해요.' },
            { value: ans + 1, cause: 'concept', msg: `${M(P)}보다 작은 자연수는 ${ans}까지예요.` },
          ]),
          hints: [`먼저 ${M(a)} × ${M(b)}를 계산해요.`, `${imp(a)} × ${imp(b)} = ${M(P)}`, `${M(P)}보다 작은 자연수: 1부터 ${ans}까지 → ${ans}개`],
          solution: [`${M(a)} × ${M(b)} = ${M(P)}`, `□ = 1, 2, …, ${ans} → ${ans}(개)`],
          key: `u2s4-box|1|${K(a)}|${K(b)}`,
          data: { lo: null, hi: [K(a), K(b)] },
        };
      }
      const c = mixd(r, 1, 2, 2, 5), d = F.add(1, prop(r, 2, 5)), Q = F.mul(c, d);
      if (F.cmp(Q, P) >= 0 || F.isInt(Q) || Math.floor(fv(P)) - Math.floor(fv(Q)) < 2) return null;
      const ok = range(1, 200).filter((x) => x > fv(Q) && x < fv(P));
      const ans = ok.length;
      return {
        text: `□ 안에 들어갈 수 있는 자연수는 모두 몇 개인가요?\n${M(c)} × ${M(d)} < □ < ${M(a)} × ${M(b)}`,
        answer: NA(ans, '개'),
        patterns: pats(ans, [
          { value: ans + 1, cause: 'calc', msg: `양쪽 곱을 다시 계산해 봐요: ${M(Q)}와 ${M(P)}` },
          { value: Math.floor(fv(P)), cause: 'condition', msg: `□는 ${M(Q)}보다 커야 해요.` },
          { value: F.parts(a).w * F.parts(b).w - F.parts(c).w * F.parts(d).w - 1, cause: 'concept', msg: '자연수 부분끼리만 곱하면 안 돼요.' },
        ]),
        hints: ['양쪽의 곱을 먼저 각각 계산해요.', `${M(c)} × ${M(d)} = ${M(Q)}, ${M(a)} × ${M(b)} = ${M(P)}`, `${M(Q)}와 ${M(P)} 사이의 자연수: ${ok.join(', ')} → ${ans}개`],
        solution: [`왼쪽 = ${M(c)} × ${M(d)} = ${M(Q)}`, `오른쪽 = ${M(a)} × ${M(b)} = ${M(P)}`, `□ = ${ok.join(', ')} → ${ans}(개)`],
        key: `u2s4-box|3|${K(a)}|${K(b)}|${K(c)}|${K(d)}`,
        data: { lo: [K(c), K(d)], hi: [K(a), K(b)] },
      };
    },
    verify(p) {
      const { lo, hi } = p.data;
      const L = lo ? fv(lo[0]) * fv(lo[1]) : 0, H = fv(hi[0]) * fv(hi[1]);
      let c = 0;
      for (let x = 1; x <= 500; x++) if (x > L + 1e-9 && x < H - 1e-9) c++;
      return c === Number(p.answer.value);
    },
  }));

  // ======================================================================
  // 최상위
  // ======================================================================
  // 하루에 □분씩 늦어지는 시계
  list.push(TOP({
    id: 'u2s1-top-clock', sub: 'u2s1', styleName: '최상위: 늦어지는 시계',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const d = r.pick([2, 3, 4, 5, 6, 10, 12, 15]), m = r.int(1, d - 1);
      if (F.gcd(m, d) !== 1) return null;
      const a = F.add(r.int(1, 3), F.make(m, d));
      const days = f === 0 ? 7 : r.pick([5, 6, 8, 9, 10]);
      const late = F.mul(a, days), sec = fv(F.mul(late, 60));
      if (!Number.isInteger(sec)) return null;
      const mm = Math.floor(sec / 60), ss = sec % 60;
      if (ss === 0) return null;
      return {
        text: `하루에 ${M(a)}분씩 늦어지는 시계가 있어요. 오늘 오전 9시에 이 시계를 정확히 맞추었어요. ${f === 0 ? '일주일 뒤' : `${days}일 뒤`} 오전 9시에 이 시계는 정확한 시각보다 몇 분 몇 초 늦어져 있을까요?`,
        answer: { type: 'pair', labels: ['분', '초'], values: [String(mm), String(ss)] },
        patterns: [
          { value: [String(F.parts(late).w), String(F.parts(late).n)], cause: 'concept', msg: `${M(late)}분에서 분수 부분은 초가 아니에요. 1분 = 60초이니까 ${M(F.make(F.parts(late).n, F.parts(late).d))}분 = ${ss}초예요.` },
          ...(F.parts(a).w * days !== mm ? [{ value: [String(F.parts(a).w * days), String(ss)], cause: 'calc', msg: '분수 부분을 곱한 값이 1분을 넘으면 분으로 올려요.' }] : []),
        ].filter((pt) => !(pt.value[0] === String(mm) && pt.value[1] === String(ss)) && Number(pt.value[1]) > 0),
        hints: [`${f === 0 ? '일주일은 7일이에요. ' : ''}늦어지는 시간 = ${M(a)} × ${days}`, `${M(a)} × ${days} = ${M(late)}(분)`, `${M(late)}분 = ${mm}분 + ${M(F.make(F.parts(late).n, F.parts(late).d))}분 = ${mm}분 ${ss}초`],
        solution: [`늦어지는 시간 = ${M(a)} × ${days} = ${M(late)}(분)`, `분수 부분 = ${M(F.make(F.parts(late).n, F.parts(late).d))} × 60 = ${ss}(초)`, `→ ${mm}분 ${ss}초`],
        key: `u2s1-top-clock|${K(a)}|${days}`,
        data: { a: K(a), days },
      };
    },
    verify(p) {
      const s = Math.round(fv(p.data.a) * p.data.days * 60);
      return Number(p.answer.values[0]) === Math.floor(s / 60) && Number(p.answer.values[1]) === s % 60;
    },
  }));

  // 늘이고 줄인 정사각형의 넓이 차
  list.push(TOP({
    id: 'u2s4-top-resize', sub: 'u2s4', styleName: '최상위: 늘이고 줄인 넓이의 차',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const s = mixd(r, 1, 4, 2, 6), up = F.add(1, prop(r, 2, 5)), dn = prop(r, 2, 6);
      const A0 = F.mul(s, s), A1 = F.mul(s, up, s, dn);
      const ans = f === 0 ? A1 : (F.cmp(A0, A1) > 0 ? F.sub(A0, A1) : F.sub(A1, A0));
      if (F.eq(A0, A1) || !okF(ans) || !okF(A0)) return null;
      const bigger = F.cmp(A1, A0) > 0;
      return {
        text: `한 변의 길이가 ${M(s)} m인 정사각형이 있어요. 가로를 처음 길이의 ${M(up)}배로 늘이고, 세로를 처음 길이의 ${M(dn)}배로 줄여서 직사각형을 만들었어요. ${f === 0 ? '만든 직사각형의 넓이는 몇 m²인가요?' : '만든 직사각형의 넓이는 처음 정사각형의 넓이보다 몇 m² 더 ' + (bigger ? '넓은가요?' : '좁은가요?')}`,
        answer: FA(ans, 'm²'),
        patterns: fpats(ans, [
          { value: F.mul(F.add(s, up), F.mul(s, dn)), cause: 'concept', msg: `${M(up)}배로 늘인다는 건 ${M(up)}을 곱한다는 뜻이에요. 더하지 않아요.` },
          { value: f === 0 ? A0 : A1, cause: 'condition', msg: f === 0 ? '처음 정사각형의 넓이예요.' : '바뀐 직사각형의 넓이예요. 처음 넓이와의 차를 구해요.' },
          { value: F.mul(s, up, dn), cause: 'concept', msg: '넓이는 가로 × 세로예요. 바뀐 가로와 바뀐 세로를 각각 구해 곱해요.' },
        ]),
        hints: [`바뀐 가로 = ${M(s)} × ${M(up)} = ${M(F.mul(s, up))}, 바뀐 세로 = ${M(s)} × ${M(dn)} = ${M(F.mul(s, dn))}`, `직사각형 넓이 = ${M(F.mul(s, up))} × ${M(F.mul(s, dn))} = ${M(A1)}`, f === 0 ? `답: ${M(A1)} m²` : `처음 넓이 = ${M(s)} × ${M(s)} = ${M(A0)} → 차 = ${M(ans)}`],
        solution: [`바뀐 가로 = ${M(s)} × ${M(up)} = ${M(F.mul(s, up))}(m)`, `바뀐 세로 = ${M(s)} × ${M(dn)} = ${M(F.mul(s, dn))}(m)`, `직사각형 넓이 = ${M(A1)}(m²)`, ...(f === 1 ? [`처음 넓이 = ${M(A0)}(m²)`, `차 = ${M(ans)}(m²)`] : [])],
        key: `u2s4-top-resize|${K(s)}|${K(up)}|${K(dn)}|${f}`,
        data: { s: K(s), up: K(up), dn: K(dn), f },
      };
    },
    verify(p) {
      const { s, up, dn, f } = p.data;
      const a0 = fv(s) ** 2, a1 = a0 * fv(up) * fv(dn);
      return close(fv(p.answer.value), f === 0 ? a1 : Math.abs(a1 - a0));
    },
  }));

  M5.addTemplates(list);

  // ---------- 예전 문제 틀에 단계 정하기 ----------
  const TIERS = {
    'u2s1-basic': [1], 'u2s1-life': [1, 2], 'u2s1-essay': [1, 2], 'u2s1-arrow': [2], 'u2s1-box': [2, 3], 'u2s1-wrongop': [2, 3],
    'u2s2-basic': [1], 'u2s2-part': [1, 2], 'u2s2-unit': [1], 'u2s2-rest': [2, 3], 'u2s2-bounce': [2, 3],
    'u2s3-basic': [1], 'u2s3-fix': [1], 'u2s3-grid': [1, 2], 'u2s3-ofpart': [2], 'u2s3-unitbox': [2, 3], 'u2s3-cards': [2, 3],
    'u2s4-basic': [1], 'u2s4-three': [1, 2], 'u2s4-fix': [1, 2], 'u2s4-essay': [1, 2], 'u2s4-area': [2], 'u2s4-arrow': [2], 'u2s4-cards': [2, 3],
  };
  for (const t of M5.templates) if (t.unit === 2 && TIERS[t.id]) t.tiers = TIERS[t.id];
})();
