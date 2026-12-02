// 6학년 1학기 1단원 🧩 사고력 문제 (분수의 나눗셈)
//   갈래: 경우의 수 · 규칙 찾기 · 논리·추론 · 거꾸로 생각하기 · 생활 속 문제
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const F = M5.frac, T = M5.text;
  const j = T.j;
  const U = M5.u1div;
  const K = F.key, M = F.mk;
  const think = (o) => Object.assign({ unit: 1, style: 'B', levels: [1, 4] }, o);
  const close = (a, b) => Math.abs(a - b) < 1e-9;
  const okF = (f) => { f = F.parse(f); return !!f && f.n > 0 && f.d <= 100 && f.n / f.d < 500; };
  const fpats = (ans, list) => {
    const seen = new Set([K(ans)]);
    return list.filter((pt) => { if (!okF(pt.value)) return false; const k = K(pt.value); if (seen.has(k)) return false; seen.add(k); pt.value = k; return true; });
  };

  // 경우의 수: □ ÷ b의 몫이 범위에 드는 자연수 □
  const tRange = think({
    id: 'u1s1-think-range', sub: 'u1s1', styleName: '경우의 수',
    build(r, lv) {
      const b = r.int(3, lv <= 2 ? 9 : 12);
      const lo = F.make(r.int(1, b - 2), b);
      const hiW = lv <= 2 ? 1 : r.int(1, 2);
      const hi = F.make(hiW);
      const xs = []; for (let x = 1; x < 100; x++) { const q = F.make(x, b); if (F.cmp(q, lo) > 0 && F.cmp(q, hi) < 0) xs.push(x); }
      if (xs.length < 2) return null;
      const ans = xs.length;
      const incl = []; for (let x = 1; x < 100; x++) { const q = F.make(x, b); if (F.cmp(q, lo) >= 0 && F.cmp(q, hi) <= 0) incl.push(x); }
      return {
        text: `□ ÷ ${b}의 몫이 ${M(lo)}보다 크고 ${hiW}보다 작아요. □ 안에 들어갈 수 있는 자연수는 모두 몇 개인가요?`,
        answer: { type: 'num', value: String(ans), unit: '개' },
        patterns: [{ value: String(incl.length), cause: 'condition', msg: '"보다 크고, 보다 작은"에는 경계의 수가 들어가지 않아요.' }].filter((pt) => Number(pt.value) !== ans),
        hints: [`□ ÷ ${b} = ⟪□/${b}⟫이에요.`, `${M(lo)} = ⟪${lo.n * (b / lo.d)}/${b}⟫, ${hiW} = ⟪${hiW * b}/${b}⟫로 분모를 ${b}로 맞춰 비교해요.`, `□ = ${xs.join(', ')} → ${ans}개`],
        solution: [`□ ÷ ${b} = ⟪□/${b}⟫이 ⟪${lo.n * (b / lo.d)}/${b}⟫보다 크고 ⟪${hiW * b}/${b}⟫보다 작아요.`, `□: ${xs[0]}부터 ${xs[xs.length - 1]}까지 → 모두: ${ans}개`],
        key: `u1s1-think-range|${b}|${K(lo)}|${hiW}`,
        data: { b, lo: K(lo), hiW },
      };
    },
    verify(p) { const { b, lo, hiW } = p.data; let c = 0; for (let x = 1; x < 200; x++) if (x / b > F.toNumber(lo) + 1e-12 && x / b < hiW - 1e-12) c++; return c === Number(p.answer.value); },
  });

  // 경우의 수: 수 카드로 만든 (한 자리 수) ÷ (한 자리 수)
  const tCards = think({
    id: 'u1s1-think-cards', sub: 'u1s1', styleName: '경우의 수',
    build(r) {
      const ds = r.sample([2, 3, 4, 5, 6, 7, 8, 9], 4).sort((a, b) => a - b);
      const big = r.chance(0.5);
      const a = big ? ds[3] : ds[0], b = big ? ds[0] : ds[3];
      const ans = F.make(a, b);
      return {
        text: `수 카드 4장 중에서 2장을 골라 한 번씩만 사용하여 (한 자리 수) ÷ (한 자리 수)를 만들려고 해요. 몫이 가장 ${big ? '큰' : '작은'} 나눗셈의 몫을 분수로 나타내세요.`,
        figure: { type: 'cards', nums: ds },
        answer: { type: 'frac', value: K(ans) },
        patterns: fpats(ans, [{ value: F.make(b, a), cause: 'concept', msg: `몫이 가장 ${big ? '크려면 나누어지는 수는 크게, 나누는 수는 작게' : '작으려면 나누어지는 수는 작게, 나누는 수는 크게'} 해요.` }, { value: F.make(big ? ds[3] : ds[0], ds[1] === (big ? ds[0] : ds[3]) ? ds[2] : (big ? ds[1] : ds[2])), cause: 'calc', msg: '더 크게(작게) 만들 수 있어요. 가장 큰 수와 가장 작은 수를 골라요.' }]),
        hints: ['몫은 (나누어지는 수) ÷ (나누는 수) = ⟪나누어지는 수/나누는 수⟫'.replace('⟪나누어지는 수/나누는 수⟫', '(나누어지는 수)/(나누는 수)'), big ? '몫을 크게 하려면 나누어지는 수는 가장 크게, 나누는 수는 가장 작게 해요.' : '몫을 작게 하려면 나누어지는 수는 가장 작게, 나누는 수는 가장 크게 해요.', `${a} ÷ ${b} = ${M(ans)}`],
        solution: [`가장 ${big ? '큰' : '작은'} 몫: ${a} ÷ ${b} = ${M(ans)}`],
        key: `u1s1-think-cards|${ds.join('')}|${big}`,
        data: { ds, big },
      };
    },
    verify(p) {
      const { ds, big } = p.data;
      let best = null;
      for (const a of ds) for (const b of ds) if (a !== b) { const q = a / b; if (best == null || (big ? q > best : q < best)) best = q; }
      return close(F.toNumber(p.answer.value), best);
    },
  });

  // 규칙 찾기: ÷ k를 거듭한 수의 m번째
  const tSeq = think({
    id: 'u1s2-think-seq', sub: 'u1s2', styleName: '규칙 찾기',
    build(r, lv) {
      const k = r.int(2, 3);
      const d = r.int(2, 5), n = r.int(1, 9) * (lv <= 2 ? k * k : 1);
      const f = F.make(n, d);
      const m = r.int(4, lv <= 2 ? 4 : 5);
      const term = (i) => F.mul(f, F.make(1, k ** (i - 1)));
      const ans = term(m);
      if (!okF(ans)) return null;
      return {
        text: `규칙에 따라 수를 늘어놓았어요. ${m}번째 수를 구하세요.\n${M(term(1))},  ${M(term(2))},  ${M(term(3))},  …`,
        answer: { type: 'frac', value: K(ans) },
        patterns: fpats(ans, [{ value: term(m - 1), cause: 'calc', msg: '한 칸 앞의 수예요. 몇 번째인지 다시 세어요.' }, { value: F.sub(term(3), F.make(1, d)), cause: 'concept', msg: `일정하게 빼는 규칙이 아니라 ${k}로 나누는 규칙이에요.`.replace(`${k}로`, j(String(k), '으로/로')) }]),
        hints: ['앞의 수와 뒤의 수를 비교해 봐요. 몇으로 나누었나요?', `앞의 수를 ${k}로 나누면 다음 수가 돼요.`.replace(`${k}로`, j(String(k), '으로/로')), `${m}번째 수: ${M(term(m))}`],
        solution: Array.from({ length: m - 1 }, (_, i) => `${i + 2}번째: ${M(term(i + 1))} ÷ ${k} = ${M(term(i + 2))}`),
        key: `u1s2-think-seq|${K(f)}|${k}|${m}`,
        data: { f: K(f), k, m },
      };
    },
    verify(p) { const { f, k, m } = p.data; return close(F.toNumber(p.answer.value), F.toNumber(f) / k ** (m - 1)); },
  });

  // 논리·추론: 몫이 가장 큰 나눗셈 고르기
  const tBiggest = think({
    id: 'u1s2-think-big', sub: 'u1s2', styleName: '논리·추론',
    build(r, lv) {
      const items = [];
      for (let t = 0; t < 20 && items.length < 4; t++) {
        const [x, k] = U.GEN.u1s2(r, lv);
        const v = U.divide(x, k, false).ans;
        if (items.some((it) => F.eq(it.v, v) || (it.x.n === x.n && it.x.d === x.d && it.k === k))) continue;
        items.push({ x, k, v });
      }
      if (items.length < 4) return null;
      const big = r.chance(0.5);
      const best = items.reduce((a, b) => ((big ? F.cmp(b.v, a.v) > 0 : F.cmp(b.v, a.v) < 0) ? b : a));
      const opts = items.map((it) => ({ text: `${U.show(it.x)} ÷ ${it.k}`, correct: it === best, ...(it === best ? {} : { pattern: { cause: 'calc', msg: `${U.show(it.x)} ÷ ${it.k} = ${M(it.v)}이에요. 몫을 모두 구해 비교해요.` } }) }));
      return {
        text: `몫이 가장 ${big ? '큰' : '작은'} 것을 고르세요.`,
        answer: { type: 'choice', options: opts },
        hints: ['각 나눗셈의 몫을 구해 봐요.', '분모가 다르면 통분해서 비교하거나, 분자가 같은 분수로 바꿔서 비교해요.', items.map((it) => `${U.show(it.x)} ÷ ${it.k} = ${M(it.v)}`).join(', ')],
        solution: [...items.map((it) => `${U.show(it.x)} ÷ ${it.k} = ${M(it.v)}`), `가장 ${big ? '큰' : '작은'} 몫: ${U.show(best.x)} ÷ ${best.k}`],
        key: `u1s2-think-big|${items.map((it) => U.show(it.x) + '/' + it.k).join(',')}|${big}`,
        data: { items: items.map((it) => ({ v: F.toNumber(U.val(it.x)) / it.k, text: `${U.show(it.x)} ÷ ${it.k}` })), big },
      };
    },
    verify(p) {
      const { items, big } = p.data;
      const best = items.reduce((a, b) => ((big ? b.v > a.v : b.v < a.v) ? b : a));
      return p.answer.options[p.answer.value].text === best.text;
    },
  });

  // 거꾸로 생각하기: 어떤 수를 a로 나누고 다시 b로 나누었더니
  const tBack = think({
    id: 'u1s3-think-back', sub: 'u1s3', styleName: '거꾸로 생각하기',
    build(r, lv) {
      const a = r.int(2, 6), b = r.int(2, 6);
      const res = F.make(r.int(1, 9), r.int(2, lv <= 2 ? 5 : 9));
      const x = F.mul(res, a * b);
      if (!okF(x)) return null;
      return {
        text: `어떤 수를 ${j(String(a), '으로/로')} 나눈 다음, 그 몫을 다시 ${j(String(b), '으로/로')} 나누었더니 ${M(res)}이 되었어요. 어떤 수를 구하세요.`.replace(`${M(res)}이 되었어요`, `${j(M(res), '이/가')} 되었어요`),
        answer: { type: 'frac', value: K(x) },
        patterns: fpats(x, [{ value: F.mul(res, F.make(1, a * b)), cause: 'concept', msg: '거꾸로 생각할 때는 나눗셈을 곱셈으로 바꿔요.' }, { value: F.mul(res, a), cause: 'condition', msg: `두 번 나누었어요. ${b}도 곱해요.` }]),
        hints: ['거꾸로 생각해요: 마지막 결과에서부터 처음으로 돌아가요.', `${j(String(b), '으로/로')} 나누기 전: ${M(res)} × ${b} = ${M(F.mul(res, b))}`, `${j(String(a), '으로/로')} 나누기 전: ${M(F.mul(res, b))} × ${a} = ${M(x)}`],
        solution: [`${j(String(b), '으로/로')} 나누기 전의 수: ${M(res)} × ${b} = ${M(F.mul(res, b))}`, `어떤 수: ${M(F.mul(res, b))} × ${a} = ${M(x)}`],
        key: `u1s3-think-back|${a}|${b}|${K(res)}`,
        data: { a, b, res: K(res) },
      };
    },
    verify(p) { const { a, b, res } = p.data; return close(F.toNumber(p.answer.value) / a / b, F.toNumber(res)); },
  });

  // 생활 속 문제: 한 명이 더 오면 얼마나 줄어들까
  const tMore = think({
    id: 'u1s4-think-more', sub: 'u1s4', styleName: '생활 속 문제',
    build(r, lv) {
      const k = r.int(2, lv <= 2 ? 4 : 6);
      const L = U.mix(r, 1, lv <= 2 ? 3 : 5, 2, 6);
      const v = U.val(L);
      const a = F.mul(v, F.make(1, k)), b = F.mul(v, F.make(1, k + 1)), ans = F.sub(a, b);
      if (!okF(ans)) return null;
      return {
        text: `리본 ${U.show(L)} m를 ${k}명이 똑같이 나누어 가지려고 했는데, 친구 한 명이 더 와서 ${k + 1}명이 똑같이 나누어 가졌어요. 한 명이 가진 리본은 처음 생각보다 몇 m 줄었나요?`,
        answer: { type: 'frac', value: K(ans), unit: 'm' },
        patterns: fpats(ans, [{ value: b, cause: 'condition', msg: `${k + 1}명이 나눈 한 명의 몫이에요. 처음 생각한 몫과의 차를 구해요.` }, { value: a, cause: 'condition', msg: `${k}명이 나눈 한 명의 몫이에요. 줄어든 길이를 구해요.` }]),
        hints: [`처음 생각: ${U.show(L)} ÷ ${k}, 실제: ${U.show(L)} ÷ ${k + 1}`, `${k}명일 때 ${M(a)} m, ${k + 1}명일 때 ${M(b)} m`, `${M(a)} - ${M(b)} = ${M(ans)}(m)`],
        solution: [`${k}명일 때 한 명: ${U.show(L)} ÷ ${k} = ${M(a)}(m)`, `${k + 1}명일 때 한 명: ${U.show(L)} ÷ ${k + 1} = ${M(b)}(m)`, `줄어든 길이: ${M(a)} - ${M(b)} = ${M(ans)}(m)`],
        key: `u1s4-think-more|${U.show(L)}|${k}`,
        data: { L: K(v), k },
      };
    },
    verify(p) { const { L, k } = p.data; const v = F.toNumber(L); return close(F.toNumber(p.answer.value), v / k - v / (k + 1)); },
  });

  M5.addTemplates([tRange, tCards, tSeq, tBiggest, tBack, tMore]);
})();
