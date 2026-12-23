// 6학년 1학기 4단원 비와 비율 (2026-12, 문제집 4단원 사진의 유형을 참고해서)
//   u4s1 두 수 비교하기 · u4s2 비 · u4s3 비율 · u4s4 비율이 사용되는 경우 · u4s5 백분율 · u4s6 백분율이 사용되는 경우
//   u4s3~u4s6은 같은 유형(비교하는 양 구하기, 기준량 구하기, 비교, □ 안의 수, 표 빈칸 …)이
//   소단원마다 다른 상황과 다른 표현(분수·소수 / 백분율)으로 나와요.
//   기본(tiers [1]) · 응용([2]) · 심화([3]) · 🧩 사고력(style B) · 🏔️ 최상위(tier 'top')
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const D = M5.dec, F = M5.frac, T = M5.text, W = M5.words;
  const j = T.j;
  const K = F.key, M = F.mk;
  const TB = M5.tb || {};

  M5.addUnit({
    id: 4,
    name: '비와 비율',
    subs: [
      { id: 'u4s1', name: '두 수 비교하기', concept: '두 수를 비교하는 방법은 두 가지예요.\n뺄셈으로 비교: 파란 구슬 8개는 빨간 구슬 2개보다 8 - 2 = 6(개) 더 많아요.\n나눗셈으로 비교: 8 ÷ 2 = 4이므로 파란 구슬 수는 빨간 구슬 수의 4배예요.\n모둠 수가 늘어나면 뺄셈으로 비교한 값은 변하지만, 나눗셈으로 비교한 값은 변하지 않아요.' },
      { id: 'u4s2', name: '비', concept: '두 수를 나눗셈으로 비교하기 위해 기호 : 를 사용하여 나타낸 것을 비라고 해요.\n3 : 5 → "3 대 5", "5에 대한 3의 비", "3의 5에 대한 비", "3과 5의 비"\n기호 : 의 오른쪽에 있는 5가 기준량, 왼쪽에 있는 3이 비교하는 양이에요.\n3 : 5와 5 : 3은 서로 다른 비예요.' },
      { id: 'u4s3', name: '비율', concept: '기준량에 대한 비교하는 양의 크기를 비율이라고 해요.\n(비율) = (비교하는 양) ÷ (기준량) = ⟪(비교하는 양)/(기준량)⟫\n예) 3 : 5의 비율 → ⟪3/5⟫ 또는 0.6\n(비교하는 양) = (기준량) × (비율), (기준량) = (비교하는 양) ÷ (비율)' },
      { id: 'u4s4', name: '비율이 사용되는 경우', concept: '생활 속에서 비율을 많이 써요.\n걸린 시간에 대한 간 거리의 비율(속력) = (간 거리) ÷ (걸린 시간)\n넓이에 대한 인구의 비율(인구 밀도) = (인구) ÷ (넓이)\n물체 높이에 대한 그림자 길이의 비율, 타수에 대한 안타 수의 비율(타율)\n비율을 구하면 기준량이 다른 것끼리도 비교할 수 있어요.' },
      { id: 'u4s5', name: '백분율', concept: '기준량을 100으로 할 때의 비율을 백분율이라고 해요. 기호 %를 써요.\n(백분율) = (비율) × 100\n예) ⟪3/4⟫ = ⟪75/100⟫ → 75 %, 0.4 → 40 %\n백분율을 비율로: 35 % → ⟪35/100⟫ = 0.35' },
      { id: 'u4s6', name: '백분율이 사용되는 경우', concept: '득표율 = (득표수) ÷ (투표수) × 100\n할인율 = (할인 금액) ÷ (원래 가격) × 100\n이자율 = (이자) ÷ (예금한 돈) × 100\n진하기 = (녹아 있는 양) ÷ (용액의 양) × 100\n예) 소금물 200 g에 소금 30 g → 30 ÷ 200 × 100 = 15(%)' },
    ],
  });

  // ---------------------------------------------------------------- 도구
  const S = (x) => { const d = D.parse(String(x)); return d ? D.str(d) : String(x); };
  const fr = (a, b) => F.make(a, b);
  const close = (a, b) => Math.abs(a - b) < 1e-9;
  // n ÷ d를 소수 s자리 안으로 나타낼 수 있으면 글자, 아니면 null
  const decOf = (n, d, s = 4) => { for (let k = 0; k <= s; k++) { const x = n * 10 ** k; if (Number.isInteger(x) && x % d === 0) return D.str(D.make(x / d, k)); } return null; };
  const won = (v) => `${Number(v).toLocaleString('ko-KR')}원`;
  const NA = (v, unit) => (unit ? { type: 'num', value: S(v), unit } : { type: 'num', value: S(v) });
  const FA = (f) => ({ type: 'frac', value: K(f) });
  const PAIR = (x, y, labels = ['비의 앞의 수', '비의 뒤의 수']) => ({ type: 'pair', labels, values: [String(x), String(y)] });
  // 수 오답 패턴: 0보다 크고, 정답과 다르고, 겹치지 않게
  const P = (list, ans) => {
    const seen = new Set([S(ans)]);
    return list.filter((pt) => {
      if (pt.value == null) return false;
      const d = D.parse(String(pt.value));
      if (!d || d.n <= 0 || d.s > 4 || D.toNumber(d) > 5e6) return false;
      const k = D.str(d);
      if (seen.has(k)) return false;
      seen.add(k); pt.value = k; return true;
    });
  };
  const FP = (list, ans) => {
    const seen = new Set([K(ans)]);
    return list.filter((pt) => {
      if (pt.value == null) return false;
      const f = F.parse(pt.value);
      if (!f || f.n <= 0 || f.d > 100 || f.n / f.d >= 500) return false;
      const k = K(f);
      if (seen.has(k)) return false;
      seen.add(k); pt.value = k; pt.soft = true; return true;
    });
  };
  const PP = (list, ans) => {
    const seen = new Set([ans.join(':')]);
    return list.filter((pt) => { const k = pt.value.map(String).join(':'); if (seen.has(k) || pt.value.some((x) => !(Number(x) > 0))) return false; seen.add(k); pt.value = pt.value.map(String); return true; });
  };
  const ansNum = (p) => (p.answer.type === 'frac' ? F.toNumber(p.answer.value) : Number(p.answer.value));
  const vWant = (p) => {
    const a = p.answer;
    if (a.type === 'choice') return a.options[a.value].text === p.data.ans;
    if (a.type === 'ineq') return a.value === p.data.ans;
    if (a.type === 'pair') return a.values.map(Number).join(':') === p.data.want.join(':');
    return close(ansNum(p), p.data.want);
  };
  // 조사 바로잡기: 수·단위·이름·물건 이름 바로 뒤의 조사만 받침에 맞게 고쳐요 (예: 연필를 → 연필을, 10명가 → 10명이)
  const NOUNS = new Set([...W.names, '연필', '색연필', '구슬', '빨간 구슬', '파란 구슬', '사과', '귤', '배', '감', '남학생', '여학생', '강아지', '고양이', '식탁', '의자', '자전거', '세발자전거', '바퀴', '꽃병', '꽃', '밀가루', '물', '쌀', '흰 물감', '파란 물감', '주스 원액', '빨간 공', '파란 공', '어른', '어린이', '상자 수', '봉지 수', '묶음 수', '사탕 수', '빵 수', '연필 수', '포도 원액', '사과 원액', '초코시럽', '딸기시럽', '초코우유', '딸기우유', '포도주스', '사과주스', '필통', '가방', '실내화', '운동화', '모자', '공책 묶음']);
  const PAIRS = { 를: '을/를', 을: '을/를', 는: '은/는', 은: '은/는', 와: '와/과', 과: '와/과', 가: '이/가', 예요: '이에요/예요', 이에요: '이에요/예요', 로: '으로/로', 으로: '으로/로' };
  const UNIT_END = /([0-9]|명|개|번|권|표|원|자루|마리|송이|컵|살|칸|숟가락|타수|g|양|금액|넓이|횟수|길이)$/;
  function fixJ(str) {
    if (typeof str !== 'string') return str;
    return str.replace(/([0-9가-힣]+)(이에요|예요|으로|로|를|을|는|은|와|과|가)(?=[\s,.?!)"]|$)/g, (all, stem, pa) => ((UNIT_END.test(stem) || NOUNS.has(stem)) ? j(stem, PAIRS[pa]) : all));
  }
  function fixP(p) {
    if (!p) return p;
    p.text = fixJ(p.text);
    if (Array.isArray(p.hints)) p.hints = p.hints.map((h) => fixJ(h.length > 5 ? h : `구하는 답: ${h}`));
    if (Array.isArray(p.solution)) p.solution = p.solution.map(fixJ);
    if (Array.isArray(p.patterns)) for (const q of p.patterns) if (q.msg) q.msg = fixJ(q.msg);
    const a = p.answer;
    if (a && Array.isArray(a.options)) for (const o of a.options) { o.text = fixJ(o.text); if (o.pattern && o.pattern.msg) o.pattern.msg = fixJ(o.pattern.msg); }
    if (p.data && typeof p.data.ans === 'string') p.data.ans = fixJ(p.data.ans);
    return p;
  }
  const wrap = (o) => {
    const b = o.build;
    o.build = function (...args) { return fixP(b.apply(this, args)); };
    return o;
  };
  const A = (o) => wrap(Object.assign({ unit: 4, style: 'A', levels: [1, 4], verify: vWant }, o));
  const B = (o) => wrap(Object.assign({ unit: 4, style: 'B', levels: [1, 4], verify: vWant }, o));
  const TOP = (o) => wrap(Object.assign({ unit: 4, style: 'A', levels: [4, 4], tier: 'top', verify: vWant }, o));
  const form = M5.topForm;
  const who = (r) => r.pick(W.names);
  const T_ = [];
  const ABC = ['가', '나', '다', '라'];
  const GIYEOK = ['㉠', '㉡', '㉢', '㉣', '㉤'];

  // 비율을 소단원에 맞게 나타내기
  //   u4s3·u4s4: 분수 또는 소수 / u4s5·u4s6: 백분율
  const PCT = (sid) => sid === 'u4s5' || sid === 'u4s6';
  function rep(sid, a, b, r, force) {
    if (PCT(sid)) {
      const p = decOf(a * 100, b, 1);
      if (p == null) return null;
      return { how: '백분율로', ans: NA(p, '%'), want: Number(p), show: `${p} %`, unit: '%', pct: true, val: decOf(a, b, 4) };
    }
    const f = fr(a, b), dv = decOf(a, b, 3);
    const useDec = force === 'dec' || (force !== 'frac' && dv != null && (F.isInt(f) || r.chance(0.5)));
    if (useDec) { if (dv == null) return null; return { how: '소수로', ans: NA(dv), want: Number(dv), show: dv, val: Number(dv) }; }
    if (f.d > 100) return null;
    return { how: '분수로', ans: FA(f), want: f.n / f.d, show: M(f), frac: true, val: f.n / f.d };
  }
  // 잘못 구한 비율 (x ÷ y) → 그 소단원의 표현으로 바꾼 오답 패턴
  function rpats(R, list) {
    const out = [];
    for (const [x, y, cause, msg] of list) {
      if (!(x > 0 && y > 0)) continue;
      if (R.pct) { const v = decOf(x * 100, y, 1); if (v != null) out.push({ value: v, cause, msg }); }
      else if (R.frac) out.push({ value: K(fr(x, y)), cause, msg });
      else { const v = decOf(x, y, 3); if (v != null) out.push({ value: v, cause, msg }); }
    }
    if (R.pct && R.val) out.push({ value: R.val, cause: 'form', msg: `비율 ${S(R.val)}에 100을 곱해야 백분율이 돼요.` });
    return R.frac ? FP(out, R.ans.value) : P(out, R.ans.value);
  }
  const rateText = (R) => (R.pct ? R.show : R.show);
  // 소단원에 맞게 비율 p(%)를 보여 주기: 백분율 소단원은 "p %", 비율 소단원은 소수
  const PS = (sid, p) => (PCT(sid) ? `${S(p)} %` : S(decOf(p, 100, 4)));
  const PC = (sid, a, b, p) => (PCT(sid) ? `${a} ÷ ${b} × 100 = ${S(p)}` : `${a} ÷ ${b} = ${S(decOf(p, 100, 4))}`);
  const U = (n, u) => (/^[가-힣]/.test(u) ? `${Number(n).toLocaleString('ko-KR')}${u}` : `${Number(n).toLocaleString('ko-KR')} ${u}`);
  const rateStep = (R, a, b) => (R.pct ? `${a} ÷ ${b} × 100 = ${S(R.want)}` : R.frac ? `${a} ÷ ${b} = ⟪${a}/${b}⟫ = ${R.show}` : `${a} ÷ ${b} = ${R.show}`);

  // ---------------------------------------------------------------- 상황 (비율 단원 u4s3~u4s6)
  //   bw: 기준량, cw: 비교하는 양, ub/uc: 단위, bases: 기준량 후보, pr: 백분율 범위, st: 두 양을 알려 주는 문장
  const CTX = {
    u4s3: [
      { bw: '전체 학생 수', cw: '안경을 쓴 학생 수', ub: '명', uc: '명', bases: [20, 25, 30, 40, 50], pr: [10, 60], st: (a, b) => `어느 반 학생 ${b}명 중 ${a}명이 안경을 썼어요.` },
      { bw: '전체 구슬 수', cw: '빨간 구슬 수', ub: '개', uc: '개', bases: [10, 20, 25, 40, 50], pr: [10, 80], st: (a, b) => `주머니에 구슬이 ${b}개 있고, 그중 빨간 구슬이 ${a}개예요.` },
      { bw: '던진 횟수', cw: '골대에 넣은 횟수', ub: '번', uc: '번', bases: [10, 20, 25, 40, 50], pr: [20, 90], st: (a, b, n) => `${j(n, '이/가')} 공을 ${b}번 던져서 ${a}번 넣었어요.` },
      { bw: '올린 글 수', cw: '답글 수', ub: '개', uc: '개', bases: [20, 25, 40, 50], pr: [20, 80], st: (a, b) => `게시판에 올린 글 ${b}개에 대한 답글이 ${a}개예요.` },
    ],
    u4s4: [
      { bw: '물체 높이', cw: '그림자 길이', ub: 'cm', uc: 'cm', bases: [120, 150, 160, 180, 200, 240, 300], pr: [20, 75], st: (a, b) => `높이가 ${b} cm인 물체의 그림자 길이가 ${a} cm예요.` },
      { bw: '타수', cw: '안타 수', ub: '타수', uc: '개', bases: [20, 40, 50, 80, 100], pr: [15, 45], st: (a, b, n) => `야구 선수 ${j(n, '이/가')} ${b}타수 중 안타를 ${a}개 쳤어요.` },
      { bw: '소금물의 양', cw: '소금의 양', ub: 'g', uc: 'g', bases: [80, 100, 200, 250, 400, 500], pr: [5, 30], st: (a, b) => `소금 ${a} g을 녹여 소금물 ${b} g을 만들었어요.` },
      { bw: '전체 넓이', cw: '꽃밭의 넓이', ub: 'm²', uc: 'm²', bases: [40, 50, 80, 100, 200], pr: [10, 60], st: (a, b) => `넓이가 ${b} m²인 공원에 넓이가 ${a} m²인 꽃밭을 만들었어요.` },
    ],
    u4s5: [
      { bw: '학급 문고 책 수', cw: '과학책 수', ub: '권', uc: '권', bases: [50, 80, 100, 120, 200, 250], pr: [10, 60], st: (a, b) => `학급 문고에 책이 ${b}권 있고, 그중 과학책이 ${a}권이에요.` },
      { bw: '전체 학생 수', cw: '운동을 좋아하는 학생 수', ub: '명', uc: '명', bases: [20, 25, 40, 50, 200, 300], pr: [10, 80], st: (a, b) => `학생 ${b}명 중 운동을 좋아하는 학생이 ${a}명이에요.` },
      { bw: '던진 횟수', cw: '넣은 횟수', ub: '번', uc: '번', bases: [10, 20, 25, 40, 50], pr: [20, 90], st: (a, b, n) => `${j(n, '이/가')} 공을 ${b}번 던져서 ${a}번 넣었어요.` },
      { bw: '밭 전체의 넓이', cw: '고추를 심은 넓이', ub: 'm²', uc: 'm²', bases: [40, 50, 80, 200, 400], pr: [10, 70], st: (a, b) => `넓이가 ${b} m²인 밭 중 ${a} m²에 고추를 심었어요.` },
    ],
    u4s6: [
      { bw: '투표수', cw: '득표수', ub: '표', uc: '표', bases: [200, 250, 400, 500, 800, 1000], pr: [10, 60], st: (a, b) => `${b}명이 투표한 선거에서 한 후보가 ${a}표를 얻었어요.` },
      { bw: '원래 가격', cw: '할인 금액', ub: '원', uc: '원', bases: [2000, 3000, 4000, 5000, 8000, 10000, 20000], pr: [5, 40], st: (a, b) => `원래 가격이 ${won(b)}인 물건을 ${won(a)} 할인해서 팔아요.` },
      { bw: '예금한 돈', cw: '이자', ub: '원', uc: '원', bases: [10000, 20000, 50000, 70000, 100000, 150000, 200000], pr: [1, 9], st: (a, b) => `은행에 ${won(b)}을 1년 동안 예금했더니 이자가 ${won(a)}이었어요.` },
      { bw: '설탕물의 양', cw: '설탕의 양', ub: 'g', uc: 'g', bases: [100, 200, 250, 300, 400, 500], pr: [5, 30], st: (a, b) => `설탕 ${a} g을 녹여 설탕물 ${b} g을 만들었어요.` },
      { bw: '만든 빵 수', cw: '판매된 빵 수', ub: '개', uc: '개', bases: [200, 300, 400, 500], pr: [30, 95], st: (a, b) => `빵집에서 빵을 ${b}개 만들어 ${a}개를 팔았어요.` },
    ],
  };
  const RATE_NAME = { 투표수: '득표율', '원래 가격': '할인율', '예금한 돈': '이자율', '설탕물의 양': '진하기', '소금물의 양': '진하기', '만든 빵 수': '판매율', 타수: '타율' };
  const rname = (c) => `${c.bw}에 대한 ${c.cw}의 비율${RATE_NAME[c.bw] ? `(${RATE_NAME[c.bw]})` : ''}`;
  // 상황 c에서 비교하는 양 a, 기준량 b (비율이 소단원 표현으로 깔끔하게)
  function pickAB(r, sid, c, opt = {}) {
    for (let t = 0; t < 80; t++) {
      const b = opt.b || r.pick(c.bases), p = r.int(c.pr[0], c.pr[1]);
      const a = (b * p) / 100;
      if (!Number.isInteger(a) || a <= 0 || a >= b) continue;
      if (!PCT(sid) && fr(a, b).d > 100) continue;
      if (opt.notFive && p % 5 === 0 && r.chance(0.6)) continue;
      return { a, b, p };
    }
    return null;
  }
  const RATE_SUBS = ['u4s3', 'u4s4', 'u4s5', 'u4s6'];

  // ======================================================================
  // u4s1 두 수 비교하기
  // ======================================================================
  const THINGS = [['빨간 구슬', '파란 구슬', '개'], ['사과', '귤', '개'], ['남학생', '여학생', '명'], ['연필', '색연필', '자루'], ['강아지', '고양이', '마리']];
  T_.push(A({
    id: 'u4s1-times', sub: 'u4s1', tiers: [1], styleName: '나눗셈으로 비교하기',
    build(r) {
      const [x, y, u] = r.pick(THINGS), a = r.int(2, 9), k = r.int(2, 8), b = a * k;
      return {
        text: `${x} ${a}${u}, ${y} ${b}${u}가 있어요. ${y} 수는 ${x} 수의 몇 배인가요?`,
        answer: NA(k, '배'),
        patterns: P([{ value: b - a, cause: 'concept', msg: `${b} - ${a}는 뺄셈으로 비교한 값이에요. 몇 배인지는 나눗셈으로 비교해요.` }, { value: b, cause: 'condition', msg: `${y}의 수예요. 몇 배인지 구해요.` }], k),
        hints: ['몇 배인지는 나눗셈으로 비교해요.', `${b} ÷ ${a}`, `${b} ÷ ${a} = ${k}`],
        solution: [`${b} ÷ ${a} = ${k}`, `${y} 수는 ${x} 수의 ${k}배예요.`],
        key: `u4s1-times|${x}|${a}|${b}`,
        data: { want: k },
      };
    },
  }));
  T_.push(A({
    id: 'u4s1-minus', sub: 'u4s1', tiers: [1], styleName: '뺄셈으로 비교하기',
    build(r) {
      const [x, y, u] = r.pick(THINGS), a = r.int(2, 15), b = a + r.int(3, 30);
      return {
        text: `${x} ${a}${u}, ${y} ${b}${u}가 있어요. ${y}${j(y, '은/는').slice(y.length)} ${x}보다 몇 ${u} 더 많은가요?`,
        answer: NA(b - a, u),
        patterns: P([{ value: b + a, cause: 'concept', msg: '더 많은 정도는 뺄셈으로 구해요.' }, { value: b % a === 0 ? b / a : null, cause: 'concept', msg: '몇 배가 아니라 몇 개 더 많은지 물었어요. 뺄셈으로 비교해요.' }], b - a),
        hints: ['몇 개 더 많은지는 뺄셈으로 비교해요.', `${b} - ${a}`, `${b} - ${a} = ${b - a}`],
        solution: [`${b} - ${a} = ${b - a}`],
        key: `u4s1-minus|${x}|${a}|${b}`,
        data: { want: b - a },
      };
    },
  }));
  // 모둠 표: 모둠 수와 모둠원 수
  function groupTable(k, n) {
    const head = ['모둠 수', ...Array.from({ length: n }, (_, i) => String(i + 1))];
    return { type: 'table', head, rows: [['모둠원 수(명)', ...Array.from({ length: n }, (_, i) => String((i + 1) * k))]] };
  }
  T_.push(A({
    id: 'u4s1-table', sub: 'u4s1', tiers: [1, 2], styleName: '표를 보고 관계 알기',
    build(r) {
      const k = r.int(3, 8), m = r.int(6, 15), f = r.int(0, 1);
      return {
        text: f === 0 ? `한 모둠에 ${k}명씩 앉아요. 모둠 수와 모둠원 수를 나타낸 표를 보고, 모둠이 ${m}개일 때 모둠원은 몇 명인지 구하세요.` : `한 모둠에 ${k}명씩 앉아요. 모둠원이 ${m * k}명이면 모둠은 몇 개인가요?`,
        figure: groupTable(k, 4),
        answer: f === 0 ? NA(m * k, '명') : NA(m, '개'),
        patterns: f === 0 ? P([{ value: m + k, cause: 'concept', msg: `모둠원 수는 모둠 수의 ${k}배예요. 더하지 않고 곱해요.` }, { value: m + 4 * k - 4, cause: 'concept', msg: '표에서 일정하게 늘어나는 만큼을 배로 생각해요.' }], m * k) : P([{ value: m * k - k, cause: 'concept', msg: `모둠원 수 ÷ ${k} = 모둠 수예요.` }, { value: m * k * k, cause: 'concept', msg: '모둠 수를 구할 때는 나누어요.' }], m),
        hints: ['표에서 모둠원 수는 모둠 수의 몇 배인지 찾아요.', `모둠원 수 = 모둠 수 × ${k}`, f === 0 ? `${m} × ${k} = ${m * k}` : `${m * k} ÷ ${k} = ${m}`],
        solution: [`모둠원 수 = 모둠 수 × ${k}`, f === 0 ? `${m} × ${k} = ${m * k}` : `모둠 수: ${m * k} ÷ ${k} = ${m}`],
        key: `u4s1-table|${f}|${k}|${m}`,
        data: { want: f === 0 ? m * k : m },
      };
    },
  }));
  T_.push(A({
    id: 'u4s1-change', sub: 'u4s1', tiers: [2], styleName: '변하는 것과 변하지 않는 것',
    build(r) {
      const k = r.int(2, 6), n = r.int(3, 6), f = r.int(0, 1);
      const diff = n * k - n, opts = ['나눗셈으로 비교한 값(몫)', '뺄셈으로 비교한 값(차)', '둘 다 변하지 않아요'];
      const ans = f === 0 ? opts[0] : opts[1];
      return {
        text: `한 모둠은 ${k}명이에요. 모둠 수가 1, 2, 3, …으로 늘어날 때 (모둠원 수)와 (모둠 수)를 비교했어요. ${f === 0 ? '모둠 수가 늘어나도 변하지 않는 것' : '모둠 수가 늘어나면 따라서 변하는 것'}을 고르세요.`,
        figure: groupTable(k, 4),
        answer: { type: 'choice', options: opts.map((o) => ({ text: o, correct: o === ans, ...(o === ans ? {} : { pattern: { cause: 'concept', msg: `모둠원 수 ÷ 모둠 수 = ${k}로 항상 같아요. 하지만 모둠원 수 - 모둠 수는 ${k - 1}, ${2 * k - 2}, ${3 * k - 3}, …으로 변해요.` } }) })) },
        keepOrder: true,
        hints: ['표의 값으로 뺄셈과 나눗셈을 각각 해 봐요.', `차: ${k} - 1 = ${k - 1}, ${2 * k} - 2 = ${2 * k - 2} → 변해요`, `몫: ${k} ÷ 1 = ${k}, ${2 * k} ÷ 2 = ${k} → 변하지 않아요`],
        solution: [`뺄셈: ${k - 1}, ${2 * k - 2}, ${3 * k - 3}, … (변해요)`, `나눗셈: ${k}, ${k}, ${k}, … (변하지 않아요)`, `${n}모둠일 때 차: ${diff}`],
        key: `u4s1-change|${f}|${k}|${n}`,
        data: { ans },
      };
    },
  }));
  T_.push(A({
    id: 'u4s1-sumtimes', sub: 'u4s1', tiers: [3], styleName: '합과 배로 두 수 구하기',
    build(r) {
      const [x, y, u] = r.pick(THINGS), a = r.int(2, 12), k = r.int(2, 6), s = a * (k + 1);
      return {
        text: `${x}${j(x, '와/과').slice(x.length)} ${y}${j(y, '이/가').slice(y.length)} 모두 ${s}${u} 있어요. ${y} 수가 ${x} 수의 ${k}배일 때, ${x}${j(x, '은/는').slice(x.length)} 몇 ${u}인가요?`,
        answer: NA(a, u),
        patterns: P([{ value: s % k === 0 ? s / k : null, cause: 'concept', msg: `${x}를 1로 보면 ${y}는 ${k}, 합은 ${k + 1}만큼이에요.` }, { value: a * k, cause: 'condition', msg: `${y}의 수예요. ${x}의 수를 물었어요.` }], a),
        hints: [`${x}의 수를 1로 보면 ${y}의 수는 ${k}로 볼 수 있어요.`, `합은 1 + ${k} = ${k + 1}만큼 → ${s} ÷ ${k + 1}`, `${s} ÷ ${k + 1} = ${a}`],
        solution: [`1 + ${k} = ${k + 1}`, `${x}: ${s} ÷ ${k + 1} = ${a}`],
        key: `u4s1-sumtimes|${x}|${a}|${k}`,
        data: { want: a },
      };
    },
  }));
  T_.push(A({
    id: 'u4s1-difftimes', sub: 'u4s1', tiers: [3], styleName: '차와 배로 두 수 구하기',
    build(r) {
      const [x, y, u] = r.pick(THINGS), a = r.int(2, 12), k = r.int(2, 6), d = a * (k - 1);
      return {
        text: `${y}${j(y, '은/는').slice(y.length)} ${x}보다 ${d}${u} 더 많고, ${y} 수는 ${x} 수의 ${k}배예요. ${y}${j(y, '은/는').slice(y.length)} 몇 ${u}인가요?`,
        answer: NA(a * k, u),
        patterns: P([{ value: a, cause: 'condition', msg: `${x}의 수예요. ${y}의 수를 물었어요.` }, { value: d * k, cause: 'concept', msg: `차 ${d}는 ${k} - 1 = ${k - 1}만큼이에요.` }], a * k),
        hints: [`${x}를 1로 보면 ${y}는 ${k}, 차는 ${k} - 1 = ${k - 1}만큼이에요.`, `${x}: ${d} ÷ ${k - 1} = ${a}`, `${y}: ${a} × ${k} = ${a * k}`],
        solution: [`${k} - 1 = ${k - 1}`, `${x}: ${d} ÷ ${k - 1} = ${a}`, `${y}: ${a} × ${k} = ${a * k}`],
        key: `u4s1-difftimes|${x}|${a}|${k}`,
        data: { want: a * k },
      };
    },
  }));
  T_.push(A({
    id: 'u4s1-recipe', sub: 'u4s1', tiers: [2], styleName: '같은 배로 늘리기',
    build(r) {
      const it = r.pick([['밀가루', '물', '컵'], ['주스 원액', '물', '컵'], ['쌀', '물', '컵'], ['흰 물감', '파란 물감', '숟가락']]);
      const x = r.int(1, 4), y = r.int(2, 7);
      if (x === y) return null;
      const m = r.int(2, 6);
      return {
        text: `${it[0]} ${x}${it[2]}에 ${it[1]} ${y}${it[2]}의 비율로 섞어요. ${it[0]}를 ${x * m}${it[2]} 넣으면 ${it[1]}은 몇 ${it[2]} 넣어야 하나요?`.replace(`${it[0]}를`, j(it[0], '을/를')).replace(`${it[1]}은`, j(it[1], '은/는')),
        answer: NA(y * m, it[2]),
        patterns: P([{ value: y + x * m - x, cause: 'concept', msg: `${it[0]}가 ${m}배가 되었으니 ${it[1]}도 ${m}배가 되어야 해요. 차를 같게 하면 안 돼요.` }, { value: x * m * y, cause: 'calc', msg: `${it[0]}가 몇 배가 되었는지 먼저 구해요.` }], y * m),
        hints: [`${it[0]}: ${x}${it[2]} → ${x * m}${it[2]}이면 몇 배일까요?`, `${x * m} ÷ ${x} = ${m}(배)`, `${it[1]}도 ${m}배: ${y} × ${m} = ${y * m}`],
        solution: [`${x * m} ÷ ${x} = ${m}`, `${y} × ${m} = ${y * m}`],
        key: `u4s1-recipe|${it[0]}|${x}|${y}|${m}`,
        data: { want: y * m },
      };
    },
  }));
  T_.push(A({
    id: 'u4s1-chairs', sub: 'u4s1', tiers: [2, 3], styleName: '규칙이 있는 두 양',
    build(r) {
      const per = r.int(3, 6), t = r.int(5, 15), f = r.int(0, 1);
      const it = r.pick([['식탁', '의자', '개'], ['자전거', '바퀴', '개'], ['세발자전거', '바퀴', '개'], ['꽃병', '꽃', '송이']]);
      const k = it[1] === '바퀴' ? (it[0] === '자전거' ? 2 : 3) : per;
      return {
        text: f === 0 ? `${it[0]} 1개에 ${it[1]}가 ${k}${it[2]}씩 있어요. ${it[0]}가 ${t}개이면 ${it[1]}는 몇 ${it[2]}인가요?` : `${it[0]} 1개에 ${it[1]}가 ${k}${it[2]}씩 있어요. ${it[1]}가 ${t * k}${it[2]}이면 ${it[0]}는 몇 개인가요?`,
        answer: f === 0 ? NA(t * k, it[2]) : NA(t, '개'),
        patterns: f === 0 ? P([{ value: t + k, cause: 'concept', msg: `${it[1]} 수는 ${it[0]} 수의 ${k}배예요.` }], t * k) : P([{ value: t * k * k, cause: 'concept', msg: `${it[0]} 수는 ${it[1]} 수를 ${k}로 나눈 것이에요.` }, { value: t * k - k, cause: 'concept', msg: '빼지 말고 나누어요.' }], t),
        hints: [`${it[1]} 수는 ${it[0]} 수의 ${k}배예요.`, f === 0 ? `${t} × ${k}` : `${t * k} ÷ ${k}`, f === 0 ? `${t} × ${k} = ${t * k}` : `${t * k} ÷ ${k} = ${t}`],
        solution: [`${it[1]} 수 = ${it[0]} 수 × ${k}`, f === 0 ? `${t} × ${k} = ${t * k}` : `${t * k} ÷ ${k} = ${t}`],
        key: `u4s1-chairs|${f}|${it[0]}|${k}|${t}`,
        data: { want: f === 0 ? t * k : t },
      };
    },
  }));
  T_.push(A({
    id: 'u4s1-age', sub: 'u4s1', tiers: [3], styleName: '나이로 비교하기',
    build(r) {
      const c = r.int(8, 13), k = r.int(3, 4), m = c * k, y = r.int(2, 6), nm = who(r);
      const f = r.int(0, 1);
      if (f === 0) {
        return {
          text: `올해 ${nm}는 ${c}살, 어머니는 ${m}살이에요. ${y}년 뒤에 어머니는 ${nm}보다 몇 살 더 많은가요?`.replace(`${nm}는`, j(nm, '은/는')),
          answer: NA(m - c, '살'),
          patterns: P([{ value: m - c + y, cause: 'concept', msg: '두 사람 모두 똑같이 나이를 먹어요. 나이의 차는 변하지 않아요.' }, { value: m - c - y, cause: 'concept', msg: '나이의 차는 몇 년이 지나도 그대로예요.' }], m - c),
          hints: ['해마다 두 사람 모두 1살씩 많아져요.', '그래서 뺄셈으로 비교한 나이의 차는 변하지 않아요.', `${m} - ${c} = ${m - c}`],
          solution: [`올해 나이의 차: ${m} - ${c} = ${m - c}`, `${y}년 뒤에도 차는 같아요: ${m - c}`],
          key: `u4s1-age|0|${c}|${m}|${y}`,
          data: { want: m - c },
        };
      }
      const a2 = m + y, c2 = c + y;
      if (a2 % c2 === 0) return null;
      const ans = c2 * (k - 1) === a2 - c2 ? null : null;
      return {
        text: `올해 ${nm}는 ${c}살, 어머니는 ${m}살이에요. 올해 어머니의 나이는 ${nm} 나이의 몇 배인가요?`.replace(`${nm}는`, j(nm, '은/는')),
        answer: NA(k, '배'),
        patterns: P([{ value: m - c, cause: 'concept', msg: '몇 배인지는 나눗셈으로 비교해요.' }, { value: ans, cause: 'calc', msg: '' }], k),
        hints: ['몇 배인지는 나눗셈으로 비교해요.', `${m} ÷ ${c}`, `${m} ÷ ${c} = ${k}`],
        solution: [`${m} ÷ ${c} = ${k}`],
        key: `u4s1-age|1|${c}|${m}`,
        data: { want: k },
      };
    },
  }));
  // 사고력 u4s1
  T_.push(B({
    id: 'u4s1-rule', sub: 'u4s1', styleName: '표의 규칙 찾기',
    build(r) {
      const k = r.int(2, 9), n = r.int(5, 12);
      const it = r.pick([['상자 수', '사탕 수(개)'], ['봉지 수', '빵 수(개)'], ['묶음 수', '연필 수(자루)']]);
      return {
        text: `${it[0]}와 ${it[1].replace(/\(.*\)/, '')}의 관계를 나타낸 표예요. ${it[0]}가 ${n}일 때 ${it[1].replace(/\(.*\)/, '')}는 얼마인가요?`.replace(`${it[0]}와`, j(it[0], '와/과')).replace(`${it[0]}가`, j(it[0], '이/가')),
        figure: { type: 'table', head: [it[0], '1', '2', '3', '4'], rows: [[it[1], String(k), String(2 * k), String(3 * k), String(4 * k)]] },
        answer: NA(n * k),
        patterns: P([{ value: 4 * k + (n - 4), cause: 'concept', msg: `늘어나는 수를 1로 보면 안 돼요. ${it[0]}가 1 늘 때 ${k}씩 늘어요.` }, { value: n + k, cause: 'concept', msg: `나눗셈으로 비교하면 항상 ${k}예요. ${n} × ${k}를 해요.` }], n * k),
        hints: ['아래 수를 위 수로 나누어 봐요.', `항상 ${k}배예요.`, `${n} × ${k} = ${n * k}`],
        solution: [`${k} ÷ 1 = ${k}, ${2 * k} ÷ 2 = ${k} → 항상 ${k}배`, `${n} × ${k} = ${n * k}`],
        key: `u4s1-rule|${it[0]}|${k}|${n}`,
        data: { want: n * k },
      };
    },
  }));
  if (TB.oxWhy) {
    T_.push(wrap(TB.oxWhy({
      id: 'u4s1-ox', unit: 4, sub: 'u4s1',
      gen(r) {
        const k = r.int(2, 6), f = r.int(0, 2);
        if (f === 0) return { statement: `한 모둠에 ${k}명씩일 때, 모둠 수가 늘어나도 (모둠원 수) - (모둠 수)는 변하지 않아요.`, truth: false, why: `차는 ${k - 1}, ${2 * k - 2}, ${3 * k - 3}, …으로 변해요. 변하지 않는 것은 나눗셈으로 비교한 값 ${k}예요.`, wrong: ['모둠원 수와 모둠 수가 같이 늘어나기 때문이에요.', '모둠원 수가 모둠 수보다 항상 크기 때문이에요.'], key: `${f}|${k}` };
        if (f === 1) return { statement: `한 모둠에 ${k}명씩일 때, 모둠 수가 늘어나도 (모둠원 수) ÷ (모둠 수)는 항상 ${k}예요.`, truth: true, why: `모둠원 수는 언제나 모둠 수의 ${k}배이기 때문이에요.`, wrong: ['모둠 수가 늘어나면 몫도 커지기 때문이에요.', '모둠원 수에서 모둠 수를 빼면 항상 같기 때문이에요.'], key: `${f}|${k}` };
        const a = r.int(8, 12), b = a + r.int(20, 30);
        return { statement: `올해 ${a}살과 ${b}살인 두 사람의 나이의 차는 10년 뒤에 더 커져요.`, truth: false, why: '두 사람 모두 똑같이 10살씩 많아지니 나이의 차는 변하지 않기 때문이에요.', wrong: ['나이가 많을수록 더 빨리 나이를 먹기 때문이에요.', '나이의 배는 변하지 않기 때문이에요.'], key: `${f}|${a}|${b}` };
      },
    })));
  }
  T_.push(B({
    id: 'u4s1-blocks', sub: 'u4s1', styleName: '도형을 이어 붙인 수',
    build(r) {
      const n = r.int(6, 20), shape = r.pick([['삼각형', 3], ['사각형', 4], ['오각형', 5]]);
      const ans = (shape[1] - 1) * n + 1;
      return {
        text: `성냥개비로 ${shape[0]}을 옆으로 한 줄로 이어 만들어요. ${shape[0]} 1개에는 ${shape[1]}개, 2개에는 ${2 * shape[1] - 1}개, 3개에는 ${3 * shape[1] - 2}개가 필요해요. ${shape[0]} ${n}개를 만들려면 성냥개비는 몇 개 필요한가요?`,
        answer: NA(ans, '개'),
        patterns: P([{ value: shape[1] * n, cause: 'concept', msg: '이어 붙이면 맞닿는 한 개를 같이 써요. 하나 더 만들 때마다 늘어나는 수를 세요.' }, { value: (shape[1] - 1) * n, cause: 'calc', msg: '처음 1개를 빠뜨렸어요.' }], ans),
        hints: [`하나를 더 만들 때마다 ${shape[1] - 1}개씩 늘어요.`, `${shape[0]} ${n}개: 1 + ${shape[1] - 1} × ${n}`, `1 + ${shape[1] - 1} × ${n} = ${ans}`],
        solution: [`늘어나는 수: ${shape[1] - 1}`, `${shape[1] - 1} × ${n} = ${(shape[1] - 1) * n}`, `1 + ${(shape[1] - 1) * n} = ${ans}`],
        key: `u4s1-blocks|${shape[0]}|${n}`,
        data: { want: ans },
      };
    },
  }));
  T_.push(B({
    id: 'u4s1-whoami', sub: 'u4s1', styleName: '두 수를 맞혀요',
    build(r) {
      const a = r.int(2, 15), k = r.int(2, 6), b = a * k, f = r.int(0, 1);
      return {
        text: f === 0 ? `두 수가 있어요. 큰 수는 작은 수의 ${k}배이고, 두 수의 차는 ${b - a}예요. 큰 수는 얼마인가요?` : `두 수가 있어요. 큰 수는 작은 수의 ${k}배이고, 두 수의 합은 ${a + b}예요. 작은 수는 얼마인가요?`,
        answer: NA(f === 0 ? b : a),
        patterns: P(f === 0 ? [{ value: a, cause: 'condition', msg: '작은 수예요. 큰 수를 물었어요.' }] : [{ value: b, cause: 'condition', msg: '큰 수예요. 작은 수를 물었어요.' }], f === 0 ? b : a),
        hints: [`작은 수를 1로 보면 큰 수는 ${k}`, f === 0 ? `차는 ${k - 1}만큼: 작은 수 = ${b - a} ÷ ${k - 1} = ${a}` : `합은 ${k + 1}만큼: 작은 수 = ${a + b} ÷ ${k + 1} = ${a}`, f === 0 ? `큰 수 = ${a} × ${k} = ${b}` : `작은 수: ${a}`],
        solution: f === 0 ? [`작은 수: ${b - a} ÷ ${k - 1} = ${a}`, `큰 수: ${a} × ${k} = ${b}`] : [`작은 수: ${a + b} ÷ ${k + 1} = ${a}`],
        key: `u4s1-whoami|${f}|${a}|${k}`,
        data: { want: f === 0 ? b : a },
      };
    },
  }));
  // 최상위 u4s1
  T_.push(TOP({
    id: 'u4s1-top-age', sub: 'u4s1', styleName: '최상위: 몇 년 뒤에 몇 배가 될까요',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const c0 = r.int(5, 12), k = r.int(2, 3), x = r.int(2, 12), c = c0 + x, m = k * c - x;
      if (m - c0 < 20 || m > 50) return null;
      const nm = who(r);
      if (f === 0) {
        return {
          text: `올해 ${nm}는 ${c0}살이고 아버지는 ${m}살이에요. 아버지의 나이가 ${nm} 나이의 ${k}배가 되는 것은 몇 년 뒤인가요?`.replace(`${nm}는`, j(nm, '은/는')),
          answer: NA(x, '년'),
          patterns: P([{ value: m % c0 === 0 ? m / c0 : null, cause: 'concept', msg: '올해 몇 배인지를 구했어요. 몇 년 뒤를 구해야 해요.' }, { value: c, cause: 'condition', msg: `그때 ${nm}의 나이예요. 몇 년 뒤인지 구해요.` }], x),
          hints: [`나이의 차는 변하지 않아요: ${m} - ${c0} = ${m - c0}(살)`, `${k}배가 될 때 ${nm}의 나이를 1로 보면 차는 ${k} - 1 = ${k - 1}만큼 → ${nm}: ${m - c0} ÷ ${k - 1} = ${c}(살)`, `${c} - ${c0} = ${x}(년)`],
          solution: [`나이의 차: ${m} - ${c0} = ${m - c0}`, `${k}배일 때 ${nm}: ${m - c0} ÷ ${k - 1} = ${c}`, `몇 년 뒤: ${c} - ${c0} = ${x}`],
          key: `u4s1-top-age|0|${c0}|${m}|${k}`,
          data: { want: x },
        };
      }
      const D_ = m - c0;
      return {
        text: `아버지와 ${nm}의 나이의 합은 올해 ${m + c0}살이고, 아버지는 ${nm}보다 ${D_}살 많아요. 몇 년 뒤에 아버지의 나이가 ${nm} 나이의 ${k}배가 되나요?`,
        answer: NA(x, '년'),
        patterns: P([{ value: c0, cause: 'condition', msg: `올해 ${nm}의 나이예요. 몇 년 뒤인지 더 구해요.` }, { value: c, cause: 'condition', msg: `그때 ${nm}의 나이예요.` }], x),
        hints: [`올해 ${nm}: (${m + c0} - ${D_}) ÷ 2 = ${c0}(살)`, `${k}배가 될 때 ${nm}: ${D_} ÷ ${k - 1} = ${c}(살)`, `${c} - ${c0} = ${x}(년)`],
        solution: [`올해 ${nm}: (${m + c0} - ${D_}) ÷ 2 = ${c0}`, `${k}배일 때 ${nm}: ${D_} ÷ ${k - 1} = ${c}`, `몇 년 뒤: ${c} - ${c0} = ${x}`],
        key: `u4s1-top-age|1|${c0}|${m}|${k}`,
        data: { want: x },
      };
    },
  }));
  T_.push(TOP({
    id: 'u4s1-top-move', sub: 'u4s1', styleName: '최상위: 옮긴 뒤 몇 배가 되게',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const [x, y, u] = r.pick(THINGS);
      const a2 = r.int(3, 10), k = r.int(2, 4), b2 = a2 * k, mv = r.int(2, 8);
      const a = a2 + mv, b = b2 - mv;
      if (b <= a) return null;
      return {
        text: f === 0 ? `${x} ${a}${u}와 ${y} ${b}${u}가 있어요. ${x}에서 몇 ${u}를 ${y} 쪽으로 옮겼더니 ${y} 수가 ${x} 수의 ${k}배가 되었어요. 옮긴 ${x}${j(x, '은/는').slice(x.length)} 몇 ${u}인가요?` : `${x} ${a}${u}와 ${y} ${b}${u}가 있어요. ${x}에서 ${mv}${u}를 ${y} 쪽으로 옮기면 ${y} 수는 ${x} 수의 몇 배가 되나요?`,
        answer: f === 0 ? NA(mv, u) : NA(k, '배'),
        patterns: f === 0 ? P([{ value: a2, cause: 'condition', msg: `옮긴 뒤 남은 ${x}의 수예요.` }, { value: b2, cause: 'condition', msg: `옮긴 뒤 ${y}의 수예요.` }], mv) : P([{ value: b2 - a2, cause: 'concept', msg: '몇 배인지는 나눗셈으로 비교해요.' }], k),
        hints: [`옮겨도 전체 수는 같아요: ${a} + ${b} = ${a + b}(${u})`, `${x}를 1로 보면 전체는 ${k + 1}만큼 → ${x}: ${a + b} ÷ ${k + 1} = ${a2}(${u})`, f === 0 ? `옮긴 수: ${a} - ${a2} = ${mv}(${u})` : `${b2} ÷ ${a2} = ${k}(배)`],
        solution: f === 0 ? [`전체: ${a} + ${b} = ${a + b}`, `옮긴 뒤 ${x}: ${a + b} ÷ ${k + 1} = ${a2}`, `옮긴 수: ${a} - ${a2} = ${mv}`] : [`옮긴 뒤 ${x}: ${a} - ${mv} = ${a2}`, `옮긴 뒤 ${y}: ${b} + ${mv} = ${b2}`, `${b2} ÷ ${a2} = ${k}`],
        key: `u4s1-top-move|${f}|${x}|${a}|${b}|${k}`,
        data: { want: f === 0 ? mv : k },
      };
    },
  }));
  T_.push(TOP({
    id: 'u4s1-top-tables', sub: 'u4s1', styleName: '최상위: 붙여 놓은 탁자의 의자',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const n = r.int(6, 20);
      const ans = 2 * n + 2;
      if (f === 0) {
        return {
          text: `정사각형 탁자 한 개에는 의자를 4개 놓을 수 있어요. 탁자를 한 줄로 이어 붙이면 탁자 2개에 의자 6개, 3개에 8개를 놓을 수 있어요. 탁자 ${n}개를 한 줄로 이어 붙이면 의자는 몇 개 놓을 수 있나요?`,
          answer: NA(ans, '개'),
          patterns: P([{ value: 4 * n, cause: 'concept', msg: '이어 붙이면 맞닿은 쪽에는 의자를 놓을 수 없어요.' }, { value: 2 * n, cause: 'calc', msg: '양 끝의 의자 2개를 빠뜨렸어요.' }], ans),
          hints: ['탁자가 1개 늘 때마다 의자는 2개씩 늘어요.', `양 끝 2개 + 탁자마다 위아래 2개`, `2 × ${n} + 2 = ${ans}`],
          solution: [`탁자마다 위아래: 2 × ${n} = ${2 * n}`, `양 끝 더하기: ${2 * n} + 2 = ${ans}`],
          key: `u4s1-top-tables|0|${n}`,
          data: { want: ans },
        };
      }
      const chairs = ans;
      return {
        text: `정사각형 탁자를 한 줄로 이어 붙여 의자를 놓아요. 탁자 1개에 4개, 2개에 6개, 3개에 8개를 놓을 수 있어요. 학생 ${chairs}명이 모두 앉으려면 탁자는 적어도 몇 개를 이어 붙여야 하나요?`,
        answer: NA(n, '개'),
        patterns: P([{ value: chairs / 2, cause: 'calc', msg: '양 끝의 의자 2개를 먼저 빼고 생각해요.' }, { value: Math.ceil(chairs / 4), cause: 'concept', msg: '이어 붙이면 탁자 하나에 4명씩 앉을 수 없어요.' }], n),
        hints: ['의자 수 = 2 × (탁자 수) + 2', `2 × (탁자 수) = ${chairs} - 2 = ${chairs - 2}`, `탁자 수: ${chairs - 2} ÷ 2 = ${n}`],
        solution: [`${chairs} - 2 = ${chairs - 2}`, `탁자 수: ${chairs - 2} ÷ 2 = ${n}`],
        key: `u4s1-top-tables|1|${n}`,
        data: { want: n },
      };
    },
  }));
  T_.push(TOP({
    id: 'u4s1-top-three', sub: 'u4s1', styleName: '최상위: 세 사람이 가진 수',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = r.int(2, 9), k1 = r.int(2, 4), k2 = r.int(2, 3);
      const b = a * k1, c = b * k2, s = a + b + c;
      const [x, y, z] = r.sample(W.names, 3);
      const ask = f === 0 ? a : c;
      return {
        text: `${x}, ${y}, ${z}가 가진 구슬은 모두 ${s}개예요. ${y}의 구슬 수는 ${x}의 ${k1}배이고, ${z}의 구슬 수는 ${y}의 ${k2}배예요. ${f === 0 ? x : z}의 구슬은 몇 개인가요?`.replace(`${z}가`, j(z, '이/가')),
        answer: NA(ask, '개'),
        patterns: P([{ value: f === 0 ? c : a, cause: 'condition', msg: '누구의 구슬 수를 물었는지 다시 읽어요.' }, { value: b, cause: 'condition', msg: `${y}의 구슬 수예요.` }, { value: s % (1 + k1 + k2) === 0 ? s / (1 + k1 + k2) : null, cause: 'concept', msg: `${z}는 ${x}의 ${k1} × ${k2} = ${k1 * k2}배예요.` }], ask),
        hints: [`${x}를 1로 보면 ${y}는 ${k1}, ${z}는 ${k1} × ${k2} = ${k1 * k2}`, `전체는 1 + ${k1} + ${k1 * k2} = ${1 + k1 + k1 * k2}만큼 → ${x}: ${s} ÷ ${1 + k1 + k1 * k2} = ${a}`, f === 0 ? `${x}: ${a}개` : `${z}: ${a} × ${k1 * k2} = ${c}`],
        solution: [`${z}는 ${x}의 ${k1} × ${k2} = ${k1 * k2}배`, `1 + ${k1} + ${k1 * k2} = ${1 + k1 + k1 * k2}`, `${x}: ${s} ÷ ${1 + k1 + k1 * k2} = ${a}`, ...(f === 0 ? [] : [`${z}: ${a} × ${k1 * k2} = ${c}`])],
        key: `u4s1-top-three|${f}|${a}|${k1}|${k2}`,
        data: { want: ask },
      };
    },
  }));
  T_.push(TOP({
    id: 'u4s1-top-mix', sub: 'u4s1', styleName: '최상위: 같은 배로 섞은 양',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const x = r.int(1, 4), y = r.int(2, 6);
      if (x >= y) return null;
      const m = r.int(3, 9), tot = (x + y) * m;
      const it = r.pick([['흰 물감', '파란 물감'], ['주스 원액', '물'], ['시멘트', '모래']]);
      return {
        text: f === 0 ? `${it[0]} ${x}컵에 ${it[1]} ${y}컵을 섞는 것과 같은 배로 섞어서 모두 ${tot}컵을 만들려고 해요. ${it[1]}은 몇 컵 필요한가요?`.replace(`${it[1]}은`, j(it[1], '은/는')) : `${it[0]} ${x}컵에 ${it[1]} ${y}컵을 섞는 것과 같은 배로 섞어요. ${it[1]}을 ${it[0]}보다 ${(y - x) * m}컵 더 많이 넣었다면 모두 몇 컵을 만들었나요?`.replace(`${it[1]}을`, j(it[1], '을/를')),
        answer: f === 0 ? NA(y * m, '컵') : NA(tot, '컵'),
        patterns: f === 0 ? P([{ value: x * m, cause: 'condition', msg: `${it[0]}의 양이에요.` }, { value: m, cause: 'condition', msg: '몇 배인지까지만 구했어요.' }], y * m) : P([{ value: y * m, cause: 'condition', msg: `${it[1]}의 양이에요. 모두 몇 컵인지 구해요.` }, { value: m, cause: 'condition', msg: '몇 배인지까지만 구했어요.' }], tot),
        hints: [f === 0 ? `한 번 섞을 때 ${x} + ${y} = ${x + y}(컵)` : `한 번 섞을 때 차: ${y} - ${x} = ${y - x}(컵)`, f === 0 ? `${tot} ÷ ${x + y} = ${m}(배)` : `${(y - x) * m} ÷ ${y - x} = ${m}(배)`, f === 0 ? `${it[1]}: ${y} × ${m} = ${y * m}(컵)` : `모두: ${x + y} × ${m} = ${tot}(컵)`],
        solution: f === 0 ? [`한 번에: ${x} + ${y} = ${x + y}`, `몇 배: ${tot} ÷ ${x + y} = ${m}`, `${it[1]}: ${y} × ${m} = ${y * m}`] : [`한 번의 차: ${y} - ${x} = ${y - x}`, `몇 배: ${(y - x) * m} ÷ ${y - x} = ${m}`, `모두: ${x + y} × ${m} = ${tot}`],
        key: `u4s1-top-mix|${f}|${x}|${y}|${m}`,
        data: { want: f === 0 ? y * m : tot },
      };
    },
  }));
  T_.push(TOP({
    id: 'u4s1-top-coins', sub: 'u4s1', styleName: '최상위: 동전의 개수와 금액',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const n1 = r.int(3, 12), k = r.int(2, 4), n2 = n1 * k;
      const total = 500 * n1 + 100 * n2;
      return {
        text: f === 0 ? `500원짜리 동전과 100원짜리 동전이 있어요. 100원짜리 동전의 수는 500원짜리 동전의 수의 ${k}배이고, 모두 ${won(total)}이에요. 500원짜리 동전은 몇 개인가요?` : `500원짜리 동전과 100원짜리 동전이 있어요. 100원짜리 동전의 수는 500원짜리 동전의 수의 ${k}배이고, 모두 ${won(total)}이에요. 동전은 모두 몇 개인가요?`,
        answer: f === 0 ? NA(n1, '개') : NA(n1 + n2, '개'),
        patterns: P([{ value: f === 0 ? n2 : n1, cause: 'condition', msg: '무엇을 물었는지 다시 읽어요.' }, { value: Math.floor(total / 600), cause: 'concept', msg: `500원짜리 1개마다 100원짜리가 ${k}개씩 함께 있어요.` }], f === 0 ? n1 : n1 + n2),
        hints: [`500원짜리 1개와 100원짜리 ${k}개를 한 묶음으로: 500 + 100 × ${k} = ${500 + 100 * k}(원)`, `묶음 수: ${total} ÷ ${500 + 100 * k} = ${n1}`, f === 0 ? `500원짜리: ${n1}개` : `동전 수: ${n1} × ${k + 1} = ${n1 + n2}(개)`],
        solution: [`한 묶음: 500 + ${100 * k} = ${500 + 100 * k}`, `묶음 수: ${total} ÷ ${500 + 100 * k} = ${n1}`, ...(f === 0 ? [] : [`동전 수: ${n1} × ${k + 1} = ${n1 + n2}`])],
        key: `u4s1-top-coins|${f}|${n1}|${k}`,
        data: { want: f === 0 ? n1 : n1 + n2 },
      };
    },
  }));

  // ======================================================================
  // u4s2 비
  // ======================================================================
  const SAY = [
    (a, b) => `${a} 대 ${b}`,
    (a, b) => `${b}에 대한 ${a}의 비`,
    (a, b) => `${a}의 ${b}에 대한 비`,
    (a, b) => `${a}${j(String(a), '와/과').slice(String(a).length)} ${b}의 비`,
  ];
  T_.push(A({
    id: 'u4s2-write', sub: 'u4s2', tiers: [1], styleName: '비를 기호로 나타내기',
    build(r) {
      let a = r.int(1, 15), b = r.int(2, 20);
      if (a === b) return null;
      const f = r.int(0, 3), say = SAY[f](a, b);
      return {
        text: `"${say}"를 비로 나타내세요.`.replace(`${say}"를`, `${say}"${j(say, '을/를').slice(say.length)}`),
        answer: PAIR(a, b),
        patterns: PP([{ value: [b, a], cause: 'concept', msg: f === 1 ? `"${b}에 대한"이 붙은 ${b}가 기준량이에요. 기준량은 : 의 오른쪽에 써요.` : '앞뒤가 바뀌었어요. 기준량은 : 의 오른쪽에 써요.' }], [a, b]),
        hints: ['기준량은 : 의 오른쪽, 비교하는 양은 : 의 왼쪽에 써요.', f === 1 ? `"${b}에 대한" → 기준량 ${b}` : f === 2 ? `"${b}에 대한 비" → 기준량 ${b}` : `뒤에 오는 ${b}가 기준량이에요.`, `${a} : ${b}`],
        solution: [`기준량: ${b}, 비교하는 양: ${a}`, `비: ${a} : ${b}`],
        key: `u4s2-write|${f}|${a}|${b}`,
        data: { want: [a, b] },
      };
    },
  }));
  T_.push(A({
    id: 'u4s2-base', sub: 'u4s2', tiers: [1], styleName: '기준량과 비교하는 양 찾기',
    build(r) {
      const a = r.int(1, 30), b = r.int(2, 40);
      if (a === b) return null;
      return {
        text: `비 ${a} : ${b}에서 기준량과 비교하는 양을 각각 구하세요.`,
        answer: PAIR(b, a, ['기준량', '비교하는 양']),
        patterns: PP([{ value: [a, b], cause: 'concept', msg: '기준량은 : 의 오른쪽에 있는 수예요.' }], [b, a]),
        hints: ['기호 : 의 오른쪽에 있는 수가 기준량이에요.', '기호 : 의 왼쪽에 있는 수가 비교하는 양이에요.', `기준량 ${b}, 비교하는 양 ${a}`],
        solution: [`기준량: ${b}`, `비교하는 양: ${a}`],
        key: `u4s2-base|${a}|${b}`,
        data: { want: [b, a] },
      };
    },
  }));
  T_.push(A({
    id: 'u4s2-diffbase', sub: 'u4s2', tiers: [2], styleName: '기준량이 다른 하나 찾기',
    build(r) {
      const x = r.int(3, 9), y = r.int(2, 9);
      if (x === y) return null;
      // 기준량이 x인 것 3개, y인 것 1개
      const same = r.sample([0, 1, 2, 3], 3).map((f) => SAY[f]);
      const odd = r.int(0, 3);
      const items = same.map((g) => ({ t: g(y, x), base: x }));
      items.splice(odd, 0, { t: r.chance(0.5) ? `${x} : ${y}` : SAY[r.int(0, 3)](x, y), base: y });
      if (new Set(items.map((i) => i.t)).size < 4) return null;
      const opts = items.map((it, i) => ({ text: `${GIYEOK[i]} ${it.t}`, correct: it.base === y, ...(it.base === y ? {} : { pattern: { cause: 'concept', msg: `${it.t}의 기준량은 ${x}예요.` } }) }));
      const ans = opts[odd].text;
      return {
        text: '기준량이 나머지와 다른 하나를 고르세요.',
        answer: { type: 'choice', options: opts },
        keepOrder: true,
        hints: ['각각을 기호 : 를 써서 비로 나타내 봐요.', '기호 : 의 오른쪽 수가 기준량이에요.', `기준량이 ${y}인 것: ${ans}`],
        solution: items.map((it, i) => `${GIYEOK[i]} 기준량 ${it.base}`),
        key: `u4s2-diffbase|${items.map((i) => i.t).join('/')}`,
        data: { ans },
      };
    },
  }));
  T_.push(A({
    id: 'u4s2-rest', sub: 'u4s2', tiers: [2], styleName: '전체에서 나머지의 비',
    build(r) {
      const tot = r.int(15, 35), boys = r.int(5, tot - 5), girls = tot - boys, nm = who(r);
      const f = r.int(0, 2);
      const qs = [['전체 학생 수에 대한 여학생 수의 비', [girls, tot]], ['남학생 수에 대한 여학생 수의 비', [girls, boys]], ['여학생 수의 전체 학생 수에 대한 비', [girls, tot]]];
      const [q, want] = qs[f];
      return {
        text: `${nm}네 반 학생은 모두 ${tot}명이에요. 남학생이 ${boys}명일 때, ${q}를 구하세요.`,
        answer: PAIR(want[0], want[1]),
        patterns: PP([{ value: [want[1], want[0]], cause: 'concept', msg: '기준량은 : 의 오른쪽에 써요.' }, { value: [boys, tot], cause: 'condition', msg: `여학생 수는 ${tot} - ${boys} = ${girls}(명)이에요.` }, { value: [boys, girls], cause: 'condition', msg: '남학생과 여학생이 바뀌었어요.' }], want),
        hints: [`여학생 수: ${tot} - ${boys} = ${girls}(명)`, `기준량: ${f === 1 ? '남학생 수' : '전체 학생 수'}`, `${want[0]} : ${want[1]}`],
        solution: [`여학생: ${tot} - ${boys} = ${girls}`, `비: ${want[0]} : ${want[1]}`],
        key: `u4s2-rest|${f}|${tot}|${boys}`,
        data: { want },
      };
    },
  }));
  T_.push(A({
    id: 'u4s2-cells', sub: 'u4s2', tiers: [1, 2], styleName: '색칠한 부분의 비',
    build(r) {
      const cols = r.int(3, 6), rows = r.int(2, 5), tot = cols * rows, k = r.int(1, tot - 1);
      const on = r.sample(Array.from({ length: tot }, (_, i) => i), k);
      const f = r.int(0, 1);
      const want = f === 0 ? [k, tot] : [tot - k, k];
      return {
        text: f === 0 ? '전체에 대한 색칠한 부분의 비를 구하세요.' : '색칠한 부분에 대한 색칠하지 않은 부분의 비를 구하세요.',
        figure: { type: 'cells', cols, rows, on },
        answer: PAIR(want[0], want[1]),
        patterns: PP([{ value: [want[1], want[0]], cause: 'concept', msg: '"…에 대한"이 붙은 쪽이 기준량이에요. : 의 오른쪽에 써요.' }, { value: f === 0 ? [k, tot - k] : [tot - k, tot], cause: 'condition', msg: '기준량이 무엇인지 다시 읽어요.' }], want),
        hints: [`전체 ${tot}칸, 색칠한 칸 ${k}칸, 색칠하지 않은 칸 ${tot - k}칸`, f === 0 ? '기준량: 전체' : '기준량: 색칠한 부분', `${want[0]} : ${want[1]}`],
        solution: [`전체 ${tot}칸, 색칠 ${k}칸`, `비: ${want[0]} : ${want[1]}`],
        key: `u4s2-cells|${f}|${cols}|${rows}|${on.sort((x, y) => x - y).join(',')}`,
        data: { want },
      };
    },
  }));
  T_.push(A({
    id: 'u4s2-rect', sub: 'u4s2', tiers: [2], styleName: '가로와 세로의 비',
    build(r) {
      const w = r.int(3, 15), h = r.int(3, 15), f = r.int(0, 1);
      if (w === h) return null;
      const want = f === 0 ? [w, h] : [h, w];
      return {
        text: `가로가 ${w} cm, 세로가 ${h} cm인 직사각형이 있어요. ${f === 0 ? '세로에 대한 가로의 비' : '가로에 대한 세로의 비'}를 구하세요.`,
        figure: { type: 'rect', w: `${w} cm`, h: `${h} cm` },
        answer: PAIR(want[0], want[1]),
        patterns: PP([{ value: [want[1], want[0]], cause: 'concept', msg: '"…에 대한"이 붙은 쪽이 기준량이에요.' }], want),
        hints: [f === 0 ? '기준량: 세로' : '기준량: 가로', '비교하는 양을 : 의 왼쪽, 기준량을 오른쪽에 써요.', `${want[0]} : ${want[1]}`],
        solution: [`비: ${want[0]} : ${want[1]}`],
        key: `u4s2-rect|${f}|${w}|${h}`,
        data: { want },
      };
    },
  }));
  T_.push(A({
    id: 'u4s2-three', sub: 'u4s2', tiers: [3], styleName: '여러 양을 합한 것의 비',
    build(r) {
      const a = r.int(3, 15), b = r.int(3, 15), c = r.int(3, 15);
      const it = r.sample(['사과', '배', '귤', '감'], 3);
      const f = r.int(0, 1);
      const want = f === 0 ? [c, a + b] : [a, a + b + c];
      return {
        text: `바구니에 ${it[0]} ${a}개, ${it[1]} ${b}개, ${it[2]} ${c}개가 있어요. ${f === 0 ? `${it[0]}${j(it[0], '와/과').slice(it[0].length)} ${it[1]}를 합한 수에 대한 ${it[2]} 수의 비` : `전체 과일 수에 대한 ${it[0]} 수의 비`}를 구하세요.`.replace(`${it[1]}를`, j(it[1], '을/를')),
        answer: PAIR(want[0], want[1]),
        patterns: PP([{ value: [want[1], want[0]], cause: 'concept', msg: '기준량은 : 의 오른쪽에 써요.' }, { value: f === 0 ? [c, a] : [a, b + c], cause: 'condition', msg: '기준량에 들어가는 것을 모두 더했는지 확인해요.' }], want),
        hints: [f === 0 ? `기준량: ${a} + ${b} = ${a + b}` : `기준량: ${a} + ${b} + ${c} = ${a + b + c}`, `비교하는 양: ${want[0]}`, `${want[0]} : ${want[1]}`],
        solution: [`기준량: ${want[1]}`, `비: ${want[0]} : ${want[1]}`],
        key: `u4s2-three|${f}|${a}|${b}|${c}`,
        data: { want },
      };
    },
  }));
  T_.push(A({
    id: 'u4s2-sumdiff', sub: 'u4s2', tiers: [3], styleName: '조건에 맞는 비 만들기',
    build(r) {
      const a = r.int(2, 20), b = a + r.int(2, 15), f = r.int(0, 1);
      return {
        text: f === 0 ? `비교하는 양과 기준량의 합이 ${a + b}이고, 기준량이 비교하는 양보다 ${b - a} 커요. 이 비를 구하세요.` : `비교하는 양과 기준량의 합이 ${a + b}이고, 비교하는 양이 기준량보다 ${b - a} 커요. 이 비를 구하세요.`,
        answer: f === 0 ? PAIR(a, b) : PAIR(b, a),
        patterns: PP([{ value: f === 0 ? [b, a] : [a, b], cause: 'concept', msg: '어느 쪽이 더 큰지 다시 읽어요. 기준량은 : 의 오른쪽이에요.' }], f === 0 ? [a, b] : [b, a]),
        hints: ['합과 차로 두 수를 구해요: 작은 수 = (합 - 차) ÷ 2', `작은 수: (${a + b} - ${b - a}) ÷ 2 = ${a}, 큰 수: ${b}`, f === 0 ? `기준량 ${b}, 비교하는 양 ${a} → ${a} : ${b}` : `기준량 ${a}, 비교하는 양 ${b} → ${b} : ${a}`],
        solution: [`작은 수: (${a + b} - ${b - a}) ÷ 2 = ${a}`, `큰 수: ${a} + ${b - a} = ${b}`, f === 0 ? `비: ${a} : ${b}` : `비: ${b} : ${a}`],
        key: `u4s2-sumdiff|${f}|${a}|${b}`,
        data: { want: f === 0 ? [a, b] : [b, a] },
      };
    },
  }));
  T_.push(A({
    id: 'u4s2-match', sub: 'u4s2', tiers: [2], styleName: '같은 비를 나타내는 말 고르기',
    build(r) {
      const a = r.int(2, 12), b = r.int(2, 12);
      if (a === b) return null;
      const right = r.pick([SAY[1](a, b), SAY[2](a, b), SAY[3](a, b), SAY[0](a, b)]);
      const wrongs = [SAY[1](b, a), SAY[2](b, a), `${b} 대 ${a}`].filter((t) => t !== right);
      const opts = r.shuffle([right, ...r.sample(wrongs, 2)]).map((t) => ({ text: t, correct: t === right, ...(t === right ? {} : { pattern: { cause: 'concept', msg: `"${t}"는 ${b} : ${a}예요.` } }) }));
      return {
        text: `비 ${a} : ${b}를 바르게 읽은 것을 고르세요.`,
        answer: { type: 'choice', options: opts },
        hints: [`${a} : ${b}에서 기준량은 ${b}예요.`, `"${b}에 대한 ${a}의 비", "${a}의 ${b}에 대한 비", "${a} 대 ${b}"로 읽어요.`, `답: ${right}`],
        solution: [`${a} : ${b} = ${right}`],
        key: `u4s2-match|${a}|${b}|${right}`,
        data: { ans: right },
      };
    },
  }));
  T_.push(A({
    id: 'u4s2-team', sub: 'u4s2', tiers: [3], styleName: '바뀐 뒤의 비',
    build(r) {
      const a = r.int(8, 20), b = r.int(8, 20), x = r.int(2, 6), f = r.int(0, 1);
      const it = r.pick([['남학생', '여학생'], ['빨간 공', '파란 공'], ['어른', '어린이']]);
      const a2 = f === 0 ? a + x : a - x;
      return {
        text: `${it[0]} ${a}명과 ${it[1]} ${b}명이 있었는데, ${it[0]} ${x}명이 ${f === 0 ? '더 왔어요' : '돌아갔어요'}. 지금 ${it[1]} 수에 대한 ${it[0]} 수의 비를 구하세요.`.replace(/공 (\d+)명/g, '공 $1개').replace(/공 수/g, '공 수'),
        answer: PAIR(a2, b),
        patterns: PP([{ value: [a, b], cause: 'condition', msg: `${it[0]} 수가 바뀐 것을 생각해요.` }, { value: [b, a2], cause: 'concept', msg: '기준량은 : 의 오른쪽이에요.' }], [a2, b]),
        hints: [`지금 ${it[0]}: ${a} ${f === 0 ? '+' : '-'} ${x} = ${a2}`, `기준량: ${it[1]} ${b}`, `${a2} : ${b}`],
        solution: [`${it[0]}: ${a} ${f === 0 ? '+' : '-'} ${x} = ${a2}`, `비: ${a2} : ${b}`],
        key: `u4s2-team|${f}|${it[0]}|${a}|${b}|${x}`,
        data: { want: [a2, b] },
      };
    },
  }));
  // 사고력 u4s2
  if (TB.oxWhy) {
    T_.push(wrap(TB.oxWhy({
      id: 'u4s2-ox', unit: 4, sub: 'u4s2',
      gen(r) {
        const a = r.int(2, 9), b = r.int(2, 9);
        if (a === b) return null;
        const f = r.int(0, 2);
        if (f === 0) return { statement: `${a} : ${b}와 ${b} : ${a}는 같은 비예요.`, truth: false, why: `기준량이 ${b}와 ${a}로 다르기 때문이에요.`, wrong: ['두 수가 같기 때문이에요.', '비는 순서를 바꾸어도 되기 때문이에요.'], key: `${f}|${a}|${b}` };
        if (f === 1) return { statement: `'${b}에 대한 ${a}의 비'는 ${a} : ${b}예요.`, truth: true, why: `'${b}에 대한'이 붙은 ${b}가 기준량이고 기준량은 : 의 오른쪽에 쓰기 때문이에요.`, wrong: ['먼저 나온 수를 오른쪽에 쓰기 때문이에요.', '큰 수를 항상 오른쪽에 쓰기 때문이에요.'], key: `${f}|${a}|${b}` };
        return { statement: `'${a}의 ${b}에 대한 비'에서 기준량은 ${a}예요.`, truth: false, why: `'${b}에 대한'이 붙은 ${b}가 기준량이기 때문이에요.`, wrong: ['먼저 나온 수가 기준량이기 때문이에요.', '작은 수가 기준량이기 때문이에요.'], key: `${f}|${a}|${b}` };
      },
    })));
  }
  T_.push(B({
    id: 'u4s2-riddle', sub: 'u4s2', styleName: '설명을 보고 비 찾기',
    build(r) {
      const b = r.int(5, 20), a = r.int(1, b - 1), s = a + b;
      return {
        text: `다음 설명에 알맞은 비를 구하세요.\n· 기준량은 비교하는 양보다 ${b - a} 커요.\n· 기준량과 비교하는 양의 합은 ${s}예요.`,
        answer: PAIR(a, b),
        patterns: PP([{ value: [b, a], cause: 'concept', msg: '기준량이 더 커요. 기준량은 : 의 오른쪽에 써요.' }], [a, b]),
        hints: ['합과 차로 두 수를 구해요.', `작은 수(비교하는 양): (${s} - ${b - a}) ÷ 2 = ${a}`, `${a} : ${b}`],
        solution: [`비교하는 양: (${s} - ${b - a}) ÷ 2 = ${a}`, `기준량: ${a} + ${b - a} = ${b}`, `비: ${a} : ${b}`],
        key: `u4s2-riddle|${a}|${b}`,
        data: { want: [a, b] },
      };
    },
  }));
  T_.push(B({
    id: 'u4s2-count', sub: 'u4s2', styleName: '만들 수 있는 비의 개수',
    build(r) {
      const n = r.int(3, 6), cards = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], n).sort((x, y) => x - y);
      const ans = n * (n - 1);
      return {
        text: `수 카드 ${n}장 중에서 서로 다른 2장을 골라 (비교하는 양) : (기준량)의 비를 만들려고 해요. 만들 수 있는 비는 모두 몇 개인가요?\n수 카드: ${cards.join(', ')}`,
        answer: NA(ans, '개'),
        patterns: P([{ value: ans / 2, cause: 'concept', msg: '3 : 5와 5 : 3은 다른 비예요. 순서를 바꾼 것도 세어요.' }, { value: n * n, cause: 'condition', msg: '같은 카드를 두 번 쓸 수는 없어요.' }], ans),
        hints: ['비교하는 양 자리와 기준량 자리에 카드를 하나씩 놓아요.', `비교하는 양: ${n}가지, 기준량: 남은 ${n - 1}가지`, `${n} × ${n - 1} = ${ans}`],
        solution: [`${n} × ${n - 1} = ${ans}`],
        key: `u4s2-count|${cards.join('')}`,
        data: { want: ans },
      };
    },
  }));
  // 최상위 u4s2
  T_.push(TOP({
    id: 'u4s2-top-perim', sub: 'u4s2', styleName: '최상위: 둘레와 가로·세로의 관계',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const h = r.int(2, 8), k = r.int(2, 4), w = h * k, per = 2 * (w + h);
      return {
        text: f === 0 ? `세로에 대한 가로의 비가 ${k} : 1인 직사각형의 둘레가 ${per} cm예요. 이 직사각형의 넓이는 몇 cm²인가요?` : `가로가 세로의 ${k}배인 직사각형의 둘레가 ${per} cm예요. 이 직사각형의 가로는 몇 cm인가요?`,
        answer: f === 0 ? NA(w * h, 'cm²') : NA(w, 'cm'),
        patterns: f === 0 ? P([{ value: w, cause: 'condition', msg: '가로의 길이예요. 넓이를 구해요.' }, { value: (per / 2) * h, cause: 'concept', msg: '가로와 세로를 먼저 구해서 곱해요.' }], w * h) : P([{ value: h, cause: 'condition', msg: '세로의 길이예요.' }, { value: per / 2, cause: 'concept', msg: '가로와 세로의 합이에요.' }], w),
        hints: [`가로 + 세로 = ${per} ÷ 2 = ${per / 2}(cm)`, `세로를 1로 보면 가로는 ${k} → 세로: ${per / 2} ÷ ${k + 1} = ${h}(cm)`, f === 0 ? `가로 ${w} cm → 넓이: ${w} × ${h} = ${w * h}` : `가로: ${h} × ${k} = ${w}`],
        solution: [`가로 + 세로: ${per} ÷ 2 = ${per / 2}`, `세로: ${per / 2} ÷ ${k + 1} = ${h}`, `가로: ${h} × ${k} = ${w}`, ...(f === 0 ? [`넓이: ${w} × ${h} = ${w * h}`] : [])],
        key: `u4s2-top-perim|${f}|${h}|${k}`,
        data: { want: f === 0 ? w * h : w },
      };
    },
  }));
  T_.push(TOP({
    id: 'u4s2-top-same', sub: 'u4s2', styleName: '최상위: 비가 같은 직사각형 찾기',
    build(r, lv, v) {
      const x = r.int(2, 5), y = r.int(x + 1, 9);
      if (F.gcd(x, y) !== 1) return null;
      const m1 = r.int(2, 3), m2 = r.int(m1 + 1, 5);
      let w3 = y * m2, h3 = x * m2 + 1;
      const rects = r.shuffle([{ w: x * m1, h: y * m1, ok: true }, { w: x * m2, h: y * m2, ok: true }, { w: h3 - 1 + (r.chance(0.5) ? 1 : 2), h: w3, ok: false }]);
      if (rects.some((q) => !q.ok && q.w * y === q.h * x)) return null;
      const opts = rects.map((q, i) => ({ text: `${ABC[i]} (가로 ${q.w} cm, 세로 ${q.h} cm)`, correct: q.ok, ...(q.ok ? {} : { pattern: { cause: 'concept', msg: `세로에 대한 가로의 비율: ⟪${q.w}/${q.h}⟫ = ${M(fr(q.w, q.h))}로 다른 두 개(${M(fr(x, y))})와 달라요.` } }) }));
      return {
        text: '세 직사각형 중에서 세로에 대한 가로의 비율이 같은 것을 모두 고르세요.',
        answer: { type: 'multi', options: opts },
        keepOrder: true,
        hints: ['세로에 대한 가로의 비율 = 가로 ÷ 세로', '각각을 분수로 나타내고 약분해서 비교해요.', `${M(fr(x, y))}로 같은 것: ${rects.map((q, i) => (q.ok ? ABC[i] : '')).filter(Boolean).join(', ')}`],
        solution: rects.map((q, i) => `${ABC[i]}: ${q.w} ÷ ${q.h} = ⟪${q.w}/${q.h}⟫ = ${M(fr(q.w, q.h))}`),
        key: `u4s2-top-same|${rects.map((q) => q.w + 'x' + q.h).join(',')}`,
        data: {},
      };
    },
    verify(p) { return p.answer.options.every((o) => { const m = o.text.match(/가로 (\d+) cm, 세로 (\d+) cm/); return !!m; }) && p.answer.options.filter((o) => o.correct).length === 2; },
  }));
  T_.push(TOP({
    id: 'u4s2-top-cellsrest', sub: 'u4s2', styleName: '최상위: 색칠해서 비 맞추기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const cols = r.pick([4, 5, 6]), rows = r.pick([3, 4]), tot = cols * rows;
      const now = r.int(1, Math.floor(tot / 3));
      const target = r.int(now + 1, tot - 1);
      const on = r.sample(Array.from({ length: tot }, (_, i) => i), now);
      if (f === 0) {
        return {
          text: `전체에 대한 색칠한 부분의 비가 ${target} : ${tot}가 되도록 하려면 몇 칸을 더 색칠해야 하나요?`,
          figure: { type: 'cells', cols, rows, on },
          answer: NA(target - now, '칸'),
          patterns: P([{ value: target, cause: 'condition', msg: '이미 색칠한 칸을 빼야 해요.' }, { value: tot - target, cause: 'concept', msg: '비교하는 양은 색칠한 칸이에요.' }], target - now),
          hints: [`비 ${target} : ${tot} → 색칠한 칸이 ${target}칸이어야 해요.`, `지금 색칠한 칸: ${now}칸`, `${target} - ${now} = ${target - now}`],
          solution: [`색칠해야 할 칸: ${target}`, `더 색칠할 칸: ${target} - ${now} = ${target - now}`],
          key: `u4s2-top-cellsrest|0|${cols}|${rows}|${now}|${target}`,
          data: { want: target - now },
        };
      }
      const t2 = r.int(now + 1, tot - 1);
      return {
        text: `색칠하지 않은 부분에 대한 색칠한 부분의 비가 ${t2} : ${tot - t2}가 되도록 하려면 몇 칸을 더 색칠해야 하나요?`,
        figure: { type: 'cells', cols, rows, on },
        answer: NA(t2 - now, '칸'),
        patterns: P([{ value: t2, cause: 'condition', msg: '이미 색칠한 칸을 빼야 해요.' }, { value: tot - t2 - now > 0 ? tot - t2 - now : null, cause: 'concept', msg: '기준량은 색칠하지 않은 부분이에요. 비교하는 양 = 색칠한 칸.' }], t2 - now),
        hints: [`전체 ${tot}칸 = ${t2} + ${tot - t2}`, `색칠한 칸이 ${t2}칸이어야 해요.`, `${t2} - ${now} = ${t2 - now}`],
        solution: [`전체: ${t2} + ${tot - t2} = ${tot}`, `더 색칠할 칸: ${t2} - ${now} = ${t2 - now}`],
        key: `u4s2-top-cellsrest|1|${cols}|${rows}|${now}|${t2}`,
        data: { want: t2 - now },
      };
    },
  }));
  T_.push(TOP({
    id: 'u4s2-top-split', sub: 'u4s2', styleName: '최상위: 합과 비로 나누기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const x = r.int(1, 5), y = r.int(2, 7);
      if (x === y || F.gcd(x, y) !== 1) return null;
      const m = r.int(3, 12), tot = (x + y) * m;
      const [p, q] = r.sample(W.names, 2);
      return {
        text: f === 0 ? `${p}와 ${q}가 사탕 ${tot}개를 나누어 가졌어요. ${q}가 가진 사탕 수에 대한 ${p}가 가진 사탕 수의 비가 ${x} : ${y}일 때, ${p}가 가진 사탕은 몇 개인가요?`.replace(`${p}와`, j(p, '와/과')).replace(`${q}가 사탕`, `${j(q, '이/가')} 사탕`) : `${p}와 ${q}가 사탕을 나누어 가졌어요. ${q}가 가진 사탕 수에 대한 ${p}가 가진 사탕 수의 비가 ${x} : ${y}이고, ${q}가 ${p}보다 ${(y - x) * m > 0 ? (y - x) * m : (x - y) * m}개 ${y > x ? '더' : '덜'} 가졌어요. 사탕은 모두 몇 개인가요?`.replace(`${p}와`, j(p, '와/과')),
        answer: f === 0 ? NA(x * m, '개') : NA(tot, '개'),
        patterns: P(f === 0 ? [{ value: y * m, cause: 'concept', msg: `${q}의 사탕 수예요. 비교하는 양 ${x}가 ${p}예요.` }, { value: m, cause: 'condition', msg: '한 몫까지만 구했어요.' }] : [{ value: m, cause: 'condition', msg: '한 몫까지만 구했어요.' }, { value: y * m, cause: 'condition', msg: `${q}의 사탕 수예요.` }], f === 0 ? x * m : tot),
        hints: [f === 0 ? `${p}를 ${x}, ${q}를 ${y}로 보면 전체는 ${x + y}` : `${p}를 ${x}, ${q}를 ${y}로 보면 차는 ${Math.abs(y - x)}`, f === 0 ? `한 몫: ${tot} ÷ ${x + y} = ${m}` : `한 몫: ${Math.abs(y - x) * m} ÷ ${Math.abs(y - x)} = ${m}`, f === 0 ? `${p}: ${x} × ${m} = ${x * m}` : `모두: ${x + y} × ${m} = ${tot}`],
        solution: f === 0 ? [`${x} + ${y} = ${x + y}`, `한 몫: ${tot} ÷ ${x + y} = ${m}`, `${p}: ${x} × ${m} = ${x * m}`] : [`차: ${Math.max(x, y)} - ${Math.min(x, y)} = ${Math.abs(y - x)}`, `한 몫: ${Math.abs(y - x) * m} ÷ ${Math.abs(y - x)} = ${m}`, `모두: ${x + y} × ${m} = ${tot}`],
        key: `u4s2-top-split|${f}|${x}|${y}|${m}`,
        data: { want: f === 0 ? x * m : tot },
      };
    },
  }));
  T_.push(TOP({
    id: 'u4s2-top-after', sub: 'u4s2', styleName: '최상위: 더하고 뺀 뒤의 비',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = r.int(10, 30), b = r.int(10, 30), x = r.int(2, 8), y = r.int(2, 8);
      const it = r.pick([['남학생', '여학생', '명'], ['어른', '어린이', '명']]);
      const a2 = a - x, b2 = b + y;
      if (f === 0) {
        return {
          text: `강당에 ${it[0]} ${a}${it[2]}, ${it[1]} ${b}${it[2]}이 있었어요. ${it[0]} ${x}${it[2]}이 나가고 ${it[1]} ${y}${it[2]}이 들어왔어요. 지금 강당에 있는 사람 수에 대한 ${it[0]} 수의 비를 구하세요.`,
          answer: PAIR(a2, a2 + b2),
          patterns: PP([{ value: [a, a + b], cause: 'condition', msg: '나가고 들어온 사람을 생각해요.' }, { value: [a2 + b2, a2], cause: 'concept', msg: '기준량은 : 의 오른쪽이에요.' }, { value: [a2, b2], cause: 'condition', msg: '기준량은 지금 있는 전체 사람 수예요.' }], [a2, a2 + b2]),
          hints: [`${it[0]}: ${a} - ${x} = ${a2}`, `전체: ${a2} + (${b} + ${y}) = ${a2 + b2}`, `${a2} : ${a2 + b2}`],
          solution: [`${it[0]}: ${a} - ${x} = ${a2}`, `${it[1]}: ${b} + ${y} = ${b2}`, `전체: ${a2} + ${b2} = ${a2 + b2}`],
          key: `u4s2-top-after|0|${a}|${b}|${x}|${y}`,
          data: { want: [a2, a2 + b2] },
        };
      }
      return {
        text: `강당에 ${it[0]} ${a}${it[2]}, ${it[1]} ${b}${it[2]}이 있었어요. ${it[0]} ${x}${it[2]}이 나가고 ${it[1]} ${y}${it[2]}이 들어왔어요. 지금 ${it[0]} 수에 대한 ${it[1]} 수의 비를 구하세요.`,
        answer: PAIR(b2, a2),
        patterns: PP([{ value: [b, a], cause: 'condition', msg: '나가고 들어온 사람을 생각해요.' }, { value: [a2, b2], cause: 'concept', msg: `기준량은 ${it[0]} 수예요. : 의 오른쪽에 써요.` }], [b2, a2]),
        hints: [`${it[0]}: ${a} - ${x} = ${a2}`, `${it[1]}: ${b} + ${y} = ${b2}`, `${b2} : ${a2}`],
        solution: [`${it[0]}: ${a} - ${x} = ${a2}`, `${it[1]}: ${b} + ${y} = ${b2}`, `비: ${b2} : ${a2}`],
        key: `u4s2-top-after|1|${a}|${b}|${x}|${y}`,
        data: { want: [b2, a2] },
      };
    },
  }));
  T_.push(TOP({
    id: 'u4s2-top-area', sub: 'u4s2', styleName: '최상위: 넓이의 비',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const s = r.pick([12, 16, 18, 20, 24, 30]), h1 = r.int(2, s - 2), h2 = s - h1;
      return {
        text: f === 0 ? `한 변의 길이가 ${s} cm인 정사각형을 가로로 잘라 위쪽 ㉮(세로 ${h1} cm)와 아래쪽 ㉯ 두 직사각형으로 나누었어요. 전체 넓이에 대한 ㉯ 넓이의 비를 구하세요.` : `한 변의 길이가 ${s} cm인 정사각형을 가로로 잘라 위쪽 ㉮(세로 ${h1} cm)와 아래쪽 ㉯ 두 직사각형으로 나누었어요. ㉮ 넓이에 대한 ㉯ 넓이의 비를 구하세요.`,
        answer: f === 0 ? PAIR(s * h2, s * s) : PAIR(s * h2, s * h1),
        patterns: PP(f === 0 ? [{ value: [h2, s], cause: 'form', msg: '넓이의 비를 물었어요. 넓이를 구해 써요.' }, { value: [s * h1, s * s], cause: 'condition', msg: '㉮의 넓이예요.' }] : [{ value: [h2, h1], cause: 'form', msg: '넓이의 비를 물었어요. 넓이를 구해 써요.' }, { value: [s * h1, s * h2], cause: 'concept', msg: '기준량은 ㉮의 넓이예요.' }], f === 0 ? [s * h2, s * s] : [s * h2, s * h1]),
        hints: [`㉯의 세로: ${s} - ${h1} = ${h2}(cm)`, `㉯ 넓이: ${s} × ${h2} = ${s * h2}(cm²)`, f === 0 ? `전체: ${s} × ${s} = ${s * s} → ${s * h2} : ${s * s}` : `㉮: ${s} × ${h1} = ${s * h1} → ${s * h2} : ${s * h1}`],
        solution: [`㉯의 세로: ${s} - ${h1} = ${h2}`, `㉯ 넓이: ${s} × ${h2} = ${s * h2}`, f === 0 ? `전체 넓이: ${s} × ${s} = ${s * s}` : `㉮ 넓이: ${s} × ${h1} = ${s * h1}`],
        key: `u4s2-top-area|${f}|${s}|${h1}`,
        data: { want: f === 0 ? [s * h2, s * s] : [s * h2, s * h1] },
      };
    },
  }));

  // ======================================================================
  // u4s3~u4s6: 기본
  // ======================================================================
  T_.push(A({
    id: 'u4s3-toratio', sub: 'u4s3', tiers: [1], styleName: '비를 비율로 나타내기',
    build(r) {
      const b = r.pick([2, 4, 5, 8, 10, 20, 25, 3, 6, 7, 9, 12, 15]), a = r.int(1, 2 * b);
      if (a === b) return null;
      const dv = decOf(a, b, 3), f = dv && r.chance(0.5) ? 'dec' : 'frac';
      const R = rep('u4s3', a, b, r, f);
      if (!R || (R.frac && F.isInt(fr(a, b)))) return null;
      const say = r.pick(SAY)(a, b);
      return {
        text: `${say}의 비율을 ${R.how} 나타내세요.`,
        answer: R.ans,
        patterns: rpats(R, [[b, a, 'concept', `기준량은 ${b}예요. (비교하는 양) ÷ (기준량) = ${a} ÷ ${b}`]]),
        hints: ['(비율) = (비교하는 양) ÷ (기준량)', `비교하는 양 ${a}, 기준량 ${b}`, rateStep(R, a, b)],
        solution: [`비: ${a} : ${b}`, rateStep(R, a, b)],
        key: `u4s3-toratio|${f}|${a}|${b}`,
        data: { want: R.want },
      };
    },
  }));
  T_.push(A({
    id: 'u4s3-table', sub: 'u4s3', tiers: [1, 2], styleName: '비교하는 양·기준량·비율 표',
    build(r) {
      const a = r.int(1, 12), b = r.pick([4, 5, 8, 10, 20, 25]);
      if (a >= 2 * b || a === b) return null;
      const R = rep('u4s3', a, b, r, 'dec');
      if (!R) return null;
      const say = r.pick([`${a} 대 ${b}`, `${b}에 대한 ${a}의 비`]);
      return {
        text: `"${say}"의 비율을 소수로 나타내세요. (비교하는 양과 기준량을 먼저 찾아요.)`,
        figure: { type: 'table', head: ['비', '비교하는 양', '기준량', '비율'], rows: [[say, '', '', '?']] },
        answer: R.ans,
        patterns: rpats(R, [[b, a, 'concept', `기준량은 ${b}예요.`]]),
        hints: [`비교하는 양: ${a}`, `기준량: ${b}`, `${a} ÷ ${b} = ${R.show}`],
        solution: [`비교하는 양: ${a}, 기준량: ${b}`, `비율: ${a} ÷ ${b} = ${R.show}`],
        key: `u4s3-table|${say}`,
        data: { want: R.want },
      };
    },
  }));
  T_.push(A({
    id: 'u4s4-speed', sub: 'u4s4', tiers: [1, 2], styleName: '걸린 시간에 대한 간 거리의 비율',
    build(r) {
      const t = r.int(2, 9), sp = r.pick([45, 50, 60, 64, 70, 75, 80, 85, 90, 72]), dist = sp * t;
      const [x, y] = r.sample(W.names, 2), f = r.int(0, 1);
      if (f === 0) {
        return {
          text: `${j(x, '이/가')} ${t}분 동안 ${dist} m를 걸었어요. 걸린 시간에 대한 간 거리의 비율을 구하세요.`,
          answer: NA(sp),
          patterns: P([{ value: decOf(t, dist, 4), cause: 'concept', msg: '기준량은 걸린 시간이에요. (간 거리) ÷ (걸린 시간)' }, { value: dist, cause: 'condition', msg: '간 거리예요. 시간으로 나누어요.' }], sp),
          hints: ['기준량: 걸린 시간, 비교하는 양: 간 거리', `${dist} ÷ ${t}`, `${dist} ÷ ${t} = ${sp}`],
          solution: [`(간 거리) ÷ (걸린 시간) = ${dist} ÷ ${t} = ${sp}`],
          key: `u4s4-speed|0|${t}|${sp}`,
          data: { want: sp },
        };
      }
      const t2 = r.int(2, 9), sp2 = r.pick([45, 50, 60, 64, 70, 75, 80, 85, 90, 72].filter((q) => q !== sp)), d2 = sp2 * t2;
      const ans = sp > sp2 ? x : y;
      const opts = [x, y, '두 사람이 똑같이 빨라요'].map((n) => ({ text: n, correct: n === ans, ...(n === ans ? {} : { pattern: { cause: 'concept', msg: `걸린 시간에 대한 간 거리의 비율로 비교해요: ${x} ${sp}, ${y} ${sp2}` } }) }));
      return {
        text: `${j(x, '은/는')} ${t}분 동안 ${dist} m, ${j(y, '은/는')} ${t2}분 동안 ${d2} m를 걸었어요. 누가 더 빠르게 걸었나요?`,
        answer: { type: 'choice', options: opts },
        keepOrder: true,
        hints: ['1분 동안 걸은 거리(걸린 시간에 대한 간 거리의 비율)로 비교해요.', `${x}: ${dist} ÷ ${t} = ${sp}, ${y}: ${d2} ÷ ${t2} = ${sp2}`, `더 빠른 사람: ${ans}`],
        solution: [`${x}: ${dist} ÷ ${t} = ${sp}`, `${y}: ${d2} ÷ ${t2} = ${sp2}`, `답: ${ans}`],
        key: `u4s4-speed|1|${t}|${sp}|${t2}|${sp2}`,
        data: { ans },
      };
    },
  }));
  T_.push(A({
    id: 'u4s4-density', sub: 'u4s4', tiers: [2, 3], styleName: '넓이에 대한 인구의 비율',
    build(r) {
      const v1 = r.int(300, 999), v2 = r.int(300, 999);
      if (v1 === v2) return null;
      const a1 = r.int(5, 20), a2 = r.int(5, 20);
      const t1 = r.pick(['풀빛', '고산', '햇살', '푸른']), t2 = r.pick(['바다', '하늘', '별빛', '들꽃']);
      const f = r.int(0, 1);
      if (f === 0) {
        return {
          text: `${t1} 마을의 넓이는 ${a1} km²이고, 인구는 ${v1 * a1}명이에요. 넓이에 대한 인구의 비율(인구 밀도)을 구하세요.`,
          answer: NA(v1),
          patterns: P([{ value: decOf(a1, v1 * a1, 4), cause: 'concept', msg: '기준량은 넓이예요. (인구) ÷ (넓이)' }], v1),
          hints: ['기준량: 넓이, 비교하는 양: 인구', `${v1 * a1} ÷ ${a1}`, `${v1 * a1} ÷ ${a1} = ${v1}`],
          solution: [`(인구) ÷ (넓이) = ${v1 * a1} ÷ ${a1} = ${v1}`],
          key: `u4s4-density|0|${a1}|${v1}`,
          data: { want: v1 },
        };
      }
      const ans = v1 > v2 ? `${t1} 마을` : `${t2} 마을`;
      const opts = [`${t1} 마을`, `${t2} 마을`, '두 마을이 같아요'].map((n) => ({ text: n, correct: n === ans, ...(n === ans ? {} : { pattern: { cause: 'concept', msg: `인구만 보면 안 돼요. 넓이에 대한 인구의 비율: ${t1} ${v1}, ${t2} ${v2}` } }) }));
      return {
        text: `넓이에 대한 인구의 비율이 더 높은 마을을 고르세요.`,
        figure: { type: 'table', head: ['마을', `${t1} 마을`, `${t2} 마을`], rows: [['인구(명)', String(v1 * a1), String(v2 * a2)], ['넓이(km²)', String(a1), String(a2)]] },
        answer: { type: 'choice', options: opts },
        keepOrder: true,
        hints: ['(인구) ÷ (넓이)를 각각 구해요.', `${t1}: ${v1 * a1} ÷ ${a1} = ${v1}, ${t2}: ${v2 * a2} ÷ ${a2} = ${v2}`, `더 높은 마을: ${ans}`],
        solution: [`${t1}: ${v1 * a1} ÷ ${a1} = ${v1}`, `${t2}: ${v2 * a2} ÷ ${a2} = ${v2}`, `답: ${ans}`],
        key: `u4s4-density|1|${a1}|${v1}|${a2}|${v2}`,
        data: { ans },
      };
    },
  }));
  T_.push(A({
    id: 'u4s5-topct', sub: 'u4s5', tiers: [1], styleName: '비율을 백분율로',
    build(r) {
      const f = r.int(0, 2);
      if (f === 0) { const b = r.pick([2, 4, 5, 10, 20, 25, 50]), a = r.int(1, b - 1); const p = (a * 100) / b; return { text: `비율 ${M(fr(a, b))}${fr(a, b).d !== b ? '' : ''}을 백분율로 나타내세요.`.replace('을 백분율', '을 백분율'), answer: NA(p, '%'), patterns: P([{ value: decOf(a, b, 4), cause: 'form', msg: '비율에 100을 곱해야 백분율이에요.' }, { value: decOf(b * 100, a, 1), cause: 'concept', msg: '분자 ÷ 분모 × 100이에요.' }], p), hints: ['(백분율) = (비율) × 100', `${M(fr(a, b))} × 100`, `${M(fr(a, b))} × 100 = ${p}`], solution: [`${M(fr(a, b))} × 100 = ${p}`], key: `u4s5-topct|0|${a}|${b}`, data: { want: p } }; }
      if (f === 1) { const v = r.int(1, 99) / 100, p = Math.round(v * 100); const s = S(String(p / 100)); return { text: `비율 ${s}를 백분율로 나타내세요.`, answer: NA(p, '%'), patterns: P([{ value: p / 10, cause: 'calc', msg: '100을 곱하면 소수점이 오른쪽으로 두 자리 옮겨져요.' }, { value: p * 10, cause: 'calc', msg: '100을 곱해요 (1000이 아니에요).' }], p), hints: ['(백분율) = (비율) × 100', `${s} × 100`, `${s} × 100 = ${p}`], solution: [`${s} × 100 = ${p}`], key: `u4s5-topct|1|${p}`, data: { want: p } }; }
      const p = r.int(1, 99), dv = decOf(p, 100, 2);
      return { text: `${p} %를 소수로 나타내세요.`, answer: NA(dv), patterns: P([{ value: p, cause: 'form', msg: '%를 비율로 바꿀 때는 100으로 나누어요.' }, { value: decOf(p, 10, 2), cause: 'calc', msg: '100으로 나누면 소수점이 왼쪽으로 두 자리 옮겨져요.' }], dv), hints: ['(비율) = (백분율) ÷ 100', `${p} ÷ 100`, `${p} ÷ 100 = ${dv}`], solution: [`${p} ÷ 100 = ${dv}`], key: `u4s5-topct|2|${p}`, data: { want: Number(dv) } };
    },
  }));
  T_.push(A({
    id: 'u4s5-cells', sub: 'u4s5', tiers: [1, 2], styleName: '색칠한 부분의 백분율',
    build(r) {
      const [cols, rows] = r.pick([[5, 5], [10, 10], [5, 4], [10, 5], [4, 5], [5, 2]]), tot = cols * rows;
      const k = r.int(1, tot - 1), p = decOf(k * 100, tot, 1);
      if (p == null || (tot === 100 && r.chance(0.3))) return null;
      const on = r.sample(Array.from({ length: tot }, (_, i) => i), k);
      return {
        text: '전체에 대한 색칠한 부분의 비율을 백분율로 나타내세요.',
        figure: { type: 'cells', cols, rows, on },
        answer: NA(p, '%'),
        patterns: P([{ value: k, cause: 'concept', msg: `전체가 ${tot}칸이에요. 색칠한 칸 수를 그대로 쓰면 안 돼요.` }, { value: decOf(k, tot, 4), cause: 'form', msg: '100을 곱해야 백분율이에요.' }], p),
        hints: [`전체 ${tot}칸 중 색칠한 칸 ${k}칸`, `비율: ⟪${k}/${tot}⟫`, `⟪${k}/${tot}⟫ × 100 = ${p}`],
        solution: [`비율: ${k} ÷ ${tot}`, `백분율: ${k} ÷ ${tot} × 100 = ${p}`],
        key: `u4s5-cells|${cols}|${rows}|${on.sort((x, y) => x - y).join(',')}`,
        data: { want: Number(p) },
      };
    },
  }));
  T_.push(A({
    id: 'u4s6-rates', sub: 'u4s6', tiers: [1], styleName: '할인율·이자율·득표율 구하기',
    build(r) {
      const c = r.pick(CTX.u4s6), g = pickAB(r, 'u4s6', c);
      if (!g) return null;
      const R = rep('u4s6', g.a, g.b, r);
      const nm = RATE_NAME[c.bw] || '비율';
      return {
        text: `${c.st(g.a, g.b, who(r))} ${nm}은 몇 %인가요?`.replace(`${nm}은`, j(nm, '은/는')),
        answer: R.ans,
        patterns: rpats(R, [[g.b, g.a, 'concept', `기준량은 ${c.bw}이에요.`]]),
        hints: [`${nm} = (${c.cw}) ÷ (${c.bw}) × 100`, `${g.a} ÷ ${g.b} × 100`, `${g.a} ÷ ${g.b} × 100 = ${g.p}`],
        solution: [`${nm}: ${g.a} ÷ ${g.b} × 100 = ${g.p}`],
        key: `u4s6-rates|${c.bw}|${g.a}|${g.b}`,
        data: { want: g.p },
      };
    },
  }));
  T_.push(A({
    id: 'u4s6-sale', sub: 'u4s6', tiers: [1, 2], styleName: '할인한 판매 가격',
    build(r) {
      const b = r.pick([2000, 3000, 4000, 5000, 6000, 8000, 10000, 12000, 15000, 20000]), p = r.pick([5, 10, 15, 20, 25, 30, 40]);
      const off = (b * p) / 100;
      if (!Number.isInteger(off)) return null;
      const f = r.int(0, 1), item = r.pick(['필통', '가방', '실내화', '운동화', '모자', '공책 묶음']);
      if (f === 0) {
        return {
          text: `원래 가격이 ${won(b)}인 ${item}을 ${p} % 할인해서 팔아요. 판매 가격은 얼마인가요?`.replace(`${item}을`, j(item, '을/를')),
          answer: NA(b - off, '원'),
          patterns: P([{ value: off, cause: 'condition', msg: '할인 금액이에요. 원래 가격에서 빼요.' }, { value: b - p, cause: 'concept', msg: `${p} %는 ${p}원이 아니에요. ${b} × ⟪${p}/100⟫ = ${off}원을 할인해요.` }], b - off),
          hints: [`할인 금액: ${b} × ⟪${p}/100⟫`, `${b} × ⟪${p}/100⟫ = ${off}(원)`, `판매 가격: ${b} - ${off} = ${b - off}(원)`],
          solution: [`할인 금액: ${b} × ⟪${p}/100⟫ = ${off}`, `판매 가격: ${b} - ${off} = ${b - off}`],
          key: `u4s6-sale|0|${b}|${p}`,
          data: { want: b - off },
        };
      }
      return {
        text: `원래 가격이 ${won(b)}인 ${item}을 ${won(b - off)}에 팔아요. 할인율은 몇 %인가요?`.replace(`${item}을`, j(item, '을/를')),
        answer: NA(p, '%'),
        patterns: P([{ value: 100 - p, cause: 'concept', msg: '판매 가격의 비율을 구했어요. 할인 금액으로 구해요.' }, { value: decOf(off, b, 4), cause: 'form', msg: '100을 곱해 백분율로 나타내요.' }], p),
        hints: [`할인 금액: ${b} - ${b - off} = ${off}(원)`, `할인율 = (할인 금액) ÷ (원래 가격) × 100`, `${off} ÷ ${b} × 100 = ${p}`],
        solution: [`할인 금액: ${b} - ${b - off} = ${off}`, `할인율: ${off} ÷ ${b} × 100 = ${p}`],
        key: `u4s6-sale|1|${b}|${p}`,
        data: { want: p },
      };
    },
  }));

  // ======================================================================
  // u4s3~u4s6: 같은 유형이 소단원마다 다른 상황·표현으로
  // ======================================================================
  const kinds = [];
  // K1 비율 구하기 [1]
  kinds.push((sid) => A({
    id: `${sid}-rate`, sub: sid, tiers: [1], styleName: '상황에서 비율 구하기',
    build(r) {
      const c = r.pick(CTX[sid]), g = pickAB(r, sid, c);
      if (!g) return null;
      const R = rep(sid, g.a, g.b, r);
      if (!R) return null;
      return {
        text: `${c.st(g.a, g.b, who(r))} ${rname(c)}을 ${R.how} 나타내세요.`,
        answer: R.ans,
        patterns: rpats(R, [[g.b, g.a, 'concept', `기준량은 ${c.bw}이에요. (${c.cw}) ÷ (${c.bw})`]]),
        hints: [`기준량: ${c.bw} ${g.b}, 비교하는 양: ${c.cw} ${g.a}`, R.pct ? '(백분율) = (비교하는 양) ÷ (기준량) × 100' : '(비율) = (비교하는 양) ÷ (기준량)', rateStep(R, g.a, g.b)],
        solution: [`기준량: ${g.b}, 비교하는 양: ${g.a}`, rateStep(R, g.a, g.b)],
        key: `${sid}-rate|${c.bw}|${g.a}|${g.b}|${R.how}`,
        data: { want: R.want },
      };
    },
  }));
  // K2 비교하는 양 구하기 [2]
  kinds.push((sid) => A({
    id: `${sid}-comp`, sub: sid, tiers: [2], styleName: '비율로 비교하는 양 구하기',
    build(r) {
      const c = r.pick(CTX[sid]), g = pickAB(r, sid, c);
      if (!g) return null;
      const R = rep(sid, g.a, g.b, r);
      if (!R) return null;
      const rateShow = R.pct ? R.show : R.show;
      return {
        text: `${rname(c)}이 ${rateShow}예요. ${j(c.bw, '이/가')} ${U(g.b, c.ub)}이면 ${j(c.cw, '은/는')} 몇 ${c.uc}인가요?`.replace(/ (명|개|번|권|표|원|석)이면/, '$1이면'),
        answer: NA(g.a, c.uc),
        patterns: P([{ value: R.pct ? decOf(g.b * 100, g.p, 1) : decOf(g.b, R.val, 2), cause: 'concept', msg: '(비교하는 양) = (기준량) × (비율)이에요. 나누지 않고 곱해요.' }, { value: R.pct ? g.b * g.p : null, cause: 'form', msg: `${g.p} %는 ⟪${g.p}/100⟫이에요. ${g.b} × ⟪${g.p}/100⟫` }, { value: g.b - g.a, cause: 'condition', msg: '나머지의 양을 구했어요.' }], g.a),
        hints: ['(비교하는 양) = (기준량) × (비율)', R.pct ? `${g.b} × ⟪${g.p}/100⟫` : `${g.b} × ${R.show}`, R.pct ? `${g.b} × ⟪${g.p}/100⟫ = ${g.a}` : `${g.b} × ${R.show} = ${g.a}`],
        solution: [R.pct ? `${g.b} × ⟪${g.p}/100⟫ = ${g.a}` : `${g.b} × ${R.show} = ${g.a}`],
        key: `${sid}-comp|${c.bw}|${g.a}|${g.b}|${R.how}`,
        data: { want: g.a },
      };
    },
  }));
  // K3 기준량 구하기 [2]
  kinds.push((sid) => A({
    id: `${sid}-base`, sub: sid, tiers: [2, 3], styleName: '비율로 기준량 구하기',
    build(r) {
      const c = r.pick(CTX[sid]), g = pickAB(r, sid, c);
      if (!g) return null;
      const R = rep(sid, g.a, g.b, r);
      if (!R) return null;
      return {
        text: `${rname(c)}이 ${R.show}예요. ${j(c.cw, '이/가')} ${U(g.a, c.uc)}일 때, ${j(c.bw, '은/는')} 몇 ${c.ub}인가요?`,
        answer: NA(g.b, c.ub),
        patterns: P([{ value: R.pct ? decOf(g.a * g.p, 100, 2) : decOf(g.a * g.a, g.b, 2), cause: 'concept', msg: '(기준량) = (비교하는 양) ÷ (비율)이에요. 곱하지 않고 나누어요.' }, { value: g.a + g.b, cause: 'calc', msg: '' }], g.b).filter((x) => x.msg),
        hints: ['(기준량) × (비율) = (비교하는 양)', `□ × ${R.pct ? `⟪${g.p}/100⟫` : R.show} = ${g.a}`, `□ = ${g.a} ÷ ${R.pct ? `⟪${g.p}/100⟫` : R.show} = ${g.b}`],
        solution: [`(기준량) = (비교하는 양) ÷ (비율)`, `${g.a} ÷ ${R.pct ? `⟪${g.p}/100⟫` : R.show} = ${g.b}`],
        key: `${sid}-base|${c.bw}|${g.a}|${g.b}|${R.how}`,
        data: { want: g.b },
      };
    },
  }));
  // K4 두 대상 비교 [2]
  kinds.push((sid) => A({
    id: `${sid}-which`, sub: sid, tiers: [2], styleName: '비율이 더 높은 것 고르기',
    build(r) {
      const c = r.pick(CTX[sid]), g1 = pickAB(r, sid, c), g2 = pickAB(r, sid, c);
      if (!g1 || !g2 || g1.p === g2.p || g1.b === g2.b) return null;
      const R1 = rep(sid, g1.a, g1.b, r);
      if (!R1) return null;
      const ans = g1.p > g2.p ? '가' : '나';
      const bigA = g1.a > g2.a ? '가' : '나';
      if (bigA === ans && r.chance(0.6)) return null;
      const opts = ['가', '나', '두 비율이 같아요'].map((t) => ({ text: t, correct: t === ans, ...(t === ans ? {} : { pattern: { cause: 'concept', msg: `${c.cw}만 보면 안 돼요. 비율로 비교해요: 가 ${PS(sid, g1.p)}, 나 ${PS(sid, g2.p)}` } }) }));
      return {
        text: `${rname(c)}이 더 높은 것을 고르세요.\n가: ${rname(c)}이 ${R1.show}예요.\n나: ${c.st(g2.a, g2.b, who(r))}`,
        answer: { type: 'choice', options: opts },
        keepOrder: true,
        hints: [PCT(sid) ? '두 비율을 모두 백분율로 나타내 비교해요.' : '두 비율을 모두 소수로 나타내 비교해요.', `나: ${PC(sid, g2.a, g2.b, g2.p)}`, `가: ${PS(sid, g1.p)}, 나: ${PS(sid, g2.p)} → ${ans}`],
        solution: [`가: ${R1.show}${R1.frac ? ` = ${PS(sid, g1.p)}` : ''}`, `나: ${PC(sid, g2.a, g2.b, g2.p)}`, `답: ${ans}`],
        key: `${sid}-which|${c.bw}|${g1.a}|${g1.b}|${g2.a}|${g2.b}`,
        data: { ans },
      };
    },
  }));
  // K5 □ 안에 들어갈 가장 작은 자연수 [3]
  kinds.push((sid) => A({
    id: `${sid}-least`, sub: sid, tiers: [3], styleName: '□ 안에 들어갈 가장 작은 자연수',
    build(r) {
      const f = PCT(sid) ? 1 : 0;
      const b = r.pick(f ? [8, 16, 20, 25, 32, 40, 50, 80, 200] : [4, 5, 10, 20, 25, 50]), a = r.int(1, b - 1);
      const p = (a * 100) / b;
      const ans = Number.isInteger(p) ? p + 1 : Math.ceil(p);
      if (ans > 99) return null;
      const lhs = r.chance(0.5) ? `${a} : ${b}의 비율` : `⟪${a}/${b}⟫`;
      const step = f ? `${a} ÷ ${b} × 100 = ${S(p)}` : `⟪${a}/${b}⟫ = ⟪${p}/100⟫`;
      return {
        text: f === 0 ? `□ 안에 들어갈 수 있는 가장 작은 자연수를 구하세요.\n(${lhs}) < ⟪□/100⟫` : `□ 안에 들어갈 수 있는 가장 작은 자연수를 구하세요.\n(${lhs}) < □ %`,
        answer: NA(ans),
        patterns: P([{ value: Number.isInteger(p) ? p : Math.floor(p), cause: 'condition', msg: `${S(p)}${Number.isInteger(p) ? '은 같은 값이라서 <가 되지 않아요.' : '보다 큰 자연수여야 해요.'}` }, { value: a, cause: 'concept', msg: `기준량을 100으로 바꾸어 비교해요: ${step}` }], ans),
        hints: [f ? `${a} ÷ ${b}를 백분율로 바꿔요.` : `⟪${a}/${b}⟫를 분모가 100인 분수로 바꿔요.`, step, `${S(p)}보다 큰 가장 작은 자연수: ${ans}`],
        solution: [step, `□ > ${S(p)} → 가장 작은 자연수: ${ans}`],
        key: `${sid}-least|${f}|${a}|${b}|${lhs.length}`,
        data: { want: ans },
      };
    },
  }));
  // K6 이기려면 몇 번 이상 [3]
  kinds.push((sid) => A({
    id: `${sid}-beat`, sub: sid, tiers: [3], styleName: '이기려면 몇 번 이상',
    build(r) {
      const [x, y] = r.sample(W.names, 2), n1 = r.pick([10, 12, 15, 16, 20, 24, 25]), k1 = r.int(Math.ceil(n1 * 0.3), n1 - 1);
      const n2 = r.pick([10, 15, 20, 25, 30, 40].filter((q) => q !== n1));
      const need = Math.floor((k1 * n2) / n1) + 1;
      if (need > n2) return null;
      const it = r.pick([['공을', '던져서', '넣었어요', '번', '넣어야'], ['화살을', '쏘아서', '과녁에 맞혔어요', '번', '맞혀야'], ['자유투를', '던져서', '성공했어요', '번', '성공해야']]);
      const lim = decOf(k1 * n2, n1, 3);
      return {
        text: `${j(x, '은/는')} ${it[0]} ${n1}번 ${it[1]} ${k1}번 ${it[2]}. ${j(y, '이/가')} ${x}보다 성공한 비율이 높으려면 ${it[0]} ${n2}번 ${it[1]} 적어도 몇 번 ${it[4]} 하나요?`,
        answer: NA(need, '번'),
        patterns: P([{ value: need - 1, cause: 'condition', msg: `비율이 같거나 낮으면 이긴 게 아니에요. 더 높아야 해요.` }, { value: k1 + 1, cause: 'concept', msg: '던진 횟수가 달라요. 비율로 비교해야 해요.' }], need),
        hints: [`${x}의 비율: ⟪${k1}/${n1}⟫`, `${y}: ${n2}번 중 □번 → ⟪□/${n2}⟫가 ⟪${k1}/${n1}⟫보다 커야 해요.`, lim ? `${n2} × ⟪${k1}/${n1}⟫ = ${lim}보다 많아야 하니 ${need}번` : `${need - 1}번이면 ⟪${need - 1}/${n2}⟫, ${need}번이면 ⟪${need}/${n2}⟫를 ⟪${k1}/${n1}⟫와 비교해요.`],
        solution: [`${x}의 비율: ${k1} ÷ ${n1}`, `${y}: □ ÷ ${n2} > ${k1} ÷ ${n1}`, `□ > ${k1} × ${n2} ÷ ${n1} → 적어도 ${need}번`],
        key: `${sid}-beat|${n1}|${k1}|${n2}|${it[0]}`,
        data: { want: need },
      };
    },
  }));
  // K7 비율 크기가 다른 하나 [2]
  kinds.push((sid) => A({
    id: `${sid}-odd`, sub: sid, tiers: [2], styleName: '비율의 크기가 다른 하나',
    build(r) {
      const b = r.pick([4, 5, 20, 25, 50]), a = r.int(1, b - 1), f0 = fr(a, b);
      const p = (a * 100) / b;
      if (!Number.isInteger(p)) return null;
      const dv = S(decOf(a, b, 2));
      const reps = PCT(sid) ? [`${p} %`, M(f0), dv, `${a * 2} : ${b * 2}`] : [M(f0), dv, `${a * 2} : ${b * 2}`, `${b}에 대한 ${a}의 비`];
      const wrongs = [`⟪${b}/${a}⟫`, S(decOf(p, 10, 2) || String(p / 10)), `${b} : ${a}`].filter((t, i) => i !== 0 || a > 1);
      const odd = r.pick(wrongs);
      const items = r.shuffle([...r.sample(reps, 3), odd]);
      if (new Set(items).size < 4) return null;
      const same = PCT(sid) ? `${p} %` : dv;
      const opts = items.map((t, i) => ({ text: `${GIYEOK[i]} ${t}`, correct: t === odd, ...(t === odd ? {} : { pattern: { cause: 'concept', msg: `${t}는 ${same}와 같은 크기예요.` } }) }));
      const ans = opts.find((o) => o.correct).text;
      return {
        text: '비율의 크기가 다른 하나를 고르세요.',
        answer: { type: 'choice', options: opts },
        keepOrder: true,
        hints: [PCT(sid) ? '모두 백분율로 바꾸어 비교해요.' : '모두 소수로 바꾸어 비교해요.', PCT(sid) ? '분수·소수 × 100 → %, a : b → a ÷ b × 100' : '분수 → 분자 ÷ 분모, a : b → a ÷ b', `다른 하나: ${ans}`],
        solution: items.map((t, i) => `${GIYEOK[i]} ${t}${t === odd ? ' → 크기가 달라요' : ` → ${same}`}`),
        key: `${sid}-odd|${items.join('/')}`,
        data: { ans },
      };
    },
  }));
  // K8 조건보다 높은 것 모두 [2]
  kinds.push((sid) => A({
    id: `${sid}-over`, sub: sid, tiers: [2, 3], styleName: '기준보다 비율이 높은 것 모두 찾기',
    build(r) {
      const c = r.pick(CTX[sid]), b = r.pick(c.bases);
      const cut = r.pick([20, 25, 30, 40, 50].filter((q) => q > c.pr[0] && q < c.pr[1])) || null;
      if (!cut) return null;
      const items = [];
      for (let t = 0; t < 40 && items.length < 3; t++) { const g = pickAB(r, sid, c, { b }); if (g && g.p !== cut && !items.some((q) => q.a === g.a)) items.push(g); }
      if (items.length < 3) return null;
      const yes = items.filter((g) => g.p > cut);
      if (!yes.length || yes.length === 3) return null;
      const cutShow = PS(sid, cut);
      const lim = (b * cut) / 100;
      const opts = items.map((g, i) => ({ text: `${ABC[i]} (${U(g.a, c.uc)})`, correct: g.p > cut, ...(g.p > cut ? {} : { pattern: { cause: 'concept', msg: `${ABC[i]}: ${PC(sid, g.a, b, g.p)}로 ${cutShow}보다 높지 않아요.` } }) }));
      return {
        text: `${j(c.bw, '이/가')} 모두 ${j(U(b, c.ub), '으로/로')} 같아요. ${rname(c)}이 ${cutShow}보다 높은 것을 모두 고르세요.`,
        figure: { type: 'table', head: ['', ...items.map((_, i) => ABC[i])], rows: [[`${c.cw}(${c.uc})`, ...items.map((g) => g.a.toLocaleString('ko-KR'))]] },
        answer: { type: 'multi', options: opts },
        keepOrder: true,
        hints: [`${cutShow}이면 ${c.cw}는 ${b} × ${PCT(sid) ? `⟪${cut}/100⟫` : cutShow} = ${S(lim)}`, `${S(lim)}보다 많은 것을 찾아요.`, `조건에 맞는 것: ${yes.map((g) => ABC[items.indexOf(g)]).join(', ')}`],
        solution: items.map((g, i) => `${ABC[i]}: ${PC(sid, g.a, b, g.p)}`),
        key: `${sid}-over|${c.bw}|${b}|${cut}|${items.map((g) => g.a).join(',')}`,
        data: {},
      };
    },
    verify(p) { return p.answer.options.some((o) => o.correct) && p.answer.options.some((o) => !o.correct); },
  }));
  // K9 셋 중 가장 높은 것 [3]
  kinds.push((sid) => A({
    id: `${sid}-best`, sub: sid, tiers: [3], styleName: '세 가지 중 비율이 가장 높은 것',
    build(r) {
      const c = r.pick(CTX[sid]);
      const gs = [];
      for (let t = 0; t < 40 && gs.length < 3; t++) { const g = pickAB(r, sid, c); if (g && !gs.some((q) => q.p === g.p || q.b === g.b)) gs.push(g); }
      if (gs.length < 3) return null;
      const best = gs.reduce((m, g) => (g.p > m.p ? g : m));
      const bigA = gs.reduce((m, g) => (g.a > m.a ? g : m));
      if (bigA === best && r.chance(0.7)) return null;
      const ans = ABC[gs.indexOf(best)];
      const opts = gs.map((g, i) => ({ text: ABC[i], correct: g === best, ...(g === best ? {} : { pattern: { cause: 'concept', msg: `${ABC[i]}의 비율은 ${PS(sid, g.p)}예요. 가장 높은 것은 ${PS(sid, best.p)}인 ${ans}예요.` } }) }));
      return {
        text: `${rname(c)}이 가장 높은 것을 고르세요.`,
        figure: { type: 'table', head: ['', ...gs.map((_, i) => ABC[i])], rows: [[`${c.bw}(${c.ub})`, ...gs.map((g) => g.b.toLocaleString('ko-KR'))], [`${c.cw}(${c.uc})`, ...gs.map((g) => g.a.toLocaleString('ko-KR'))]] },
        answer: { type: 'choice', options: opts },
        keepOrder: true,
        hints: ['기준량이 다르니 비율을 구해서 비교해요.', gs.map((g, i) => `${ABC[i]}: ${PC(sid, g.a, g.b, g.p)}`).join(', '), `가장 높은 것: ${ans}`],
        solution: [...gs.map((g, i) => `${ABC[i]}: ${PC(sid, g.a, g.b, g.p)}`), `답: ${ans}`],
        key: `${sid}-best|${c.bw}|${gs.map((g) => g.a + '/' + g.b).join(',')}`,
        data: { ans },
      };
    },
  }));
  // K10 비율의 크기 비교 [2]
  kinds.push((sid) => A({
    id: `${sid}-ineq`, sub: sid, tiers: [1, 2], styleName: '비율의 크기 비교하기',
    build(r) {
      const b = r.pick([2, 4, 5, 10, 20, 25]), a = r.int(1, b - 1), p1 = (a * 100) / b;
      const p2 = r.int(5, 95);
      if (!Number.isInteger(p1) || p1 === p2 && r.chance(0.7)) return null;
      const left = r.pick([M(fr(a, b)), S(decOf(a, b, 2)), `${a} : ${b}`]);
      const pc = PCT(sid);
      const right = pc ? (r.chance(0.8) ? `${p2} %` : S(decOf(p2, 100, 2))) : S(decOf(p2, 100, 2));
      if (!pc && left === right) return null;
      const ans = p1 > p2 ? '>' : p1 < p2 ? '<' : '=';
      const L = pc ? `${p1} %` : S(decOf(a, b, 2)), Rr = pc ? `${p2} %` : S(decOf(p2, 100, 2));
      return {
        text: `비율의 크기를 비교하여 ○ 안에 >, =, < 중 알맞은 것을 고르세요.\n${left} ○ ${right}`,
        answer: { type: 'ineq', value: ans },
        patterns: ['>', '<', '='].filter((x) => x !== ans).map((x) => ({ value: x, cause: 'concept', msg: `같은 모양으로 바꾸면 ${L}와 ${Rr}예요.` })),
        hints: [pc ? '두 비율을 모두 백분율로 바꿔요.' : '두 비율을 모두 소수로 바꿔요.', `${left} → ${L}`, `${L} ${ans} ${Rr}`],
        solution: [`${left} = ${L}`, `${right} = ${Rr}`, `${L} ${ans} ${Rr}`],
        key: `${sid}-ineq|${left}|${right}`,
        data: { ans },
      };
    },
  }));
  // K11 비율이 같을 때 표의 빈칸 [3]
  kinds.push((sid) => A({
    id: `${sid}-fill`, sub: sid, tiers: [3], styleName: '비율이 같을 때 빈칸 채우기',
    build(r) {
      const c = r.pick(CTX[sid].filter((q) => Math.max(...q.bases) < 1000)), g = pickAB(r, sid, c);
      if (!g) return null;
      const f0 = fr(g.a, g.b);
      const m2 = r.int(2, 9), m3 = r.int(2, 9);
      if (m2 === m3) return null;
      const b2 = f0.d * m2, a2 = f0.n * m2, b3 = f0.d * m3, a3 = f0.n * m3;
      if (b2 === g.b || b3 === g.b || b2 === b3) return null;
      const f = r.int(0, 1);
      const ans = f === 0 ? a2 : b3;
      return {
        text: `${rname(c)}이 모두 같을 때 □에 알맞은 수를 구하세요.`,
        figure: { type: 'table', head: ['', '가', '나', '다'], rows: [[`${c.bw}(${c.ub})`, String(g.b), String(b2), f === 1 ? '□' : String(b3)], [`${c.cw}(${c.uc})`, String(g.a), f === 0 ? '□' : String(a2), String(a3)]] },
        answer: NA(ans),
        patterns: P(f === 0 ? [{ value: g.a + (b2 - g.b), cause: 'concept', msg: '비율이 같으려면 차가 아니라 배가 같아야 해요.' }, { value: decOf(b2 * g.b, g.a, 2), cause: 'concept', msg: '(비교하는 양) = (기준량) × (비율)' }] : [{ value: g.b + (a3 - g.a), cause: 'concept', msg: '비율이 같으려면 차가 아니라 배가 같아야 해요.' }, { value: decOf(a3 * g.a, g.b, 2), cause: 'concept', msg: '(기준량) = (비교하는 양) ÷ (비율)' }], ans),
        hints: [`가의 비율: ⟪${g.a}/${g.b}⟫${F.eq(f0, F.make(g.a, g.b)) && f0.d === g.b ? '' : ` = ${M(f0)}`}`, f === 0 ? `나: ${b2} × ${M(f0)}` : `다: □ × ${M(f0)} = ${a3}`, f === 0 ? `${b2} × ${M(f0)} = ${a2}` : `□ = ${a3} ÷ ${M(f0)} = ${b3}`],
        solution: [`비율: ${g.a} ÷ ${g.b} = ${M(f0)}`, f === 0 ? `□ = ${b2} × ${M(f0)} = ${a2}` : `□ = ${a3} ÷ ${M(f0)} = ${b3}`],
        key: `${sid}-fill|${f}|${c.bw}|${g.a}|${g.b}|${m2}|${m3}`,
        data: { want: ans },
      };
    },
  }));
  // K12 나머지 양의 비율 [2,3]
  kinds.push((sid) => A({
    id: `${sid}-rest`, sub: sid, tiers: [2, 3], styleName: '나머지 부분의 비율',
    build(r) {
      const b = r.pick([20, 25, 40, 50, 80, 200, 250, 400, 500]), p = r.int(10, 90), a = (b * p) / 100;
      if (!Number.isInteger(a)) return null;
      const R = rep(sid, b - a, b, r);
      if (!R) return null;
      const it = r.pick([['전체 학생', '남학생', '여학생', '명'], ['전체 구슬', '빨간 구슬', '파란 구슬', '개'], ['전체 사람', '어른', '어린이', '명'], ['심은 씨앗', '싹이 난 씨앗', '싹이 나지 않은 씨앗', '개']]);
      return {
        text: `${it[0]} ${b}${it[3]} 중 ${j(it[1], '이/가')} ${a}${it[3]}이에요. ${it[0]} 수에 대한 ${it[2]} 수의 비율을 ${R.how} 나타내세요.`.replace(/(\d)(명|개)이에요/, '$1$2예요').replace(/(\d)개예요/, '$1개예요'),
        answer: R.ans,
        patterns: rpats(R, [[a, b, 'condition', `${it[1]}의 비율이에요. ${it[2]} 수는 ${b} - ${a} = ${b - a}예요.`], [b - a, a, 'concept', `기준량은 ${it[0]} 수 ${b}예요.`]]),
        hints: [`${it[2]}: ${b} - ${a} = ${b - a}(${it[3]})`, `기준량: ${b}, 비교하는 양: ${b - a}`, rateStep(R, b - a, b)],
        solution: [`${it[2]}: ${b} - ${a} = ${b - a}`, rateStep(R, b - a, b)],
        key: `${sid}-rest|${it[0]}|${a}|${b}|${R.how}`,
        data: { want: R.want },
      };
    },
  }));
  for (const sid of RATE_SUBS) for (const k of kinds) T_.push(k(sid));

  // 사고력 (u4s3~u4s6)
  for (const sid of RATE_SUBS) {
    if (TB.oxWhy) {
      T_.push(wrap(TB.oxWhy({
        id: `${sid}-ox`, unit: 4, sub: sid,
        gen(r) {
          const b = r.pick([4, 5, 10, 20, 25]), a = r.int(1, b - 1), p = (a * 100) / b, f = r.int(0, 2);
          if (!Number.isInteger(p)) return null;
          if (f === 0) { const t = r.chance(0.5), q = t ? p : p / 10; return { statement: `비율 ${M(fr(a, b))}는 ${S(q)} %와 같아요.`, truth: t, why: t ? `${M(fr(a, b))} × 100 = ${p}이기 때문이에요.` : `${M(fr(a, b))} × 100 = ${p}라서 ${p} %이기 때문이에요.`, wrong: ['분자를 그대로 %로 쓰면 되기 때문이에요.', '분모를 100으로 나누면 되기 때문이에요.'], key: `${f}|${a}|${b}|${t}` }; }
          if (f === 1) return { statement: `비교하는 양이 기준량보다 크면 비율은 1보다 작아요.`, truth: false, why: '(비교하는 양) ÷ (기준량)에서 나누어지는 수가 더 크면 몫은 1보다 크기 때문이에요.', wrong: ['비율은 항상 1보다 작기 때문이에요.', '기준량이 작으면 비율도 작기 때문이에요.'], key: `${f}` };
          return { statement: `기준량이 같으면 비교하는 양이 많을수록 비율이 높아요.`, truth: true, why: '같은 수로 나누면 나누어지는 수가 클수록 몫이 크기 때문이에요.', wrong: ['비교하는 양과 비율은 관계가 없기 때문이에요.', '기준량이 같으면 비율도 항상 같기 때문이에요.'], key: `${f}` };
        },
      })));
    }
    T_.push(B({
      id: `${sid}-riddle`, sub: sid, styleName: '설명을 보고 비율 구하기',
      build(r) {
        const b = r.pick([20, 25, 40, 50]), a = r.int(2, b - 2), p = (a * 100) / b;
        const R = rep(sid, a, b, r);
        if (!R || !Number.isInteger(p)) return null;
        return {
          text: `다음 설명에 알맞은 비율을 ${R.how} 나타내세요.\n· 기준량과 비교하는 양의 합은 ${a + b}예요.\n· 기준량은 비교하는 양보다 ${b - a} 커요.`,
          answer: R.ans,
          patterns: rpats(R, [[b, a, 'concept', '기준량이 더 커요. (비교하는 양) ÷ (기준량)']]),
          hints: ['합과 차로 두 수를 구해요.', `비교하는 양: (${a + b} - ${b - a}) ÷ 2 = ${a}, 기준량: ${b}`, rateStep(R, a, b)],
          solution: [`비교하는 양: (${a + b} - ${b - a}) ÷ 2 = ${a}`, `기준량: ${a} + ${b - a} = ${b}`, rateStep(R, a, b)],
          key: `${sid}-riddle|${a}|${b}|${R.how}`,
          data: { want: R.want },
        };
      },
    }));
    T_.push(B({
      id: `${sid}-border`, sub: sid, styleName: '규칙 있게 색칠한 모눈',
      build(r) {
        const n = r.pick([4, 5, 6, 8, 10]), f = r.int(0, 1);
        const on = [];
        for (let i = 0; i < n * n; i++) { const x = i % n, y = Math.floor(i / n); if (f === 0 ? (x === 0 || y === 0 || x === n - 1 || y === n - 1) : x === y) on.push(i); }
        const k = on.length, R = rep(sid, k, n * n, r);
        if (!R) return null;
        return {
          text: `전체에 대한 색칠한 부분의 비율을 ${R.how} 나타내세요.`,
          figure: { type: 'cells', cols: n, rows: n, on },
          answer: R.ans,
          patterns: rpats(R, [[n * n - k, n * n, 'condition', '색칠하지 않은 부분의 비율이에요.'], [k, n * n - k, 'concept', '기준량은 전체예요.']]),
          hints: [f === 0 ? `테두리 칸 수: 전체 ${n * n} - 안쪽 ${(n - 2) * (n - 2)} = ${k}` : `대각선 칸 수: ${n}`, `전체 ${n * n}칸 중 ${k}칸`, rateStep(R, k, n * n)],
          solution: [`색칠한 칸: ${k}`, rateStep(R, k, n * n)],
          key: `${sid}-border|${f}|${n}|${R.how}`,
          data: { want: R.want },
        };
      },
    }));
  }

  // ======================================================================
  // 🏔️ 최상위 (u4s3~u4s6, 소단원마다 같은 6유형이 다른 표현으로)
  // ======================================================================
  const tops = [];
  // T1 같은 진하기(비율)로 만들기
  tops.push((sid) => TOP({
    id: `${sid}-top-same`, sub: sid, styleName: '최상위: 비율이 같게 만들기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const tot = r.pick([200, 240, 250, 300, 360, 400, 450, 500, 600]), syr = r.pick([20, 24, 25, 30, 36, 40, 45, 50, 60, 72, 75, 90, 100, 120]);
      if (syr * 2 > tot) return null;
      const t2 = r.pick([100, 120, 150, 160, 180, 200, 240, 280, 300, 320, 350, 420].filter((q) => q !== tot));
      const s2 = (t2 * syr) / tot;
      if (!Number.isInteger(s2)) return null;
      const R = rep(sid, syr, tot, r);
      if (!R) return null;
      const it = r.pick([['초코시럽', '초코우유', '딸기시럽', '딸기우유'], ['포도 원액', '포도주스', '사과 원액', '사과주스']]);
      return {
        text: f === 0 ? `흰 우유에 ${it[0]} ${syr} mL를 넣어 ${it[1]} ${tot} mL를 만들었어요. ${it[1]}와 진하기가 같은 ${it[3]} ${t2} mL를 만들려면 ${it[2]}을 몇 mL 넣어야 하나요?`.replace('흰 우유에 포도', '물에 포도').replace('흰 우유에 사과', '물에 사과').replace(`${it[1]}와`, j(it[1], '와/과')).replace(`${it[2]}을`, j(it[2], '을/를')) : `흰 우유에 ${it[0]} ${syr} mL를 넣어 ${it[1]} ${tot} mL를 만들었어요. 같은 진하기로 ${it[2]} ${s2} mL를 넣어 ${it[3]}를 만들면 ${it[3]}는 모두 몇 mL가 되나요?`.replace('흰 우유에 포도', '물에 포도').replace('흰 우유에 사과', '물에 사과').replace(`${it[3]}를`, j(it[3], '을/를')).replace(`${it[3]}는`, j(it[3], '은/는')),
        answer: f === 0 ? NA(s2, 'mL') : NA(t2, 'mL'),
        patterns: P(f === 0 ? [{ value: t2 - (tot - syr), cause: 'concept', msg: '양의 차가 아니라 비율(진하기)이 같아야 해요.' }, { value: t2 - s2, cause: 'condition', msg: '흰 우유(물)의 양이에요.' }] : [{ value: s2 + (tot - syr), cause: 'concept', msg: '양의 차가 아니라 비율(진하기)이 같아야 해요.' }, { value: t2 - s2, cause: 'condition', msg: '흰 우유(물)의 양이에요.' }], f === 0 ? s2 : t2),
        hints: [`진하기: ${rateStep(R, syr, tot)}`, f === 0 ? `${t2} × ${M(fr(syr, tot))}` : `□ × ${M(fr(syr, tot))} = ${s2}`, f === 0 ? `${t2} × ${M(fr(syr, tot))} = ${s2}` : `□ = ${s2} ÷ ${M(fr(syr, tot))} = ${t2}`],
        solution: [`진하기: ${syr} ÷ ${tot} = ${M(fr(syr, tot))}`, f === 0 ? `시럽: ${t2} × ${M(fr(syr, tot))} = ${s2}` : `전체: ${s2} ÷ ${M(fr(syr, tot))} = ${t2}`],
        key: `${sid}-top-same|${f}|${syr}|${tot}|${t2}`,
        data: { want: f === 0 ? s2 : t2 },
      };
    },
  }));
  // T2 이자율 구해서 다른 금액의 이자
  tops.push((sid) => TOP({
    id: `${sid}-top-interest`, sub: sid, styleName: '최상위: 이자율로 다른 금액의 이자 구하기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const p = r.int(2, 9), m1 = r.pick([20000, 30000, 50000, 60000, 70000, 80000]), m2 = r.pick([100000, 150000, 200000, 250000, 300000].filter((q) => q !== m1));
      const i1 = (m1 * p) / 100, i2 = (m2 * p) / 100;
      const R = rep(sid, i1, m1, r);
      if (!R) return null;
      return {
        text: f === 0 ? `어느 은행에 ${won(m1)}을 1년 동안 예금했더니 이자가 ${won(i1)}이었어요. 이 은행에 ${won(m2)}을 1년 동안 예금하면 이자는 얼마인가요? (이자율은 일정해요.)` : `어느 은행에 ${won(m1)}을 1년 동안 예금했더니 이자가 ${won(i1)}이었어요. 이 은행에 ${won(m2)}을 1년 동안 예금하면 1년 뒤에 찾는 돈은 모두 얼마인가요? (이자율은 일정해요.)`,
        answer: f === 0 ? NA(i2, '원') : NA(m2 + i2, '원'),
        patterns: P(f === 0 ? [{ value: m2 + i2, cause: 'condition', msg: '이자만 물었어요. 예금한 돈을 더하지 않아요.' }, { value: i1 + (m2 - m1), cause: 'concept', msg: '이자율(비율)이 같아요. 차를 더하면 안 돼요.' }] : [{ value: i2, cause: 'condition', msg: '이자만 구했어요. 예금한 돈과 더해요.' }, { value: m2 + i1, cause: 'concept', msg: `${won(m2)}의 이자를 다시 구해야 해요.` }], f === 0 ? i2 : m2 + i2),
        hints: [`이자율: ${rateStep(R, i1, m1)}`, `이자: ${m2} × ${R.pct ? `⟪${p}/100⟫` : R.show} = ${i2}(원)`, f === 0 ? `이자: ${won(i2)}` : `찾는 돈: ${m2} + ${i2} = ${m2 + i2}(원)`],
        solution: [`이자율: ${i1} ÷ ${m1} × 100 = ${p}`, `이자: ${m2} × ⟪${p}/100⟫ = ${i2}`, ...(f === 0 ? [] : [`찾는 돈: ${m2} + ${i2} = ${m2 + i2}`])],
        key: `${sid}-top-interest|${f}|${p}|${m1}|${m2}`,
        data: { want: f === 0 ? i2 : m2 + i2 },
      };
    },
  }));
  // T3 할인율 가장 높은 물건 / 두 번 할인
  tops.push((sid) => TOP({
    id: `${sid}-top-discount`, sub: sid, styleName: '최상위: 할인율 비교와 두 번 할인',
    build(r, lv, v) {
      const f = form(r, v, 2);
      if (f === 0) {
        const items = r.sample(['필통', '가방', '실내화', '모자', '운동화'], 3).map((n) => { const b = r.pick([2000, 3000, 4000, 5000, 6000, 8000, 10000]); const p = r.pick([5, 10, 12, 15, 18, 20, 25, 30]); return { n, b, p, s: b - (b * p) / 100 }; });
        if (items.some((q) => !Number.isInteger(q.s)) || new Set(items.map((q) => q.p)).size < 3) return null;
        const best = items.reduce((m, q) => (q.p > m.p ? q : m));
        const bigOff = items.reduce((m, q) => (q.b - q.s > m.b - m.s ? q : m));
        if (bigOff === best && r.chance(0.6)) return null;
        const opts = items.map((q) => ({ text: q.n, correct: q === best, ...(q === best ? {} : { pattern: { cause: 'concept', msg: `할인 금액만 보면 안 돼요. 할인율: ${items.map((x) => `${x.n} ${x.p} %`).join(', ')}` } }) }));
        return {
          text: '원래 가격과 할인된 판매 가격을 나타낸 표예요. 할인율이 가장 높은 물건을 고르세요.',
          figure: { type: 'table', head: ['물건', '원래 가격(원)', '판매 가격(원)'], rows: items.map((q) => [q.n, String(q.b), String(q.s)]) },
          answer: { type: 'choice', options: opts },
          keepOrder: true,
          hints: ['할인 금액 = 원래 가격 - 판매 가격', '할인율 = 할인 금액 ÷ 원래 가격 × 100', items.map((q) => `${q.n}: ${q.b - q.s} ÷ ${q.b} × 100 = ${q.p}`).join(', ')],
          solution: [...items.map((q) => `${q.n}: ${q.b - q.s} ÷ ${q.b} × 100 = ${q.p}`), `답: ${best.n}`],
          key: `${sid}-top-discount|0|${items.map((q) => q.b + '-' + q.p).join(',')}`,
          data: { ans: best.n },
        };
      }
      const b = r.pick([10000, 20000, 30000, 40000, 50000]), p1 = r.pick([10, 20, 30]), p2 = r.pick([10, 20, 25]);
      const s1 = b - (b * p1) / 100, s2 = s1 - (s1 * p2) / 100;
      if (!Number.isInteger(s2)) return null;
      return {
        text: `원래 가격이 ${won(b)}인 운동화를 ${p1} % 할인해서 팔다가, 할인한 가격에서 다시 ${p2} %를 더 할인했어요. 지금 판매 가격은 얼마인가요?`,
        answer: NA(s2, '원'),
        patterns: P([{ value: b - (b * (p1 + p2)) / 100, cause: 'concept', msg: `두 번째 할인은 원래 가격이 아니라 할인한 가격 ${won(s1)}의 ${p2} %예요.` }, { value: s1, cause: 'condition', msg: '한 번만 할인했어요.' }], s2),
        hints: [`첫 번째 할인: ${b} × ⟪${p1}/100⟫ = ${(b * p1) / 100} → ${s1}(원)`, `두 번째 할인은 ${s1}원의 ${p2} %: ${s1} × ⟪${p2}/100⟫ = ${(s1 * p2) / 100}`, `${s1} - ${(s1 * p2) / 100} = ${s2}`],
        solution: [`첫 번째 할인 금액: ${b} × ⟪${p1}/100⟫ = ${(b * p1) / 100}`, `할인한 가격: ${b} - ${(b * p1) / 100} = ${s1}`, `두 번째 할인 금액: ${s1} × ⟪${p2}/100⟫ = ${(s1 * p2) / 100}`, `판매 가격: ${s1} - ${(s1 * p2) / 100} = ${s2}`],
        key: `${sid}-top-discount|1|${b}|${p1}|${p2}`,
        data: { want: s2 },
      };
    },
  }));
  // T4 정사각형을 나눈 넓이의 비율
  tops.push((sid) => TOP({
    id: `${sid}-top-square`, sub: sid, styleName: '최상위: 나눈 도형의 넓이 비율',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const s = r.pick([10, 12, 16, 20, 24, 25, 40, 50]), h1 = r.int(2, s - 2), h2 = s - h1;
      const R = rep(sid, f === 0 ? h2 : h2 * s, f === 0 ? s : s * h1, r);
      if (!R) return null;
      if (f === 0) {
        return {
          text: `한 변의 길이가 ${s} cm인 정사각형을 가로로 잘라 위쪽 ㉮(세로 ${h1} cm)와 아래쪽 ㉯ 두 직사각형으로 나누었어요. 전체 넓이에 대한 ㉯ 넓이의 비율을 ${R.how} 나타내세요.`,
          answer: R.ans,
          patterns: rpats(R, [[h1, s, 'condition', '㉮의 비율이에요.'], [h2, h1, 'concept', '기준량은 전체 넓이예요.']]),
          hints: [`㉯의 세로: ${s} - ${h1} = ${h2}(cm)`, `넓이: ㉯ ${s} × ${h2} = ${s * h2}, 전체 ${s} × ${s} = ${s * s}`, rateStep(R, s * h2, s * s)],
          solution: [`㉯의 세로: ${s} - ${h1} = ${h2}`, `㉯ 넓이: ${s} × ${h2} = ${s * h2}`, `전체 넓이: ${s} × ${s} = ${s * s}`, rateStep(R, s * h2, s * s)],
          key: `${sid}-top-square|0|${s}|${h1}|${R.how}`,
          data: { want: R.want },
        };
      }
      return {
        text: `한 변의 길이가 ${s} cm인 정사각형을 가로로 잘라 위쪽 ㉮(세로 ${h1} cm)와 아래쪽 ㉯ 두 직사각형으로 나누었어요. ㉮ 넓이에 대한 ㉯ 넓이의 비율을 ${R.how} 나타내세요.`,
        answer: R.ans,
        patterns: rpats(R, [[h2, s, 'condition', '기준량은 ㉮의 넓이예요.'], [h1, h2, 'concept', '㉮가 기준량이에요. ㉯ ÷ ㉮']]),
        hints: [`㉯의 세로: ${s} - ${h1} = ${h2}(cm)`, `㉮ ${s} × ${h1} = ${s * h1}, ㉯ ${s} × ${h2} = ${s * h2}`, rateStep(R, s * h2, s * h1)],
        solution: [`㉮ 넓이: ${s} × ${h1} = ${s * h1}`, `㉯ 넓이: ${s} × ${h2} = ${s * h2}`, rateStep(R, s * h2, s * h1)],
        key: `${sid}-top-square|1|${s}|${h1}|${R.how}`,
        data: { want: R.want },
      };
    },
  }));
  // T5 소금물에 물·소금 더 넣기
  tops.push((sid) => TOP({
    id: `${sid}-top-salt`, sub: sid, styleName: '최상위: 물을 더 넣은 소금물의 진하기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const w = r.pick([100, 150, 200, 250, 300, 400]), p = r.pick([10, 12, 15, 20, 25, 30]), salt = (w * p) / 100;
      if (!Number.isInteger(salt)) return null;
      if (f === 0) {
        const add = r.pick([50, 100, 150, 200]), w2 = w + add;
        const R = rep(sid, salt, w2, r);
        if (!R) return null;
        return {
          text: `${PCT(sid) ? `진하기가 ${p} %인` : `소금물의 양에 대한 소금의 양의 비율이 ${S(decOf(p, 100, 2))}인`} 소금물 ${w} g에 물 ${add} g을 더 넣었어요. 새로 만든 소금물에서 소금물의 양에 대한 소금의 양의 비율을 ${R.how} 나타내세요.`,
          answer: R.ans,
          patterns: rpats(R, [[salt, w, 'condition', '물을 더 넣으면 소금물의 양이 늘어나요.'], [salt, add, 'concept', '기준량은 새 소금물 전체의 양이에요.']]),
          hints: [`소금의 양: ${w} × ⟪${p}/100⟫ = ${salt}(g)`, `새 소금물: ${w} + ${add} = ${w2}(g), 소금은 그대로 ${salt} g`, rateStep(R, salt, w2)],
          solution: [`소금: ${w} × ⟪${p}/100⟫ = ${salt}`, `새 소금물: ${w} + ${add} = ${w2}`, rateStep(R, salt, w2)],
          key: `${sid}-top-salt|0|${w}|${p}|${add}|${R.how}`,
          data: { want: R.want },
        };
      }
      // 물을 얼마나 넣으면 진하기가 q %가 될까
      const q = r.pick([5, 8, 10, 12, 15, 20].filter((x) => x < p));
      const w2 = (salt * 100) / q;
      if (!Number.isInteger(w2) || w2 <= w) return null;
      return {
        text: `${PCT(sid) ? `진하기가 ${p} %인` : `소금물의 양에 대한 소금의 양의 비율이 ${S(decOf(p, 100, 2))}인`} 소금물 ${w} g이 있어요. 여기에 물을 더 넣어 ${PCT(sid) ? `진하기가 ${q} %인` : `그 비율이 ${S(decOf(q, 100, 2))}인`} 소금물을 만들려면 물을 몇 g 더 넣어야 하나요?`,
        answer: NA(w2 - w, 'g'),
        patterns: P([{ value: w2, cause: 'condition', msg: '새 소금물 전체의 양이에요. 처음 양을 빼요.' }, { value: decOf(w * (p - q), q, 1), cause: 'concept', msg: '소금의 양은 변하지 않아요. 소금의 양으로 새 소금물의 양을 구해요.' }].filter((x) => String(x.value) !== String(w2 - w)), w2 - w),
        hints: [`소금의 양: ${w} × ⟪${p}/100⟫ = ${salt}(g) — 물을 넣어도 그대로예요.`, `새 소금물: □ × ⟪${q}/100⟫ = ${salt} → □ = ${w2}(g)`, `더 넣을 물: ${w2} - ${w} = ${w2 - w}(g)`],
        solution: [`소금: ${w} × ⟪${p}/100⟫ = ${salt}`, `새 소금물: ${salt} ÷ ⟪${q}/100⟫ = ${w2}`, `더 넣을 물: ${w2} - ${w} = ${w2 - w}`],
        key: `${sid}-top-salt|1|${w}|${p}|${q}`,
        data: { want: w2 - w },
      };
    },
  }));
  // T6 성공률 목표
  tops.push((sid) => TOP({
    id: `${sid}-top-goal`, sub: sid, styleName: '최상위: 목표 비율을 넘으려면',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const n = r.pick([10, 15, 20, 25]), k = r.int(Math.ceil(n * 0.3), n - 3), more = r.pick([5, 10, 15, 20, 25]);
      const goal = r.pick([50, 60, 70, 75, 80]);
      const tot = n + more, needAll = Math.ceil((tot * goal) / 100), need = needAll - k;
      if (need <= 0 || need > more || (k * 100) / n >= goal) return null;
      const nm = who(r);
      const goalShow = PCT(sid) ? `${goal} %` : S(decOf(goal, 100, 2));
      if (f === 0) {
        return {
          text: `${j(nm, '은/는')} 자유투를 ${n}번 던져서 ${k}번 성공했어요. 앞으로 ${more}번을 더 던져서 전체 던진 횟수에 대한 성공한 횟수의 비율을 ${goalShow} 이상으로 만들려면 앞으로 적어도 몇 번 성공해야 하나요?`,
          answer: NA(need, '번'),
          patterns: P([{ value: needAll, cause: 'condition', msg: `전체에서 성공해야 할 횟수예요. 이미 성공한 ${k}번을 빼요.` }, { value: Math.ceil((more * goal) / 100), cause: 'concept', msg: '앞으로 던질 것만이 아니라 전체 횟수로 비율을 생각해요.' }], need),
          hints: [`전체 던진 횟수: ${n} + ${more} = ${tot}(번)`, `${goalShow} 이상: ${tot} × ${S(decOf(goal, 100, 2))} = ${S(decOf(tot * goal, 100, 2))} → 적어도 ${needAll}번 성공`, `앞으로: ${needAll} - ${k} = ${need}(번)`],
          solution: [`전체: ${n} + ${more} = ${tot}`, `필요한 성공: ${tot} × ⟪${goal}/100⟫ = ${S(decOf(tot * goal, 100, 2))} → ${needAll}`, `앞으로: ${needAll} - ${k} = ${need}`],
          key: `${sid}-top-goal|0|${n}|${k}|${more}|${goal}`,
          data: { want: need },
        };
      }
      const R = rep(sid, k + more, tot, r);
      if (!R) return null;
      return {
        text: `${j(nm, '은/는')} 자유투를 ${n}번 던져서 ${k}번 성공했어요. 그다음 ${more}번을 더 던져서 모두 성공했어요. 전체 던진 횟수에 대한 성공한 횟수의 비율을 ${R.how} 나타내세요.`,
        answer: R.ans,
        patterns: rpats(R, [[k, n, 'condition', '처음 기록의 비율이에요. 더 던진 것까지 생각해요.'], [k + more, n, 'concept', '기준량은 전체 던진 횟수예요.']]),
        hints: [`던진 횟수: ${n} + ${more} = ${tot}`, `성공한 횟수: ${k} + ${more} = ${k + more}`, rateStep(R, k + more, tot)],
        solution: [`던진 횟수: ${n} + ${more} = ${tot}`, `성공: ${k} + ${more} = ${k + more}`, rateStep(R, k + more, tot)],
        key: `${sid}-top-goal|1|${n}|${k}|${more}|${R.how}`,
        data: { want: R.want },
      };
    },
  }));
  // T7 (비율 소단원) 그림자의 비율로 높이 구하기
  const topShadow = (sid) => TOP({
    id: `${sid}-top-shadow`, sub: sid, styleName: '최상위: 그림자의 비율로 높이 구하기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const h = r.pick([100, 120, 150, 160, 200, 250]), q = r.pick([0.4, 0.5, 0.6, 0.75, 0.8, 1.2, 1.25, 1.5]);
      const sh = h * q;
      if (!Number.isInteger(sh)) return null;
      const H = r.int(3, 12) * (q === 0.75 || q === 1.25 ? 4 : q === 1.2 || q === 0.6 || q === 0.4 || q === 0.8 ? 5 : 2), SH = D.str(D.parse(String(+(H * q).toFixed(3))));
      const qs = S(q), obj = r.pick(['나무', '깃대', '건물', '가로등']);
      if (f === 0) {
        return {
          text: `같은 시각에 높이가 ${h} cm인 막대의 그림자 길이를 재었더니 ${sh} cm였어요. 이때 그림자 길이가 ${SH} m인 ${obj}의 높이는 몇 m인가요?`,
          answer: NA(H, 'm'),
          patterns: P([{ value: decOf(Math.round(Number(SH) * 1000) * Math.round(q * 1000), 1000000, 3), cause: 'concept', msg: '(높이) = (그림자 길이) ÷ (비율)이에요. 곱하지 않고 나누어요.' }, { value: SH, cause: 'condition', msg: '그림자 길이예요. 높이를 구해요.' }], H),
          hints: [`막대 높이에 대한 그림자 길이의 비율: ${sh} ÷ ${h} = ${qs}`, `${obj}도 같은 비율: (${obj} 높이) × ${qs} = ${SH}`, `${SH} ÷ ${qs} = ${H}`],
          solution: [`비율: ${sh} ÷ ${h} = ${qs}`, `${obj} 높이: ${SH} ÷ ${qs} = ${H}`],
          key: `${sid}-top-shadow|0|${h}|${q}|${H}|${obj}`,
          data: { want: H },
        };
      }
      return {
        text: `같은 시각에 높이가 ${h} cm인 막대의 그림자 길이를 재었더니 ${sh} cm였어요. 이때 높이가 ${H} m인 ${obj}의 그림자 길이는 몇 m인가요?`,
        answer: NA(SH, 'm'),
        patterns: P([{ value: decOf(H * 1000, Math.round(q * 1000), 3), cause: 'concept', msg: '(그림자 길이) = (높이) × (비율)이에요. 나누지 않고 곱해요.' }, { value: H, cause: 'condition', msg: '높이예요. 그림자 길이를 구해요.' }], SH),
        hints: [`막대 높이에 대한 그림자 길이의 비율: ${sh} ÷ ${h} = ${qs}`, `${obj}도 같은 비율이에요.`, `${H} × ${qs} = ${SH}`],
        solution: [`비율: ${sh} ÷ ${h} = ${qs}`, `${obj} 그림자: ${H} × ${qs} = ${SH}`],
        key: `${sid}-top-shadow|1|${h}|${q}|${H}|${obj}`,
        data: { want: Number(SH) },
      };
    },
  });
  // T8 (u4s3) 합과 비율로 두 양 구하기 / (u4s4) 두 마을을 합친 인구 밀도
  const topSum = (sid) => TOP({
    id: `${sid}-top-sum`, sub: sid, styleName: sid === 'u4s4' ? '최상위: 합친 마을의 인구 밀도' : '최상위: 합과 비율로 두 양 구하기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      if (sid === 'u4s4') {
        const a1 = r.int(4, 15), a2 = r.int(4, 15), d1 = r.int(300, 900);
        const tot = a1 + a2, D_ = r.int(300, 900), pop = D_ * tot, p1 = d1 * a1, p2 = pop - p1;
        if (p2 <= 0 || p2 % a2 !== 0 && f === 1) return null;
        const t1 = r.pick(['풀빛', '고산', '햇살']), t2 = r.pick(['바다', '하늘', '별빛']);
        if (f === 0) {
          return {
            text: `${t1} 마을(넓이 ${a1} km²)의 넓이에 대한 인구의 비율은 ${d1}이고, ${t2} 마을(넓이 ${a2} km²)의 인구는 ${p2.toLocaleString('ko-KR')}명이에요. 두 마을을 합친 넓이에 대한 인구의 비율을 구하세요.`,
            answer: NA(D_),
            patterns: P([{ value: decOf(d1 + p2 / a2, 2, 2), cause: 'concept', msg: '두 비율의 평균이 아니에요. 전체 인구 ÷ 전체 넓이로 구해요.' }, { value: pop, cause: 'condition', msg: '전체 인구예요. 넓이로 나누어요.' }], D_),
            hints: [`${t1} 마을의 인구: ${d1} × ${a1} = ${p1}(명)`, `전체 인구: ${p1} + ${p2} = ${pop}(명), 전체 넓이: ${a1} + ${a2} = ${tot}(km²)`, `${pop} ÷ ${tot} = ${D_}`],
            solution: [`${t1} 인구: ${d1} × ${a1} = ${p1}`, `전체 인구: ${p1} + ${p2} = ${pop}`, `전체 넓이: ${a1} + ${a2} = ${tot}`, `${pop} ÷ ${tot} = ${D_}`],
            key: `${sid}-top-sum|0|${a1}|${a2}|${d1}|${D_}`,
            data: { want: D_ },
          };
        }
        return {
          text: `넓이가 ${a1} km²인 ${t1} 마을과 넓이가 ${a2} km²인 ${t2} 마을을 합친 지역의 넓이에 대한 인구의 비율은 ${D_}이에요. ${t1} 마을의 인구가 ${p1.toLocaleString('ko-KR')}명이면 ${t2} 마을의 넓이에 대한 인구의 비율은 얼마인가요?`,
          answer: NA(p2 / a2),
          patterns: P([{ value: D_ * 2 - d1, cause: 'concept', msg: '비율끼리 더하고 빼면 안 돼요. 인구를 먼저 구해요.' }, { value: p2, cause: 'condition', msg: `${t2} 마을의 인구예요. 넓이로 나누어요.` }], p2 / a2),
          hints: [`전체 인구: ${D_} × ${tot} = ${pop}(명)`, `${t2} 인구: ${pop} - ${p1} = ${p2}(명)`, `${p2} ÷ ${a2} = ${p2 / a2}`],
          solution: [`전체 인구: ${D_} × ${tot} = ${pop}`, `${t2} 인구: ${pop} - ${p1} = ${p2}`, `${p2} ÷ ${a2} = ${p2 / a2}`],
          key: `${sid}-top-sum|1|${a1}|${a2}|${p1}|${D_}`,
          data: { want: p2 / a2 },
        };
      }
      const x = r.int(1, 9), y = r.int(2, 10);
      if (x >= y || F.gcd(x, y) !== 1) return null;
      const m = r.int(2, 9), A_ = x * m, B_ = y * m;
      const R = rep(sid, x, y, r);
      if (!R) return null;
      return {
        text: f === 0 ? `기준량에 대한 비교하는 양의 비율이 ${R.show}이고, 기준량과 비교하는 양의 합이 ${A_ + B_}예요. 비교하는 양은 얼마인가요?` : `기준량에 대한 비교하는 양의 비율이 ${R.show}이고, 기준량이 비교하는 양보다 ${B_ - A_} 커요. 기준량은 얼마인가요?`,
        answer: NA(f === 0 ? A_ : B_),
        patterns: P(f === 0 ? [{ value: B_, cause: 'condition', msg: '기준량이에요. 비교하는 양을 물었어요.' }, { value: decOf((A_ + B_) * x, y, 2), cause: 'concept', msg: '합에 비율을 곱하면 안 돼요. 기준량을 1로 보면 합은 1 + (비율)이에요.' }] : [{ value: A_, cause: 'condition', msg: '비교하는 양이에요. 기준량을 물었어요.' }, { value: B_ - A_, cause: 'condition', msg: '차예요.' }], f === 0 ? A_ : B_),
        hints: [`비율 ${R.show} = ⟪${x}/${y}⟫ → 기준량을 ${y}, 비교하는 양을 ${x}로 보면 돼요.`, f === 0 ? `합은 ${x} + ${y} = ${x + y}만큼: 한 몫 = ${A_ + B_} ÷ ${x + y} = ${m}` : `차는 ${y} - ${x} = ${y - x}만큼: 한 몫 = ${B_ - A_} ÷ ${y - x} = ${m}`, f === 0 ? `비교하는 양: ${x} × ${m} = ${A_}` : `기준량: ${y} × ${m} = ${B_}`],
        solution: [`⟪${x}/${y}⟫ → ${x} : ${y}`, f === 0 ? `한 몫: ${A_ + B_} ÷ ${x + y} = ${m}` : `한 몫: ${B_ - A_} ÷ ${y - x} = ${m}`, f === 0 ? `비교하는 양: ${x} × ${m} = ${A_}` : `기준량: ${y} × ${m} = ${B_}`],
        key: `${sid}-top-sum|${f}|${x}|${y}|${m}|${R.how}`,
        data: { want: f === 0 ? A_ : B_ },
      };
    },
  });
  // tops: [same, interest, discount, square, salt, goal] — 이자·할인은 백분율 소단원에서만
  for (const sid of RATE_SUBS) {
    tops.forEach((t, i) => { if (PCT(sid) || (i !== 1 && i !== 2)) T_.push(t(sid)); });
    if (!PCT(sid)) { T_.push(topShadow(sid)); T_.push(topSum(sid)); }
  }

  M5.u4 = { decOf, rep, pickAB };
  M5.addTemplates(T_);
})();
