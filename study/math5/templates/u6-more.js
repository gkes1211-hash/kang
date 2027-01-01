// 5학년 2학기 6단원 평균과 가능성 — 단원평가 수준 문제 더하기 (📘 기본 → 응용 → 심화, 🧩 사고력, 🏔️ 최상위)
//   2026-12-22 아이가 푼 6단원 단원평가(20문항)에서 나온 문제 종류를 틀로 만들었다.
//   tiers: [1] 기본 = 개념과 한 번 계산, [2] 응용 = 두 단계·비교·거꾸로, [3] 심화 = 조건·범위·잘못 본 자료·여러 단계
//   verify는 문제를 만든 식과 다른 방법(직접 세기, 하나씩 넣어 보기)으로 정답을 다시 확인한다.
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const T = M5.text, F = M5.frac, W = M5.words;
  const j = T.j;
  const K = F.key, M = F.mk;
  const form = M5.topForm;
  const sum = (a) => a.reduce((s, v) => s + v, 0);
  const close = (a, b) => Math.abs(a - b) < 1e-9;
  const NA = (n, unit) => (unit ? { type: 'num', value: String(n), unit } : { type: 'num', value: String(n) });
  const r2 = (v) => Math.round(v * 100) / 100;
  // 수 오답 패턴: 양수, 소수 둘째 자리까지, 정답·서로 겹치지 않게
  const pats = (ans, list) => {
    const seen = new Set([String(r2(Number(ans)))]);
    return list.filter((pt) => {
      const v = Number(pt.value);
      if (!Number.isFinite(v) || v <= 0 || !close(v * 100, Math.round(v * 100))) return false;
      const s = String(r2(v));
      if (seen.has(s)) return false;
      seen.add(s); pt.value = s; return true;
    });
  };
  // 분수 오답 패턴
  const fpats = (ans, list) => {
    const seen = new Set([K(ans)]);
    return list.filter((pt) => {
      const f = F.parse(pt.value);
      if (!f || f.n <= 0 || f.d > 100 || F.cmp(f, 1) >= 0) return false;
      const k = K(f);
      if (seen.has(k)) return false;
      seen.add(k); pt.value = k; return true;
    });
  };
  // 여러 수 오답 패턴 (정답 목록과 다른 것만)
  const setKey = (a) => [...new Set(a.map(Number))].sort((x, y) => x - y).join(',');
  const npats = (ans, list) => {
    const seen = new Set([setKey(ans)]);
    return list.filter((pt) => {
      if (!pt.value.length || pt.value.some((v) => !(Number(v) > 0))) return false;
      const k = setKey(pt.value);
      if (seen.has(k)) return false;
      seen.add(k); pt.value = pt.value.map(String); return true;
    });
  };
  const A = (o) => Object.assign({ unit: 6, style: 'A', levels: [1, 4] }, o);
  const B = (o) => Object.assign({ unit: 6, style: 'B', levels: [1, 4] }, o);
  const TOP = (o) => Object.assign({ unit: 6, style: 'A', levels: [4, 4], tier: 'top' }, o);
  const who = (r) => r.pick(W.names);
  const NUMW = { 3: '세', 4: '네', 5: '다섯', 6: '여섯', 7: '일곱' };
  const DAYN = ['첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째'];
  const LET = ['㉠', '㉡', '㉢', '㉣', '㉤', '㉥'];
  const divisors = (k) => Array.from({ length: k }, (_, i) => i + 1).filter((d) => k % d === 0);
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const U = (x, u) => (/^[a-z]/i.test(u) ? `${x} ${u}` : `${x}${u}`);

  // ======================================================================
  // u6s1 평균
  // ======================================================================
  // 응용: 그림그래프에서 평균 (큰 그림 10, 작은 그림 1)
  const PICTO = [
    { title: '마을별 모은 폐건전지 양', head: '마을', labels: ['광안동', '남천동', '망미동', '민락동', '수영동'], unit: 'kg', s: 1, ask: '한 마을에서 모은 폐건전지 양의 평균' },
    { title: '반별 모은 헌 종이 양', head: '반', labels: ['1반', '2반', '3반', '4반', '5반'], unit: 'kg', s: 1, ask: '한 반에서 모은 헌 종이 양의 평균' },
    { title: '과수원별 사과 생산량', head: '과수원', labels: ['가 과수원', '나 과수원', '다 과수원', '라 과수원', '마 과수원'], unit: '상자', s: 10, ask: '한 과수원의 사과 생산량의 평균' },
    { title: '마을별 감자 생산량', head: '마을', labels: ['해님 마을', '달님 마을', '별님 마을', '구름 마을', '바람 마을'], unit: 'kg', s: 10, ask: '한 마을의 감자 생산량의 평균' },
  ];
  const icons = (u) => '◉'.repeat(Math.floor(u / 10)) + (u % 10 ? (u >= 10 ? ' ' : '') + '○'.repeat(u % 10) : '');
  const countCh = (s, ch) => [...s].filter((c) => c === ch).length;
  const s1picto = A({
    id: 'u6s1-picto', sub: 'u6s1', tiers: [2], styleName: '그림그래프의 평균',
    build(r) {
      const c = r.pick(PICTO);
      const cnt = r.int(4, 5);
      let us = null;
      for (let t = 0; t < 60 && !us; t++) {
        const a = Array.from({ length: cnt - 1 }, () => r.int(11, 49));
        const m = r.int(18, 42), last = m * cnt - sum(a);
        if (last >= 11 && last <= 49) us = r.shuffle([...a, last]);
      }
      if (!us || new Set(us).size < 3) return null;
      const vals = us.map((u) => u * c.s), S0 = sum(vals), mean = S0 / cnt;
      const labels = c.labels.slice(0, cnt);
      const iconTotal = sum(us.map((u) => Math.floor(u / 10) + (u % 10)));
      return {
        text: `${j(c.title, '을/를')} 그림그래프로 나타냈어요. ◉는 ${U(10 * c.s, c.unit)}, ○는 ${j(U(c.s, c.unit), '을/를')} 나타내요. ${j(c.ask, '은/는')} 몇 ${c.unit}인가요?`,
        figure: { type: 'table', title: `${c.title} (◉ ${U(10 * c.s, c.unit)}, ○ ${U(c.s, c.unit)})`, head: [c.head, '양'], rows: labels.map((l, i) => [l, icons(us[i])]) },
        answer: NA(mean, c.unit),
        patterns: pats(mean, [
          { value: S0, cause: 'condition', msg: `모두 더한 다음 ${j(String(cnt), '으로/로')} 나눠야 해요.` },
          { value: (iconTotal * c.s) / cnt, cause: 'concept', msg: `◉ 하나는 ${U(10 * c.s, c.unit)}예요. 그림의 개수가 아니라 나타내는 양을 더해요.` },
        ]),
        hints: [`◉ 하나는 ${U(10 * c.s, c.unit)}, ○ 하나는 ${j(U(c.s, c.unit), '이에요/예요')}. 먼저 ${c.head}마다 양을 읽어요.`, labels.map((l, i) => `${l} ${vals[i]}`).join(', '), `(${vals.join(' + ')}) ÷ ${cnt} = ${S0} ÷ ${cnt} = ${mean}`],
        solution: [labels.map((l, i) => `${l} ${U(vals[i], c.unit)}`).join(', '), `합: ${vals.join(' + ')} = ${S0}(${c.unit})`, `평균: ${S0} ÷ ${cnt} = ${mean}(${c.unit})`],
        key: `u6s1-picto|${c.title}|${us.join(',')}`,
        data: { s: c.s },
      };
    },
    verify(p) {
      const s = p.data.s;
      const vals = p.figure.rows.map((row) => (countCh(row[1], '◉') * 10 + countCh(row[1], '○')) * s);
      return close(Number(p.answer.value), sum(vals) / vals.length);
    },
  });

  // 응용: 평균보다 많은(적은) 날 세기
  const ABOVE = [
    { title: '요일별 운동한 시간', head: ['요일', '시간(분)'], lab: ['월', '화', '수', '목', '금', '토'], step: 5, lo: 4, hi: 14, unit: '분', more: '평균보다 오래 운동한 날은 모두 며칠인가요?', less: '평균보다 짧게 운동한 날은 모두 며칠인가요?', cu: '일', w: '날' },
    { title: '월별 읽은 책 수', head: ['월', '책 수(권)'], lab: ['3월', '4월', '5월', '6월', '7월', '8월'], step: 1, lo: 2, hi: 15, unit: '권', more: '평균보다 많이 읽은 달은 모두 몇 개월인가요?', less: '평균보다 적게 읽은 달은 모두 몇 개월인가요?', cu: '개월', w: '달' },
    { title: '반별 모은 빈 병 수', head: ['반', '빈 병 수(개)'], lab: ['1반', '2반', '3반', '4반', '5반', '6반'], step: 2, lo: 10, hi: 30, unit: '개', more: '평균보다 많이 모은 반은 모두 몇 반인가요?', less: '평균보다 적게 모은 반은 모두 몇 반인가요?', cu: '반', w: '반' },
  ];
  const s1above = A({
    id: 'u6s1-above', sub: 'u6s1', tiers: [2], styleName: '평균과 비교하기',
    build(r) {
      const c = r.pick(ABOVE);
      const cnt = r.int(5, 6);
      const m = r.int(c.lo + 2, c.hi - 2);
      let u = null;
      for (let t = 0; t < 60 && !u; t++) {
        const a = Array.from({ length: cnt - 1 }, () => r.int(c.lo, c.hi));
        if (r.chance(0.5)) a[0] = m;
        const last = m * cnt - sum(a);
        if (last >= c.lo && last <= c.hi) u = r.shuffle([...a, last]);
      }
      if (!u || new Set(u).size < 3) return null;
      const vals = u.map((x) => x * c.step), mean = m * c.step;
      const more = r.chance(0.55);
      const ans = vals.filter((v) => (more ? v > mean : v < mean)).length;
      const eq = vals.filter((v) => v === mean).length;
      if (!ans) return null;
      return {
        text: `${j(c.title, '을/를')} 표로 나타냈어요. ${more ? c.more : c.less}`,
        figure: { type: 'table', title: c.title, head: c.head, rows: c.lab.slice(0, cnt).map((l, i) => [l, String(vals[i])]) },
        answer: NA(ans, c.cu),
        patterns: pats(ans, [
          ...(eq ? [{ value: ans + eq, cause: 'condition', msg: `평균과 같은 ${c.w}은 평균보다 ${more ? '많은' : '적은'} ${c.w}이 아니에요.` }] : []),
          { value: cnt - ans - eq, cause: 'condition', msg: `평균보다 ${more ? '적은' : '많은'} 쪽을 세었어요.` },
        ]),
        hints: ['먼저 평균을 구해요: (모두 더한 값) ÷ (자료의 수)', `(${vals.join(' + ')}) ÷ ${cnt} = ${sum(vals)} ÷ ${cnt} = ${mean}`, `${mean}보다 ${more ? '큰' : '작은'} 값: ${vals.filter((v) => (more ? v > mean : v < mean)).join(', ')} → ${ans}${c.cu}`],
        solution: [`평균: ${sum(vals)} ÷ ${cnt} = ${mean}(${c.unit})`, `${mean}보다 ${more ? '큰' : '작은'} 값을 세면 ${ans}${c.cu}`],
        key: `u6s1-above|${c.title}|${vals.join(',')}|${more}`,
        data: { vals, more },
      };
    },
    verify(p) {
      const { vals, more } = p.data, m = sum(vals) / vals.length;
      return Number(p.answer.value) === vals.filter((v) => (more ? v > m : v < m)).length;
    },
  });

  // 응용: 모든 자료에 더하거나 곱하면 평균은?
  const s1shift = A({
    id: 'u6s1-shift', sub: 'u6s1', tiers: [2], styleName: '자료가 바뀌면 평균은',
    build(r) {
      const n = r.int(4, 6), A0 = r.int(12, 40);
      const vals = Array.from({ length: n - 1 }, () => A0 + r.int(-8, 8));
      const last = A0 * n - sum(vals);
      if (Math.abs(last - A0) > 12 || last <= 0) return null;
      vals.push(last);
      const op = r.pick(['add', 'mul', 'one']);
      const k = op === 'add' ? r.int(2, 9) : op === 'mul' ? r.int(2, 4) : n * r.int(1, 4);
      const lets = LET.slice(0, n).join(', ');
      const total = A0 * n;
      let ask, ans, wrong, hints, sol;
      if (op === 'add') {
        ans = A0 + k; ask = `각 수에 ${k}씩 더한 ${NUMW[n]} 수의 평균은 얼마인가요?`;
        wrong = [{ value: A0, cause: 'concept', msg: '모든 수가 커지면 평균도 커져요.' }, { value: A0 + k * n, cause: 'calc', msg: `합은 ${k} × ${n}만큼 커지지만, 평균은 그 합을 ${j(String(n), '으로/로')} 나눈 값이에요.` }];
        hints = ['예를 들어 2와 4의 평균은 3이에요. 두 수에 1씩 더한 3과 5의 평균을 구해 봐요.', `처음 합: ${A0} × ${n} = ${total}, 각 수에 ${k}씩 더하면 합은 ${k * n}만큼 커져요.`, `(${total} + ${k * n}) ÷ ${n} = ${ans}`];
        sol = [`처음 합 = ${A0} × ${n} = ${total}`, `바뀐 합 = ${total} + ${k} × ${n} = ${total + k * n}`, `평균 = ${total + k * n} ÷ ${n} = ${ans}`];
      } else if (op === 'mul') {
        ans = A0 * k; ask = `각 수를 ${k}배 한 ${NUMW[n]} 수의 평균은 얼마인가요?`;
        wrong = [{ value: A0 + k, cause: 'concept', msg: `${k}배 하는 것은 ${k}을 더하는 것과 달라요. 합도 ${k}배가 돼요.` }, { value: A0, cause: 'concept', msg: '모든 수가 커지면 평균도 커져요.' }];
        hints = ['예를 들어 2와 4의 평균은 3이에요. 두 수를 2배 한 4와 8의 평균을 구해 봐요.', `처음 합: ${A0} × ${n} = ${total}, 각 수를 ${k}배 하면 합도 ${k}배 → ${total * k}`, `${total * k} ÷ ${n} = ${ans}`];
        sol = [`처음 합 = ${A0} × ${n} = ${total}`, `바뀐 합 = ${total} × ${k} = ${total * k}`, `평균 = ${total * k} ÷ ${n} = ${ans}`];
      } else {
        ans = A0 + k / n; ask = `${LET[0]}에만 ${j(String(k), '을/를')} 더하면 ${NUMW[n]} 수의 평균은 얼마가 되나요?`;
        wrong = [{ value: A0 + k, cause: 'concept', msg: `한 수만 ${k} 커지면 합이 ${k} 커지고, 평균은 ${k} ÷ ${n}만큼 커져요.` }, { value: A0, cause: 'concept', msg: '한 수가 커져도 합이 커지니까 평균도 커져요.' }];
        hints = [`처음 합: ${A0} × ${n} = ${total}`, `${LET[0]}에만 ${j(String(k), '을/를')} 더하면 합이 ${k}만큼 커져요 → ${total + k}`, `${total + k} ÷ ${n} = ${ans}`];
        sol = [`처음 합 = ${A0} × ${n} = ${total}`, `바뀐 합 = ${total} + ${k} = ${total + k}`, `평균 = ${total + k} ÷ ${n} = ${ans}`];
      }
      return {
        text: `${NUMW[n]} 수 ${lets}의 평균이 ${j(String(A0), '이에요/예요')}. ${ask}`,
        answer: NA(ans),
        patterns: pats(ans, wrong),
        hints, solution: sol,
        key: `u6s1-shift|${n}|${A0}|${op}|${k}`,
        data: { vals, op, k },
      };
    },
    verify(p) {
      const { vals, op, k } = p.data;
      const nv = vals.map((v, i) => (op === 'add' ? v + k : op === 'mul' ? v * k : i === 0 ? v + k : v));
      return close(Number(p.answer.value), sum(nv) / nv.length);
    },
  });

  // 응용: 평균에 대해 항상 옳은 말 고르기
  const ALW = [
    { what: '몸무게', u: 'kg', hi: '무거운', lo: '가벼운', who: '학생', lo0: 32, hi0: 48 },
    { what: '수학 점수', u: '점', hi: '높은', lo: '낮은', who: '학생', lo0: 70, hi0: 90 },
    { what: '줄넘기 기록', u: '번', hi: '많은', lo: '적은', who: '학생', lo0: 40, hi0: 90 },
  ];
  const s1always = A({
    id: 'u6s1-always', sub: 'u6s1', tiers: [2], styleName: '평균의 뜻',
    build(r) {
      const c = r.pick(ALW);
      const n = r.int(4, 7), a = r.int(c.lo0, c.hi0);
      const V = (x) => U(x, c.u);
      const trues = [
        `${n}명의 ${j(c.what, '을/를')} 모두 더하면 ${j(V(a * n), '이에요/예요')}.`,
        `${V(a)}보다 ${c.hi} 학생이 있으면 ${V(a)}보다 ${c.lo} 학생도 반드시 있어요.`,
        `가장 ${c.hi} 학생의 ${j(c.what, '은/는')} ${j(V(a), '와/과')} 같거나 ${V(a)}보다 ${c.hi === '높은' ? '높아요' : c.hi === '많은' ? '많아요' : '무거워요'}.`,
      ];
      const falses = [
        { t: `${j(c.what, '이/가')} ${V(a)}인 학생이 반드시 있어요.`, m: `평균은 고르게 한 값이라 그 값인 학생이 없을 수도 있어요. 예) ${a - 2}와 ${a + 2}의 평균은 ${j(String(a), '이에요/예요')}.` },
        { t: `${V(a)}보다 ${c.hi} 학생과 ${c.lo} 학생의 수가 같아요.`, m: `예) ${a - 1}, ${a - 1}, ${a + 2}의 평균은 ${a}이지만 ${c.lo} 학생이 2명, ${c.hi} 학생이 1명이에요.` },
        { t: `${n}명의 ${j(c.what, '이/가')} 모두 ${j(V(a), '이에요/예요')}.`, m: '평균이 같아도 학생마다 값은 다를 수 있어요.' },
        { t: `${n}명의 ${j(c.what, '을/를')} 모두 더하면 ${j(V(a + n), '이에요/예요')}.`, m: `합은 (평균) × (학생 수) = ${a} × ${n} = ${j(String(a * n), '이에요/예요')}.` },
        { t: `가장 ${c.lo} 학생의 ${c.what}도 ${V(a - 5)}보다 ${c.hi === '높은' ? '높아요' : c.hi === '많은' ? '많아요' : '무거워요'}.`, m: '평균만 보고는 가장 작은 값이 얼마인지 알 수 없어요.' },
      ];
      const ti = r.int(0, trues.length - 1);
      const fs = r.sample(falses, 3);
      return {
        text: `${n}명의 ${c.what}의 평균은 ${j(V(a), '이에요/예요')}. 다음 중 항상 옳은 것을 고르세요.`,
        answer: { type: 'choice', options: [{ text: trues[ti], correct: true }, ...fs.map((f) => ({ text: f.t, correct: false, pattern: { cause: 'concept', msg: f.m } }))] },
        hints: ['평균은 자료를 고르게 만든 값이에요. 실제 자료가 평균과 같을 필요는 없어요.', `(자료의 합) = (평균) × (자료의 수) = ${a} × ${n} = ${a * n}`, '평균보다 큰 값이 있으면, 고르게 만들 때 그 넘치는 만큼을 받는 작은 값이 꼭 있어요.'],
        solution: [`항상 옳은 것: ${trues[ti]}`, `합 = ${a} × ${n} = ${a * n}`],
        key: `u6s1-always|${c.what}|${n}|${a}|${ti}|${fs.map((f) => f.t.slice(0, 6)).join('/')}`,
        data: { t: trues[ti] },
      };
    },
    verify(p) { return p.answer.options[p.answer.value].text === p.data.t; },
  });

  // 심화: 날마다 똑같이 늘어나면 평균 = 가운데 날
  const SEQ = [
    { act: '매일 책을 읽었는데', inc: '읽었어요', what: '읽은 쪽수', ask: '읽었나요', u: '쪽' },
    { act: '매일 줄넘기를 했는데', inc: '넘었어요', what: '넘은 줄넘기 횟수', ask: '넘었나요', u: '번' },
    { act: '매일 저금을 했는데', inc: '저금했어요', what: '저금한 돈', ask: '저금했나요', u: '원', scale: 100 },
  ];
  function seqProblem(r, n, d, A0, askLast, c, nm) {
    const sc = c.scale || 1;
    const first = A0 - (d * (n - 1)) / 2, last = A0 + (d * (n - 1)) / 2;
    const ans = askLast ? last : first;
    const odd = n % 2 === 1;
    const S = (x) => x * sc;
    const hints = odd
      ? ['날마다 똑같이 늘어나는 수들의 평균은 가운데 날의 수와 같아요.', `${n}일의 가운데 날은 ${(n + 1) / 2}번째 날이고, 그날 ${U(S(A0), c.u)}예요.`, `${askLast ? '마지막' : '첫째'} 날은 가운데 날과 ${(n - 1) / 2}일 차이 → ${S(A0)} ${askLast ? '+' : '-'} ${S(d)} × ${(n - 1) / 2} = ${S(ans)}`]
      : ['날마다 똑같이 늘어나는 수들은 첫째 날과 마지막 날의 평균이 전체 평균과 같아요.', `첫째 날과 마지막 날의 차는 ${S(d)} × ${n - 1} = ${S(d * (n - 1))}`, `${askLast ? '마지막' : '첫째'} 날 = ${S(A0)} ${askLast ? '+' : '-'} ${S(d * (n - 1))} ÷ 2 = ${S(ans)}`];
    const sol = odd
      ? [`가운데 날(${(n + 1) / 2}번째 날) = ${S(A0)}`, `${askLast ? '마지막' : '첫째'} 날 = ${S(A0)} ${askLast ? '+' : '-'} ${S(d)} × ${(n - 1) / 2} = ${S(ans)}(${c.u})`]
      : [`첫째 날과 마지막 날의 차 = ${S(d)} × ${n - 1} = ${S(d * (n - 1))}`, `${askLast ? '마지막' : '첫째'} 날 = ${S(A0)} ${askLast ? '+' : '-'} ${S(d * (n - 1))} ÷ 2 = ${S(ans)}(${c.u})`];
    return {
      text: `${j(nm, '은/는')} ${n}일 동안 ${c.act}, 둘째 날부터는 전날보다 ${U(S(d), c.u)}씩 더 많이 ${c.inc}. 하루에 ${c.what}의 평균이 ${U(S(A0), c.u)}일 때, ${askLast ? '마지막 날' : '첫째 날'}에는 몇 ${c.u} ${c.ask}?`,
      ans: S(ans), first: S(first), last: S(last), hints, sol,
      wrong: [
        { value: S(askLast ? A0 + d * (n - 1) : A0 - d * (n - 1)), cause: 'concept', msg: '평균은 가운데 날의 수예요. 첫째 날부터가 아니라 가운데 날부터 세어요.' },
        { value: S(askLast ? A0 + d : A0 - d), cause: 'calc', msg: `가운데 날과 ${askLast ? '마지막' : '첫째'} 날은 하루 차이가 아니에요.` },
        { value: S(askLast ? first : last), cause: 'condition', msg: `${askLast ? '첫째' : '마지막'} 날을 구했어요.` },
      ],
    };
  }
  const s1seq = A({
    id: 'u6s1-seq', sub: 'u6s1', tiers: [3], styleName: '고르게 늘어나는 수의 평균',
    build(r) {
      const c = r.pick(SEQ);
      const n = r.pick([5, 6, 7, 8, 9, 10, 11]);
      const d = n % 2 ? r.int(2, 6) : r.pick([2, 4, 6]);
      const A0 = c.scale ? r.int(10, 40) : r.int(25, 80);
      if (A0 - (d * (n - 1)) / 2 < 3) return null;
      const askLast = r.chance(0.6);
      const q = seqProblem(r, n, d, A0, askLast, c, who(r));
      return {
        text: q.text,
        answer: NA(q.ans, c.u),
        patterns: pats(q.ans, q.wrong),
        hints: q.hints, solution: q.sol,
        key: `u6s1-seq|${c.u}|${n}|${d}|${A0}|${askLast}`,
        data: { n, d: d * (c.scale || 1), A: A0 * (c.scale || 1), askLast },
      };
    },
    verify(p) {
      const { n, d, A, askLast } = p.data, x = Number(p.answer.value);
      const first = askLast ? x - d * (n - 1) : x;
      const list = range(0, n - 1).map((i) => first + d * i);
      return list[0] > 0 && close(sum(list) / n, A);
    },
  });

  // 심화: 첫째 날과 비교한 표 + 평균 → 첫째 날(또는 어느 날)
  const s1base = A({
    id: 'u6s1-base', sub: 'u6s1', tiers: [3], styleName: '기준과 비교한 표',
    build(r) {
      const n = r.int(5, 6), A0 = r.int(30, 70);
      const diffs = Array.from({ length: n - 1 }, () => { let v = 0; while (!v) v = r.int(-5, 8); return v; });
      const sd = sum(diffs);
      if (sd <= 0 || sd % n) return null;
      const x = A0 - sd / n;
      if (x < 10) return null;
      const k = r.chance(0.5) ? 0 : r.int(1, n - 1);
      const want = x + (k ? diffs[k - 1] : 0);
      const day = `${DAYN[k]} 날`;
      const sgn = (v) => (v > 0 ? `${v}개 더 많이` : `${-v}개 더 적게`);
      return {
        text: `빵집에서 ${n}일 동안 판 빵의 수를 첫째 날과 비교하여 나타낸 표예요. ${n}일 동안 하루에 판 빵의 수의 평균이 ${A0}개라면 ${day}에 판 빵은 몇 개인가요?`,
        figure: { type: 'table', title: '첫째 날과 비교한 빵 판매량', head: ['날', '첫째 날과 비교'], rows: diffs.map((v, i) => [`${DAYN[i + 1]} 날`, sgn(v)]) },
        answer: NA(want, '개'),
        patterns: pats(want, [
          { value: A0 - sd + (k ? diffs[k - 1] : 0), cause: 'concept', msg: `더 판 개수의 합 ${sd}개는 ${n}일에 나누어 생각해야 해요.` },
          { value: A0 + sd / n + (k ? diffs[k - 1] : 0), cause: 'calc', msg: '다른 날이 첫째 날보다 많이 팔았으니 첫째 날은 평균보다 적어요.' },
          { value: A0, cause: 'condition', msg: `평균이 아니라 ${day}에 판 빵의 수를 구해요.` },
          ...(k ? [{ value: x, cause: 'condition', msg: `첫째 날을 구했어요. ${day}까지 가야 해요.` }] : []),
        ]),
        hints: ['첫째 날 판 빵의 수를 □라 하면, 다른 날은 □보다 몇 개 많거나 적은지 알 수 있어요.', `${n}일 동안 판 빵: □ × ${n} + (${diffs.join(') + (')}) = □ × ${n} + ${sd} = ${A0} × ${n} = ${A0 * n}`, `□ = (${A0 * n} - ${sd}) ÷ ${n} = ${x}${k ? ` → ${day} = ${x} ${diffs[k - 1] > 0 ? '+' : '-'} ${Math.abs(diffs[k - 1])} = ${want}` : ''}`],
        solution: [
          `${n}일 동안 판 빵 = ${A0} × ${n} = ${A0 * n}(개)`,
          `첫째 날보다 더 판 개수의 합 = ${sd}(개)`,
          `첫째 날 = (${A0 * n} - ${sd}) ÷ ${n} = ${x}(개)`,
          ...(k ? [`${day} = ${x} ${diffs[k - 1] > 0 ? '+' : '-'} ${Math.abs(diffs[k - 1])} = ${want}(개)`] : []),
        ],
        key: `u6s1-base|${A0}|${diffs.join(',')}|${k}`,
        data: { diffs, A: A0, k },
      };
    },
    verify(p) {
      const { diffs, A, k } = p.data, v = Number(p.answer.value);
      const x = v - (k ? diffs[k - 1] : 0);
      const list = [x, ...diffs.map((d) => x + d)];
      return list.every((t) => t > 0) && close(sum(list) / list.length, A);
    },
  });

  // ======================================================================
  // u6s2 평균 이용하기
  // ======================================================================
  // 응용: 학생 수가 다른 두 반 — 더 많으려면 한 명당 적어도 몇 개
  const CLS = [
    { what: '책', verb: '읽었', u: '권', lo: 3, hi: 9 },
    { what: '빈 병', verb: '모았', u: '개', lo: 4, hi: 12 },
    { what: '칭찬 붙임딱지', verb: '받았', u: '장', lo: 3, hi: 10 },
  ];
  const s2class = A({
    id: 'u6s2-class', sub: 'u6s2', tiers: [2], styleName: '두 반 비교하기',
    build(r) {
      const c = r.pick(CLS);
      const n1 = r.int(20, 28), n2 = r.int(15, 26), a1 = r.int(c.lo, c.hi);
      if (n1 === n2) return null;
      const tot = n1 * a1, ans = Math.floor(tot / n2) + 1;
      return {
        text: `1반 학생 ${n1}명은 한 명당 평균 ${U(a1, c.u)}의 ${j(c.what, '을/를')} ${c.verb}어요. 2반 학생 ${n2}명은 모두 같은 수만큼 ${j(c.what, '을/를')} ${c.verb}는데, 2반 전체가 1반 전체보다 많이 ${c.verb}어요. 2반 학생은 한 명당 적어도 몇 ${c.u}을 ${c.verb}나요?`.replace(`${c.u}을`, j(c.u, '을/를')),
        answer: NA(ans, c.u),
        patterns: pats(ans, [
          { value: a1, cause: 'concept', msg: '두 반의 학생 수가 달라요. 1반 전체의 수를 먼저 구해요.' },
          { value: ans - 1, cause: tot % n2 === 0 ? 'condition' : 'calc', msg: tot % n2 === 0 ? `${ans - 1}${c.u}씩이면 1반과 똑같아요. 더 많아야 해요.` : `${ans - 1} × ${n2} = ${(ans - 1) * n2}로 1반의 ${tot}보다 적어요.` },
          { value: tot, cause: 'condition', msg: '1반 전체의 수예요. 2반 한 명당 수를 구해요.' },
        ]),
        hints: [`1반 전체: ${a1} × ${n1} = ${tot}(${c.u})`, `2반 ${n2}명이 똑같이 □${c.u}씩이면 2반 전체는 □ × ${n2}예요. 이것이 ${tot}보다 커야 해요.`, `${ans - 1} × ${n2} = ${(ans - 1) * n2}, ${ans} × ${n2} = ${ans * n2} → 적어도 ${ans}${c.u}`],
        solution: [`1반 전체 = ${a1} × ${n1} = ${tot}(${c.u})`, `${ans - 1} × ${n2} = ${(ans - 1) * n2} → ${tot}보다 크지 않아요.`, `${ans} × ${n2} = ${ans * n2} → 한 명당 적어도 ${ans}${c.u}`],
        key: `u6s2-class|${c.what}|${n1}|${n2}|${a1}`,
        data: { n1, n2, a1 },
      };
    },
    verify(p) { const { n1, n2, a1 } = p.data, x = Number(p.answer.value); return x * n2 > n1 * a1 && (x - 1) * n2 <= n1 * a1; },
  });

  // 심화: 막대 두 개가 지워진 그래프 + 두 값의 차
  const s2hide2 = A({
    id: 'u6s2-hide2', sub: 'u6s2', tiers: [3], styleName: '가려진 두 값 구하기',
    build(r) {
      const names = r.sample(W.names, 5);
      const hid = r.sample([0, 1, 2, 3, 4], 2).sort((a, b) => a - b);
      const known = Array.from({ length: 3 }, () => r.int(5, 17) * 2);
      const A0 = r.int(16, 28), H = 5 * A0 - sum(known);
      const d = r.int(2, 9);
      if ((H - d) % 2) return null;
      const X = (H - d) / 2, Y = X + d;
      if (X < 6 || Y > 38) return null;
      const [ia, ib] = r.chance(0.5) ? hid : [hid[1], hid[0]];
      const pa = names[ia], pb = names[ib];
      const vals = [];
      let q = 0;
      for (let i = 0; i < 5; i++) vals.push(hid.includes(i) ? null : known[q++]);
      const askY = r.chance(0.6);
      const ans = askY ? Y : X;
      return {
        text: `다섯 명이 모은 칭찬 붙임딱지 수를 막대그래프로 나타냈는데, ${j(pa, '와/과')} ${pb}의 막대가 지워졌어요. 다섯 명이 모은 붙임딱지 수의 평균은 ${A0}장이고, ${j(pb, '은/는')} ${pa}보다 ${d}장 더 많이 모았어요. ${j(askY ? pb : pa, '이/가')} 모은 붙임딱지는 몇 장인가요?`,
        figure: { type: 'bars', title: '모은 칭찬 붙임딱지 수', unit: '장', labels: names, values: vals, step: 2, max: 40, labelEvery: 5 },
        answer: NA(ans, '장'),
        patterns: pats(ans, [
          { value: askY ? X : Y, cause: 'condition', msg: `${j(askY ? pa : pb, '이/가')} 모은 수를 구했어요.` },
          { value: H, cause: 'condition', msg: '지워진 두 명의 합이에요. 한 명의 수를 구해요.' },
          { value: H / 2, cause: 'concept', msg: `두 사람이 똑같이 모은 게 아니라 ${d}장 차이가 나요.` },
          { value: A0 + (askY ? d : -d), cause: 'concept', msg: '평균과 비교하는 게 아니라 지워진 두 명의 합에서 나누어 구해요.' },
        ]),
        hints: [`다섯 명의 합: ${A0} × 5 = ${5 * A0}`, `보이는 세 명 ${known.join(', ')} → 지워진 두 명의 합: ${5 * A0} - ${sum(known)} = ${H}`, `합 ${H}, 차 ${d} → 적은 쪽 (${H} - ${d}) ÷ 2 = ${X}, 많은 쪽 ${X} + ${d} = ${Y}`],
        solution: [`다섯 명의 합 = ${A0} × 5 = ${5 * A0}(장)`, `지워진 두 명의 합 = ${5 * A0} - ${sum(known)} = ${H}(장)`, `${pa} = (${H} - ${d}) ÷ 2 = ${X}(장)`, `${pb} = ${X} + ${d} = ${Y}(장)`],
        key: `u6s2-hide2|${vals.join(',')}|${A0}|${d}|${askY}`,
        data: { known, A: A0, d, askY },
      };
    },
    verify(p) {
      const { known, A, d, askY } = p.data, v = Number(p.answer.value);
      const X = askY ? v - d : v, Y = X + d;
      return X > 0 && sum(known) + X + Y === 5 * A;
    },
  });

  // 심화: 두 자리 숫자를 바꾸어 잘못 본 기록
  const MIS = [{ what: '멀리던지기 기록', u: 'm', lo: 10, hi: 59 }, { what: '수학 점수', u: '점', lo: 10, hi: 99 }, { what: '몸무게', u: 'kg', lo: 20, hi: 69 }];
  const s2misread = A({
    id: 'u6s2-misread', sub: 'u6s2', tiers: [3], styleName: '잘못 본 기록 바로잡기',
    build(r) {
      const c = r.pick(MIS);
      const n = r.int(3, 9), a = r.int(1, 9), b = r.int(1, 9);
      if (a === b) return null;
      const real = 10 * a + b, seen = 10 * b + a, diff = seen - real;
      if (diff % n || Math.min(real, seen) < c.lo || Math.max(real, seen) > c.hi) return null;
      const Wv = r.int(25, 80), C = Wv - diff / n;
      if (C <= 0) return null;
      const V = (x) => U(x, c.u);
      return {
        text: `${n}명의 ${c.what}의 평균을 구했어요. 그런데 한 명의 ${c.what} ${j(V(real), '을/를')} 십의 자리 숫자와 일의 자리 숫자를 바꾸어 ${j(V(seen), '으로/로')} 잘못 보고 계산해서 평균이 ${j(V(Wv), '이/가')} 나왔어요. 바르게 계산한 평균은 몇 ${c.u}인가요?`,
        answer: NA(C, c.u),
        patterns: pats(C, [
          { value: Wv - diff, cause: 'concept', msg: `잘못 본 차이 ${Math.abs(diff)}는 합의 차이예요. 평균은 ${j(String(n), '으로/로')} 나눈 만큼만 달라져요.` },
          { value: Wv + diff / n, cause: 'calc', msg: `${seen > real ? '크게' : '작게'} 보았으니 평균이 ${seen > real ? '크게' : '작게'} 나왔어요. 반대로 고쳐요.` },
          { value: Math.abs(diff) / n, cause: 'condition', msg: '평균이 달라진 만큼만 구했어요. 처음 평균에서 고쳐야 해요.' },
        ]),
        hints: [`잘못 본 기록과 바른 기록의 차: ${Math.max(real, seen)} - ${Math.min(real, seen)} = ${Math.abs(diff)}`, `합이 ${Math.abs(diff)}만큼 ${seen > real ? '크게' : '작게'} 계산되었으니 평균은 ${Math.abs(diff)} ÷ ${n} = ${Math.abs(diff) / n}만큼 ${seen > real ? '크게' : '작게'} 나왔어요.`, `${Wv} ${seen > real ? '-' : '+'} ${Math.abs(diff) / n} = ${C}`],
        solution: [`잘못 계산한 합 = ${Wv} × ${n} = ${Wv * n}`, `바른 합 = ${Wv * n} ${seen > real ? '-' : '+'} ${Math.abs(diff)} = ${Wv * n - diff}`, `바른 평균 = ${Wv * n - diff} ÷ ${n} = ${C}(${c.u})`],
        key: `u6s2-misread|${c.what}|${n}|${real}|${Wv}`,
        data: { n, real, seen, W: Wv },
      };
    },
    verify(p) {
      const { n, real, seen, W: Wv } = p.data;
      const swap = Number(String(real).split('').reverse().join(''));
      return swap === seen && close(Number(p.answer.value) * n, Wv * n - (seen - real));
    },
  });

  // 심화: 평균보다 높은 날이 마지막 날 하루뿐 → 마지막 날은 적어도
  const s2only = A({
    id: 'u6s2-only', sub: 'u6s2', tiers: [3], styleName: '평균보다 높은 날은 하루뿐',
    build(r) {
      const vals = Array.from({ length: 5 }, () => r.int(2, 8) * 5);
      const Mx = Math.max(...vals), sO = sum(vals);
      if (new Set(vals).size < 3) return null;
      const ans = 6 * Mx - sO;
      const nm = who(r);
      const lab = ['월', '화', '수', '목', '금', '토'];
      const avgO = Math.floor(sO / 5) + 1;
      return {
        text: `${nm}가 월요일부터 토요일까지 운동한 시간을 막대그래프로 나타냈는데, 토요일 막대가 지워졌어요. 6일 동안 운동한 시간의 평균보다 오래 운동한 날은 토요일 하루뿐이에요. 토요일에는 적어도 몇 분 운동했나요?`.replace(`${nm}가`, j(nm, '이/가')),
        figure: { type: 'bars', title: '요일별 운동한 시간', unit: '분', labels: lab, values: [...vals, null], step: 5, max: Math.ceil((Mx + 10) / 10) * 10, labelEvery: 2 },
        answer: NA(ans, '분'),
        patterns: pats(ans, [
          { value: ans + 1, cause: 'condition', msg: '평균과 똑같은 날은 평균보다 오래 운동한 날이 아니에요. 다른 날은 평균과 같아도 돼요.' },
          { value: avgO, cause: 'concept', msg: '토요일이 월~금의 평균보다 길기만 하면 안 돼요. 다른 날이 6일의 평균보다 길면 안 되니까 가장 긴 날을 봐요.' },
          { value: Mx + 1, cause: 'concept', msg: '토요일을 넣으면 평균도 바뀌어요. 가장 긴 날도 평균보다 길면 안 돼요.' },
        ]),
        hints: ['토요일만 평균보다 길어야 하니까, 다른 날은 모두 6일의 평균과 같거나 짧아야 해요.', `월~금 중 가장 긴 날은 ${Mx}분이에요. 이 날도 평균보다 길면 안 되니까 평균은 적어도 ${Mx}분이에요.`, `6일의 합은 적어도 ${Mx} × 6 = ${6 * Mx} → 토요일 = ${6 * Mx} - ${sO} = ${ans}`],
        solution: [`월~금 합 = ${vals.join(' + ')} = ${sO}(분)`, `6일의 평균은 적어도 = ${Mx}(분)`, `6일의 합은 적어도 = ${Mx} × 6 = ${6 * Mx}(분)`, `토요일은 적어도 = ${6 * Mx} - ${sO} = ${ans}(분)`],
        key: `u6s2-only|${vals.join(',')}`,
        data: { vals },
      };
    },
    verify(p) {
      const v = p.data.vals;
      for (let S = 1; S <= 400; S++) {
        const m = (sum(v) + S) / 6;
        if (S > m && v.every((x) => x <= m)) return Number(p.answer.value) === S;
      }
      return false;
    },
  });

  // 심화: 학년별 학생 수가 바뀌면 전체 평균은
  const s2weight = A({
    id: 'u6s2-weight', sub: 'u6s2', tiers: [3], styleName: '학생 수가 다른 평균',
    build(r) {
      const [x, y] = r.sample([10, 15, 20, 25, 30], 2);
      const a = r.int(60, 90), b = r.int(60, 90), N = x + y;
      if (a === b || (x * a + y * b) % N || (y * a + x * b) % N) return null;
      const now = (x * a + y * b) / N, sw = (y * a + x * b) / N;
      const f = r.int(0, 1);
      const ans = f === 0 ? sw : Math.abs(sw - now);
      return {
        text: `줄넘기 동아리의 학년별 학생 수와 줄넘기 기록의 평균이에요. 4학년과 5학년의 학생 수가 서로 바뀐다면 동아리 전체의 평균은 ${f === 0 ? '몇 번인가요?' : '지금보다 몇 번 달라지나요?'}`,
        figure: { type: 'table', title: '줄넘기 동아리', head: ['학년', '학생 수(명)', '평균(번)'], rows: [['4학년', String(x), String(a)], ['5학년', String(y), String(b)]] },
        answer: NA(ans, '번'),
        patterns: pats(ans, [
          { value: (a + b) / 2, cause: 'concept', msg: '학생 수가 달라서 두 평균을 더해 2로 나누면 안 돼요.' },
          ...(f === 0 ? [{ value: now, cause: 'condition', msg: '지금의 전체 평균이에요. 학생 수를 서로 바꾸어 다시 구해요.' }] : [{ value: Math.abs(a - b), cause: 'concept', msg: '두 학년의 평균의 차가 아니라 전체 평균이 얼마나 바뀌는지 구해요.' }, { value: sw, cause: 'condition', msg: '바뀐 뒤의 평균이에요. 지금과의 차를 구해요.' }]),
        ]),
        hints: ['전체 평균 = (4학년 합 + 5학년 합) ÷ (전체 학생 수)', `바뀐 뒤: 4학년 ${y}명 × ${a} = ${y * a}, 5학년 ${x}명 × ${b} = ${x * b}`, `(${y * a} + ${x * b}) ÷ ${N} = ${sw}${f === 1 ? `, 지금은 ${now} → 차 ${ans}` : ''}`],
        solution: [
          ...(f === 1 ? [`지금 평균 = (${x * a} + ${y * b}) ÷ ${N} = ${now}(번)`] : []),
          `바뀐 뒤 합 = ${y} × ${a} + ${x} × ${b} = ${y * a + x * b}(번)`,
          `바뀐 뒤 평균 = ${y * a + x * b} ÷ ${N} = ${sw}(번)`,
          ...(f === 1 ? [`달라지는 만큼 = ${Math.max(sw, now)} - ${Math.min(sw, now)} = ${ans}(번)`] : []),
        ],
        key: `u6s2-weight|${x}|${y}|${a}|${b}|${f}`,
        data: { x, y, a, b, f },
      };
    },
    verify(p) {
      const { x, y, a, b, f } = p.data, N = x + y, v = Number(p.answer.value);
      const sw = (y * a + x * b) / N, now = (x * a + y * b) / N;
      return close(v, f === 0 ? sw : Math.abs(sw - now)) && v > 0;
    },
  });

  // 심화: 반올림한 평균 → 나머지 한 명이 될 수 있는 값 모두
  function roundSet(S, cnt, R, lo = 100, hi = 200) {
    return range(lo, hi).filter((x) => Math.round(((S + x) / cnt) * 1000) / 1000 >= R - 0.5 && (S + x) / cnt < R + 0.5);
  }
  const s2round = A({
    id: 'u6s2-round', sub: 'u6s2', tiers: [3], styleName: '반올림한 평균의 범위',
    build(r) {
      const cnt = r.int(4, 5), R = r.int(138, 155);
      const known = Array.from({ length: cnt - 1 }, () => R + r.int(-4, 4));
      const S = sum(known);
      const xs = roundSet(S, cnt, R);
      if (!xs.length || xs[0] < 125) return null;
      const names = r.sample(W.names, cnt);
      const lo = (R - 0.5) * cnt, hi = (R + 0.5) * cnt;
      const exact = R * cnt - S;
      return {
        text: `${cnt}명의 키의 평균을 반올림하여 일의 자리까지 나타내면 ${R} cm예요. 그중 ${cnt - 1}명의 키가 다음과 같을 때, ${names[cnt - 1]}의 키가 될 수 있는 수를 모두 구하세요. (키는 cm 단위의 자연수예요.)`,
        figure: { type: 'table', title: '키', head: ['이름', '키(cm)'], rows: known.map((v, i) => [names[i], String(v)]) },
        answer: { type: 'nums', values: xs.map(String), unit: 'cm' },
        patterns: npats(xs, [
          { value: [exact], cause: 'concept', msg: `반올림하기 전 평균이 꼭 ${R}은 아니에요. ${R - 0.5} 이상 ${R + 0.5} 미만이면 모두 ${j(String(R), '이/가')} 돼요.` },
          { value: xs.slice(1), cause: 'condition', msg: `${R - 0.5}도 반올림하면 ${j(String(R), '이/가')} 돼요. '이상'이에요.` },
          { value: [...xs, xs[xs.length - 1] + 1], cause: 'condition', msg: `${R + 0.5}는 반올림하면 ${j(String(R + 1), '이/가')} 돼요. '미만'이에요.` },
        ]),
        hints: [`반올림해서 ${j(String(R), '이/가')} 되는 평균: ${R - 0.5} 이상 ${R + 0.5} 미만`, `${cnt}명의 합의 범위: ${lo} 이상 ${hi} 미만 → 자연수 합은 ${Math.ceil(lo)}부터 ${Math.ceil(hi) - 1}까지`, `알고 있는 ${cnt - 1}명의 합 ${S}을 빼면 → ${xs.join(', ')}`],
        solution: [`평균의 범위: ${R - 0.5} 이상 ${R + 0.5} 미만`, `합의 범위: ${lo} 이상 ${hi} 미만`, `알고 있는 ${cnt - 1}명의 합 = ${S}(cm)`, `나머지 한 명의 키: ${xs.join(', ')}`],
        key: `u6s2-round|${known.join(',')}|${R}`,
        data: { S, cnt, R },
      };
    },
    verify(p) {
      const { S, cnt, R } = p.data;
      const want = range(100, 200).filter((x) => Math.round(((S + x) / cnt)) === R && (S + x) / cnt < R + 0.5);
      return setKey(p.answer.values) === setKey(want);
    },
  });

  // 심화: 모두 다른 수, 평균 → 가장 많은 사람은 적어도
  function minMax(n, total, C) {
    for (let Kx = n - 1; Kx <= C; Kx++) {
      const mx = sum(range(Kx - n + 1, Kx)), mn = Kx + sum(range(0, n - 2));
      if (total >= mn && total <= mx) return Kx;
    }
    return null;
  }
  const s2distinct = A({
    id: 'u6s2-distinct', sub: 'u6s2', tiers: [3], styleName: '모두 다른 수의 평균',
    build(r) {
      const n = r.int(4, 6), C = r.pick([10, 12, 15]), m = r.int(3, C - 3);
      const total = n * m, Kx = minMax(n, total, C);
      if (Kx == null || Kx === m) return null;
      const seq = range(Kx - n + 1, Kx).reverse();
      return {
        text: `${n}명이 투호 놀이를 했어요. 한 사람이 화살을 ${C}개씩 던졌고, ${n}명이 넣은 화살 수의 평균은 ${m}개예요. ${n}명이 넣은 화살 수가 모두 다를 때, 가장 많이 넣은 사람은 적어도 몇 개를 넣었나요?`,
        answer: NA(Kx, '개'),
        patterns: pats(Kx, [
          { value: m, cause: 'concept', msg: '모두 다른 수이면 평균보다 많이 넣은 사람이 꼭 있어요.' },
          { value: Kx - 1, cause: 'calc', msg: `가장 많은 수가 ${Kx - 1}개이면 ${range(Kx - n, Kx - 1).reverse().join(' + ')} = ${sum(range(Kx - n, Kx - 1))}개까지밖에 못 넣어요.` },
          { value: total, cause: 'condition', msg: '넣은 화살의 합이에요. 가장 많이 넣은 사람의 수를 구해요.' },
        ]),
        hints: [`넣은 화살의 합: ${m} × ${n} = ${total}`, '가장 많이 넣은 수를 될 수 있는 대로 작게 하려면, 다른 사람들이 그보다 1개씩 적게 넣었다고 생각해요.', `${seq.join(' + ')} = ${sum(seq)} ≥ ${total} → 적어도 ${Kx}개`],
        solution: [`넣은 화살의 합 = ${m} × ${n} = ${total}(개)`, `가장 많은 수가 ${Kx - 1}개이면 가장 많이 넣어도 ${sum(range(Kx - n, Kx - 1))}개`, `가장 많은 수가 ${Kx}개이면 ${seq.join(' + ')} = ${sum(seq)} → 적어도 ${Kx}개`],
        key: `u6s2-distinct|${n}|${C}|${m}`,
        data: { n, C, m },
      };
    },
    verify(p) {
      const { n, C, m } = p.data, total = n * m;
      // 하나씩 넣어 보기: 0~C 중 서로 다른 n개, 합이 total, 가장 큰 수의 최솟값
      let best = Infinity;
      const go = (start, left, s, mx) => {
        if (!left) { if (s === total) best = Math.min(best, mx); return; }
        for (let v = start; v <= C; v++) { if (s + v > total) break; go(v + 1, left - 1, s + v, v); }
      };
      go(0, n, 0, -1);
      return Number(p.answer.value) === best;
    },
  });

  // ======================================================================
  // u6s3 일이 일어날 가능성을 수로
  // ======================================================================
  // 기본: 같은 수가 여러 번 적힌 정육면체
  const s3faces = A({
    id: 'u6s3-faces', sub: 'u6s3', tiers: [1], styleName: '정육면체 굴리기',
    build(r) {
      const faces = Array.from({ length: 6 }, () => r.int(1, 6)).sort((a, b) => a - b);
      if (new Set(faces).size < 3 || new Set(faces).size === 6) return null;
      const ev = r.pick([
        { d: '짝수', t: (x) => x % 2 === 0 },
        { d: '홀수', t: (x) => x % 2 === 1 },
        ...[2, 3, 4].map((k) => ({ d: `${k}보다 큰 수`, t: (x) => x > k })),
        ...[...new Set(faces)].map((k) => ({ d: `${k}`, t: (x) => x === k })),
      ]);
      const c = faces.filter(ev.t).length;
      if (c === 0 || c === 6) return null;
      const ans = F.make(c, 6);
      const uniq = [...new Set(faces)], cu = uniq.filter(ev.t).length;
      return {
        text: `정육면체 모양 주사위의 여섯 면에 ${j(faces.join(', '), '이/가')} 하나씩 적혀 있어요. 이 주사위를 한 번 굴릴 때 윗면에 ${j(ev.d, '이/가')} 나올 가능성을 분수로 나타내세요.`,
        answer: { type: 'frac', value: K(ans) },
        patterns: fpats(ans, [
          { value: F.make(cu, uniq.length), cause: 'concept', msg: '같은 수가 적힌 면도 따로따로 세요. 면은 모두 6개예요.' },
          { value: F.make(6 - c, 6), cause: 'condition', msg: `${j(ev.d, '이/가')} 나오지 않을 가능성을 구했어요.` },
        ]),
        hints: ['나올 수 있는 경우는 면의 수만큼, 모두 6가지예요.', `${ev.d}이 적힌 면: ${faces.filter(ev.t).join(', ')} → ${c}개`.replace(`${ev.d}이`, j(ev.d, '이/가')), `${c} ÷ 6 → ⟪${c}/6⟫ = ${M(ans)}`],
        solution: [`${j(ev.d, '이/가')} 적힌 면 = ${c}(개)`, `가능성 = ⟪${c}/6⟫ = ${M(ans)}`],
        key: `u6s3-faces|${faces.join(',')}|${ev.d}`,
        data: { faces, d: ev.d },
      };
    },
    verify(p) {
      const { faces, d } = p.data;
      const t = d === '짝수' ? (x) => x % 2 === 0 : d === '홀수' ? (x) => x % 2 === 1 : d.includes('보다') ? (x) => x > Number(d[0]) : (x) => x === Number(d);
      return F.eq(p.answer.value, F.make(faces.filter(t).length, 6));
    },
  });

  // 응용: 수 카드에서 약수가 나올 가능성
  const s3divcard = A({
    id: 'u6s3-divcard', sub: 'u6s3', tiers: [2], styleName: '약수·배수 카드',
    build(r) {
      const N = r.pick([8, 10, 12, 15, 16, 20]), k = r.int(10, 48);
      const divs = divisors(k), on = divs.filter((d) => d <= N), c = on.length;
      if (c === 0 || c === N) return null;
      const ans = F.make(c, N);
      return {
        text: `1부터 ${N}까지의 수가 하나씩 적힌 수 카드 ${N}장이 있어요. 이 중에서 한 장을 뽑을 때 ${k}의 약수가 나올 가능성을 분수로 나타내세요.`,
        answer: { type: 'frac', value: K(ans) },
        patterns: fpats(ans, [
          ...(divs.length > c && divs.length < N ? [{ value: F.make(divs.length, N), cause: 'condition', msg: `${N}보다 큰 약수는 카드에 없어요.` }] : []),
          { value: F.make(N - c, N), cause: 'condition', msg: '약수가 나오지 않을 가능성을 구했어요.' },
          { value: F.make(1, c), cause: 'concept', msg: '가능성 = (약수 카드 수) ÷ (전체 카드 수)예요.' },
        ]),
        hints: [`${k}의 약수: ${divs.join(', ')}`, `카드에 있는 것(${N} 이하): ${on.join(', ')} → ${c}장`, `⟪${c}/${N}⟫ = ${M(ans)}`],
        solution: [`${k}의 약수 중 ${N} 이하 = ${c}(장)`, `가능성 = ⟪${c}/${N}⟫ = ${M(ans)}`],
        key: `u6s3-divcard|${N}|${k}`,
        data: { N, k },
      };
    },
    verify(p) { const { N, k } = p.data; return F.eq(p.answer.value, F.make(divisors(k).filter((d) => d <= N).length, N)); },
  });

  // 응용: 가능성으로 구슬 수 거꾸로 구하기
  const s3back = A({
    id: 'u6s3-back', sub: 'u6s3', tiers: [2], styleName: '가능성으로 개수 구하기',
    build(r) {
      const [p, q] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 6], [5, 6]]);
      const g = r.int(2, 8), n = q * g, red = p * g;
      if (n > 48) return null;
      const f = r.int(0, 1);
      const pf = M(F.make(p, q));
      if (f === 0) {
        return {
          text: `주머니에 구슬이 ${n}개 들어 있어요. 구슬 하나를 꺼낼 때 빨간 구슬이 나올 가능성은 ${j(pf, '이에요/예요')}. 빨간 구슬은 몇 개인가요?`,
          answer: NA(red, '개'),
          patterns: pats(red, [{ value: n - red, cause: 'condition', msg: '빨간 구슬이 아닌 구슬의 수를 구했어요.' }, { value: p, cause: 'concept', msg: `분자 ${p}는 구슬 수가 아니에요. 전체 ${n}개를 ${q}묶음으로 나눈 것 중 ${p}묶음이에요.` }]),
          hints: [`${pf}는 전체를 ${q}묶음으로 나눈 것 중 ${p}묶음이라는 뜻이에요.`, `한 묶음: ${n} ÷ ${q} = ${g}(개)`, `빨간 구슬: ${g} × ${p} = ${red}(개)`],
          solution: [`한 묶음 = ${n} ÷ ${q} = ${g}(개)`, `빨간 구슬 = ${g} × ${p} = ${red}(개)`],
          key: `u6s3-back|0|${n}|${p}|${q}`,
          data: { f, n, red, p, q },
        };
      }
      return {
        text: `주머니에 빨간 구슬이 ${red}개 들어 있어요. 구슬 하나를 꺼낼 때 빨간 구슬이 나올 가능성이 ${j(pf, '이에요/예요')}. 주머니에 든 구슬은 모두 몇 개인가요?`,
        answer: NA(n, '개'),
        patterns: pats(n, [{ value: red + q, cause: 'concept', msg: `분모 ${q}는 구슬 수가 아니라 전체를 나눈 묶음 수예요.` }, { value: n - red, cause: 'condition', msg: '빨간 구슬이 아닌 구슬만 구했어요. 전체를 구해요.' }]),
        hints: [`${pf}는 전체를 ${q}묶음으로 나눈 것 중 빨간 구슬이 ${p}묶음이라는 뜻이에요.`, `한 묶음: ${red} ÷ ${p} = ${g}(개)`, `전체: ${g} × ${q} = ${n}(개)`],
        solution: [`한 묶음 = ${red} ÷ ${p} = ${g}(개)`, `전체 = ${g} × ${q} = ${n}(개)`],
        key: `u6s3-back|1|${red}|${p}|${q}`,
        data: { f, n, red, p, q },
      };
    },
    verify(p) {
      const d = p.data, v = Number(p.answer.value);
      return d.f === 0 ? F.eq(F.make(v, d.n), F.make(d.p, d.q)) : F.eq(F.make(d.red, v), F.make(d.p, d.q));
    },
  });

  // 심화: 1부터 □까지 카드에서 약수가 나올 가능성이 반반 → □ 모두
  const halfSols = (k, lo = 1, hi = 80) => range(lo, hi).filter((N) => 2 * divisors(k).filter((d) => d <= N).length === N);
  const s3half = A({
    id: 'u6s3-half', sub: 'u6s3', tiers: [3], styleName: '반반이 되는 카드 수',
    build(r) {
      const k = r.int(6, 60);
      const sols = halfSols(k);
      if (!sols.length || sols.length > 3 || sols[0] < 6) return null;
      const divs = divisors(k);
      return {
        text: `1부터 □까지의 수가 하나씩 적힌 수 카드 □장이 있어요. 이 중에서 한 장을 뽑을 때 ${k}의 약수가 나올 가능성이 '반반이다'예요. □ 안에 들어갈 수 있는 수를 모두 구하세요.`,
        answer: { type: 'nums', values: sols.map(String) },
        patterns: npats(sols, [
          ...(sols.length > 1 ? [{ value: [sols[0]], cause: 'condition', msg: '□가 더 커져도 반반이 되는 경우가 있는지 찾아봐요.' }, { value: [sols[sols.length - 1]], cause: 'condition', msg: '□가 더 작을 때도 반반이 되는 경우가 있는지 찾아봐요.' }] : []),
          { value: [divs.length * 2], cause: 'concept', msg: '□보다 큰 약수는 카드에 없어요. □가 바뀌면 약수 카드 수도 바뀌어요.' },
        ]),
        hints: [`${k}의 약수: ${divs.join(', ')}`, "반반이려면 (약수 카드 수) × 2 = (전체 카드 수)여야 해요. □를 바꿔 가며 약수 카드를 세어 봐요.", `${sols.map((N) => `□=${N}: 약수 카드 ${N / 2}장`).join(', ')} → □ = ${sols.join(', ')}`],
        solution: [`${k}의 약수: ${divs.join(', ')}`, ...sols.map((N) => `□=${N}일 때 약수 카드 ${divs.filter((d) => d <= N).join(', ')} → ${N / 2}장, 반반`), `□ = ${sols.join(', ')}`],
        key: `u6s3-half|${k}`,
        data: { k },
      };
    },
    verify(p) {
      const k = p.data.k;
      const want = [];
      for (let N = 1; N <= 80; N++) { let c = 0; for (let x = 1; x <= N; x++) if (k % x === 0) c++; if (c * 2 === N) want.push(N); }
      return setKey(p.answer.values) === setKey(want);
    },
  });

  // 심화: 세 가지 색 구슬 — 두 가지 가능성과 나머지 개수로 전체 구하기
  const lcm = (a, b) => { let x = a; while (x % b) x += a; return x; };
  const s3three = A({
    id: 'u6s3-three', sub: 'u6s3', tiers: [3], styleName: '세 가지 색의 가능성',
    build(r) {
      const fr = [[1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [2, 5], [1, 8], [3, 8], [1, 10], [3, 10], [2, 3], [1, 12]];
      const [a, b] = r.sample(fr, 2);
      const fa = F.make(a[0], a[1]), fb = F.make(b[0], b[1]);
      const fy = F.sub(F.sub(1, fa), fb);
      if (F.cmp(fy, 0) <= 0) return null;
      const L = lcm(a[1], b[1]);
      const cy = F.toNumber(fy) * L;
      if (!close(cy, Math.round(cy))) return null;
      const g = r.int(1, 4), total = L * g, y = Math.round(cy) * g;
      if (total > 60) return null;
      const f = r.int(0, 1);
      const red = (total * a[0]) / a[1];
      const ans = f === 0 ? total : red;
      return {
        text: `주머니에 빨간 구슬, 파란 구슬, 노란 구슬이 들어 있어요. 구슬 하나를 꺼낼 때 빨간 구슬이 나올 가능성은 ${M(fa)}, 파란 구슬이 나올 가능성은 ${j(M(fb), '이에요/예요')}. 노란 구슬이 ${y}개라면 ${f === 0 ? '주머니에 든 구슬은 모두 몇 개인가요?' : '빨간 구슬은 몇 개인가요?'}`,
        answer: NA(ans, '개'),
        patterns: pats(ans, [
          { value: f === 0 ? y * L : red * 2, cause: 'concept', msg: '노란 구슬이 전체의 얼마인지 먼저 구해요. 1에서 빨강과 파랑의 가능성을 빼요.' },
          { value: f === 0 ? total - y : total, cause: 'condition', msg: f === 0 ? '노란 구슬을 빼면 안 돼요. 전체를 구해요.' : '전체 구슬 수예요. 빨간 구슬 수를 구해요.' },
        ]),
        hints: ['노란 구슬이 나올 가능성 = 1 - (빨강의 가능성) - (파랑의 가능성)', `1 - ${M(fa)} - ${M(fb)} = ${M(fy)} → 전체를 ${L}묶음으로 보면 노랑은 ${Math.round(cy)}묶음`, `한 묶음 = ${y} ÷ ${Math.round(cy)} = ${g}개 → 전체 ${total}개${f === 1 ? `, 빨강 ${red}개` : ''}`],
        solution: [
          `노란 구슬이 나올 가능성 = 1 - ${M(fa)} - ${M(fb)} = ${M(fy)}`,
          `전체를 ${L}묶음으로 보면 노란 구슬은 ${Math.round(cy)}묶음`,
          `한 묶음 = ${y} ÷ ${Math.round(cy)} = ${g}(개)`,
          `전체 = ${g} × ${L} = ${total}(개)`,
          ...(f === 1 ? [`빨간 구슬 = ${total} × ${a[0]} ÷ ${a[1]} = ${red}(개)`] : []),
        ],
        key: `u6s3-three|${K(fa)}|${K(fb)}|${y}|${f}`,
        data: { fa: K(fa), fb: K(fb), y, f },
      };
    },
    verify(p) {
      const { fa, fb, y, f } = p.data, v = Number(p.answer.value);
      // 전체를 1개부터 하나씩 넣어 보기
      for (let t = 1; t <= 200; t++) {
        const rr = F.toNumber(fa) * t, bb = F.toNumber(fb) * t;
        if (close(rr, Math.round(rr)) && close(bb, Math.round(bb)) && close(t - rr - bb, y)) return close(v, f === 0 ? t : rr);
      }
      return false;
    },
  });

  // ======================================================================
  // u6s4 가능성 예상하고 판단하기
  // ======================================================================
  const WORDS = ['불가능하다', '~아닐 것 같다', '반반이다', '~일 것 같다', '확실하다'];
  const wordOf = (c, n) => (c === 0 ? 0 : c === n ? 4 : 2 * c === n ? 2 : 2 * c < n ? 1 : 3);
  const wordChoice = (wi, why) => ({ type: 'choice', options: WORDS.map((w, i) => (i === wi ? { text: w, correct: true } : { text: w, correct: false, pattern: { cause: 'concept', msg: why } })) });

  // 응용: 정육면체의 마주 보는 면
  const s4cube = A({
    id: 'u6s4-cube', sub: 'u6s4', tiers: [2], styleName: '마주 보는 면',
    build(r) {
      const nums = r.shuffle([1, 2, 3, 4, 5, 6]);
      const pairs = [[nums[0], nums[1]], [nums[2], nums[3]], [nums[4], nums[5]]].map((pr) => pr.sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]);
      const sums = pairs.map((pr) => pr[0] + pr[1]);
      const ev = r.pick([
        ...[...new Set(sums)].map((s) => ({ d: `윗면과 아랫면의 수의 합이 ${j(String(s), '이/가')} 될`, t: (x, y) => x + y === s })),
        { d: '윗면과 아랫면의 수의 합이 짝수일', t: (x, y) => (x + y) % 2 === 0 },
        { d: '윗면의 수가 아랫면의 수보다 클', t: (x, y) => x > y },
        { d: `윗면과 아랫면의 수의 합이 ${j(String(Math.min(...sums) - 1), '이/가')} 될`, t: (x, y) => x + y === Math.min(...sums) - 1 },
        { d: '윗면과 아랫면의 수의 합이 12보다 작을', t: (x, y) => x + y < 12 },
      ]);
      // 윗면 6가지마다 아랫면은 마주 보는 면
      const opp = (x) => { const pr = pairs.find((q) => q.includes(x)); return pr[0] === x ? pr[1] : pr[0]; };
      const c = [1, 2, 3, 4, 5, 6].filter((x) => ev.t(x, opp(x))).length;
      const wi = wordOf(c, 6);
      return {
        text: `정육면체 모양 주사위의 마주 보는 면에 적힌 수끼리 짝지으면 ${pairs.map((pr) => `(${pr[0]}, ${pr[1]})`).join(', ')}${j(String(pairs[2][1]), '이에요/예요').slice(String(pairs[2][1]).length)}. 이 주사위를 한 번 굴릴 때 ${ev.d} 가능성을 말로 나타내면 무엇인가요?`,
        answer: wordChoice(wi, `윗면이 1~6일 때 아랫면을 하나씩 짝지어 봐요. 6가지 중 ${c}가지라서 '${WORDS[wi]}'예요.`),
        keepOrder: true,
        hints: ['윗면에 나올 수 있는 수는 1부터 6까지 6가지이고, 아랫면은 윗면과 마주 보는 면이에요.', `윗면/아랫면: ${[1, 2, 3, 4, 5, 6].map((x) => `${x}/${opp(x)}`).join(', ')}`, `조건에 맞는 경우: ${c}가지 / 6가지 → ${WORDS[wi]}`],
        solution: [`윗면/아랫면: ${[1, 2, 3, 4, 5, 6].map((x) => `${x}/${opp(x)}`).join(', ')}`, `조건에 맞는 경우 = ${c}(가지)`, `6가지 중 ${c}가지 → ${WORDS[wi]}`],
        key: `u6s4-cube|${pairs.flat().join('')}|${ev.d}`,
        data: { pairs, d: ev.d, c },
      };
    },
    verify(p) {
      const { pairs, c } = p.data;
      const ok = pairs.flat().sort().join('') === '123456';
      return ok && p.answer.options[p.answer.value].text === WORDS[wordOf(c, 6)];
    },
  });

  // 응용: 실험 결과로 주머니 속 공 추측하기
  const s4guess = A({
    id: 'u6s4-guess', sub: 'u6s4', tiers: [2, 3], styleName: '실험으로 추측하기',
    build(r) {
      const n = r.int(4, 6), red = r.int(1, n - 1), Tn = r.pick([20, 30]);
      const base = (Tn * red) / n;
      const counts = [0, 1, 2].map(() => Math.max(1, Math.min(Tn - 1, Math.round(base) + r.int(-2, 2))));
      const ratio = sum(counts) / (3 * Tn);
      if (Math.abs(ratio * n - red) > 0.3) return null;
      const opts = range(1, n - 1).map((k) => ({ text: `빨간 공 ${k}개, 파란 공 ${n - k}개`, correct: k === red, ...(k === red ? {} : { pattern: { cause: 'concept', msg: `빨간 공은 ${3 * Tn}번 중 ${sum(counts)}번 나왔어요. 공 ${n}개 중 몇 개가 빨강일 때 이 비율과 가장 가까운지 생각해요.` } }) }));
      if (opts.length < 3) return null;
      return {
        text: `빨간 공과 파란 공이 모두 ${n}개 들어 있는 주머니가 있어요. 공 하나를 꺼내 색을 확인하고 다시 넣는 것을 ${Tn}번 하는 실험을 3번 했어요. 주머니 속 공은 어떻게 들어 있을 가능성이 가장 큰가요?`,
        figure: { type: 'table', title: '실험 결과', head: ['실험', '빨간 공(번)', '파란 공(번)'], rows: counts.map((c, i) => [`${i + 1}회`, String(c), String(Tn - c)]) },
        answer: { type: 'choice', options: opts },
        keepOrder: true,
        hints: ['꺼낸 결과가 많이 나온 색일수록 주머니에 많이 들어 있을 가능성이 커요.', `빨간 공은 모두 ${3 * Tn}번 중 ${sum(counts)}번 나왔어요.`, `한 번 실험(${Tn}번)에 평균 ${r2(sum(counts) / 3)}번 → 공 ${n}개 중 약 ${red}개가 빨강`],
        solution: [`빨간 공이 나온 횟수의 평균: ${sum(counts)} ÷ 3 = ${r2(sum(counts) / 3)}`, `${Tn}번 중 약 ${r2(sum(counts) / 3)}번 → ${n}개 중 빨간 공 ${red}개, 파란 공 ${n - red}개`],
        key: `u6s4-guess|${n}|${Tn}|${counts.join(',')}`,
        data: { n, Tn, counts },
      };
    },
    verify(p) {
      const { n, Tn, counts } = p.data;
      const ratio = sum(counts) / (3 * Tn);
      let best = 1;
      for (let k = 1; k < n; k++) if (Math.abs(k / n - ratio) < Math.abs(best / n - ratio)) best = k;
      return p.answer.options[p.answer.value].text.startsWith(`빨간 공 ${best}개`);
    },
  });

  // 응용: 세 상자의 당첨 가능성 순서
  const s4boxes = A({
    id: 'u6s4-boxes', sub: 'u6s4', tiers: [2], styleName: '세 상자 비교하기',
    build(r) {
      const bx = ['가', '나', '다'].map((nm) => { const t = r.int(3, 12); return { nm, t, w: r.int(1, t - 1) }; });
      const pr = bx.map((b) => b.w / b.t);
      if (new Set(pr.map((x) => x.toFixed(6))).size < 3) return null;
      const by = (f) => bx.slice().sort((a, b) => f(b) - f(a)).map((b) => b.nm).join(', ');
      const right = by((b) => b.w / b.t);
      const cnt = by((b) => b.w + b.t / 1000);
      const rev = right.split(', ').reverse().join(', ');
      if (cnt === right) return null;
      const others = ['가, 나, 다', '가, 다, 나', '나, 가, 다', '나, 다, 가', '다, 가, 나', '다, 나, 가'].filter((s) => ![right, cnt, rev].includes(s));
      const opts = [
        { text: right, correct: true },
        { text: cnt, correct: false, pattern: { cause: 'concept', msg: '당첨 제비의 수만 비교하면 안 돼요. 전체 제비 중 당첨 제비가 차지하는 부분(분수)을 비교해요.' } },
        { text: rev, correct: false, pattern: { cause: 'condition', msg: '가능성이 작은 것부터 썼어요. 큰 것부터 써요.' } },
        { text: r.pick(others), correct: false, pattern: { cause: 'calc', msg: '세 가능성을 분수로 나타내어 다시 비교해 봐요.' } },
      ];
      if (new Set(opts.map((o) => o.text)).size < 4) return null;
      return {
        text: '상자 세 개에 제비가 들어 있어요. 상자에서 제비를 하나 뽑을 때 당첨 제비를 뽑을 가능성이 큰 상자부터 차례대로 쓴 것을 고르세요.',
        figure: { type: 'table', title: '상자 속 제비', head: ['상자', '전체 제비(장)', '당첨 제비(장)'], rows: bx.map((b) => [b.nm, String(b.t), String(b.w)]) },
        answer: { type: 'choice', options: opts },
        hints: ['당첨 가능성 = (당첨 제비 수) ÷ (전체 제비 수)', bx.map((b) => `${b.nm}: ⟪${b.w}/${b.t}⟫`).join(', '), `크기를 비교하면 ${right}`],
        solution: [bx.map((b) => `${b.nm} ${M(F.make(b.w, b.t))}`).join(', '), `큰 것부터: ${right}`],
        key: `u6s4-boxes|${bx.map((b) => `${b.w}/${b.t}`).join(',')}`,
        data: { bx, right },
      };
    },
    verify(p) {
      const s = p.data.bx.slice().sort((a, b) => b.w / b.t - a.w / a.t).map((b) => b.nm).join(', ');
      return p.answer.options[p.answer.value].text === s;
    },
  });

  // 심화: 회전판을 '~일 것 같다'가 되게 칠하기
  const s4paint = A({
    id: 'u6s4-paint', sub: 'u6s4', tiers: [3], styleName: '말에 맞게 칠하기',
    build(r) {
      const n = r.int(5, 12), likely = r.chance(0.5), col = r.pick(['빨간색', '파란색', '노란색']);
      const ans = likely ? range(Math.floor(n / 2) + 1, n - 1) : range(1, Math.ceil(n / 2) - 1);
      if (!ans.length) return null;
      return {
        text: `${n}칸으로 똑같이 나누어진 회전판의 몇 칸을 ${col}으로 칠하려고 해요. 화살이 ${col}에 멈출 가능성이 '${likely ? '~일 것 같다' : '~아닐 것 같다'}'가 되게 하려면 몇 칸을 칠해야 하는지 될 수 있는 수를 모두 구하세요.`,
        figure: { type: 'spinner', sectors: Array(n).fill('white') },
        answer: { type: 'nums', values: ans.map(String), unit: '칸' },
        patterns: npats(ans, [
          ...(n % 2 === 0 ? [{ value: likely ? [n / 2, ...ans] : [...ans, n / 2], cause: 'concept', msg: `${n / 2}칸이면 반반이에요.` }] : []),
          ...(likely ? [{ value: [...ans, n], cause: 'concept', msg: `${n}칸을 모두 칠하면 '확실하다'예요.` }] : []),
        ]),
        hints: [`'${likely ? '~일 것 같다' : '~아닐 것 같다'}'는 '반반이다'보다 가능성이 ${likely ? '크고 확실하다보다 작아요' : '작고 불가능하다보다 커요'}.`, `반반은 ${n}칸의 절반(${n / 2}칸)이에요.`, `${likely ? `${n / 2}칸보다 많고 ${n}칸보다 적게` : `0칸보다 많고 ${n / 2}칸보다 적게`} → ${ans.join(', ')}`],
        solution: [`반반 = ${n} ÷ 2 = ${n / 2}(칸)`, `${likely ? `${n / 2}칸보다 많고 ${n}칸보다 적은` : `0칸보다 많고 ${n / 2}칸보다 적은`} 수: ${ans.join(', ')}`],
        key: `u6s4-paint|${n}|${likely}|${col}`,
        data: { n, likely },
      };
    },
    verify(p) {
      const { n, likely } = p.data;
      const want = range(0, n).filter((c) => wordOf(c, n) === (likely ? 3 : 1));
      return setKey(p.answer.values) === setKey(want);
    },
  });

  // 심화: 구슬을 더 넣어도 말이 바뀌지 않게
  const s4keep = A({
    id: 'u6s4-keep', sub: 'u6s4', tiers: [3], styleName: '가능성이 바뀌지 않게',
    build(r) {
      const f = r.int(0, 1);
      const big = r.int(5, 14), small = r.int(1, big - 2);
      const red = f === 0 ? big : small, blue = f === 0 ? small : big;
      const ans = big - small - 1;
      const addC = f === 0 ? '파란' : '빨간', w = f === 0 ? '~일 것 같다' : '~아닐 것 같다';
      return {
        text: `주머니에 빨간 구슬 ${red}개, 파란 구슬 ${blue}개가 들어 있어요. 지금 빨간 구슬이 나올 가능성은 '${w}'예요. ${addC} 구슬을 더 넣어도 빨간 구슬이 나올 가능성이 '${w}'가 되게 하려면 ${addC} 구슬을 최대 몇 개까지 더 넣을 수 있나요?`,
        figure: { type: 'bag', balls: [{ color: 'red', n: red }, { color: 'blue', n: blue }] },
        answer: NA(ans, '개'),
        patterns: pats(ans, [
          { value: big - small, cause: 'condition', msg: '두 색의 구슬 수가 같아지면 반반이에요.' },
          { value: big - small + 1, cause: 'condition', msg: `${addC} 구슬이 더 많아지면 가능성이 반대로 바뀌어요.` },
        ]),
        hints: [`'${w}'는 빨간 구슬이 파란 구슬보다 ${f === 0 ? '많을' : '적을'} 때예요. 같으면 반반이에요.`, `${addC} 구슬이 ${big}개가 되면 반반이 돼요.`, `${small}개에서 ${big - 1}개까지 → ${big - 1} - ${small} = ${ans}(개)`],
        solution: [`반반이 되는 ${addC} 구슬 수 = ${big}(개)`, `${addC} 구슬은 많아야 = ${big - 1}(개)`, `더 넣을 수 있는 구슬 = ${big - 1} - ${small} = ${ans}(개)`],
        key: `u6s4-keep|${f}|${red}|${blue}`,
        data: { f, red, blue },
      };
    },
    verify(p) {
      const { f, red, blue } = p.data, x = Number(p.answer.value);
      const want = f === 0 ? 3 : 1;
      const rr = (k) => (f === 0 ? wordOf(red, red + blue + k) : wordOf(red + k, red + blue + k));
      return rr(x) === want && rr(x + 1) !== want;
    },
  });

  // ======================================================================
  // 🧩 사고력
  // ======================================================================
  // u6s1 논리·추론: 한 명이 더 들어올 때 옳은 말 모두 고르기
  const t1join = B({
    id: 'u6s1-think-join', sub: 'u6s1', styleName: '논리·추론',
    build(r) {
      const n = r.int(4, 6), m = r.int(8, 15);
      const stmt = [
        { x: m, d: 0 }, { x: 0, d: 0 }, { x: m + n + 1, d: 1 }, { x: m + 1, d: 1 }, { x: m + n, d: 1 },
        { x: m - n - 1, d: -1 }, { x: m + 2 * (n + 1), d: 2 }, { x: m + 2 * n, d: 2 },
      ].filter((s) => s.x >= 0);
      const pick = r.sample(stmt, 4);
      const truth = pick.map((s) => close((n * m + s.x) / (n + 1) - m, s.d));
      if (!truth.some(Boolean) || truth.every(Boolean)) return null;
      const say = (s) => (s.d === 0 ? `새로 온 학생의 기록이 ${s.x}번이면 평균은 그대로예요.` : `새로 온 학생의 기록이 ${s.x}번이면 평균이 ${Math.abs(s.d)}번 ${s.d > 0 ? '늘어나요' : '줄어요'}.`);
      const L = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ'];
      return {
        text: `학생 ${n}명의 줄넘기 기록의 평균은 ${m}번이에요. 학생 한 명이 새로 와서 함께 기록을 재었어요. 옳은 것을 모두 고르세요.`,
        answer: { type: 'multi', options: pick.map((s, i) => ({ text: `${L[i]}. ${say(s)}`, key: L[i], correct: truth[i] })) },
        keepOrder: true,
        patterns: [],
        hints: [`처음 ${n}명의 합: ${m} × ${n} = ${n * m}`, `새 학생 기록이 □번이면 새 평균은 (${n * m} + □) ÷ ${n + 1}이에요.`, `평균이 1 늘어나려면 새 학생은 평균보다 ${n + 1}만큼 많아야 해요(${n + 1}명 모두에게 1씩 나눠 주니까). 그래서 ${m + n + 1}번이면 1 늘어요.`],
        solution: pick.map((s, i) => `${L[i]}: (${n * m} + ${s.x}) ÷ ${n + 1} = ${r2((n * m + s.x) / (n + 1))} → ${truth[i] ? '옳아요' : '옳지 않아요'}`),
        key: `u6s1-think-join|${n}|${m}|${pick.map((s) => s.x).join(',')}`,
        data: { n, m, pick },
      };
    },
    verify(p) {
      const { n, m, pick } = p.data;
      return pick.every((s, i) => p.answer.options[i].correct === close((n * m + s.x) / (n + 1) - m, s.d)) && p.answer.values.every((i) => p.answer.options[i].correct);
    },
  });

  // u6s2 거꾸로 생각하기: 가장 적게 주고받은 개수 → 넷째 사람의 수 모두
  const moved = (v) => { const m = sum(v) / v.length; return sum(v.filter((x) => x > m).map((x) => x - m)); };
  const t2share = B({
    id: 'u6s2-think-share', sub: 'u6s2', styleName: '거꾸로 생각하기',
    build(r) {
      const three = Array.from({ length: 3 }, () => r.int(4, 24));
      const Tm = r.int(3, 12);
      const sols = range(1, 60).filter((x) => (sum(three) + x) % 4 === 0 && moved([...three, x]) === Tm);
      if (!sols.length || sols.length > 2) return null;
      const nm = r.sample(W.names, 4);
      return {
        text: `${nm.join(', ')} 네 명이 색종이를 똑같이 나누어 가지려고 해요. ${nm[0]}, ${nm[1]}, ${j(nm[2], '은/는')} 각각 ${three.join('장, ')}장을 가지고 있어요. 네 명이 모두 같은 수를 갖도록 가장 적게 주고받았더니 주고받은 색종이가 모두 ${Tm}장이었어요. ${j(nm[3], '이/가')} 처음에 가진 색종이 수가 될 수 있는 수를 모두 구하세요.`,
        answer: { type: 'nums', values: sols.map(String), unit: '장' },
        patterns: npats(sols, sols.length > 1 ? [{ value: [sols[0]], cause: 'condition', msg: `${j(nm[3], '이/가')} 평균보다 많이 가졌을 때도 생각해 봐요.` }, { value: [sols[1]], cause: 'condition', msg: `${j(nm[3], '이/가')} 평균보다 적게 가졌을 때도 생각해 봐요.` }] : []),
        hints: ['가장 적게 주고받으려면 평균보다 많은 사람이 넘치는 만큼만 주면 돼요. 주고받은 수 = 평균보다 많은 만큼의 합', `${nm[3]}가 □장이면 평균은 (${sum(three)} + □) ÷ 4예요. □를 바꿔 가며 주고받은 수를 세어 봐요.`, sols.map((x) => `□=${x}: 평균 ${(sum(three) + x) / 4}, 주고받은 수 ${Tm}`).join(' / ')],
        solution: [...sols.map((x) => `${x}장일 때: 평균 ${(sum(three) + x) / 4}장, 평균보다 많은 만큼의 합 ${Tm}장`), `답: ${sols.join(', ')}`],
        key: `u6s2-think-share|${three.join(',')}|${Tm}`,
        data: { three, Tm },
      };
    },
    verify(p) {
      const { three, Tm } = p.data;
      const want = range(1, 200).filter((x) => Number.isInteger((sum(three) + x) / 4) && moved([...three, x]) === Tm);
      return setKey(p.answer.values) === setKey(want);
    },
  });

  // u6s2 조건 맞추기: 투호 — 가장 많이 넣은 사람이 정해졌을 때 둘째/가장 적게
  function arrowSets(n, total, C, top) {
    const out = [];
    const go = (start, left, s, acc) => {
      if (!left) { if (s === total - top) out.push(acc.slice()); return; }
      for (let v = start; v < top; v++) { if (s + v > total - top) break; acc.push(v); go(v + 1, left - 1, s + v, acc); acc.pop(); }
    };
    go(0, n - 1, 0, []);
    return out;
  }
  const t2arrow = B({
    id: 'u6s2-think-arrow', sub: 'u6s2', styleName: '조건 맞추기',
    build(r) {
      const n = r.int(4, 6), C = r.pick([10, 12]), m = r.int(4, 8), total = n * m;
      const sets = arrowSets(n, total, C, C);
      if (sets.length < 2) return null;
      const second = sets.map((s) => s[s.length - 1]), least = sets.map((s) => s[0]);
      const f = r.int(0, 1);
      const ans = f === 0 ? Math.min(...second) : Math.max(...least);
      if (ans <= 0) return null;
      const ex = f === 0 ? sets.find((s) => s[s.length - 1] === ans) : sets.find((s) => s[0] === ans);
      return {
        text: `${n}명이 투호 놀이를 했어요. 한 사람이 화살을 ${C}개씩 던졌고, ${n}명이 넣은 화살 수의 평균은 ${m}개이며, 넣은 화살 수는 모두 달라요. 가장 많이 넣은 사람이 ${C}개를 모두 넣었다면, ${f === 0 ? '두 번째로 많이 넣은 사람은 적어도 몇 개를 넣었나요?' : '가장 적게 넣은 사람은 많아야 몇 개를 넣었나요?'}`,
        answer: NA(ans, '개'),
        patterns: pats(ans, [
          { value: m, cause: 'concept', msg: '평균을 구했어요. 조건에 맞게 나머지 사람들의 수를 정해 봐요.' },
          { value: f === 0 ? ans - 1 : ans + 1, cause: 'calc', msg: f === 0 ? `두 번째가 ${ans - 1}개이면 나머지를 모두 더해도 합이 모자라요.` : `가장 적은 사람이 ${ans + 1}개이면 서로 다른 수로 합을 맞출 수 없어요.` },
          { value: C - 1, cause: 'condition', msg: '가장 큰 값이 아니라 조건에 맞는 가장 작은(큰) 경우를 찾아요.' },
        ]),
        hints: [`넣은 화살의 합: ${m} × ${n} = ${total}, 가장 많이 넣은 사람을 빼면 ${n - 1}명의 합은 ${total - C}`, `${n - 1}명은 모두 ${C}보다 적고 서로 달라요. ${f === 0 ? '두 번째를 작게 하려면 나머지가 두 번째와 가까운 수여야 해요.' : '가장 적은 수를 크게 하려면 나머지가 그와 가까운 수여야 해요.'}`, `예) ${C}, ${ex.slice().reverse().join(', ')} → ${f === 0 ? '두 번째' : '가장 적게'} ${ans}개`],
        solution: [`${n - 1}명의 합 = ${m} × ${n} - ${C} = ${total - C}(개)`, `가능한 경우 예: ${ex.slice().reverse().join(' + ')} = ${total - C}`, `${f === 0 ? '두 번째는 적어도' : '가장 적게 넣은 사람은 많아야'} ${ans}개`],
        key: `u6s2-think-arrow|${n}|${m}|${f}`,
        data: { n, m, C, f },
      };
    },
    verify(p) {
      const { n, m, C, f } = p.data, total = n * m;
      let best = f === 0 ? Infinity : -1;
      for (let mask = 0; mask < 1 << C; mask++) {
        const vs = range(0, C - 1).filter((v) => mask & (1 << v));
        if (vs.length !== n - 1 || sum(vs) !== total - C) continue;
        best = f === 0 ? Math.min(best, vs[vs.length - 1]) : Math.max(best, vs[0]);
      }
      return Number(p.answer.value) === best;
    },
  });

  // u6s3 조건 맞추기: 약수가 나올 가능성과 배수가 나올 가능성 비교
  const cmpDM = (N, x) => { const d = divisors(x).length, mlt = Math.floor(N / x); return d - mlt; };
  const t3divmul = B({
    id: 'u6s3-think-divmul', sub: 'u6s3', styleName: '조건 맞추기',
    build(r) {
      const N = r.int(8, 15), rel = r.pick(['>', '<']);
      const ans = range(1, N).filter((x) => (rel === '>' ? cmpDM(N, x) > 0 : cmpDM(N, x) < 0));
      if (!ans.length || ans.length === N || ans.length > 10) return null;
      const ex = ans[Math.floor(ans.length / 2)];
      const noPrime = ans.filter((x) => divisors(x).length !== 2);
      return {
        text: `1부터 ${N}까지의 수가 하나씩 적힌 수 카드 ${N}장 중에서 한 장을 뽑으려고 해요. 뽑은 수가 ○의 약수일 가능성이 ○의 배수일 가능성보다 ${rel === '>' ? '큰' : '작은'} ○를 1부터 ${N}까지의 수 중에서 모두 구하세요.`,
        answer: { type: 'nums', values: ans.map(String) },
        patterns: npats(ans, [
          ...(noPrime.length && noPrime.length < ans.length ? [{ value: noPrime, cause: 'calc', msg: '7처럼 약수가 2개뿐인 수도 배수 카드와 비교해 봐요.' }] : []),
          { value: range(1, N).filter((x) => (rel === '>' ? cmpDM(N, x) >= 0 : cmpDM(N, x) <= 0)), cause: 'condition', msg: '두 가능성이 같은 수는 빼요.' },
        ]),
        hints: ['전체 카드 수가 같으니까 약수 카드 수와 배수 카드 수만 비교하면 돼요.', `예) ○=${ex}: 약수 ${divisors(ex).join(', ')} → ${divisors(ex).length}장, 배수 ${range(1, Math.floor(N / ex)).map((k) => k * ex).join(', ')} → ${Math.floor(N / ex)}장`, `1부터 ${N}까지 하나씩 세어 보면 → ${ans.join(', ')}`],
        solution: [...range(1, N).map((x) => `○=${x}: 약수 ${divisors(x).length}장, 배수 ${Math.floor(N / x)}장`), `답: ${ans.join(', ')}`],
        key: `u6s3-think-divmul|${N}|${rel}`,
        data: { N, rel },
      };
    },
    verify(p) {
      const { N, rel } = p.data;
      const want = [];
      for (let x = 1; x <= N; x++) {
        let d = 0, mm = 0;
        for (let c = 1; c <= N; c++) { if (x % c === 0) d++; if (c % x === 0) mm++; }
        if (rel === '>' ? d > mm : d < mm) want.push(x);
      }
      return setKey(p.answer.values) === setKey(want);
    },
  });

  // u6s4 논리·추론: 공평한 회전판 고르기
  const t4fair = B({
    id: 'u6s4-think-fair', sub: 'u6s4', styleName: '논리·추론',
    build(r) {
      const n = r.pick([6, 8]);
      const make = (red, blue) => r.shuffle([...Array(red).fill('red'), ...Array(blue).fill('blue'), ...Array(n - red - blue).fill('yellow')]);
      const fair = r.int(1, Math.floor((n - 1) / 2));
      const used = new Set([`${fair},${fair}`]);
      const opts = [{ figure: { type: 'spinner', sectors: make(fair, fair) }, key: 'fair', correct: true }];
      while (opts.length < 4) {
        const red = r.int(1, n - 1), blue = r.int(1, n - red);
        if (red === blue || used.has(`${red},${blue}`)) continue;
        used.add(`${red},${blue}`);
        opts.push({ figure: { type: 'spinner', sectors: make(red, blue) }, key: `${red},${blue}`, correct: false, pattern: { cause: 'concept', msg: `빨강 ${red}칸, 파랑 ${blue}칸이라 ${red > blue ? '빨강' : '파랑'}에 멈출 가능성이 더 커요. 노랑 칸 수는 상관없어요.` } });
      }
      return {
        text: '화살이 빨강에 멈추면 지우가, 파랑에 멈추면 하준이가 이기고, 노랑에 멈추면 다시 돌리는 놀이를 해요. 두 사람이 이길 가능성이 같은 공평한 회전판을 고르세요.',
        answer: { type: 'choice', options: opts },
        hints: ['노랑에 멈추면 다시 돌리니까 노랑 칸은 누가 이길지에 상관없어요.', '빨강 칸 수와 파랑 칸 수를 세어 비교해요.', `빨강과 파랑이 ${fair}칸씩 같은 회전판이 공평해요.`],
        solution: [`빨강 칸 수와 파랑 칸 수가 같은 회전판: 빨강 ${fair}칸, 파랑 ${fair}칸`],
        key: `u6s4-think-fair|${n}|${[...used].join('/')}`,
        data: {},
      };
    },
    verify(p) {
      const s = p.answer.options[p.answer.value].figure.sectors;
      return s.filter((c) => c === 'red').length === s.filter((c) => c === 'blue').length;
    },
  });

  // ======================================================================
  // 🏔️ 최상위 (대표 문제 → 변형 3문제)
  // ======================================================================
  // u6s1 날마다 똑같이 늘어나는 수
  const top1 = TOP({
    id: 'u6s1-top-seq', sub: 'u6s1', styleName: '최상위: 날마다 똑같이 늘어나면',
    build(r, lv, v) {
      const f = form(r, v, 3);
      const nm = who(r);
      if (f === 0 || f === 1) {
        const n = f === 0 ? r.pick([7, 9, 11, 13]) : r.pick([6, 8, 10, 12]);
        const d = f === 0 ? r.int(2, 6) : r.pick([2, 4, 6]);
        const A0 = r.int(30, 80), first = A0 - (d * (n - 1)) / 2, last = A0 + (d * (n - 1)) / 2;
        if (first < 3) return null;
        const ans = f === 0 ? last : first;
        const sol = f === 0
          ? [`전체 쪽수 = ${A0} × ${n} = ${A0 * n}(쪽)`, `가운데 날(${(n + 1) / 2}번째 날) = ${A0}(쪽)`, `마지막 날 = ${A0} + ${d} × ${(n - 1) / 2} = ${last}(쪽)`]
          : [`전체 쪽수 = ${A0} × ${n} = ${A0 * n}(쪽)`, `첫째 날과 마지막 날의 합 = ${A0} × 2 = ${A0 * 2}(쪽)`, `첫째 날과 마지막 날의 차 = ${d} × ${n - 1} = ${d * (n - 1)}(쪽)`, `첫째 날 = (${A0 * 2} - ${d * (n - 1)}) ÷ 2 = ${first}(쪽)`];
        return {
          text: `${j(nm, '은/는')} ${n}일 동안 책을 읽었는데, 둘째 날부터는 전날보다 ${d}쪽씩 더 많이 읽었어요. 하루에 읽은 쪽수의 평균이 ${A0}쪽일 때, ${f === 0 ? '마지막 날' : '첫째 날'}에는 몇 쪽을 읽었나요?`,
          answer: NA(ans, '쪽'),
          patterns: pats(ans, [
            { value: f === 0 ? A0 + d * (n - 1) : A0 - d * (n - 1), cause: 'concept', msg: '평균은 첫째 날이 아니라 가운데의 수와 같아요.' },
            { value: f === 0 ? A0 + d : A0 - d, cause: 'calc', msg: '평균에서 하루만 차이 나는 게 아니에요.' },
            { value: f === 0 ? first : last, cause: 'condition', msg: `${f === 0 ? '첫째' : '마지막'} 날을 구했어요.` },
          ]),
          hints: ['날마다 똑같이 늘어나는 수들은 평균이 가운데 날(또는 가운데 두 날의 평균)과 같아요. 첫째 날과 마지막 날의 평균도 같아요.', f === 0 ? `${n}일의 가운데 날은 ${(n + 1) / 2}번째 날로 ${A0}쪽이에요.` : `첫째 날 + 마지막 날 = ${A0 * 2}, 마지막 날 - 첫째 날 = ${d * (n - 1)}`, f === 0 ? `${A0} + ${d} × ${(n - 1) / 2} = ${last}` : `(${A0 * 2} - ${d * (n - 1)}) ÷ 2 = ${first}`],
          solution: sol,
          key: `u6s1-top-seq|${f}|${n}|${d}|${A0}`,
          data: { f, n, d, A: A0 },
        };
      }
      const a = r.int(5, 30), d = r.int(2, 6), n = r.int(5, 14);
      const A0 = a + (d * (n - 1)) / 2;
      if (!Number.isInteger(A0)) return null;
      return {
        text: `${j(nm, '은/는')} 첫째 날 줄넘기를 ${a}번 하고, 둘째 날부터는 전날보다 ${d}번씩 더 많이 했어요. 줄넘기를 한 날 동안 하루 평균 ${A0}번을 했다면 줄넘기를 며칠 동안 했나요?`,
        answer: NA(n, '일'),
        patterns: pats(n, [
          { value: (A0 - a) / d + 1, cause: 'concept', msg: '평균은 가운데 날의 수예요. 평균인 날이 마지막 날이 아니에요.' },
          { value: (2 * (A0 - a)) / d, cause: 'calc', msg: '첫째 날도 세어야 해요. 하루를 더해요.' },
        ]),
        hints: ['평균 = 첫째 날과 마지막 날의 평균이에요.', `마지막 날 = ${A0} × 2 - ${a} = ${2 * A0 - a}(번)`, `${a}에서 ${2 * A0 - a}까지 ${d}씩 늘면 (${2 * A0 - a} - ${a}) ÷ ${d} + 1 = ${n}(일)`],
        solution: [`첫째 날과 마지막 날의 합 = ${A0} × 2 = ${2 * A0}(번)`, `마지막 날 = ${2 * A0} - ${a} = ${2 * A0 - a}(번)`, `늘어난 횟수 = (${2 * A0 - a} - ${a}) ÷ ${d} = ${n - 1}(번)`, `며칠 = ${n - 1} + 1 = ${n}(일)`],
        key: `u6s1-top-seq|2|${a}|${d}|${n}`,
        data: { f, a, d, A: A0 },
      };
    },
    verify(p) {
      const d = p.data, x = Number(p.answer.value);
      if (d.f === 2) { const list = range(0, x - 1).map((i) => d.a + d.d * i); return close(sum(list) / x, d.A); }
      const first = d.f === 0 ? x - d.d * (d.n - 1) : x;
      const list = range(0, d.n - 1).map((i) => first + d.d * i);
      return first > 0 && close(sum(list) / d.n, d.A);
    },
  });

  // u6s1 두 동아리 비교 (학년별 학생 수가 다른 평균)
  const top2 = TOP({
    id: 'u6s1-top-club', sub: 'u6s1', styleName: '최상위: 두 동아리 비교하기',
    build(r, lv, v) {
      const f = form(r, v, 3);
      const x1 = r.pick([10, 20, 30]), y1 = r.pick([10, 20]), x2 = r.pick([10, 20]), y2 = r.pick([10, 20, 30]);
      const a1 = r.int(60, 75), b1 = r.int(78, 92), a2 = r.int(60, 75), b2 = r.int(78, 92);
      const N1 = x1 + y1, N2 = x2 + y2, S1 = x1 * a1 + y1 * b1, S2 = x2 * a2 + y2 * b2;
      if (S1 % N1 || S2 % N2) return null;
      const m1 = S1 / N1, m2 = S2 / N2;
      if (m1 === m2) return null;
      const fig = { type: 'table', title: '줄넘기 동아리', head: ['동아리', '4학년(명)', '4학년 평균(번)', '5학년(명)', '5학년 평균(번)'], rows: [['가', String(x1), String(a1), String(y1), String(b1)], ['나', String(x2), String(a2), String(y2), String(b2)]] };
      if (f === 0) {
        const ans = Math.abs(m1 - m2);
        return {
          text: '두 줄넘기 동아리의 학년별 학생 수와 기록의 평균이에요. 두 동아리 전체의 평균은 몇 번 차이가 나나요?',
          figure: fig,
          answer: NA(ans, '번'),
          patterns: pats(ans, [{ value: Math.abs((a1 + b1) / 2 - (a2 + b2) / 2), cause: 'concept', msg: '학년마다 학생 수가 달라서 두 평균을 더해 2로 나누면 안 돼요.' }, { value: Math.max(m1, m2), cause: 'condition', msg: '평균이 높은 동아리의 평균이에요. 두 평균의 차를 구해요.' }]),
          hints: ['동아리 전체 평균 = (4학년 합 + 5학년 합) ÷ (전체 학생 수)', `가: (${x1 * a1} + ${y1 * b1}) ÷ ${N1} = ${m1}`, `나: (${x2 * a2} + ${y2 * b2}) ÷ ${N2} = ${m2} → 차 ${ans}`],
          solution: [`가 동아리 합 = ${x1} × ${a1} + ${y1} × ${b1} = ${S1}(번)`, `가 동아리 평균 = ${S1} ÷ ${N1} = ${m1}(번)`, `나 동아리 합 = ${x2} × ${a2} + ${y2} × ${b2} = ${S2}(번)`, `나 동아리 평균 = ${S2} ÷ ${N2} = ${m2}(번)`, `차 = ${Math.max(m1, m2)} - ${Math.min(m1, m2)} = ${ans}(번)`],
          key: `u6s1-top-club|0|${fig.rows.flat().join(',')}`,
          data: { f, x1, y1, a1, b1, x2, y2, a2, b2 },
        };
      }
      if (f === 1) {
        if ((y2 * a2 + x2 * b2) % N2 || x2 === y2) return null;
        const ans = (y2 * a2 + x2 * b2) / N2;
        return {
          text: '두 줄넘기 동아리의 학년별 학생 수와 기록의 평균이에요. 나 동아리의 4학년과 5학년 학생 수가 서로 바뀐다면 나 동아리 전체의 평균은 몇 번인가요?',
          figure: fig,
          answer: NA(ans, '번'),
          patterns: pats(ans, [{ value: m2, cause: 'condition', msg: '지금의 평균이에요. 학생 수를 바꾸어 다시 구해요.' }, { value: (a2 + b2) / 2, cause: 'concept', msg: '학생 수가 달라서 두 평균을 더해 2로 나누면 안 돼요.' }]),
          hints: [`바뀌면 4학년이 ${y2}명, 5학년이 ${x2}명이에요.`, `합: ${y2} × ${a2} + ${x2} × ${b2} = ${y2 * a2 + x2 * b2}`, `${y2 * a2 + x2 * b2} ÷ ${N2} = ${ans}`],
          solution: [`4학년 합 = ${y2} × ${a2} = ${y2 * a2}(번)`, `5학년 합 = ${x2} × ${b2} = ${x2 * b2}(번)`, `평균 = ${y2 * a2 + x2 * b2} ÷ ${N2} = ${ans}(번)`],
          key: `u6s1-top-club|1|${fig.rows.flat().join(',')}`,
          data: { f, x1, y1, a1, b1, x2, y2, a2, b2 },
        };
      }
      // 낮은 동아리에 5학년(그 동아리 5학년 평균과 같은 기록)이 몇 명 더 와야 높은 동아리 평균과 같아지나
      const low = m1 < m2 ? 1 : 2;
      const [S, N, b, tg] = low === 1 ? [S1, N1, b1, m2] : [S2, N2, b2, m1];
      if (b <= tg || (tg * N - S) % (b - tg)) return null;
      const ans = (tg * N - S) / (b - tg);
      const nmL = low === 1 ? '가' : '나', nmH = low === 1 ? '나' : '가';
      return {
        text: `두 줄넘기 동아리의 학년별 학생 수와 기록의 평균이에요. ${nmL} 동아리에 기록이 ${b}번인 5학년 학생이 몇 명 더 들어오면 ${nmL} 동아리 전체의 평균이 ${nmH} 동아리 전체의 평균과 같아지나요?`,
        figure: fig,
        answer: NA(ans, '명'),
        patterns: pats(ans, [{ value: tg - S / N, cause: 'concept', msg: '평균의 차가 학생 수는 아니에요. 들어온 학생이 평균보다 많은 만큼으로 모자라는 만큼을 채워요.' }]),
        hints: [`먼저 두 동아리의 평균을 구해요: 가 ${m1}번, 나 ${m2}번`, `${nmL} 동아리는 목표 ${tg}번보다 모두 합해 ${tg} × ${N} - ${S} = ${tg * N - S}번 모자라요.`, `새 학생 한 명은 ${b} - ${tg} = ${b - tg}번씩 채워 줘요 → ${tg * N - S} ÷ ${b - tg} = ${ans}(명)`],
        solution: [`${nmL} 동아리 평균 = ${S} ÷ ${N} = ${S / N}(번)`, `${nmH} 동아리 평균 = ${tg}(번)`, `모자라는 만큼 = ${tg} × ${N} - ${S} = ${tg * N - S}(번)`, `한 명이 채우는 만큼 = ${b} - ${tg} = ${b - tg}(번)`, `더 들어올 학생 = ${tg * N - S} ÷ ${b - tg} = ${ans}(명)`],
        key: `u6s1-top-club|2|${fig.rows.flat().join(',')}`,
        data: { f, x1, y1, a1, b1, x2, y2, a2, b2 },
      };
    },
    verify(p) {
      const d = p.data, x = Number(p.answer.value);
      const m1 = (d.x1 * d.a1 + d.y1 * d.b1) / (d.x1 + d.y1), m2 = (d.x2 * d.a2 + d.y2 * d.b2) / (d.x2 + d.y2);
      if (d.f === 0) return close(x, Math.abs(m1 - m2));
      if (d.f === 1) return close(x, (d.y2 * d.a2 + d.x2 * d.b2) / (d.x2 + d.y2));
      if (m1 < m2) return close((d.x1 * d.a1 + (d.y1 + x) * d.b1) / (d.x1 + d.y1 + x), m2);
      return close((d.x2 * d.a2 + (d.y2 + x) * d.b2) / (d.x2 + d.y2 + x), m1);
    },
  });

  // u6s2 들어오고 나가면
  const top3 = TOP({
    id: 'u6s2-top-inout', sub: 'u6s2', styleName: '최상위: 들어오고 나가면',
    build(r, lv, v) {
      const f = form(r, v, 3);
      const n = r.int(4, 8), A0 = r.int(40, 70);
      if (f === 0 || f === 1) {
        const B0 = A0 + r.int(1, 3), C0 = B0 + r.int(-2, 2);
        const joiner = (n + 1) * B0 - n * A0, leaver = (n + 1) * B0 - n * C0;
        if (joiner > 99 || leaver < 25 || leaver > 99 || C0 === B0) return null;
        const story = `탁구부 학생 ${n}명의 점수의 평균은 ${A0}점이에요. 새로운 학생 한 명이 들어와 ${n + 1}명의 평균이 ${B0}점이 되었고, 그 뒤 처음 ${n}명 중 한 명이 나가서 남은 ${n}명의 평균이 ${C0}점이 되었어요.`;
        if (f === 0) {
          return {
            text: `${story} 나간 학생의 점수는 몇 점인가요?`,
            answer: NA(leaver, '점'),
            patterns: pats(leaver, [{ value: joiner, cause: 'condition', msg: '새로 들어온 학생의 점수예요. 나간 학생의 점수를 구해요.' }, { value: Math.abs(B0 - C0) * n, cause: 'concept', msg: '평균의 차가 아니라 합의 차를 구해요.' }]),
            hints: ['(합) = (평균) × (사람 수)로 합을 차례대로 구해요.', `${n + 1}명의 합: ${B0} × ${n + 1} = ${(n + 1) * B0}, 나간 뒤 ${n}명의 합: ${C0} × ${n} = ${n * C0}`, `나간 학생 = ${(n + 1) * B0} - ${n * C0} = ${leaver}`],
            solution: [`처음 ${n}명의 합 = ${A0} × ${n} = ${n * A0}(점)`, `${n + 1}명의 합 = ${B0} × ${n + 1} = ${(n + 1) * B0}(점)`, `나간 뒤 ${n}명의 합 = ${C0} × ${n} = ${n * C0}(점)`, `나간 학생 = ${(n + 1) * B0} - ${n * C0} = ${leaver}(점)`],
            key: `u6s2-top-inout|0|${n}|${A0}|${B0}|${C0}`,
            data: { f, n, A: A0, B: B0, C: C0 },
          };
        }
        const ans = Math.abs(joiner - leaver);
        if (!ans) return null;
        return {
          text: `${story} 새로 들어온 학생과 나간 학생의 점수는 몇 점 차이가 나나요?`,
          answer: NA(ans, '점'),
          patterns: pats(ans, [{ value: Math.abs(C0 - A0), cause: 'concept', msg: `평균의 차가 아니라 합의 차예요. 사람 수 ${n}을 곱해요.` }, { value: joiner, cause: 'condition', msg: '새로 들어온 학생의 점수예요. 두 학생의 점수의 차를 구해요.' }]),
          hints: [`새로 들어온 학생: ${B0} × ${n + 1} - ${A0} × ${n} = ${joiner}`, `나간 학생: ${B0} × ${n + 1} - ${C0} × ${n} = ${leaver}`, `차: ${Math.max(joiner, leaver)} - ${Math.min(joiner, leaver)} = ${ans}`],
          solution: [`${n + 1}명의 합 = ${B0} × ${n + 1} = ${(n + 1) * B0}(점)`, `새로 들어온 학생 = ${(n + 1) * B0} - ${n * A0} = ${joiner}(점)`, `나간 학생 = ${(n + 1) * B0} - ${n * C0} = ${leaver}(점)`, `차 = ${Math.max(joiner, leaver)} - ${Math.min(joiner, leaver)} = ${ans}(점)`],
          key: `u6s2-top-inout|1|${n}|${A0}|${B0}|${C0}`,
          data: { f, n, A: A0, B: B0, C: C0 },
        };
      }
      const B0 = A0 + r.int(-3, 3), C0 = A0 + r.int(1, 3);
      const leaver = n * A0 - (n - 1) * B0, joiner = n * C0 - (n - 1) * B0;
      if (B0 === A0 || leaver < 25 || leaver > 99 || joiner > 99 || joiner < 25) return null;
      return {
        text: `모둠 학생 ${n}명의 점수의 평균은 ${A0}점이에요. 한 명이 다른 모둠으로 옮겨 가서 남은 ${n - 1}명의 평균이 ${B0}점이 되었고, 그 뒤 새로운 학생 한 명이 들어와 ${n}명의 평균이 ${C0}점이 되었어요. 새로 들어온 학생의 점수는 몇 점인가요?`,
        answer: NA(joiner, '점'),
        patterns: pats(joiner, [{ value: leaver, cause: 'condition', msg: '옮겨 간 학생의 점수예요.' }, { value: C0, cause: 'concept', msg: '새 평균만큼 받은 게 아니에요. 합을 이용해요.' }]),
        hints: ['(합) = (평균) × (사람 수)로 합을 차례대로 구해요.', `남은 ${n - 1}명의 합: ${B0} × ${n - 1} = ${(n - 1) * B0}`, `새로 들어온 뒤 ${n}명의 합: ${C0} × ${n} = ${n * C0} → ${n * C0} - ${(n - 1) * B0} = ${joiner}`],
        solution: [`처음 합 = ${A0} × ${n} = ${n * A0}(점)`, `남은 ${n - 1}명의 합 = ${B0} × ${n - 1} = ${(n - 1) * B0}(점)`, `새로 들어온 뒤 합 = ${C0} × ${n} = ${n * C0}(점)`, `새로 들어온 학생 = ${n * C0} - ${(n - 1) * B0} = ${joiner}(점)`],
        key: `u6s2-top-inout|2|${n}|${A0}|${B0}|${C0}`,
        data: { f, n, A: A0, B: B0, C: C0 },
      };
    },
    verify(p) {
      const { f, n, A, B: B0, C } = p.data, x = Number(p.answer.value);
      if (f === 0) return (n + 1) * B0 - x === n * C;
      if (f === 1) return x === Math.abs(((n + 1) * B0 - n * A) - ((n + 1) * B0 - n * C));
      return (n - 1) * B0 + x === n * C;
    },
  });

  // u6s2 숫자를 바꾸어 본 기록
  const top4 = TOP({
    id: 'u6s2-top-swap', sub: 'u6s2', styleName: '최상위: 숫자를 바꾸어 본 기록',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const n = r.pick([3, 6, 9]);
      if (f === 0) {
        const a = r.int(1, 9), b = r.int(1, 9);
        const real = 10 * a + b, seen = 10 * b + a, diff = seen - real;
        if (a === b || diff % n) return null;
        const Wv = r.int(Math.max(20, Math.ceil(real / 2)), Math.min(60, real + 25)), C = Wv - diff / n;
        if (C <= 0) return null;
        return {
          text: `${n}명의 멀리던지기 기록의 평균을 구했어요. 그런데 한 명의 기록 ${real} m를 십의 자리 숫자와 일의 자리 숫자를 바꾸어 ${j(`${seen} m`, '으로/로')} 잘못 보고 계산해서 평균이 ${Wv} m가 나왔어요. 바르게 계산한 평균은 몇 m인가요?`,
          answer: NA(C, 'm'),
          patterns: pats(C, [{ value: Wv - diff, cause: 'concept', msg: `합의 차 ${Math.abs(diff)}를 ${j(String(n), '으로/로')} 나눈 만큼만 평균이 달라져요.` }, { value: Wv + diff / n, cause: 'calc', msg: '크게 보았으면 빼고, 작게 보았으면 더해요.' }, { value: Math.abs(diff) / n, cause: 'condition', msg: '평균이 달라진 만큼만 구했어요.' }]),
          hints: [`잘못 본 차이: ${Math.max(real, seen)} - ${Math.min(real, seen)} = ${Math.abs(diff)}`, `잘못 계산한 합: ${Wv} × ${n} = ${Wv * n} → 바른 합: ${Wv * n - diff}`, `${Wv * n - diff} ÷ ${n} = ${C}`],
          solution: [`잘못 본 차이 = ${Math.max(real, seen)} - ${Math.min(real, seen)} = ${Math.abs(diff)}(m)`, `잘못 계산한 합 = ${Wv} × ${n} = ${Wv * n}(m)`, `바른 합 = ${Wv * n} ${diff > 0 ? '-' : '+'} ${Math.abs(diff)} = ${Wv * n - diff}(m)`, `바른 평균 = ${Wv * n - diff} ÷ ${n} = ${C}(m)`],
          key: `u6s2-top-swap|0|${n}|${real}|${Wv}`,
          data: { f, n, real, seen, W: Wv },
        };
      }
      const k = r.int(1, 8);
      if ((k * n) % 9) return null;
      const t = (k * n) / 9;
      if (t < 1 || t > 8) return null;
      const ans = 10 * (9 - t) + 9;
      return {
        text: `${n}명의 수학 점수의 평균을 구했는데, 한 명의 점수의 십의 자리 숫자와 일의 자리 숫자를 바꾸어 보고 계산해서 평균이 실제보다 ${k}점 높게 나왔어요. 그 학생의 실제 점수가 될 수 있는 두 자리 수 중에서 가장 큰 수는 몇 점인가요?`,
        answer: NA(ans, '점'),
        patterns: pats(ans, [{ value: 10 * 9 + (9 - t), cause: 'condition', msg: '바꾸어 본 점수가 더 커야 해요. 실제 점수는 십의 자리 숫자가 더 작아요.' }, { value: 10 * (9 - k) + 9, cause: 'concept', msg: `평균이 ${k}점 높으면 합은 ${k} × ${n} = ${k * n}점 높아요.` }]),
        hints: [`합은 ${k} × ${n} = ${k * n}점 크게 계산되었어요.`, `두 자리 수의 숫자를 바꾸면 (두 숫자의 차) × 9만큼 달라져요 → 두 숫자의 차 = ${k * n} ÷ 9 = ${t}`, `일의 자리 숫자가 ${t} 더 큰 두 자리 수 중 가장 큰 수: ${ans}`],
        solution: [`합의 차 = ${k} × ${n} = ${k * n}(점)`, `두 숫자의 차 = ${k * n} ÷ 9 = ${t}`, `가장 큰 실제 점수 = ${ans}(점)`],
        key: `u6s2-top-swap|1|${n}|${k}`,
        data: { f, n, k },
      };
    },
    verify(p) {
      const d = p.data, x = Number(p.answer.value);
      if (d.f === 0) return close(x * d.n, d.W * d.n - (d.seen - d.real));
      let best = -1;
      for (let y = 10; y <= 99; y++) { const s = (y % 10) * 10 + Math.floor(y / 10); if (s - y === d.k * d.n) best = y; }
      return x === best;
    },
  });

  // u6s2 반올림한 평균 + 한 명 더
  const top5 = TOP({
    id: 'u6s2-top-round', sub: 'u6s2', styleName: '최상위: 반올림한 평균',
    build(r, lv, v) {
      const f = form(r, v, 3);
      const R = r.int(140, 155);
      const known = Array.from({ length: 4 }, () => R + r.int(-4, 4));
      const S = sum(known);
      const names = r.sample(W.names, 5);
      const fig = { type: 'table', title: '키', head: ['이름', '키(cm)'], rows: known.map((x, i) => [names[i], String(x)]) };
      const xs = range(100, 200).filter((x) => Math.round((S + x) / 5) === R && (S + x) / 5 < R + 0.5);
      if (f === 0) {
        const z = R - r.int(6, 12);
        let R2 = null, ys = null;
        for (const cand of r.shuffle([R - 2, R - 1, R])) {
          const t = xs.filter((x) => Math.round((S + x + z) / 6) === cand && (S + x + z) / 6 < cand + 0.5);
          if (t.length && t.length < xs.length) { R2 = cand; ys = t; break; }
        }
        if (!ys) return null;
        return {
          text: `5명의 키의 평균을 반올림하여 일의 자리까지 나타내면 ${R} cm예요. 그중 4명의 키는 표와 같아요. 여기에 키가 ${z} cm인 학생이 들어오자 6명의 키의 평균을 반올림하여 일의 자리까지 나타내면 ${R2} cm가 되었어요. ${names[4]}의 키가 될 수 있는 수를 모두 구하세요. (키는 cm 단위의 자연수예요.)`,
          figure: fig,
          answer: { type: 'nums', values: ys.map(String), unit: 'cm' },
          patterns: npats(ys, [{ value: xs, cause: 'condition', msg: `${z} cm인 학생이 들어온 뒤의 조건도 맞아야 해요.` }]),
          hints: [`5명일 때: 합이 ${(R - 0.5) * 5} 이상 ${(R + 0.5) * 5} 미만 → ${names[4]}는 ${xs.join(', ')} 중 하나`, `6명일 때: 합이 ${(R2 - 0.5) * 6} 이상 ${(R2 + 0.5) * 6} 미만`, `두 조건을 모두 만족하는 키: ${ys.join(', ')}`],
          solution: [`4명의 합 = ${known.join(' + ')} = ${S}(cm)`, `5명일 때 ${names[4]}의 키: ${xs.join(', ')}`, `6명의 합의 범위: ${(R2 - 0.5) * 6} 이상 ${(R2 + 0.5) * 6} 미만`, `두 조건을 모두 만족: ${ys.join(', ')}`],
          key: `u6s2-top-round|0|${known.join(',')}|${R}|${z}|${R2}`,
          data: { f, S, R, z, R2 },
        };
      }
      if (f === 1) {
        const big = r.chance(0.5);
        const ans = big ? xs[xs.length - 1] : xs[0];
        return {
          text: `5명의 키의 평균을 반올림하여 일의 자리까지 나타내면 ${R} cm예요. 그중 4명의 키가 표와 같을 때, ${names[4]}의 키는 ${big ? '가장 클 때' : '가장 작을 때'} 몇 cm인가요? (키는 cm 단위의 자연수예요.)`,
          figure: fig,
          answer: NA(ans, 'cm'),
          patterns: pats(ans, [{ value: R * 5 - S, cause: 'concept', msg: `평균이 꼭 ${R}은 아니에요. 반올림해서 ${j(String(R), '이/가')} 되는 범위를 생각해요.` }, { value: big ? ans + 1 : ans - 1, cause: 'condition', msg: big ? `${R + 0.5}는 반올림하면 ${R + 1}이에요. '미만'이에요.` : `${R - 0.5}보다 작으면 반올림해서 ${R - 1}이에요.` }]),
          hints: [`평균의 범위: ${R - 0.5} 이상 ${R + 0.5} 미만`, `합의 범위: ${(R - 0.5) * 5} 이상 ${(R + 0.5) * 5} 미만 → 자연수 합은 ${Math.ceil((R - 0.5) * 5)}부터 ${Math.ceil((R + 0.5) * 5) - 1}까지`, `${big ? Math.ceil((R + 0.5) * 5) - 1 : Math.ceil((R - 0.5) * 5)} - ${S} = ${ans}`],
          solution: [`4명의 합 = ${known.join(' + ')} = ${S}(cm)`, `5명의 합은 ${big ? '많아야' : '적어도'} = ${big ? Math.ceil((R + 0.5) * 5) - 1 : Math.ceil((R - 0.5) * 5)}(cm)`, `${names[4]}의 키 = ${big ? Math.ceil((R + 0.5) * 5) - 1 : Math.ceil((R - 0.5) * 5)} - ${S} = ${ans}(cm)`],
          key: `u6s2-top-round|1|${known.join(',')}|${R}|${big}`,
          data: { f, S, R, big },
        };
      }
      // 5명 모두 알고, 한 명이 더 와서 평균이 반올림하여 R2 → 새 학생은 적어도/많아야
      const fifth = xs[r.int(0, xs.length - 1)];
      const S5 = S + fifth, R2 = Math.round(S5 / 5) + r.pick([-1, 1]);
      const low = R2 < S5 / 5;
      const ys = range(100, 200).filter((y) => Math.round((S5 + y) / 6) === R2 && (S5 + y) / 6 < R2 + 0.5);
      if (!ys.length) return null;
      const ans = low ? ys[ys.length - 1] : ys[0];
      const rows = [...fig.rows, [names[4], String(fifth)]];
      return {
        text: `5명의 키가 표와 같아요. 여기에 학생 한 명이 더 들어와서 6명의 키의 평균을 반올림하여 일의 자리까지 나타내면 ${R2} cm가 되었어요. 새로 들어온 학생의 키는 ${low ? '많아야' : '적어도'} 몇 cm인가요? (키는 cm 단위의 자연수예요.)`,
        figure: { type: 'table', title: '키', head: ['이름', '키(cm)'], rows },
        answer: NA(ans, 'cm'),
        patterns: pats(ans, [{ value: R2 * 6 - S5, cause: 'concept', msg: `평균이 꼭 ${R2}은 아니에요. 반올림해서 ${j(String(R2), '이/가')} 되는 범위를 생각해요.` }, { value: low ? ans + 1 : ans - 1, cause: 'condition', msg: "'이상'과 '미만'을 다시 확인해요." }]),
        hints: [`5명의 합: ${S5}`, `6명의 평균: ${R2 - 0.5} 이상 ${R2 + 0.5} 미만 → 합: ${(R2 - 0.5) * 6} 이상 ${(R2 + 0.5) * 6} 미만`, `새 학생 = ${low ? Math.ceil((R2 + 0.5) * 6) - 1 : Math.ceil((R2 - 0.5) * 6)} - ${S5} = ${ans}`],
        solution: [`5명의 합 = ${S5}(cm)`, `6명의 합은 ${low ? '많아야' : '적어도'} = ${low ? Math.ceil((R2 + 0.5) * 6) - 1 : Math.ceil((R2 - 0.5) * 6)}(cm)`, `새 학생 = ${low ? Math.ceil((R2 + 0.5) * 6) - 1 : Math.ceil((R2 - 0.5) * 6)} - ${S5} = ${ans}(cm)`],
        key: `u6s2-top-round|2|${known.join(',')}|${fifth}|${R2}`,
        data: { f, S5, R2, low },
      };
    },
    verify(p) {
      const d = p.data;
      const rnd = (s, c, R) => Math.round(s / c) === R && s / c < R + 0.5 && s / c >= R - 0.5;
      if (d.f === 0) {
        const want = range(100, 200).filter((x) => rnd(d.S + x, 5, d.R) && rnd(d.S + x + d.z, 6, d.R2));
        return setKey(p.answer.values) === setKey(want);
      }
      const x = Number(p.answer.value);
      if (d.f === 1) {
        const all = range(100, 200).filter((y) => rnd(d.S + y, 5, d.R));
        return x === (d.big ? Math.max(...all) : Math.min(...all));
      }
      const all = range(100, 200).filter((y) => rnd(d.S5 + y, 6, d.R2));
      return x === (d.low ? Math.max(...all) : Math.min(...all));
    },
  });

  // u6s3 약수·배수 카드의 가능성
  const top6 = TOP({
    id: 'u6s3-top-divisor', sub: 'u6s3', styleName: '최상위: 약수·배수 카드',
    build(r, lv, v) {
      const f = form(r, v, 3);
      if (f === 0) {
        const k = r.int(10, 60);
        const sols = halfSols(k);
        if (!sols.length || sols.length > 3 || sols[0] < 6) return null;
        const divs = divisors(k);
        return {
          text: `1부터 □까지의 수가 하나씩 적힌 수 카드 □장 중에서 한 장을 뽑을 때, ${k}의 약수가 나올 가능성이 '반반이다'예요. □ 안에 들어갈 수 있는 수를 모두 구하세요.`,
          answer: { type: 'nums', values: sols.map(String) },
          patterns: npats(sols, sols.length > 1 ? [{ value: [sols[0]], cause: 'condition', msg: '반반이 되는 □가 더 있는지 찾아봐요.' }, { value: [sols[sols.length - 1]], cause: 'condition', msg: '반반이 되는 □가 더 있는지 찾아봐요.' }] : [{ value: [divs.length * 2], cause: 'concept', msg: '□보다 큰 약수는 카드에 없어요.' }]),
          hints: [`${k}의 약수: ${divs.join(', ')} (모두 ${divs.length}개)`, '반반이려면 약수 카드 수의 2배가 전체 카드 수여야 해요.', sols.map((N) => `□=${N}: 약수 카드 ${N / 2}장`).join(', ')],
          solution: [`${k}의 약수의 개수 = ${divs.length}(개)`, ...sols.map((N) => `□=${N}일 때 약수 카드 = ${N / 2}(장)`), `□ = ${sols.join(', ')}`],
          key: `u6s3-top-divisor|0|${k}`,
          data: { f, k },
        };
      }
      if (f === 1) {
        const N = r.int(8, 15);
        const ans = range(1, N).filter((x) => cmpDM(N, x) > 0);
        return {
          text: `1부터 ${N}까지의 수가 하나씩 적힌 수 카드 ${N}장 중에서 한 장을 뽑을 때, ○의 약수가 나올 가능성이 ○의 배수가 나올 가능성보다 큰 ○는 1부터 ${N}까지의 수 중에서 모두 몇 개인가요?`,
          answer: NA(ans.length, '개'),
          patterns: pats(ans.length, [{ value: ans.filter((x) => divisors(x).length !== 2).length, cause: 'calc', msg: '약수가 2개뿐인 수도 배수 카드와 비교해 봐요.' }, { value: range(1, N).filter((x) => cmpDM(N, x) >= 0).length, cause: 'condition', msg: '두 가능성이 같은 수는 빼요.' }]),
          hints: ['전체 카드 수가 같으니까 약수 카드 수와 배수 카드 수만 비교해요.', `배수 카드 수는 ${N} ÷ ○의 몫이에요. ○가 클수록 배수 카드는 적어져요.`, `조건에 맞는 ○: ${ans.join(', ')}`],
          solution: [...range(1, N).map((x) => `○=${x}: 약수 ${divisors(x).length}장, 배수 ${Math.floor(N / x)}장`), `조건에 맞는 ○의 개수 = ${ans.length}(개)`],
          key: `u6s3-top-divisor|1|${N}`,
          data: { f, N },
        };
      }
      const k = r.int(10, 60);
      const ok = range(1, 60).filter((N) => 2 * divisors(k).filter((d) => d <= N).length > N);
      const ans = Math.max(...ok);
      if (ans < 5) return null;
      const c = divisors(k).filter((d) => d <= ans).length;
      return {
        text: `1부터 □까지의 수가 하나씩 적힌 수 카드 □장 중에서 한 장을 뽑을 때, ${k}의 약수가 나올 가능성이 '반반이다'보다 커요. □ 안에 들어갈 수 있는 가장 큰 수는 얼마인가요?`,
        answer: NA(ans),
        patterns: pats(ans, [{ value: 2 * c, cause: 'condition', msg: '반반이면 안 되고 반반보다 커야 해요.' }, { value: divisors(k).length * 2 - 1, cause: 'concept', msg: '□보다 큰 약수는 카드에 없어요. □를 바꿔 가며 약수 카드를 세어 봐요.' }]),
        hints: [`${k}의 약수: ${divisors(k).join(', ')}`, '반반보다 크려면 약수 카드 수의 2배가 전체 카드 수보다 커야 해요.', `□=${ans}: 약수 카드 ${c}장, ${c} × 2 = ${2 * c} > ${ans} / □=${ans + 1}부터는 안 돼요.`],
        solution: [`${k}의 약수: ${divisors(k).join(', ')}`, `□=${ans}일 때 약수 카드 = ${c}(장)`, `□=${ans + 1}일 때 약수 카드 = ${divisors(k).filter((d) => d <= ans + 1).length}(장)`, `가장 큰 □ = ${ans}`],
        key: `u6s3-top-divisor|2|${k}`,
        data: { f, k },
      };
    },
    verify(p) {
      const d = p.data;
      const cnt = (k, N) => { let c = 0; for (let x = 1; x <= N; x++) if (k % x === 0) c++; return c; };
      if (d.f === 0) { const want = range(1, 80).filter((N) => cnt(d.k, N) * 2 === N); return setKey(p.answer.values) === setKey(want); }
      if (d.f === 1) {
        let c = 0;
        for (let x = 1; x <= d.N; x++) { let dv = 0, mm = 0; for (let y = 1; y <= d.N; y++) { if (x % y === 0) dv++; if (y % x === 0) mm++; } if (dv > mm) c++; }
        return Number(p.answer.value) === c;
      }
      let best = 0;
      for (let N = 1; N <= 100; N++) if (cnt(d.k, N) * 2 > N) best = N;
      return Number(p.answer.value) === best;
    },
  });

  // u6s4 실험 결과로 추측하고 구슬을 더 넣으면
  const top7 = TOP({
    id: 'u6s4-top-guess', sub: 'u6s4', styleName: '최상위: 실험으로 추측하고 바꾸기',
    build(r, lv, v) {
      const f = form(r, v, 3);
      const n = r.pick([4, 5, 6, 8]), red = r.int(1, n - 1), Tn = 20;
      const counts = [0, 1, 2].map(() => Math.max(1, Math.min(Tn - 1, Math.round((Tn * red) / n) + r.int(-1, 1))));
      if (Math.abs((sum(counts) / (3 * Tn)) * n - red) > 0.3) return null;
      const blue = n - red;
      const fig = { type: 'table', title: '실험 결과', head: ['실험', '빨간 공(번)', '파란 공(번)'], rows: counts.map((c, i) => [`${i + 1}회`, String(c), String(Tn - c)]) };
      const intro = `빨간 공과 파란 공이 모두 ${n}개 들어 있는 주머니에서 공 하나를 꺼내 색을 확인하고 다시 넣는 것을 ${Tn}번 하는 실험을 3번 했어요. 주머니 속 공은 실험 결과에 가장 가깝게 들어 있다고 해요.`;
      const avgS = r2(sum(counts) / 3);
      const base = [`빨간 공이 나온 횟수의 평균 = ${sum(counts)} ÷ 3 = ${avgS}(번)`, `${Tn}번 중 약 ${avgS}번 → 빨간 공 = ${red}(개)`];
      if (f === 0) {
        const k = r.int(1, 5);
        const ans = F.make(red + k, n + k);
        return {
          text: `${intro} 이 주머니에 빨간 공 ${k}개를 더 넣고 공 하나를 꺼낼 때, 빨간 공이 나올 가능성을 분수로 나타내세요.`,
          figure: fig,
          answer: { type: 'frac', value: K(ans) },
          patterns: fpats(ans, [{ value: F.make(red + k, n), cause: 'concept', msg: '공을 더 넣으면 전체 공의 수도 늘어나요.' }, { value: F.make(red, n), cause: 'condition', msg: '더 넣기 전의 가능성이에요.' }]),
          hints: ['실험에서 빨간 공이 나온 비율로 주머니 속 빨간 공의 수를 추측해요.', `빨간 공은 한 번 실험에 평균 ${avgS}번 → ${n}개 중 ${red}개`, `더 넣으면 빨간 공 ${red + k}개, 전체 ${n + k}개 → ${M(ans)}`],
          solution: [...base, `빨간 공 = ${red} + ${k} = ${red + k}(개)`, `전체 = ${n} + ${k} = ${n + k}(개)`, `가능성 = ${M(ans)}`],
          key: `u6s4-top-guess|0|${n}|${counts.join(',')}|${k}`,
          data: { f, n, counts, k },
        };
      }
      if (f === 1) {
        if (red <= blue) return null;
        const ans = red - blue;
        return {
          text: `${intro} 이 주머니에 파란 공을 몇 개 더 넣으면 빨간 공이 나올 가능성이 '반반이다'가 되나요?`,
          figure: fig,
          answer: NA(ans, '개'),
          patterns: pats(ans, [{ value: red, cause: 'concept', msg: '빨간 공과 파란 공의 수가 같아지면 반반이에요. 지금 있는 파란 공도 생각해요.' }, { value: n, cause: 'condition', msg: '전체 공의 수예요.' }]),
          hints: ['실험 결과로 빨간 공과 파란 공의 수를 먼저 추측해요.', `빨간 공 ${red}개, 파란 공 ${blue}개`, `반반이 되려면 파란 공도 ${red}개 → ${red} - ${blue} = ${ans}(개)`],
          solution: [...base, `파란 공 = ${n} - ${red} = ${blue}(개)`, `더 넣을 파란 공 = ${red} - ${blue} = ${ans}(개)`],
          key: `u6s4-top-guess|1|${n}|${counts.join(',')}`,
          data: { f, n, counts },
        };
      }
      const [p, q] = r.pick([[2, 3], [3, 4], [4, 5], [5, 6]]);
      // (red + x) / (n + x) = p / q → x = (p n - q red) / (q - p)
      const top_ = p * n - q * red;
      if (top_ <= 0 || top_ % (q - p)) return null;
      const ans = top_ / (q - p);
      return {
        text: `${intro} 이 주머니에 빨간 공을 몇 개 더 넣으면 빨간 공이 나올 가능성이 ${j(M(F.make(p, q)), '이/가')} 되나요?`,
        figure: fig,
        answer: NA(ans, '개'),
        patterns: pats(ans, [{ value: p - red, cause: 'concept', msg: '분자는 공의 수가 아니라 묶음 수예요. 파란 공의 수로 한 묶음을 구해요.' }]),
        hints: ['실험 결과로 파란 공의 수를 먼저 추측해요. 빨간 공을 더 넣어도 파란 공의 수는 그대로예요.', `파란 공 ${blue}개가 전체 ${q}묶음 중 ${q - p}묶음이에요.`, `한 묶음 = ${blue} ÷ ${q - p} = ${blue / (q - p)} → 빨간 공은 ${(blue / (q - p)) * p}개가 되어야 해요 → ${ans}개 더`],
        solution: [...base, `파란 공 = ${n} - ${red} = ${blue}(개)`, `한 묶음 = ${blue} ÷ ${q - p} = ${blue / (q - p)}(개)`, `더 넣을 빨간 공 = ${(blue / (q - p)) * p} - ${red} = ${ans}(개)`],
        key: `u6s4-top-guess|2|${n}|${counts.join(',')}|${p}/${q}`,
        data: { f, n, counts, p, q },
      };
    },
    verify(p) {
      const d = p.data;
      const ratio = sum(d.counts) / 60;
      let red = 1;
      for (let k = 1; k < d.n; k++) if (Math.abs(k / d.n - ratio) < Math.abs(red / d.n - ratio)) red = k;
      if (d.f === 0) return F.eq(p.answer.value, F.make(red + d.k, d.n + d.k));
      const x = Number(p.answer.value);
      if (d.f === 1) return red === d.n - red + x;
      return F.eq(F.make(red + x, d.n + x), F.make(d.p, d.q));
    },
  });

  // 조건이 까다로운 틀은 안에서 여러 번 다시 만든다
  for (const t of [top2, top3, top5, s2weight, s3three]) {
    const b0 = t.build;
    t.build = (r, lv, v) => { for (let i = 0; i < 40; i++) { const p = b0(r, lv, v); if (p) return p; } return null; };
  }

  M5.addTemplates([
    s1picto, s1above, s1shift, s1always, s1seq, s1base,
    s2class, s2hide2, s2misread, s2only, s2weight, s2round, s2distinct,
    s3faces, s3divcard, s3back, s3half, s3three,
    s4cube, s4guess, s4boxes, s4paint, s4keep,
    t1join, t2share, t2arrow, t3divmul, t4fair,
    top1, top2, top3, top4, top5, top6, top7,
  ]);

  // ---------- 원래 있던 틀의 단계 정하기 ----------
  const TIERS = {
    'u6s1-table': [1], 'u6s1-plain': [1], 'u6s1-essay': [1, 2],
    'u6s2-missing': [1], 'u6s2-total': [1], 'u6s2-compare': [1, 2], 'u6s2-target': [2], 'u6s2-join': [2],
    'u6s3-event': [1], 'u6s3-spin': [1], 'u6s3-bag': [1, 2], 'u6s3-most': [2],
    'u6s4-bag': [1], 'u6s4-spin': [1], 'u6s4-order': [2], 'u6s4-two': [2],
  };
  // 예전 최상위 중 한두 단계짜리는 심화로 (변형 꼴만)
  const TOP_TO_DEEP = ['u6s1-top-new', 'u6s2-top-target', 'u6s3-top-cards'];
  for (const t of M5.templates) {
    if (t.unit !== 6) continue;
    if (TOP_TO_DEEP.includes(t.id)) {
      const b0 = t.build;
      t.build = (r, lv) => b0(r, lv, r.pick([2, 3]));
      delete t.tier; t.levels = [1, 4]; t.tiers = [3]; t.styleName = t.styleName.replace(/^최상위: /, '');
    }
    if (TIERS[t.id]) t.tiers = TIERS[t.id];
  }
})();
