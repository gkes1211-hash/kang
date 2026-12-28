// 5학년 2학기 4단원 소수의 곱셈 — 응용·심화 문제 종류 더하기 + 🏔️ 최상위 유형 더하기 (2026-12)
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const T = M5.text, D = M5.dec, X = M5.plus;
  const j = T.j, n = T.num;
  const { NA, P, won, who, S, dmul, dadd, dsub, dec } = X;
  const A = X.mkA(4), TOP = X.mkTOP(4);
  const form = M5.topForm;
  const gt = (a, b) => D.cmp(a, b) > 0;
  const places = (x) => D.parse(x).s;
  const REG = { 3: '정삼각형', 4: '정사각형', 5: '정오각형', 6: '정육각형', 8: '정팔각형' };

  // ======================================================================
  // u4s1 (소수)×(자연수)
  const s1perim = A({
    id: 'u4s1-polyperim', sub: 'u4s1', tiers: [2], styleName: '정다각형의 둘레',
    build(r) {
      const k = r.pick([3, 4, 5, 6, 8]), s = dec(r.int(12, 99), r.int(1, 2));
      const want = dmul(s, k);
      return {
        text: `한 변의 길이가 ${s} cm인 ${REG[k]}의 둘레는 몇 cm인가요?`,
        answer: NA(want, 'cm'),
        patterns: P([{ value: dmul(s, 4), cause: 'concept', msg: `${REG[k]}의 변은 ${k}개예요.` }, { value: dmul(s, k * 10), cause: 'calc', msg: '소수점의 위치를 다시 확인해요.' }], want),
        hints: [`${REG[k]}은 변이 ${k}개이고 길이가 모두 같아요.`, `둘레 = ${s} × ${k}`, `${s} × ${k} = ${want}(cm)`],
        solution: [`둘레: ${s} × ${k} = ${want}(cm)`],
        key: `u4s1-polyperim|${k}|${s}`,
        data: { want },
      };
    },
  });

  const s1cmp = A({
    id: 'u4s1-maxmin', sub: 'u4s1', tiers: [3], styleName: '세 곱 중 가장 큰 것과 작은 것',
    build(r) {
      const items = [0, 1, 2].map(() => { const a = dec(r.int(11, 99), r.int(1, 2)), k = r.int(2, 9); return { a, k, v: dmul(a, k) }; });
      const vs = items.map((it) => it.v);
      if (new Set(vs).size < 3) return null;
      const sorted = [...items].sort((x, y) => D.cmp(x.v, y.v));
      const want = dsub(sorted[2].v, sorted[0].v);
      const L = ['㉠', '㉡', '㉢'];
      return {
        text: `${items.map((it, i) => `${L[i]} ${it.a} × ${it.k}`).join(', ')} — 계산 결과가 가장 큰 것과 가장 작은 것의 차는 얼마인가요?`,
        answer: NA(want),
        patterns: P([{ value: dsub(sorted[2].v, sorted[1].v), cause: 'condition', msg: '가장 작은 것과 비교해요.' }, { value: dadd(sorted[2].v, sorted[0].v), cause: 'condition', msg: '합이 아니라 차예요.' }], want),
        hints: ['세 곱을 모두 계산해요.', items.map((it, i) => `${L[i]} ${it.v}`).join(', '), `${sorted[2].v} - ${sorted[0].v} = ${want}`],
        solution: [...items.map((it, i) => `${L[i]}: ${it.a} × ${it.k} = ${it.v}`), `차: ${sorted[2].v} - ${sorted[0].v} = ${want}`],
        key: `u4s1-maxmin|${items.map((it) => it.a + 'x' + it.k).join(',')}`,
        data: { want },
      };
    },
  });

  const s1speed = A({
    id: 'u4s1-perminute', sub: 'u4s1', tiers: [2], styleName: '1분에 가는 거리로 구하기',
    build(r) {
      const a = dec(r.int(15, 95), 2), m = r.int(6, 40);
      const want = dmul(a, m);
      const nm = who(r);
      return {
        text: `${j(nm, '은/는')} 자전거를 타고 1분에 ${a} km씩 가요. 같은 빠르기로 ${m}분 동안 가면 몇 km를 가나요?`,
        answer: NA(want, 'km'),
        patterns: P([{ value: dmul(a, m * 10), cause: 'calc', msg: '소수 두 자리 수와 자연수의 곱은 소수 두 자리까지 나타내요.' }, { value: dadd(a, m), cause: 'concept', msg: '더하지 않고 곱해요.' }], want),
        hints: ['가는 거리 = 1분에 가는 거리 × 걸린 시간(분)', `${a} × ${m}`, `${a} × ${m} = ${want}(km)`],
        solution: [`거리: ${a} × ${m} = ${want}(km)`],
        key: `u4s1-perminute|${a}|${m}`,
        data: { want },
      };
    },
  });

  // u4s2 (자연수)×(소수)
  const s2price = A({
    id: 'u4s2-meatprice', sub: 'u4s2', tiers: [2], styleName: '1 kg의 값으로 무게만큼의 값',
    build(r) {
      const p = r.int(8, 60) * 1000, w = dec(r.int(2, 29), 1);
      const want = Number(dmul(p, w));
      const thing = r.pick(['돼지고기', '소고기', '딸기', '포도', '새우']);
      return {
        text: `${thing} 1 kg의 값이 ${won(p)}이에요. ${thing} ${w} kg의 값은 얼마인가요?`,
        answer: NA(want, '원'),
        patterns: P([{ value: Number(dmul(p, w)) * 10, cause: 'calc', msg: '소수점의 위치를 다시 확인해요.' }, { value: p * Math.floor(Number(w)), cause: 'calc', msg: '소수 부분도 곱해요.' }], want),
        hints: ['값 = 1 kg의 값 × 무게', `${p} × ${w}`, `${p} × ${w} = ${want}(원)`],
        solution: [`값: ${p} × ${w} = ${want}(원)`],
        key: `u4s2-meatprice|${thing}|${p}|${w}`,
        data: { want },
      };
    },
  });

  const s2part = A({
    id: 'u4s2-partof', sub: 'u4s2', tiers: [2], styleName: '전체의 몇 배만큼',
    build(r) {
      const q = r.pick(['0.25', '0.5', '0.75', '0.2', '0.4', '0.6', '0.8', '0.1', '0.3']);
      const N = r.int(2, 12) * 20;
      const want = Number(dmul(N, q));
      const ctx = r.pick([['학교 학생', '명', '안경을 쓴 학생은 전체 학생 수의', '안경을 쓴 학생은 몇 명인가요?'], ['밤', '개', '친구에게 준 밤은 전체의', '친구에게 준 밤은 몇 개인가요?'], ['색종이', '장', '사용한 색종이는 전체의', '사용한 색종이는 몇 장인가요?']]);
      return {
        text: `${ctx[0]} ${N}${ctx[1]} 중에서 ${ctx[2]} ${q}배예요. ${ctx[3]}`,
        answer: NA(want, ctx[1]),
        patterns: P([{ value: N - want, cause: 'condition', msg: '나머지의 수예요.' }, { value: Number(dmul(N, q)) * 10, cause: 'calc', msg: '소수점의 위치를 다시 확인해요.' }], want),
        hints: [`전체의 ${q}배 = ${N} × ${q}`, `${N} × ${q}`, `${N} × ${q} = ${want}(${ctx[1]})`],
        solution: [`${N} × ${q} = ${want}`],
        key: `u4s2-partof|${ctx[0]}|${N}|${q}`,
        data: { want },
      };
    },
  });

  const s2diff = A({
    id: 'u4s2-twotimes', sub: 'u4s2', tiers: [3], styleName: '같은 수의 두 곱의 차',
    build(r) {
      const N = r.int(4, 60) * 5;
      const a = dec(r.int(11, 19) * 5, 2), b = dec(r.int(3, 10) * 5, 2);
      if (!gt(a, b)) return null;
      const pa = dmul(N, a), pb = dmul(N, b), want = dsub(pa, pb);
      return {
        text: `${N}의 ${a}배와 ${N}의 ${b}배의 차는 얼마인가요?`,
        answer: NA(want),
        patterns: P([{ value: dsub(a, b), cause: 'condition', msg: `두 수의 차에 ${N}을 곱해야 해요.` }, { value: dadd(pa, pb), cause: 'condition', msg: '합이 아니라 차예요.' }], want),
        hints: [`${N} × ${a} = ${pa}`, `${N} × ${b} = ${pb}`, `${pa} - ${pb} = ${want} (또는 ${N} × (${a} - ${b}))`],
        solution: [`${N} × ${a} = ${pa}`, `${N} × ${b} = ${pb}`, `차: ${pa} - ${pb} = ${want}`],
        key: `u4s2-twotimes|${N}|${a}|${b}`,
        data: { want },
      };
    },
  });

  const s2conv = A({
    id: 'u4s2-convert', sub: 'u4s2', tiers: [3], styleName: '단위를 바꾸어 더하기',
    build(r) {
      const q1 = r.pick(['0.25', '0.5', '0.75', '0.2', '0.4', '0.1']), q2 = r.pick(['0.3', '0.6', '0.45', '0.8', '0.15', '0.7']);
      const k = r.int(1, 3);
      const x = Number(dmul(60 * k, q1)), y = Number(dmul(1000, q2));
      if (!Number.isInteger(x)) return null;
      return {
        text: `${k}시간의 ${q1}배는 몇 분이고, 1 km의 ${q2}배는 몇 m인지 구하여 두 수를 더하세요.`,
        answer: NA(x + y),
        patterns: P([{ value: Number(dmul(k, q1)) + Number(dmul(1, q2)), cause: 'concept', msg: '시간을 분으로, km를 m로 바꾸어 계산해요.' }, { value: Number(dmul(60, q1)) + y, cause: 'condition', msg: `${k}시간은 ${60 * k}분이에요.` }], x + y),
        hints: [`${k}시간 = ${60 * k}분, 1 km = 1000 m`, `${60 * k} × ${q1} = ${x}, 1000 × ${q2} = ${y}`, `${x} + ${y} = ${x + y}`],
        solution: [`${60 * k} × ${q1} = ${x}(분)`, `1000 × ${q2} = ${y}(m)`, `합: ${x} + ${y} = ${x + y}`],
        key: `u4s2-convert|${k}|${q1}|${q2}`,
        data: { want: x + y },
      };
    },
  });

  // u4s3 (소수)×(소수)
  const s3area = A({
    id: 'u4s3-rectarea', sub: 'u4s3', tiers: [2], styleName: '직사각형의 넓이',
    build(r) {
      const a = dec(r.int(12, 99), 1), b = dec(r.int(11, 89), 1);
      const sq = r.chance(0.3);
      const B = sq ? a : b;
      const want = dmul(a, B);
      return {
        text: sq ? `한 변의 길이가 ${a} m인 정사각형 모양 꽃밭의 넓이는 몇 m²인가요?` : `가로가 ${a} m, 세로가 ${b} m인 직사각형 모양 텃밭의 넓이는 몇 m²인가요?`,
        answer: NA(want, 'm²'),
        patterns: P([{ value: dmul(dadd(a, B), 2), cause: 'concept', msg: '둘레가 아니라 넓이예요.' }, { value: dmul(want, 10), cause: 'calc', msg: '소수 한 자리 수끼리 곱하면 소수 두 자리 수가 돼요.' }], want),
        hints: [sq ? '정사각형의 넓이 = 한 변 × 한 변' : '직사각형의 넓이 = 가로 × 세로', `${a} × ${B}`, `${a} × ${B} = ${want}(m²)`],
        solution: [`넓이: ${a} × ${B} = ${want}(m²)`],
        key: `u4s3-rectarea|${a}|${B}`,
        data: { want },
      };
    },
  });

  const s3oil = A({
    id: 'u4s3-canweight', sub: 'u4s3', tiers: [3], styleName: '통의 무게까지 더하기',
    build(r) {
      const w = dec(r.int(7, 15), 1), L = dec(r.int(12, 95), 1), c = dec(r.int(3, 25), 1);
      const oil = dmul(w, L), want = dadd(oil, c);
      return {
        text: `1 L의 무게가 ${w} kg인 식용유가 있어요. 무게가 ${c} kg인 빈 통에 이 식용유를 ${L} L 담으면 전체 무게는 몇 kg인가요?`,
        answer: NA(want, 'kg'),
        patterns: P([{ value: oil, cause: 'condition', msg: '통의 무게도 더해요.' }, { value: dadd(L, c), cause: 'concept', msg: '들이를 무게로 바꾸어야 해요.' }], want),
        hints: [`식용유의 무게: ${w} × ${L}`, `${w} × ${L} = ${oil}(kg)`, `${oil} + ${c} = ${want}(kg)`],
        solution: [`식용유: ${w} × ${L} = ${oil}`, `전체: ${oil} + ${c} = ${want}`],
        key: `u4s3-canweight|${w}|${L}|${c}`,
        data: { want },
      };
    },
  });

  const s3twice = A({
    id: 'u4s3-twicetimes', sub: 'u4s3', tiers: [2], styleName: '몇 배의 몇 배',
    build(r) {
      const a = dec(r.int(12, 60), 1), p = dec(r.int(2, 9), 1), q = dec(r.int(11, 19), 1);
      const b = dmul(a, p), c = dmul(b, q);
      return {
        text: `가 막대의 길이는 ${a} m예요. 나 막대는 가 막대의 ${p}배이고, 다 막대는 나 막대의 ${q}배예요. 다 막대의 길이는 몇 m인가요?`,
        answer: NA(c, 'm'),
        patterns: P([{ value: dmul(a, q), cause: 'condition', msg: '다 막대는 나 막대의 몇 배예요.' }, { value: b, cause: 'condition', msg: '나 막대의 길이예요. 한 번 더 곱해요.' }], c),
        hints: [`나 막대: ${a} × ${p}`, `나 막대: ${b} m`, `다 막대: ${b} × ${q} = ${c}(m)`],
        solution: [`나 막대: ${a} × ${p} = ${b}`, `다 막대: ${b} × ${q} = ${c}`],
        key: `u4s3-twicetimes|${a}|${p}|${q}`,
        data: { want: c },
      };
    },
  });

  // u4s4 곱의 소수점 위치
  const s4pow = A({
    id: 'u4s4-shift', sub: 'u4s4', tiers: [2], styleName: '10, 100, 0.1, 0.01을 곱하면',
    build(r) {
      const x = dec(r.int(101, 9999), r.int(1, 3));
      const m = r.pick(['10', '100', '1000', '0.1', '0.01', '0.001']);
      const want = dmul(x, m);
      if (places(want) > 4) return null;
      const bad = m.startsWith('0') ? dmul(x, String(Math.round(1 / Number(m)))) : dmul(x, dec(1, m.length - 1));
      return {
        text: `${x} × ${m}은 얼마인가요?`.replace(`${m}은`, j(m, '은/는')),
        answer: NA(want),
        patterns: P([{ value: bad, cause: 'concept', msg: m.startsWith('0') ? '0.1, 0.01을 곱하면 소수점이 왼쪽으로 옮겨져요.' : '10, 100을 곱하면 소수점이 오른쪽으로 옮겨져요.' }], want),
        hints: [m.startsWith('0') ? '0.1, 0.01, 0.001을 곱하면 소수점이 왼쪽으로 한 칸, 두 칸, 세 칸 옮겨져요.' : '10, 100, 1000을 곱하면 소수점이 오른쪽으로 한 칸, 두 칸, 세 칸 옮겨져요.', `${m} → 소수점을 ${m.startsWith('0') ? '왼쪽' : '오른쪽'}으로 ${m.replace(/[^0]/g, '').length}칸`, `${x} × ${m} = ${want}`],
        solution: [`${x} × ${m} = ${want}`],
        key: `u4s4-shift|${x}|${m}`,
        data: { want },
      };
    },
  });

  const s4from = A({
    id: 'u4s4-useint', sub: 'u4s4', tiers: [2], styleName: '자연수의 곱을 이용하기',
    build(r) {
      const a = r.int(12, 99), b = r.int(12, 99), ab = a * b;
      const sa = r.int(0, 2), sb = r.int(1, 2);
      const x = dec(a, sa), y = dec(b, sb);
      const want = dmul(x, y);
      return {
        text: `${a} × ${b} = ${ab}을 이용하여 ${x} × ${y}의 값을 구하세요.`.replace(`${ab}을`, j(String(ab), '을/를')),
        answer: NA(want),
        patterns: P([{ value: dec(ab, sa + sb + 1), cause: 'calc', msg: '곱의 소수점 아래 자리 수 = 두 수의 소수점 아래 자리 수의 합' }, { value: dec(ab, Math.max(sa, sb)), cause: 'concept', msg: '두 수의 소수점 아래 자리 수를 더해요.' }], want),
        hints: [`${x}는 ${a}의 ${sa === 0 ? '1배' : sa === 1 ? '0.1배' : '0.01배'}, ${y}는 ${b}의 ${sb === 1 ? '0.1배' : '0.01배'}`, `소수점 아래 자리 수: ${sa} + ${sb} = ${sa + sb}`, `${x} × ${y} = ${want}`],
        solution: [`소수점 아래 자리 수: ${sa} + ${sb} = ${sa + sb}`, `${x} × ${y} = ${want}`],
        key: `u4s4-useint|${a}|${b}|${sa}|${sb}`,
        data: { want },
      };
    },
  });

  const s4box = A({
    id: 'u4s4-whatmul', sub: 'u4s4', tiers: [3], styleName: '□ 안에 알맞은 수',
    build(r) {
      const x = dec(r.int(101, 999), r.int(1, 2));
      const m = r.pick(['10', '100', '1000', '0.1', '0.01', '0.001']);
      const y = dmul(x, m);
      if (places(y) > 4) return null;
      const ask = r.pick(['m', 'x']);
      const want = ask === 'm' ? m : x;
      return {
        text: ask === 'm' ? `${x} × □ = ${y} 일 때 □ 안에 알맞은 수를 구하세요. (□는 10, 100, 1000, 0.1, 0.01, 0.001 중 하나)` : `□ × ${m} = ${y} 일 때 □ 안에 알맞은 수를 구하세요.`,
        answer: NA(want),
        patterns: P(ask === 'm' ? [{ value: m.startsWith('0') ? String(Math.round(1 / Number(m))) : dec(1, m.length - 1), cause: 'concept', msg: '소수점이 어느 쪽으로 옮겨졌는지 봐요.' }] : [{ value: dmul(y, m), cause: 'concept', msg: '거꾸로 생각해서 소수점을 반대쪽으로 옮겨요.' }], want),
        hints: [`${x}와 ${y}에서 소수점의 위치를 비교해요.`.replace(`${x}와`, j(x, '과/와')), ask === 'm' ? `소수점이 ${m.startsWith('0') ? '왼쪽' : '오른쪽'}으로 ${m.replace(/[^0]/g, '').length}칸 옮겨졌어요.` : `${m}을 곱하면 소수점이 ${m.startsWith('0') ? '왼쪽' : '오른쪽'}으로 ${m.replace(/[^0]/g, '').length}칸`, `□ = ${want}`],
        solution: [`□: ${want}`],
        key: `u4s4-whatmul|${x}|${m}|${ask}`,
        data: { want },
      };
    },
  });

  // ======================================================================
  // 🏔️ 최상위
  // u4s1: 일정한 간격으로 세우기
  const t1flag = TOP({
    id: 'u4s1-top-flags', sub: 'u4s1', styleName: '최상위: 일정한 간격으로 세운 깃발',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const g = dec(r.int(12, 95), 1), k = r.int(6, 30);
      const want = f === 0 ? dmul(g, k - 1) : dmul(g, k);
      return {
        text: f === 0 ? `곧은 길의 처음부터 끝까지 ${g} m 간격으로 깃발 ${k}개를 세웠어요. (길의 양 끝에도 깃발이 있어요.) 이 길의 길이는 몇 m인가요?` : `원 모양 호수의 둘레를 따라 ${g} m 간격으로 깃발 ${k}개를 세웠더니 한 바퀴가 꼭 맞았어요. 호수의 둘레는 몇 m인가요?`,
        answer: NA(want, 'm'),
        patterns: P(f === 0 ? [{ value: dmul(g, k), cause: 'concept', msg: `곧은 길에 깃발이 ${k}개이면 간격은 ${k - 1}군데예요.` }, { value: dmul(g, k + 1), cause: 'concept', msg: '간격의 수를 다시 세어요.' }] : [{ value: dmul(g, k - 1), cause: 'concept', msg: `둘레를 따라 세우면 깃발 수와 간격의 수가 같아요.` }], want),
        hints: [f === 0 ? `곧은 길: 간격의 수 = 깃발 수 - 1 = ${k - 1}` : `한 바퀴: 간격의 수 = 깃발 수 = ${k}`, `길이 = ${g} × ${f === 0 ? k - 1 : k}`, `${g} × ${f === 0 ? k - 1 : k} = ${want}(m)`],
        solution: [`간격의 수: ${f === 0 ? `${k} - 1 = ${k - 1}` : `${k}`}`, `길이: ${g} × ${f === 0 ? k - 1 : k} = ${want}`],
        key: `u4s1-top-flags|${f}|${g}|${k}`,
        data: { want },
      };
    },
  });

  // u4s1: 상자 무게
  const t1box = TOP({
    id: 'u4s1-top-boxes', sub: 'u4s1', styleName: '최상위: 물건을 담은 상자의 무게',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = dec(r.int(15, 45), 2), m = r.int(6, 20), c = dec(r.int(5, 25), 1), k = r.int(2, 6);
      const one = dadd(dmul(a, m), c);
      const want = f === 0 ? one : dmul(one, k);
      return {
        text: `한 개의 무게가 ${a} kg인 사과 ${m}개를 무게가 ${c} kg인 빈 상자에 담았어요. ${f === 0 ? '사과를 담은 상자의 무게는 몇 kg인가요?' : `이렇게 사과를 담은 상자 ${k}개의 무게는 모두 몇 kg인가요?`}`,
        answer: NA(want, 'kg'),
        patterns: P([{ value: f === 0 ? dmul(a, m) : dadd(dmul(a, m * k), c), cause: 'condition', msg: f === 0 ? '상자의 무게도 더해요.' : '빈 상자도 상자 수만큼 있어요.' }, { value: f === 0 ? dmul(dadd(a, c), m) : dmul(a, m * k), cause: 'concept', msg: '상자는 사과 한 개마다 있지 않아요.' }], want),
        hints: [`사과 ${m}개: ${a} × ${m} = ${dmul(a, m)}(kg)`, `상자 하나: ${dmul(a, m)} + ${c} = ${one}(kg)`, f === 0 ? `답: ${one} kg` : `${one} × ${k} = ${want}(kg)`],
        solution: [`사과: ${a} × ${m} = ${dmul(a, m)}`, `상자 하나: ${dmul(a, m)} + ${c} = ${one}`, ...(f === 0 ? [] : [`${k}개: ${one} × ${k} = ${want}`])],
        key: `u4s1-top-boxes|${f}|${a}|${m}|${c}|${k}`,
        data: { want },
      };
    },
  });

  // u4s2: 할인한 값과 거스름돈
  const t2sale = TOP({
    id: 'u4s2-top-sale', sub: 'u4s2', styleName: '최상위: 몇 배 값으로 사고 거스름돈',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const p = r.int(4, 30) * 500, q = r.pick(['0.8', '0.9', '0.7', '0.75', '0.6']), k = r.int(2, 5);
      const sale = Number(dmul(p, q));
      if (!Number.isInteger(sale) || sale % 10) return null;
      const tot = sale * k, pay = Math.ceil(tot / 10000) * 10000 + (tot % 10000 === 0 ? 10000 : 0);
      const want = f === 0 ? pay - tot : p * k - tot;
      return {
        text: `가게에서 정가가 ${won(p)}인 물건을 정가의 ${q}배 가격으로 팔아요. 이 물건 ${k}개를 ${f === 0 ? `사고 ${won(pay)}을 냈다면 거스름돈은 얼마인가요?` : '정가로 살 때보다 얼마를 덜 내나요?'}`,
        answer: NA(want, '원'),
        patterns: P([{ value: f === 0 ? pay - p * k : p - sale, cause: f === 0 ? 'condition' : 'condition', msg: f === 0 ? '정가가 아니라 할인한 가격으로 사요.' : `${k}개를 샀어요.` }, { value: f === 0 ? pay - sale : tot, cause: 'condition', msg: f === 0 ? `${k}개를 샀어요.` : '낸 돈이에요. 덜 낸 돈을 구해요.' }], want),
        hints: [`한 개의 가격: ${p} × ${q} = ${sale}(원)`, `${k}개: ${sale} × ${k} = ${tot}(원)`, f === 0 ? `거스름돈: ${pay} - ${tot} = ${want}(원)` : `정가로 ${k}개: ${p * k}원 → ${p * k} - ${tot} = ${want}(원)`],
        solution: [`한 개: ${p} × ${q} = ${sale}`, `${k}개: ${sale} × ${k} = ${tot}`, f === 0 ? `거스름돈: ${pay} - ${tot} = ${want}` : `덜 낸 돈: ${p * k} - ${tot} = ${want}`],
        key: `u4s2-top-sale|${f}|${p}|${q}|${k}`,
        data: { want },
      };
    },
  });

  // u4s2: 날마다 몇 배씩 자라는 식물
  const t2grow = TOP({
    id: 'u4s2-top-grow', sub: 'u4s2', styleName: '최상위: 몇 배씩 자라는 식물',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const h = r.int(1, 9) * 100, q = r.pick(['1.1', '1.2', '1.5']);
      const w1 = dmul(h, q), w2 = dmul(w1, q);
      const want = f === 0 ? w2 : dsub(w2, h);
      return {
        text: `키가 ${h} mm인 식물이 일주일마다 전 주 키의 ${q}배가 돼요. ${f === 0 ? '2주일 뒤 이 식물의 키는 몇 mm인가요?' : '2주일 동안 이 식물은 몇 mm 자랐나요?'}`,
        answer: NA(want, 'mm'),
        patterns: P([{ value: f === 0 ? dmul(h, dmul(q, 2)) : dsub(dmul(h, dmul(q, 2)), h), cause: 'concept', msg: `둘째 주에는 첫째 주가 끝났을 때의 키의 ${q}배가 돼요.` }, { value: f === 0 ? w1 : dsub(w1, h), cause: 'condition', msg: '일주일 뒤의 값이에요. 한 주 더 계산해요.' }], want),
        hints: [`1주일 뒤: ${h} × ${q} = ${w1}(mm)`, `2주일 뒤: ${w1} × ${q} = ${w2}(mm)`, f === 0 ? `답: ${w2} mm` : `자란 키: ${w2} - ${h} = ${want}(mm)`],
        solution: [`1주일 뒤: ${h} × ${q} = ${w1}`, `2주일 뒤: ${w1} × ${q} = ${w2}`, ...(f === 0 ? [] : [`자란 키: ${w2} - ${h} = ${want}`])],
        key: `u4s2-top-grow|${f}|${h}|${q}`,
        data: { want },
      };
    },
  });

  // u4s2: 연비
  const t2fuel = TOP({
    id: 'u4s2-top-fuel', sub: 'u4s2', styleName: '최상위: 휘발유 1 L로 가는 거리',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = dec(r.int(85, 180), 1), b = dec(r.int(85, 180), 1), L = r.int(5, 40);
      if (D.eq(a, b)) return null;
      const da = dmul(L, a), db = dmul(L, b);
      const want = f === 0 ? da : gt(da, db) ? dsub(da, db) : dsub(db, da);
      return {
        text: f === 0 ? `휘발유 1 L로 ${a} km를 가는 자동차가 있어요. 이 자동차가 휘발유 ${L} L로 갈 수 있는 거리는 몇 km인가요?` : `휘발유 1 L로 가 자동차는 ${a} km, 나 자동차는 ${b} km를 가요. 두 자동차에 휘발유를 ${L} L씩 넣고 달리면 갈 수 있는 거리의 차는 몇 km인가요?`,
        answer: NA(want, 'km'),
        patterns: P(f === 0 ? [{ value: dmul(L, a) * 10, cause: 'calc', msg: '소수점의 위치를 확인해요.' }, { value: dadd(L, a), cause: 'concept', msg: '곱해요.' }] : [{ value: gt(a, b) ? dsub(a, b) : dsub(b, a), cause: 'condition', msg: `1 L로 가는 거리의 차예요. ${L} L로 바꾸어요.` }, { value: dadd(da, db), cause: 'condition', msg: '합이 아니라 차예요.' }], want),
        hints: [f === 0 ? `갈 수 있는 거리 = ${L} × ${a}` : `가: ${L} × ${a} = ${da}(km)`, f === 0 ? `${L} × ${a}` : `나: ${L} × ${b} = ${db}(km)`, f === 0 ? `${L} × ${a} = ${da}(km)` : `차: ${want} km`],
        solution: f === 0 ? [`거리: ${L} × ${a} = ${da}`] : [`가: ${L} × ${a} = ${da}`, `나: ${L} × ${b} = ${db}`, `차: ${gt(da, db) ? da : db} - ${gt(da, db) ? db : da} = ${want}`],
        key: `u4s2-top-fuel|${f}|${a}|${b}|${L}`,
        data: { want },
      };
    },
  });

  // u4s3: 꽃밭 둘레의 길
  const t3path = TOP({
    id: 'u4s3-top-pathway', sub: 'u4s3', styleName: '최상위: 꽃밭 둘레에 만든 길의 넓이',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = dec(r.int(30, 90), 1), b = dec(r.int(20, 70), 1), c = dec(r.int(3, 9), 1);
      const two = dmul(c, 2);
      if (f === 0) {
        const A2 = dadd(a, two), B2 = dadd(b, two);
        const want = dsub(dmul(A2, B2), dmul(a, b));
        return {
          text: `가로 ${a} m, 세로 ${b} m인 직사각형 모양 꽃밭의 바깥 둘레에 폭이 ${c} m인 길을 만들었어요. 길의 넓이는 몇 m²인가요?`,
          figure: { type: 'geo', polys: [{ pts: [[0, 0], [6, 0], [6, 4], [0, 4]], cls: 'shape-b' }, { pts: [[0.7, 0.7], [5.3, 0.7], [5.3, 3.3], [0.7, 3.3]], cls: 'shape-a' }], scale: 28, pad: 0.4 },
          answer: NA(want, 'm²'),
          patterns: P([{ value: dsub(dmul(dadd(a, c), dadd(b, c)), dmul(a, b)), cause: 'concept', msg: '길은 양쪽에 있으니 가로와 세로가 모두 폭의 2배만큼 늘어나요.' }, { value: dmul(A2, B2), cause: 'condition', msg: '꽃밭의 넓이를 빼요.' }], want),
          hints: [`길까지 포함한 가로: ${a} + ${c} × 2 = ${A2}(m), 세로: ${b} + ${c} × 2 = ${B2}(m)`, `큰 직사각형: ${A2} × ${B2} = ${dmul(A2, B2)}(m²), 꽃밭: ${a} × ${b} = ${dmul(a, b)}(m²)`, `${dmul(A2, B2)} - ${dmul(a, b)} = ${want}(m²)`],
          solution: [`큰 가로: ${a} + ${two} = ${A2}`, `큰 세로: ${b} + ${two} = ${B2}`, `큰 직사각형: ${A2} × ${B2} = ${dmul(A2, B2)}`, `꽃밭: ${a} × ${b} = ${dmul(a, b)}`, `길: ${dmul(A2, B2)} - ${dmul(a, b)} = ${want}`],
          key: `u4s3-top-pathway|0|${a}|${b}|${c}`,
          data: { want },
        };
      }
      const A2 = dsub(a, two), B2 = dsub(b, two);
      if (!gt(B2, '0.5')) return null;
      const want = dmul(A2, B2);
      return {
        text: `가로 ${a} m, 세로 ${b} m인 직사각형 모양 땅의 안쪽 가장자리를 따라 폭이 ${c} m인 길을 만들고, 나머지에 꽃을 심었어요. 꽃을 심은 부분의 넓이는 몇 m²인가요?`,
        figure: { type: 'geo', polys: [{ pts: [[0, 0], [6, 0], [6, 4], [0, 4]], cls: 'shape-b' }, { pts: [[0.7, 0.7], [5.3, 0.7], [5.3, 3.3], [0.7, 3.3]], cls: 'shape-a' }], scale: 28, pad: 0.4 },
        answer: NA(want, 'm²'),
        patterns: P([{ value: dmul(dsub(a, c), dsub(b, c)), cause: 'concept', msg: '길은 양쪽에 있으니 폭의 2배만큼 줄어요.' }, { value: dsub(dmul(a, b), want), cause: 'condition', msg: '길의 넓이예요. 꽃을 심은 부분을 구해요.' }], want),
        hints: [`꽃밭의 가로: ${a} - ${c} × 2 = ${A2}(m)`, `꽃밭의 세로: ${b} - ${c} × 2 = ${B2}(m)`, `${A2} × ${B2} = ${want}(m²)`],
        solution: [`가로: ${a} - ${two} = ${A2}`, `세로: ${b} - ${two} = ${B2}`, `넓이: ${A2} × ${B2} = ${want}`],
        key: `u4s3-top-pathway|1|${a}|${b}|${c}`,
        data: { want },
      };
    },
  });

  // u4s4: 자연수의 곱으로 □ 찾기
  const t4box = TOP({
    id: 'u4s4-top-findbox', sub: 'u4s4', styleName: '최상위: 곱셈식에서 소수점 찾기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = r.int(12, 99), b = r.int(3, 99), ab = a * b;
      const sa = r.int(1, 2), sb = r.int(1, 3), sp = r.int(Math.max(0, sa - 1), sa + 2);
      const x = dec(a, sa), prod = dec(ab, f === 0 ? sp + 1 : sp);
      if (places(prod) !== (f === 0 ? sp + 1 : sp)) return null;
      const want = f === 0 ? dec(b, places(prod) - sa) : dec(b, places(prod) - sa);
      if (places(prod) - sa < 0 || places(prod) - sa > 4) return null;
      if (!D.eq(dmul(x, want), prod)) return null;
      return {
        text: f === 0 ? `${a} × ${b} = ${j(n(ab), "이에요/예요")}. ${x} × □ = ${prod} 일 때 □ 안에 알맞은 수를 구하세요.` : `${a} × ${b} = ${j(n(ab), "이에요/예요")}. □ × ${x} = ${prod} 일 때 □ 안에 알맞은 수를 구하세요.`,
        answer: NA(want),
        patterns: P([{ value: dec(b, places(prod) - sa + 1), cause: 'calc', msg: '곱의 소수점 아래 자리 수 = 두 수의 소수점 아래 자리 수의 합' }, { value: dec(b, Math.max(0, places(prod) - sa - 1)), cause: 'calc', msg: '소수점 아래 자리 수를 다시 세어요.' }], want),
        hints: [`${prod}는 소수점 아래 ${places(prod)}자리, ${x}는 ${sa}자리예요.`, `□는 소수점 아래 ${places(prod)} - ${sa} = ${places(prod) - sa}자리`, `□ = ${want}`],
        solution: [`□의 소수점 아래 자리 수: ${places(prod)} - ${sa} = ${places(prod) - sa}`, `□: ${want}`],
        key: `u4s4-top-findbox|${f}|${a}|${b}|${sa}|${places(prod)}`,
        data: { want },
      };
    },
  });

  // u4s4: 잘못 곱한 수
  const t4wrong = TOP({
    id: 'u4s4-top-wrongmul', sub: 'u4s4', styleName: '최상위: 잘못 곱한 계산 바로잡기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const x = dec(r.int(101, 999), r.int(0, 2));
      const PAIRS = [['10', '0.01'], ['100', '0.1'], ['0.1', '100'], ['0.01', '10'], ['1000', '0.01'], ['10', '0.001']];
      const [good, bad] = r.pick(PAIRS);
      const wrong = dmul(x, bad), right = dmul(x, good);
      const want = f === 0 ? right : x;
      return {
        text: `어떤 수에 ${good}을 곱해야 할 것을 잘못하여 ${bad}을 곱했더니 ${wrong}이 되었어요. ${f === 0 ? '바르게 계산하면 얼마인가요?' : '어떤 수는 얼마인가요?'}`.replace(`${good}을`, j(good, '을/를')).replace(`${bad}을`, j(bad, '을/를')).replace(`${wrong}이`, j(wrong, '이/가')),
        answer: NA(want),
        patterns: P([{ value: f === 0 ? dmul(wrong, good) : wrong, cause: 'concept', msg: '먼저 어떤 수를 구해요.' }, { value: f === 0 ? x : dmul(wrong, bad), cause: 'condition', msg: f === 0 ? '어떤 수예요. 바르게 계산까지 해요.' : '거꾸로 생각해서 소수점을 반대쪽으로 옮겨요.' }], want),
        hints: [`어떤 수 × ${bad} = ${wrong}`, `소수점을 반대로 옮기면 어떤 수: ${x}`, f === 0 ? `바른 계산: ${x} × ${good} = ${right}` : `어떤 수: ${x}`],
        solution: [`어떤 수: ${x}`, ...(f === 0 ? [`바른 계산: ${x} × ${good} = ${right}`] : [])],
        key: `u4s4-top-wrongmul|${f}|${x}|${good}|${bad}`,
        data: { want },
      };
    },
  });

  // u4s4: 곱은 소수 몇 자리 수
  const t4places = TOP({
    id: 'u4s4-top-places', sub: 'u4s4', styleName: '최상위: 곱의 소수점 아래 자리 수',
    build(r, lv, v) {
      const f = form(r, v, 2);
      let a, b;
      if (f === 0) { a = dec(r.int(11, 99), r.int(1, 2)); b = dec(r.int(11, 99), r.int(1, 2)); }
      else { const PZ = [['0.25', '0.4'], ['0.5', '0.6'], ['1.25', '0.8'], ['0.75', '0.4'], ['2.5', '0.2'], ['0.15', '0.6'], ['0.35', '0.2'], ['4.5', '0.6']]; [a, b] = r.pick(PZ); }
      const p = dmul(a, b);
      const want = places(p);
      if (want === 0) return null;
      const naive = places(a) + places(b);
      if (f === 0 && want !== naive) return null;
      return {
        text: `${a} × ${b}를 계산한 값은 소수 몇 자리 수인가요? (끝자리의 0은 쓰지 않아요.)`.replace(`${b}를`, j(b, '을/를')),
        answer: NA(want, '자리'),
        patterns: P([{ value: f === 0 ? Math.max(places(a), places(b)) : naive, cause: f === 0 ? 'concept' : 'calc', msg: f === 0 ? '두 수의 소수점 아래 자리 수를 더해요.' : '직접 계산해 보면 끝자리가 0이 되어 자리 수가 줄어요.' }], want),
        hints: [`${a}는 소수 ${places(a)}자리, ${b}는 소수 ${places(b)}자리`, `${a} × ${b} = ${p}`, `${p}는 소수 ${want}자리 수`],
        solution: [`${a} × ${b} = ${p}`, `소수점 아래 자리 수: ${want}`],
        key: `u4s4-top-places|${f}|${a}|${b}`,
        data: { want },
      };
    },
  });

  M5.addTemplates([s1perim, s1cmp, s1speed, s2price, s2part, s2diff, s2conv, s3area, s3oil, s3twice, s4pow, s4from, s4box, t1flag, t1box, t2sale, t2grow, t2fuel, t3path, t4box, t4wrong, t4places]);
})();
