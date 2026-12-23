// 6학년 1학기 1단원 분수의 나눗셈 — 응용·심화 문제 종류 더하기 + 🏔️ 최상위 유형 더하기 (2026-12)
//   응용(tiers [2]) = 두 단계·거꾸로, 심화([3]) = 조건·범위·잘못 계산
//   최상위: v 0 = 대표, 1~ = 변형. 풀이는 "식 = 값" 꼴 (🧭 같이 풀기)
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const F = M5.frac, T = M5.text, W = M5.words;
  const j = T.j;
  const K = F.key, M = F.mk;
  const fr = (n, d = 1) => F.make(n, d);
  const close = (a, b) => Math.abs(a - b) < 1e-9;
  const okF = (f, maxD = 200) => { f = F.parse(f); return !!f && f.n > 0 && f.d <= maxD && f.n / f.d < 500; };
  const FA = (f, unit) => (unit ? { type: 'frac', value: K(f), unit } : { type: 'frac', value: K(f) });
  const NA = (n, unit) => (unit ? { type: 'num', value: String(n), unit } : { type: 'num', value: String(n) });
  const pats = (ans, list) => {
    const seen = new Set([K(ans)]);
    return list.filter((pt) => { if (!pt.value || !okF(pt.value)) return false; const k = K(pt.value); if (seen.has(k)) return false; seen.add(k); pt.value = k; pt.soft = true; return true; });
  };
  const npats = (ans, list) => list.filter((pt, i, a) => Number(pt.value) > 0 && Number.isInteger(Number(pt.value)) && Number(pt.value) !== Number(ans) && a.findIndex((q) => Number(q.value) === Number(pt.value)) === i).map((pt) => Object.assign(pt, { value: String(pt.value) }));
  const ansNum = (p) => (p.answer.type === 'frac' ? F.toNumber(p.answer.value) : Number(p.answer.value));
  const vWant = (p) => close(ansNum(p), p.data.want);
  const A = (o) => Object.assign({ unit: 1, style: 'A', levels: [1, 4], verify: vWant }, o);
  const TOP = (o) => Object.assign({ unit: 1, style: 'A', levels: [4, 4], tier: 'top', verify: vWant }, o);
  const form = M5.topForm;
  const who = (r) => r.pick(W.names);
  const num = (f) => F.toNumber(f);
  const good = (...fs) => fs.every((f) => okF(f, 100));

  // ======================================================================
  // 응용 · 심화
  // ======================================================================
  // u1s1 응용: 똑같이 자른 것 중 몇 도막
  const s1ribbon = A({
    id: 'u1s1-ribbon', sub: 'u1s1', tiers: [2], styleName: '나눈 것 중 몇 도막',
    build(r) {
      const a = r.int(2, 12), b = r.int(3, 9), c = r.int(2, b - 1);
      if (a % b === 0) return null;
      const one = fr(a, b), ans = fr(a * c, b);
      const nm = who(r);
      return {
        text: `${j(nm, '이/가')} 길이가 ${a} m인 끈을 ${b}도막으로 똑같이 잘랐어요. 그중 ${c}도막으로 상자를 묶었어요. 상자를 묶은 끈은 몇 m인가요?`,
        answer: FA(ans, 'm'),
        patterns: pats(ans, [{ value: one, cause: 'condition', msg: `한 도막의 길이예요. ${c}도막이에요.` }, { value: fr(a, b * c), cause: 'concept', msg: `${c}도막은 한 도막의 ${c}배예요. 나누지 말고 곱해요.` }]),
        hints: ['먼저 한 도막의 길이를 구해요.', `한 도막: ${a} ÷ ${b} = ${M(one)}(m)`, `${c}도막: ${M(one)} × ${c} = ${M(ans)}(m)`],
        solution: [`한 도막: ${a} ÷ ${b} = ${M(one)}(m)`, `${c}도막: ${M(one)} × ${c} = ${M(ans)}(m)`],
        key: `u1s1-ribbon|${a}|${b}|${c}`,
        data: { want: (a * c) / b },
      };
    },
  });

  // u1s1 응용·심화: 나누고 다시 나누기
  const s1twice = A({
    id: 'u1s1-twice', sub: 'u1s1', tiers: [2, 3], styleName: '나누고 다시 나누기',
    build(r) {
      const a = r.int(2, 9), b = r.int(2, 6), c = r.int(2, 6);
      if (a % (b * c) === 0 || b * c > 30) return null;
      const bag = fr(a, b), ans = fr(a, b * c);
      return {
        text: `밀가루 ${a} kg을 봉지 ${b}개에 똑같이 나누어 담았어요. 그중 한 봉지를 ${c}명이 똑같이 나누어 가졌어요. 한 명이 가진 밀가루는 몇 kg인가요?`,
        answer: FA(ans, 'kg'),
        patterns: pats(ans, [{ value: bag, cause: 'condition', msg: '한 봉지의 양이에요. 그것을 다시 나누어요.' }, { value: fr(a, b + c), cause: 'concept', msg: `두 번 나누는 것은 ${b} × ${c}로 나누는 것과 같아요. 더하면 안 돼요.` }]),
        hints: ['한 봉지에 든 양을 먼저 구해요.', `한 봉지: ${a} ÷ ${b} = ${M(bag)}(kg)`, `한 명: ${M(bag)} ÷ ${c} = ${M(ans)}(kg)`],
        solution: [`한 봉지: ${a} ÷ ${b} = ${M(bag)}(kg)`, `한 명: ${M(bag)} ÷ ${c} = ${M(ans)}(kg)`],
        key: `u1s1-twice|${a}|${b}|${c}`,
        data: { want: a / (b * c) },
      };
    },
  });

  // u1s1 심화: 몫의 범위에 맞는 나누는 수의 개수
  const s1between = A({
    id: 'u1s1-between', sub: 'u1s1', tiers: [3], styleName: '몫의 범위로 □ 찾기',
    build(r) {
      const a = r.int(3, 25);
      const f = r.int(0, 1);
      if (f === 0) {
        // 1/2 < a/□ < 1 → a < □ < 2a
        const want = a - 1;
        return {
          text: `${a} ÷ □의 몫이 ⟪1/2⟫보다 크고 1보다 작아요. □ 안에 들어갈 수 있는 자연수는 모두 몇 개인가요?`,
          answer: NA(want, '개'),
          patterns: npats(want, [{ value: a + 1, cause: 'condition', msg: `${a}와 ${2 * a}는 들어가지 않아요. 몫이 정확히 1, ⟪1/2⟫이 되니까요.` }, { value: a, cause: 'condition', msg: `양 끝 수는 빼요: □는 ${a}보다 크고 ${2 * a}보다 작아요.` }]),
          hints: [`${a} ÷ □ = ⟪${a}/□⟫. 1보다 작으려면 □가 ${a}보다 커야 해요.`, `⟪1/2⟫ = ⟪${a}/${2 * a}⟫이니까 ⟪1/2⟫보다 크려면 □가 ${2 * a}보다 작아야 해요.`, `□: ${a + 1}부터 ${2 * a - 1}까지 → ${want}개`],
          solution: [`1보다 작으려면 □ > ${a}`, `⟪1/2⟫보다 크려면 □ < ${2 * a}`, `□ = ${a + 1}, …, ${2 * a - 1} → ${want}개`],
          key: `u1s1-between|0|${a}`,
          data: { want },
        };
      }
      // 1 < □/a < 2 (□ ÷ a) → a < □ < 2a
      const want = a - 1;
      return {
        text: `□ ÷ ${a}의 몫이 1보다 크고 2보다 작아요. □ 안에 들어갈 수 있는 자연수는 모두 몇 개인가요?`,
        answer: NA(want, '개'),
        patterns: npats(want, [{ value: a + 1, cause: 'condition', msg: `${a}와 ${2 * a}는 몫이 정확히 1, 2가 되어서 빼요.` }, { value: 2 * a, cause: 'concept', msg: '1보다 큰 수부터 세어요.' }]),
        hints: [`□ ÷ ${a} = ⟪□/${a}⟫이에요.`, `1 = ⟪${a}/${a}⟫, 2 = ⟪${2 * a}/${a}⟫이니까 □는 ${a}보다 크고 ${2 * a}보다 작아요.`, `□: ${a + 1}부터 ${2 * a - 1}까지 → ${want}개`],
        solution: [`⟪${a}/${a}⟫ < ⟪□/${a}⟫ < ⟪${2 * a}/${a}⟫`, `□ = ${a + 1}, …, ${2 * a - 1} → ${want}개`],
        key: `u1s1-between|1|${a}`,
        data: { want },
      };
    },
  });

  // u1s3 응용: 넓이로 다른 한 변 구하기
  const s3area = A({
    id: 'u1s3-area', sub: 'u1s3', tiers: [2], styleName: '넓이로 길이 구하기',
    build(r) {
      const d = r.int(2, 9), n0 = r.int(1, 3 * d), k = r.int(2, 9);
      const S = fr(n0, d);
      if (F.isInt(S) || !good(S)) return null;
      const tri = r.chance(0.5);
      const ans = tri ? F.mul(S, fr(2, k)) : F.mul(S, fr(1, k));
      if (!good(ans)) return null;
      return {
        text: tri
          ? `넓이가 ${M(S)} cm²인 삼각형의 밑변이 ${k} cm예요. 이 삼각형의 높이는 몇 cm인가요?`
          : `넓이가 ${M(S)} cm²인 직사각형의 가로가 ${k} cm예요. 세로는 몇 cm인가요?`,
        answer: FA(ans, 'cm'),
        patterns: pats(ans, tri ? [{ value: F.mul(S, fr(1, k)), cause: 'concept', msg: '삼각형의 넓이는 (밑변) × (높이) ÷ 2예요. 넓이에 2를 곱한 뒤 나누어요.' }, { value: F.mul(S, fr(k, 2)), cause: 'calc', msg: '밑변으로 나누어야 해요.' }] : [{ value: F.mul(S, fr(k, 1)), cause: 'concept', msg: '세로 = (넓이) ÷ (가로)예요. 곱하면 안 돼요.' }]),
        hints: tri ? ['(높이) = (넓이) × 2 ÷ (밑변)', `${M(S)} × 2 = ${M(F.mul(S, fr(2)))}`, `${M(F.mul(S, fr(2)))} ÷ ${k} = ${M(F.mul(S, fr(2)))} × ⟪1/${k}⟫ = ${M(ans)}(cm)`] : ['(세로) = (넓이) ÷ (가로)', `${M(S)} ÷ ${k} = ${M(S)} × ⟪1/${k}⟫`, `= ${M(ans)}(cm)`],
        solution: tri ? [`넓이 × 2: ${M(S)} × 2 = ${M(F.mul(S, fr(2)))}`, `높이: ${M(F.mul(S, fr(2)))} × ⟪1/${k}⟫ = ${M(ans)}(cm)`] : [`세로: ${M(S)} × ⟪1/${k}⟫ = ${M(ans)}(cm)`],
        key: `u1s3-area|${tri}|${K(S)}|${k}`,
        data: { want: num(ans) },
      };
    },
  });

  // u1s3 심화: 나누어야 할 것을 곱했어요
  const s3wrongmul = A({
    id: 'u1s3-wrongmul', sub: 'u1s3', tiers: [3], styleName: '나누어야 할 것을 곱했을 때',
    build(r) {
      const k = r.int(2, 6), d = r.int(2, 9), n0 = r.int(1, 2 * d);
      const x = fr(n0, d); // 어떤 수
      if (F.isInt(x)) return null;
      const wrong = F.mul(x, fr(k)), ans = F.mul(x, fr(1, k));
      if (!good(wrong, ans)) return null;
      return {
        text: `어떤 분수를 ${j(String(k), '으로/로')} 나누어야 할 것을 잘못하여 ${j(String(k), '을/를')} 곱했더니 ${M(wrong)}이 되었어요. 바르게 계산하면 얼마인가요?`.replace(`${M(wrong)}이`, j(M(wrong), '이/가')),
        answer: FA(ans),
        patterns: pats(ans, [{ value: x, cause: 'condition', msg: '어떤 수를 구했어요. 바르게 계산한 값은 그 수를 나눈 값이에요.' }, { value: F.mul(wrong, fr(1, k)), cause: 'condition', msg: '잘못 계산한 값을 나눈 거예요. 먼저 어떤 수를 구해요.' }]),
        hints: ['잘못 계산한 식부터 거꾸로: (어떤 수) × ' + k + ` = ${M(wrong)}`, `어떤 수: ${M(wrong)} ÷ ${k} = ${M(x)}`, `바른 계산: ${M(x)} ÷ ${k} = ${M(x)} × ⟪1/${k}⟫ = ${M(ans)}`],
        solution: [`어떤 수: ${M(wrong)} × ⟪1/${k}⟫ = ${M(x)}`, `바른 계산: ${M(x)} × ⟪1/${k}⟫ = ${M(ans)}`],
        key: `u1s3-wrongmul|${k}|${K(x)}`,
        data: { want: num(ans) },
      };
    },
  });

  // ======================================================================
  // 🏔️ 최상위
  // ======================================================================
  // u1s1: 나누고 모으고 다시 나누기 (거꾸로도)
  const t1relay = TOP({
    id: 'u1s1-top-relay', sub: 'u1s1', styleName: '최상위: 나누고 모아서 다시 나누기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = r.int(3, 12), b = r.int(3, 9), c = r.int(2, b - 1), d = r.int(2, 6);
      if (a % b === 0) return null;
      const one = fr(a, b), some = fr(a * c, b), ans = fr(a * c, b * d);
      if (!good(one, some, ans) || F.isInt(ans)) return null;
      if (f === 0) {
        return {
          text: `물 ${a} L를 병 ${b}개에 똑같이 나누어 담았어요. 그중 ${c}병의 물을 모아서 ${d}명이 똑같이 나누어 마셨어요. 한 명이 마신 물은 몇 L인가요?`,
          answer: FA(ans, 'L'),
          patterns: pats(ans, [{ value: fr(a, b * d), cause: 'condition', msg: `한 병이 아니라 ${c}병을 모아서 나누었어요.` }, { value: some, cause: 'condition', msg: `${c}병의 양이에요. ${d}명이 나누어요.` }]),
          hints: ['한 병 → 모은 병 → 한 명 순서로 구해요.', `한 병: ${a} ÷ ${b} = ${M(one)}(L), ${c}병: ${M(one)} × ${c} = ${M(some)}(L)`, `한 명: ${M(some)} ÷ ${d} = ${M(ans)}(L)`],
          solution: [`한 병: ${a} ÷ ${b} = ${M(one)}(L)`, `${c}병: ${M(one)} × ${c} = ${M(some)}(L)`, `한 명: ${M(some)} ÷ ${d} = ${M(ans)}(L)`],
          key: `u1s1-top-relay|0|${a}|${b}|${c}|${d}`,
          data: { want: num(ans) },
        };
      }
      return {
        text: `물을 병 ${b}개에 똑같이 나누어 담은 다음, 그중 ${c}병의 물을 모아서 ${d}명이 똑같이 나누어 마셨더니 한 명이 ${M(ans)} L씩 마셨어요. 처음 물은 몇 L였나요?`,
        answer: NA(a, 'L'),
        patterns: npats(a, [{ value: num(some) * b, cause: 'condition', msg: '거꾸로 갈 때 나눈 것은 곱하고, 곱한 것은 나누어요.' }]),
        hints: ['거꾸로 계산해요: 한 명 → 모은 물 → 한 병 → 처음 물', `모은 물: ${M(ans)} × ${d} = ${M(some)}(L), 한 병: ${M(some)} ÷ ${c} = ${M(one)}(L)`, `처음 물: ${M(one)} × ${b} = ${a}(L)`],
        solution: [`모은 물: ${M(ans)} × ${d} = ${M(some)}(L)`, `한 병: ${M(some)} ÷ ${c} = ${M(one)}(L)`, `처음 물: ${M(one)} × ${b} = ${a}(L)`],
        key: `u1s1-top-relay|1|${a}|${b}|${c}|${d}`,
        data: { want: a },
      };
    },
  });

  // u1s1: 한 명의 몫을 같게 만들기
  const t1even = TOP({
    id: 'u1s1-top-even', sub: 'u1s1', styleName: '최상위: 한 명의 몫을 같게',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = r.int(2, 9), b = r.int(3, 9);
      if (a % b === 0 || F.parse(fr(a, b)).d !== b) return null;
      const one = fr(a, b);
      const [n1, n2] = r.sample(W.names, 2);
      if (f === 0) {
        const d = b * r.int(2, 3), need = (a * d) / b, c = need - r.int(1, Math.max(1, need - 1));
        if (c <= 0 || c >= need) return null;
        const x = need - c;
        return {
          text: `${n1}네 모둠은 케이크 ${a}개를 ${b}명이 똑같이 나누어 먹었어요. ${n2}네 모둠은 ${d}명이 케이크 ${c}개를 나누어 먹으려고 해요. 두 모둠의 한 명의 몫이 같아지려면 ${n2}네 모둠에 케이크가 몇 개 더 있어야 하나요?`,
          answer: NA(x, '개'),
          patterns: npats(x, [{ value: need, cause: 'condition', msg: '필요한 케이크 전체의 수예요. 지금 있는 것을 빼요.' }]),
          hints: [`${n1}네 한 명의 몫을 먼저 구해요.`, `${n1}네 한 명: ${a} ÷ ${b} = ${M(one)}(개), ${n2}네에 필요한 케이크: ${M(one)} × ${d} = ${need}(개)`, `더 있어야 할 케이크: ${need} - ${c} = ${x}(개)`],
          solution: [`${n1}네 한 명: ${a} ÷ ${b} = ${M(one)}(개)`, `${n2}네에 필요한 케이크: ${M(one)} × ${d} = ${need}(개)`, `더 있어야 할 케이크: ${need} - ${c} = ${x}(개)`],
          key: `u1s1-top-even|0|${a}|${b}|${d}|${c}`,
          data: { want: x },
        };
      }
      const c = a * r.int(2, 3), people = (c * b) / a, d = people + r.int(1, 4);
      const y = d - people;
      return {
        text: `${n1}네 모둠은 케이크 ${a}개를 ${b}명이 똑같이 나누어 먹었어요. ${n2}네 모둠에는 케이크 ${c}개와 사람 ${d}명이 있어요. 두 모둠의 한 명의 몫이 같아지려면 ${n2}네 모둠에서 몇 명이 빠져야 하나요?`,
        answer: NA(y, '명'),
        patterns: npats(y, [{ value: people, cause: 'condition', msg: '남아야 하는 사람 수예요. 빠지는 사람 수를 구해요.' }]),
        hints: [`${n1}네 한 명의 몫: ${a} ÷ ${b} = ${M(one)}(개). 케이크 ${a}개를 ${b}명이 먹는 셈이에요.`, `케이크 ${c}개는 ${a}개의 ${c / a}배이니 사람도 ${b} × ${c / a} = ${people}(명)이어야 해요.`, `빠져야 할 사람: ${d} - ${people} = ${y}(명)`],
        solution: [`${n1}네 한 명: ${a} ÷ ${b} = ${M(one)}(개)`, `케이크가 몇 배: ${c} ÷ ${a} = ${c / a}`, `남아야 할 사람: ${b} × ${c / a} = ${people}(명)`, `빠져야 할 사람: ${d} - ${people} = ${y}(명)`],
        key: `u1s1-top-even|1|${a}|${b}|${c}|${d}`,
        data: { want: y },
      };
    },
  });

  // u1s1: 나누고 또 잘라서 이어 붙이기
  const t1piece = TOP({
    id: 'u1s1-top-piece', sub: 'u1s1', styleName: '최상위: 나누고 잘라서 이어 붙이기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = r.int(2, 9), b = r.int(2, 5), c = r.int(2, 5), x = r.int(2, b * c - 1);
      if (a % (b * c) === 0) return null;
      const each = fr(a, b), piece = fr(a, b * c), ans = F.mul(piece, fr(x));
      if (!good(each, piece, ans)) return null;
      if (f === 0) {
        return {
          text: `리본 ${a} m를 ${b}명이 똑같이 나누어 가졌어요. 각자 자기 리본을 다시 ${c}도막으로 똑같이 잘랐어요. 이 중 ${x}도막을 겹치지 않게 이어 붙이면 몇 m가 되나요?`,
          answer: FA(ans, 'm'),
          patterns: pats(ans, [{ value: F.mul(each, fr(x)), cause: 'condition', msg: '한 명의 리본을 다시 잘랐어요. 한 도막의 길이로 계산해요.' }, { value: piece, cause: 'condition', msg: `한 도막의 길이예요. ${x}도막이에요.` }]),
          hints: ['한 명의 리본 → 한 도막 → 이어 붙인 길이 순서로 구해요.', `한 명: ${a} ÷ ${b} = ${M(each)}(m), 한 도막: ${M(each)} ÷ ${c} = ${M(piece)}(m)`, `${x}도막: ${M(piece)} × ${x} = ${M(ans)}(m)`],
          solution: [`한 명: ${a} ÷ ${b} = ${M(each)}(m)`, `한 도막: ${M(each)} ÷ ${c} = ${M(piece)}(m)`, `${x}도막: ${M(piece)} × ${x} = ${M(ans)}(m)`],
          key: `u1s1-top-piece|0|${a}|${b}|${c}|${x}`,
          data: { want: num(ans) },
        };
      }
      const k = r.int(2, 4); // 겹친 곳 k-1군데, 한 곳에 1/(2bc)? → 겹친 길이 piece의 절반
      const lap = F.mul(piece, fr(1, 2)), tot = F.sub(F.mul(piece, fr(k)), F.mul(lap, fr(k - 1)));
      if (!good(lap, tot) || k > b * c) return null;
      return {
        text: `리본 ${a} m를 ${b}명이 똑같이 나누어 가졌어요. 각자 자기 리본을 다시 ${c}도막으로 똑같이 잘랐어요. 이 중 ${k}도막을 한 도막 길이의 반씩 겹치게 한 줄로 이어 붙이면 전체 길이는 몇 m인가요?`,
        answer: FA(tot, 'm'),
        patterns: pats(tot, [{ value: F.mul(piece, fr(k)), cause: 'condition', msg: '겹친 부분을 빼야 해요.' }, { value: F.sub(F.mul(piece, fr(k)), F.mul(lap, fr(k))), cause: 'calc', msg: `${k}도막을 이으면 겹친 곳은 ${k - 1}군데예요.` }]),
        hints: [`한 도막: ${a} ÷ ${b} ÷ ${c} = ${M(piece)}(m), 겹친 길이: ${M(piece)} ÷ 2 = ${M(lap)}(m)`, `${k}도막을 이으면 겹친 곳은 ${k - 1}군데예요.`, `${M(piece)} × ${k} - ${M(lap)} × ${k - 1} = ${M(tot)}(m)`],
        solution: [`한 도막: ${a} ÷ ${b * c} = ${M(piece)}(m)`, `겹친 한 곳: ${M(piece)} ÷ 2 = ${M(lap)}(m)`, `도막의 합: ${M(piece)} × ${k} = ${M(F.mul(piece, fr(k)))}(m)`, `전체: ${M(F.mul(piece, fr(k)))} - ${M(lap)} × ${k - 1} = ${M(tot)}(m)`],
        key: `u1s1-top-piece|1|${a}|${b}|${c}|${k}`,
        data: { want: num(tot) },
      };
    },
  });

  // u1s2: 페인트로 칠하는 넓이
  const t2paint = TOP({
    id: 'u1s2-top-paint', sub: 'u1s2', styleName: '최상위: 1 L로 칠하는 넓이',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const q = r.int(2, 9), p = r.int(q + 1, 4 * q), n = r.int(2, 6), m = r.int(2, 7);
      const S = fr(p, q);
      if (F.isInt(S) || m === n) return null;
      const one = F.mul(S, fr(1, n)), ans = F.mul(one, fr(m));
      if (!good(S, one, ans)) return null;
      if (f === 0) {
        return {
          text: `페인트 ${n} L로 넓이가 ${M(S)} m²인 벽을 칠했어요. 같은 빠르기로 페인트를 쓴다면 페인트 ${m} L로는 몇 m²를 칠할 수 있나요?`,
          answer: FA(ans, 'm²'),
          patterns: pats(ans, [{ value: one, cause: 'condition', msg: `1 L로 칠하는 넓이예요. ${m} L예요.` }, { value: F.mul(S, fr(m, 1)), cause: 'concept', msg: '먼저 1 L로 칠하는 넓이를 구해요.' }]),
          hints: ['먼저 페인트 1 L로 칠하는 넓이를 구해요.', `1 L: ${M(S)} ÷ ${n} = ${M(one)}(m²)`, `${m} L: ${M(one)} × ${m} = ${M(ans)}(m²)`],
          solution: [`1 L: ${M(S)} ÷ ${n} = ${M(one)}(m²)`, `${m} L: ${M(one)} × ${m} = ${M(ans)}(m²)`],
          key: `u1s2-top-paint|0|${K(S)}|${n}|${m}`,
          data: { want: num(ans) },
        };
      }
      const L = fr(p, q), oneL = F.mul(L, fr(1, n)), need = F.mul(oneL, fr(m));
      return {
        text: `페인트 ${M(L)} L로 넓이가 ${n} m²인 벽을 칠했어요. 같은 빠르기로 페인트를 쓴다면 넓이가 ${m} m²인 벽을 칠하는 데 페인트가 몇 L 필요한가요?`,
        answer: FA(need, 'L'),
        patterns: pats(need, [{ value: oneL, cause: 'condition', msg: `1 m²에 드는 양이에요. ${m} m²예요.` }, { value: F.mul(L, fr(m)), cause: 'concept', msg: '먼저 1 m²에 드는 페인트를 구해요.' }]),
        hints: ['먼저 벽 1 m²를 칠하는 데 드는 페인트를 구해요.', `1 m²: ${M(L)} ÷ ${n} = ${M(oneL)}(L)`, `${m} m²: ${M(oneL)} × ${m} = ${M(need)}(L)`],
        solution: [`1 m²: ${M(L)} ÷ ${n} = ${M(oneL)}(L)`, `${m} m²: ${M(oneL)} × ${m} = ${M(need)}(L)`],
        key: `u1s2-top-paint|1|${K(L)}|${n}|${m}`,
        data: { want: num(need) },
      };
    },
  });

  // u1s2: 나누어 받은 몫의 일부를 다시 주기
  const t2give = TOP({
    id: 'u1s2-top-give', sub: 'u1s2', styleName: '최상위: 나누어 받고 다시 나누어 주기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const q = r.int(2, 9), p = r.int(q + 1, 5 * q), n = r.int(2, 5), k = r.int(2, 4);
      const L = fr(p, q);
      if (F.isInt(L)) return null;
      const share = F.mul(L, fr(1, n)), give = F.mul(share, fr(1, k)), left = F.sub(share, give);
      if (!good(share, give, left)) return null;
      const nm = who(r);
      if (f === 0) {
        return {
          text: `주스 ${M(L)} L를 ${n}명이 똑같이 나누어 가졌어요. ${j(nm, '은/는')} 자기 주스를 ${k}등분 하여 그중 한 부분을 동생에게 주었어요. ${nm}에게 남은 주스는 몇 L인가요?`,
          answer: FA(left, 'L'),
          patterns: pats(left, [{ value: give, cause: 'condition', msg: '동생에게 준 양이에요. 남은 양을 구해요.' }, { value: share, cause: 'condition', msg: '처음 받은 양이에요. 동생에게 준 만큼 빼요.' }]),
          hints: [`${nm}가 받은 주스 → 동생에게 준 주스 → 남은 주스`.replace(`${nm}가`, j(nm, '이/가')), `받은 주스: ${M(L)} ÷ ${n} = ${M(share)}(L), 준 주스: ${M(share)} ÷ ${k} = ${M(give)}(L)`, `남은 주스: ${M(share)} - ${M(give)} = ${M(left)}(L)`],
          solution: [`받은 주스: ${M(L)} ÷ ${n} = ${M(share)}(L)`, `준 주스: ${M(share)} ÷ ${k} = ${M(give)}(L)`, `남은 주스: ${M(share)} - ${M(give)} = ${M(left)}(L)`],
          key: `u1s2-top-give|0|${K(L)}|${n}|${k}`,
          data: { want: num(left) },
        };
      }
      return {
        text: `주스를 ${n}명이 똑같이 나누어 가졌어요. ${j(nm, '은/는')} 자기 주스를 ${k}등분 하여 그중 한 부분을 동생에게 주었더니 ${M(left)} L가 남았어요. 처음 주스는 몇 L였나요?`,
        answer: FA(L, 'L'),
        patterns: pats(L, [{ value: share, cause: 'condition', msg: `${nm}가 받은 양이에요. 처음 주스는 그 ${n}배예요.`.replace(`${nm}가`, j(nm, '이/가')) }, { value: F.mul(left, fr(n)), cause: 'concept', msg: `남은 양은 받은 양을 ${k}등분 한 것 중 ${k - 1}부분이에요.` }]),
        hints: [`남은 주스는 받은 주스를 ${k}등분 한 것 중 ${k - 1}부분이에요.`, `한 부분: ${M(left)} ÷ ${k - 1} = ${M(give)}(L), 받은 주스: ${M(give)} × ${k} = ${M(share)}(L)`, `처음 주스: ${M(share)} × ${n} = ${M(L)}(L)`],
        solution: [`한 부분: ${M(left)} ÷ ${k - 1} = ${M(give)}(L)`, `받은 주스: ${M(give)} × ${k} = ${M(share)}(L)`, `처음 주스: ${M(share)} × ${n} = ${M(L)}(L)`],
        key: `u1s2-top-give|1|${K(L)}|${n}|${k}`,
        data: { want: num(L) },
      };
    },
  });

  // u1s2: 정사각형을 이어 붙인 직사각형
  const t2squares = TOP({
    id: 'u1s2-top-squares', sub: 'u1s2', styleName: '최상위: 정사각형을 이어 붙인 직사각형',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const n = r.int(2, 5), q = r.int(2, 9), p = r.int(q + 1, 6 * q);
      const P = fr(p, q);
      if (F.isInt(P)) return null;
      const sides = 2 * n + 2, a = F.mul(P, fr(1, sides)), w = F.mul(a, fr(n));
      if (!good(a, w)) return null;
      const ask = f === 0 ? 'w' : 'a2';
      const ans = ask === 'w' ? w : F.mul(a, fr(4));
      return {
        text: `크기가 같은 정사각형 ${n}개를 겹치지 않게 한 줄로 이어 붙여 직사각형을 만들었어요. 이 직사각형의 둘레가 ${M(P)} cm일 때, ${ask === 'w' ? '직사각형의 가로(긴 변)는 몇 cm인가요?' : '정사각형 한 개의 둘레는 몇 cm인가요?'}`,
        answer: FA(ans, 'cm'),
        figure: { type: 'geo', polys: Array.from({ length: n }, (_, i) => ({ pts: [[i, 0], [i + 1, 0], [i + 1, 1], [i, 1]], cls: 'shape-a' })), scale: 34, pad: 0.4 },
        patterns: pats(ans, [{ value: F.mul(P, fr(1, 4 * n)), cause: 'concept', msg: `둘레는 정사각형 한 변의 ${sides}배예요. 붙은 변은 둘레에 들어가지 않아요.` }, { value: a, cause: 'condition', msg: '정사각형 한 변의 길이예요.' }]),
        hints: [`둘레를 이루는 정사각형의 변: 위 ${n}개 + 아래 ${n}개 + 양 끝 2개 = ${sides}개`, `한 변: ${M(P)} ÷ ${sides} = ${M(a)}(cm)`, ask === 'w' ? `가로: ${M(a)} × ${n} = ${M(w)}(cm)` : `정사각형의 둘레: ${M(a)} × 4 = ${M(ans)}(cm)`],
        solution: [`둘레를 이루는 변의 수: ${n} × 2 + 2 = ${sides}`, `한 변: ${M(P)} ÷ ${sides} = ${M(a)}(cm)`, ask === 'w' ? `가로: ${M(a)} × ${n} = ${M(w)}(cm)` : `정사각형의 둘레: ${M(a)} × 4 = ${M(ans)}(cm)`],
        key: `u1s2-top-squares|${ask}|${n}|${K(P)}`,
        data: { want: num(ans) },
      };
    },
  });

  // u1s3: 두 번 나눈 수로 어떤 수 구하기
  const t3chain = TOP({
    id: 'u1s3-top-twodiv', sub: 'u1s3', styleName: '최상위: 두 번 나눈 결과로 다시 계산',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = r.int(2, 6), b = r.int(2, 6), q = r.int(2, 9), p = r.int(1, 3 * q);
      const res = fr(p, q);
      if (F.isInt(res)) return null;
      const x = F.mul(res, fr(a * b));
      const ans = f === 0 ? F.mul(x, fr(1, a + b)) : F.mul(x, fr(1, a * b * a));
      if (!good(x, ans)) return null;
      return {
        text: `어떤 수를 ${a}로 나누고, 그 몫을 다시 ${b}로 나누었더니 ${M(res)}이 되었어요. ${f === 0 ? `어떤 수를 ${j(String(a + b), '으로/로')} 나누면 얼마인가요?` : `어떤 수를 ${a}로 나누고, ${b}로 나누고, 다시 ${a}로 나누면 얼마인가요?`}`.replace(`${M(res)}이`, j(M(res), '이/가')),
        answer: FA(ans),
        patterns: pats(ans, [{ value: x, cause: 'condition', msg: '어떤 수를 구했어요. 그 수로 다시 계산해요.' }, { value: F.mul(res, fr(1, f === 0 ? a + b : a)), cause: 'condition', msg: '어떤 수를 먼저 구해야 해요.' }]),
        hints: ['거꾸로 계산해서 어떤 수부터 구해요.', `어떤 수: ${M(res)} × ${b} × ${a} = ${M(x)}`, f === 0 ? `${M(x)} ÷ ${a + b} = ${M(ans)}` : `${M(x)} ÷ ${a} ÷ ${b} ÷ ${a} = ${M(res)} ÷ ${a} = ${M(ans)}`],
        solution: [`어떤 수: ${M(res)} × ${a * b} = ${M(x)}`, f === 0 ? `${M(x)} × ⟪1/${a + b}⟫ = ${M(ans)}` : `${M(x)} × ⟪1/${a * b * a}⟫ = ${M(ans)}`],
        key: `u1s3-top-twodiv|${f}|${a}|${b}|${K(res)}`,
        data: { want: num(ans) },
      };
    },
  });

  // u1s3: 나누어 쓰는 날이 늘어나면
  const t3days = TOP({
    id: 'u1s3-top-days', sub: 'u1s3', styleName: '최상위: 나누어 쓰는 날이 늘어나면',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const q = r.int(2, 9), p = r.int(q + 1, 6 * q), n = r.int(2, 6), m = r.int(1, 4);
      const S = fr(p, q);
      if (F.isInt(S)) return null;
      const A0 = F.mul(S, fr(1, n)), B0 = F.mul(S, fr(1, n + m)), ans = F.sub(A0, B0);
      if (!good(A0, B0, ans)) return null;
      const thing = f === 0 ? ['설탕', 'kg'] : ['물감', 'L'];
      return {
        text: `${thing[0]} ${M(S)} ${thing[1]}을 ${n}일 동안 똑같이 나누어 쓰려고 했는데, ${n + m}일 동안 똑같이 나누어 쓰기로 했어요. 하루에 쓰는 ${thing[0]}은 처음보다 몇 ${thing[1]} 줄어드나요?`.replace(`${thing[0]} ${M(S)} ${thing[1]}을`, `${thing[0]} ${M(S)} ${thing[1]}${thing[1] === 'L' ? '를' : '을'}`).replace(`쓰는 ${thing[0]}은`, `쓰는 ${j(thing[0], '은/는')}`),
        answer: FA(ans, thing[1]),
        patterns: pats(ans, [{ value: F.mul(S, fr(1, m)), cause: 'concept', msg: '늘어난 날 수로 나누는 것이 아니에요. 두 경우의 하루 양을 각각 구해 빼요.' }, { value: B0, cause: 'condition', msg: '바뀐 뒤 하루 양이에요. 처음과의 차를 구해요.' }]),
        hints: ['처음 하루 양과 바뀐 뒤 하루 양을 각각 구해요.', `처음: ${M(S)} × ⟪1/${n}⟫ = ${M(A0)}, 바뀐 뒤: ${M(S)} × ⟪1/${n + m}⟫ = ${M(B0)}`, `줄어든 양: ${M(A0)} - ${M(B0)} = ${M(ans)}(${thing[1]})`],
        solution: [`처음 하루: ${M(S)} × ⟪1/${n}⟫ = ${M(A0)}(${thing[1]})`, `바뀐 뒤 하루: ${M(S)} × ⟪1/${n + m}⟫ = ${M(B0)}(${thing[1]})`, `줄어든 양: ${M(A0)} - ${M(B0)} = ${M(ans)}(${thing[1]})`],
        key: `u1s3-top-days|${f}|${K(S)}|${n}|${m}`,
        data: { want: num(ans) },
      };
    },
  });

  // u1s3: 두 끈에서 자른 도막 합치기
  const t3twotape = TOP({
    id: 'u1s3-top-twotape', sub: 'u1s3', styleName: '최상위: 두 끈의 도막을 합치기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const q1 = r.int(2, 6), p1 = r.int(q1 + 1, 4 * q1), q2 = r.int(2, 6), p2 = r.int(q2 + 1, 4 * q2);
      const L1 = fr(p1, q1), L2 = fr(p2, q2);
      if (F.isInt(L1) || F.isInt(L2)) return null;
      const a = r.int(3, 6), b = r.int(2, a - 1), c = r.int(2, 5);
      const x = F.mul(L1, fr(b, a)), y = F.mul(L2, fr(1, c));
      const ans = f === 0 ? F.add(x, y) : F.sub(x, y);
      if (!good(x, y, ans) || F.cmp(ans, fr(0)) <= 0 || b >= a) return null;
      const [n1, n2] = r.sample(W.names, 2);
      return {
        text: `${n1}는 ${M(L1)} m인 끈을 ${a}도막으로 똑같이 잘라 그중 ${b}도막을 가졌고, ${n2}는 ${M(L2)} m인 끈을 ${c}도막으로 똑같이 잘라 그중 1도막을 가졌어요. ${f === 0 ? '두 사람이 가진 끈은 모두 몇 m인가요?' : `${n1}는 ${n2}보다 끈을 몇 m 더 가졌나요?`}`.replace(`${n1}는`, j(n1, '은/는')).replace(`${n2}는`, j(n2, '은/는')).replace(`${n1}는`, j(n1, '은/는')),
        answer: FA(ans, 'm'),
        patterns: pats(ans, [{ value: f === 0 ? F.add(F.mul(L1, fr(1, a)), y) : F.sub(F.mul(L1, fr(1, a)), y), cause: 'condition', msg: `${n1}는 ${b}도막을 가졌어요.`.replace(`${n1}는`, j(n1, '은/는')) }, { value: f === 0 ? F.add(L1, L2) : F.sub(L1, L2), cause: 'concept', msg: '끈 전체가 아니라 가진 도막의 길이로 계산해요.' }]),
        hints: ['두 사람이 가진 끈의 길이를 각각 구해요.', `${n1}: ${M(L1)} × ⟪${b}/${a}⟫ = ${M(x)}(m), ${n2}: ${M(L2)} × ⟪1/${c}⟫ = ${M(y)}(m)`, f === 0 ? `${M(x)} + ${M(y)} = ${M(ans)}(m)` : `${M(x)} - ${M(y)} = ${M(ans)}(m)`],
        solution: [`${n1}: ${M(L1)} × ⟪${b}/${a}⟫ = ${M(x)}(m)`, `${n2}: ${M(L2)} × ⟪1/${c}⟫ = ${M(y)}(m)`, f === 0 ? `합: ${M(x)} + ${M(y)} = ${M(ans)}(m)` : `차: ${M(x)} - ${M(y)} = ${M(ans)}(m)`],
        key: `u1s3-top-twotape|${f}|${K(L1)}|${a}|${b}|${K(L2)}|${c}`,
        data: { want: num(ans) },
      };
    },
  });

  // u1s4: 정다각형 울타리 → 다른 정다각형
  const t4poly = TOP({
    id: 'u1s4-top-poly', sub: 'u1s4', styleName: '최상위: 한 변이 같은 두 정다각형',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const n = r.int(3, 8), k = r.int(3, 9), d = r.int(2, 7), w = r.int(1, 9), nn = r.int(1, d - 1);
      if (n === k) return null;
      const P = F.mixed(w, nn, d);
      const a = F.mul(P, fr(1, n));
      const ans = f === 0 ? F.mul(a, fr(k)) : F.sub(F.mul(a, fr(k)), P);
      if (!good(a, ans) || F.cmp(ans, fr(0)) <= 0) return null;
      const POLY = { 3: '정삼각형', 4: '정사각형', 5: '정오각형', 6: '정육각형', 7: '정칠각형', 8: '정팔각형', 9: '정구각형' };
      return {
        text: `둘레가 ${M(P)} m인 ${POLY[n]} 모양의 꽃밭이 있어요. 이 꽃밭과 한 변의 길이가 같은 ${POLY[k]} 모양의 꽃밭을 새로 만들려고 해요. ${f === 0 ? `새 꽃밭의 둘레는 몇 m인가요?` : `새 꽃밭의 둘레는 처음 꽃밭의 둘레보다 몇 m 더 긴가요?`}`,
        answer: FA(ans, 'm'),
        patterns: pats(ans, [{ value: a, cause: 'condition', msg: '한 변의 길이예요. 새 꽃밭의 둘레를 구해요.' }, { value: F.mul(P, fr(1, k)), cause: 'concept', msg: `처음 꽃밭은 ${POLY[n]}이라 변이 ${n}개예요.` }]),
        hints: [`${POLY[n]}의 한 변 = (둘레) ÷ ${n}`, `한 변: ${M(P)} ÷ ${n} = ${M(a)}(m), 새 꽃밭의 둘레: ${M(a)} × ${k} = ${M(F.mul(a, fr(k)))}(m)`, f === 0 ? `그래서 ${M(ans)} m예요.` : `${M(F.mul(a, fr(k)))} - ${M(P)} = ${M(ans)}(m)`],
        solution: [`한 변: ${M(P)} ÷ ${n} = ${M(a)}(m)`, `새 꽃밭의 둘레: ${M(a)} × ${k} = ${M(F.mul(a, fr(k)))}(m)`, ...(f === 0 ? [] : [`차: ${M(F.mul(a, fr(k)))} - ${M(P)} = ${M(ans)}(m)`])],
        key: `u1s4-top-poly|${f}|${n}|${k}|${K(P)}`,
        data: { want: num(ans) },
      };
    },
  });

  // u1s4: 책이 든 상자에서 몇 권 꺼내기
  const t4books = TOP({
    id: 'u1s4-top-books', sub: 'u1s4', styleName: '최상위: 상자에서 꺼낸 뒤의 무게',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const n = r.int(3, 8), d = r.int(2, 6), bw = F.make(r.int(1, d - 1), d), d2 = r.int(2, 9);
      const book = F.make(r.int(d2 + 1, 3 * d2), d2);
      if (F.isInt(book)) return null;
      const books = F.mul(book, fr(n)), W0 = F.add(books, bw);
      const m = r.int(1, n - 1);
      const after = F.sub(W0, F.mul(book, fr(m)));
      if (!good(W0, books, after) || F.isInt(W0)) return null;
      if (f === 0) {
        return {
          text: `무게가 같은 책 ${n}권이 든 상자의 무게가 ${M(W0)} kg이에요. 빈 상자의 무게는 ${M(bw)} kg이에요. 이 상자에서 책 ${m}권을 꺼내면 상자의 무게는 몇 kg이 되나요?`,
          answer: FA(after, 'kg'),
          patterns: pats(after, [{ value: F.sub(books, F.mul(book, fr(m))), cause: 'condition', msg: '빈 상자의 무게도 들어가요.' }, { value: F.mul(book, fr(n - m)), cause: 'condition', msg: '남은 책의 무게예요. 빈 상자의 무게를 더해요.' }]),
          hints: ['책 전체의 무게 → 책 한 권의 무게 → 꺼낸 뒤의 무게', `책 ${n}권: ${M(W0)} - ${M(bw)} = ${M(books)}(kg), 한 권: ${M(books)} ÷ ${n} = ${M(book)}(kg)`, `꺼낸 뒤: ${M(W0)} - ${M(book)} × ${m} = ${M(after)}(kg)`],
          solution: [`책 ${n}권: ${M(W0)} - ${M(bw)} = ${M(books)}(kg)`, `한 권: ${M(books)} ÷ ${n} = ${M(book)}(kg)`, `꺼낸 책: ${M(book)} × ${m} = ${M(F.mul(book, fr(m)))}(kg)`, `꺼낸 뒤: ${M(W0)} - ${M(F.mul(book, fr(m)))} = ${M(after)}(kg)`],
          key: `u1s4-top-books|0|${n}|${K(bw)}|${K(book)}|${m}`,
          data: { want: num(after) },
        };
      }
      return {
        text: `무게가 같은 책 ${n}권이 든 상자의 무게가 ${M(W0)} kg이에요. 이 상자에서 책 ${m}권을 꺼냈더니 ${M(after)} kg이 되었어요. 빈 상자의 무게는 몇 kg인가요?`,
        answer: FA(bw, 'kg'),
        patterns: pats(bw, [{ value: book, cause: 'condition', msg: '책 한 권의 무게예요.' }, { value: F.sub(W0, after), cause: 'condition', msg: `꺼낸 책 ${m}권의 무게예요.` }]),
        hints: [`꺼낸 책 ${m}권의 무게: ${M(W0)} - ${M(after)}`, `${M(F.sub(W0, after))} ÷ ${m} = ${M(book)}(kg)이 책 한 권, 책 ${n}권은 ${M(books)} kg`, `빈 상자: ${M(W0)} - ${M(books)} = ${M(bw)}(kg)`],
        solution: [`꺼낸 책: ${M(W0)} - ${M(after)} = ${M(F.sub(W0, after))}(kg)`, `한 권: ${M(F.sub(W0, after))} ÷ ${m} = ${M(book)}(kg)`, `책 ${n}권: ${M(book)} × ${n} = ${M(books)}(kg)`, `빈 상자: ${M(W0)} - ${M(books)} = ${M(bw)}(kg)`],
        key: `u1s4-top-books|1|${n}|${K(bw)}|${K(book)}|${m}`,
        data: { want: num(bw) },
      };
    },
  });

  // u1s4: 두 사람의 빠르기 비교
  const t4walk = TOP({
    id: 'u1s4-top-walk', sub: 'u1s4', styleName: '최상위: 일정한 빠르기로 걷기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const d1 = r.int(2, 6), D1 = F.mixed(r.int(4, 12), r.int(1, d1 - 1), d1), n1 = r.int(2, 4);
      const d2 = r.int(2, 6), D2 = F.mixed(r.int(4, 12), r.int(1, d2 - 1), d2), n2 = r.int(2, 4);
      const s1 = F.mul(D1, fr(1, n1)), s2 = F.mul(D2, fr(1, n2));
      const t = r.int(2, 5);
      if (F.eq(s1, s2) || !good(s1, s2)) return null;
      const [a, b] = r.sample(W.names, 2);
      const big = F.cmp(s1, s2) > 0;
      const ans = f === 0 ? F.mul(big ? F.sub(s1, s2) : F.sub(s2, s1), fr(t)) : F.mul(F.add(s1, s2), fr(t));
      if (!good(ans)) return null;
      return {
        text: `${j(a, '은/는')} ${M(D1)} km를 ${n1}시간 동안, ${j(b, '은/는')} ${M(D2)} km를 ${n2}시간 동안 일정한 빠르기로 걸었어요. ${f === 0 ? `같은 빠르기로 두 사람이 같은 곳에서 같은 방향으로 동시에 출발하면, ${t}시간 뒤 두 사람 사이의 거리는 몇 km인가요?` : `같은 빠르기로 두 사람이 같은 곳에서 반대 방향으로 동시에 출발하면, ${t}시간 뒤 두 사람 사이의 거리는 몇 km인가요?`}`,
        answer: FA(ans, 'km'),
        patterns: pats(ans, [{ value: f === 0 ? F.mul(F.add(s1, s2), fr(t)) : F.mul(big ? F.sub(s1, s2) : F.sub(s2, s1), fr(t)), cause: 'concept', msg: f === 0 ? '같은 방향이면 1시간에 걷는 거리의 차만큼 멀어져요.' : '반대 방향이면 1시간에 걷는 거리의 합만큼 멀어져요.' }, { value: f === 0 ? F.sub(F.mul(big ? s1 : s2, fr(t)), fr(0)) : F.mul(s1, fr(t)), cause: 'condition', msg: '한 사람이 걸은 거리예요.' }]),
        hints: ['1시간 동안 걷는 거리를 각각 구해요.', `${a}: ${M(D1)} ÷ ${n1} = ${M(s1)}(km), ${b}: ${M(D2)} ÷ ${n2} = ${M(s2)}(km)`, f === 0 ? `1시간에 ${M(big ? F.sub(s1, s2) : F.sub(s2, s1))} km씩 멀어져요. × ${t} = ${M(ans)}(km)` : `1시간에 ${M(F.add(s1, s2))} km씩 멀어져요. × ${t} = ${M(ans)}(km)`],
        solution: [`${a} 1시간: ${M(D1)} ÷ ${n1} = ${M(s1)}(km)`, `${b} 1시간: ${M(D2)} ÷ ${n2} = ${M(s2)}(km)`, f === 0 ? `1시간에 멀어지는 거리: ${big ? `${M(s1)} - ${M(s2)}` : `${M(s2)} - ${M(s1)}`} = ${M(big ? F.sub(s1, s2) : F.sub(s2, s1))}(km)` : `1시간에 멀어지는 거리: ${M(s1)} + ${M(s2)} = ${M(F.add(s1, s2))}(km)`, `${t}시간 뒤: ${M(f === 0 ? (big ? F.sub(s1, s2) : F.sub(s2, s1)) : F.add(s1, s2))} × ${t} = ${M(ans)}(km)`],
        key: `u1s4-top-walk|${f}|${K(D1)}|${n1}|${K(D2)}|${n2}|${t}`,
        data: { want: num(ans) },
      };
    },
  });

  M5.addTemplates([
    s1ribbon, s1twice, s1between, s3area, s3wrongmul,
    t1relay, t1even, t1piece, t2paint, t2give, t2squares, t3chain, t3days, t3twotape, t4poly, t4books, t4walk,
  ]);
})();
