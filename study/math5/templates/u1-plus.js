// 5학년 2학기 1단원 수의 범위와 어림하기 — 응용·심화 문제 종류 더하기 + 🏔️ 최상위 유형 더하기 (2026-12)
//   응용(tiers [2]) = 두 단계·거꾸로·생활 속, 심화([3]) = 조건이 겹치는·여러 단계
//   최상위: v 0 = 대표, 1~ = 변형. 풀이는 "식 = 값" 꼴 (🧭 같이 풀기)
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const T = M5.text, X = M5.plus;
  const j = T.j, n = T.num;
  const { NA, P, won, who } = X;
  const A = X.mkA(1), TOP = X.mkTOP(1);
  const form = M5.topForm;
  const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
  const sum = (a) => a.reduce((s, v) => s + v, 0);
  const PL = { 1: '십의 자리', 2: '백의 자리', 3: '천의 자리' };
  const MW = { ceil: '올림', floor: '버림', round: '반올림' };
  const rnd = (x, mode, e) => { const u = 10 ** e; return mode === 'ceil' ? Math.ceil(x / u) * u : mode === 'floor' ? Math.floor(x / u) * u : Math.floor(x / u + 0.5) * u; };
  const WORDS = { u1s1: ['이상', '이하'], u1s2: ['초과', '미만'] };
  const inLo = (w, x, b) => (w === '이상' ? x >= b : x > b);
  const inHi = (w, x, b) => (w === '이하' ? x <= b : x < b);

  // ======================================================================
  // u1s1 · u1s2: 범위에 드는 자연수의 합 (응용)
  function sumTpl(sub) {
    const [w1, w2] = WORDS[sub];
    return A({
      id: `${sub}-sumin`, sub, tiers: [2], styleName: '범위에 드는 자연수의 합',
      build(r) {
        const a = r.int(5, 60), b = a + r.int(3, 7);
        const list = range(a - 1, b + 1).filter((x) => inLo(w1, x, a) && inHi(w2, x, b));
        const want = sum(list);
        const all = sum(range(a, b));
        return {
          text: `${a} ${w1} ${b} ${w2}인 자연수를 모두 더하면 얼마인가요?`,
          answer: NA(want),
          patterns: P([{ value: all, cause: 'concept', msg: `${w1 === '초과' ? `${a} 초과에는 ${j(String(a), '이/가')} 들어가지 않아요.` : `${a} 이상에는 ${j(String(a), '이/가')} 들어가요.`} ${w2 === '미만' ? `${b} 미만에는 ${j(String(b), '이/가')} 들어가지 않아요.` : `${b} 이하에는 ${j(String(b), '이/가')} 들어가요.`}` }, { value: sum(range(a + 1, b - 1)), cause: 'concept', msg: '경계의 수가 들어가는지 다시 확인해요.' }], want),
          hints: [`${w1}·${w2}는 경계의 수가 ${w1 === '이상' ? '들어가요' : '들어가지 않아요'}.`, `범위에 드는 자연수: ${list.join(', ')}`, `${list.join(' + ')} = ${want}`],
          solution: [`범위에 드는 자연수: ${list.join(', ')}`, `합: ${list.join(' + ')} = ${want}`],
          key: `${sub}-sumin|${a}|${b}`,
          data: { want },
        };
      },
    });
  }

  // u1s1 · u1s2: 수 카드로 만든 두 자리 수 중 범위에 드는 수 (심화)
  function cardTpl(sub) {
    const [w1, w2] = WORDS[sub];
    return A({
      id: `${sub}-cards`, sub, tiers: [3], styleName: '수 카드로 만든 수 중 범위에 드는 수',
      build(r) {
        const ds = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 4).sort((x, y) => x - y);
        const nums = []; for (const x of ds) for (const y of ds) if (x !== y) nums.push(10 * x + y);
        nums.sort((x, y) => x - y);
        const a = r.int(15, 50), b = a + r.int(15, 40);
        const list = nums.filter((x) => inLo(w1, x, a) && inHi(w2, x, b));
        if (list.length < 2 || list.length === nums.length) return null;
        const want = list.length;
        const near = nums.filter((x) => x >= a && x <= b).length;
        return {
          text: `수 카드 ${ds.join(', ')} 중에서 2장을 골라 두 자리 수를 만들려고 해요. 만들 수 있는 두 자리 수 중에서 ${a} ${w1} ${b} ${w2}인 수는 모두 몇 개인가요?`,
          answer: NA(want, '개'),
          patterns: P([{ value: near, cause: 'concept', msg: `${w1}·${w2}에 경계의 수가 들어가는지 확인해요.` }, { value: nums.length, cause: 'condition', msg: '만들 수 있는 수 전체의 개수예요. 범위에 드는 수만 세어요.' }], want),
          hints: ['십의 자리에 올 카드부터 정해서 빠짐없이 만들어요.', `만들 수 있는 수: ${nums.join(', ')}`, `범위에 드는 수: ${list.join(', ')} → ${want}개`],
          solution: [`범위에 드는 수: ${list.join(', ')}`, `개수: ${want}개`],
          key: `${sub}-cards|${ds.join('')}|${a}|${b}`,
          data: { want },
        };
      },
    });
  }

  // u1s3: 나이별 입장료 (심화)
  const s3fare = A({
    id: 'u1s3-agefare', sub: 'u1s3', tiers: [3], styleName: '나이에 따라 다른 입장료',
    build(r) {
      const c1 = r.pick([1000, 1500, 2000]), c2 = c1 + r.pick([1000, 1500, 2000]), c3 = c2 + r.pick([1000, 2000, 3000]);
      const ages = [r.int(36, 48), r.int(34, 46), r.int(14, 19), r.int(8, 13), r.int(2, 13)];
      const k = r.int(3, 5); const fam = ages.slice(0, k);
      const fee = (a) => (a <= 13 ? c1 : a <= 19 ? c2 : c3);
      const want = sum(fam.map(fee));
      const wrong = sum(fam.map((a) => (a < 13 ? c1 : a < 19 ? c2 : c3)));
      return {
        text: `박물관 입장료는 13세 이하 ${won(c1)}, 14세 이상 19세 이하 ${won(c2)}, 20세 이상 ${won(c3)}이에요. 나이가 ${fam.map((a) => `${a}세`).join(', ')}인 가족 ${k}명의 입장료는 모두 얼마인가요?`,
        answer: NA(want, '원'),
        patterns: P([{ value: wrong, cause: 'concept', msg: '13세 이하에는 13세가, 19세 이하에는 19세가 들어가요.' }, { value: c3 * k, cause: 'condition', msg: '나이마다 입장료가 달라요.' }], want),
        hints: ['나이마다 어느 범위에 드는지 먼저 정해요.', fam.map((a) => `${a}세 → ${won(fee(a))}`).join(', '), `${fam.map((a) => fee(a)).join(' + ')} = ${want}(원)`],
        solution: [fam.map((a) => `${a}세 → ${won(fee(a))}`).join(', '), `합: ${fam.map((a) => fee(a)).join(' + ')} = ${want}(원)`],
        key: `u1s3-agefare|${c1}|${c2}|${c3}|${fam.join(',')}`,
        data: { want },
      };
    },
  });

  // u1s4 · u1s5 · u1s6: 두 자리까지 어림한 수의 차 (응용)
  const SUBM = { u1s4: 'ceil', u1s5: 'floor', u1s6: 'round' };
  function diffTpl(sub) {
    const mode = SUBM[sub], mw = MW[mode];
    return A({
      id: `${sub}-twoplace`, sub, tiers: [2], styleName: '자리를 바꾸어 어림한 두 수',
      build(r) {
        const x = r.int(1001, 9998);
        const a = rnd(x, mode, 1), b = rnd(x, mode, 2);
        const ask = r.pick(['diff', 'sum']);
        const want = ask === 'diff' ? Math.abs(a - b) : a + b;
        if (want === 0) return null;
        const c = rnd(x, mode, 3);
        return {
          text: `${j(n(x), '을/를')} ${mw}하여 십의 자리까지 나타낸 수와 ${mw}하여 백의 자리까지 나타낸 수의 ${ask === 'diff' ? '차는' : '합은'} 얼마인가요?`,
          answer: NA(want),
          patterns: P([{ value: ask === 'diff' ? Math.abs(c - b) : c + b, cause: 'condition', msg: '천의 자리가 아니라 십의 자리와 백의 자리예요.' }, { value: ask === 'diff' ? Math.abs(rnd(x, mode === 'ceil' ? 'floor' : 'ceil', 1) - b) : rnd(x, mode === 'ceil' ? 'floor' : 'ceil', 1) + b, cause: 'concept', msg: `${mw}하는 방법을 다시 확인해요.` }], want),
          hints: [`${mw}: ${mode === 'ceil' ? '구하려는 자리 아래 수를 올려요.' : mode === 'floor' ? '구하려는 자리 아래 수를 버려요.' : '바로 아래 자리 숫자가 0~4이면 버리고, 5~9이면 올려요.'}`, `십의 자리까지: ${n(a)}, 백의 자리까지: ${n(b)}`, `${ask === 'diff' ? `${Math.max(a, b)} - ${Math.min(a, b)}` : `${a} + ${b}`} = ${want}`],
          solution: [`십의 자리까지: ${a}`, `백의 자리까지: ${b}`, `${ask === 'diff' ? `${Math.max(a, b)} - ${Math.min(a, b)}` : `${a} + ${b}`} = ${want}`],
          key: `${sub}-twoplace|${x}|${ask}`,
          data: { want },
        };
      },
    });
  }

  // u1s4 · u1s5 · u1s6: 수 카드로 만든 가장 큰/작은 수를 어림 (심화)
  function cardRnd(sub) {
    const mode = SUBM[sub], mw = MW[mode];
    return A({
      id: `${sub}-cardround`, sub, tiers: [3], styleName: '수 카드로 만든 수를 어림하기',
      build(r) {
        const ds = r.sample([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 4);
        const big = r.chance(0.5);
        const s = [...ds].sort((x, y) => (big ? y - x : x - y));
        if (!big && s[0] === 0) { const i = s.findIndex((d) => d > 0); [s[0], s[i]] = [s[i], s[0]]; }
        const x = Number(s.join(''));
        const e = r.int(1, 2);
        const want = rnd(x, mode, e);
        if (want === x) return null;
        const other = rnd(x, mode === 'floor' ? 'ceil' : 'floor', e);
        return {
          text: `수 카드 ${j(ds.join(', '), '을/를')} 한 번씩 모두 사용하여 가장 ${big ? '큰' : '작은'} 네 자리 수를 만들었어요. 만든 수를 ${mw}하여 ${PL[e]}까지 나타내세요.`,
          answer: NA(want),
          patterns: P([{ value: other, cause: 'concept', msg: `${mw}하는 방법을 다시 확인해요.` }, { value: rnd(Number([...ds].sort((p, q) => (big ? p - q : q - p)).join('')), mode, e), cause: 'condition', msg: `가장 ${big ? '큰' : '작은'} 수를 만들어야 해요.` }], want),
          hints: [big ? '큰 숫자부터 높은 자리에 놓아요.' : '작은 숫자부터 높은 자리에 놓아요. 0은 맨 앞에 올 수 없어요.', `만든 수: ${n(x)}`, `${mw}하여 ${PL[e]}까지: ${n(want)}`],
          solution: [`가장 ${big ? '큰' : '작은'} 수: ${x}`, `${mw}하여 ${PL[e]}까지: ${want}`],
          key: `${sub}-cardround|${ds.join('')}|${big}|${e}`,
          data: { want },
        };
      },
    });
  }

  // u1s7: 올림·버림·반올림 세 수의 합 (응용)
  const s7three = A({
    id: 'u1s7-three', sub: 'u1s7', tiers: [2], styleName: '세 가지로 어림한 수 비교',
    build(r) {
      const x = r.int(1001, 9998), e = r.int(1, 2);
      const c = rnd(x, 'ceil', e), f = rnd(x, 'floor', e), rd = rnd(x, 'round', e);
      if (c === f) return null;
      const ask = r.pick(['sum', 'cr']);
      const want = ask === 'sum' ? c + f + rd : c - f;
      return {
        text: `${j(n(x), '을/를')} ${PL[e]}까지 나타낼 때, ${ask === 'sum' ? '올림한 수, 버림한 수, 반올림한 수를 모두 더하면 얼마인가요?' : '올림한 수와 버림한 수의 차는 얼마인가요?'}`,
        answer: NA(want),
        patterns: P([{ value: ask === 'sum' ? c * 2 + f : 10 ** (e + 1), cause: 'concept', msg: '반올림은 바로 아래 자리 숫자를 보고 정해요.' }, { value: ask === 'sum' ? c + f : c - rd || 1, cause: 'condition', msg: ask === 'sum' ? '세 수를 모두 더해요.' : '올림한 수와 버림한 수의 차예요.' }], want),
        hints: [`올림: ${n(c)}, 버림: ${n(f)}`, `반올림: ${PL[e - 1] || '일의 자리'} 숫자를 보고 → ${n(rd)}`, ask === 'sum' ? `${c} + ${f} + ${rd} = ${want}` : `${c} - ${f} = ${want}`],
        solution: [`올림: ${c}, 버림: ${f}, 반올림: ${rd}`, ask === 'sum' ? `합: ${c} + ${f} + ${rd} = ${want}` : `차: ${c} - ${f} = ${want}`],
        key: `u1s7-three|${x}|${e}|${ask}`,
        data: { want },
      };
    },
  });

  // u1s7: 상자를 사서 담기 (심화)
  const s7box = A({
    id: 'u1s7-boxcost', sub: 'u1s7', tiers: [3], styleName: '모두 담으려면 상자는 얼마',
    build(r) {
      const k = r.pick([10, 20, 30, 50]), N = r.int(3 * k + 1, 20 * k), p = r.pick([300, 500, 800, 1200]);
      if (N % k === 0) return null;
      const box = Math.ceil(N / k), want = box * p;
      return {
        text: `귤 ${n(N)}개를 한 상자에 ${k}개씩 모두 담으려고 해요. 상자 한 개가 ${won(p)}일 때, 상자를 사는 데 드는 돈은 적어도 얼마인가요?`,
        answer: NA(want, '원'),
        patterns: P([{ value: Math.floor(N / k) * p, cause: 'concept', msg: '남는 귤도 담아야 하니 올림해요.' }, { value: box, cause: 'condition', msg: '상자 수예요. 드는 돈을 구해요.' }], want),
        hints: ['남는 귤도 모두 담아야 해요 → 올림', `상자: ${N} ÷ ${k} = ${Math.floor(N / k)} … ${N % k} → ${box}개`, `${box} × ${p} = ${want}(원)`],
        solution: [`필요한 상자: ${box}개`, `드는 돈: ${box} × ${p} = ${want}(원)`],
        key: `u1s7-boxcost|${k}|${N}|${p}`,
        data: { want },
      };
    },
  });

  // ======================================================================
  // 🏔️ 최상위
  // u1s1: 연속한 자연수의 합으로 경계 찾기
  const t1sum = TOP({
    id: 'u1s1-top-sumback', sub: 'u1s1', styleName: '최상위: 합으로 범위 찾기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const k = r.int(3, 6), s = r.int(10, 80);
      const list = range(s, s + k - 1), S = sum(list);
      const want = f === 0 ? s : s + k - 1;
      return {
        text: `□ 이상 △ 이하인 자연수는 모두 ${k}개이고, 이 자연수들을 모두 더하면 ${j(String(S), '이에요/예요')}. ${f === 0 ? '□' : '△'}에 알맞은 자연수를 구하세요.`,
        answer: NA(want),
        patterns: P([{ value: f === 0 ? s + k - 1 : s, cause: 'condition', msg: `${f === 0 ? '□는 가장 작은 수' : '△는 가장 큰 수'}예요.` }, { value: Math.round(S / k), cause: 'calc', msg: '가운데 수예요. 끝의 수를 구해요.' }], want),
        hints: [`연속한 자연수 ${k}개의 합은 (가장 작은 수) × ${k} + (0 + 1 + … + ${k - 1})이에요.`, `${S} - ${sum(range(0, k - 1))} = ${S - sum(range(0, k - 1))} → 가장 작은 수: ${S - sum(range(0, k - 1))} ÷ ${k} = ${s}`, `${f === 0 ? `□ = ${s}` : `△ = ${s} + ${k - 1} = ${s + k - 1}`}`],
        solution: [`더한 수: ${S} - ${sum(range(0, k - 1))} = ${S - sum(range(0, k - 1))}`, `가장 작은 수: ${S - sum(range(0, k - 1))} ÷ ${k} = ${s}`, f === 0 ? `□: ${s}` : `△: ${s} + ${k - 1} = ${s + k - 1}`],
        key: `u1s1-top-sumback|${f}|${k}|${s}`,
        data: { want },
      };
    },
  });

  // u1s1: 놀이기구 조건 두 가지
  const t1ride = TOP({
    id: 'u1s1-top-ride', sub: 'u1s1', styleName: '최상위: 두 조건을 모두 만족하는 사람',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const H = r.pick([120, 125, 130, 135, 140]), Ag = r.int(7, 10);
      const names = r.sample(M5.words.names, 6);
      const kids = names.map((nm) => ({ nm, h: H + r.int(-6, 6), a: Ag + r.int(-2, 2) }));
      const ok = kids.filter((k) => k.h >= H && k.a >= Ag);
      if (ok.length === 0 || ok.length === 6) return null;
      const want = f === 0 ? ok.length : 6 - ok.length;
      const onlyH = kids.filter((k) => k.h >= H).length;
      return {
        text: `키가 ${H} cm 이상이고 나이가 ${Ag}세 이상이어야 탈 수 있는 놀이 기구가 있어요. ${kids.map((k) => `${k.nm}(${k.h} cm, ${k.a}세)`).join(', ')} 중에서 이 놀이 기구를 탈 수 ${f === 0 ? '있는' : '없는'} 사람은 몇 명인가요?`,
        answer: NA(want, '명'),
        patterns: P([{ value: f === 0 ? onlyH : 6 - onlyH, cause: 'condition', msg: '키와 나이 두 조건을 모두 확인해요.' }, { value: f === 0 ? 6 - ok.length : ok.length, cause: 'condition', msg: f === 0 ? '탈 수 없는 사람의 수예요.' : '탈 수 있는 사람의 수예요.' }], want),
        hints: [`${H} cm 이상, ${Ag}세 이상에는 ${H} cm와 ${Ag}세가 들어가요.`, `두 조건을 모두 만족하는 사람: ${ok.map((k) => k.nm).join(', ')}`, f === 0 ? `${ok.length}명` : `6 - ${ok.length} = ${want}(명)`],
        solution: [`키가 ${H} cm 이상인 사람 수: ${onlyH}`, `그중 ${Ag}세 이상인 사람(${ok.map((k) => k.nm).join(', ')})의 수: ${ok.length}`, ...(f === 0 ? [] : [`탈 수 없는 사람: 6 - ${ok.length} = ${want}(명)`])],
        key: `u1s1-top-ride|${f}|${H}|${Ag}|${kids.map((k) => k.h + '-' + k.a).join(',')}`,
        data: { want },
      };
    },
  });

  // u1s1: 소수의 범위
  const t1dec = TOP({
    id: 'u1s1-top-decimal', sub: 'u1s1', styleName: '최상위: 범위에 드는 소수의 개수',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const lo = r.int(11, 60), hi = lo + r.int(4, 15);
      const a = X.dec(lo, 1), b = X.dec(hi, 1);
      const ints = range(lo, hi).filter((x) => x % 10 === 0).length;
      const want = f === 0 ? hi - lo + 1 - ints : 9 * (hi - lo);
      if (f === 0 && ints === 0) return null;
      const what = f === 0 ? '소수 한 자리 수(소수 첫째 자리 숫자가 0이 아닌 수)' : '소수 두 자리 수(소수 둘째 자리 숫자가 0이 아닌 수)';
      return {
        text: `${a} 이상 ${b} 이하인 수 중에서 ${what}는 모두 몇 개인가요?`,
        answer: NA(want, '개'),
        patterns: P(f === 0 ? [{ value: hi - lo + 1, cause: 'condition', msg: '소수 첫째 자리 숫자가 0인 수(자연수)는 빼요.' }, { value: hi - lo - 1 - ints, cause: 'concept', msg: '이상·이하이므로 양 끝의 수도 세어요.' }] : [{ value: 10 * (hi - lo), cause: 'condition', msg: '소수 둘째 자리 숫자가 0인 수는 빼요.' }, { value: 9 * (hi - lo + 1), cause: 'concept', msg: `${b}보다 큰 수는 범위에 들지 않아요.` }], want),
        hints: f === 0 ? [`${a}부터 ${b}까지 0.1씩 세면 (${b} - ${a}) × 10 + 1 = ${hi - lo + 1}(개)`, `그중 자연수: ${range(lo, hi).filter((x) => x % 10 === 0).map((x) => x / 10).join(', ')} → ${ints}개`, `${hi - lo + 1} - ${ints} = ${want}(개)`] : [`0.1 간격 하나(예: ${a} ~ ${X.dec(lo + 1, 1)}) 사이에 소수 둘째 자리 숫자가 0이 아닌 수는 9개`, `0.1 간격은 (${b} - ${a}) × 10 = ${hi - lo}개`, `9 × ${hi - lo} = ${want}(개)`],
        solution: f === 0 ? [`0.1씩 센 수: (${b} - ${a}) × 10 + 1 = ${hi - lo + 1}`, `자연수: ${ints}개`, `소수 한 자리 수: ${hi - lo + 1} - ${ints} = ${want}`] : [`0.1 간격의 수: (${b} - ${a}) × 10 = ${hi - lo}`, `소수 두 자리 수: 9 × ${hi - lo} = ${want}`],
        key: `u1s1-top-decimal|${f}|${lo}|${hi}`,
        data: { want },
      };
    },
  });

  // u1s2: 두 범위에 공통으로 드는 수
  const t2common = TOP({
    id: 'u1s2-top-common', sub: 'u1s2', styleName: '최상위: 두 범위에 모두 드는 자연수',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = r.int(10, 50), b = a + r.int(8, 20), c = r.int(a + 2, b - 3), d = b + r.int(3, 15);
      const list = range(c + 1, b - 1);
      if (list.length < 2) return null;
      const want = f === 0 ? list.length : sum(list);
      return {
        text: `가: ${a} 초과 ${b} 미만인 자연수, 나: ${c} 초과 ${d} 미만인 자연수 — 가와 나에 모두 드는 자연수${f === 0 ? '는 몇 개인가요?' : '를 모두 더하면 얼마인가요?'}`,
        answer: NA(want, f === 0 ? '개' : ''),
        patterns: P([{ value: f === 0 ? list.length + 2 : sum(range(c, b)), cause: 'concept', msg: '초과·미만에는 경계의 수가 들어가지 않아요.' }, { value: f === 0 ? d - a - 1 : sum(range(a + 1, d - 1)), cause: 'condition', msg: '두 범위에 "모두" 드는 수만 세어요.' }], want),
        hints: ['수직선에 두 범위를 그려서 겹치는 부분을 찾아요.', `겹치는 범위: ${c} 초과 ${b} 미만 → ${list.join(', ')}`, f === 0 ? `${list.length}개` : `${list.join(' + ')} = ${want}`],
        solution: [`겹치는 범위: ${c} 초과 ${b} 미만`, `자연수: ${list.join(', ')}`, f === 0 ? `개수: ${want}` : `합: ${want}`],
        key: `u1s2-top-common|${f}|${a}|${b}|${c}|${d}`,
        data: { want },
      };
    },
  });

  // u1s2: 범위 안의 배수
  const t2mult = TOP({
    id: 'u1s2-top-multiple', sub: 'u1s2', styleName: '최상위: 범위 안의 배수',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const k = r.int(3, 9), a = r.int(20, 120), b = a + r.int(30, 80);
      const list = range(a + 1, b - 1).filter((x) => x % k === 0);
      if (list.length < 2) return null;
      const want = f === 0 ? list.length : list[0] + list[list.length - 1];
      const inc = range(a, b).filter((x) => x % k === 0).length;
      return {
        text: `${a} 초과 ${b} 미만인 자연수 중에서 ${k}의 배수${f === 0 ? '는 모두 몇 개인가요?' : '인 가장 작은 수와 가장 큰 수의 합은 얼마인가요?'}`,
        answer: NA(want, f === 0 ? '개' : ''),
        patterns: P([{ value: f === 0 ? inc : (a % k === 0 ? a : list[0]) + (b % k === 0 ? b : list[list.length - 1]), cause: 'concept', msg: '초과·미만에는 경계의 수가 들어가지 않아요.' }, { value: f === 0 ? Math.floor(b / k) : list[0] + list[list.length - 1] + k, cause: 'calc', msg: '가장 작은 배수와 가장 큰 배수를 다시 찾아요.' }], want),
        hints: [`${a}보다 큰 ${k}의 배수 중 가장 작은 수: ${list[0]}`, `${b}보다 작은 ${k}의 배수 중 가장 큰 수: ${list[list.length - 1]}`, f === 0 ? `(${list[list.length - 1]} - ${list[0]}) ÷ ${k} + 1 = ${want}(개)` : `${list[0]} + ${list[list.length - 1]} = ${want}`],
        solution: [`가장 작은 배수: ${list[0]}`, `가장 큰 배수: ${list[list.length - 1]}`, f === 0 ? `개수: (${list[list.length - 1]} - ${list[0]}) ÷ ${k} + 1 = ${want}` : `합: ${list[0]} + ${list[list.length - 1]} = ${want}`],
        key: `u1s2-top-multiple|${f}|${k}|${a}|${b}`,
        data: { want },
      };
    },
  });

  // u1s2: 개수와 가장 작은 수로 경계 찾기
  const t2edge = TOP({
    id: 'u1s2-top-edges', sub: 'u1s2', styleName: '최상위: 두 경계의 합 구하기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const k = r.int(4, 15), s = r.int(10, 90);
      const lo = s - 1, hi = s + k;
      const want = f === 0 ? lo + hi : hi - lo;
      return {
        text: `□ 초과 △ 미만인 자연수는 모두 ${k}개이고, 그중 가장 작은 수는 ${j(String(s), '이에요/예요')}. □와 △의 ${f === 0 ? '합은' : '차는'} 얼마인가요?`,
        answer: NA(want),
        patterns: P([{ value: f === 0 ? s + s + k - 1 : k - 1, cause: 'concept', msg: '초과·미만에서 □와 △는 범위에 들어가지 않아요.' }, { value: f === 0 ? s + hi : hi - s, cause: 'concept', msg: `□는 ${s}보다 1 작은 수예요.` }], want),
        hints: [`가장 작은 수가 ${s}이므로 □ = ${s} - 1 = ${lo}`, `가장 큰 수는 ${s + k - 1}이므로 △ = ${s + k - 1} + 1 = ${hi}`, f === 0 ? `${lo} + ${hi} = ${want}` : `${hi} - ${lo} = ${want}`],
        solution: [`□: ${s} - 1 = ${lo}`, `가장 큰 수: ${s} + ${k} - 1 = ${s + k - 1}`, `△: ${s + k - 1} + 1 = ${hi}`, f === 0 ? `합: ${lo} + ${hi} = ${want}` : `차: ${hi} - ${lo} = ${want}`],
        key: `u1s2-top-edges|${f}|${k}|${s}`,
        data: { want },
      };
    },
  });

  // u1s3: 주차 요금
  const t3park = TOP({
    id: 'u1s3-top-parking', sub: 'u1s3', styleName: '최상위: 주차 요금 계산',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const base = r.pick([1000, 1500, 2000]), add = r.pick([300, 500, 600]), free = r.pick([30, 60]);
      const t = free + r.int(1, 90);
      const units = Math.ceil((t - free) / 10), fee = base + units * add;
      if (f === 0) {
        return {
          text: `어느 주차장은 ${free}분 이하이면 ${won(base)}이고, ${free}분 초과부터는 10분마다 ${won(add)}씩 더 내요. (10분이 안 되는 시간도 10분으로 셉니다.) 이 주차장에 ${t}분 동안 주차했다면 요금은 얼마인가요?`,
          answer: NA(fee, '원'),
          patterns: P([{ value: base + Math.floor((t - free) / 10) * add, cause: 'concept', msg: '10분이 안 되는 시간도 10분으로 세어요(올림).' }, { value: base + Math.ceil(t / 10) * add, cause: 'condition', msg: `처음 ${free}분은 기본 요금이에요.` }], fee),
          hints: [`더 낸 시간: ${t} - ${free} = ${t - free}(분)`, `10분씩 묶으면: ${t - free} ÷ 10 → 올림하여 ${units}번`, `${base} + ${add} × ${units} = ${fee}(원)`],
          solution: [`추가 시간: ${t} - ${free} = ${t - free}(분)`, `추가 횟수: ${units}번`, `요금: ${base} + ${add} × ${units} = ${fee}(원)`],
          key: `u1s3-top-parking|0|${base}|${add}|${free}|${t}`,
          data: { want: fee },
        };
      }
      const maxT = free + units * 10;
      return {
        text: `어느 주차장은 ${free}분 이하이면 ${won(base)}이고, ${free}분 초과부터는 10분마다 ${won(add)}씩 더 내요. (10분이 안 되는 시간도 10분으로 셉니다.) 주차 요금으로 ${won(fee)}을 냈다면 주차한 시간은 최대 몇 분인가요?`,
        answer: NA(maxT, '분'),
        patterns: P([{ value: maxT - 9, cause: 'condition', msg: '가장 짧은 시간이에요. 최대 시간을 구해요.' }, { value: units * 10, cause: 'condition', msg: `기본 ${free}분도 더해요.` }], maxT),
        hints: [`추가 요금: ${fee} - ${base} = ${fee - base}(원)`, `추가 횟수: ${fee - base} ÷ ${add} = ${units}(번) → 추가 시간은 최대 ${units * 10}분`, `${free} + ${units * 10} = ${maxT}(분)`],
        solution: [`추가 요금: ${fee} - ${base} = ${fee - base}(원)`, `추가 횟수: ${fee - base} ÷ ${add} = ${units}`, `최대 시간: ${free} + ${units * 10} = ${maxT}(분)`],
        key: `u1s3-top-parking|1|${base}|${add}|${free}|${units}`,
        data: { want: maxT },
      };
    },
  });

  // u1s3: 단체 할인 입장료
  const t3group = TOP({
    id: 'u1s3-top-group', sub: 'u1s3', styleName: '최상위: 단체 할인 입장료',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const p = r.pick([2000, 3000, 4000, 5000]), dc = r.pick([500, 1000]), G = r.pick([10, 15, 20]);
      const k = r.int(G - 4, G + 8);
      const each = k >= G ? p - dc : p, tot = each * k;
      if (f === 0) {
        return {
          text: `미술관 입장료는 한 명에 ${won(p)}인데, ${G}명 이상이 함께 들어가면 한 명에 ${won(dc)}씩 할인해 줘요. ${k}명이 함께 들어갈 때 입장료는 모두 얼마인가요?`,
          answer: NA(tot, '원'),
          patterns: P([{ value: k >= G ? p * k : (p - dc) * k, cause: 'concept', msg: `${G}명 이상에는 ${G}명이 들어가요. 할인 조건을 확인해요.` }, { value: p * k - dc, cause: 'condition', msg: '할인은 한 명마다 받아요.' }], tot),
          hints: [`${k}명은 ${G}명 이상${k >= G ? '이에요.' : '이 아니에요.'}`, `한 명의 입장료: ${won(each)}`, `${each} × ${k} = ${tot}(원)`],
          solution: [`한 명의 입장료: ${each}원`, `모두: ${each} × ${k} = ${tot}(원)`],
          key: `u1s3-top-group|0|${p}|${dc}|${G}|${k}`,
          data: { want: tot },
        };
      }
      const k2 = G - r.int(1, 3);
      const a = p * k2, b = (p - dc) * G;
      const want = a - b;
      if (want <= 0) return null;
      return {
        text: `미술관 입장료는 한 명에 ${won(p)}인데, ${G}명 이상이 함께 들어가면 한 명에 ${won(dc)}씩 할인해 줘요. ${k2}명이 들어가려다가 ${G - k2}명을 더 불러서 ${G}명이 함께 들어갔더니 입장료가 오히려 줄었어요. 얼마가 줄었나요?`,
        answer: NA(want, '원'),
        patterns: P([{ value: dc * G, cause: 'condition', msg: '사람 수도 바뀌었어요. 두 경우의 입장료를 각각 구해요.' }, { value: a - p * G > 0 ? a - p * G : 1, cause: 'concept', msg: `${G}명이면 할인을 받아요.` }], want),
        hints: [`${k2}명: ${p} × ${k2} = ${a}(원)`, `${G}명: (${p} - ${dc}) × ${G} = ${b}(원)`, `${a} - ${b} = ${want}(원)`],
        solution: [`${k2}명의 입장료: ${p} × ${k2} = ${a}(원)`, `${G}명의 입장료: ${p - dc} × ${G} = ${b}(원)`, `줄어든 돈: ${a} - ${b} = ${want}(원)`],
        key: `u1s3-top-group|1|${p}|${dc}|${G}|${k2}`,
        data: { want },
      };
    },
  });

  // u1s4: 묶음으로만 파는 물건 (올림)
  const t4pack = TOP({
    id: 'u1s4-top-bundle', sub: 'u1s4', styleName: '최상위: 묶음으로만 살 때',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const k = r.pick([10, 20, 50, 100]), m = r.int(3, 12), N = r.int(12, 35);
      const need = m * N;
      if (need % k === 0) return null;
      const bun = Math.ceil(need / k), left = bun * k - need;
      const want = f === 0 ? bun : left;
      return {
        text: `색종이를 ${k}장씩 묶음으로만 팔아요. 학생 ${N}명에게 ${m}장씩 나누어 주려면 ${f === 0 ? '색종이를 적어도 몇 묶음 사야 하나요?' : '가장 적게 산 뒤 나누어 주고 남는 색종이는 몇 장인가요?'}`,
        answer: NA(want, f === 0 ? '묶음' : '장'),
        patterns: P([{ value: f === 0 ? Math.floor(need / k) : need % k, cause: 'concept', msg: f === 0 ? '모자라면 안 되니 올림해요.' : '남는 장수는 산 장수에서 나누어 준 장수를 빼요.' }, { value: f === 0 ? need : bun, cause: 'condition', msg: f === 0 ? '필요한 장수예요. 묶음 수를 구해요.' : '묶음 수예요.' }], want),
        hints: [`필요한 색종이: ${m} × ${N} = ${need}(장)`, `${need}장을 ${k}장씩 → 올림하여 ${bun}묶음`, f === 0 ? `${bun}묶음` : `${bun * k} - ${need} = ${left}(장)`],
        solution: [`필요한 색종이: ${m} × ${N} = ${need}(장)`, `묶음: ${bun}`, ...(f === 0 ? [] : [`남는 색종이: ${bun * k} - ${need} = ${left}(장)`])],
        key: `u1s4-top-bundle|${f}|${k}|${m}|${N}`,
        data: { want },
      };
    },
  });

  // u1s4: 버스 대여
  const t4bus = TOP({
    id: 'u1s4-top-bus', sub: 'u1s4', styleName: '최상위: 버스를 빌릴 때',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const cap = r.pick([25, 35, 40, 45]), N = r.int(2 * cap + 1, 8 * cap), p = r.pick([200000, 250000, 300000]);
      if (N % cap === 0) return null;
      const bus = Math.ceil(N / cap);
      if (f === 0) {
        const want = bus * p;
        return {
          text: `5학년 학생 ${N}명이 ${cap}인승 버스를 타고 현장 체험 학습을 가요. 버스 한 대를 빌리는 데 ${won(p)}일 때, 버스를 빌리는 데 드는 돈은 적어도 얼마인가요?`,
          answer: NA(want, '원'),
          patterns: P([{ value: Math.floor(N / cap) * p, cause: 'concept', msg: '남는 학생도 타야 하니 올림해요.' }, { value: bus, cause: 'condition', msg: '버스 수예요. 드는 돈을 구해요.' }], want),
          hints: [`${N} ÷ ${cap} = ${Math.floor(N / cap)} … ${N % cap}`, `남는 ${N % cap}명도 타야 하므로 버스: ${bus}대`, `${n(p)} × ${bus} = ${n(want)}(원)`],
          solution: [`버스: ${bus}대`, `드는 돈: ${p} × ${bus} = ${want}(원)`],
          key: `u1s4-top-bus|0|${cap}|${N}|${p}`,
          data: { want },
        };
      }
      const want = bus * cap;
      return {
        text: `학생들이 ${cap}인승 버스를 타려고 해요. 버스가 적어도 ${bus}대 필요했다면, 학생은 가장 많을 때 몇 명인가요?`,
        answer: NA(want, '명'),
        patterns: P([{ value: (bus - 1) * cap + 1, cause: 'condition', msg: '가장 적을 때예요. 가장 많을 때를 구해요.' }, { value: (bus + 1) * cap, cause: 'concept', msg: `${bus}대에 모두 탈 수 있어야 해요.` }], want),
        hints: [`버스 ${bus}대에 탈 수 있는 사람은 최대 ${cap} × ${bus}명이에요.`, `${bus - 1}대로는 모자라야 하니 ${(bus - 1) * cap}명보다 많아요.`, `가장 많을 때: ${cap} × ${bus} = ${want}(명)`],
        solution: [`가장 많을 때: ${cap} × ${bus} = ${want}(명)`],
        key: `u1s4-top-bus|1|${cap}|${bus}`,
        data: { want },
      };
    },
  });

  // u1s5: 상자에 담아 팔기 (버림)
  const t5sell = TOP({
    id: 'u1s5-top-sell', sub: 'u1s5', styleName: '최상위: 담아서 판 돈',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const k = r.pick([10, 20, 30, 50]), N = r.int(5 * k + 1, 30 * k), p = r.pick([3000, 5000, 8000, 12000]);
      if (N % k === 0) return null;
      const box = Math.floor(N / k);
      if (f === 0) {
        const want = box * p;
        return {
          text: `사과 ${n(N)}개를 한 상자에 ${k}개씩 담아서 한 상자에 ${won(p)}씩 받고 팔려고 해요. 상자에 가득 찬 것만 팔 수 있을 때, 사과를 팔아서 받을 수 있는 돈은 최대 얼마인가요?`,
          answer: NA(want, '원'),
          patterns: P([{ value: Math.ceil(N / k) * p, cause: 'concept', msg: '가득 차지 않은 상자는 팔 수 없으니 버림해요.' }, { value: box, cause: 'condition', msg: '상자 수예요. 받는 돈을 구해요.' }], want),
          hints: ['가득 찬 상자만 팔 수 있어요 → 버림', `상자: ${N} ÷ ${k} = ${box} … ${N % k} → ${box}상자`, `${p} × ${box} = ${want}(원)`],
          solution: [`팔 수 있는 상자: ${box}개`, `받는 돈: ${p} × ${box} = ${want}(원)`],
          key: `u1s5-top-sell|0|${k}|${N}|${p}`,
          data: { want },
        };
      }
      const M = box * p, want = box * k + k - 1;
      return {
        text: `사과를 한 상자에 ${k}개씩 담아서 한 상자에 ${won(p)}씩 받고 팔았어요. 가득 찬 상자만 모두 팔아서 ${won(M)}을 받았다면 처음 사과는 가장 많을 때 몇 개인가요?`,
        answer: NA(want, '개'),
        patterns: P([{ value: box * k, cause: 'condition', msg: '가장 적을 때예요. 상자에 못 담고 남은 사과가 있을 수 있어요.' }, { value: (box + 1) * k, cause: 'concept', msg: `${k}개가 남으면 한 상자를 더 팔았을 거예요.` }], want),
        hints: [`판 상자: ${M} ÷ ${p} = ${box}(상자)`, `상자에 담은 사과: ${k} × ${box} = ${box * k}(개), 남은 사과는 최대 ${k - 1}개`, `${box * k} + ${k - 1} = ${want}(개)`],
        solution: [`판 상자: ${M} ÷ ${p} = ${box}`, `담은 사과: ${k} × ${box} = ${box * k}(개)`, `가장 많을 때: ${box * k} + ${k - 1} = ${want}(개)`],
        key: `u1s5-top-sell|1|${k}|${box}|${p}`,
        data: { want },
      };
    },
  });

  // u1s5: 동전을 지폐로
  const t5coin = TOP({
    id: 'u1s5-top-coins', sub: 'u1s5', styleName: '최상위: 동전을 지폐로 바꾸기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = r.int(3, 25), b = r.int(5, 40), c = r.int(5, 60);
      const tot = 500 * a + 100 * b + 10 * c;
      const bill = r.pick([1000, 10000]);
      const k = Math.floor(tot / bill);
      if (k === 0 || tot % bill === 0) return null;
      const want = f === 0 ? k : tot - k * bill;
      return {
        text: `저금통에 500원짜리 동전 ${a}개, 100원짜리 동전 ${b}개, 10원짜리 동전 ${c}개가 들어 있어요. 이 돈을 ${n(bill)}원짜리 지폐로 바꾸려고 해요. ${f === 0 ? `${n(bill)}원짜리 지폐로 최대 몇 장까지 바꿀 수 있나요?` : '지폐로 최대한 많이 바꾸고 남는 돈은 얼마인가요?'}`,
        answer: NA(want, f === 0 ? '장' : '원'),
        patterns: P([{ value: f === 0 ? Math.ceil(tot / bill) : (Math.ceil(tot / bill) * bill - tot), cause: 'concept', msg: '모자란 돈으로는 지폐를 받을 수 없으니 버림해요.' }, { value: f === 0 ? tot : k * bill, cause: 'condition', msg: f === 0 ? '모은 돈이에요.' : '바꾼 돈이에요. 남는 돈을 구해요.' }], want),
        hints: [`모은 돈: ${500 * a} + ${100 * b} + ${10 * c} = ${tot}(원)`, `${n(tot)}원을 버림하여 ${bill === 1000 ? '천' : '만'}의 자리까지: ${n(k * bill)}원`, f === 0 ? `${n(k * bill)} ÷ ${n(bill)} = ${k}(장)` : `${tot} - ${k * bill} = ${want}(원)`],
        solution: [`모은 돈: ${500 * a} + ${100 * b} + ${10 * c} = ${tot}(원)`, `바꿀 수 있는 돈: ${k * bill}원`, f === 0 ? `지폐: ${k * bill} ÷ ${bill} = ${k}(장)` : `남는 돈: ${tot} - ${k * bill} = ${want}(원)`],
        key: `u1s5-top-coins|${f}|${a}|${b}|${c}|${bill}`,
        data: { want },
      };
    },
  });

  // u1s6: 두 가지 어림을 모두 만족하는 수
  const t6both = TOP({
    id: 'u1s6-top-both', sub: 'u1s6', styleName: '최상위: 두 가지 어림을 모두 만족하는 수',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = r.int(12, 98) * 10;
      const list = f === 0 ? range(a - 5, a - 1) : range(a + 1, a + 4);
      const ask = r.pick(['sum', 'cnt']);
      const want = ask === 'sum' ? sum(list) : list.length;
      const cond = f === 0 ? `버림하여 십의 자리까지 나타내면 ${a - 10}` : `올림하여 십의 자리까지 나타내면 ${a + 10}`;
      return {
        text: `반올림하여 십의 자리까지 나타내면 ${a}이고, ${cond}이 되는 자연수${ask === 'sum' ? '를 모두 더하면 얼마인가요?' : '는 모두 몇 개인가요?'}`,
        answer: NA(want, ask === 'sum' ? '' : '개'),
        patterns: P([{ value: ask === 'sum' ? sum(range(a - 5, a + 4)) : 10, cause: 'condition', msg: '두 조건을 모두 만족해야 해요.' }, { value: ask === 'sum' ? sum(f === 0 ? range(a - 10, a - 1) : range(a + 1, a + 10)) : list.length + 1, cause: 'concept', msg: '반올림의 범위를 다시 확인해요.' }], want),
        hints: [`반올림하여 ${a}: ${a - 5} 이상 ${a + 4} 이하`, f === 0 ? `버림하여 ${a - 10}: ${a - 10} 이상 ${a - 1} 이하` : `올림하여 ${a + 10}: ${a + 1} 이상 ${a + 10} 이하`, `두 범위에 모두 드는 수: ${list.join(', ')}`],
        solution: [`두 조건을 만족하는 수: ${list.join(', ')}`, ask === 'sum' ? `합: ${list.join(' + ')} = ${want}` : `개수: ${want}`],
        key: `u1s6-top-both|${f}|${a}|${ask}`,
        data: { want },
      };
    },
  });

  // u1s6: 키를 반올림
  const t6height = TOP({
    id: 'u1s6-top-height', sub: 'u1s6', styleName: '최상위: 키를 반올림하여 비교하기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const H = r.int(135, 155);
      const names = r.sample(M5.words.names, 6);
      const kids = names.map((nm) => ({ nm, h: (H * 10 + r.int(-12, 12)) }));
      const roundOne = (x) => Math.floor(x / 10 + 0.5);
      const target = f === 0 ? H : Math.round(H / 10) * 10;
      const ok = kids.filter((k) => (f === 0 ? roundOne(k.h) === H : Math.floor(k.h / 100 + 0.5) * 10 === target));
      if (ok.length === 0 || ok.length === 6) return null;
      const want = ok.length;
      const fx = (x) => M5.plus.dec(x, 1);
      return {
        text: `${kids.map((k) => `${k.nm} ${fx(k.h)} cm`).join(', ')} — 키를 반올림하여 ${f === 0 ? '일의 자리' : '십의 자리'}까지 나타내면 ${target} cm가 되는 사람은 몇 명인가요?`,
        answer: NA(want, '명'),
        patterns: P([{ value: kids.filter((k) => Math.floor(k.h / 10) === (f === 0 ? H : -1)).length || 6 - want, cause: 'concept', msg: '버림이 아니라 반올림이에요.' }, { value: 6 - want, cause: 'condition', msg: '되지 않는 사람의 수예요.' }], want),
        hints: [f === 0 ? `반올림하여 ${H}: ${H - 0.5} 이상 ${H + 0.5} 미만` : `반올림하여 ${target}: ${target - 5} 이상 ${target + 5} 미만`, kids.map((k) => `${fx(k.h)} → ${f === 0 ? roundOne(k.h) : Math.floor(k.h / 100 + 0.5) * 10}`).join(', '), `${ok.map((k) => k.nm).join(', ')} → ${want}명`],
        solution: [`${target} cm가 되는 사람: ${ok.map((k) => k.nm).join(', ')}`, `사람 수: ${want}`],
        key: `u1s6-top-height|${f}|${kids.map((k) => k.h).join(',')}`,
        data: { want },
      };
    },
  });

  // u1s7: 리본으로 꽃 만들기 (버림·올림)
  const t7ribbon = TOP({
    id: 'u1s7-top-ribbon', sub: 'u1s7', styleName: '최상위: 리본으로 꽃 만들기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = r.int(25, 70);
      if (f === 0) {
        const L = r.int(4, 15) * 100 + r.int(1, 99);
        const want = Math.floor(L / a);
        if (L % a === 0) return null;
        return {
          text: `꽃 한 송이를 만드는 데 리본이 ${a} cm 필요해요. 리본 ${Math.floor(L / 100)} m ${L % 100} cm로 꽃을 최대 몇 송이 만들 수 있나요?`,
          answer: NA(want, '송이'),
          patterns: P([{ value: Math.ceil(L / a), cause: 'concept', msg: '모자란 리본으로는 꽃을 만들 수 없으니 버림해요.' }, { value: Math.floor(L / 100 / a * 100) || 1, cause: 'calc', msg: '단위를 cm로 맞추어 계산해요.' }], want),
          hints: [`${Math.floor(L / 100)} m ${L % 100} cm = ${L} cm`, `${L} ÷ ${a} = ${want} … ${L % a}`, `남는 ${L % a} cm로는 만들 수 없어요 → ${want}송이`],
          solution: [`리본: ${L} cm`, `꽃: ${L} ÷ ${a} = ${want} … ${L % a} → ${want}송이`],
          key: `u1s7-top-ribbon|0|${a}|${L}`,
          data: { want },
        };
      }
      const N = r.int(12, 40), need = a * N, m = Math.ceil(need / 100);
      if (need % 100 === 0) return null;
      const p = r.pick([500, 800, 1000]), want = m * p;
      return {
        text: `꽃 한 송이를 만드는 데 리본이 ${a} cm 필요해요. 리본은 1 m 단위로만 팔고, 1 m에 ${won(p)}이에요. 꽃 ${N}송이를 만들려면 리본을 사는 데 적어도 얼마가 드나요?`,
        answer: NA(want, '원'),
        patterns: P([{ value: Math.floor(need / 100) * p, cause: 'concept', msg: '모자라면 안 되니 올림해요.' }, { value: m, cause: 'condition', msg: '사야 하는 리본의 길이(m)예요.' }], want),
        hints: [`필요한 리본: ${a} × ${N} = ${need}(cm)`, `1 m 단위로 사야 하니 올림 → ${m} m`, `${p} × ${m} = ${want}(원)`],
        solution: [`필요한 리본: ${a} × ${N} = ${need}(cm)`, `사야 하는 리본: ${m} m`, `드는 돈: ${p} × ${m} = ${want}(원)`],
        key: `u1s7-top-ribbon|1|${a}|${N}|${p}`,
        data: { want },
      };
    },
  });

  M5.addTemplates([
    sumTpl('u1s1'), cardTpl('u1s1'), sumTpl('u1s2'), cardTpl('u1s2'), s3fare,
    diffTpl('u1s4'), cardRnd('u1s4'), diffTpl('u1s5'), cardRnd('u1s5'), diffTpl('u1s6'), cardRnd('u1s6'),
    s7three, s7box,
    t1sum, t1ride, t1dec, t2common, t2mult, t2edge, t3park, t3group, t4pack, t4bus, t5sell, t5coin, t6both, t6height, t7ribbon,
  ]);
})();
