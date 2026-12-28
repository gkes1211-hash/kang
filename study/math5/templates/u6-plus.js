// 5학년 2학기 6단원 평균과 가능성 — 응용·심화 문제 종류 더하기 + 🏔️ 최상위 유형 더하기 (2026-12)
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const T = M5.text, F = M5.frac, X = M5.plus;
  const j = T.j;
  const { NA, FA, P, FP, who } = X;
  const A = X.mkA(6), TOP = X.mkTOP(6);
  const form = M5.topForm;
  const M = F.mk;
  const pr = (c, n, w) => (w.n === c && w.d === n ? `가능성: ⟪${c}/${n}⟫` : `가능성: ⟪${c}/${n}⟫ = ${M(w)}`);
  const DAYS = ['일', '월', '화', '수', '목', '금', '토'];

  // ======================================================================
  // u6s3: 글자 카드 (응용)
  const s3letters = A({
    id: 'u6s3-lettercards', sub: 'u6s3', tiers: [2], styleName: '글자 카드 뽑기',
    build(r) {
      const W = ['토마토', '기러기', '별똥별', '다시다', '스위스', '아시아', '오디오', '바나나', '도토리', '사과사과', '하하호호', '가나다라가'];
      const w = r.pick(W), cs = [...w], ch = r.pick([...new Set(cs)]);
      const c = cs.filter((x) => x === ch).length, n = cs.length;
      const want = F.make(c, n);
      return {
        text: `'${w}'의 글자를 한 장에 한 글자씩 써서 카드 ${n}장을 만들었어요. 카드를 뒤집어 섞은 뒤 한 장을 뽑을 때 '${ch}' 카드가 나올 가능성을 분수로 나타내세요.`,
        answer: FA(want),
        patterns: FP([{ value: F.make(1, n), cause: 'concept', msg: `'${ch}' 카드가 몇 장인지 세어요.` }, { value: F.make(n - c, n), cause: 'condition', msg: '나오지 않을 가능성이에요.' }, { value: F.make(1, new Set(cs).size), cause: 'concept', msg: '글자의 종류가 아니라 카드 장수로 나누어요.' }], want),
        hints: [`전체 카드: ${n}장`, `'${ch}' 카드: ${c}장`, `가능성: ${c} ÷ ${n} → ${M(want)}`],
        solution: [`'${ch}' 카드: ${c}장`, pr(c, n, want)],
        key: `u6s3-lettercards|${w}|${ch}`,
        data: { want },
      };
    },
  });

  // u6s4: 공정한 놀이 (심화)
  const CONDS = [['짝수', (x) => x % 2 === 0], ['홀수', (x) => x % 2 === 1], ['3의 배수', (x) => x % 3 === 0], ['4 이상인 수', (x) => x >= 4], ['2 이하인 수', (x) => x <= 2], ['5 이하인 수', (x) => x <= 5], ['6의 약수', (x) => 6 % x === 0], ['4의 약수', (x) => 4 % x === 0], ['5 이상인 수', (x) => x >= 5], ['1', (x) => x === 1]];
  const s4fair = A({
    id: 'u6s4-whowins', sub: 'u6s4', tiers: [3], styleName: '누가 더 유리한 놀이일까',
    build(r) {
      const [c1, c2] = r.sample(CONDS, 2);
      const n1 = [1, 2, 3, 4, 5, 6].filter(c1[1]), n2 = [1, 2, 3, 4, 5, 6].filter(c2[1]);
      if (n1.some((x) => n2.includes(x))) return null;
      const [a, b] = r.sample(M5.words.names, 2);
      const right = n1.length > n2.length ? a : n1.length < n2.length ? b : '두 사람이 같아요';
      const opts = [a, b, '두 사람이 같아요'].map((t) => ({ text: t, correct: t === right, ...(t === right ? {} : { pattern: { cause: 'concept', msg: '각자 이기는 눈이 몇 가지인지 세어 비교해요.' } }) }));
      return {
        text: `주사위를 한 번 굴려서 ${c1[0]}의 눈이 나오면 ${j(a, '이/가')} 이기고, ${c2[0]}의 눈이 나오면 ${j(b, '이/가')} 이겨요. 둘 다 아니면 다시 굴려요. 누가 이길 가능성이 더 클까요?`,
        answer: { type: 'choice', options: r.shuffle(opts) },
        hints: ['이기는 눈이 많을수록 이길 가능성이 커요.', `${a}: ${n1.join(', ')} → ${n1.length}가지, ${b}: ${n2.join(', ')} → ${n2.length}가지`, `답: ${right}`],
        solution: [`${a}가 이기는 눈: ${n1.length}가지`.replace(`${a}가`, j(a, '이/가')), `${b}가 이기는 눈: ${n2.length}가지`.replace(`${b}가`, j(b, '이/가')), `더 유리한 쪽: ${right}`],
        key: `u6s4-whowins|${c1[0]}|${c2[0]}`,
        data: { ans: right },
      };
    },
  });

  // ======================================================================
  // 🏔️ 최상위
  // u6s1: 다음 시험에서 받아야 할 점수
  const t1target = TOP({
    id: 'u6s1-top-nextscore', sub: 'u6s1', styleName: '최상위: 목표 평균을 위한 다음 점수',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const n = r.int(3, 6), a = r.int(70, 92);
      if (f === 0) {
        const b = a + r.int(1, 3);
        const want = (n + 1) * b - n * a;
        if (want > 100) return null;
        return {
          text: `${who(r)}의 수학 시험 ${n}번의 점수의 평균은 ${a}점이에요. 다음 시험까지 ${n + 1}번의 평균이 ${b}점이 되려면 다음 시험에서 몇 점을 받아야 하나요?`,
          answer: NA(want, '점'),
          patterns: P([{ value: b, cause: 'concept', msg: '목표 평균과 같은 점수를 받으면 평균은 그대로예요. 합으로 생각해요.' }, { value: n * b - n * a + b - a + a, cause: 'calc', msg: '합의 차를 다시 계산해요.' }], want),
          hints: [`지금까지의 합: ${a} × ${n} = ${a * n}(점)`, `${n + 1}번의 합이 되어야 할 점수: ${b} × ${n + 1} = ${b * (n + 1)}(점)`, `다음 시험: ${b * (n + 1)} - ${a * n} = ${want}(점)`],
          solution: [`지금까지의 합: ${a} × ${n} = ${a * n}`, `목표 합: ${b} × ${n + 1} = ${b * (n + 1)}`, `다음 점수: ${b * (n + 1)} - ${a * n} = ${want}`],
          key: `u6s1-top-nextscore|0|${n}|${a}|${b}`,
          data: { want },
        };
      }
      const x = r.int(a - 20, 100);
      const tot = n * a + x;
      if (tot % (n + 1)) return null;
      const want = tot / (n + 1);
      return {
        text: `${who(r)}의 수학 시험 ${n}번의 점수의 평균은 ${a}점이에요. 다음 시험에서 ${x}점을 받았다면 ${n + 1}번의 점수의 평균은 몇 점인가요?`,
        answer: NA(want, '점'),
        patterns: P([{ value: (a + x) / 2, cause: 'concept', msg: '두 수의 평균이 아니에요. 전체 합을 시험 횟수로 나누어요.' }, { value: tot / n, cause: 'condition', msg: `시험은 모두 ${n + 1}번이에요.` }], want),
        hints: [`지금까지의 합: ${a} × ${n} = ${a * n}(점)`, `${n + 1}번의 합: ${a * n} + ${x} = ${tot}(점)`, `평균: ${tot} ÷ ${n + 1} = ${want}(점)`],
        solution: [`지금까지의 합: ${a} × ${n} = ${a * n}`, `전체 합: ${a * n} + ${x} = ${tot}`, `평균: ${tot} ÷ ${n + 1} = ${want}`],
        key: `u6s1-top-nextscore|1|${n}|${a}|${x}`,
        data: { want },
      };
    },
  });

  // u6s1: 둘씩의 평균으로 한 사람 찾기
  const t1pairs = TOP({
    id: 'u6s1-top-pairavg', sub: 'u6s1', styleName: '최상위: 둘씩의 평균으로 한 사람 찾기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const g = r.int(125, 155), nn = r.int(125, 155), d = r.int(125, 155);
      if ((g + nn) % 2 || (nn + d) % 2 || (g + nn + d) % 3) return null;
      const a = (g + nn + d) / 3, b = (g + nn) / 2, c = (nn + d) / 2;
      const want = f === 0 ? nn : d;
      return {
        text: `가, 나, 다 세 사람의 키의 평균은 ${a} cm예요. 가와 나의 키의 평균은 ${b} cm이고, 나와 다의 키의 평균은 ${c} cm예요. ${f === 0 ? '나' : '다'}의 키는 몇 cm인가요?`,
        answer: NA(want, 'cm'),
        patterns: P(f === 0 ? [{ value: 2 * b + 2 * c - 2 * a, cause: 'calc', msg: `세 사람의 키의 합은 ${a} × 3이에요.` }, { value: (b + c) / 2, cause: 'concept', msg: '평균끼리의 평균으로는 구할 수 없어요. 합으로 바꾸어요.' }] : [{ value: 3 * a - b, cause: 'concept', msg: `가와 나의 키의 합은 ${b} × 2예요.` }, { value: c, cause: 'condition', msg: '나와 다의 평균이에요.' }], want),
        hints: [`세 사람의 합: ${a} × 3 = ${3 * a}(cm)`, `가 + 나 = ${b} × 2 = ${2 * b}(cm), 나 + 다 = ${c} × 2 = ${2 * c}(cm)`, f === 0 ? `나: ${2 * b} + ${2 * c} - ${3 * a} = ${nn}(cm)` : `다: ${3 * a} - ${2 * b} = ${d}(cm)`],
        solution: f === 0 ? [`세 사람의 합: ${a} × 3 = ${3 * a}`, `가 + 나: ${b} × 2 = ${2 * b}`, `나 + 다: ${c} × 2 = ${2 * c}`, `나: ${2 * b} + ${2 * c} - ${3 * a} = ${nn}`] : [`세 사람의 합: ${a} × 3 = ${3 * a}`, `가 + 나: ${b} × 2 = ${2 * b}`, `다: ${3 * a} - ${2 * b} = ${d}`],
        key: `u6s1-top-pairavg|${f}|${g}|${nn}|${d}`,
        data: { want },
      };
    },
  });

  // u6s2: 가장 높은 점수와 낮은 점수 빼기
  const t2judge = TOP({
    id: 'u6s2-top-judges', sub: 'u6s2', styleName: '최상위: 가장 높은 점수를 빼고 낸 평균',
    build(r, lv, v) {
      const f = form(r, v, 2);
      if (f === 0) {
        const s = r.sample([6, 7, 8, 9, 6, 7, 8, 9].map((x) => x * 10 + r.int(0, 9)), 5);
        const sorted = [...s].sort((x, y) => x - y);
        const mid = sorted.slice(1, 4), sm = mid.reduce((p, q) => p + q, 0);
        if (sm % 3 || new Set(s).size < 5) return null;
        const want = sm / 3;
        return {
          text: `노래 대회에서 심사위원 5명이 준 점수는 ${s.join('점, ')}점이에요. 가장 높은 점수와 가장 낮은 점수를 하나씩 빼고 나머지 점수의 평균을 최종 점수로 할 때, 최종 점수는 몇 점인가요?`,
          answer: NA(want, '점'),
          patterns: P([{ value: s.reduce((p, q) => p + q, 0) / 5, cause: 'condition', msg: '가장 높은 점수와 가장 낮은 점수를 빼야 해요.' }, { value: sm / 5, cause: 'calc', msg: '남은 점수는 3개예요.' }], want),
          hints: [`가장 높은 점수: ${sorted[4]}점, 가장 낮은 점수: ${sorted[0]}점`, `남은 점수의 합: ${mid.join(' + ')} = ${sm}(점)`, `평균: ${sm} ÷ 3 = ${want}(점)`],
          solution: [`남은 점수의 합: ${mid.join(' + ')} = ${sm}`, `최종 점수: ${sm} ÷ 3 = ${want}`],
          key: `u6s2-top-judges|0|${s.join(',')}`,
          data: { want },
        };
      }
      const n = r.int(4, 6), a = r.int(70, 90), b = a - r.int(1, 4);
      const h = (n) * a - (n - 1) * b;
      if (h > 100) return null;
      return {
        text: `${n}명의 점수의 평균은 ${a}점이에요. 이 중에서 가장 높은 점수를 빼고 나머지 ${n - 1}명의 평균을 구했더니 ${b}점이 되었어요. 가장 높은 점수는 몇 점인가요?`,
        answer: NA(h, '점'),
        patterns: P([{ value: a + (a - b), cause: 'concept', msg: '평균의 차가 아니라 합의 차로 구해요.' }, { value: n * a, cause: 'condition', msg: `${n}명의 점수의 합이에요.` }], h),
        hints: [`${n}명의 합: ${a} × ${n} = ${a * n}(점)`, `${n - 1}명의 합: ${b} × ${n - 1} = ${b * (n - 1)}(점)`, `가장 높은 점수: ${a * n} - ${b * (n - 1)} = ${h}(점)`],
        solution: [`${n}명의 합: ${a} × ${n} = ${a * n}`, `${n - 1}명의 합: ${b} × ${n - 1} = ${b * (n - 1)}`, `가장 높은 점수: ${a * n} - ${b * (n - 1)} = ${h}`],
        key: `u6s2-top-judges|1|${n}|${a}|${b}`,
        data: { want: h },
      };
    },
  });

  // u6s3: 수 카드로 만든 두 자리 수
  const t3two = TOP({
    id: 'u6s3-top-twodigit', sub: 'u6s3', styleName: '최상위: 만든 두 자리 수의 가능성',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const ds = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], r.pick([3, 4]));
      const nums = []; for (const x of ds) for (const y of ds) if (x !== y) nums.push(10 * x + y);
      const lim = r.int(3, 8) * 10;
      const cond = f === 0 ? ['짝수', (x) => x % 2 === 0] : [`${lim}보다 큰 수`, (x) => x > lim];
      const c = nums.filter(cond[1]).length;
      if (c === 0 || c === nums.length) return null;
      const want = F.make(c, nums.length);
      return {
        text: `수 카드 ${ds.join(', ')} 중에서 2장을 골라 두 자리 수를 만들려고 해요. 만들 수 있는 두 자리 수 중에서 하나를 아무렇게나 고를 때, 그 수가 ${cond[0]}일 가능성을 분수로 나타내세요.`,
        answer: FA(want),
        patterns: FP([{ value: F.make(nums.length - c, nums.length), cause: 'condition', msg: '아닐 가능성이에요.' }, { value: F.make(c, ds.length * ds.length), cause: 'concept', msg: '같은 카드를 두 번 쓸 수 없어요.' }], want),
        hints: [`만들 수 있는 수: ${nums.length}가지 (${ds.length} × ${ds.length - 1})`, `${cond[0]}: ${nums.filter(cond[1]).join(', ')} → ${c}가지`, `${c} ÷ ${nums.length} → ${M(want)}`],
        solution: [`만들 수 있는 수: ${ds.length} × ${ds.length - 1} = ${nums.length}`, `${cond[0]}의 수: ${c}`, pr(c, nums.length, want)],
        key: `u6s3-top-twodigit|${f}|${ds.join('')}|${lim}`,
        data: { want },
      };
    },
  });

  // u6s3: 달력에서 하루 뽑기
  const t3cal = TOP({
    id: 'u6s3-top-calendar', sub: 'u6s3', styleName: '최상위: 달력에서 하루를 뽑으면',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const len = r.pick([28, 30, 31]), d0 = r.int(0, 6);
      const target = f === 0 ? [r.int(0, 6)] : [0, 6];
      const c = Array.from({ length: len }, (_, i) => (d0 + i) % 7).filter((d) => target.includes(d)).length;
      const want = F.make(c, len);
      const mon = len === 28 ? 2 : len === 30 ? r.pick([4, 6, 9, 11]) : r.pick([1, 3, 5, 7, 8, 10, 12]);
      const tName = f === 0 ? `${DAYS[target[0]]}요일` : '토요일 또는 일요일';
      const days = Array.from({ length: len }, (_, i) => i + 1).filter((x) => target.includes((d0 + x - 1) % 7));
      return {
        text: `어느 해 ${mon}월 1일은 ${DAYS[d0]}요일이고, ${mon}월은 ${len}일까지 있어요. ${mon}월의 날짜 중 하루를 아무렇게나 고를 때, 그날이 ${tName}일 가능성을 분수로 나타내세요.`,
        answer: FA(want),
        patterns: FP([{ value: F.make(target.length, 7), cause: 'concept', msg: '한 주가 아니라 이 달 전체에서 그 요일이 며칠인지 세어요.' }, { value: F.make(c + (c === 4 ? 1 : -1), len), cause: 'calc', msg: '날짜를 7일씩 더해 가며 다시 세어요.' }], want),
        hints: [`${DAYS[d0]}요일인 1일부터 7일씩 더해 가며 요일을 찾아요.`, `${tName}: ${days.join('일, ')}일 → ${c}일`, `${c} ÷ ${len} → ${M(want)}`],
        solution: [`${tName}인 날의 수: ${c}`, pr(c, len, want)],
        key: `u6s3-top-calendar|${f}|${len}|${d0}|${target.join(',')}`,
        data: { want },
      };
    },
  });

  // u6s4: 공평한 놀이 만들기
  const t4fair = TOP({
    id: 'u6s4-top-makefair', sub: 'u6s4', styleName: '최상위: 공평한 놀이 만들기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const [pa, pb] = r.sample(M5.words.names, 2);
      if (f === 0) {
        const c1 = r.pick(CONDS.filter((c) => [1, 2, 3, 4, 5, 6].filter(c[1]).length <= 3));
        const n1 = [1, 2, 3, 4, 5, 6].filter(c1[1]);
        const k = n1.length;
        const want = 7 - k; // "□ 이상인 수" 가 k개
        return {
          text: `주사위를 한 번 굴려서 ${c1[0]}의 눈이 나오면 ${j(pa, '이/가')} 이기고, □ 이상인 수의 눈이 나오면 ${j(pb, '이/가')} 이기는 놀이를 하려고 해요. 두 사람이 이길 가능성이 같으려면 □ 안에 알맞은 수는 무엇인가요? (두 사람이 함께 이기는 눈이 있어도 괜찮아요.)`,
          answer: NA(want),
          patterns: P([{ value: k, cause: 'concept', msg: `□ 이상인 수가 ${k}가지가 되어야 해요.` }, { value: 6 - k, cause: 'calc', msg: '이상은 □도 들어가요.' }], want),
          hints: [`${j(pa, '이/가')} 이기는 눈: ${n1.join(', ')} → ${k}가지`, `${pb}도 ${k}가지가 되어야 해요: 6부터 거꾸로 ${k}개`, `□ = ${want} (${Array.from({ length: k }, (_, i) => want + i).join(', ')})`],
          solution: [`${j(pa, '이/가')} 이기는 눈의 수: ${k}`, `□: 7 - ${k} = ${want}`],
          key: `u6s4-top-makefair|0|${c1[0]}`,
          data: { want },
        };
      }
      const N = r.pick([8, 10, 12]), a = r.int(2, N / 2), b = r.int(1, a - 1);
      const want = a - b;
      return {
        text: `똑같이 ${N}칸으로 나눈 회전판에 빨간색 ${a}칸, 파란색 ${b}칸을 칠하고 나머지는 흰색으로 남겼어요. 바늘이 빨간색에 멈추면 ${j(pa, '이/가')}, 파란색에 멈추면 ${j(pb, '이/가')} 이겨요. 두 사람이 이길 가능성이 같아지려면 흰색 칸 몇 칸을 파란색으로 더 칠해야 하나요?`,
        answer: NA(want, '칸'),
        patterns: P([{ value: N - a - b, cause: 'condition', msg: '흰색 칸을 모두 칠할 필요는 없어요.' }, { value: N / 2 - b, cause: 'concept', msg: '파란색이 빨간색과 같은 칸 수가 되면 돼요.' }], want),
        hints: ['이길 가능성이 같으려면 빨간색과 파란색의 칸 수가 같아야 해요.', `빨간색 ${a}칸, 파란색 ${b}칸`, `${a} - ${b} = ${want}(칸)`],
        solution: [`빨간색: ${a}칸, 파란색: ${b}칸`, `더 칠할 칸: ${a} - ${b} = ${want}`],
        key: `u6s4-top-makefair|1|${N}|${a}|${b}`,
        data: { want },
      };
    },
  });

  // u6s4: 제비뽑기 (먼저 뽑은 뒤)
  const t4lot = TOP({
    id: 'u6s4-top-lottery', sub: 'u6s4', styleName: '최상위: 먼저 뽑은 뒤의 가능성',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const n = r.int(5, 12), k = r.int(2, n - 2);
      const want = f === 0 ? F.make(k - 1, n - 1) : F.make(k, n - 1);
      const [a, b] = r.sample(M5.words.names, 2);
      return {
        text: `제비 ${n}개 중에서 당첨 제비가 ${k}개 있어요. ${j(a, '이/가')} 먼저 한 개를 뽑았더니 ${f === 0 ? '당첨' : '꽝'}이었어요. 뽑은 제비를 다시 넣지 않고 ${j(b, '이/가')} 한 개를 뽑을 때, ${b}가 당첨 제비를 뽑을 가능성을 분수로 나타내세요.`.replace(`${b}가 당첨`, `${j(b, '이/가')} 당첨`),
        answer: FA(want),
        patterns: FP([{ value: F.make(k, n), cause: 'concept', msg: '먼저 뽑은 제비는 다시 넣지 않았어요. 남은 제비로 생각해요.' }, { value: f === 0 ? F.make(k, n - 1) : F.make(k - 1, n - 1), cause: 'condition', msg: f === 0 ? '당첨 제비 하나가 빠졌어요.' : '꽝 제비가 빠졌으니 당첨 제비는 그대로예요.' }], want),
        hints: [`남은 제비: ${n} - 1 = ${n - 1}(개)`, `남은 당첨 제비: ${f === 0 ? `${k} - 1 = ${k - 1}` : k}(개)`, `가능성: ${f === 0 ? k - 1 : k} ÷ ${n - 1} → ${M(want)}`],
        solution: [`남은 제비: ${n} - 1 = ${n - 1}`, `남은 당첨 제비: ${f === 0 ? `${k} - 1 = ${k - 1}` : `${k}`}`, pr(f === 0 ? k - 1 : k, n - 1, want)],
        key: `u6s4-top-lottery|${f}|${n}|${k}`,
        data: { want },
      };
    },
  });

  M5.addTemplates([s3letters, s4fair, t1target, t1pairs, t2judge, t3two, t3cal, t4fair, t4lot]);
})();
