// 6학년 1학기 1단원 🏔️ 최상위 문제 (분수의 나눗셈) — 대표 문제 → 변형 3문제 (build의 v: 0 = 대표, 1~3 = 변형)
//   풀이(solution)는 "식 = 값" 꼴로 써야 🧭 같이 풀기에서 □로 바뀌어요.
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const F = M5.frac, T = M5.text;
  const j = T.j;
  const U = M5.u1div;
  const form = M5.topForm;
  const top = (o) => Object.assign({ unit: 1, style: 'A', levels: [4, 4], tier: 'top' }, o);
  const K = F.key, M = F.mk;
  const close = (a, b) => Math.abs(a - b) < 1e-9;
  const okF = (f) => { f = F.parse(f); return !!f && f.n > 0 && f.d <= 100 && f.n / f.d < 500; };
  const FR = (f, unit = '') => ({ type: 'frac', value: K(f), unit });
  const pats = (ans, list) => {
    const seen = new Set([K(ans)]);
    return list.filter((pt) => { if (!okF(pt.value)) return false; const k = K(pt.value); if (seen.has(k)) return false; seen.add(k); pt.value = k; return true; });
  };
  const notAns = (ans) => (pt) => Number(pt.value) > 0 && Number(pt.value) !== Number(ans);
  const inv = (k) => F.make(1, k);

  // ---------------------------------------------------------------- u1s1
  const tCards = top({
    id: 'u1s1-top-cards', sub: 'u1s1', styleName: '최상위: 수 카드로 만든 나눗셈',
    build(r, lv, v) {
      const f = form(r, v, 3);
      const ds = r.sample([2, 3, 4, 5, 6, 7, 8, 9], 4).sort((a, b) => a - b);
      const pairs = []; for (const a of ds) for (const b of ds) if (a !== b) pairs.push([a, b]);
      if (f === 2) {
        // 두 자리 수 ÷ 한 자리 수: 3장을 골라 몫이 가장 큰
        let best = null;
        for (const a of ds) for (const b of ds) for (const c of ds) if (new Set([a, b, c]).size === 3) { const q = F.make(a * 10 + b, c); if (!best || F.cmp(q, best.q) > 0) best = { q, t: `${a * 10 + b} ÷ ${c}` }; }
        return {
          text: '수 카드 4장 중에서 3장을 골라 한 번씩만 사용하여 (두 자리 수) ÷ (한 자리 수)를 만들려고 해요. 몫이 가장 큰 나눗셈의 몫을 분수로 나타내세요.',
          figure: { type: 'cards', nums: ds },
          answer: FR(best.q),
          patterns: pats(best.q, [{ value: F.make(ds[3] * 10 + ds[2], ds[1]), cause: 'condition', msg: '나누는 수는 가장 작은 카드로 해야 몫이 커요.' }, { value: F.make(ds[0], ds[3] * 10 + ds[2]), cause: 'concept', msg: '나누어지는 수와 나누는 수가 바뀌었어요.' }]),
          hints: ['몫을 크게 하려면 나누어지는 수는 크게, 나누는 수는 작게 해요.', `나누는 수: 가장 작은 카드 ${ds[0]}, 나누어지는 수: 남은 카드로 만든 가장 큰 두 자리 수 ${ds[3] * 10 + ds[2]}`, `${best.t} = ${M(best.q)}`],
          solution: [`나누는 수: ${ds[0]}, 나누어지는 수: ${ds[3] * 10 + ds[2]}`, `몫: ${best.t} = ${M(best.q)}`],
          key: `u1s1-top-cards|2|${ds.join('')}`,
          data: { f, ds },
        };
      }
      if (f === 1) {
        const ans = pairs.filter(([a, b]) => a < b).length;
        const k = r.int(2, 4);
        // 몫이 1보다 작고 ⟪1/k⟫보다 큰 나눗셈 개수
        const xs = pairs.filter(([a, b]) => a < b && a * k > b);
        if (!xs.length) return null;
        return {
          text: `수 카드 4장 중에서 2장을 골라 (한 자리 수) ÷ (한 자리 수)를 만들려고 해요. 몫이 ⟪1/${k}⟫보다 크고 1보다 작은 나눗셈은 모두 몇 개인가요?`,
          figure: { type: 'cards', nums: ds },
          answer: { type: 'num', value: String(xs.length), unit: '개' },
          patterns: [{ value: String(ans), cause: 'condition', msg: `몫이 ⟪1/${k}⟫보다 커야 해요. 두 조건을 모두 확인해요.` }].filter(notAns(xs.length)),
          hints: ['몫이 1보다 작으려면 나누어지는 수가 나누는 수보다 작아야 해요.', `몫이 ⟪1/${k}⟫보다 크려면 나누어지는 수 × ${j(String(k), '이/가')} 나누는 수보다 커야 해요.`, `${xs.map(([a, b]) => `${a} ÷ ${b}`).join(', ')} → ${xs.length}개`],
          solution: [`몫이 1보다 작은 것: ${ans}개`, `그중 몫이 ⟪1/${k}⟫보다 큰 것: ${xs.map(([a, b]) => `${a} ÷ ${b}`).join(', ')}`, `모두: ${xs.length}개`],
          key: `u1s1-top-cards|1|${ds.join('')}|${k}`,
          data: { f, ds, k },
        };
      }
      const big = r.chance(0.5);
      const [a, b] = big ? [ds[3], ds[0]] : [ds[0], ds[3]];
      const ans = F.make(a, b);
      return {
        text: `수 카드 4장 중에서 2장을 골라 (한 자리 수) ÷ (한 자리 수)를 만들려고 해요. 몫이 가장 ${big ? '큰' : '작은'} 나눗셈의 몫과 가장 ${big ? '작은' : '큰'} 나눗셈의 몫의 차를 분수로 나타내세요.`,
        figure: { type: 'cards', nums: ds },
        answer: FR(F.sub(F.make(ds[3], ds[0]), F.make(ds[0], ds[3]))),
        patterns: pats(F.sub(F.make(ds[3], ds[0]), F.make(ds[0], ds[3])), [{ value: ans, cause: 'condition', msg: '한쪽 몫만 구했어요. 두 몫의 차를 구해요.' }, { value: F.make(ds[3], ds[0]), cause: 'condition', msg: '가장 큰 몫이에요. 가장 작은 몫을 빼요.' }]),
        hints: ['몫이 가장 크려면 (가장 큰 수) ÷ (가장 작은 수), 가장 작으려면 (가장 작은 수) ÷ (가장 큰 수)예요.', `가장 큰 몫: ${ds[3]} ÷ ${ds[0]} = ${M(F.make(ds[3], ds[0]))}, 가장 작은 몫: ${ds[0]} ÷ ${ds[3]} = ${M(F.make(ds[0], ds[3]))}`, `${M(F.make(ds[3], ds[0]))} - ${M(F.make(ds[0], ds[3]))} = ${M(F.sub(F.make(ds[3], ds[0]), F.make(ds[0], ds[3])))}`],
        solution: [`가장 큰 몫: ${ds[3]} ÷ ${ds[0]} = ${M(F.make(ds[3], ds[0]))}`, `가장 작은 몫: ${ds[0]} ÷ ${ds[3]} = ${M(F.make(ds[0], ds[3]))}`, `차: ${M(F.make(ds[3], ds[0]))} - ${M(F.make(ds[0], ds[3]))} = ${M(F.sub(F.make(ds[3], ds[0]), F.make(ds[0], ds[3])))}`],
        key: `u1s1-top-cards|0|${ds.join('')}`,
        data: { f, ds },
      };
    },
    verify(p) {
      const { f, ds, k } = p.data;
      if (f === 0) return close(F.toNumber(p.answer.value), ds[3] / ds[0] - ds[0] / ds[3]);
      if (f === 1) { let c = 0; for (const a of ds) for (const b of ds) if (a !== b && a / b < 1 && a / b > 1 / k) c++; return c === Number(p.answer.value); }
      let best = 0; for (const a of ds) for (const b of ds) for (const c of ds) if (new Set([a, b, c]).size === 3) best = Math.max(best, (a * 10 + b) / c);
      return close(F.toNumber(p.answer.value), best);
    },
  });

  const tPair = top({
    id: 'u1s1-top-pair', sub: 'u1s1', styleName: '최상위: 몫이 같은 나눗셈',
    build(r, lv, v) {
      const f = form(r, v, 3);
      let p, q;
      do { q = r.int(3, 9); p = r.int(1, q - 1); } while (F.gcd(p, q) !== 1);
      const fq = F.make(p, q);
      if (f === 0) {
        const lim = r.pick([20, 30, 40]);
        const xs = []; for (let m = 1; m * q <= lim; m++) xs.push([m * p, m * q]);
        return {
          text: `□ ÷ △ = ${M(fq)}이에요. □와 △가 ${lim} 이하의 자연수일 때, (□, △)가 될 수 있는 경우는 모두 몇 가지인가요?`,
          answer: { type: 'num', value: String(xs.length), unit: '가지' },
          patterns: [{ value: '1', cause: 'concept', msg: `${M(fq)}과 크기가 같은 분수는 여러 개예요. 예) ${M(fq)} = ⟪${2 * p}/${2 * q}⟫`.replace(`${M(fq)}과`, j(M(fq), '와/과')) }].filter(notAns(xs.length)),
          hints: [`□ ÷ △ = ⟪□/△⟫이므로 ⟪□/△⟫이 ${M(fq)}과 크기가 같은 분수예요.`.replace(`${M(fq)}과`, j(M(fq), '와/과')), `분자·분모에 같은 수를 곱해요: ⟪${p}/${q}⟫, ⟪${2 * p}/${2 * q}⟫, ⟪${3 * p}/${3 * q}⟫, …`, `△가 ${lim} 이하: ${xs.map(([a, b]) => `(${a}, ${b})`).join(', ')} → ${xs.length}가지`],
          solution: [`□ ÷ △ = ${M(fq)}인 (□, △): ${xs.map(([a, b]) => `(${a}, ${b})`).join(', ')}`, `모두: ${xs.length}가지`],
          key: `u1s1-top-pair|0|${p}|${q}|${lim}`,
          data: { f, p, q, lim },
        };
      }
      const m = r.int(2, 8);
      if (f === 1) {
        const S = m * (p + q);
        return {
          text: `□ ÷ △ = ${M(fq)}이고, □ + △ = ${j(String(S), '이에요/예요')}. □와 △는 자연수일 때 □는 얼마인가요?`,
          answer: { type: 'num', value: String(m * p) },
          patterns: [{ value: String(m * q), cause: 'concept', msg: '□가 분자, △가 분모예요. △를 구했어요.' }, { value: String(p), cause: 'condition', msg: '□ + △도 맞아야 해요.' }].filter(notAns(m * p)),
          hints: [`⟪□/△⟫ = ${M(fq)}이므로 □ : △는 ${p}묶음 : ${q}묶음이에요.`, `□ + △ = ${p + q}묶음 = ${S} → 1묶음: ${S} ÷ ${p + q} = ${m}`, `□ = ${p} × ${m} = ${m * p}`],
          solution: [`□는 ${p}묶음, △는 ${q}묶음 → 합: ${p + q}묶음`, `1묶음: ${S} ÷ ${p + q} = ${m}`, `□: ${p} × ${m} = ${m * p}`],
          key: `u1s1-top-pair|1|${p}|${q}|${m}`,
          data: { f, p, q, m },
        };
      }
      const D = m * (q - p);
      return {
        text: `□ ÷ △ = ${M(fq)}이고, △ - □ = ${j(String(D), '이에요/예요')}. □와 △는 자연수일 때 △는 얼마인가요?`,
        answer: { type: 'num', value: String(m * q) },
        patterns: [{ value: String(m * p), cause: 'concept', msg: '□를 구했어요. △를 구해야 해요.' }, { value: String(q), cause: 'condition', msg: '△ - □도 맞아야 해요.' }].filter(notAns(m * q)),
        hints: [`⟪□/△⟫ = ${M(fq)}이므로 □는 ${p}묶음, △는 ${q}묶음이에요.`, `△ - □ = ${q - p}묶음 = ${D} → 1묶음: ${D} ÷ ${q - p} = ${m}`, `△ = ${q} × ${m} = ${m * q}`],
        solution: [`△ - □ = ${q - p}묶음`, `1묶음: ${D} ÷ ${q - p} = ${m}`, `△: ${q} × ${m} = ${m * q}`],
        key: `u1s1-top-pair|2|${p}|${q}|${m}`,
        data: { f, p, q, m },
      };
    },
    verify(p) {
      const d = p.data, a = Number(p.answer.value);
      if (d.f === 0) { let c = 0; for (let x = 1; x <= d.lim; x++) for (let y = 1; y <= d.lim; y++) if (x * d.q === y * d.p) c++; return c === a; }
      if (d.f === 1) { const y = a * d.q / d.p; return Number.isInteger(y) && a + y === d.m * (d.p + d.q); }
      const x = a * d.p / d.q; return Number.isInteger(x) && a - x === d.m * (d.q - d.p);
    },
  });

  // ---------------------------------------------------------------- u1s2
  const tSquare = top({
    id: 'u1s2-top-square', sub: 'u1s2', styleName: '최상위: 둘레로 한 변 구하기',
    build(r, lv, v) {
      const f = form(r, v, 3);
      const P = F.make(r.int(3, 40), r.int(2, 9));
      if (F.isInt(P)) return null;
      const s4 = F.mul(P, inv(4));
      if (f === 0) {
        return {
          text: `둘레가 ${M(P)} m인 정사각형이 있어요. 이 정사각형의 한 변의 길이는 몇 m인가요?`,
          answer: FR(s4, 'm'),
          patterns: pats(s4, [{ value: F.mul(P, inv(2)), cause: 'concept', msg: '정사각형은 변이 4개예요. 4로 나눠요.' }, { value: F.mul(P, 4), cause: 'concept', msg: '나눗셈인데 곱했어요.' }]),
          hints: ['정사각형은 네 변의 길이가 모두 같아요.', '한 변 = (둘레) ÷ 4', `${M(P)} ÷ 4 = ${M(s4)}(m)`],
          solution: [`한 변: ${M(P)} ÷ 4 = ${M(s4)}(m)`],
          key: `u1s2-top-square|0|${K(P)}`,
          data: { f, P: K(P) },
        };
      }
      if (f === 1) {
        const area = F.mul(s4, s4);
        if (!okF(area)) return null;
        return {
          text: `둘레가 ${M(P)} m인 정사각형이 있어요. 이 정사각형의 넓이는 몇 m²인가요?`,
          answer: FR(area, 'm²'),
          patterns: pats(area, [{ value: s4, cause: 'condition', msg: '한 변의 길이를 구했어요. 넓이까지 구해요.' }, { value: F.mul(s4, 4), cause: 'concept', msg: '넓이는 (한 변) × (한 변)이에요.' }]),
          hints: ['먼저 한 변의 길이를 구해요: (둘레) ÷ 4', `한 변: ${M(P)} ÷ 4 = ${M(s4)}(m)`, `넓이: ${M(s4)} × ${M(s4)} = ${M(area)}(m²)`],
          solution: [`한 변: ${M(P)} ÷ 4 = ${M(s4)}(m)`, `넓이: ${M(s4)} × ${M(s4)} = ${M(area)}(m²)`],
          key: `u1s2-top-square|1|${K(P)}`,
          data: { f, P: K(P) },
        };
      }
      const s3 = F.mul(P, inv(3)), diff = F.sub(s3, s4);
      if (!okF(diff)) return null;
      return {
        text: `길이가 ${M(P)} m인 철사를 남김없이 사용하여 정삼각형 하나를 만들었어요. 같은 길이의 다른 철사로는 정사각형 하나를 만들었어요. 정삼각형의 한 변은 정사각형의 한 변보다 몇 m 더 긴가요?`,
        answer: FR(diff, 'm'),
        patterns: pats(diff, [{ value: s3, cause: 'condition', msg: '정삼각형의 한 변이에요. 두 한 변의 차를 구해요.' }, { value: s4, cause: 'condition', msg: '정사각형의 한 변이에요. 두 한 변의 차를 구해요.' }]),
        hints: ['정삼각형의 한 변 = (철사 길이) ÷ 3, 정사각형의 한 변 = (철사 길이) ÷ 4', `정삼각형: ${M(P)} ÷ 3 = ${M(s3)}, 정사각형: ${M(P)} ÷ 4 = ${M(s4)}`, `${M(s3)} - ${M(s4)} = ${M(diff)}(m)`],
        solution: [`정삼각형의 한 변: ${M(P)} ÷ 3 = ${M(s3)}(m)`, `정사각형의 한 변: ${M(P)} ÷ 4 = ${M(s4)}(m)`, `차: ${M(s3)} - ${M(s4)} = ${M(diff)}(m)`],
        key: `u1s2-top-square|2|${K(P)}`,
        data: { f, P: K(P) },
      };
    },
    verify(p) {
      const { f, P } = p.data, x = F.toNumber(P), a = F.toNumber(p.answer.value);
      return close(a, f === 0 ? x / 4 : f === 1 ? (x / 4) ** 2 : x / 3 - x / 4);
    },
  });

  const tSpeed = top({
    id: 'u1s2-top-speed', sub: 'u1s2', styleName: '최상위: 일정한 빠르기',
    build(r, lv, v) {
      const f = form(r, v, 3);
      const k = r.int(3, 9), dist = F.make(r.int(1, 20), r.int(2, 9));
      const per = F.mul(dist, inv(k));
      if (!okF(per)) return null;
      if (f === 0) {
        return {
          text: `민호는 일정한 빠르기로 ${k}분 동안 ${M(dist)} km를 걸었어요. 민호가 1분 동안 걸은 거리는 몇 km인가요?`,
          answer: FR(per, 'km'),
          patterns: pats(per, [{ value: F.mul(dist, k), cause: 'concept', msg: '1분 동안의 거리는 나눗셈으로 구해요.' }]),
          hints: ['일정한 빠르기로 걸었으니 1분마다 같은 거리를 걸어요.', `1분 동안 = (전체 거리) ÷ (걸린 시간)`, `${M(dist)} ÷ ${k} = ${M(per)}(km)`],
          solution: [`1분 동안 걸은 거리: ${M(dist)} ÷ ${k} = ${M(per)}(km)`],
          key: `u1s2-top-speed|0|${K(dist)}|${k}`,
          data: { f, dist: K(dist), k },
        };
      }
      if (f === 1) {
        const m = r.int(2, 15);
        if (m === k) return null;
        const ans = F.mul(per, m);
        if (!okF(ans)) return null;
        return {
          text: `민호는 일정한 빠르기로 ${k}분 동안 ${M(dist)} km를 걸었어요. 같은 빠르기로 ${m}분 동안 걸으면 몇 km를 걸을 수 있나요?`,
          answer: FR(ans, 'km'),
          patterns: pats(ans, [{ value: per, cause: 'condition', msg: '1분 동안 걸은 거리예요. ' + m + '분 동안의 거리를 구해요.' }, { value: F.mul(dist, m), cause: 'concept', msg: `${M(dist)} km는 ${k}분 동안의 거리예요. 먼저 1분 동안의 거리를 구해요.` }]),
          hints: ['먼저 1분 동안 걸은 거리를 구해요.', `1분: ${M(dist)} ÷ ${k} = ${M(per)}(km)`, `${m}분: ${M(per)} × ${m} = ${M(ans)}(km)`],
          solution: [`1분 동안: ${M(dist)} ÷ ${k} = ${M(per)}(km)`, `${m}분 동안: ${M(per)} × ${m} = ${M(ans)}(km)`],
          key: `u1s2-top-speed|1|${K(dist)}|${k}|${m}`,
          data: { f, dist: K(dist), k, m },
        };
      }
      const k2 = r.int(3, 9), dist2 = F.make(r.int(1, 20), r.int(2, 9));
      const per2 = F.mul(dist2, inv(k2));
      const c = F.cmp(per, per2);
      if (!c) return null;
      const diff = c > 0 ? F.sub(per, per2) : F.sub(per2, per);
      if (!okF(diff)) return null;
      return {
        text: `민호는 ${k}분 동안 ${M(dist)} km를, 수아는 ${k2}분 동안 ${M(dist2)} km를 일정한 빠르기로 걸었어요. 1분 동안 더 많이 걷는 사람은 1분에 몇 km 더 걷나요?`,
        answer: FR(diff, 'km'),
        patterns: pats(diff, [{ value: c > 0 ? F.sub(dist, dist2) : F.sub(dist2, dist), cause: 'concept', msg: '걸린 시간이 달라서 전체 거리로 비교하면 안 돼요. 1분 동안의 거리로 비교해요.' }, { value: c > 0 ? per : per2, cause: 'condition', msg: '더 빠른 사람의 1분 거리예요. 두 사람의 차를 구해요.' }]),
        hints: ['걸린 시간이 다르니 1분 동안 걸은 거리로 비교해요.', `민호: ${M(dist)} ÷ ${k} = ${M(per)}, 수아: ${M(dist2)} ÷ ${k2} = ${M(per2)}`, `${c > 0 ? `${M(per)} - ${M(per2)}` : `${M(per2)} - ${M(per)}`} = ${M(diff)}(km)`],
        solution: [`민호의 1분: ${M(dist)} ÷ ${k} = ${M(per)}(km)`, `수아의 1분: ${M(dist2)} ÷ ${k2} = ${M(per2)}(km)`, `차: ${c > 0 ? `${M(per)} - ${M(per2)}` : `${M(per2)} - ${M(per)}`} = ${M(diff)}(km)`],
        key: `u1s2-top-speed|2|${K(dist)}|${k}|${K(dist2)}|${k2}`,
        data: { f, dist: K(dist), k, dist2: K(dist2), k2 },
      };
    },
    verify(p) {
      const d = p.data, a = F.toNumber(p.answer.value);
      const x = F.toNumber(d.dist) / d.k;
      if (d.f === 0) return close(a, x);
      if (d.f === 1) return close(a, x * d.m);
      return close(a, Math.abs(x - F.toNumber(d.dist2) / d.k2));
    },
  });

  // ---------------------------------------------------------------- u1s3
  const tChain = top({
    id: 'u1s3-top-chain', sub: 'u1s3', styleName: '최상위: 나눗셈을 이어서',
    build(r, lv, v) {
      const f = form(r, v, 3);
      const x = F.make(r.int(1, 15), r.int(2, 9)), a = r.int(2, 6), b = r.int(2, 6);
      if (f === 0) {
        const ans = F.mul(x, inv(a), inv(b));
        if (!okF(ans)) return null;
        return {
          text: `계산해 보세요.\n${M(x)} ÷ ${a} ÷ ${b}`,
          answer: FR(ans),
          patterns: pats(ans, [{ value: F.mul(x, inv(a)), cause: 'condition', msg: `${j(String(b), '으로/로')}도 나눠야 해요.` }, { value: F.mul(x, inv(a + b)), cause: 'concept', msg: `${a}와 ${b}를 더하지 않고, 차례로 나눠요. (÷ ${a} ÷ ${b} = × ⟪1/${a * b}⟫)`.replace(`${a}와`, j(String(a), '와/과')) }]),
          hints: ['÷ (자연수)는 × (1/자연수)로 바꿀 수 있어요.', `${M(x)} × ⟪1/${a}⟫ × ⟪1/${b}⟫`, `${M(x)} ÷ ${a} ÷ ${b} = ${M(x)} × ⟪1/${a * b}⟫ = ${M(ans)}`],
          solution: [`${M(x)} ÷ ${a} = ${M(F.mul(x, inv(a)))}`, `${M(F.mul(x, inv(a)))} ÷ ${b} = ${M(ans)}`],
          key: `u1s3-top-chain|0|${K(x)}|${a}|${b}`,
          data: { f, x: K(x), a, b },
        };
      }
      if (f === 1) {
        if (a === b) return null;
        const ans = F.mul(x, inv(a), b);
        if (!okF(ans)) return null;
        return {
          text: `계산해 보세요.\n${M(x)} ÷ ${a} × ${b}`,
          answer: FR(ans),
          patterns: pats(ans, [{ value: F.mul(x, inv(a * b)), cause: 'concept', msg: `× ${j(String(b), '은/는')} 곱하는 거예요. ÷ ${a}만 × ⟪1/${a}⟫로 바꿔요.` }, { value: F.mul(x, inv(a)), cause: 'condition', msg: `× ${b}까지 계산해요.` }]),
          hints: [`÷ ${a}를 × ⟪1/${a}⟫로 바꿔요.`.replace(`÷ ${a}를`, `÷ ${j(String(a), '을/를')}`), `${M(x)} × ⟪1/${a}⟫ × ${b}`, `${M(x)} × ⟪1/${a}⟫ × ${b} = ${M(ans)}`],
          solution: [`${M(x)} ÷ ${a} = ${M(F.mul(x, inv(a)))}`, `${M(F.mul(x, inv(a)))} × ${b} = ${M(ans)}`],
          key: `u1s3-top-chain|1|${K(x)}|${a}|${b}`,
          data: { f, x: K(x), a, b },
        };
      }
      const res = F.make(r.int(1, 9), r.int(2, 9));
      const ans = F.mul(res, a * b);
      if (!okF(ans)) return null;
      return {
        text: `□ 안에 알맞은 분수를 쓰세요.\n□ ÷ ${a} ÷ ${b} = ${M(res)}`,
        answer: FR(ans),
        patterns: pats(ans, [{ value: F.mul(res, inv(a * b)), cause: 'concept', msg: '□를 구하려면 거꾸로 곱해요.' }, { value: F.mul(res, a), cause: 'condition', msg: `${b}도 곱해야 해요.` }]),
        hints: ['나눗셈을 거꾸로 하면 곱셈이에요.', `□ ÷ ${a} = ${M(res)} × ${b} = ${M(F.mul(res, b))}`, `□ = ${M(F.mul(res, b))} × ${a} = ${M(ans)}`],
        solution: [`□ ÷ ${a}: ${M(res)} × ${b} = ${M(F.mul(res, b))}`, `□: ${M(F.mul(res, b))} × ${a} = ${M(ans)}`],
        key: `u1s3-top-chain|2|${K(res)}|${a}|${b}`,
        data: { f, res: K(res), a, b },
      };
    },
    verify(p) {
      const d = p.data, x = F.toNumber(p.answer.value);
      if (d.f === 0) return close(x, F.toNumber(d.x) / d.a / d.b);
      if (d.f === 1) return close(x, F.toNumber(d.x) / d.a * d.b);
      return close(x / d.a / d.b, F.toNumber(d.res));
    },
  });

  const tMistake = top({
    id: 'u1s3-top-mistake', sub: 'u1s3', styleName: '최상위: 잘못 계산한 어떤 수',
    build(r, lv, v) {
      const f = form(r, v, 3);
      const k = r.int(2, 6);
      const x = F.make(r.int(1, 12), r.int(2, 9));
      if (F.isInt(x)) return null;
      const right = F.mul(x, inv(k));
      if (!okF(right)) return null;
      if (f === 0 || f === 2) {
        const S = F.mul(x, k);
        const ans = f === 0 ? right : F.sub(S, right);
        if (!okF(ans) || !okF(S)) return null;
        return {
          text: (f === 0
            ? `어떤 분수를 ${j(String(k), '으로/로')} 나누어야 할 것을 잘못하여 ${k}를 곱했더니 ${M(S)}이 되었어요. 바르게 계산하면 얼마인가요?`
            : `어떤 분수를 ${j(String(k), '으로/로')} 나누어야 할 것을 잘못하여 ${k}를 곱했더니 ${M(S)}이 되었어요. 잘못 계산한 값과 바르게 계산한 값의 차는 얼마인가요?`)
            .replace(`${k}를 곱했더니`, `${j(String(k), '을/를')} 곱했더니`).replace(`${M(S)}이 되었어요`, `${j(M(S), '이/가')} 되었어요`),
          answer: FR(ans),
          patterns: pats(ans, [{ value: F.mul(S, inv(k)), cause: 'condition', msg: '어떤 수를 구했어요. 어떤 수를 다시 나눠야 해요.' }, { value: F.mul(S, k), cause: 'concept', msg: '어떤 수를 구할 때는 곱하지 않고 거꾸로 나눠요.' }, ...(f === 2 ? [{ value: right, cause: 'condition', msg: '바른 값이에요. 잘못 계산한 값과의 차를 구해요.' }] : [])]),
          hints: ['먼저 잘못 계산한 식을 거꾸로 풀어 어떤 수를 구해요.', `어떤 수: ${M(S)} ÷ ${k} = ${M(x)}`, f === 0 ? `바르게 계산: ${M(x)} ÷ ${k} = ${M(right)}` : `바른 값: ${M(x)} ÷ ${k} = ${M(right)} → ${M(S)} - ${M(right)} = ${M(ans)}`],
          solution: [`어떤 수: ${M(S)} ÷ ${k} = ${M(x)}`, `바르게 계산: ${M(x)} ÷ ${k} = ${M(right)}`, ...(f === 2 ? [`차: ${M(S)} - ${M(right)} = ${M(ans)}`] : [])],
          key: `u1s3-top-mistake|${f}|${K(x)}|${k}`,
          data: { f, x: K(x), k },
        };
      }
      const S = F.add(x, k);
      return {
        text: `어떤 분수를 ${j(String(k), '으로/로')} 나누어야 할 것을 잘못하여 ${k}를 더했더니 ${M(S)}이 되었어요. 바르게 계산하면 얼마인가요?`.replace(`${k}를 더했더니`, `${j(String(k), '을/를')} 더했더니`).replace(`${M(S)}이 되었어요`, `${j(M(S), '이/가')} 되었어요`),
        answer: FR(right),
        patterns: pats(right, [{ value: F.mul(S, inv(k)), cause: 'condition', msg: '잘못 계산한 값을 나누면 안 돼요. 먼저 어떤 수를 구해요.' }, { value: x, cause: 'condition', msg: '어떤 수를 구했어요. 바르게 계산까지 해요.' }]),
        hints: ['먼저 더한 것을 거꾸로 빼서 어떤 수를 구해요.', `어떤 수: ${M(S)} - ${k} = ${M(x)}`, `바르게 계산: ${M(x)} ÷ ${k} = ${M(right)}`],
        solution: [`어떤 수: ${M(S)} - ${k} = ${M(x)}`, `바르게 계산: ${M(x)} ÷ ${k} = ${M(right)}`],
        key: `u1s3-top-mistake|1|${K(x)}|${k}`,
        data: { f, x: K(x), k },
      };
    },
    verify(p) {
      const { f, x, k } = p.data, X = F.toNumber(x), a = F.toNumber(p.answer.value);
      return close(a, f === 2 ? X * k - X / k : X / k);
    },
  });

  // ---------------------------------------------------------------- u1s4
  const tRice = top({
    id: 'u1s4-top-rice', sub: 'u1s4', styleName: '최상위: 나누고 남은 양',
    build(r, lv, v) {
      const f = form(r, v, 3);
      const total = U.mix(r, 2, 9, 2, 6), k = r.int(3, 8);
      const T0 = U.val(total), per = F.mul(T0, inv(k));
      if (!okF(per)) return null;
      if (f === 0) {
        const fr = F.make(r.int(1, 3), 4);
        const eat = F.mul(per, fr), left = F.sub(per, eat);
        if (!okF(left) || F.eq(fr, F.make(1))) return null;
        return {
          text: `쌀 ${U.show(total)} kg을 ${k}봉지에 똑같이 나누어 담았어요. 그중 한 봉지에 담긴 쌀의 ${M(fr)}만큼 밥을 지었어요. 그 봉지에 남은 쌀은 몇 kg인가요?`,
          answer: FR(left, 'kg'),
          patterns: pats(left, [{ value: eat, cause: 'condition', msg: '밥을 지은 쌀의 양이에요. 남은 양을 구해요.' }, { value: per, cause: 'condition', msg: '한 봉지의 양이에요. 밥을 지은 만큼 빼요.' }]),
          hints: ['먼저 한 봉지에 담긴 쌀의 양을 구해요.', `한 봉지: ${U.show(total)} ÷ ${k} = ${M(per)}(kg), 밥을 지은 쌀: ${M(per)} × ${M(fr)} = ${M(eat)}(kg)`, `남은 쌀: ${M(per)} - ${M(eat)} = ${M(left)}(kg)`],
          solution: [`한 봉지: ${U.show(total)} ÷ ${k} = ${M(per)}(kg)`, `밥을 지은 쌀: ${M(per)} × ${M(fr)} = ${M(eat)}(kg)`, `남은 쌀: ${M(per)} - ${M(eat)} = ${M(left)}(kg)`],
          key: `u1s4-top-rice|0|${U.show(total)}|${k}|${K(fr)}`,
          data: { f, T: K(T0), k, fr: K(fr) },
        };
      }
      if (f === 1) {
        const m = r.int(1, k - 1);
        const left = F.mul(per, k - m);
        return {
          text: `쌀 ${U.show(total)} kg을 ${k}봉지에 똑같이 나누어 담은 다음, ${m}봉지를 이웃에게 나누어 주었어요. 남은 쌀은 몇 kg인가요?`,
          answer: FR(left, 'kg'),
          patterns: pats(left, [{ value: F.mul(per, m), cause: 'condition', msg: '나누어 준 쌀의 양이에요. 남은 양을 구해요.' }, { value: per, cause: 'condition', msg: '한 봉지의 양이에요.' }]),
          hints: ['먼저 한 봉지의 양을 구해요.', `한 봉지: ${U.show(total)} ÷ ${k} = ${M(per)}(kg)`, `남은 봉지 ${k - m}개: ${M(per)} × ${k - m} = ${M(left)}(kg)`],
          solution: [`한 봉지: ${U.show(total)} ÷ ${k} = ${M(per)}(kg)`, `남은 봉지: ${k} - ${m} = ${k - m}(봉지)`, `남은 쌀: ${M(per)} × ${k - m} = ${M(left)}(kg)`],
          key: `u1s4-top-rice|1|${U.show(total)}|${k}|${m}`,
          data: { f, T: K(T0), k, m },
        };
      }
      const m = r.int(2, 5), cup = F.mul(per, inv(m));
      if (!okF(cup)) return null;
      return {
        text: `주스 ${U.show(total)} L를 ${k}개의 병에 똑같이 나누어 담았어요. 그중 한 병의 주스를 다시 ${m}개의 컵에 똑같이 나누어 따랐어요. 컵 한 개에 담긴 주스는 몇 L인가요?`,
        answer: FR(cup, 'L'),
        patterns: pats(cup, [{ value: per, cause: 'condition', msg: '한 병의 양이에요. 컵에 다시 나눠요.' }, { value: F.mul(T0, inv(k + m)), cause: 'concept', msg: `${k}와 ${m}을 더해서 나누면 안 돼요. 차례로 나눠요.`.replace(`${k}와`, j(String(k), '와/과')).replace(`${m}을`, j(String(m), '을/를')) }]),
        hints: ['두 번 나누었어요. 차례로 계산해요.', `한 병: ${U.show(total)} ÷ ${k} = ${M(per)}(L)`, `컵 한 개: ${M(per)} ÷ ${m} = ${M(cup)}(L)`],
        solution: [`한 병: ${U.show(total)} ÷ ${k} = ${M(per)}(L)`, `컵 한 개: ${M(per)} ÷ ${m} = ${M(cup)}(L)`],
        key: `u1s4-top-rice|2|${U.show(total)}|${k}|${m}`,
        data: { f, T: K(T0), k, m },
      };
    },
    verify(p) {
      const d = p.data, t = F.toNumber(d.T), a = F.toNumber(p.answer.value);
      if (d.f === 0) return close(a, (t / d.k) * (1 - F.toNumber(d.fr)));
      if (d.f === 1) return close(a, (t / d.k) * (d.k - d.m));
      return close(a, t / d.k / d.m);
    },
  });

  const tShape = top({
    id: 'u1s4-top-shape', sub: 'u1s4', styleName: '최상위: 넓이로 길이 구하기',
    build(r, lv, v) {
      const f = form(r, v, 3);
      const area = U.mix(r, 2, 12, 2, 7), k = r.int(2, 7);
      const A = U.val(area), h = F.mul(A, inv(k));
      if (!okF(h)) return null;
      if (f === 0) {
        return {
          text: `넓이가 ${U.show(area)} cm²인 직사각형의 가로가 ${k} cm예요. 이 직사각형의 세로는 몇 cm인가요?`,
          answer: FR(h, 'cm'),
          patterns: pats(h, [{ value: F.mul(A, k), cause: 'concept', msg: '세로 = (넓이) ÷ (가로)예요.' }, { value: F.add(F.make(Math.floor(F.toNumber(A) / k) || 0), F.make(F.parts(A).n, F.parts(A).d)), cause: 'concept', msg: '자연수 부분만 나눴어요. 가분수로 바꾼 다음 나눠요.' }]),
          hints: ['직사각형의 넓이 = (가로) × (세로)', `세로 = ${U.show(area)} ÷ ${k}`, `${U.show(area)} ÷ ${k} = ${M(h)}(cm)`],
          solution: [`세로: ${U.show(area)} ÷ ${k} = ${M(h)}(cm)`],
          key: `u1s4-top-shape|0|${U.show(area)}|${k}`,
          data: { f, A: K(A), k },
        };
      }
      if (f === 1) {
        const per = F.mul(F.add(h, k), 2);
        if (!okF(per)) return null;
        return {
          text: `넓이가 ${U.show(area)} cm²인 직사각형의 가로가 ${k} cm예요. 이 직사각형의 둘레는 몇 cm인가요?`,
          answer: FR(per, 'cm'),
          patterns: pats(per, [{ value: h, cause: 'condition', msg: '세로를 구했어요. 둘레까지 구해요.' }, { value: F.add(h, k), cause: 'calc', msg: '둘레는 (가로 + 세로) × 2예요.' }]),
          hints: ['먼저 세로를 구해요: (넓이) ÷ (가로)', `세로: ${U.show(area)} ÷ ${k} = ${M(h)}(cm)`, `둘레: (${k} + ${M(h)}) × 2 = ${M(per)}(cm)`],
          solution: [`세로: ${U.show(area)} ÷ ${k} = ${M(h)}(cm)`, `가로 + 세로: ${k} + ${M(h)} = ${M(F.add(h, k))}(cm)`, `둘레: ${M(F.add(h, k))} × 2 = ${M(per)}(cm)`],
          key: `u1s4-top-shape|1|${U.show(area)}|${k}`,
          data: { f, A: K(A), k },
        };
      }
      const th = F.mul(A, 2, inv(k));
      if (!okF(th)) return null;
      return {
        text: `넓이가 ${U.show(area)} cm²인 삼각형의 밑변의 길이가 ${k} cm예요. 이 삼각형의 높이는 몇 cm인가요?`,
        answer: FR(th, 'cm'),
        patterns: pats(th, [{ value: h, cause: 'concept', msg: '삼각형의 넓이는 (밑변) × (높이) ÷ 2예요. 넓이에 2를 곱한 다음 나눠요.' }]),
        hints: ['삼각형의 넓이 = (밑변) × (높이) ÷ 2', `(밑변) × (높이) = ${U.show(area)} × 2 = ${M(F.mul(A, 2))}`, `높이: ${M(F.mul(A, 2))} ÷ ${k} = ${M(th)}(cm)`],
        solution: [`(밑변) × (높이): ${U.show(area)} × 2 = ${M(F.mul(A, 2))}`, `높이: ${M(F.mul(A, 2))} ÷ ${k} = ${M(th)}(cm)`],
        key: `u1s4-top-shape|2|${U.show(area)}|${k}`,
        data: { f, A: K(A), k },
      };
    },
    verify(p) {
      const d = p.data, x = F.toNumber(d.A), a = F.toNumber(p.answer.value);
      return close(a, d.f === 0 ? x / d.k : d.f === 1 ? (x / d.k + d.k) * 2 : (x * 2) / d.k);
    },
  });

  // ---------------------------------------------------------------- 이야기 문제
  const tStory = top({
    id: 'u1s4-top-story', sub: 'u1s4', story: true, styleName: '최상위 이야기: 주스 파티',
    build(r) {
      const total = U.mix(r, 2, 6, 2, 5), k = r.int(6, 12), m = r.int(2, k - 2);
      const T0 = U.val(total), cup = F.mul(T0, inv(k));
      const left = F.mul(cup, k - m);
      const half = F.mul(left, inv(2));
      if (!okF(half)) return null;
      return {
        text: `지우네 반은 주스 파티를 해요.\n• 주스 ${U.show(total)} L를 컵 ${k}개에 똑같이 나누어 따랐어요.\n• 친구 ${m}명이 한 컵씩 마셨어요.\n• 남은 컵의 주스를 모두 모아서 두 모둠이 똑같이 나누어 가졌어요.\n한 모둠이 가진 주스는 몇 L인가요?`,
        answer: FR(half, 'L'),
        patterns: pats(half, [
          { value: left, cause: 'condition', msg: '남은 주스 전체예요. 두 모둠이 나누어 가졌어요.' },
          { value: F.mul(F.sub(T0, F.make(m)), inv(2)), cause: 'concept', msg: `친구들이 마신 양은 ${m} L가 아니라 컵 ${m}개만큼이에요.` },
          { value: cup, cause: 'condition', msg: '컵 한 개의 양이에요. 끝까지 차례로 계산해요.' },
        ]),
        hints: [`먼저 컵 한 개에 담긴 주스를 구해요: ${U.show(total)} ÷ ${k}`, `컵 한 개: ${M(cup)} L, 남은 컵: ${k} - ${m} = ${k - m}개 → 남은 주스: ${M(cup)} × ${k - m} = ${M(left)}(L)`, `한 모둠: ${M(left)} ÷ 2 = ${M(half)}(L)`],
        solution: [`컵 한 개: ${U.show(total)} ÷ ${k} = ${M(cup)}(L)`, `남은 컵: ${k} - ${m} = ${k - m}(개)`, `남은 주스: ${M(cup)} × ${k - m} = ${M(left)}(L)`, `한 모둠: ${M(left)} ÷ 2 = ${M(half)}(L)`],
        key: `u1s4-top-story|${U.show(total)}|${k}|${m}`,
        data: { T: K(T0), k, m },
      };
    },
    verify(p) { const { T, k, m } = p.data; return close(F.toNumber(p.answer.value), (F.toNumber(T) / k) * (k - m) / 2); },
  });

  M5.addTemplates([tCards, tPair, tSquare, tSpeed, tChain, tMistake, tRice, tShape, tStory]);
})();
