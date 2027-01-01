// 5학년 2학기 4단원 소수의 곱셈 — 단계별 문제 더하기 (📘 기본 → 응용 → 심화, 🏔️ 최상위)
//   tiers: [1] 기본 = 계산 한 번, [2] 응용 = 생활 속·비교, [3] 심화 = 거꾸로·여러 단계·단위 바꾸기
//   계산은 M5.dec로 정확하게 하고, verify는 Number 계산으로 다시 확인한다.
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const D = M5.dec, T = M5.text, W = M5.words;
  const j = T.j, n = T.num;
  const form = M5.topForm;
  const S = (x) => D.str(D.parse(x));
  const mul = (...xs) => S(xs.reduce((a, b) => D.mul(a, b), D.parse('1')));
  const add = (a, b) => S(D.add(a, b));
  const sub = (a, b) => S(D.sub(a, b));
  const num = (x) => Number(String(x).replace(/,/g, ''));
  const close = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));
  const okD = (v, maxS = 4) => { const d = D.parse(v); return d && d.n > 0 && d.s <= maxS && D.cmp(d, 100000) < 0; };
  const NA = (v, unit) => (unit ? { type: 'num', value: S(v), unit } : { type: 'num', value: S(v) });
  const pats = (ans, list) => {
    const seen = new Set([S(ans)]);
    return list.filter((pt) => {
      const d = D.parse(String(pt.value));
      if (!d || d.n <= 0 || d.s > 4) return false;
      const s = D.str(d);
      if (seen.has(s)) return false;
      seen.add(s); pt.value = s; return true;
    });
  };
  const dec = (r, lo, hi, s) => { for (;;) { const v = D.make(r.int(lo * 10 ** s, hi * 10 ** s), s); if (v.s === s) return D.str(v); } };
  const A = (o) => Object.assign({ unit: 4, style: 'A', levels: [1, 4] }, o);
  const TOP = (o) => Object.assign({ unit: 4, style: 'A', levels: [4, 4], tier: 'top' }, o);
  const who = (r) => r.pick(W.names);
  const list = [];

  // ======================================================================
  // u4s1 (소수)×(자연수)
  // ======================================================================
  // 응용·심화: 매일 마시고 남은 양
  list.push(A({
    id: 'u4s1-daily', sub: 'u4s1', tiers: [2, 3], styleName: '매일 같은 양 쓰기',
    build(r, lv) {
      const per = dec(r, 0.1, 0.6, 2), days = lv <= 2 ? r.int(3, 9) : 7 * r.int(1, 2);
      const used = mul(per, days);
      const C = r.pick([['우유', 'L', '마셨어요', '마신', '마시면'], ['물', 'L', '마셨어요', '마신', '마시면'], ['쌀', 'kg', '먹었어요', '먹은', '먹으면'], ['밀가루', 'kg', '썼어요', '쓴', '쓰면']]);
      if (lv <= 2) {
        return {
          text: `${j(who(r), '은/는')} 하루에 ${C[0]} ${per} ${C[1]}씩 ${days}일 동안 ${C[2]}. ${days}일 동안 ${C[3]} ${j(C[0], '은/는')} 모두 몇 ${C[1]}인가요?`,
          answer: NA(used, C[1]),
          patterns: pats(used, [{ value: mul(per, days, '0.1'), cause: 'concept', msg: '곱의 소수점은 곱하는 소수의 소수점 자리만큼 찍어요. 자리를 다시 세어 봐요.' }, { value: add(per, days), cause: 'concept', msg: '더하지 말고 곱해요.' }]),
          hints: ['한 번의 양 × 날수', `${per} × ${days}`, `${per} × ${days} = ${used}`],
          solution: [`모두 = ${per} × ${days} = ${used}(${C[1]})`],
          key: `u4s1-daily|${per}|${days}`,
          data: { per, days, start: null },
        };
      }
      const start = String(Math.ceil(num(used)) + r.int(0, 2));
      const left = sub(start, used);
      if (!okD(left)) return null;
      return {
        text: `${C[0]} ${j(`${start} ${C[1]}`, '이/가')} 있어요. 하루에 ${per} ${C[1]}씩 ${days / 7}주일 동안 ${C[4]} 남는 ${j(C[0], '은/는')} 몇 ${C[1]}인가요?`,
        answer: NA(left, C[1]),
        patterns: pats(left, [
          { value: sub(start, mul(per, days / 7)), cause: 'concept', msg: `${days / 7}주일은 ${days}일이에요.` },
          { value: used, cause: 'condition', msg: '쓴 양이에요. 처음 양에서 빼요.' },
          { value: sub(start, per), cause: 'condition', msg: '하루치만 뺐어요.' },
        ]),
        hints: [`${days / 7}주일 = ${days}일`, `쓴 양 = ${per} × ${days} = ${used}(${C[1]})`, `남은 양 = ${start} - ${used} = ${left}(${C[1]})`],
        solution: [`쓴 양 = ${per} × ${days} = ${used}(${C[1]})`, `남은 양 = ${start} - ${used} = ${left}(${C[1]})`],
        key: `u4s1-daily|${per}|${days}|${start}`,
        data: { per, days, start },
      };
    },
    verify(p) {
      const { per, days, start } = p.data;
      const u = num(per) * days;
      return close(num(p.answer.value), start == null ? u : num(start) - u);
    },
  }));

  // 심화: 잘못 계산한 어떤 소수
  list.push(A({
    id: 'u4s1-mistake', sub: 'u4s1', tiers: [3], styleName: '잘못 계산한 어떤 수',
    build(r) {
      const x = dec(r, 1, 12, r.pick([1, 2])), k = r.int(3, 9);
      const f = r.int(0, 1); // 0: 더했다, 1: 뺐다
      if (f === 1 && num(x) <= k) return null;
      const wrong = f === 0 ? add(x, k) : sub(x, k), ans = mul(x, k);
      return {
        text: `어떤 소수에 ${j(String(k), '을/를')} 곱해야 할 것을 잘못하여 ${f === 0 ? '더했더니' : '뺐더니'} ${j(wrong, '이/가')} 되었어요. 바르게 계산한 값은 얼마인가요?`,
        answer: NA(ans),
        patterns: pats(ans, [
          { value: mul(wrong, k), cause: 'condition', msg: '잘못 계산한 값에 바로 곱하면 안 돼요. 먼저 어떤 수를 구해요.' },
          { value: x, cause: 'condition', msg: '어떤 수만 구했어요. 어떤 수에 바르게 곱해요.' },
          { value: mul(f === 0 ? sub(wrong, k) : add(wrong, k), k, '0.1'), cause: 'calc', msg: '곱의 소수점 위치를 다시 확인해요.' },
        ]),
        hints: [`어떤 수를 □라 하면 □ ${f === 0 ? '+' : '-'} ${k} = ${wrong}`, `□ = ${wrong} ${f === 0 ? '-' : '+'} ${k} = ${x}`, `바른 계산 = ${x} × ${k} = ${ans}`],
        solution: [`어떤 수 = ${wrong} ${f === 0 ? '-' : '+'} ${k} = ${x}`, `바르게 계산한 값 = ${x} × ${k} = ${ans}`],
        key: `u4s1-mistake|${x}|${k}|${f}`,
        data: { wrong, k, f },
      };
    },
    verify(p) {
      const { wrong, k, f } = p.data;
      const x = f === 0 ? num(wrong) - k : num(wrong) + k;
      return close(num(p.answer.value), x * k);
    },
  }));

  // ======================================================================
  // u4s2 (자연수)×(소수)
  // ======================================================================
  // 응용·심화: 몇 배의 몇 배 / 할인한 값
  list.push(A({
    id: 'u4s2-chain', sub: 'u4s2', tiers: [2, 3], styleName: '몇 배의 몇 배',
    build(r, lv) {
      const f = lv <= 2 ? 0 : r.int(0, 1);
      if (f === 0) {
        const a = r.int(20, 60), t1 = r.pick(['0.8', '0.6', '1.2', '1.5', '0.75', '1.25']);
        const b = mul(a, t1);
        if (!Number.isInteger(num(b))) return null;
        const t2 = lv <= 2 ? null : r.pick(['1.5', '0.9', '2.4', '1.3', '0.7']);
        const c = t2 ? mul(b, t2) : b;
        if (!okD(c, 2)) return null;
        return {
          text: t2
            ? `형의 몸무게는 ${a} kg이에요. 동생의 몸무게는 형의 ${t1}배이고, 아버지의 몸무게는 동생의 ${t2}배예요. 아버지의 몸무게는 몇 kg인가요?`
            : `형의 몸무게는 ${a} kg이에요. 동생의 몸무게는 형의 ${t1}배예요. 동생의 몸무게는 몇 kg인가요?`,
          answer: NA(c, 'kg'),
          patterns: pats(c, t2 ? [
            { value: mul(a, t2), cause: 'condition', msg: `아버지는 형이 아니라 동생의 ${t2}배예요. 동생의 몸무게를 먼저 구해요.` },
            { value: b, cause: 'condition', msg: '동생의 몸무게예요. 한 번 더 곱해요.' },
            { value: mul(a, add(t1, t2)), cause: 'concept', msg: '몇 배의 몇 배는 차례로 곱해요.' },
          ] : [{ value: mul(a, t1, '0.1'), cause: 'calc', msg: '곱의 소수점 위치를 다시 확인해요.' }, { value: add(a, t1), cause: 'concept', msg: '몇 배는 곱하기예요.' }]),
          hints: ['몇 배는 곱셈으로 구해요.', `동생 = ${a} × ${t1} = ${b}(kg)`, t2 ? `아버지 = ${b} × ${t2} = ${c}(kg)` : `답: ${b} kg`],
          solution: t2 ? [`동생 = ${a} × ${t1} = ${b}(kg)`, `아버지 = ${b} × ${t2} = ${c}(kg)`] : [`동생 = ${a} × ${t1} = ${b}(kg)`],
          key: `u4s2-chain|${a}|${t1}|${t2}`,
          data: { xs: t2 ? [a, t1, t2] : [a, t1] },
        };
      }
      const rate = r.pick([1320, 1350, 1380, 1400, 1450]), x = dec(r, 10, 60, 1), y = dec(r, 5, 40, 1);
      const tot = add(x, y), won = mul(tot, rate);
      if (!Number.isInteger(num(won))) return null;
      return {
        text: `미국 여행에서 기념품을 ${x}달러, 간식을 ${y}달러어치 샀어요. 1달러가 ${n(rate)}원일 때, 산 물건값은 모두 우리 돈으로 얼마인가요?`,
        answer: NA(won, '원'),
        patterns: pats(won, [
          { value: mul(x, rate), cause: 'condition', msg: '기념품 값만 바꿨어요. 간식 값도 더해요.' },
          { value: tot, cause: 'condition', msg: '달러로 구했어요. 1달러의 값을 곱해 우리 돈으로 바꿔요.' },
          { value: mul(tot, rate, '0.1'), cause: 'calc', msg: '곱의 소수점 위치를 다시 확인해요.' },
        ]),
        hints: [`산 물건값 = ${x} + ${y} = ${tot}(달러)`, `우리 돈 = ${tot} × ${n(rate)}`, `${tot} × ${n(rate)} = ${n(num(won))}(원)`],
        solution: [`모두 = ${x} + ${y} = ${tot}(달러)`, `우리 돈 = ${tot} × ${n(rate)} = ${n(num(won))}(원)`],
        key: `u4s2-chain|usd|${x}|${y}|${rate}`,
        data: { price: true, x, y, rate },
      };
    },
    verify(p) {
      const d = p.data;
      if (d.price) return close(num(p.answer.value), (num(d.x) + num(d.y)) * d.rate);
      return close(num(p.answer.value), d.xs.reduce((s, x) => s * num(x), 1));
    },
  }));

  // 응용·심화: 두 끈 비교 (몇 배의 차)
  list.push(A({
    id: 'u4s2-compare', sub: 'u4s2', tiers: [2, 3], styleName: '몇 배끼리 비교하기',
    build(r) {
      const a = r.int(12, 40), b = r.int(12, 40), ta = r.pick(['0.4', '0.7', '0.9', '1.3', '0.65', '0.85']), tb = r.pick(['0.5', '0.8', '1.2', '0.6', '0.75', '1.4']);
      const A1 = mul(a, ta), B1 = mul(b, tb);
      if (D.eq(A1, B1) || a === b) return null;
      const big = D.cmp(A1, B1) > 0, diff = big ? sub(A1, B1) : sub(B1, A1);
      return {
        text: `빨간 끈의 길이는 ${a} m의 ${ta}배이고, 파란 끈의 길이는 ${b} m의 ${tb}배예요. 어느 끈이 몇 m 더 긴지 구하려고 해요. 두 끈의 길이의 차는 몇 m인가요?`,
        answer: NA(diff, 'm'),
        patterns: pats(diff, [
          { value: Math.abs(a - b), cause: 'concept', msg: `${a} m와 ${b} m의 차가 아니라, 각각 몇 배 한 길이의 차를 구해요.` },
          { value: big ? A1 : B1, cause: 'condition', msg: '긴 끈의 길이예요. 두 길이의 차를 구해요.' },
          { value: add(A1, B1), cause: 'condition', msg: '합이 아니라 차를 구해요.' },
        ]),
        hints: [`빨간 끈 = ${a} × ${ta}, 파란 끈 = ${b} × ${tb}`, `빨간 끈 = ${A1} m, 파란 끈 = ${B1} m`, `차 = ${big ? A1 : B1} - ${big ? B1 : A1} = ${diff}(m) → ${big ? '빨간' : '파란'} 끈이 더 길어요.`],
        solution: [`빨간 끈 = ${a} × ${ta} = ${A1}(m)`, `파란 끈 = ${b} × ${tb} = ${B1}(m)`, `차 = ${big ? A1 : B1} - ${big ? B1 : A1} = ${diff}(m)`],
        key: `u4s2-compare|${a}|${ta}|${b}|${tb}`,
        data: { a, ta, b, tb },
      };
    },
    verify(p) { const { a, ta, b, tb } = p.data; return close(num(p.answer.value), Math.abs(a * num(ta) - b * num(tb))); },
  }));

  // ======================================================================
  // u4s3 (소수)×(소수)
  // ======================================================================
  // 심화: 세로는 가로의 □배 / 걸린 시간을 소수로
  list.push(A({
    id: 'u4s3-multi', sub: 'u4s3', tiers: [3], styleName: '여러 단계 소수 곱셈',
    build(r) {
      const f = r.int(0, 2);
      if (f === 0) {
        const w = dec(r, 2, 9, 1), t = r.pick(['0.6', '0.8', '1.2', '1.5', '0.4']);
        const h = mul(w, t), A0 = mul(w, h);
        if (!okD(A0)) return null;
        return {
          text: `직사각형 모양 텃밭의 가로는 ${w} m이고, 세로는 가로의 ${t}배예요. 텃밭의 넓이는 몇 m²인가요?`,
          answer: NA(A0, 'm²'),
          patterns: pats(A0, [{ value: h, cause: 'condition', msg: '세로의 길이예요. 넓이 = 가로 × 세로' }, { value: mul(w, t), cause: 'condition', msg: '세로를 구한 다음 넓이를 구해요.' }, { value: mul(add(w, h), 2), cause: 'concept', msg: '둘레가 아니라 넓이를 구해요.' }]),
          hints: [`세로 = ${w} × ${t}`, `세로 = ${h}(m)`, `넓이 = ${w} × ${h} = ${A0}(m²)`],
          solution: [`세로 = ${w} × ${t} = ${h}(m)`, `넓이 = ${w} × ${h} = ${A0}(m²)`],
          key: `u4s3-multi|0|${w}|${t}`,
          data: { f, xs: [w, w, t] },
        };
      }
      if (f === 1) {
        const v = dec(r, 2, 6, 1), mins = r.pick([6, 12, 18, 24, 30, 36, 42, 48, 54]), hrs = r.int(1, 2);
        const tt = S(D.add(String(hrs), D.make(mins / 6, 1)));
        const dist = mul(v, tt);
        return {
          text: `한 시간에 ${v} km를 걷는 빠르기로 ${hrs}시간 ${mins}분 동안 걸었어요. 걸은 거리는 몇 km인가요? (${mins}분은 몇 시간인지 소수로 바꾸어 계산해요.)`,
          answer: NA(dist, 'km'),
          patterns: pats(dist, [
            { value: mul(v, `${hrs}.${mins}`), cause: 'concept', msg: `${hrs}시간 ${mins}분은 ${hrs}.${mins}시간이 아니에요. 1시간 = 60분이라서 ${mins}분 = ${mins / 60}시간이에요.` },
            { value: mul(v, hrs), cause: 'condition', msg: `${mins}분 동안 걸은 거리도 더해요.` },
          ]),
          hints: [`${mins}분 = ${mins} ÷ 60 = ${S(D.make(mins / 6, 1))}시간`, `${hrs}시간 ${mins}분 = ${tt}시간`, `${v} × ${tt} = ${dist}(km)`],
          solution: [`걸은 시간 = ${tt}(시간)`, `걸은 거리 = ${v} × ${tt} = ${dist}(km)`],
          key: `u4s3-multi|1|${v}|${hrs}|${mins}`,
          data: { f, xs: [v, tt] },
        };
      }
      const per = dec(r, 0.7, 0.95, 2), L = dec(r, 1.2, 4.8, 1), can = dec(r, 0.5, 2.5, 2);
      const oil = mul(per, L), tot = add(oil, can);
      if (!okD(oil) || D.parse(tot).s > 3) return null;
      return {
        text: `1 L의 무게가 ${per} kg인 기름이 있어요. 빈 통에 이 기름 ${L} L를 담아 무게를 재었더니 ${tot} kg이었어요. 빈 통의 무게는 몇 kg인가요?`,
        answer: NA(can, 'kg'),
        patterns: pats(can, [{ value: oil, cause: 'condition', msg: '기름의 무게예요. 전체 무게에서 빼요.' }, { value: sub(tot, mul(per, L, '10')) , cause: 'calc', msg: '곱의 소수점 위치를 다시 확인해요.' }, { value: sub(tot, L), cause: 'concept', msg: `기름 ${L} L의 무게는 ${L} kg이 아니에요. 1 L의 무게를 곱해요.` }]),
        hints: [`기름의 무게 = ${per} × ${L}`, `기름의 무게 = ${oil}(kg)`, `빈 통 = ${tot} - ${oil} = ${can}(kg)`],
        solution: [`기름의 무게 = ${per} × ${L} = ${oil}(kg)`, `빈 통의 무게 = ${tot} - ${oil} = ${can}(kg)`],
        key: `u4s3-multi|2|${per}|${L}|${can}`,
        data: { f, per, L, tot },
      };
    },
    verify(p) {
      const d = p.data;
      if (d.f === 2) return close(num(p.answer.value), num(d.tot) - num(d.per) * num(d.L));
      return close(num(p.answer.value), d.xs.reduce((s, x) => s * num(x), 1));
    },
  }));

  // ======================================================================
  // u4s4 곱의 소수점 위치
  // ======================================================================
  // 응용·심화: 1000개의 무게를 kg으로 / 0.01배를 cm로
  list.push(A({
    id: 'u4s4-unit', sub: 'u4s4', tiers: [2, 3], styleName: '단위 바꾸기와 소수점',
    build(r, lv) {
      const f = lv <= 2 ? 0 : r.int(0, 1);
      if (f === 0) {
        const g = dec(r, 1, 40, r.pick([1, 2])), k = r.pick([100, 1000]);
        const tg = mul(g, k), kg = mul(tg, '0.001');
        return {
          text: `구슬 한 개의 무게는 ${g} g이에요. 똑같은 구슬 ${n(k)}개의 무게는 몇 kg인가요? (1 kg = 1000 g)`,
          answer: NA(kg, 'kg'),
          patterns: pats(kg, [{ value: tg, cause: 'condition', msg: 'g으로 구했어요. kg으로 바꾸려면 1000으로 나눠요 (소수점을 왼쪽으로 세 칸).' }, { value: mul(kg, '10'), cause: 'calc', msg: '소수점을 옮기는 칸 수를 다시 세어 봐요.' }, { value: mul(kg, '0.1'), cause: 'calc', msg: '소수점을 옮기는 칸 수를 다시 세어 봐요.' }]),
          hints: [`${n(k)}개의 무게 = ${g} × ${n(k)} → 소수점을 오른쪽으로 ${String(k).length - 1}칸`, `${g} × ${n(k)} = ${n(tg)}(g)`, `${n(tg)} g = ${kg} kg (1000으로 나누면 소수점이 왼쪽으로 세 칸)`],
          solution: [`${n(k)}개 = ${g} × ${n(k)} = ${n(tg)}(g)`, `${n(tg)} g = ${kg}(kg)`],
          key: `u4s4-unit|0|${g}|${k}`,
          data: { f, g, k },
        };
      }
      const m = dec(r, 1, 30, 2), t = r.pick(['0.1', '0.01']);
      const vm = mul(m, t), vc = mul(vm, 100);
      return {
        text: `리본 ${m} m의 ${t}배는 몇 cm인가요? (1 m = 100 cm)`,
        answer: NA(vc, 'cm'),
        patterns: pats(vc, [{ value: vm, cause: 'condition', msg: 'm로 구했어요. cm로 바꾸려면 100을 곱해요.' }, { value: mul(m, 100), cause: 'condition', msg: `${t}배를 하지 않았어요.` }, { value: mul(vc, t === '0.1' ? '0.1' : '10'), cause: 'calc', msg: '소수점을 옮기는 칸 수를 다시 세어 봐요.' }]),
        hints: [`${t}배 하면 소수점이 왼쪽으로 ${t === '0.1' ? '한' : '두'} 칸 옮겨져요.`, `${m} × ${t} = ${vm}(m)`, `${vm} m = ${vm} × 100 = ${vc}(cm)`],
        solution: [`${m} × ${t} = ${vm}(m)`, `${vm} m = ${vc}(cm)`],
        key: `u4s4-unit|1|${m}|${t}`,
        data: { f, m, t },
      };
    },
    verify(p) {
      const d = p.data;
      return close(num(p.answer.value), d.f === 0 ? (num(d.g) * d.k) / 1000 : num(d.m) * num(d.t) * 100);
    },
  }));

  // 심화: 잘못 곱한 수로 바른 값 (10, 100, 0.1, 0.01)
  const PW = ['10', '100', '1000', '0.1', '0.01', '0.001'];
  list.push(A({
    id: 'u4s4-wrongpow', sub: 'u4s4', tiers: [3], styleName: '잘못 곱한 수로 바른 값 구하기',
    build(r) {
      const x = dec(r, 1, 99, r.pick([1, 2]));
      const [right, wrong] = r.sample(PW, 2);
      const wv = mul(x, wrong), ans = mul(x, right);
      if (!okD(ans) || !okD(wv)) return null;
      return {
        text: `어떤 수에 ${right}을 곱해야 할 것을 잘못하여 ${wrong}을 곱했더니 ${j(n(wv), '이/가')} 되었어요. 바르게 계산한 값은 얼마인가요?`,
        answer: NA(ans),
        patterns: pats(ans, [
          { value: mul(wv, right), cause: 'condition', msg: '잘못 계산한 값에 바로 곱하면 안 돼요. 먼저 어떤 수를 구해요.' },
          { value: x, cause: 'condition', msg: `어떤 수예요. 어떤 수에 ${right}을 곱해요.` },
          { value: mul(ans, '10'), cause: 'calc', msg: '소수점을 옮기는 칸 수를 다시 세어 봐요.' },
          { value: mul(ans, '0.1'), cause: 'calc', msg: '소수점을 옮기는 칸 수를 다시 세어 봐요.' },
        ]),
        hints: [`어떤 수 × ${wrong} = ${n(wv)}이니까 어떤 수는 ${n(wv)}의 소수점을 반대로 옮긴 수예요.`, `어떤 수 = ${x}`, `바른 계산 = ${x} × ${right} = ${n(ans)}`],
        solution: [`어떤 수 = ${x}`, `바르게 계산한 값 = ${x} × ${right} = ${n(ans)}`],
        key: `u4s4-wrongpow|${x}|${right}|${wrong}`,
        data: { wv, right, wrong },
      };
    },
    verify(p) {
      const { wv, right, wrong } = p.data;
      return close(num(p.answer.value), (num(wv) / num(wrong)) * num(right));
    },
  }));

  // ======================================================================
  // 최상위
  // ======================================================================
  // 가로·세로를 바꾸면 넓이는 몇 배 / 늘어난 넓이
  list.push(TOP({
    id: 'u4s3-top-resize', sub: 'u4s3', styleName: '최상위: 늘이고 줄인 넓이',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const up = r.pick(['1.2', '1.5', '1.4', '1.3', '1.25']), dn = r.pick(['0.8', '0.6', '0.9', '0.7', '0.75']);
      const t = mul(up, dn);
      if (D.eq(t, 1)) return null;
      if (f === 0) {
        return {
          text: `직사각형의 가로를 처음 길이의 ${up}배로 늘이고, 세로를 처음 길이의 ${dn}배로 줄여서 새로운 직사각형을 만들었어요. 새로운 직사각형의 넓이는 처음 넓이의 몇 배인가요?`,
          answer: NA(t, '배'),
          patterns: pats(t, [{ value: add(up, dn), cause: 'concept', msg: '넓이 = 가로 × 세로라서 두 배수를 곱해요.' }, { value: sub(up, dn), cause: 'concept', msg: '넓이 = 가로 × 세로라서 두 배수를 곱해요.' }]),
          hints: ['처음 가로를 □, 세로를 △라 하면 처음 넓이는 □ × △예요.', `새 넓이 = (□ × ${up}) × (△ × ${dn}) = □ × △ × ${up} × ${dn}`, `${up} × ${dn} = ${t}(배)`],
          solution: [`새 넓이 = 처음 넓이 × ${up} × ${dn}`, `${up} × ${dn} = ${t}(배)`],
          key: `u4s3-top-resize|0|${up}|${dn}`,
          data: { up, dn, w: null },
        };
      }
      const w = r.int(4, 20), h = r.int(4, 20);
      const A0 = w * h, A1 = mul(w, up, h, dn), diff = D.cmp(A1, A0) > 0 ? sub(A1, A0) : sub(A0, A1);
      const more = D.cmp(A1, A0) > 0;
      return {
        text: `가로 ${w} cm, 세로 ${h} cm인 직사각형이 있어요. 가로를 처음 길이의 ${up}배로 늘이고, 세로를 처음 길이의 ${dn}배로 줄였어요. 새로운 직사각형의 넓이는 처음보다 몇 cm² ${more ? '넓어졌나요' : '좁아졌나요'}?`,
        answer: NA(diff, 'cm²'),
        patterns: pats(diff, [{ value: A1, cause: 'condition', msg: '새 직사각형의 넓이예요. 처음 넓이와의 차를 구해요.' }, { value: mul(A0, t), cause: 'condition', msg: '새 넓이예요. 차를 구해요.' }, { value: Math.abs(num(mul(w, up)) + num(mul(h, dn)) - w - h) || 1, cause: 'concept', msg: '둘레가 아니라 넓이를 비교해요.' }]),
        hints: [`새 가로 = ${w} × ${up} = ${mul(w, up)}, 새 세로 = ${h} × ${dn} = ${mul(h, dn)}`, `새 넓이 = ${mul(w, up)} × ${mul(h, dn)} = ${A1}, 처음 넓이 = ${A0}`, `차 = ${diff}(cm²)`],
        solution: [`새 넓이 = ${mul(w, up)} × ${mul(h, dn)} = ${A1}(cm²)`, `처음 넓이 = ${w} × ${h} = ${A0}(cm²)`, `차 = ${diff}(cm²)`],
        key: `u4s3-top-resize|1|${w}|${h}|${up}|${dn}`,
        data: { up, dn, w, h },
      };
    },
    verify(p) {
      const { up, dn, w, h } = p.data;
      if (w == null) return close(num(p.answer.value), num(up) * num(dn));
      return close(num(p.answer.value), Math.abs(w * h * num(up) * num(dn) - w * h));
    },
  }));

  // 연비와 기름값
  list.push(TOP({
    id: 'u4s1-top-fuel', sub: 'u4s1', styleName: '최상위: 기름값 구하기',
    build(r) {
      const per = r.pick(['0.06', '0.07', '0.08', '0.09', '0.12', '0.05']), km = r.int(12, 95), price = r.pick([1650, 1700, 1750, 1800, 1850]);
      const L = mul(per, km), cost = mul(L, price);
      if (!Number.isInteger(num(cost))) return null;
      return {
        text: `어떤 자동차는 1 km를 가는 데 휘발유가 ${per} L 들어요. 휘발유 1 L의 값이 ${n(price)}원일 때, 이 자동차로 ${km} km를 가는 데 드는 휘발유 값은 얼마인가요?`,
        answer: NA(cost, '원'),
        patterns: pats(cost, [{ value: L, cause: 'condition', msg: '휘발유의 양이에요. 1 L의 값을 곱해요.' }, { value: mul(per, price), cause: 'condition', msg: '1 km를 가는 데 드는 값이에요. 거리도 곱해요.' }, { value: mul(cost, '10'), cause: 'calc', msg: '곱의 소수점 위치를 다시 확인해요.' }]),
        hints: [`필요한 휘발유 = ${per} × ${km}`, `= ${L}(L)`, `값 = ${L} × ${n(price)} = ${n(num(cost))}(원)`],
        solution: [`휘발유 = ${per} × ${km} = ${L}(L)`, `값 = ${L} × ${n(price)} = ${n(num(cost))}(원)`],
        key: `u4s1-top-fuel|${per}|${km}|${price}`,
        data: { per, km, price },
      };
    },
    verify(p) { const { per, km, price } = p.data; return close(num(p.answer.value), num(per) * km * price); },
  }));

  M5.addTemplates(list);

  // ---------- 예전 문제 틀에 단계 정하기 ----------
  const TIERS = {
    'u4s1-basic': [1], 'u4s1-life': [1, 2], 'u4s1-essay': [1, 2], 'u4s1-box': [2, 3],
    'u4s2-basic': [1], 'u4s2-times': [1, 2], 'u4s2-travel': [2],
    'u4s3-basic': [1], 'u4s3-area': [1, 2], 'u4s3-essay': [1, 2], 'u4s3-life': [2], 'u4s3-cards': [2, 3],
    'u4s4-pow': [1], 'u4s4-places': [1, 2], 'u4s4-known': [1, 2], 'u4s4-box': [2, 3],
  };
  for (const t of M5.templates) if (t.unit === 4 && TIERS[t.id]) t.tiers = TIERS[t.id];
})();
