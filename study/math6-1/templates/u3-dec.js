// 6학년 1학기 3단원 소수의 나눗셈 (2026-12, 아이가 푼 문제집 3단원 사진을 바탕으로)
//   소단원마다 나눗셈의 모양이 달라요 (gen): 자연수의 나눗셈 이용 / 몫이 1보다 큰 / 몫이 1보다 작은 /
//   소수점 아래 0을 내려 계산 / 몫의 소수 첫째 자리에 0 / (자연수)÷(자연수)
//   같은 유형(어떤 수 구하기, □ 안에 들어갈 수, 간격, 활용 …)이 소단원마다 그 소단원의 나눗셈으로 나와요.
//   기본(tiers [1]) · 응용([2]) · 심화([3]) · 🧩 사고력(style B) · 🏔️ 최상위(tier 'top')
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const D = M5.dec, T = M5.text, W = M5.words;
  const j = T.j;
  const C = M5.tb || {};

  M5.addUnit({
    id: 3,
    name: '소수의 나눗셈',
    subs: [
      { id: 'u3s1', name: '자연수의 나눗셈을 이용한 (소수)÷(자연수)', concept: '나누어지는 수가 ⟪1/10⟫배, ⟪1/100⟫배가 되면 몫도 ⟪1/10⟫배, ⟪1/100⟫배가 돼요.\n예) 939 ÷ 3 = 313 → 93.9 ÷ 3 = 31.3 → 9.39 ÷ 3 = 3.13\n소수를 분수로 바꾸어 계산할 수도 있어요.\n예) 7.38 ÷ 3 = ⟪738/100⟫ ÷ 3 = ⟪246/100⟫ = 2.46' },
      { id: 'u3s2', name: '몫이 1보다 큰 (소수)÷(자연수)', concept: '자연수의 나눗셈처럼 세로로 계산하고, 나누어지는 수의 소수점 위치에 맞추어 몫에 소수점을 찍어요.\n예) 7.38 ÷ 3 = 2.46\n어림해서 확인해요: 7.38은 약 7, 7 ÷ 3은 2쯤 → 2.46이 알맞아요.' },
      { id: 'u3s3', name: '몫이 1보다 작은 (소수)÷(자연수)', concept: '나누어지는 수가 나누는 수보다 작으면 몫은 1보다 작아요.\n몫의 자연수 자리에 0을 쓰고 소수점을 찍어요.\n예) 3.29 ÷ 7 = 0.47, 2.25 ÷ 9 = 0.25' },
      { id: 'u3s4', name: '소수점 아래 0을 내려 계산하는 (소수)÷(자연수)', concept: '나누어떨어지지 않으면 소수점 아래 끝자리에 0이 있는 것으로 생각하고 0을 내려 계산해요.\n예) 6.9 ÷ 6 = 6.90 ÷ 6 = 1.15\n예) 5.4 ÷ 4 = 5.40 ÷ 4 = 1.35' },
      { id: 'u3s5', name: '몫의 소수 첫째 자리에 0이 있는 (소수)÷(자연수)', concept: '나누어야 할 수가 나누는 수보다 작아 나눌 수 없으면 몫에 0을 쓰고 다음 자리 수를 내려 계산해요.\n예) 12.36 ÷ 6 = 2.06 (3은 6으로 나눌 수 없어서 몫의 소수 첫째 자리에 0)\n예) 14.07 ÷ 7 = 2.01' },
      { id: 'u3s6', name: '(자연수)÷(자연수)의 몫을 소수로 나타내기', concept: '나누어떨어지지 않으면 소수점을 찍고 0을 내려 계산해요.\n예) 20 ÷ 8 = 2.5, 11 ÷ 5 = 2.2\n분수로 바꾸어 계산할 수도 있어요: 11 ÷ 5 = ⟪11/5⟫ = ⟪22/10⟫ = 2.2\n몫의 소수점 위치는 어림해서 확인해요: 41.84 ÷ 4 → 40 ÷ 4 = 10쯤 → 10.46' },
    ],
  });

  // ---------------------------------------------------------------- 소수 도구 (글자로 계산)
  const S = (x) => D.str(D.parse(String(x)));
  const dec = (N, s) => D.str(D.make(N, s));
  const mul = (...xs) => S(xs.map(String).reduce((a, b) => D.str(D.mul(a, b))));
  const add = (...xs) => S(xs.map(String).reduce((a, b) => D.str(D.add(a, b))));
  const sub = (a, b) => D.str(D.sub(String(a), String(b)));
  const places = (x) => D.parse(String(x)).s;
  const num = (x) => D.toNumber(D.parse(String(x)));
  const cmp = (a, b) => D.cmp(String(a), String(b));
  const fmt = (x) => D.fmt(String(x));
  // a ÷ n (나누어떨어지고 소수 셋째 자리까지일 때만), 아니면 null
  function div(a, n) {
    const d = D.parse(String(a));
    for (let s = d.s; s <= 3; s++) {
      const scaled = d.n * 10 ** (s - d.s);
      if (scaled % n === 0) return dec(scaled / n, s);
    }
    return null;
  }
  const isInt = (x) => places(x) === 0;
  const tenths = (x) => Math.floor(num(x) * 10 + 1e-9) % 10;

  // 나눗셈 a ÷ n = q 의 모양 → 소단원
  function cls(a, n) {
    const q = div(a, n);
    if (!q) return null;
    if (isInt(a)) return isInt(q) ? null : 'u3s6';
    if (cmp(q, 1) < 0) return 'u3s3';
    if (places(q) >= 2 && tenths(q) === 0) return 'u3s5';
    if (places(q) > places(a)) return 'u3s4';
    return 'u3s2';
  }

  // 소단원 모양의 나눗셈 하나: { a, n, q } (글자)
  //   big: 나누는 수를 크게(두 자리) 해도 되는지
  function gen(r, subId, opt = {}) {
    for (let t = 0; t < 400; t++) {
      const n = opt.n || (opt.big && r.chance(0.35) ? r.int(11, 19) : r.int(2, 9));
      let a;
      if (subId === 'u3s6') {
        const nn = opt.n || r.pick([2, 4, 5, 8, 4, 5, 8, 12, 15, 16, 20, 25]);
        const aa = r.int(nn + 1, nn * (opt.small ? 6 : 14));
        if (aa % nn === 0) continue;
        if (div(aa, nn) == null || places(div(aa, nn)) > 3) continue;
        if (opt.qmax && cmp(div(aa, nn), opt.qmax) > 0) continue;
        return { a: String(aa), n: nn, q: div(aa, nn) };
      }
      let q;
      if (subId === 'u3s3') q = dec(r.int(11, 99), 2);
      else if (subId === 'u3s5') q = dec(r.int(1, opt.small ? 4 : 19) * 100 + r.int(1, 9), 2);
      else if (subId === 'u3s4') q = dec(r.int(105, opt.small ? 499 : 1999), 2);
      else if (subId === 'u3s1') q = r.chance(0.5) ? dec(r.int(11, opt.small ? 49 : 99), 1) : dec(r.int(101, opt.small ? 499 : 999), 2);
      else q = r.chance(0.3) ? dec(r.int(11, opt.small ? 49 : 199), 1) : dec(r.int(101, opt.small ? 499 : 1999), 2);
      a = mul(q, n);
      const c = cls(a, n);
      const want = subId === 'u3s1' ? 'u3s2' : subId;
      if (c !== want) continue;
      if (subId === 'u3s1' && opt.easy !== false) {
        // 자연수의 나눗셈을 이용: 각 자리 숫자가 나누어떨어지는 쉬운 모양을 자주
        const digits = a.replace('.', '').split('').map(Number);
        if (r.chance(0.6) && !digits.every((x) => x % n === 0)) continue;
      }
      if (opt.qmax && cmp(q, opt.qmax) > 0) continue;
      if (num(a) > (opt.amax || 400)) continue;
      return { a, n, q: div(a, n) };
    }
    return null;
  }
  M5.u3 = { gen, div, cls, S, mul, add, sub, places, num, dec };

  // ---------------------------------------------------------------- 문제 틀 도구
  const NA = (v, unit) => (unit ? { type: 'num', value: S(v), unit } : { type: 'num', value: S(v) });
  const P = (list, ans) => {
    const seen = new Set([S(ans)]);
    return list.filter((pt) => {
      if (pt.value == null) return false;
      const d = D.parse(String(pt.value));
      if (!d || d.n <= 0 || d.s > 3 || D.toNumber(d) > 5e6) return false;
      const k = D.str(d);
      if (seen.has(k)) return false;
      seen.add(k); pt.value = k; return true;
    });
  };
  const vWant = (p) => {
    const a = p.answer;
    if (a.type === 'choice') return a.options[a.value].text === p.data.ans;
    if (a.type === 'ineq') return a.value === p.data.ans;
    return D.eq(a.value, String(p.data.want));
  };
  const wrap = (o) => {
    const b = o.build;
    o.build = function (...args) {
      const p = b.apply(this, args);
      if (p && Array.isArray(p.hints)) p.hints = p.hints.map((h) => (h.length > 5 ? h : `구하는 답: ${h}`));
      return p;
    };
    return o;
  };
  const A = (o) => wrap(Object.assign({ unit: 3, style: 'A', levels: [1, 4], verify: vWant }, o));
  const B = (o) => wrap(Object.assign({ unit: 3, style: 'B', levels: [1, 4], verify: vWant }, o));
  const TOP = (o) => wrap(Object.assign({ unit: 3, style: 'A', levels: [4, 4], tier: 'top', verify: vWant }, o));
  const form = M5.topForm;
  const who = (r) => r.pick(W.names);
  const x10 = (q) => mul(q, 10);
  const d10 = (q) => S(D.divInt ? div(q, 10) || q : q);
  const SUBS = ['u3s1', 'u3s2', 'u3s3', 'u3s4', 'u3s5', 'u3s6'];
  // 소단원마다 자주 하는 실수
  const slip = {
    u3s1: (g) => [{ value: x10(g.q), cause: 'calc', msg: '몫의 소수점 위치를 확인해요. 나누어지는 수의 소수점 자리에 맞추어 찍어요.' }],
    u3s2: (g) => [{ value: x10(g.q), cause: 'calc', msg: '몫의 소수점은 나누어지는 수의 소수점 위치에 맞추어 찍어요.' }],
    u3s3: (g) => [{ value: x10(g.q), cause: 'concept', msg: '나누어지는 수가 나누는 수보다 작으면 몫은 1보다 작아요. 몫의 자연수 자리에 0을 써요.' }],
    u3s4: (g) => [{ value: (() => { const t = D.parse(g.q); return dec(Math.floor(t.n / 10), t.s - 1); })(), cause: 'calc', msg: '나누어떨어질 때까지 소수점 아래 0을 내려 계산해요.' }],
    u3s5: (g) => [{ value: g.q.replace(/\.0/, '.'), cause: 'calc', msg: '나눌 수 없는 자리에서는 몫에 0을 쓰고 다음 수를 내려요.' }],
    u3s6: (g) => [{ value: String(Math.floor(num(g.q))), cause: 'concept', msg: '나머지가 있으면 소수점을 찍고 0을 내려 끝까지 나누어요.' }],
  };
  const sl = (subId, g) => slip[subId](g);
  const SHAPES = { 3: '정삼각형', 4: '정사각형', 5: '정오각형', 6: '정육각형', 7: '정칠각형', 8: '정팔각형', 9: '정구각형' };

  const T_ = [];
  // ======================================================================
  // 기본 (tiers [1])
  // ======================================================================
  for (const sid of SUBS) {
    T_.push(A({
      id: `${sid}-calc`, sub: sid, tiers: [1], styleName: '나눗셈 계산하기',
      build(r) {
        const g = gen(r, sid, { small: true });
        if (!g) return null;
        return {
          text: `계산해 보세요.\n${g.a} ÷ ${g.n}`,
          answer: NA(g.q),
          patterns: P(sl(sid, g), g.q),
          hints: [sid === 'u3s6' ? '나누어떨어지지 않으면 소수점을 찍고 0을 내려 계산해요.' : '자연수의 나눗셈처럼 세로로 계산해요.', sid === 'u3s3' ? '나누어지는 수가 나누는 수보다 작으니 몫은 0.□예요.' : sid === 'u3s5' ? '나눌 수 없는 자리에서는 몫에 0을 써요.' : '몫의 소수점은 나누어지는 수의 소수점 위치에 맞추어 찍어요.', `${g.a} ÷ ${g.n} = ${g.q}`],
          solution: [`${g.a} ÷ ${g.n} = ${g.q}`, `확인: ${g.q} × ${g.n} = ${g.a}`],
          key: `${sid}-calc|${g.a}|${g.n}`,
          data: { want: g.q },
        };
      },
    }));
  }
  // 기본: 자연수의 나눗셈을 이용 (u3s1, u3s2)
  for (const sid of ['u3s1', 'u3s2', 'u3s3']) {
    T_.push(A({
      id: `${sid}-scale`, sub: sid, tiers: [1, 2], styleName: '자연수의 나눗셈을 이용하기',
      build(r) {
        const g = gen(r, sid, { small: true });
        if (!g) return null;
        const s = places(g.a);
        const A0 = D.parse(g.a).n, Q0 = D.parse(g.q).n * 10 ** (s - places(g.q));
        if (Q0 * g.n !== A0) return null;
        return {
          text: `${A0} ÷ ${g.n} = ${Q0}을 이용하여 □ 안에 알맞은 수를 구하세요.\n${g.a} ÷ ${g.n} = □`.replace(`${Q0}을`, j(String(Q0), '을/를')),
          answer: NA(g.q),
          patterns: P([{ value: Q0, cause: 'concept', msg: `${g.a}${s === 1 ? '은 ' + A0 + '의 ⟪1/10⟫배' : '은 ' + A0 + '의 ⟪1/100⟫배'}예요. 몫도 같은 만큼 작아져요.` }, { value: x10(g.q), cause: 'calc', msg: '소수점을 몇 자리 옮겼는지 다시 세어 봐요.' }], g.q),
          hints: [`${A0}에서 ${g.a}${j(g.a, '은/는').slice(g.a.length)} 몇 배인지 생각해요.`, `나누어지는 수가 ${s === 1 ? '⟪1/10⟫배' : '⟪1/100⟫배'}이면 몫도 ${s === 1 ? '⟪1/10⟫배' : '⟪1/100⟫배'}예요.`, `${Q0}의 ${s === 1 ? '⟪1/10⟫배' : '⟪1/100⟫배'} = ${g.q}`],
          solution: [`${g.a} = ${A0}의 ${s === 1 ? '⟪1/10⟫배' : '⟪1/100⟫배'}`, `몫: ${Q0}의 ${s === 1 ? '⟪1/10⟫배' : '⟪1/100⟫배'} = ${g.q}`],
          key: `${sid}-scale|${g.a}|${g.n}`,
          data: { want: g.q },
        };
      },
    }));
  }
  // 기본: 분수로 바꾸어 계산 (u3s1, u3s6)
  T_.push(A({
    id: 'u3s1-frac', sub: 'u3s1', tiers: [1, 2], styleName: '분수로 바꾸어 계산하기',
    build(r) {
      const g = gen(r, 'u3s1', { small: true, easy: false });
      if (!g) return null;
      const s = places(g.a), den = 10 ** s, A0 = D.parse(g.a).n, Q0 = A0 / g.n;
      if (!Number.isInteger(Q0)) return null;
      return {
        text: `소수를 분수로 바꾸어 계산하려고 해요. ${g.a} ÷ ${g.n} = ⟪${A0}/${den}⟫ ÷ ${g.n} = ⟪□/${den}⟫일 때, 몫을 소수로 나타내세요.`,
        answer: NA(g.q),
        patterns: P([{ value: Q0, cause: 'form', msg: `분자 ${Q0}만 썼어요. ⟪${Q0}/${den}⟫를 소수로 나타내요.` }, { value: x10(g.q), cause: 'calc', msg: `분모가 ${den}이니 소수 ${s}자리 수예요.` }], g.q),
        hints: [`${g.a} = ⟪${A0}/${den}⟫`, `분자를 나누어요: ${A0} ÷ ${g.n} = ${Q0}`, `⟪${Q0}/${den}⟫ = ${g.q}`],
        solution: [`${g.a} = ⟪${A0}/${den}⟫`, `${A0} ÷ ${g.n} = ${Q0}`, `⟪${Q0}/${den}⟫ = ${g.q}`],
        key: `u3s1-frac|${g.a}|${g.n}`,
        data: { want: g.q },
      };
    },
  }));
  T_.push(A({
    id: 'u3s6-frac', sub: 'u3s6', tiers: [1, 2], styleName: '분수로 바꾸어 계산하기',
    build(r) {
      const n = r.pick([2, 4, 5, 20, 25, 50]), a = r.int(n + 1, n * 6);
      if (a % n === 0) return null;
      const den = n <= 5 ? (n === 4 ? 100 : 10) : 100, k = den / n;
      if (!Number.isInteger(k)) return null;
      const q = div(a, n);
      return {
        text: `보기와 같은 방법으로 계산해 보세요.\n보기) 5 ÷ 2 = ⟪5/2⟫ = ⟪25/10⟫ = 2.5\n${a} ÷ ${n} = ?`,
        answer: NA(q),
        patterns: P([{ value: a * k, cause: 'form', msg: `⟪${a * k}/${den}⟫의 분자예요. 분모가 ${den}인 분수를 소수로 나타내요.` }, { value: Math.floor(a / n), cause: 'concept', msg: '나머지까지 소수로 나타내요.' }], q),
        hints: [`${a} ÷ ${n} = ⟪${a}/${n}⟫`, `분모를 ${den}으로: 분자와 분모에 ${k}를 곱해요.`.replace(`${den}으로`, j(String(den), '으로/로')).replace(`${k}를`, j(String(k), '을/를')), `⟪${a * k}/${den}⟫ = ${q}`],
        solution: [`${a} ÷ ${n} = ⟪${a}/${n}⟫ = ⟪${a * k}/${den}⟫`, `소수로: ${q}`],
        key: `u3s6-frac|${a}|${n}`,
        data: { want: q },
      };
    },
  }));
  // 기본: 몫의 소수점 위치 어림 (u3s6)
  T_.push(A({
    id: 'u3s6-point', sub: 'u3s6', tiers: [1, 2], styleName: '어림하여 소수점 찍기',
    build(r) {
      const g = gen(r, r.pick(['u3s2', 'u3s4', 'u3s5']), { small: false });
      if (!g || cmp(g.q, 10) < 0 && r.chance(0.5)) return null;
      const digits = g.q.replace('.', '');
      const opts = [];
      const shift = (k) => { const s = places(g.q) + k; return s < 0 || s > 3 ? null : dec(Number(digits), s); };
      for (const k of [0, 1, -1, 2]) { const v = shift(k); if (v && !opts.includes(v)) opts.push(v); }
      if (opts.length < 3) return null;
      const est = Math.round(num(g.a));
      return {
        text: `${g.a} ÷ ${g.n}의 몫을 어림하여 소수점의 위치를 찾으려고 해요. 몫의 숫자가 ${digits.split('').join(', ')} 순서일 때 알맞은 몫을 고르세요.`.replace(`${g.n}의`, `${g.n}의`),
        answer: { type: 'choice', options: opts.slice(0, 4).map((o) => ({ text: o, correct: o === g.q, ...(o === g.q ? {} : { pattern: { cause: 'concept', msg: `${g.a}${j(g.a, '을/를').slice(g.a.length)} 약 ${est}로 어림하면 ${est} ÷ ${g.n}은 약 ${Math.round(est / g.n)}이에요. ${o}${j(o, '은/는').slice(o.length)} 너무 ${cmp(o, g.q) > 0 ? '커요' : '작아요'}.` } }) })) },
        hints: [`${g.a}${j(g.a, '을/를').slice(g.a.length)} 자연수로 어림해요: 약 ${est}`, `${est} ÷ ${g.n} → 약 ${Math.round(est / g.n)}`, `${Math.round(est / g.n)}에 가까운 수: ${g.q}`],
        solution: [`어림: ${est} ÷ ${g.n} → 약 ${Math.round(est / g.n)}`, `몫: ${g.q}`],
        key: `u3s6-point|${g.a}|${g.n}`,
        data: { ans: g.q },
      };
    },
  }));

  // ======================================================================
  // 응용 · 심화 (소단원마다 그 소단원의 나눗셈으로)
  // ======================================================================
  const kinds = [];
  // 1) 어떤 수 구하기 [2]
  kinds.push((sid) => A({
    id: `${sid}-what`, sub: sid, tiers: [2], styleName: '어떤 수 구하기',
    build(r) {
      const g = gen(r, sid);
      if (!g) return null;
      const f = r.int(0, 2);
      const text = f === 0 ? `어떤 수에 ${g.n}을 곱했더니 ${g.a}가 되었어요. 어떤 수를 구하세요.` : f === 1 ? `□ 안에 알맞은 수를 구하세요.\n□ × ${g.n} = ${g.a}` : `□ 안에 알맞은 수를 구하세요.\n${g.n} × □ = ${g.a}`;
      return {
        text: text.replace(`${g.n}을`, j(String(g.n), '을/를')).replace(`${g.a}가`, j(g.a, '이/가')),
        answer: NA(g.q),
        patterns: P([{ value: mul(g.a, g.n), cause: 'concept', msg: '곱셈의 □를 구할 때는 곱한 수로 나누어요.' }, ...sl(sid, g)], g.q),
        hints: ['곱셈과 나눗셈의 관계를 이용해요.', `□ = ${g.a} ÷ ${g.n}`, `${g.a} ÷ ${g.n} = ${g.q}`],
        solution: [`□ × ${g.n} = ${g.a} → □ = ${g.a} ÷ ${g.n}`, `□ = ${g.q}`],
        key: `${sid}-what|${f}|${g.a}|${g.n}`,
        data: { want: g.q },
      };
    },
  }));
  // 2) 잘못 계산 [3]
  kinds.push((sid) => A({
    id: `${sid}-wrongmul`, sub: sid, tiers: [3], styleName: '잘못 계산한 수에서 바른 몫 구하기',
    build(r) {
      const g = gen(r, sid);
      if (!g) return null;
      const wrong = mul(g.a, g.n);
      if (num(wrong) > 3000) return null;
      return {
        text: `어떤 수를 ${g.n}으로 나누어야 할 것을 잘못하여 곱했더니 ${wrong}가 되었어요. 바르게 계산한 몫을 구하세요.`.replace(`${g.n}으로`, j(String(g.n), '으로/로')).replace(`${wrong}가`, j(wrong, '이/가')),
        answer: NA(g.q),
        patterns: P([{ value: g.a, cause: 'condition', msg: `어떤 수까지만 구했어요. 어떤 수를 ${g.n}으로 나누어야 해요.`.replace(`${g.n}으로`, j(String(g.n), '으로/로')) }, { value: div(wrong, g.n * g.n) ? null : null, cause: 'calc', msg: '' }, ...sl(sid, g)], g.q),
        hints: ['먼저 잘못 계산한 식으로 어떤 수를 구해요.', `어떤 수 × ${g.n} = ${wrong} → 어떤 수 = ${wrong} ÷ ${g.n} = ${g.a}`, `바르게: ${g.a} ÷ ${g.n} = ${g.q}`],
        solution: [`어떤 수: ${wrong} ÷ ${g.n} = ${g.a}`, `바르게 계산한 몫: ${g.a} ÷ ${g.n} = ${g.q}`],
        key: `${sid}-wrongmul|${g.a}|${g.n}`,
        data: { want: g.q },
      };
    },
  }));
  // 3) □ 안에 들어갈 가장 작은(큰) 자연수 [2]
  kinds.push((sid) => A({
    id: `${sid}-natural`, sub: sid, tiers: [2], styleName: '□ 안에 들어갈 수 있는 자연수',
    build(r) {
      const g = gen(r, sid);
      if (!g || isInt(g.q)) return null;
      const lo = Math.floor(num(g.q)), small = r.chance(0.5) || lo < 1;
      const ans = small ? lo + 1 : lo;
      return {
        text: small ? `□ 안에 들어갈 수 있는 가장 작은 자연수를 구하세요.\n${g.a} ÷ ${g.n} < □` : `□ 안에 들어갈 수 있는 가장 큰 자연수를 구하세요.\n${g.a} ÷ ${g.n} > □`,
        answer: NA(ans),
        patterns: P([{ value: g.q, cause: 'condition', msg: '몫을 구한 다음, 조건에 맞는 자연수를 찾아야 해요.' }, { value: small ? lo : lo + 1, cause: 'concept', msg: small ? `${lo}${j(String(lo), '은/는').slice(String(lo).length)} ${g.q}보다 작아요.` : `${lo + 1}${j(String(lo + 1), '은/는').slice(String(lo + 1).length)} ${g.q}보다 커요.` }], ans),
        hints: [`먼저 ${g.a} ÷ ${g.n}을 계산해요.`.replace(`${g.n}을`, j(String(g.n), '을/를')), `${g.a} ÷ ${g.n} = ${g.q}`, small ? `${g.q}보다 큰 자연수 중 가장 작은 수: ${ans}` : `${g.q}보다 작은 자연수 중 가장 큰 수: ${ans}`],
        solution: [`${g.a} ÷ ${g.n} = ${g.q}`, small ? `${g.q} < □ → 가장 작은 자연수: ${ans}` : `${g.q} > □ → 가장 큰 자연수: ${ans}`],
        key: `${sid}-natural|${small}|${g.a}|${g.n}`,
        data: { want: ans },
      };
    },
  }));
  // 4) □ 안에 들어갈 수 있는 숫자의 개수 [3]
  kinds.push((sid) => A({
    id: `${sid}-digits`, sub: sid, tiers: [3], styleName: '□ 안에 들어갈 수 있는 수의 개수',
    build(r) {
      const g = gen(r, sid);
      if (!g || places(g.q) !== 2) return null;
      const Q = D.parse(g.q).n, I = Math.floor(Q / 100), last = r.int(0, 9);
      const less = r.chance(0.5);
      const ok = [];
      // 소수 첫째 자리가 0이면 일의 자리를 □로
      const ones = Math.floor(Q / 10) % 10 === 0 || I === 0 && false;
      const mid = r.int(0, 9);
      for (let k = 1; k <= 9; k++) { const v = ones ? (I >= 10 ? Math.floor(I / 10) * 1000 : 0) + k * 100 + mid * 10 + last : I * 100 + k * 10 + last; if (less ? Q < v : v < Q) ok.push(k); }
      if (ok.length < 1 || ok.length > 8) return null;
      const shown = ones ? `${I >= 10 ? Math.floor(I / 10) : ''}□.${mid}${last}` : `${I}.□${last}`;
      return {
        text: less ? `1부터 9까지의 자연수 중에서 □ 안에 들어갈 수 있는 수는 모두 몇 개인가요?\n${g.a} ÷ ${g.n} < ${shown}` : `1부터 9까지의 자연수 중에서 □ 안에 들어갈 수 있는 수는 모두 몇 개인가요?\n${shown} < ${g.a} ÷ ${g.n}`,
        answer: NA(ok.length, '개'),
        patterns: P([{ value: less ? ok.length + 1 : ok.length - 1, cause: 'calc', msg: `몫 ${g.q}의 소수 첫째 자리 숫자를 넣었을 때 정말 조건이 맞는지 확인해요.` }, { value: 9 - ok.length, cause: 'concept', msg: '부등호 방향을 확인해요. 조건에 맞지 않는 수를 세었어요.' }], ok.length),
        hints: [`${g.a} ÷ ${g.n} = ${g.q}`, less ? `${shown}${j('□', '이/가').slice(1)} ${g.q}보다 커야 해요.` : `${shown}${j('□', '이/가').slice(1)} ${g.q}보다 작아야 해요.`, `들어갈 수 있는 수: ${ok.join(', ')} → ${ok.length}개`],
        solution: [`${g.a} ÷ ${g.n} = ${g.q}`, `□ = ${ok.join(', ')}`, `모두: ${ok.length}개`],
        key: `${sid}-digits|${less}|${g.a}|${g.n}|${last}`,
        data: { want: ok.length },
      };
    },
  }));
  // 5) 간격 구하기 [2,3]
  kinds.push((sid) => A({
    id: `${sid}-gap`, sub: sid, tiers: [2, 3], styleName: '같은 간격 구하기',
    build(r) {
      const g = gen(r, sid, { n: r.int(3, 9) });
      if (!g) return null;
      const f = sid === 'u3s3' ? 0 : r.int(0, 3), k = g.n;
      const unit = sid === 'u3s3' ? 'm' : r.pick(['m', 'cm']);
      const L = g.a;
      let text, cnt, why;
      if (f === 0) { cnt = k + 1; text = `길이가 ${L} ${unit}인 선분 위에 처음부터 끝까지 같은 간격으로 점을 ${cnt}개 찍었어요. 점 사이의 간격은 몇 ${unit}인가요?`; why = `점 ${cnt}개 → 간격 ${k}개`; }
      else if (f === 1) { cnt = k + 1; text = `길이가 ${L} m인 곧게 뻗은 길의 한쪽에 처음부터 끝까지 같은 간격으로 나무 ${cnt}그루를 심으려고 해요. 나무 사이의 간격을 몇 m로 해야 하나요? (나무의 두께는 생각하지 않아요.)`; why = `나무 ${cnt}그루 → 간격 ${k}개`; }
      else if (f === 2) { cnt = 2 * (k + 1); text = `길이가 ${L} m인 곧게 뻗은 길의 양쪽에 같은 간격으로 나무 ${cnt}그루를 심으려고 해요. 길의 처음과 끝에도 나무를 심는다면 나무 사이의 간격을 몇 m로 해야 하나요? (나무의 두께는 생각하지 않아요.)`; why = `한쪽에 ${cnt} ÷ 2 = ${k + 1}그루 → 간격 ${k}개`; }
      else { cnt = k; text = `둘레가 ${L} m인 원 모양의 호수 둘레에 같은 간격으로 깃발 ${cnt}개를 꽂으려고 해요. 깃발 사이의 간격을 몇 m로 해야 하나요? (깃발의 두께는 생각하지 않아요.)`; why = `원 모양이라서 깃발 ${cnt}개 → 간격 ${k}개`; }
      const u = f === 0 ? unit : 'm';
      return {
        text,
        tiers: undefined,
        answer: NA(g.q, u),
        patterns: P([{ value: div(L, cnt), cause: 'concept', msg: f === 3 ? '' : `점(나무)의 수로 나누면 안 돼요. ${why}예요.` }, { value: f === 2 ? div(L, cnt - 1) : div(L, k - 1 || 1), cause: 'concept', msg: `간격의 수를 다시 세어 봐요. ${why}.` }, { value: f === 2 ? div(L, k + 1) : null, cause: 'condition', msg: '양쪽에 심으니 한쪽에는 절반만 심어요. 처음과 끝에도 심어서 간격은 나무 수보다 1 작아요.' }].filter((x) => x.msg), g.q),
        hints: [f === 3 ? '원 모양은 처음과 끝이 만나요. 간격의 수 = 깃발의 수예요.' : '처음부터 끝까지 심으면 간격의 수는 나무(점)의 수보다 1 작아요.', why, `${L} ÷ ${k} = ${g.q}`],
        solution: [why, `간격: ${L} ÷ ${k} = ${g.q}`],
        key: `${sid}-gap|${f}|${L}|${k}`,
        data: { want: g.q },
      };
    },
  }));
  // 6) 활용: 단위량 구해서 다시 곱하기 [2]
  const UNITQ = [
    { s: (g, m) => `일정한 빠르기로 ${g.n}분 동안 ${g.a} km를 가는 버스가 있어요. 이 버스가 ${m}분 동안 가는 거리는 몇 km인가요?`, one: '1분 동안 가는 거리', u: 'km' },
    { s: (g, m) => `휘발유 ${g.n} L로 ${g.a} km를 갈 수 있는 자동차가 있어요. 이 자동차가 휘발유 ${m} L로 갈 수 있는 거리는 몇 km인가요?`, one: '휘발유 1 L로 가는 거리', u: 'km' },
    { s: (g, m) => `양초가 일정한 빠르기로 ${g.n}분 동안 ${g.a} cm 탔어요. 이 양초가 ${m}분 동안 타는 길이는 몇 cm인가요?`, one: '1분 동안 타는 길이', u: 'cm' },
    { s: (g, m) => `똑같은 책 ${g.n}권의 무게가 ${g.a} kg이에요. 이 책 ${m}권의 무게는 몇 kg인가요?`, one: '책 1권의 무게', u: 'kg' },
  ];
  kinds.push((sid) => A({
    id: `${sid}-unitrate`, sub: sid, tiers: [2], styleName: '1만큼을 구해 활용하기',
    build(r) {
      const g = gen(r, sid, { amax: 200 });
      if (!g) return null;
      const m = r.int(2, 12);
      if (m === g.n) return null;
      const it = r.pick(sid === 'u3s3' ? UNITQ.slice(2) : UNITQ), ans = mul(g.q, m);
      return {
        text: it.s(g, m),
        answer: NA(ans, it.u),
        patterns: P([{ value: g.q, cause: 'condition', msg: `${it.one}까지만 구했어요. ${m}만큼을 구해요.` }, { value: mul(g.a, m), cause: 'concept', msg: `먼저 ${it.one}를 구한 다음 ${m}을 곱해요.`.replace(`${m}을`, j(String(m), '을/를')) }], ans),
        hints: [`먼저 ${it.one}를 구해요.`, `${it.one}: ${g.a} ÷ ${g.n} = ${g.q}(${it.u})`, `${g.q} × ${m} = ${ans}(${it.u})`],
        solution: [`${it.one}: ${g.a} ÷ ${g.n} = ${g.q}`, `구하는 양: ${g.q} × ${m} = ${ans}`],
        key: `${sid}-unitrate|${it.one}|${g.a}|${g.n}|${m}`,
        data: { want: ans },
      };
    },
  }));
  // 7) 몫의 크기 비교 [2]
  kinds.push((sid) => A({
    id: `${sid}-compare`, sub: sid, tiers: [2], styleName: '몫의 크기 비교하기',
    build(r) {
      const g1 = gen(r, sid, { small: true }), g2 = gen(r, sid, { small: true, big: true });
      if (!g1 || !g2 || g1.a === g2.a) return null;
      const c = cmp(g1.q, g2.q), ans = c > 0 ? '>' : c < 0 ? '<' : '=';
      if (ans === '=') return null;
      const other = ans === '>' ? '<' : '>';
      return {
        text: `몫의 크기를 비교하여 ○ 안에 >, =, < 중 알맞은 것을 고르세요.\n${g1.a} ÷ ${g1.n} ○ ${g2.a} ÷ ${g2.n}`,
        answer: { type: 'ineq', value: ans },
        patterns: [{ value: other, cause: 'calc', msg: `몫을 끝까지 계산해서 비교해요: ${g1.q}, ${g2.q}` }, { value: '=', cause: 'calc', msg: `두 몫은 ${g1.q}와 ${g2.q}로 달라요.` }],
        hints: [`${g1.a} ÷ ${g1.n}을 계산해요.`.replace(`${g1.n}을`, j(String(g1.n), '을/를')), `${g1.a} ÷ ${g1.n} = ${g1.q}, ${g2.a} ÷ ${g2.n} = ${g2.q}`, `${g1.q} ${ans} ${g2.q}`],
        solution: [`${g1.a} ÷ ${g1.n} = ${g1.q}`, `${g2.a} ÷ ${g2.n} = ${g2.q}`, `${g1.q} ${ans} ${g2.q}`],
        key: `${sid}-compare|${g1.a}|${g1.n}|${g2.a}|${g2.n}`,
        data: { ans },
      };
    },
  }));
  // 8) 정다각형의 둘레 → 한 변 [2]
  kinds.push((sid) => A({
    id: `${sid}-side`, sub: sid, tiers: [2], styleName: '둘레로 한 변의 길이 구하기',
    build(r) {
      const g = gen(r, sid, { n: r.int(3, 9) });
      if (!g) return null;
      const u = r.pick(['m', 'cm']);
      return {
        text: `둘레가 ${g.a} ${u}인 ${SHAPES[g.n]}의 한 변의 길이는 몇 ${u}인가요?`,
        answer: NA(g.q, u),
        patterns: P([{ value: div(g.a, 4) && g.n !== 4 ? div(g.a, 4) : null, cause: 'concept', msg: `${SHAPES[g.n]}의 변은 ${g.n}개예요.` }, ...sl(sid, g)], g.q),
        hints: [`${SHAPES[g.n]}은 변이 ${g.n}개이고 길이가 모두 같아요.`, `한 변 = 둘레 ÷ ${g.n}`, `${g.a} ÷ ${g.n} = ${g.q}`],
        solution: [`${SHAPES[g.n]}의 변: ${g.n}개`, `한 변: ${g.a} ÷ ${g.n} = ${g.q}`],
        key: `${sid}-side|${g.a}|${g.n}`,
        data: { want: g.q },
      };
    },
  }));
  // 9) 넓이로 길이 구하기 [2,3]
  kinds.push((sid) => A({
    id: `${sid}-area`, sub: sid, tiers: [2, 3], styleName: '넓이로 길이 구하기',
    build(r) {
      const g = gen(r, sid, { amax: 150 });
      if (!g) return null;
      const f = r.int(0, 2);
      let text, sol, pat;
      if (f === 0) { text = `넓이가 ${g.a} cm²인 직사각형의 가로가 ${g.n} cm예요. 세로는 몇 cm인가요?`; sol = [`세로 = 넓이 ÷ 가로`, `${g.a} ÷ ${g.n} = ${g.q}`]; pat = mul(g.a, g.n); }
      else if (f === 1) { text = `넓이가 ${g.a} cm²인 평행사변형의 밑변의 길이가 ${g.n} cm예요. 평행사변형의 높이는 몇 cm인가요?`; sol = [`높이 = 넓이 ÷ 밑변`, `${g.a} ÷ ${g.n} = ${g.q}`]; pat = mul(g.a, g.n); }
      else {
        const half = div(g.a, 2);
        if (!half) return null;
        text = `넓이가 ${half} cm²인 삼각형의 밑변의 길이가 ${g.n} cm예요. 삼각형의 높이는 몇 cm인가요?`;
        sol = [`(밑변) × (높이) ÷ 2 = 넓이 → 높이 = 넓이 × 2 ÷ 밑변`, `넓이 × 2: ${half} × 2 = ${g.a}`, `높이: ${g.a} ÷ ${g.n} = ${g.q}`];
        pat = div(half, g.n);
      }
      return {
        text,
        answer: NA(g.q, 'cm'),
        patterns: P([{ value: pat, cause: 'concept', msg: f === 2 ? '삼각형의 넓이는 (밑변) × (높이) ÷ 2예요. 넓이에 2를 곱한 다음 밑변으로 나누어요.' : '넓이를 아는 길이로 나누어야 해요.' }, ...sl(sid, g)], g.q),
        hints: [f === 2 ? '삼각형의 넓이 = (밑변) × (높이) ÷ 2' : f === 1 ? '평행사변형의 넓이 = (밑변) × (높이)' : '직사각형의 넓이 = (가로) × (세로)', sol[0], sol[sol.length - 1]],
        solution: sol,
        key: `${sid}-area|${f}|${g.a}|${g.n}`,
        data: { want: g.q },
      };
    },
  }));
  // 10) a ÷ n = □ ÷ m [3]
  kinds.push((sid) => A({
    id: `${sid}-equal`, sub: sid, tiers: [3], styleName: '몫이 같은 나눗셈식',
    build(r) {
      const g = gen(r, sid, { small: true });
      if (!g) return null;
      const m = r.int(2, 9);
      if (m === g.n) return null;
      const ans = mul(g.q, m);
      return {
        text: `□ 안에 알맞은 수를 구하세요.\n${g.a} ÷ ${g.n} = □ ÷ ${m}`,
        answer: NA(ans),
        patterns: P([{ value: g.q, cause: 'condition', msg: `왼쪽 몫만 구했어요. □ ÷ ${m} = ${g.q}이니 □ = ${g.q} × ${m}이에요.` }, { value: div(g.q, m), cause: 'concept', msg: '□ ÷ (수) = (몫)이면 □ = (몫) × (수)예요.' }, ...sl(sid, g).map((x) => ({ ...x, value: mul(x.value, m) }))], ans),
        hints: [`먼저 왼쪽을 계산해요: ${g.a} ÷ ${g.n} = ${g.q}`, `□ ÷ ${m} = ${g.q} → □ = ${g.q} × ${m}`, `□ = ${ans}`],
        solution: [`${g.a} ÷ ${g.n} = ${g.q}`, `□ = ${g.q} × ${m} = ${ans}`],
        key: `${sid}-equal|${g.a}|${g.n}|${m}`,
        data: { want: ans },
      };
    },
  }));
  // 11) 친구의 잘못된 계산 바로잡기 [2]
  kinds.push((sid) => A({
    id: `${sid}-fix`, sub: sid, tiers: [2], styleName: '잘못 계산한 곳 바르게 고치기',
    build(r) {
      const g = gen(r, sid, { small: true });
      if (!g) return null;
      const bad = sl(sid, g)[0];
      const wv = S(bad.value);
      if (wv === g.q) return null;
      const nm = who(r);
      return {
        text: `${j(nm, '이/가')} ${g.a} ÷ ${g.n}을 계산했더니 ${wv}가 나왔어요. 잘못 계산한 것을 바르게 계산한 몫을 구하세요.`.replace(`${g.n}을`, j(String(g.n), '을/를')).replace(`${wv}가`, j(wv, '이/가')),
        answer: NA(g.q),
        patterns: P([{ value: wv, cause: bad.cause, msg: `친구의 답을 그대로 썼어요. ${bad.msg}` }, { value: x10(g.q), cause: 'calc', msg: '몫의 소수점 위치를 확인해요.' }], g.q),
        hints: [`${wv} × ${g.n}을 계산하면 ${g.a}가 나오는지 확인해 봐요.`.replace(`${g.n}을`, j(String(g.n), '을/를')).replace(`${g.a}가`, j(g.a, '이/가')), bad.msg, `${g.a} ÷ ${g.n} = ${g.q}`],
        solution: [`${wv} × ${g.n} = ${mul(wv, g.n)} → ${g.a}${j(g.a, '와/과').slice(g.a.length)} 달라요.`, `바르게: ${g.a} ÷ ${g.n} = ${g.q}`],
        key: `${sid}-fix|${g.a}|${g.n}`,
        data: { want: g.q },
      };
    },
  }));
  // 12) 남은 것을 똑같이 나누기 [2]
  kinds.push((sid) => A({
    id: `${sid}-rest`, sub: sid, tiers: [2], styleName: '쓰고 남은 것을 똑같이 나누기',
    build(r) {
      const g = gen(r, sid, { amax: 150 });
      if (!g) return null;
      const used = dec(r.int(5, 99), r.pick([1, 2])), tot = add(g.a, used);
      const it = r.pick([{ w: '리본', u: 'm', eul: '를', act: '사용하고', thing: '도막으로 똑같이 잘랐어요. 한 도막은' }, { w: '물', u: 'L', eul: '를', act: '마시고', thing: '병에 똑같이 나누어 담았어요. 한 병에 담은 물은' }, { w: '밀가루', u: 'kg', eul: '을', act: '쓰고', thing: '봉지에 똑같이 나누어 담았어요. 한 봉지에 담은 밀가루는' }]);
      return {
        text: `${it.w} ${tot} ${it.u} 중에서 ${used} ${it.u}${it.eul} ${it.act}, 남은 ${it.w}를 ${g.n}${it.thing} 몇 ${it.u}인가요?`.replace(`${it.w}를`, j(it.w, '을/를')).replace(`${it.w}를`, j(it.w, '을/를')),
        answer: NA(g.q, it.u),
        patterns: P([{ value: div(tot, g.n), cause: 'condition', msg: `쓰고 남은 ${it.w}만 나누어요.` }, { value: g.a, cause: 'condition', msg: '남은 양이에요. 똑같이 나누어야 해요.' }], g.q),
        hints: [`먼저 남은 양을 구해요.`, `남은 양: ${tot} - ${used} = ${g.a}(${it.u})`, `${g.a} ÷ ${g.n} = ${g.q}(${it.u})`],
        solution: [`남은 양: ${tot} - ${used} = ${g.a}`, `하나: ${g.a} ÷ ${g.n} = ${g.q}`],
        key: `${sid}-rest|${tot}|${used}|${g.n}`,
        data: { want: g.q },
      };
    },
  }));
  // 13) 상자 무게 빼고 하나의 무게 [3]
  kinds.push((sid) => A({
    id: `${sid}-box`, sub: sid, tiers: [3], styleName: '빈 상자의 무게를 빼고 한 개의 무게',
    build(r) {
      const g = gen(r, sid, { amax: 60 });
      if (!g) return null;
      const box = dec(r.int(12, 95), 2), tot = add(g.a, box);
      const thing = r.pick(['통조림', '사과', '공', '비누']);
      return {
        text: `무게가 똑같은 ${thing} ${g.n}개를 빈 상자에 담아 무게를 재었더니 ${tot} kg이었어요. 빈 상자의 무게가 ${box} kg이면 ${thing} 한 개의 무게는 몇 kg인가요?`,
        answer: NA(g.q, 'kg'),
        patterns: P([{ value: div(tot, g.n), cause: 'condition', msg: '빈 상자의 무게를 먼저 빼야 해요.' }, { value: g.a, cause: 'condition', msg: `${thing} ${g.n}개의 무게예요. 한 개의 무게를 구해요.` }], g.q),
        hints: ['상자 무게를 빼면 물건만의 무게가 돼요.', `${thing} ${g.n}개: ${tot} - ${box} = ${g.a}(kg)`, `한 개: ${g.a} ÷ ${g.n} = ${g.q}(kg)`],
        solution: [`${thing} ${g.n}개: ${tot} - ${box} = ${g.a}`, `한 개: ${g.a} ÷ ${g.n} = ${g.q}`],
        key: `${sid}-box|${tot}|${box}|${g.n}`,
        data: { want: g.q },
      };
    },
  }));
  // 14) 두 자동차의 거리 [3]
  kinds.push((sid) => A({
    id: `${sid}-twocar`, sub: sid, tiers: [3], styleName: '두 자동차 사이의 거리',
    build(r) {
      const g1 = gen(r, sid, { amax: 60, qmax: 3 }), g2 = gen(r, sid, { amax: 60, qmax: 3 });
      if (!g1 || !g2 || g1.n === g2.n || cmp(g1.q, g2.q) === 0) return null;
      const t = r.int(2, 6), opp = r.chance(0.6);
      const big = cmp(g1.q, g2.q) > 0 ? g1 : g2, small = big === g1 ? g2 : g1;
      const per = opp ? add(g1.q, g2.q) : sub(big.q, small.q), ans = mul(per, t);
      return {
        text: `승용차는 ${g1.n}분 동안 ${g1.a} km, 트럭은 ${g2.n}분 동안 ${g2.a} km를 일정한 빠르기로 달려요. 두 자동차가 같은 곳에서 동시에 출발하여 ${opp ? '서로 반대 방향으로' : '같은 방향으로'} ${t}분 동안 달렸다면 두 자동차 사이의 거리는 몇 km인가요?`,
        answer: NA(ans, 'km'),
        patterns: P([{ value: opp ? mul(sub(big.q, small.q), t) : mul(add(g1.q, g2.q), t), cause: 'concept', msg: opp ? '반대 방향으로 가면 두 자동차가 간 거리를 더해요.' : '같은 방향으로 가면 두 자동차가 간 거리의 차가 사이의 거리예요.' }, { value: per, cause: 'condition', msg: `1분 동안의 거리예요. ${t}분 동안이에요.` }], ans),
        hints: ['먼저 두 자동차가 1분 동안 가는 거리를 각각 구해요.', `승용차: ${g1.a} ÷ ${g1.n} = ${g1.q}(km), 트럭: ${g2.a} ÷ ${g2.n} = ${g2.q}(km)`, opp ? `1분에 ${g1.q} + ${g2.q} = ${per}(km)씩 멀어져요 → × ${t}` : `1분에 ${big.q} - ${small.q} = ${per}(km)씩 멀어져요 → × ${t}`],
        solution: [`승용차 1분: ${g1.a} ÷ ${g1.n} = ${g1.q}`, `트럭 1분: ${g2.a} ÷ ${g2.n} = ${g2.q}`, opp ? `1분에 멀어지는 거리: ${g1.q} + ${g2.q} = ${per}` : `1분에 멀어지는 거리: ${big.q} - ${small.q} = ${per}`, `${t}분 뒤: ${per} × ${t} = ${ans}`],
        key: `${sid}-twocar|${opp}|${g1.a}|${g1.n}|${g2.a}|${g2.n}|${t}`,
        data: { want: ans },
      };
    },
  }));
  // 15) 같은 연료로 더 먼 거리 [3]
  kinds.push((sid) => A({
    id: `${sid}-better`, sub: sid, tiers: [3], styleName: '같은 연료로 더 멀리 가는 자동차',
    build(r) {
      const g1 = gen(r, sid, { amax: 200 }), g2 = gen(r, sid, { amax: 200 });
      if (!g1 || !g2 || g1.n === g2.n || cmp(g1.q, g2.q) === 0) return null;
      const ans = cmp(g1.q, g2.q) > 0 ? '가' : '나';
      const wrongPick = num(g1.a) > num(g2.a) ? '가' : '나';
      if (wrongPick === ans && r.chance(0.6)) return null;
      const opts = ['가', '나', '두 자동차가 같아요'].map((t) => ({ text: t, correct: t === ans, ...(t === ans ? {} : { pattern: { cause: 'concept', msg: `갈 수 있는 거리만 보면 안 돼요. 연료 1 L로 가는 거리를 비교해요: 가 ${g1.q} km, 나 ${g2.q} km` } }) }));
      return {
        text: `가와 나 두 자동차 중에서 같은 연료로 더 먼 거리를 갈 수 있는 자동차는 어느 것인가요?\n가: 연료 ${g1.n} L로 ${g1.a} km\n나: 연료 ${g2.n} L로 ${g2.a} km`,
        answer: { type: 'choice', options: opts, keepOrder: true },
        keepOrder: true,
        hints: ['연료 1 L로 갈 수 있는 거리를 비교해요.', `가: ${g1.a} ÷ ${g1.n} = ${g1.q}(km), 나: ${g2.a} ÷ ${g2.n} = ${g2.q}(km)`, `더 먼 거리: ${ans}`],
        solution: [`가: ${g1.a} ÷ ${g1.n} = ${g1.q}`, `나: ${g2.a} ÷ ${g2.n} = ${g2.q}`, `답: ${ans}`],
        key: `${sid}-better|${g1.a}|${g1.n}|${g2.a}|${g2.n}`,
        data: { ans },
      };
    },
  }));
  for (const sid of SUBS) for (const k of kinds) { const t = k(sid); if (sid === 'u3s3' && /-(twocar|better)$/.test(t.id)) continue; T_.push(t); }

  // 수 카드 (u3s2, u3s4, u3s6): 소단원 모양이 나올 때만
  T_.push(...['u3s2', 'u3s4', 'u3s6'].map((sid) => A({
    id: `${sid}-cards`, sub: sid, tiers: [3], styleName: '수 카드로 나눗셈식 만들기',
    build(r) {
      const cards = r.sample([2, 3, 4, 5, 6, 7, 8, 9], sid === 'u3s6' ? 3 : 4).sort((x, y) => x - y);
      let a, n, text, sol, pats;
      if (sid === 'u3s6') {
        const big = r.chance(0.6);
        if (big) { a = cards[2]; n = cards[0]; text = `수 카드 3장 중에서 2장을 골라 한 번씩 사용하여 몫이 가장 큰 나눗셈을 만들고, 그 몫을 소수로 나타내세요.`; }
        else { a = cards[0]; n = cards[2]; text = `수 카드 3장 중에서 2장을 골라 한 번씩 사용하여 몫이 가장 작은 나눗셈을 만들고, 그 몫을 소수로 나타내세요.`; }
        text += `\n수 카드: ${cards.join(', ')}`;
        const q = div(a, n);
        if (!q || cls(a, n) !== 'u3s6' && !(big ? false : cmp(q, 1) < 0)) return null;
        if (!q) return null;
        sol = [big ? '몫이 가장 크려면: (가장 큰 수) ÷ (가장 작은 수)' : '몫이 가장 작으려면: (가장 작은 수) ÷ (가장 큰 수)', `${a} ÷ ${n} = ${q}`];
        pats = [{ value: div(n, a), cause: 'concept', msg: big ? '큰 수를 작은 수로 나누어야 몫이 커요.' : '작은 수를 큰 수로 나누어야 몫이 작아요.' }, { value: div(cards[1], big ? cards[0] : cards[2]), cause: 'condition', msg: big ? '가장 큰 수를 나누어지는 수로 써요.' : '가장 작은 수를 나누어지는 수로 써요.' }];
        return { text, answer: NA(q), patterns: P(pats, q), hints: ['몫이 커지려면 나누어지는 수는 크게, 나누는 수는 작게 해요.', sol[0], sol[1]], solution: sol, key: `${sid}-cards|${big}|${cards.join('')}`, data: { want: q } };
      }
      // 4장으로 (소수 한 자리 수) ÷ (한 자리 수) 몫이 가장 크게
      const [c0, c1, c2, c3] = cards;
      a = dec(c3 * 100 + c2 * 10 + c1, 1); n = c0;
      const q = div(a, n);
      if (!q || cls(a, n) !== sid) return null;
      const wrongA = dec(c3 * 100 + c2 * 10 + c0, 1), wq = div(wrongA, c1);
      return {
        text: `수 카드 4장을 한 번씩 모두 사용하여 몫이 가장 큰 (소수 한 자리 수) ÷ (한 자리 수)를 만들고, 계산해 보세요.\n수 카드: ${cards.join(', ')}`,
        answer: NA(q),
        patterns: P([{ value: wq, cause: 'concept', msg: '나누는 수는 가장 작은 수로 해야 몫이 커요.' }, { value: x10(q), cause: 'calc', msg: '나누어지는 수는 소수 한 자리 수예요. 소수점 위치를 확인해요.' }], q),
        hints: ['몫이 가장 크려면 나누어지는 수는 가장 크게, 나누는 수는 가장 작게 해요.', `나누는 수: ${c0}, 나누어지는 수: 남은 카드로 가장 큰 소수 한 자리 수 ${a}`, `${a} ÷ ${n} = ${q}`],
        solution: [`나누는 수: 가장 작은 수 ${c0}`, `나누어지는 수: ${a}`, `${a} ÷ ${n} = ${q}`],
        key: `${sid}-cards|${cards.join('')}`,
        data: { want: q },
      };
    },
  })));
  // 4장으로 몫이 가장 작은 (세 자리 수) ÷ (한 자리 수) (u3s6)
  T_.push(A({
    id: 'u3s6-cards4', sub: 'u3s6', tiers: [3], styleName: '몫이 가장 작은 나눗셈 만들기',
    build(r) {
      const cards = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 4).sort((x, y) => x - y);
      const [c0, c1, c2, c3] = cards;
      const a = c0 * 100 + c1 * 10 + c2, n = c3, q = div(a, n);
      if (!q || isInt(q)) return null;
      const w1 = c3 * 100 + c2 * 10 + c1, w1q = div(w1, c0);
      const w2 = c1 * 100 + c2 * 10 + c3, w2q = div(w2, c0);
      return {
        text: `수 카드 4장을 한 번씩 모두 사용하여 몫이 가장 작은 (세 자리 수) ÷ (한 자리 수)를 만들고, 그 몫을 소수로 나타내세요.\n수 카드: ${cards.join(', ')}`,
        answer: NA(q),
        patterns: P([{ value: w1q, cause: 'concept', msg: '몫이 가장 작으려면 나누어지는 수는 가장 작게, 나누는 수는 가장 크게 해요.' }, { value: w2q, cause: 'concept', msg: '나누는 수는 가장 큰 수로 해야 몫이 작아요.' }, { value: Math.floor(a / n), cause: 'concept', msg: '나머지까지 소수로 나타내요.' }], q),
        hints: ['몫이 가장 작으려면 (가장 작은 세 자리 수) ÷ (가장 큰 한 자리 수)', `나누는 수: ${c3}, 나누어지는 수: ${a}`, `${a} ÷ ${n} = ${q}`],
        solution: [`나누는 수: 가장 큰 수 ${c3}`, `나누어지는 수: 남은 카드로 가장 작은 세 자리 수 ${a}`, `${a} ÷ ${n} = ${q}`],
        key: `u3s6-cards4|${cards.join('')}`,
        data: { want: q },
      };
    },
  }));
  // 몫이 1보다 큰 것 모두 고르기 (u3s3)
  T_.push(A({
    id: 'u3s3-over1', sub: 'u3s3', tiers: [1, 2], styleName: '몫이 1보다 큰 나눗셈 고르기',
    build(r) {
      const items = [];
      for (let t = 0; t < 60 && items.length < 6; t++) {
        const s = r.pick(['u3s2', 'u3s3', 'u3s3', 'u3s5', 'u3s4']);
        const g = gen(r, s, { small: true, qmax: 3 });
        if (!g || items.some((x) => x.a === g.a)) continue;
        items.push(g);
      }
      if (items.length < 6) return null;
      const big = items.filter((g) => cmp(g.q, 1) > 0);
      if (big.length < 1 || big.length > 4) return null;
      const opts = items.map((g) => { const yes = cmp(g.q, 1) > 0; return { text: `${g.a} ÷ ${g.n}`, correct: yes, ...(yes ? {} : { pattern: { cause: 'concept', msg: `${g.a}${j(g.a, '은/는').slice(g.a.length)} ${g.n}보다 작아서 몫이 1보다 작아요 (${g.q}).` } }) }; });
      return {
        text: '몫을 어림하여 몫이 1보다 큰 나눗셈을 모두 고르세요.',
        answer: { type: 'multi', options: opts },
        keepOrder: true,
        hints: ['계산하지 않아도 알 수 있어요. 나누어지는 수와 나누는 수를 비교해요.', '(나누어지는 수) > (나누는 수)이면 몫은 1보다 커요.', `1보다 큰 것: ${big.map((g) => `${g.a} ÷ ${g.n}`).join(', ')}`],
        solution: items.map((g) => `${g.a} ÷ ${g.n} = ${g.q} → 1보다 ${cmp(g.q, 1) > 0 ? '커요' : '작아요'}`),
        key: `u3s3-over1|${items.map((g) => g.a + '/' + g.n).join(',')}`,
        data: {},
      };
    },
    verify(p) { return p.answer.options.every((o) => { const [a, n] = o.text.split(' ÷ '); return o.correct === (cmp(div(a, Number(n)), 1) > 0); }); },
  }));
  // 세로셈 빈칸: 나누는 수 찾기 (u3s2, u3s5)
  for (const sid of ['u3s2', 'u3s5']) {
    T_.push(A({
      id: `${sid}-longdiv`, sub: sid, tiers: [3], styleName: '세로셈의 빈칸 채우기',
      build(r) {
        const n = r.int(12, 39), qi = r.int(1, 4), d1 = sid === 'u3s5' ? 0 : r.int(1, 9), d2 = sid === 'u3s5' ? r.int(1, 9) : 0;
        const Q = sid === 'u3s5' ? qi * 100 + d2 : qi * 10 + d1, s = sid === 'u3s5' ? 2 : 1;
        const a = mul(dec(Q, s), n), q = dec(Q, s);
        if (cls(a, n) !== sid) return null;
        const first = qi * n, lastP = (sid === 'u3s5' ? d2 : d1) * n;
        return {
          text: `나눗셈의 세로셈에서 몫이 ${q}이고, 몫의 자연수 부분 ${qi}와 나누는 수를 곱한 값이 ${first}, 마지막에 뺀 수가 ${j(String(lastP), '이에요/예요')}. 나누는 수와 나누어지는 수를 차례로 구할 때, 나누어지는 수는 얼마인가요?`.replace(`${qi}와`, j(String(qi), '와/과')),
          answer: NA(a),
          patterns: P([{ value: add(first, lastP), cause: 'concept', msg: '뺀 수끼리 더하면 안 돼요. 나누어지는 수 = 몫 × 나누는 수예요.' }, { value: mul(Q, n), cause: 'calc', msg: '몫의 소수점을 생각해서 곱해요.' }], a),
          hints: [`나누는 수: ${first} ÷ ${qi} = ${n}`, '나누어지는 수 = 몫 × 나누는 수', `${q} × ${n} = ${a}`],
          solution: [`나누는 수: ${first} ÷ ${qi} = ${n}`, `나누어지는 수: ${q} × ${n} = ${a}`],
          key: `${sid}-longdiv|${a}|${n}`,
          data: { want: a },
        };
      },
    }));
  }

  // ======================================================================
  // 🧩 사고력 (style B)
  // ======================================================================
  for (const sid of SUBS) {
    // 규칙 찾기
    T_.push(B({
      id: `${sid}-rule`, sub: sid, styleName: '규칙을 찾아 □ 구하기',
      build(r) {
        const g = gen(r, sid, { small: true });
        if (!g) return null;
        const big = mul(g.a, 10), bq = mul(g.q, 10), sm = div(g.a, 10), sq = div(g.q, 10);
        if (!sm || !sq || places(sq) > 3 || places(sm) > 3) return null;
        return {
          text: `규칙을 찾아 □ 안에 알맞은 수를 구하세요.\n${big} ÷ ${g.n} = ${bq}\n${g.a} ÷ ${g.n} = ${g.q}\n${sm} ÷ ${g.n} = □`,
          answer: NA(sq),
          patterns: P([{ value: g.q, cause: 'concept', msg: '나누어지는 수가 ⟪1/10⟫배가 되면 몫도 ⟪1/10⟫배가 돼요.' }, { value: mul(g.q, 100), cause: 'concept', msg: '나누어지는 수가 작아지면 몫도 작아져요.' }], sq),
          hints: ['위에서 아래로 나누어지는 수가 어떻게 바뀌는지 봐요.', '나누어지는 수가 ⟪1/10⟫배가 되면 몫도 ⟪1/10⟫배예요.', `${g.q}의 ⟪1/10⟫배 = ${sq}`],
          solution: [`나누어지는 수: ${g.a} → ${sm} (⟪1/10⟫배)`, `몫도 ⟪1/10⟫배: ${sq}`],
          key: `${sid}-rule|${g.a}|${g.n}`,
          data: { want: sq },
        };
      },
    }));
    // 약속 연산
    T_.push(B({
      id: `${sid}-promise`, sub: sid, styleName: '약속에 따라 계산하기',
      build(r) {
        const g = gen(r, sid, { small: true });
        if (!g) return null;
        const f = r.int(0, 1);
        const ga = f === 0 ? add(g.a, g.n) : g.a;
        const ans = f === 0 ? g.q : add(g.q, g.n);
        const rule = f === 0 ? '가 ◎ 나 = (가 - 나) ÷ 나' : '가 ◎ 나 = 가 ÷ 나 + 나';
        return {
          text: `기호 ◎를 다음과 같이 약속할 때, ${ga} ◎ ${g.n}의 값을 구하세요.\n${rule}`,
          answer: NA(ans),
          patterns: P(f === 0 ? [{ value: div(ga, g.n), cause: 'concept', msg: '약속대로 먼저 가에서 나를 빼요.' }, { value: sub(ga, g.n), cause: 'condition', msg: '뺀 다음 나로 나누어야 해요.' }] : [{ value: g.q, cause: 'condition', msg: '몫에 나를 더해야 해요.' }, { value: div(add(g.a, g.n), g.n), cause: 'concept', msg: '나눗셈을 먼저 하고 더해요.' }], ans),
          hints: ['가 자리에 앞의 수, 나 자리에 뒤의 수를 넣어요.', f === 0 ? `(${ga} - ${g.n}) ÷ ${g.n} = ${g.a} ÷ ${g.n}` : `${g.a} ÷ ${g.n} + ${g.n}`, f === 0 ? `${g.a} ÷ ${g.n} = ${g.q}` : `${g.q} + ${g.n} = ${ans}`],
          solution: f === 0 ? [`${ga} - ${g.n} = ${g.a}`, `${g.a} ÷ ${g.n} = ${g.q}`] : [`${g.a} ÷ ${g.n} = ${g.q}`, `${g.q} + ${g.n} = ${ans}`],
          key: `${sid}-promise|${f}|${g.a}|${g.n}`,
          data: { want: ans },
        };
      },
    }));
    // 나는 어떤 수일까요
    T_.push(B({
      id: `${sid}-whoami`, sub: sid, styleName: '나는 어떤 수일까요',
      build(r) {
        const g = gen(r, sid, { small: true });
        if (!g) return null;
        const k = r.int(2, 5), m = r.int(1, 9);
        const x = sub(mul(g.a, k), m);
        if (cmp(x, 0) <= 0) return null;
        return {
          text: `나는 어떤 수예요. 나에게 ${m}을 더한 다음 ${k}로 나누고, 다시 ${g.n}으로 나누면 ${g.q}가 돼요. 나는 얼마인가요?`.replace(`${m}을`, j(String(m), '을/를')).replace(`${k}로`, j(String(k), '으로/로')).replace(`${g.n}으로`, j(String(g.n), '으로/로')).replace(`${g.q}가`, j(g.q, '이/가')),
          answer: NA(x),
          patterns: P([{ value: mul(g.a, k), cause: 'condition', msg: `마지막에 ${m}을 빼야 해요.`.replace(`${m}을`, j(String(m), '을/를')) }, { value: add(mul(g.a, k), m), cause: 'concept', msg: '거꾸로 갈 때는 더한 것을 빼요.' }], x),
          hints: ['끝에서부터 거꾸로 계산해요. 나누었으면 곱하고, 더했으면 빼요.', `${g.q} × ${g.n} = ${g.a}, ${g.a} × ${k} = ${mul(g.a, k)}`, `${mul(g.a, k)} - ${m} = ${x}`],
          solution: [`${g.q} × ${g.n} = ${g.a}`, `${g.a} × ${k} = ${mul(g.a, k)}`, `나: ${mul(g.a, k)} - ${m} = ${x}`],
          key: `${sid}-whoami|${g.a}|${g.n}|${k}|${m}`,
          data: { want: x },
        };
      },
    }));
    // 몫의 소수점 위치 판단 (O/X와 이유)
    if (C.oxWhy) {
      T_.push(C.oxWhy({
        id: `${sid}-ox`, unit: 3, sub: sid,
        gen(r) {
          const g = gen(r, sid, { small: true });
          if (!g) return null;
          const f = r.int(0, 2);
          if (f === 0) {
            const t = cmp(g.q, 1) > 0;
            return { statement: `${g.a} ÷ ${g.n}의 몫은 1보다 커요.`, truth: t, why: t ? `${g.a}${j(g.a, '이/가').slice(g.a.length)} ${g.n}보다 크기 때문이에요.` : `${g.a}${j(g.a, '이/가').slice(g.a.length)} ${g.n}보다 작기 때문이에요.`, wrong: ['나누는 수가 자연수이기 때문이에요.', '나누어지는 수가 소수이기 때문이에요.'], key: `${f}|${g.a}|${g.n}` };
          }
          if (f === 1) {
            const t = places(g.q) >= 2 && tenths(g.q) === 0;
            return { statement: `${g.a} ÷ ${g.n}의 몫의 소수 첫째 자리 숫자는 0이에요.`, truth: t, why: t ? `몫이 ${g.q}이기 때문이에요.` : `몫이 ${g.q}이고, 소수 첫째 자리 숫자는 ${tenths(g.q)}이기 때문이에요.`, wrong: ['나누어지는 수의 소수 첫째 자리 숫자를 보면 되기 때문이에요.', '나누는 수가 한 자리 수이기 때문이에요.'], key: `${f}|${g.a}|${g.n}` };
          }
          const wq = x10(g.q);
          return { statement: `${g.a} ÷ ${g.n} = ${wq}예요.`.replace(`${wq}예요`, j(wq, '이에요/예요')), truth: false, why: `${wq} × ${g.n} = ${mul(wq, g.n)}${j(mul(wq, g.n), '이라서/라서').slice(mul(wq, g.n).length)} 맞지 않아요. 몫은 ${g.q}예요.`.replace(`${g.q}예요`, j(g.q, '이에요/예요')), wrong: ['나누는 수가 작으면 몫이 커지기 때문이에요.', '몫은 나누어지는 수보다 항상 크기 때문이에요.'], key: `${f}|${g.a}|${g.n}` };
        },
      }));
    }
  }

  // ======================================================================
  // 🏔️ 최상위 (소단원마다 6유형, 대표 문제 + 변형 5)
  // ======================================================================
  const tops = [];
  // T1 두 번 잘못 계산
  tops.push((sid) => TOP({
    id: `${sid}-top-twowrong`, sub: sid, styleName: '최상위: 두 번 잘못 계산한 식 바로잡기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const g = gen(r, sid);
      if (!g) return null;
      const m = r.int(2, 30);
      if (f === 0) {
        const wrong = sub(mul(g.a, g.n), m);
        if (cmp(wrong, 0) <= 0) return null;
        const ans = add(g.q, m);
        return {
          text: `어떤 수를 ${g.n}으로 나눈 다음 ${m}을 더해야 할 것을 잘못하여 ${g.n}을 곱한 다음 ${m}을 뺐더니 ${wrong}가 되었어요. 바르게 계산한 값을 구하세요.`.replace(`${g.n}으로`, j(String(g.n), '으로/로')).replace(`${m}을`, j(String(m), '을/를')).replace(`${g.n}을`, j(String(g.n), '을/를')).replace(`${m}을`, j(String(m), '을/를')).replace(`${wrong}가`, j(wrong, '이/가')),
          answer: NA(ans),
          patterns: P([{ value: g.q, cause: 'condition', msg: `마지막에 ${m}을 더해야 해요.`.replace(`${m}을`, j(String(m), '을/를')) }, { value: g.a, cause: 'condition', msg: '어떤 수까지만 구했어요.' }, { value: add(div(sub(mul(g.a, g.n), m), g.n) || '0', 0), cause: 'concept', msg: '거꾸로 갈 때는 뺀 것을 먼저 더해요.' }], ans),
          hints: ['잘못 계산한 식을 거꾸로 풀어 어떤 수를 먼저 구해요.', `어떤 수 × ${g.n} - ${m} = ${wrong} → 어떤 수 × ${g.n} = ${add(wrong, m)}`, `어떤 수 = ${g.a} → 바르게: ${g.a} ÷ ${g.n} + ${m}`],
          solution: [`어떤 수 × ${g.n} = ${wrong} + ${m} = ${add(wrong, m)}`, `어떤 수 = ${add(wrong, m)} ÷ ${g.n} = ${g.a}`, `바르게: ${g.a} ÷ ${g.n} = ${g.q}`, `${g.q} + ${m} = ${ans}`],
          key: `${sid}-top-twowrong|0|${g.a}|${g.n}|${m}`,
          data: { want: ans },
        };
      }
      // 나누어야 할 것을 곱하고, 바른 몫과 잘못된 값의 차
      const wrong = mul(g.a, g.n), ans = sub(wrong, g.q);
      return {
        text: `어떤 수를 ${g.n}으로 나누어야 할 것을 잘못하여 곱했더니 ${wrong}가 되었어요. 잘못 계산한 값과 바르게 계산한 값의 차를 구하세요.`.replace(`${g.n}으로`, j(String(g.n), '으로/로')).replace(`${wrong}가`, j(wrong, '이/가')),
        answer: NA(ans),
        patterns: P([{ value: g.q, cause: 'condition', msg: '바른 몫까지만 구했어요. 두 값의 차를 구해요.' }, { value: sub(wrong, g.a), cause: 'condition', msg: '어떤 수가 아니라 바르게 계산한 몫과의 차예요.' }], ans),
        hints: [`어떤 수: ${wrong} ÷ ${g.n} = ${g.a}`, `바르게 계산한 값: ${g.a} ÷ ${g.n} = ${g.q}`, `차: ${wrong} - ${g.q} = ${ans}`],
        solution: [`어떤 수: ${wrong} ÷ ${g.n} = ${g.a}`, `바르게 계산한 값: ${g.a} ÷ ${g.n} = ${g.q}`, `차: ${wrong} - ${g.q} = ${ans}`],
        key: `${sid}-top-twowrong|1|${g.a}|${g.n}`,
        data: { want: ans },
      };
    },
  }));
  // T2 간격 심화
  tops.push((sid) => TOP({
    id: `${sid}-top-trees`, sub: sid, styleName: '최상위: 길 양쪽에 심는 나무의 간격',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const g = gen(r, sid, { n: r.int(4, 19) });
      if (!g) return null;
      const k = g.n;
      if (f === 0) {
        const tot = 2 * (k + 1);
        return {
          text: `길이가 ${g.a} m인 곧게 뻗은 길의 양쪽에 같은 간격으로 나무 ${tot}그루를 심으려고 해요. 길의 처음과 끝에도 나무를 심는다면 나무 사이의 간격을 몇 m로 해야 하나요? (나무의 두께는 생각하지 않아요.)`,
          answer: NA(g.q, 'm'),
          patterns: P([{ value: div(g.a, tot), cause: 'concept', msg: '나무의 수로 나누면 안 돼요. 한쪽의 간격 수로 나누어요.' }, { value: div(g.a, tot - 1), cause: 'condition', msg: '양쪽에 심으니 한쪽에는 절반만 심어요.' }, { value: div(g.a, k + 1), cause: 'concept', msg: '처음과 끝에 심으면 간격의 수는 나무의 수보다 1 작아요.' }], g.q),
          hints: [`한쪽에 심는 나무: ${tot} ÷ 2 = ${k + 1}(그루)`, `한쪽의 간격: ${k + 1} - 1 = ${k}(개)`, `간격: ${g.a} ÷ ${k} = ${g.q}(m)`],
          solution: [`한쪽에 심는 나무: ${tot} ÷ 2 = ${k + 1}`, `간격의 수: ${k + 1} - 1 = ${k}`, `간격: ${g.a} ÷ ${k} = ${g.q}`],
          key: `${sid}-top-trees|0|${g.a}|${k}`,
          data: { want: g.q },
        };
      }
      // 처음과 끝에는 심지 않고 양쪽에
      const per = k - 1, tot = 2 * per;
      if (per < 2) return null;
      return {
        text: `길이가 ${g.a} m인 곧게 뻗은 길의 양쪽에 같은 간격으로 가로등 ${tot}개를 세우려고 해요. 길의 처음과 끝에는 가로등을 세우지 않는다면 가로등 사이의 간격을 몇 m로 해야 하나요? (가로등의 두께는 생각하지 않아요.)`,
        answer: NA(g.q, 'm'),
        patterns: P([{ value: div(g.a, per), cause: 'concept', msg: '처음과 끝에 세우지 않으면 간격의 수는 가로등의 수보다 1 커요.' }, { value: div(g.a, per - 1), cause: 'concept', msg: '처음과 끝에 세우지 않으면 간격의 수는 가로등의 수보다 1 커요.' }, { value: div(g.a, tot + 1), cause: 'condition', msg: '양쪽에 세우니 한쪽에는 절반만 세워요.' }], g.q),
        hints: [`한쪽에 세우는 가로등: ${tot} ÷ 2 = ${per}(개)`, `처음과 끝에 세우지 않으니 간격: ${per} + 1 = ${k}(개)`, `간격: ${g.a} ÷ ${k} = ${g.q}(m)`],
        solution: [`한쪽 가로등: ${tot} ÷ 2 = ${per}`, `간격의 수: ${per} + 1 = ${k}`, `간격: ${g.a} ÷ ${k} = ${g.q}`],
        key: `${sid}-top-trees|1|${g.a}|${k}`,
        data: { want: g.q },
      };
    },
  }));
  // T3 연못 둘레 두 사람
  tops.push((sid) => TOP({
    id: `${sid}-top-walk`, sub: sid, styleName: '최상위: 원 모양의 길에서 만나기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const g1 = gen(r, sid, { amax: 40 }), g2 = gen(r, sid, { amax: 40 });
      if (!g1 || !g2 || g1.n === g2.n || cmp(g1.q, g2.q) === 0) return null;
      const [a, b] = r.sample(W.names, 2), bot = sid === 'u3s3' ? '달팽이' : '로봇';
      const per = add(g1.q, g2.q), t = r.int(3, 12);
      if (f === 0) {
        const L = mul(per, t);
        return {
          text: `둘레가 ${L} m인 원 모양의 길이 있어요. ${a}의 ${j(bot, '은/는')} ${g1.n}분 동안 ${g1.a} m, ${b}의 ${j(bot, '은/는')} ${g2.n}분 동안 ${g2.a} m를 일정한 빠르기로 움직여요. 두 ${j(bot, '이/가')} 같은 곳에서 동시에 출발하여 길을 따라 서로 반대 방향으로 움직이면 몇 분 뒤에 처음으로 만나나요?`,
          answer: NA(t, '분'),
          patterns: P([{ value: div(L, g1.q), cause: 'condition', msg: `두 ${j(bot, '이/가')} 함께 움직여서 만나요. 1분 동안 두 ${j(bot, '이/가')} 움직이는 거리를 더해요.` }, { value: mul(t, 2), cause: 'calc', msg: `1분 동안 두 ${j(bot, '이/가')} 움직이는 거리의 합으로 둘레를 나누어요.` }], t),
          hints: [`1분 동안: ${a}의 ${bot} ${g1.a} ÷ ${g1.n} = ${g1.q}(m), ${b}의 ${bot} ${g2.a} ÷ ${g2.n} = ${g2.q}(m)`, `1분 동안 두 ${j(bot, '이/가')} 움직이는 거리의 합: ${g1.q} + ${g2.q} = ${per}(m)`, `만나는 시간: ${L} ÷ ${per} = ${t}(분)`],
          solution: [`${a}의 ${bot} 1분: ${g1.a} ÷ ${g1.n} = ${g1.q}`, `${b}의 ${bot} 1분: ${g2.a} ÷ ${g2.n} = ${g2.q}`, `1분 동안 합: ${g1.q} + ${g2.q} = ${per}`, `만나는 시간: ${L} ÷ ${per} = ${t}`],
          key: `${sid}-top-walk|0|${g1.a}|${g1.n}|${g2.a}|${g2.n}|${t}`,
          data: { want: t },
        };
      }
      const big = cmp(g1.q, g2.q) > 0 ? g1 : g2, small = big === g1 ? g2 : g1;
      const gap = sub(big.q, small.q), ans = mul(gap, t);
      return {
        text: `${a}의 ${j(bot, '은/는')} ${big.n}분 동안 ${big.a} m, ${b}의 ${j(bot, '은/는')} ${small.n}분 동안 ${small.a} m를 일정한 빠르기로 움직여요. 두 ${j(bot, '이/가')} 같은 곳에서 동시에 출발하여 같은 방향으로 ${t}분 동안 움직이면 두 ${bot} 사이의 거리는 몇 m인가요?`,
        answer: NA(ans, 'm'),
        patterns: P([{ value: mul(add(big.q, small.q), t), cause: 'concept', msg: `같은 방향으로 움직이면 두 ${j(bot, '이/가')} 간 거리의 차가 사이의 거리예요.` }, { value: gap, cause: 'condition', msg: `1분 동안 벌어지는 거리예요. ${t}분 동안이에요.` }], ans),
        hints: [`1분 동안: ${a}의 ${bot} ${big.a} ÷ ${big.n} = ${big.q}(m), ${b}의 ${bot} ${small.a} ÷ ${small.n} = ${small.q}(m)`, `1분에 벌어지는 거리: ${big.q} - ${small.q} = ${gap}(m)`, `${t}분 뒤: ${gap} × ${t} = ${ans}(m)`],
        solution: [`${a}의 ${bot} 1분: ${big.a} ÷ ${big.n} = ${big.q}`, `${b}의 ${bot} 1분: ${small.a} ÷ ${small.n} = ${small.q}`, `1분에 벌어지는 거리: ${big.q} - ${small.q} = ${gap}`, `${t}분 뒤: ${gap} × ${t} = ${ans}`],
        key: `${sid}-top-walk|1|${g1.a}|${g1.n}|${g2.a}|${g2.n}|${t}`,
        data: { want: ans },
      };
    },
  }));
  // T4 연비와 기름값
  tops.push((sid) => TOP({
    id: `${sid}-top-fuel`, sub: sid, styleName: '최상위: 연료로 갈 수 있는 거리와 값',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const g = gen(r, sid, { amax: 250 });
      if (!g) return null;
      const m = r.int(3, 30), price = r.pick([1500, 1600, 1700, 1800, 1900, 2000]);
      const D2 = mul(g.q, m);
      if (f === 0) {
        const ans = m * price;
        return {
          text: `휘발유 ${g.n} L로 ${g.a} km를 갈 수 있는 자동차가 있어요. 이 자동차로 ${D2} km를 가려면 휘발유 값은 얼마가 드나요? (휘발유 1 L의 값은 ${price.toLocaleString('ko-KR')}원이에요.)`,
          answer: NA(ans, '원'),
          patterns: P([{ value: m, cause: 'condition', msg: '필요한 휘발유의 양이에요. 값을 구해요.' }, { value: g.n * price, cause: 'concept', msg: `${D2} km를 가는 데 필요한 휘발유를 먼저 구해요.` }], ans),
          hints: [`휘발유 1 L로 가는 거리: ${g.a} ÷ ${g.n} = ${g.q}(km)`, `필요한 휘발유: ${D2} ÷ ${g.q} = ${m}(L)`, `값: ${price} × ${m} = ${ans}(원)`],
          solution: [`1 L로 가는 거리: ${g.a} ÷ ${g.n} = ${g.q}`, `필요한 휘발유: ${D2} ÷ ${g.q} = ${m}`, `값: ${price} × ${m} = ${ans}`],
          key: `${sid}-top-fuel|0|${g.a}|${g.n}|${m}|${price}`,
          data: { want: ans },
        };
      }
      const money = m * price;
      return {
        text: `휘발유 ${g.n} L로 ${g.a} km를 갈 수 있는 자동차가 있어요. 휘발유 1 L의 값이 ${price.toLocaleString('ko-KR')}원일 때, ${money.toLocaleString('ko-KR')}원어치 휘발유를 넣으면 몇 km를 갈 수 있나요?`,
        answer: NA(D2, 'km'),
        patterns: P([{ value: m, cause: 'condition', msg: '넣은 휘발유의 양이에요. 갈 수 있는 거리를 구해요.' }, { value: mul(g.a, m), cause: 'concept', msg: `먼저 1 L로 가는 거리를 구해요.` }], D2),
        hints: [`넣은 휘발유: ${money} ÷ ${price} = ${m}(L)`, `1 L로 가는 거리: ${g.a} ÷ ${g.n} = ${g.q}(km)`, `갈 수 있는 거리: ${g.q} × ${m} = ${D2}(km)`],
        solution: [`넣은 휘발유: ${money} ÷ ${price} = ${m}`, `1 L로 가는 거리: ${g.a} ÷ ${g.n} = ${g.q}`, `거리: ${g.q} × ${m} = ${D2}`],
        key: `${sid}-top-fuel|1|${g.a}|${g.n}|${m}|${price}`,
        data: { want: D2 },
      };
    },
  }));
  // T5 색 테이프 이어 붙이기
  tops.push((sid) => TOP({
    id: `${sid}-top-tape`, sub: sid, styleName: '최상위: 겹쳐 이어 붙인 색 테이프',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const g = gen(r, sid, { n: r.int(3, 9), amax: 200 });
      if (!g) return null;
      const k = g.n, tu = cmp(g.q, 1) < 0 ? 'm' : 'cm', ov = tu === 'm' ? dec(r.int(1, 15), 2) : dec(r.int(2, 30), 1);
      const tot = sub(g.a, mul(ov, k - 1));
      if (cmp(tot, 0) <= 0 || cmp(g.q, mul(ov, 2)) <= 0) return null;
      if (f === 0) {
        return {
          text: `길이가 같은 색 테이프 ${k}장을 ${ov} ${tu}씩 겹쳐서 한 줄로 이어 붙였더니 전체 길이가 ${tot} ${tu}가 되었어요. 색 테이프 한 장의 길이는 몇 ${tu}인가요?`,
          answer: NA(g.q, tu),
          patterns: P([{ value: div(tot, k), cause: 'condition', msg: '겹쳐진 부분의 길이를 먼저 더해야 해요.' }, { value: div(add(tot, mul(ov, k)), k), cause: 'concept', msg: `${k}장을 이으면 겹쳐진 곳은 ${k - 1}군데예요.` }], g.q),
          hints: [`겹쳐진 곳: ${k} - 1 = ${k - 1}(군데)`, `겹친 길이의 합: ${ov} × ${k - 1} = ${mul(ov, k - 1)}(${tu}) → 색 테이프 ${k}장: ${tot} + ${mul(ov, k - 1)} = ${g.a}(${tu})`, `한 장: ${g.a} ÷ ${k} = ${g.q}(${tu})`],
          solution: [`겹쳐진 곳: ${k} - 1 = ${k - 1}`, `겹친 길이의 합: ${ov} × ${k - 1} = ${mul(ov, k - 1)}`, `${k}장의 길이: ${tot} + ${mul(ov, k - 1)} = ${g.a}`, `한 장: ${g.a} ÷ ${k} = ${g.q}`],
          key: `${sid}-top-tape|0|${g.a}|${k}|${ov}`,
          data: { want: g.q },
        };
      }
      // 한 장을 구한 다음 더 이었을 때 전체 길이
      const k2 = k + r.int(2, 4), tot2 = sub(mul(g.q, k2), mul(ov, k2 - 1));
      return {
        text: `길이가 같은 색 테이프 ${k}장을 ${ov} ${tu}씩 겹쳐서 이어 붙였더니 전체 길이가 ${tot} ${tu}였어요. 같은 색 테이프 ${k2}장을 같은 방법으로 이어 붙이면 전체 길이는 몇 ${tu}인가요?`,
        answer: NA(tot2, tu),
        patterns: P([{ value: mul(g.q, k2), cause: 'condition', msg: '겹쳐진 부분을 빼야 해요.' }, { value: g.q, cause: 'condition', msg: '한 장의 길이까지만 구했어요.' }], tot2),
        hints: [`${k}장의 길이: ${tot} + ${ov} × ${k - 1} = ${g.a}(${tu}) → 한 장: ${g.a} ÷ ${k} = ${g.q}(${tu})`, `${k2}장의 길이 합: ${g.q} × ${k2} = ${mul(g.q, k2)}(${tu}), 겹친 곳 ${k2 - 1}군데`, `전체: ${mul(g.q, k2)} - ${ov} × ${k2 - 1} = ${tot2}(${tu})`],
        solution: [`${k}장의 길이: ${tot} + ${mul(ov, k - 1)} = ${g.a}`, `한 장: ${g.a} ÷ ${k} = ${g.q}`, `${k2}장의 길이 합: ${g.q} × ${k2} = ${mul(g.q, k2)}`, `전체: ${mul(g.q, k2)} - ${mul(ov, k2 - 1)} = ${tot2}`],
        key: `${sid}-top-tape|1|${g.a}|${k}|${ov}|${k2}`,
        data: { want: tot2 },
      };
    },
  }));
  // T6 두 상자 무게로 빈 상자
  tops.push((sid) => TOP({
    id: `${sid}-top-box2`, sub: sid, styleName: '최상위: 두 번 잰 무게로 빈 상자의 무게',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const g = gen(r, sid, { amax: 40, n: r.int(2, 6) });
      if (!g) return null;
      const m = r.int(2, 8), n1 = m + g.n, box = dec(r.int(15, 95), 2);
      const w2 = add(box, mul(g.q, m)), w1 = add(w2, g.a);
      const thing = r.pick(['책', '통조림', '음료수', '공']);
      const ans = f === 0 ? box : mul(g.q, n1 + m);
      return {
        text: `상자에 무게가 똑같은 ${thing} ${n1}개를 넣고 무게를 재었더니 ${w1} kg이었어요. ${thing} ${g.n}개를 꺼내고 다시 재었더니 ${w2} kg이었어요. ${f === 0 ? '빈 상자의 무게는 몇 kg인가요?' : `${thing} ${n1 + m}개만의 무게는 몇 kg인가요?`}`,
        answer: NA(ans, 'kg'),
        patterns: P(f === 0 ? [{ value: g.q, cause: 'condition', msg: `${thing} 한 개의 무게예요. 빈 상자의 무게를 구해요.` }, { value: sub(w2, g.a) === box ? null : cmp(w2, g.a) > 0 ? sub(w2, g.a) : null, cause: 'concept', msg: `남은 ${thing}은 ${m}개예요. 한 개의 무게를 먼저 구해요.` }] : [{ value: mul(g.q, n1), cause: 'condition', msg: `${n1 + m}개의 무게를 구해요.` }, { value: g.q, cause: 'condition', msg: '한 개의 무게까지만 구했어요.' }], ans),
        hints: [`꺼낸 ${thing} ${g.n}개의 무게: ${w1} - ${w2} = ${g.a}(kg)`, `한 개: ${g.a} ÷ ${g.n} = ${g.q}(kg)`, f === 0 ? `남은 ${m}개: ${g.q} × ${m} = ${mul(g.q, m)} → 빈 상자: ${w2} - ${mul(g.q, m)} = ${box}(kg)` : `${n1 + m}개: ${g.q} × ${n1 + m} = ${ans}(kg)`],
        solution: f === 0 ? [`꺼낸 ${g.n}개: ${w1} - ${w2} = ${g.a}`, `한 개: ${g.a} ÷ ${g.n} = ${g.q}`, `남은 ${m}개: ${g.q} × ${m} = ${mul(g.q, m)}`, `빈 상자: ${w2} - ${mul(g.q, m)} = ${box}`] : [`꺼낸 ${g.n}개: ${w1} - ${w2} = ${g.a}`, `한 개: ${g.a} ÷ ${g.n} = ${g.q}`, `${n1 + m}개: ${g.q} × ${n1 + m} = ${ans}`],
        key: `${sid}-top-box2|${f}|${g.a}|${g.n}|${m}|${box}`,
        data: { want: ans },
      };
    },
  }));
  // T7 두 몫 사이에 들어갈 수
  tops.push((sid) => TOP({
    id: `${sid}-top-between`, sub: sid, styleName: '최상위: 두 몫 사이에 들어갈 수',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const g1 = gen(r, sid, { small: true }), g2 = gen(r, sid, { small: true });
      if (!g1 || !g2 || cmp(g1.q, g2.q) >= 0) return null;
      const lo = num(g1.q), hi = num(g2.q);
      if (hi - lo > 1.2 || hi - lo < 0.05) return null;
      const I = Math.floor(lo), last = r.int(1, 9);
      if (Math.floor(hi) !== I) return null;
      const ok = [];
      for (let k = 0; k <= 9; k++) { const x = I + k / 10 + last / 100; if (x > lo + 1e-9 && x < hi - 1e-9) ok.push(k); }
      if (ok.length < 1 || ok.length > 7) return null;
      const shown = `${I}.□${last}`, sum = ok.reduce((a, b) => a + b, 0);
      if (f === 1 && sum === 0) return null;
      const ans = f === 0 ? ok.length : sum;
      return {
        text: `0부터 9까지의 수 중에서 □ 안에 들어갈 수 있는 수${f === 0 ? '는 모두 몇 개인가요?' : '를 모두 더하면 얼마인가요?'}\n${g1.a} ÷ ${g1.n} < ${shown} < ${g2.a} ÷ ${g2.n}`,
        answer: NA(ans, f === 0 ? '개' : ''),
        patterns: P(f === 0 ? [{ value: ok.length + 1, cause: 'calc', msg: '끝에 있는 수를 넣어 정말 조건에 맞는지 확인해요.' }, { value: ok.length > 1 ? ok.length - 1 : null, cause: 'calc', msg: '빠뜨린 수가 없는지 0부터 차례로 넣어 봐요.' }] : [{ value: ok.length, cause: 'condition', msg: '개수가 아니라 들어갈 수의 합을 구해요.' }], ans),
        hints: [`두 몫을 먼저 구해요: ${g1.a} ÷ ${g1.n} = ${g1.q}, ${g2.a} ÷ ${g2.n} = ${g2.q}`, `${g1.q} < ${shown} < ${g2.q}에 0부터 9까지 차례로 넣어 봐요.`, `들어갈 수: ${ok.join(', ')}`],
        solution: [`${g1.a} ÷ ${g1.n} = ${g1.q}`, `${g2.a} ÷ ${g2.n} = ${g2.q}`, `□에 들어갈 수: ${ok.join(', ')}`, f === 0 ? `개수: ${ans}` : `합: ${ok.join(' + ')} = ${ans}`],
        key: `${sid}-top-between|${f}|${g1.a}|${g1.n}|${g2.a}|${g2.n}|${last}`,
        data: { want: ans },
      };
    },
  }));
  // T8 (u3s3 전용) 수 카드로 몫이 가장 작은 나눗셈
  const topSmallCards = TOP({
    id: 'u3s3-top-cards', sub: 'u3s3', styleName: '최상위: 수 카드로 몫이 가장 작은 나눗셈',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const cards = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 4).sort((x, y) => x - y);
      const [c0, c1, c2, c3] = cards;
      let a, n, wa, wn;
      if (f === 0) { a = dec(c0 * 100 + c1 * 10 + c2, 2); n = c3; wa = dec(c3 * 100 + c2 * 10 + c1, 2); wn = c0; }
      else { a = dec(c1 * 100 + c0 * 10 + c2, 2); n = c3; wa = dec(c0 * 100 + c1 * 10 + c2, 2); wn = c3; }
      const q = div(a, n);
      if (!q || cmp(q, 1) >= 0) return null;
      // f 1: 가장 작은 몫 다음으로 작은 몫 (나누어지는 수가 두 번째로 작은 수)
      if (f === 1) a = dec(c0 * 100 + c2 * 10 + c1, 2); // 두 번째로 작은 소수 두 자리 수
      const qq = div(a, n);
      if (!qq || cmp(qq, 1) >= 0) return null;
      const wq = div(wa, wn);
      return {
        text: `수 카드 4장을 한 번씩 모두 사용하여 (소수 두 자리 수) ÷ (한 자리 수)를 만들려고 해요. ${f === 0 ? '몫이 가장 작을 때의 몫을' : '나누는 수를 가장 크게 하고, 나누어지는 수를 두 번째로 작게 만들었을 때의 몫을'} 구하세요.\n수 카드: ${cards.join(', ')}`,
        answer: NA(qq),
        patterns: P([{ value: wq, cause: 'concept', msg: f === 0 ? '몫이 가장 작으려면 나누어지는 수는 가장 작게, 나누는 수는 가장 크게 해요.' : '두 번째로 작은 소수 두 자리 수를 다시 찾아봐요.' }, { value: x10(qq), cause: 'calc', msg: '나누어지는 수가 나누는 수보다 작으니 몫은 1보다 작아요.' }], qq),
        hints: [f === 0 ? '몫이 가장 작으려면 (가장 작은 소수 두 자리 수) ÷ (가장 큰 수)' : '나누는 수: 가장 큰 수, 나머지 카드 3장으로 두 번째로 작은 소수 두 자리 수를 만들어요.', `나누는 수: ${n}, 나누어지는 수: ${a}`, `${a} ÷ ${n} = ${qq}`],
        solution: [`나누는 수: ${n}`, `나누어지는 수: ${a}`, `${a} ÷ ${n} = ${qq}`],
        key: `u3s3-top-cards|${f}|${cards.join('')}`,
        data: { want: qq },
      };
    },
  });
  for (const sid of SUBS) for (const t of tops) { const tt = t(sid); if (sid === 'u3s3' && /-top-(trees|fuel)$/.test(tt.id) || sid === 'u3s5' && /-top-between$/.test(tt.id)) continue; T_.push(tt); }
  T_.push(topSmallCards);

  M5.addTemplates(T_);
})();
