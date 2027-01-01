// 5학년 2학기 1단원 수의 범위와 어림하기 — 단계별 문제 더하기 (📘 기본 → 응용 → 심화, 🏔️ 최상위)
//   tiers: [1] 기본 = 개념과 한 번 판단, [2] 응용 = 두 조건·거꾸로·생활 속, [3] 심화 = 경계·여러 단계·조건이 겹치는 문제
//   verify는 문제를 만든 식과 다른 방법(하나씩 넣어 세기)으로 정답을 다시 확인한다.
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const D = M5.dec, T = M5.text, W = M5.words;
  const j = T.j, n = T.num, place = T.place, MODE = T.MODE;
  const form = M5.topForm;
  const NA = (v, unit) => (unit ? { type: 'num', value: String(v), unit } : { type: 'num', value: String(v) });
  const pats = (ans, list) => {
    const seen = new Set([String(ans)]);
    return list.filter((pt) => {
      const v = Number(pt.value);
      if (!Number.isFinite(v) || v <= 0) return false;
      const s = String(v);
      if (seen.has(s)) return false;
      seen.add(s); pt.value = s; return true;
    });
  };
  const setKey = (a) => [...new Set(a.map(Number))].sort((x, y) => x - y).join(',');
  const npats = (ans, list) => {
    const seen = new Set([setKey(ans)]);
    return list.filter((pt) => {
      if (!pt.value.length || pt.value.some((v) => !(Number(v) >= 0))) return false;
      const k = setKey(pt.value);
      if (seen.has(k)) return false;
      seen.add(k); pt.value = pt.value.map(String); return true;
    });
  };
  const A = (o) => Object.assign({ unit: 1, style: 'A', levels: [1, 4] }, o);
  const TOP = (o) => Object.assign({ unit: 1, style: 'A', levels: [4, 4], tier: 'top' }, o);
  const who = (r) => r.pick(W.names);
  const P10 = (e) => 10 ** e;
  const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

  // 범위 판단 (정수, 또는 같은 배율의 정수)
  const IN = {
    이상: (x, b) => x >= b, 초과: (x, b) => x > b,
    이하: (x, b) => x <= b, 미만: (x, b) => x < b,
  };
  const KINDS = { u1s1: ['이상', '이하'], u1s2: ['초과', '미만'] };
  const BWORD = { 이상: '들어가요', 이하: '들어가요', 초과: '들어가지 않아요', 미만: '들어가지 않아요' };
  // 올림·버림·반올림 (자연수, 나타낼 자리 10^e)
  const rnd = (x, mode, e) => {
    const u = P10(e);
    if (mode === 'ceil') return Math.ceil(x / u) * u;
    if (mode === 'floor') return Math.floor(x / u) * u;
    return Math.floor(x / u + 0.5) * u;
  };
  // 검사용: 하나씩 비교하는 다른 방법 (자리 숫자로 판단)
  const rndCheck = (x, mode, e) => {
    const s = String(x).padStart(e + 1, '0');
    const head = Number(s.slice(0, s.length - e) || '0'), tail = s.slice(s.length - e);
    const up = (head + 1) * P10(e), down = head * P10(e);
    if (mode === 'floor') return down;
    if (mode === 'ceil') return /[1-9]/.test(tail) ? up : down;
    return Number(tail[0]) >= 5 ? up : down;
  };
  const SUBM = { u1s4: 'ceil', u1s5: 'floor', u1s6: 'round' };
  const howTo = (mode) => (mode === 'ceil' ? '올림은 나타낼 자리 아래에 0이 아닌 숫자가 하나라도 있으면 나타낼 자리 숫자를 1 크게 해요.' : mode === 'floor' ? '버림은 나타낼 자리 아래 숫자를 모두 0으로 바꿔요.' : '반올림은 바로 아래 자리 숫자가 0~4이면 버리고, 5~9이면 올려요.');

  const list = [];

  // ======================================================================
  // u1s1 이상과 이하 / u1s2 초과와 미만
  // ======================================================================
  for (const sub of ['u1s1', 'u1s2']) {
    const [K1, K2] = KINDS[sub];
    const inc = sub === 'u1s1';

    // 응용·심화: 범위 안의 □의 배수 세기 (경계가 배수일 때 조심)
    list.push(A({
      id: sub + '-mult', sub, tiers: [2, 3], styleName: '범위 안의 배수 세기',
      build(r, lv) {
        const m = lv <= 2 ? r.pick([3, 4, 5]) : r.int(3, 9);
        const lo = m * r.int(lv <= 2 ? 3 : 5, lv <= 2 ? 9 : 15) + (lv >= 3 || r.chance(0.5) ? 0 : r.int(1, m - 1));
        const hi = m * r.int(Math.ceil(lo / m) + 4, Math.ceil(lo / m) + (lv <= 2 ? 9 : 16)) + (lv >= 3 ? 0 : r.int(0, m - 1));
        const a = Math.ceil(lo / m), b = Math.floor(hi / m);
        const first = inc ? a : (lo % m === 0 ? a + 1 : a), last = inc ? b : (hi % m === 0 ? b - 1 : b);
        const ans = last - first + 1;
        if (ans < 3) return null;
        const bothIn = b - a + 1;
        const nat = inc ? hi - lo + 1 : hi - lo - 1;
        return {
          text: `${n(lo)} ${K1} ${n(hi)} ${K2}인 자연수 중에서 ${m}의 배수는 모두 몇 개인가요?`,
          answer: NA(ans, '개'),
          patterns: pats(ans, [
            { value: inc ? bothIn - (lo % m === 0 ? 1 : 0) - (hi % m === 0 ? 1 : 0) : bothIn, cause: 'concept', msg: `'${K1}'와 '${K2}'에서 경계의 수 ${n(lo)}, ${n(hi)}는 ${BWORD[K1]}. 경계가 ${m}의 배수인지 꼭 확인해요.` },
            { value: last - first, cause: 'calc', msg: `(마지막 몫) - (첫 몫)에 1을 더해야 개수가 돼요. 예) 3번째부터 7번째까지는 5개예요.` },
            { value: nat, cause: 'condition', msg: `범위 안의 자연수 전체의 개수예요. 그중에서 ${m}의 배수만 세요.` },
          ]),
          hints: [
            `${n(lo)}${inc ? '와 ' + n(hi) + '도 들어가요' : '와 ' + n(hi) + '는 들어가지 않아요'}. 범위 안에서 가장 작은 ${m}의 배수와 가장 큰 ${m}의 배수를 찾아봐요.`,
            `가장 작은 배수는 ${m} × ${first} = ${m * first}, 가장 큰 배수는 ${m} × ${last} = ${m * last}예요.`,
            `${m} × ${first}부터 ${m} × ${last}까지 → ${last} - ${first} + 1 = ${ans}(개)`,
          ],
          solution: [`가장 작은 배수 = ${m} × ${first} = ${m * first}`, `가장 큰 배수 = ${m} × ${last} = ${m * last}`, `개수 = ${last} - ${first} + 1 = ${ans}(개)`],
          key: `${sub}-mult|${lo}|${hi}|${m}`,
          data: { lo, hi, m },
        };
      },
      verify(p) {
        const { lo, hi, m } = p.data;
        return range(1, hi + 5).filter((x) => IN[K1](x, lo) && IN[K2](x, hi) && x % m === 0).length === Number(p.answer.value);
      },
    }));

    // 심화: 소수 한 자리 수 세기
    list.push(A({
      id: sub + '-dec', sub, tiers: [3], styleName: '범위 안의 소수 세기',
      build(r) {
        const lo = r.int(11, 79), hi = lo + r.int(6, 19);
        if (lo % 10 === 0 && hi % 10 === 0) return null;
        const ans = inc ? hi - lo + 1 : hi - lo - 1;
        const nats = range(1, 20).filter((k) => IN[K1](k * 10, lo) && IN[K2](k * 10, hi)).length;
        const tl = D.str(D.make(lo, 1)), th = D.str(D.make(hi, 1));
        return {
          text: `소수 한 자리 수 중에서 ${tl} ${K1} ${th} ${K2}인 수는 모두 몇 개인가요? (예: 2.3, 4.0처럼 소수 첫째 자리까지 쓰는 수)`,
          answer: NA(ans, '개'),
          patterns: pats(ans, [
            { value: inc ? hi - lo - 1 : hi - lo + 1, cause: 'concept', msg: `${tl}${inc ? '과 ' + th + '도 들어가요' : '과 ' + th + '는 들어가지 않아요'}. 경계의 수가 들어가는지 다시 봐요.` },
            { value: hi - lo, cause: 'calc', msg: '0.1씩 세면 끝의 수를 빼고 1을 더하거나 빼야 해요. 하나씩 적어서 세어 봐요.' },
            { value: nats, cause: 'condition', msg: '자연수만 셌어요. 소수 한 자리 수는 0.1씩 커지는 수를 모두 세요.' },
          ]),
          hints: [
            `0.1씩 커지는 수를 세는 문제예요. ${tl}, ${D.str(D.make(lo + 1, 1))}, ${D.str(D.make(lo + 2, 1))}, … 처럼 써 봐요.`,
            `10배 하면 ${lo} ${K1} ${hi} ${K2}인 자연수를 세는 것과 같아요.`,
            inc ? `${lo}부터 ${hi}까지 → ${hi} - ${lo} + 1 = ${ans}(개)` : `${lo + 1}부터 ${hi - 1}까지 → ${hi - 1} - ${lo + 1} + 1 = ${ans}(개)`,
          ],
          solution: [`가장 작은 수 = ${D.str(D.make(inc ? lo : lo + 1, 1))}`, `가장 큰 수 = ${D.str(D.make(inc ? hi : hi - 1, 1))}`, `개수 = ${inc ? hi : hi - 1} - ${inc ? lo : lo + 1} + 1 = ${ans}(개)`],
          key: `${sub}-dec|${lo}|${hi}`,
          data: { lo, hi },
        };
      },
      verify(p) {
        const { lo, hi } = p.data;
        let c = 0;
        for (let t = 0; t <= 1000; t++) if (IN[K1](t, lo) && IN[K2](t, hi)) c++;
        return c === Number(p.answer.value);
      },
    }));

    // 심화: 자리 숫자의 범위로 수 세기
    list.push(A({
      id: sub + '-digit', sub, tiers: [3], styleName: '자리 숫자의 범위',
      build(r, lv) {
        const a = r.int(2, 6), b = r.int(3, 8);
        const three = lv >= 4 && r.chance(0.6), odd = r.chance(0.5);
        const hs = three ? range(1, 9).filter((d) => d % 2 === (odd ? 1 : 0)) : [];
        const tens = range(three ? 0 : 1, 9).filter((d) => IN[K1](d, a));
        const ones = range(0, 9).filter((d) => IN[K2](d, b));
        const ans = (three ? hs.length : 1) * tens.length * ones.length;
        if (tens.length < 2 || ones.length < 2) return null;
        const nm = three ? '세 자리 수' : '두 자리 수';
        const prod = three ? `${hs.length} × ${tens.length} × ${ones.length}` : `${tens.length} × ${ones.length}`;
        return {
          text: `다음 조건을 모두 만족하는 ${nm}는 모두 몇 개인가요?${three ? `\n· 백의 자리 숫자는 ${odd ? '홀수' : '짝수'}예요.` : ''}\n· 십의 자리 숫자는 ${a} ${j(K1, "이에요/예요")}.\n· 일의 자리 숫자는 ${b} ${j(K2, "이에요/예요")}.`,
          answer: NA(ans, '개'),
          patterns: pats(ans, [
            { value: (three ? hs.length : 0) + tens.length + ones.length, cause: 'concept', msg: `한 자리 숫자 하나마다 다른 자리 숫자가 여러 가지씩 붙어요. 가짓수를 더하지 말고 곱해요.` },
            { value: (three ? hs.length : 1) * tens.length * (ones.length - 1), cause: 'condition', msg: '일의 자리 숫자에는 0도 쓸 수 있어요. 예) 30, 40' },
            { value: (three ? hs.length : 1) * (tens.length + (inc ? -1 : 1)) * ones.length, cause: 'concept', msg: `'${K1}'는 ${a}가 ${BWORD[K1]}. 십의 자리 숫자를 다시 세어 봐요.` },
            ...(three ? [{ value: tens.length * ones.length, cause: 'condition', msg: `백의 자리 숫자도 ${hs.length}가지예요. 함께 곱해요.` }] : []),
          ]),
          hints: [
            `자리마다 올 수 있는 숫자를 따로 써 봐요.${three ? ' 세 자리 수의 십의 자리에는 0도 올 수 있어요.' : ''}`,
            `${three ? `백의 자리: ${hs.join(', ')} (${hs.length}가지), ` : ''}십의 자리: ${tens.join(', ')} (${tens.length}가지), 일의 자리: ${ones.join(', ')} (${ones.length}가지)`,
            `가짓수를 곱해요 → ${prod} = ${ans}(개)`,
          ],
          solution: [...(three ? [`백의 자리 숫자 = ${hs.join(', ')} → ${hs.length}가지`] : []), `십의 자리 숫자 = ${tens.join(', ')} → ${tens.length}가지`, `일의 자리 숫자 = ${ones.join(', ')} → ${ones.length}가지`, `${nm}의 개수 = ${prod} = ${ans}(개)`],
          key: `${sub}-digit|${a}|${b}|${three ? (odd ? 'o' : 'e') : ''}`,
          data: { a, b, three, odd },
        };
      },
      verify(p) {
        const { a, b, three, odd } = p.data;
        const xs = three ? range(100, 999).filter((x) => Math.floor(x / 100) % 2 === (odd ? 1 : 0)) : range(10, 99);
        return xs.filter((x) => IN[K1](Math.floor(x / 10) % 10, a) && IN[K2](x % 10, b)).length === Number(p.answer.value);
      },
    }));
  }

  // ======================================================================
  // u1s3 수의 범위를 활용한 문제 해결
  // ======================================================================
  const PARK = [
    { name: '주차장', act: '주차', base: 30, unit: 10, fee0: [1000, 1500, 2000], add: [300, 500] },
    { name: '키즈 카페', act: '이용', base: 60, unit: 10, fee0: [5000, 6000, 8000], add: [500, 1000] },
    { name: '자전거 대여소', act: '자전거를 빌려', base: 30, unit: 15, fee0: [1000, 2000], add: [500, 700] },
  ];
  const hm = (t) => (t >= 60 ? `${Math.floor(t / 60)}시간${t % 60 ? ' ' + (t % 60) + '분' : ''}` : `${t}분`);
  const parkFee = (c, f0, ad, t) => (t <= c.base ? f0 : f0 + Math.ceil((t - c.base) / c.unit) * ad);
  list.push(A({
    id: 'u1s3-parking', sub: 'u1s3', tiers: [3], styleName: '기본 요금과 추가 요금',
    build(r) {
      const c = r.pick(PARK), f0 = r.pick(c.fee0), ad = r.pick(c.add);
      const t = c.base + r.int(2, 9) * c.unit + r.int(1, c.unit - 1);
      const k = Math.ceil((t - c.base) / c.unit), ans = parkFee(c, f0, ad, t);
      const act = c.act.endsWith('려') ? c.act : c.act + '하';
      return {
        text: `${c.name} 요금표예요.\n· ${c.base}분 이하: 기본 요금 ${n(f0)}원\n· ${c.base}분 초과: ${c.unit}분마다 ${n(ad)}원씩 더 내요. (${c.unit}분이 안 되어도 ${c.unit}분으로 쳐요.)\n${j(who(r), '이/가')} ${hm(t)} 동안 ${c.act === '이용' ? '이용했어요' : c.act === '주차' ? '주차했어요' : '자전거를 빌렸어요'}. 내야 할 요금은 얼마인가요?`,
        answer: NA(ans, '원'),
        patterns: pats(ans, [
          { value: f0 + (k - 1) * ad, cause: 'concept', msg: `${c.unit}분이 안 되는 시간도 ${c.unit}분으로 쳐요. 남는 시간이 있으면 한 번 더 내요.` },
          { value: k * ad, cause: 'condition', msg: `기본 요금 ${n(f0)}원을 빠뜨렸어요.` },
          { value: f0 + Math.ceil(t / c.unit) * ad, cause: 'condition', msg: `처음 ${c.base}분은 기본 요금에 들어가요. 추가 요금은 ${c.base}분을 넘은 시간만 세요.` },
        ]),
        hints: [
          `${hm(t)}은 ${t}분이에요. 기본 시간 ${c.base}분을 넘은 시간은 몇 분인가요?`,
          `넘은 시간 = ${t} - ${c.base} = ${t - c.base}(분). ${c.unit}분씩 몇 번인지 세는데, 남는 시간도 한 번으로 쳐요 (올림).`,
          `${t - c.base}분 → ${k}번 → ${n(f0)} + ${n(ad)} × ${k} = ${n(ans)}(원)`,
        ],
        solution: [`넘은 시간 = ${t} - ${c.base} = ${t - c.base}(분)`, `추가 요금 횟수 = ${k}(번) (${c.unit}분이 안 되어도 1번)`, `요금 = ${n(f0)} + ${n(ad)} × ${k} = ${n(ans)}(원)`],
        key: `u1s3-parking|${c.name}|${f0}|${ad}|${t}`,
        data: { ci: PARK.indexOf(c), f0, ad, t },
      };
    },
    verify(p) {
      const { ci, f0, ad, t } = p.data, c = PARK[ci];
      let fee = f0;
      for (let m = c.base; m < t; m += c.unit) fee += ad;
      return fee === Number(p.answer.value);
    },
  }));

  // 응용·심화: 세 조건을 모두 만족하는 자연수
  const ALL4 = ['이상', '초과', '이하', '미만'];
  list.push(A({
    id: 'u1s3-three', sub: 'u1s3', tiers: [2, 3], styleName: '세 조건을 모두 만족하는 수',
    build(r, lv) {
      const c0 = r.int(20, 80);
      const conds = [];
      const a = c0 + r.int(-6, 0), b = c0 + r.int(4, 10);
      conds.push([r.pick(['이상', '초과']), a], [r.pick(['이하', '미만']), b]);
      // 셋째 조건: 짝수/홀수, 또는 범위 하나 더
      const odd = r.chance(0.5);
      let third, test3;
      if (lv >= 3 && r.chance(0.6)) {
        const k = r.pick(ALL4), v = r.int(a + 1, b - 1);
        third = `${v} ${k}인 수`; test3 = (x) => IN[k](x, v);
      } else {
        third = odd ? '홀수' : '짝수'; test3 = (x) => x % 2 === (odd ? 1 : 0);
      }
      const ok = range(1, 120).filter((x) => IN[conds[0][0]](x, conds[0][1]) && IN[conds[1][0]](x, conds[1][1]) && test3(x));
      if (ok.length < 2 || ok.length > 6) return null;
      const two = range(1, 120).filter((x) => IN[conds[0][0]](x, conds[0][1]) && IN[conds[1][0]](x, conds[1][1]));
      const wide = range(1, 120).filter((x) => x >= a && x <= b && test3(x));
      return {
        text: `다음 조건을 모두 만족하는 자연수를 모두 쓰세요.\n· ${conds[0][1]} ${conds[0][0]}인 수\n· ${conds[1][1]} ${conds[1][0]}인 수\n· ${third}`,
        answer: { type: 'nums', values: ok.map(String) },
        patterns: npats(ok, [
          { value: wide, cause: 'concept', msg: `'초과'와 '미만'은 경계의 수가 들어가지 않아요. ${a}와 ${b}가 들어가는지 다시 봐요.` },
          { value: two, cause: 'condition', msg: '세 번째 조건도 만족해야 해요.' },
        ]),
        hints: ['첫째, 둘째 조건으로 범위를 먼저 정하고, 그 안에서 셋째 조건을 확인해요.', `첫째와 둘째 조건을 모두 만족하는 수: ${two.join(', ')}`, `그중에서 '${third}' 조건도 만족하는 수를 골라요.`],
        solution: [`두 조건의 범위 = ${two[0]}부터 ${two[two.length - 1]}까지`, `셋째 조건까지 만족하는 수 = ${ok.join(', ')}`],
        key: `u1s3-three|${conds.flat().join(',')}|${third}`,
        data: { conds, third },
      };
    },
    verify(p) {
      const { conds, third } = p.data;
      const m = third.match(/^(\d+) (\S+)인 수$/);
      const t3 = m ? (x) => IN[m[2]](x, Number(m[1])) : (x) => x % 2 === (third === '홀수' ? 1 : 0);
      const ok = [];
      for (let x = 1; x <= 200; x++) if (conds.every(([k, v]) => IN[k](x, v)) && t3(x)) ok.push(x);
      return setKey(ok) === setKey(p.answer.values);
    },
  }));

  // ======================================================================
  // u1s4 올림 / u1s5 버림 / u1s6 반올림
  // ======================================================================
  for (const sub of ['u1s4', 'u1s5', 'u1s6']) {
    const mode = SUBM[sub], Mw = MODE[mode];

    // 심화: □ 안에 들어갈 수 있는 숫자 모두
    list.push(A({
      id: sub + '-digitbox', sub, tiers: [3], styleName: '□ 안에 들어갈 숫자',
      build(r, lv) {
        const len = lv >= 4 ? 5 : 4;
        const e = r.int(1, len - 2); // 나타낼 자리
        // □ 자리: 나타낼 자리(e) 또는 바로 아래(e-1)
        const pos = mode === 'floor' ? e : r.pick([e, e - 1]);
        const digits = Array.from({ length: len }, (_, i) => (i === len - 1 ? r.int(1, 9) : r.int(0, 9)));
        const val = (ds) => ds.reduce((s, d, i) => s + d * P10(i), 0);
        const ds = digits.slice(); ds[pos] = r.int(0, 9);
        const R = rnd(val(ds), mode, e);
        const ok = range(0, 9).filter((d) => { const t = digits.slice(); t[pos] = d; return rnd(val(t), mode, e) === R; });
        if (ok.length < 1 || ok.length > 9 || (pos === len - 1 && ok.includes(0))) return null;
        const shown = digits.map((d, i) => (i === pos ? '□' : String(d))).reverse().join('');
        const otherMode = mode === 'round' ? 'ceil' : 'round';
        const okO = range(0, 9).filter((d) => { const t = digits.slice(); t[pos] = d; return rnd(val(t), otherMode, e) === R; });
        const pl = place(e);
        return {
          text: `네 자리 수 ${shown}를 ${Mw}하여 ${pl}까지 나타내었더니 ${j(n(R), '이/가')} 되었어요. □ 안에 들어갈 수 있는 숫자를 모두 쓰세요.`.replace('네 자리 수', len === 5 ? '다섯 자리 수' : '네 자리 수'),
          answer: { type: 'nums', values: ok.map(String) },
          patterns: npats(ok, [
            ...(okO.length ? [{ value: okO, cause: 'concept', msg: `${MODE[otherMode]}으로 생각했어요. ${howTo(mode)}` }] : []),
            ...(ok.length > 1 ? [{ value: ok.slice(0, -1), cause: 'condition', msg: '빠뜨린 숫자가 있어요. 0부터 9까지 하나씩 넣어 확인해 봐요.' }, { value: ok.slice(1), cause: 'condition', msg: '경계에 있는 숫자도 넣어 확인해 봐요.' }] : []),
          ]),
          hints: [howTo(mode), `□ 자리는 ${pos === e ? '나타낼 자리' : '나타낼 자리 바로 아래 자리'}예요. □에 0부터 9까지 넣어 보며 ${j(n(R), '이/가')} 되는지 확인해요.`, `${j(n(R), '이/가')} 되는 숫자: ${ok.join(', ')}`],
          solution: [`${Mw}하여 ${pl}까지 나타내면 ${j(n(R), '이/가')} 되는 숫자 = ${ok.join(', ')}`, ...ok.slice(0, 2).map((d) => { const t = digits.slice(); t[pos] = d; return `${n(val(t))} → ${n(R)}`; })],
          key: `${sub}-digitbox|${shown}|${e}`,
          data: { digits, pos, e, R },
        };
      },
      verify(p) {
        const { digits, pos, e, R } = p.data;
        const ok = [];
        for (let d = 0; d <= 9; d++) { const t = digits.slice(); t[pos] = d; const x = Number(t.slice().reverse().join('')); if (rndCheck(x, mode, e) === R) ok.push(d); }
        return setKey(ok) === setKey(p.answer.values);
      },
    }));

    // 심화: 두 어림을 모두 만족하는 자연수의 개수
    list.push(A({
      id: sub + '-both', sub, tiers: [3], styleName: '두 어림을 모두 만족하는 수',
      build(r) {
        const R1 = 100 * r.int(12, 89);
        const iv = (m, R, e) => { const u = P10(e); return m === 'ceil' ? [R - u + 1, R] : m === 'floor' ? [R, R + u - 1] : [R - u / 2, R + u / 2 - 1]; };
        const [a1, b1] = iv(mode, R1, 2);
        const opts = [];
        for (const m2 of ['ceil', 'floor', 'round']) for (const edge of [a1, b1]) for (let d = -30; d <= 30; d += 10) {
          const R2 = Math.round(edge / 10) * 10 + d;
          const [a2, b2] = iv(m2, R2, 1);
          const c = Math.min(b1, b2) - Math.max(a1, a2) + 1;
          if (c >= 1 && c <= 9) opts.push({ m2, R2, a2, b2 });
        }
        if (!opts.length) return null;
        const { m2, R2, a2, b2 } = r.pick(opts);
        const lo = Math.max(a1, a2), hi = Math.min(b1, b2), ans = hi - lo + 1;
        return {
          text: `다음 두 조건을 모두 만족하는 자연수는 모두 몇 개인가요?\n· ${Mw}하여 백의 자리까지 나타내면 ${j(n(R1), '이에요/예요')}.\n· ${MODE[m2]}하여 십의 자리까지 나타내면 ${j(n(R2), '이에요/예요')}.`,
          answer: NA(ans, '개'),
          patterns: pats(ans, [
            { value: 10, cause: 'condition', msg: '둘째 조건만 생각했어요. 첫째 조건의 범위와 겹치는 부분만 세요.' },
            { value: ans + 1, cause: 'calc', msg: '겹치는 범위의 끝 수를 다시 확인해요. (끝 - 처음 + 1)로 세요.' },
            { value: Math.abs(hi - lo) || 100, cause: 'calc', msg: '두 끝 수의 차가 개수는 아니에요. 1을 더해요.' },
          ]),
          hints: [
            `첫째 조건: ${Mw}하여 ${j(n(R1), '이/가')} 되는 수는 ${n(a1)}부터 ${n(b1)}까지예요.`,
            `둘째 조건: ${MODE[m2]}하여 ${j(n(R2), '이/가')} 되는 수는 ${n(a2)}부터 ${n(b2)}까지예요.`,
            `두 범위가 겹치는 수: ${n(lo)}부터 ${n(hi)}까지 → ${ans}개`,
          ],
          solution: [`첫째 범위 = ${n(a1)} ~ ${n(b1)}`, `둘째 범위 = ${n(a2)} ~ ${n(b2)}`, `겹치는 범위 = ${n(lo)} ~ ${n(hi)}`, `개수 = ${hi} - ${lo} + 1 = ${ans}(개)`],
          key: `${sub}-both|${R1}|${m2}|${R2}`,
          data: { R1, m2, R2 },
        };
      },
      verify(p) {
        const { R1, m2, R2 } = p.data;
        let c = 0;
        for (let x = R1 - 200; x <= R1 + 200; x++) if (x > 0 && rndCheck(x, mode, 2) === R1 && rndCheck(x, m2, 1) === R2) c++;
        return c === Number(p.answer.value);
      },
    }));

    // 최상위: 숫자 두 개가 지워진 수
    list.push(TOP({
      id: sub + '-top-two', sub, styleName: '최상위: 숫자 두 개가 지워진 수',
      build(r, lv, v) {
        const f = form(r, v, 2);
        const th = r.int(1, 9), on = r.int(0, 9);
        const R = 1000 * th + 100 * r.int(0, 9) + (mode === 'ceil' ? 100 : 0);
        if (R % 1000 === 0 && mode !== 'ceil') return null;
        const cands = [];
        for (let h = 0; h <= 9; h++) for (let t = 0; t <= 9; t++) { const x = 1000 * th + 100 * h + 10 * t + on; if (rnd(x, mode, 2) === R) cands.push(x); }
        if (cands.length < 2 || cands.length > 60) return null;
        const big = cands[cands.length - 1], small = cands[0];
        const ans = f === 0 ? cands.length : big - small;
        const shown = `${th}□□${on}`;
        return {
          text: `네 자리 수 ${shown}를 ${Mw}하여 백의 자리까지 나타내었더니 ${j(n(R), '이/가')} 되었어요. ${f === 0 ? '□ 안에 숫자를 넣어 만들 수 있는 네 자리 수는 모두 몇 개인가요?' : '만들 수 있는 네 자리 수 중에서 가장 큰 수와 가장 작은 수의 차는 얼마인가요?'}`,
          answer: NA(ans, f === 0 ? '개' : ''),
          patterns: pats(ans, f === 0 ? [
            { value: cands.length / 10 || 1, cause: 'concept', msg: '십의 자리 □에도 0부터 9까지 여러 숫자가 들어갈 수 있어요. 백의 자리 숫자마다 10개씩이에요.' },
            { value: cands.length + 1, cause: 'calc', msg: '범위의 끝 수를 다시 확인해 봐요.' },
          ] : [
            { value: big - small + 1, cause: 'concept', msg: '차를 구하는 문제예요. 개수를 셀 때처럼 1을 더하지 않아요.' },
            { value: (Math.floor(big / 100) - Math.floor(small / 100)) * 100 || 100, cause: 'calc', msg: '가장 큰 수와 가장 작은 수의 십의 자리까지 정확히 구해요.' },
          ]),
          hints: [howTo(mode), `${Mw}하여 ${j(n(R), '이/가')} 되는 네 자리 수는 일의 자리 숫자가 ${on}인 수 중에서 ${n(small)}부터 ${n(big)}까지예요.`, f === 0 ? `백의 자리 숫자마다 십의 자리 □에 0~9가 들어가요 → ${cands.length}개` : `${n(big)} - ${n(small)} = ${n(ans)}`],
          solution: [`가장 작은 수 = ${n(small)}`, `가장 큰 수 = ${n(big)}`, f === 0 ? `만들 수 있는 수의 개수 = ${cands.length}(개)` : `차 = ${n(big)} - ${n(small)} = ${n(ans)}`],
          key: `${sub}-top-two|${shown}|${R}|${f}`,
          data: { th, on, R, f },
        };
      },
      verify(p) {
        const { th, on, R, f } = p.data;
        const c = [];
        for (let x = th * 1000; x < th * 1000 + 1000; x++) if (x % 10 === on && rndCheck(x, mode, 2) === R) c.push(x);
        return Number(p.answer.value) === (f === 0 ? c.length : c[c.length - 1] - c[0]);
      },
    }));
  }

  // ======================================================================
  // u1s7 올림·버림·반올림을 활용한 문제 해결
  // ======================================================================
  // 심화: 버스 빌리기 (사람 두 무리 + 대수 × 요금)
  list.push(A({
    id: 'u1s7-trip', sub: 'u1s7', tiers: [3], styleName: '여러 단계 문장제',
    build(r) {
      const st = r.int(120, 390), tc = r.int(5, 14), cap = r.pick([25, 30, 40, 45]);
      const fee = r.pick([30, 35, 40, 45, 50]) * 10000;
      const N = st + tc, k = Math.ceil(N / cap), ans = k * fee;
      if (N % cap === 0 || Math.ceil(st / cap) === k) return null;
      return {
        text: `5학년 학생 ${st}명과 선생님 ${tc}명이 현장 체험 학습을 가요. ${cap}명까지 탈 수 있는 버스 한 대를 빌리는 데 ${n(fee)}원이에요. 모두 버스를 타고 가려면 버스를 빌리는 데 적어도 얼마가 드나요?`,
        answer: NA(ans, '원'),
        patterns: pats(ans, [
          { value: Math.floor(N / cap) * fee, cause: 'concept', msg: '남는 사람도 타야 하니까 버스가 한 대 더 필요해요 (올림).' },
          { value: Math.ceil(st / cap) * fee, cause: 'condition', msg: `선생님 ${tc}명도 버스를 타요.` },
          { value: k, cause: 'condition', msg: '버스 대수를 구한 다음 빌리는 값을 곱해요.' },
        ]),
        hints: [`버스를 타는 사람은 모두 ${st} + ${tc} = ${N}(명)이에요.`, `${N} ÷ ${cap} = ${Math.floor(N / cap)} … ${N % cap} → 남는 ${N % cap}명도 타야 하니까 ${k}대`, `${k} × ${n(fee)} = ${n(ans)}(원)`],
        solution: [`타는 사람 = ${st} + ${tc} = ${N}(명)`, `버스 대수 = ${k}(대) (${N} ÷ ${cap} = ${Math.floor(N / cap)} … ${N % cap}, 올림)`, `드는 돈 = ${k} × ${n(fee)} = ${n(ans)}(원)`],
        key: `u1s7-trip|${st}|${tc}|${cap}|${fee}`,
        data: { N, cap, fee },
      };
    },
    verify(p) {
      const { N, cap, fee } = p.data;
      let k = 0;
      while (k * cap < N) k++;
      return k * fee === Number(p.answer.value);
    },
  }));

  // 응용·심화: 모두 상자에 담으려면 몇 개 더 / 남는 것
  const GOODS = [['귤', '개'], ['사과', '개'], ['연필', '자루'], ['구슬', '개'], ['초콜릿', '개']];
  list.push(A({
    id: 'u1s7-short', sub: 'u1s7', tiers: [2, 3], styleName: '더 필요한 수와 남는 수',
    build(r, lv) {
      const [g, u] = r.pick(GOODS), per = lv <= 2 ? 10 : r.pick([10, 100]);
      const x = per === 10 ? r.int(81, 999) : r.int(1201, 9999);
      if (x % per === 0) return null;
      const f = r.int(0, 1);
      const up = Math.ceil(x / per) * per, down = Math.floor(x / per) * per;
      const ans = f === 0 ? up - x : x - down;
      return {
        text: f === 0
          ? `${g} ${n(x)}${u}를 한 상자에 ${per}${u}씩 담아서 남김없이 모두 상자에 담으려고 해요. 상자를 꽉 채우려면 ${j(g, '이/가')} 적어도 몇 ${u} 더 있어야 하나요?`
          : `${g} ${n(x)}${u}를 한 상자에 ${per}${u}씩 꽉 채워 담았어요. 상자에 담지 못하고 남는 ${j(g, '은/는')} 몇 ${u}인가요?`,
        answer: NA(ans, u),
        patterns: pats(ans, f === 0 ? [
          { value: x - down, cause: 'concept', msg: '상자에 담지 못하고 남는 수예요. 꽉 채우려면 더 필요한 수를 구해요.' },
          { value: up / per, cause: 'condition', msg: '필요한 상자 수예요. 더 있어야 하는 개수를 구해요.' },
          { value: up, cause: 'condition', msg: `올림한 수 ${n(up)}에서 지금 있는 ${n(x)}를 빼요.` },
        ] : [
          { value: up - x, cause: 'concept', msg: '꽉 채우려면 더 필요한 수예요. 남는 수를 구해요.' },
          { value: down / per, cause: 'condition', msg: '꽉 채운 상자 수예요. 남는 개수를 구해요.' },
        ]),
        hints: [f === 0 ? `모두 담으려면 ${n(x)}를 올림하여 ${place(Math.log10(per))}까지 나타내요.` : `꽉 채운 상자에 담긴 수는 ${n(x)}를 버림하여 ${place(Math.log10(per))}까지 나타낸 수예요.`, f === 0 ? `올림하면 ${n(up)} → 상자 ${up / per}개를 꽉 채울 수 있어요.` : `버림하면 ${n(down)} → 상자 ${down / per}개`, f === 0 ? `${n(up)} - ${n(x)} = ${ans}` : `${n(x)} - ${n(down)} = ${ans}`],
        solution: f === 0 ? [`올림한 수 = ${n(up)}`, `더 필요한 수 = ${n(up)} - ${n(x)} = ${ans}(${u})`] : [`버림한 수 = ${n(down)}`, `남는 수 = ${n(x)} - ${n(down)} = ${ans}(${u})`],
        key: `u1s7-short|${x}|${per}|${f}`,
        data: { x, per, f },
      };
    },
    verify(p) {
      const { x, per, f } = p.data;
      let k = 0;
      while ((k + 1) * per <= x) k++;
      const left = x - k * per;
      return Number(p.answer.value) === (f === 0 ? per - left : left);
    },
  }));

  // 심화: 상자에 담아 팔아 받는 돈 / 묶음으로 사서 남는 수
  list.push(A({
    id: 'u1s7-sell', sub: 'u1s7', tiers: [3], styleName: '어림하여 계산하기',
    build(r) {
      const f = r.int(0, 1);
      if (f === 0) {
        const x = r.int(230, 980), per = 10, price = r.pick([6, 7, 8, 9, 12, 15]) * 1000;
        if (x % 10 === 0) return null;
        const k = Math.floor(x / per), ans = k * price;
        return {
          text: `과수원에서 사과 ${x}개를 땄어요. 사과를 한 상자에 ${per}개씩 꽉 채워 담아 한 상자에 ${n(price)}원씩 팔려고 해요. 사과를 팔아서 받을 수 있는 돈은 최대 얼마인가요?`,
          answer: NA(ans, '원'),
          patterns: pats(ans, [
            { value: Math.ceil(x / per) * price, cause: 'concept', msg: '꽉 채우지 못한 상자는 팔 수 없어요 (버림).' },
            { value: k, cause: 'condition', msg: '팔 수 있는 상자 수를 구한 다음 한 상자 값을 곱해요.' },
          ]),
          hints: ['꽉 채운 상자만 팔 수 있으니까 버림해요.', `${x}를 버림하여 십의 자리까지 → ${k * per} → ${k}상자`, `${k} × ${n(price)} = ${n(ans)}(원)`],
          solution: [`팔 수 있는 상자 = ${k}(상자)`, `받는 돈 = ${k} × ${n(price)} = ${n(ans)}(원)`],
          key: `u1s7-sell|0|${x}|${price}`,
          data: { f, x, per, price },
        };
      }
      const st = r.int(21, 38), each = r.int(2, 5), per = 10, price = r.pick([2, 3, 4, 5]) * 1000;
      const need = st * each;
      if (need % per === 0) return null;
      const k = Math.ceil(need / per), ans = k * price;
      return {
        text: `학생 ${st}명에게 공책을 한 명에 ${each}권씩 나누어 주려고 해요. 공책은 ${per}권씩 한 묶음으로만 팔고, 한 묶음에 ${n(price)}원이에요. 공책을 사는 데 적어도 얼마가 드나요?`,
        answer: NA(ans, '원'),
        patterns: pats(ans, [
          { value: Math.floor(need / per) * price, cause: 'concept', msg: '모자라면 안 되니까 한 묶음 더 사야 해요 (올림).' },
          { value: Math.ceil(st / per) * price, cause: 'condition', msg: `학생 수가 아니라 필요한 공책 수 ${st} × ${each} = ${need}(권)으로 계산해요.` },
          { value: k, cause: 'condition', msg: '묶음 수를 구한 다음 한 묶음 값을 곱해요.' },
        ]),
        hints: [`필요한 공책은 ${st} × ${each} = ${need}(권)이에요.`, `모자라지 않게 올림 → ${need}를 올림하여 십의 자리까지 = ${k * per} → ${k}묶음`, `${k} × ${n(price)} = ${n(ans)}(원)`],
        solution: [`필요한 공책 = ${st} × ${each} = ${need}(권)`, `묶음 수 = ${k}(묶음)`, `드는 돈 = ${k} × ${n(price)} = ${n(ans)}(원)`],
        key: `u1s7-sell|1|${st}|${each}|${price}`,
        data: { f, st, each, per, price },
      };
    },
    verify(p) {
      const d = p.data;
      if (d.f === 0) { let k = 0; while ((k + 1) * d.per <= d.x) k++; return k * d.price === Number(p.answer.value); }
      let k = 0; while (k * d.per < d.st * d.each) k++; return k * d.price === Number(p.answer.value);
    },
  }));

  // 최상위: 반올림한 학생 수로 넉넉히 준비하기
  list.push(TOP({
    id: 'u1s7-top-enough', sub: 'u1s7', styleName: '최상위: 어림한 수로 넉넉히 준비하기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const R = 10 * r.int(15, 48), each = r.int(2, 4), per = 10;
      const mx = R + 4, mn = R - 5;
      const ans = f === 0 ? Math.ceil((mx * each) / per) : Math.ceil((mx * each) / per) * per - mn * each;
      return {
        text: f === 0
          ? `어느 학교 학생 수를 반올림하여 십의 자리까지 나타내면 ${n(R)}명이에요. 학생 한 명에게 색연필을 ${each}자루씩 주려고 해요. 색연필은 ${per}자루씩 묶음으로만 팔아요. 학생 수가 얼마이든 모자라지 않게 사려면 적어도 몇 묶음을 사야 하나요?`
          : `어느 학교 학생 수를 반올림하여 십의 자리까지 나타내면 ${n(R)}명이에요. 학생 한 명에게 색연필을 ${each}자루씩 주려고 ${per}자루씩 묶음으로 넉넉하게 샀어요. 학생 수가 얼마이든 모자라지 않게 가장 적은 묶음을 샀다면, 남는 색연필은 가장 많을 때 몇 자루인가요?`,
        answer: NA(ans, f === 0 ? '묶음' : '자루'),
        patterns: pats(ans, f === 0 ? [
          { value: Math.ceil((R * each) / per), cause: 'condition', msg: `학생 수는 ${n(R)}명보다 많을 수도 있어요. 가장 많을 때(${mx}명)를 생각해요.` },
          { value: Math.ceil(((R + 5) * each) / per), cause: 'concept', msg: `반올림하여 ${n(R)}이 되는 가장 큰 수는 ${R + 5}가 아니라 ${mx}예요.` },
          { value: Math.floor((mx * each) / per) || 1, cause: 'concept', msg: '모자라면 안 되니까 올림해요.' },
        ] : [
          { value: Math.ceil((mx * each) / per) * per - mx * each || 1, cause: 'condition', msg: '남는 것이 가장 많은 때는 학생이 가장 적을 때예요.' },
          { value: Math.ceil((mx * each) / per) * per - R * each || 1, cause: 'condition', msg: `학생 수가 가장 적을 때는 ${n(R)}명이 아니라 ${mn}명이에요.` },
        ]),
        hints: [`반올림하여 ${n(R)}이 되는 학생 수는 ${mn}명부터 ${mx}명까지예요.`, `가장 많을 때 ${mx}명 → 색연필 ${mx} × ${each} = ${mx * each}(자루) → ${Math.ceil((mx * each) / per)}묶음`, f === 0 ? `${mx * each}를 올림하여 십의 자리까지 → ${Math.ceil((mx * each) / per) * per} → ${ans}묶음` : `산 색연필 ${Math.ceil((mx * each) / per) * per}자루, 가장 적을 때 ${mn} × ${each} = ${mn * each} → ${ans}자루 남아요.`],
        solution: [`학생 수 범위 = ${mn}명 ~ ${mx}명`, `가장 많을 때 필요한 색연필 = ${mx} × ${each} = ${mx * each}(자루)`, `사야 할 묶음 = ${Math.ceil((mx * each) / per)}(묶음)`, ...(f === 1 ? [`가장 많이 남을 때 = ${Math.ceil((mx * each) / per) * per} - ${mn * each} = ${ans}(자루)`] : [])],
        key: `u1s7-top-enough|${R}|${each}|${f}`,
        data: { R, each, per, f },
      };
    },
    verify(p) {
      const { R, each, per, f } = p.data;
      const ok = []; for (let x = R - 20; x <= R + 20; x++) if (Math.floor(x / 10 + 0.5) * 10 === R) ok.push(x);
      let k = 0; while (k * per < Math.max(...ok) * each) k++;
      return Number(p.answer.value) === (f === 0 ? k : k * per - Math.min(...ok) * each);
    },
  }));

  // 최상위: 낸 요금으로 이용한 시간의 범위 찾기
  list.push(TOP({
    id: 'u1s3-top-fee-back', sub: 'u1s3', styleName: '최상위: 요금으로 시간 거꾸로 찾기',
    build(r) {
      const c = PARK[r.int(0, PARK.length - 1)], f0 = r.pick(c.fee0), ad = r.pick(c.add);
      const k = r.int(2, 8), paid = f0 + k * ad;
      const lo = c.base + (k - 1) * c.unit, hi = c.base + k * c.unit;
      return {
        text: `${c.name} 요금표예요.\n· ${c.base}분 이하: 기본 요금 ${n(f0)}원\n· ${c.base}분 초과: ${c.unit}분마다 ${n(ad)}원씩 더 내요. (${c.unit}분이 안 되어도 ${c.unit}분으로 쳐요.)\n${j(who(r), '이/가')} 요금으로 ${n(paid)}원을 냈어요. 이용한 시간은 몇 분 초과 몇 분 이하인가요?`,
        answer: { type: 'pair', labels: ['몇 분 초과', '몇 분 이하'], values: [String(lo), String(hi)] },
        patterns: [
          { value: [String(lo + 1), String(hi)], cause: 'concept', msg: `${lo}분을 이용하면 추가 요금은 ${k - 1}번이라 ${n(paid - ad)}원이에요. 그래서 ${lo}분은 들어가지 않고, '초과'로 써요.` },
          { value: [String(hi), String(hi + c.unit)], cause: 'calc', msg: `추가 요금이 ${k}번이면 넘은 시간은 ${(k - 1) * c.unit}분 초과 ${k * c.unit}분 이하예요.` },
          { value: [String((k - 1) * c.unit), String(k * c.unit)], cause: 'condition', msg: `기본 시간 ${c.base}분을 더해야 이용한 시간이 돼요.` },
        ],
        hints: [`추가 요금 = ${n(paid)} - ${n(f0)} = ${n(paid - f0)}(원) → ${n(ad)}원씩 ${k}번이에요.`, `추가 요금 ${k}번은 넘은 시간이 ${(k - 1) * c.unit}분 초과 ${k * c.unit}분 이하일 때예요.`, `기본 ${c.base}분을 더하면 ${lo}분 초과 ${hi}분 이하`],
        solution: [`추가 요금 = ${n(paid)} - ${n(f0)} = ${n(paid - f0)}(원)`, `추가 횟수 = ${n(paid - f0)} ÷ ${n(ad)} = ${k}(번)`, `이용 시간 = ${lo}분 초과 ${hi}분 이하`],
        key: `u1s3-top-fee-back|${c.name}|${f0}|${ad}|${k}`,
        data: { ci: PARK.indexOf(c), f0, ad, paid },
      };
    },
    verify(p) {
      const { ci, f0, ad, paid } = p.data, c = PARK[ci];
      const ok = range(1, 600).filter((t) => parkFee(c, f0, ad, t) === paid);
      return ok[0] - 1 === Number(p.answer.values[0]) && ok[ok.length - 1] === Number(p.answer.values[1]);
    },
  }));

  M5.addTemplates(list);

  // ---------- 예전 문제 틀에 단계 정하기 ----------
  const TIERS = {
    'u1s1-pick': [1], 'u1s1-line': [1], 'u1s1-count': [1, 2], 'u1s1-extreme': [1, 2], 'u1s1-life': [2],
    'u1s2-pick': [1], 'u1s2-line': [1], 'u1s2-count': [1, 2], 'u1s2-extreme': [1, 2], 'u1s2-life': [2],
    'u1s3-tariff': [1], 'u1s3-class': [1], 'u1s3-line2': [1], 'u1s3-twocond': [2], 'u1s3-ride': [2], 'u1s3-tariffsum': [2], 'u1s3-fee': [2, 3], 'u1s3-cards': [2, 3],
    'u1s7-bus': [1], 'u1s7-bills': [1], 'u1s7-pack': [1], 'u1s7-coins': [1], 'u1s7-which': [1, 2], 'u1s7-notebook': [2], 'u1s7-price': [2],
  };
  for (const s of ['u1s4', 'u1s5', 'u1s6']) Object.assign(TIERS, { [s + '-basic']: [1], [s + '-dec']: [1], [s + '-compare']: [2], [s + '-not']: [2], [s + '-origin']: [2, 3], [s + '-cards']: [2] });
  for (const t of M5.templates) if (t.unit === 1 && TIERS[t.id]) t.tiers = TIERS[t.id];
})();
