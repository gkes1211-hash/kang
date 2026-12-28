// 6학년 1학기 2단원 각기둥과 각뿔 — 응용·심화 문제 종류 더하기 + 🏔️ 최상위 유형 더하기 (2026-12)
//   응용(tiers [2]) = 두 단계·비교·거꾸로, 심화([3]) = 조건·범위·여러 단계
//   최상위: v 0 = 대표, 1~ = 변형. 풀이는 "식 = 값" 꼴 (🧭 같이 풀기)
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const T = M5.text, S = M5.solid, U = M5.u2, W = M5.words;
  const j = T.j;
  const nameOf = U.nameOf, cnt = U.cnt, WHAT = U.WHAT;
  const pg = (n) => U.POLY[n] || `${S.nm(n)}각형`;
  const kw = (kind) => (kind === 'prism' ? '각기둥' : '각뿔');
  const NA = (v, unit) => (unit ? { type: 'num', value: String(v), unit } : { type: 'num', value: String(v) });
  const vWant = (p) => (p.answer.type === 'choice' ? p.answer.options[p.answer.value].text === p.data.ans : Number(p.answer.value) === p.data.want);
  const A = (o) => Object.assign({ unit: 2, style: 'A', levels: [1, 4], verify: vWant }, o);
  const TOP = (o) => Object.assign({ unit: 2, style: 'A', levels: [4, 4], tier: 'top', verify: vWant }, o);
  const form = M5.topForm;
  const cm = (v) => `${v} cm`;
  const who = (r) => r.pick(W.names);
  const P = (list, ans) => list.filter((pt, i, a) => Number(pt.value) > 0 && Number.isInteger(Number(pt.value)) && Number(pt.value) !== Number(ans) && a.findIndex((q) => Number(q.value) === Number(pt.value)) === i).map((pt) => Object.assign(pt, { value: String(pt.value) }));
  const fig = (kind, n) => (kind === 'prism' ? S.SHAPES.prism(Math.min(n, 8)) : S.SHAPES.pyramid(Math.min(n, 8))).fig;
  const wk = (w) => (w === 'e' ? '모서리는' : `${WHAT[w]}은`);
  // 보기 만들기: 정답 문장 1개 + 틀린 문장 3개
  const choice = (r, right, wrongs, msg) => ({ type: 'choice', options: r.shuffle([{ text: right, correct: true }, ...r.sample(wrongs, 3).map((t) => ({ text: t, correct: false, pattern: { cause: 'concept', msg } }))]) });

  // ======================================================================
  // u2s1 각기둥 알아보기
  // ======================================================================
  // 응용: 높이가 되는 모서리 / 밑면에 있는 모서리
  const s1edge = A({
    id: 'u2s1-edgekind', sub: 'u2s1', tiers: [2], styleName: '높이가 되는 모서리',
    build(r) {
      const n = r.int(3, 12);
      const ask = r.pick(['h', 'base', 'diff']);
      const want = ask === 'h' ? n : ask === 'base' ? 2 * n : n;
      const q = ask === 'h' ? '높이를 잴 수 있는 모서리(옆면과 옆면이 만나는 모서리)는 몇 개인가요?' : ask === 'base' ? '두 밑면에 있는 모서리는 모두 몇 개인가요?' : '밑면에 있는 모서리의 수와 높이를 잴 수 있는 모서리의 수의 차는 몇 개인가요?';
      return {
        text: `${nameOf('prism', n)}에서 ${q}`,
        answer: NA(want, '개'),
        figure: n <= 8 ? fig('prism', n) : undefined,
        patterns: P([{ value: 3 * n, cause: 'condition', msg: '모서리 전체의 수예요. 묻는 모서리만 세어요.' }, { value: ask === 'base' ? n : 2 * n, cause: 'concept', msg: '밑면은 2개이고, 한 밑면에 모서리가 ' + n + '개 있어요.' }], want),
        hints: [`${nameOf('prism', n)}의 모서리는 모두 ${n} × 3 = ${3 * n}(개)예요.`, `두 밑면에 ${n}개씩 ${2 * n}개, 옆면끼리 만나는 모서리(높이) ${n}개`, `그래서 답은 ${want}개예요.`],
        solution: [`밑면에 있는 모서리: ${n} × 2 = ${2 * n}(개)`, `높이를 잴 수 있는 모서리: ${n}개`, `답: ${want}개`],
        key: `u2s1-edgekind|${n}|${ask}`,
        data: { want },
      };
    },
  });

  // 응용·심화: 높이를 잴 수 있는 모서리의 길이의 합
  const s1hsum = A({
    id: 'u2s1-hsum', sub: 'u2s1', tiers: [2, 3], styleName: '높이인 모서리의 길이의 합',
    build(r) {
      const n = r.int(3, 9), h = r.int(3, 15);
      const back = r.chance(0.5);
      if (!back) {
        return {
          text: `높이가 ${cm(h)}인 ${nameOf('prism', n)}이 있어요. 높이를 잴 수 있는 모서리의 길이를 모두 더하면 몇 cm인가요?`,
          answer: NA(n * h, 'cm'),
          patterns: P([{ value: 2 * n * h, cause: 'concept', msg: `높이를 잴 수 있는 모서리는 옆면끼리 만나는 ${n}개예요.` }, { value: 3 * n * h, cause: 'concept', msg: '밑면에 있는 모서리는 높이가 아니에요.' }], n * h),
          hints: ['높이를 잴 수 있는 모서리 = 옆면과 옆면이 만나는 모서리', `그런 모서리는 ${n}개이고 길이는 모두 ${h} cm예요.`, `${h} × ${n} = ${n * h}(cm)`],
          solution: [`높이인 모서리: ${n}개`, `합: ${h} × ${n} = ${n * h}(cm)`],
          key: `u2s1-hsum|0|${n}|${h}`,
          data: { want: n * h },
        };
      }
      return {
        text: `어떤 ${nameOf('prism', n)}에서 높이를 잴 수 있는 모서리의 길이를 모두 더했더니 ${n * h} cm였어요. 이 각기둥의 높이는 몇 cm인가요?`,
        answer: NA(h, 'cm'),
        patterns: P([{ value: (n * h) / 2, cause: 'concept', msg: `높이인 모서리는 ${n}개예요.` }], h),
        hints: [`${nameOf('prism', n)}에서 높이를 잴 수 있는 모서리는 ${n}개예요.`, `(높이) × ${n} = ${n * h}`, `높이: ${n * h} ÷ ${n} = ${h}(cm)`],
        solution: [`높이인 모서리: ${n}개`, `높이: ${n * h} ÷ ${n} = ${h}(cm)`],
        key: `u2s1-hsum|1|${n}|${h}`,
        data: { want: h },
      };
    },
  });

  // 응용: 각기둥에 대한 바른 설명 고르기
  const s1true = A({
    id: 'u2s1-truth', sub: 'u2s1', tiers: [2], styleName: '바른 설명 고르기',
    build(r) {
      const n = r.int(3, 8);
      const nmP = nameOf('prism', n);
      const right = r.pick([`두 밑면은 서로 평행하고 합동이에요.`, `옆면은 모두 직사각형이고 ${n}개예요.`, `밑면과 옆면은 수직으로 만나요.`, `꼭짓점은 ${2 * n}개예요.`, `모서리는 ${3 * n}개예요.`]);
      const wrongs = ['옆면은 모두 삼각형이에요.', `밑면은 ${n}개예요.`, `두 밑면은 서로 수직으로 만나요.`, `꼭짓점은 ${n + 1}개예요.`, `면은 ${n + 1}개예요.`, `바닥에 닿은 면만 밑면이에요.`, `모서리는 ${2 * n}개예요.`];
      return {
        text: `${nmP}에 대한 설명으로 옳은 것을 고르세요.`,
        answer: choice(r, right, wrongs.filter((w) => w !== right), `${nmP}: 밑면 2개(평행, 합동), 옆면은 직사각형 ${n}개, 꼭짓점 ${2 * n}개, 면 ${n + 2}개, 모서리 ${3 * n}개`),
        figure: fig('prism', n),
        hints: ['각기둥의 밑면은 서로 평행하고 합동인 두 면이에요.', `옆면은 직사각형이고 밑면의 변의 수(${n})만큼 있어요.`, `꼭짓점 ${2 * n}개, 면 ${n + 2}개, 모서리 ${3 * n}개`],
        solution: [`옳은 설명: ${right}`],
        key: `u2s1-truth|${n}|${right}`,
        data: { ans: right },
      };
    },
  });

  // 심화: 둘레가 주어진 밑면, 모든 모서리의 합
  const s1all = A({
    id: 'u2s1-alledge', sub: 'u2s1', tiers: [3], styleName: '밑면의 둘레로 모서리의 합 구하기',
    build(r) {
      const n = r.int(3, 8), Pm = r.int(3 * n, 10 * n), h = r.int(3, 15);
      const tot = 2 * Pm + n * h;
      const back = r.chance(0.5);
      if (!back) {
        return {
          text: `한 밑면의 둘레가 ${cm(Pm)}이고 높이가 ${cm(h)}인 ${nameOf('prism', n)}의 모든 모서리의 길이의 합은 몇 cm인가요?`,
          answer: NA(tot, 'cm'),
          patterns: P([{ value: Pm + n * h, cause: 'condition', msg: '밑면은 2개예요. 둘레를 두 번 더해요.' }, { value: 2 * Pm + h, cause: 'concept', msg: `높이인 모서리는 ${n}개예요.` }], tot),
          hints: ['모든 모서리 = 두 밑면의 둘레 + 높이인 모서리', `두 밑면: ${Pm} × 2 = ${2 * Pm}(cm), 높이인 모서리: ${h} × ${n} = ${n * h}(cm)`, `${2 * Pm} + ${n * h} = ${tot}(cm)`],
          solution: [`두 밑면의 둘레: ${Pm} × 2 = ${2 * Pm}(cm)`, `높이인 모서리: ${h} × ${n} = ${n * h}(cm)`, `합: ${2 * Pm} + ${n * h} = ${tot}(cm)`],
          key: `u2s1-alledge|0|${n}|${Pm}|${h}`,
          data: { want: tot },
        };
      }
      return {
        text: `한 밑면의 둘레가 ${cm(Pm)}인 ${nameOf('prism', n)}의 모든 모서리의 길이의 합이 ${cm(tot)}예요. 이 각기둥의 높이는 몇 cm인가요?`,
        answer: NA(h, 'cm'),
        patterns: P([{ value: (tot - Pm) / n, cause: 'condition', msg: '밑면은 2개예요.' }, { value: tot - 2 * Pm, cause: 'condition', msg: `높이인 모서리 ${n}개의 합이에요. ${n}으로 나누어요.` }], h),
        hints: ['모든 모서리 = 두 밑면의 둘레 + 높이인 모서리', `높이인 모서리의 합: ${tot} - ${Pm} × 2 = ${tot - 2 * Pm}(cm)`, `높이: ${tot - 2 * Pm} ÷ ${n} = ${h}(cm)`],
        solution: [`두 밑면의 둘레: ${Pm} × 2 = ${2 * Pm}(cm)`, `높이인 모서리의 합: ${tot} - ${2 * Pm} = ${tot - 2 * Pm}(cm)`, `높이: ${tot - 2 * Pm} ÷ ${n} = ${h}(cm)`],
        key: `u2s1-alledge|1|${n}|${Pm}|${h}`,
        data: { want: h },
      };
    },
  });

  // ======================================================================
  // u2s2 · u2s6 이름 (각기둥 / 각뿔 같은 꼴)
  // ======================================================================
  const NB = (kind) => (kind === 'prism' ? '한 밑면' : '밑면');
  // 응용: 하나의 수로 다른 수 구하기
  function vfeTpl(sub, kind) {
    return A({
      id: `${sub}-tocount`, sub, tiers: [2], styleName: '하나의 수로 다른 수 구하기',
      build(r) {
        const n = r.int(3, 15);
        const [g, w] = r.sample(['v', 'f', 'e'], 2);
        const gv = cnt(kind, g, n), want = cnt(kind, w, n);
        if (kind === 'pyramid' && ((g === 'v' && w === 'f') || (g === 'f' && w === 'v'))) return null;
        return {
          text: `${WHAT[g]}의 수가 ${gv}개인 ${kw(kind)}이 있어요. 이 ${kw(kind)}의 ${wk(w)} 몇 개인가요?`,
          answer: NA(want, '개'),
          patterns: P([{ value: n, cause: 'condition', msg: `${NB(kind)}의 변의 수예요. 한 번 더 계산해요.` }, { value: cnt(kind === 'prism' ? 'pyramid' : 'prism', w, n), cause: 'concept', msg: `${kind === 'prism' ? '각뿔' : '각기둥'}의 식으로 계산했어요.` }], want),
          hints: [`${WHAT[g]}의 수 = ${U.FORMULA[kind][g]}`, `${NB(kind)}의 변의 수: ${n}개 → ${nameOf(kind, n)}`, `${WHAT[w]}의 수 = ${U.FORMULA[kind][w]} = ${want}(개)`],
          solution: [`${NB(kind)}의 변의 수: ${n}개`, `${WHAT[w]}의 수: ${want}개`],
          key: `${sub}-tocount|${n}|${g}|${w}`,
          data: { want },
        };
      },
    });
  }

  // 응용: 식의 값 (꼭짓점·면·모서리를 섞은 계산)
  function exprTpl(sub, kind) {
    return A({
      id: `${sub}-expr`, sub, tiers: [2], styleName: '세 가지 수로 식 계산하기',
      build(r) {
        const n = r.int(3, 12);
        const V = cnt(kind, 'v', n), Fc = cnt(kind, 'f', n), E = cnt(kind, 'e', n);
        const f = r.int(0, 2);
        const want = f === 0 ? V + Fc - E : f === 1 ? E - V : V + Fc + E;
        const ex = f === 0 ? '(꼭짓점의 수) + (면의 수) - (모서리의 수)' : f === 1 ? '(모서리의 수) - (꼭짓점의 수)' : '(꼭짓점의 수) + (면의 수) + (모서리의 수)';
        const val = f === 0 ? `${V} + ${Fc} - ${E}` : f === 1 ? `${E} - ${V}` : `${V} + ${Fc} + ${E}`;
        if (want <= 0) return null;
        return {
          text: `${nameOf(kind, n)}에서 ${ex}는 얼마인가요?`,
          answer: NA(want),
          patterns: P([{ value: f === 1 ? E - Fc : V + E - Fc, cause: 'calc', msg: '꼭짓점과 면의 수를 바꾸어 넣었어요.' }], want),
          hints: [`${nameOf(kind, n)}: ${NB(kind)}의 변 ${n}개`, `꼭짓점 ${V}개, 면 ${Fc}개, 모서리 ${E}개`, `${val} = ${want}`],
          solution: [`꼭짓점 ${V}개, 면 ${Fc}개, 모서리 ${E}개`, `${val} = ${want}`],
          key: `${sub}-expr|${n}|${f}`,
          data: { want },
        };
      },
    });
  }

  // 심화: 조건을 만족하는 입체도형은 몇 가지
  function rangeTpl(sub, kind) {
    return A({
      id: `${sub}-howmany`, sub, tiers: [3], styleName: '조건에 맞는 입체도형 세기',
      build(r) {
        const w = r.pick(['v', 'f', 'e']);
        const lo = r.int(8, 30), hi = lo + r.int(8, 20);
        const list = []; for (let n = 3; n <= 40; n++) { const c = cnt(kind, w, n); if (c > lo && c < hi) list.push(n); }
        if (list.length < 2) return null;
        const want = list.length;
        const per = kind === 'prism' ? { v: 2, f: 1, e: 3 }[w] : { v: 1, f: 1, e: 2 }[w];
        return {
          text: `${WHAT[w]}의 수가 ${lo}개보다 많고 ${hi}개보다 적은 ${kw(kind)}은 모두 몇 가지인가요?`,
          answer: NA(want, '가지'),
          patterns: P([{ value: hi - lo - 1, cause: 'concept', msg: `${WHAT[w]}의 수는 아무 수나 될 수 없어요. ${U.FORMULA[kind][w]}이 되는 수만 세어요.` }], want),
          hints: [`${WHAT[w]}의 수 = ${U.FORMULA[kind][w]}`, `변의 수가 1 늘면 ${WHAT[w]}은 ${per}개씩 늘어요.`, `${list.map((n) => cnt(kind, w, n)).join(', ')} → ${nameOf(kind, list[0])}부터 ${nameOf(kind, list[list.length - 1])}까지 ${want}가지`],
          solution: [`${lo}보다 크고 ${hi}보다 작은 ${WHAT[w]}의 수: ${list.map((n) => cnt(kind, w, n)).join(', ')}`, `${nameOf(kind, list[0])} ~ ${nameOf(kind, list[list.length - 1])} → ${want}가지`],
          key: `${sub}-howmany|${w}|${lo}|${hi}`,
          data: { want },
        };
      },
    });
  }

  // 심화: 여러 개 만들 때 필요한 재료
  function totalTpl(sub, kind) {
    return A({
      id: `${sub}-many`, sub, tiers: [3], styleName: '여러 개 만들 때 필요한 수',
      build(r) {
        const n1 = r.int(3, 8), n2 = r.int(3, 8), a = r.int(2, 6), b = r.int(2, 6);
        if (n1 === n2) return null;
        const w = r.pick(['v', 'e']);
        const want = cnt(kind, w, n1) * a + cnt(kind, w, n2) * b;
        const stuff = w === 'v' ? '찰흙 공(꼭짓점에 하나씩)' : '막대(모서리에 하나씩)';
        return {
          text: `${nameOf(kind, n1)} ${a}개와 ${nameOf(kind, n2)} ${b}개의 뼈대를 만들려고 해요. ${stuff}은 모두 몇 개 필요한가요?`,
          answer: NA(want, '개'),
          patterns: P([{ value: cnt(kind, w, n1) + cnt(kind, w, n2), cause: 'condition', msg: '한 개씩이 아니라 여러 개를 만들어요.' }, { value: cnt(kind, w === 'v' ? 'e' : 'v', n1) * a + cnt(kind, w === 'v' ? 'e' : 'v', n2) * b, cause: 'concept', msg: w === 'v' ? '찰흙 공은 꼭짓점에 놓아요.' : '막대는 모서리에 놓아요.' }], want),
          hints: [`${WHAT[w]}의 수 = ${U.FORMULA[kind][w]}`, `${nameOf(kind, n1)} 하나: ${cnt(kind, w, n1)}개, ${nameOf(kind, n2)} 하나: ${cnt(kind, w, n2)}개`, `${cnt(kind, w, n1)} × ${a} + ${cnt(kind, w, n2)} × ${b} = ${want}(개)`],
          solution: [`${nameOf(kind, n1)} ${a}개: ${cnt(kind, w, n1)} × ${a} = ${cnt(kind, w, n1) * a}(개)`, `${nameOf(kind, n2)} ${b}개: ${cnt(kind, w, n2)} × ${b} = ${cnt(kind, w, n2) * b}(개)`, `합: ${cnt(kind, w, n1) * a} + ${cnt(kind, w, n2) * b} = ${want}(개)`],
          key: `${sub}-many|${n1}|${a}|${n2}|${b}|${w}`,
          data: { want },
        };
      },
    });
  }

  // 심화: 설명 넷 중 가장 많은/적은 것
  function mostTpl(sub, kind) {
    return A({
      id: `${sub}-most`, sub, tiers: [3], styleName: '설명을 보고 가장 많은 것 찾기',
      build(r) {
        const ns = r.sample([3, 4, 5, 6, 7, 8, 9, 10], 4);
        const w = r.pick(['v', 'f', 'e']);
        const big = r.chance(0.5);
        const kinds = ['v', 'f', 'e', 'name'];
        const items = ns.map((n, i) => {
          const g = kinds[i];
          const t = g === 'name' ? nameOf(kind, n) : `${WHAT[g]}이 ${cnt(kind, g, n)}개인 ${kw(kind)}`.replace('모서리이', '모서리가').replace('꼭짓점이', '꼭짓점이').replace('면이', '면이');
          return { n, t };
        });
        const pick = items.reduce((a, b) => ((big ? b.n > a.n : b.n < a.n) ? b : a));
        if (kind === 'pyramid') { /* 각뿔은 꼭짓점과 면의 수가 같아서 보기 문장이 헷갈리지 않게 그대로 */ }
        const opts = r.shuffle(items).map((it) => ({ text: it.t, correct: it === pick, ...(it === pick ? {} : { pattern: { cause: 'concept', msg: `먼저 각 설명에서 ${NB(kind)}의 변의 수를 구해요. 이 입체도형은 변이 ${it.n}개예요.` } }) }));
        return {
          text: `${WHAT[w]}의 수가 가장 ${big ? '많은' : '적은'} 것을 고르세요.`,
          answer: { type: 'choice', options: opts },
          hints: [`설명마다 ${NB(kind)}의 변의 수를 먼저 구해요. (꼭짓점·면·모서리의 식을 거꾸로)`, `변의 수가 ${big ? '많을' : '적을'}수록 ${WHAT[w]}도 ${big ? '많아요' : '적어요'}.`, `변의 수: ${items.map((it) => `${it.t} → ${it.n}`).join(', ')}`],
          solution: [`변의 수: ${items.map((it) => `${it.t} → ${it.n}개`).join(', ')}`, `${WHAT[w]}의 수가 가장 ${big ? '많은' : '적은'} 것: ${pick.t}`],
          key: `${sub}-most|${ns.join(',')}|${w}|${big}`,
          data: { ans: pick.t },
        };
      },
    });
  }

  // u2s2 심화: 모서리의 수로 비교 (각기둥 둘)
  // ======================================================================
  // u2s3 각기둥의 전개도 알아보기
  // ======================================================================
  // 응용: 전개도가 될 수 없는 이유
  const s3why = A({
    id: 'u2s3-whynet', sub: 'u2s3', tiers: [2], styleName: '전개도가 될 수 없는 이유',
    build(r) {
      const n = r.int(3, 6), k = r.int(0, n - 1);
      const f = r.int(0, 2);
      const REASONS = ['접었을 때 두 밑면이 같은 쪽에 붙어서 겹쳐요.', '접었을 때 맞닿는 선분의 길이가 달라요.', '옆면의 수가 밑면의 변의 수와 달라요.', '옆면이 직사각형이 아니에요.'];
      const right = REASONS[f];
      let text, figure, key;
      if (f === 0) {
        const nn = Math.min(n, 5), m = (k % nn + r.int(1, nn - 1)) % nn;
        figure = S.net({ sides: Array(nn).fill(2), angles: S.regAngles(nn), H: 3, k: k % nn, m, u: Math.min(0.55, 4.8 / (2 * nn)), sameSide: true }).fig;
        text = '각기둥의 전개도가 될 수 없는 그림이에요. 그 까닭을 고르세요.';
        key = `0|${nn}|${k % nn}|${m}`;
      } else if (f === 1) {
        const a = r.int(2, 9), b = a + r.int(1, 4), h = r.int(3, 12);
        if (b === h) return null;
        text = `${j(who(r), '이/가')} 밑면이 한 변 ${cm(a)}인 정${pg(n)}이고 높이가 ${cm(h)}인 각기둥의 전개도를 그렸는데, 옆면을 가로 ${cm(b)}, 세로 ${cm(h)}인 직사각형 ${n}개로 그렸어요. 이 그림이 각기둥의 전개도가 될 수 없는 까닭을 고르세요.`;
        key = `1|${n}|${a}|${b}|${h}`;
      } else {
        const d = r.pick([-1, 1]);
        text = `${j(who(r), '이/가')} 밑면이 정${pg(n)}인 각기둥의 전개도를 그리면서 두 밑면은 정${pg(n)}으로 그리고, 옆면은 직사각형 ${n + d}개를 한 줄로 그렸어요. 이 그림이 각기둥의 전개도가 될 수 없는 까닭을 고르세요.`.replace(`정${pg(n)}으로`, `정${j(pg(n), '으로/로')}`);
        key = `2|${n}|${d}`;
      }
      const opts = r.shuffle(REASONS).map((t) => ({ text: t, correct: t === right, ...(t === right ? {} : { pattern: { cause: 'concept', msg: ['두 밑면이 어디에 붙어 있는지 봐요. 둘 다 옆면 줄의 같은 쪽에 있어요.', '밑면의 한 변과 옆면의 가로를 비교해 봐요. 접으면 맞닿는 선분이에요.', '옆면의 수와 밑면의 변의 수를 비교해 봐요.'][f] } }) }));
      return {
        text,
        figure,
        answer: { type: 'choice', options: opts },
        hints: ['옆면의 수, 밑면의 위치, 맞닿는 선분의 길이를 차례로 확인해요.', ['두 밑면은 옆면 줄의 위와 아래에 하나씩 있어야 해요.', '밑면의 한 변은 접었을 때 옆면의 가로와 맞닿아요. 길이가 같아야 해요.', `밑면이 정${pg(n)}이면 옆면은 ${n}개여야 해요.`][f], `까닭: ${right}`],
        solution: [`까닭: ${right}`],
        key: `u2s3-whynet|${key}`,
        data: { ans: right },
      };
    },
  });

  // 심화: 옆면 하나의 크기로 모서리의 합
  const s3edges = A({
    id: 'u2s3-sideedge', sub: 'u2s3', tiers: [3], styleName: '옆면 하나로 모서리의 합 구하기',
    build(r) {
      const n = r.int(3, 8), a = r.int(2, 9), h = r.int(3, 12);
      if (a === h) return null;
      const want = 2 * n * a + n * h;
      return {
        text: `밑면이 정${pg(n)}인 각기둥의 전개도에서 옆면 하나는 가로 ${cm(a)}, 세로 ${cm(h)}인 직사각형이에요. 이 전개도를 접어서 만든 각기둥의 모든 모서리의 길이의 합은 몇 cm인가요?`,
        answer: NA(want, 'cm'),
        patterns: P([{ value: n * a + n * h, cause: 'condition', msg: '밑면은 2개예요.' }, { value: 2 * (a + h) * n, cause: 'concept', msg: '옆면의 둘레를 모두 더하면 모서리를 두 번씩 세게 돼요.' }], want),
        hints: [`옆면의 가로 ${a} cm = 밑면의 한 변, 세로 ${h} cm = 각기둥의 높이`, `밑면 2개의 변: ${a} × ${n} × 2 = ${2 * n * a}(cm), 높이인 모서리: ${h} × ${n} = ${n * h}(cm)`, `${2 * n * a} + ${n * h} = ${want}(cm)`],
        solution: [`두 밑면의 변: ${a} × ${2 * n} = ${2 * n * a}(cm)`, `높이인 모서리: ${h} × ${n} = ${n * h}(cm)`, `합: ${2 * n * a} + ${n * h} = ${want}(cm)`],
        key: `u2s3-sideedge|${n}|${a}|${h}`,
        data: { want },
      };
    },
  });

  // 심화: 전개도 넓이로 높이 구하기 (밑면 정사각형)
  const s3back = A({
    id: 'u2s3-areaback', sub: 'u2s3', tiers: [3], styleName: '전개도의 넓이로 높이 구하기',
    build(r) {
      const a = r.int(2, 9), h = r.int(2, 15);
      if (a === h) return null;
      const Sa = 2 * a * a + 4 * a * h;
      return {
        text: `밑면이 한 변의 길이가 ${cm(a)}인 정사각형인 사각기둥의 전개도의 넓이가 ${Sa} cm²예요. 이 사각기둥의 높이는 몇 cm인가요?`,
        answer: NA(h, 'cm'),
        patterns: P([{ value: (Sa - a * a) / (4 * a), cause: 'condition', msg: '밑면은 2개예요.' }, { value: (Sa - 2 * a * a) / a, cause: 'concept', msg: `옆면 4개를 이으면 가로가 ${a} × 4인 직사각형이에요.` }], h),
        hints: ['전개도의 넓이 = 밑면 2개 + 옆면 4개', `옆면 4개의 넓이: ${Sa} - ${a} × ${a} × 2 = ${4 * a * h}(cm²)`, `옆면을 이은 가로 ${4 * a} cm → 높이: ${4 * a * h} ÷ ${4 * a} = ${h}(cm)`],
        solution: [`밑면 2개: ${a} × ${a} × 2 = ${2 * a * a}(cm²)`, `옆면 4개: ${Sa} - ${2 * a * a} = ${4 * a * h}(cm²)`, `높이: ${4 * a * h} ÷ ${4 * a} = ${h}(cm)`],
        key: `u2s3-areaback|${a}|${h}`,
        data: { want: h },
      };
    },
  });

  // 응용: 이등변삼각형 밑면의 옆면 중 가장 넓은 면
  const s3wide = A({
    id: 'u2s3-widest', sub: 'u2s3', tiers: [2], styleName: '가장 넓은 옆면',
    build(r) {
      const a = r.int(3, 9), b = r.int(2, 2 * a - 1), h = r.int(3, 12);
      if (a === b) return null;
      const big = r.chance(0.5);
      const want = (big ? Math.max(a, b) : Math.min(a, b)) * h;
      return {
        text: `밑면이 세 변의 길이가 ${a} cm, ${a} cm, ${b} cm인 이등변삼각형이고 높이가 ${cm(h)}인 삼각기둥의 전개도를 그렸어요. 옆면 중 가장 ${big ? '넓은' : '좁은'} 면의 넓이는 몇 cm²인가요?`,
        answer: NA(want, 'cm²'),
        patterns: P([{ value: (big ? Math.min(a, b) : Math.max(a, b)) * h, cause: 'condition', msg: `가장 ${big ? '넓은' : '좁은'} 옆면이에요. 가로가 가장 ${big ? '긴' : '짧은'} 면을 찾아요.` }, { value: (2 * a + b) * h, cause: 'condition', msg: '옆면 3개 전체의 넓이예요.' }], want),
        hints: ['옆면의 가로는 밑면의 세 변, 세로는 각기둥의 높이예요.', `옆면: ${a} × ${h}, ${a} × ${h}, ${b} × ${h}`, `가장 ${big ? '넓은' : '좁은'} 면: ${big ? Math.max(a, b) : Math.min(a, b)} × ${h} = ${want}(cm²)`],
        solution: [`옆면의 가로: ${a} cm, ${a} cm, ${b} cm`, `가장 ${big ? '넓은' : '좁은'} 면: ${big ? Math.max(a, b) : Math.min(a, b)} × ${h} = ${want}(cm²)`],
        key: `u2s3-widest|${a}|${b}|${h}|${big}`,
        data: { want },
      };
    },
  });

  // 심화: 밑면과 옆면 넓이의 차
  const s3paint = A({
    id: 'u2s3-twocolor', sub: 'u2s3', tiers: [3], styleName: '두 가지 색으로 칠한 넓이',
    build(r) {
      const a = r.int(2, 9), b = r.int(2, 9), h = r.int(2, 12);
      if (a === b) return null;
      const base = 2 * a * b, side = 2 * (a + b) * h;
      if (base === side) return null;
      const want = Math.abs(side - base);
      return {
        text: `밑면이 가로 ${cm(a)}, 세로 ${cm(b)}인 직사각형이고 높이가 ${cm(h)}인 사각기둥의 전개도에서 두 밑면은 빨간색, 옆면은 모두 파란색으로 칠했어요. ${side > base ? '파란색' : '빨간색'}으로 칠한 넓이는 ${side > base ? '빨간색' : '파란색'}으로 칠한 넓이보다 몇 cm² 더 넓은가요?`,
        answer: NA(want, 'cm²'),
        patterns: P([{ value: Math.abs(side - a * b), cause: 'condition', msg: '밑면은 2개예요.' }, { value: base + side, cause: 'condition', msg: '합이 아니라 차예요.' }], want),
        hints: ['빨간색: 밑면 2개, 파란색: 옆면 4개', `빨간색: ${a} × ${b} × 2 = ${base}(cm²), 파란색: (${a} + ${b}) × 2 × ${h} = ${side}(cm²)`, `차: ${Math.max(base, side)} - ${Math.min(base, side)} = ${want}(cm²)`],
        solution: [`빨간색: ${a} × ${b} × 2 = ${base}(cm²)`, `파란색: (${a} + ${b}) × 2 × ${h} = ${side}(cm²)`, `차: ${Math.max(base, side)} - ${Math.min(base, side)} = ${want}(cm²)`],
        key: `u2s3-twocolor|${a}|${b}|${h}`,
        data: { want },
      };
    },
  });

  // ======================================================================
  // u2s4 각기둥의 전개도 그리기
  // ======================================================================
  // 응용: 자르는 모서리의 수
  const s4cut = A({
    id: 'u2s4-cutedge', sub: 'u2s4', tiers: [2], styleName: '잘라야 하는 모서리의 수',
    build(r) {
      const n = r.int(3, 12);
      const ask = r.pick(['cut', 'fold']);
      const fold = n + 1, cut = 3 * n - fold;
      const want = ask === 'cut' ? cut : fold;
      return {
        text: `${nameOf('prism', n)}의 모서리를 잘라서 전개도를 만들려고 해요. ${ask === 'cut' ? '잘라야 하는 모서리는 몇 개인가요?' : '자르지 않고 접는 선으로 남는 모서리는 몇 개인가요?'}`,
        answer: NA(want, '개'),
        patterns: P([{ value: ask === 'cut' ? fold : cut, cause: 'condition', msg: ask === 'cut' ? '접는 선(자르지 않는 모서리)의 수예요.' : '잘라야 하는 모서리의 수예요.' }, { value: 3 * n, cause: 'condition', msg: '모서리 전체의 수예요.' }], want),
        hints: [`면 ${n + 2}개가 한 장으로 이어지려면 접는 선이 (면의 수) - 1 = ${fold}개 필요해요.`, `모서리는 모두 ${3 * n}개예요.`, ask === 'cut' ? `잘라야 하는 모서리: ${3 * n} - ${fold} = ${cut}(개)` : `접는 선: ${n + 2} - 1 = ${fold}(개)`],
        solution: [`접는 선: ${n + 2} - 1 = ${fold}(개)`, `잘라야 하는 모서리: ${3 * n} - ${fold} = ${cut}(개)`],
        key: `u2s4-cutedge|${n}|${ask}`,
        data: { want },
      };
    },
  });

  // 심화: 전개도를 그릴 종이
  const s4paper = A({
    id: 'u2s4-paper', sub: 'u2s4', tiers: [3], styleName: '전개도를 그릴 종이의 크기',
    build(r) {
      const a = r.int(2, 8), h = r.int(3, 12);
      if (a === h) return null;
      const Wd = 4 * a, Ht = h + 2 * a;
      const f = r.int(0, 1);
      const net = 2 * a * a + 4 * a * h;
      const want = f === 0 ? Wd * Ht : Wd * Ht - net;
      return {
        text: `밑면이 한 변 ${cm(a)}인 정사각형이고 높이가 ${cm(h)}인 사각기둥의 전개도를 그리려고 해요. 옆면 4개를 가로로 한 줄로 그리고, 두 밑면을 옆면 줄의 위와 아래에 하나씩 붙여 그려요. ${f === 0 ? '이 전개도가 꼭 맞게 들어가는 가장 작은 직사각형 모양 종이의 넓이는 몇 cm²인가요?' : '이 전개도가 꼭 맞게 들어가는 가장 작은 직사각형 모양 종이에 그리고 오려 내면, 남는 종이는 몇 cm²인가요?'}`,
        answer: NA(want, 'cm²'),
        patterns: P([{ value: Wd * h, cause: 'condition', msg: '위아래에 붙은 밑면까지 들어가야 해요.' }, { value: f === 0 ? net : Wd * Ht, cause: 'condition', msg: f === 0 ? '전개도의 넓이예요. 종이는 직사각형이에요.' : '종이 전체의 넓이예요. 전개도를 빼요.' }], want),
        hints: [`종이의 가로 = 옆면 4개 = ${a} × 4 = ${Wd}(cm)`, `종이의 세로 = 높이 + 밑면 2개 = ${h} + ${a} × 2 = ${Ht}(cm)`, f === 0 ? `${Wd} × ${Ht} = ${want}(cm²)` : `종이 ${Wd * Ht} - 전개도 ${net} = ${want}(cm²)`],
        solution: [`가로: ${a} × 4 = ${Wd}(cm)`, `세로: ${h} + ${a} × 2 = ${Ht}(cm)`, `종이: ${Wd} × ${Ht} = ${Wd * Ht}(cm²)`, ...(f === 0 ? [] : [`전개도: ${a} × ${a} × 2 + ${Wd} × ${h} = ${net}(cm²)`, `남는 종이: ${Wd * Ht} - ${net} = ${want}(cm²)`])],
        key: `u2s4-paper|${a}|${h}|${f}`,
        data: { want },
      };
    },
  });

  // 심화: 접는 선의 길이의 합
  const s4dsum = A({
    id: 'u2s4-foldsum', sub: 'u2s4', tiers: [3], styleName: '접는 선의 길이의 합',
    build(r) {
      const n = r.int(3, 8), a = r.int(2, 9), h = r.int(3, 12);
      if (a === h) return null;
      const want = (n - 1) * h + 2 * a;
      return {
        text: `밑면이 한 변 ${cm(a)}인 정${pg(n)}이고 높이가 ${cm(h)}인 각기둥의 전개도를 그렸어요. 옆면 ${n}개를 한 줄로 이어 그리고, 두 밑면은 옆면 줄의 위와 아래에 하나씩 붙였어요. 점선(접는 선)의 길이를 모두 더하면 몇 cm인가요?`,
        answer: NA(want, 'cm'),
        patterns: P([{ value: n * h + 2 * a, cause: 'concept', msg: `옆면 ${n}개 사이의 접는 선은 ${n - 1}개예요.` }, { value: (n - 1) * h, cause: 'condition', msg: '밑면과 옆면 사이의 접는 선 2개도 더해요.' }], want),
        hints: [`옆면끼리 붙은 접는 선: ${n - 1}개 (길이 ${h} cm)`, `밑면과 옆면이 붙은 접는 선: 2개 (길이 ${a} cm)`, `${h} × ${n - 1} + ${a} × 2 = ${want}(cm)`],
        solution: [`옆면 사이: ${h} × ${n - 1} = ${(n - 1) * h}(cm)`, `밑면과 옆면 사이: ${a} × 2 = ${2 * a}(cm)`, `합: ${(n - 1) * h} + ${2 * a} = ${want}(cm)`],
        key: `u2s4-foldsum|${n}|${a}|${h}`,
        data: { want },
      };
    },
  });

  // 응용: 옆면을 이은 가로로 삼각기둥 밑면의 변 구하기
  const s4tri = A({
    id: 'u2s4-triside', sub: 'u2s4', tiers: [2], styleName: '옆면의 가로로 밑면의 변 구하기',
    build(r) {
      const a = r.int(3, 12), b = r.int(3, 12), c = r.int(Math.abs(a - b) + 1, a + b - 1), h = r.int(3, 12);
      const L = a + b + c;
      return {
        text: `삼각기둥의 전개도에서 옆면 3개를 이어 붙인 직사각형의 가로가 ${cm(L)}, 세로가 ${cm(h)}예요. 밑면의 두 변의 길이가 ${a} cm, ${b} cm일 때 나머지 한 변의 길이는 몇 cm인가요?`,
        answer: NA(c, 'cm'),
        patterns: P([{ value: L - a, cause: 'condition', msg: '두 변을 모두 빼요.' }, { value: L - a - b - h, cause: 'concept', msg: '세로는 각기둥의 높이라 밑면의 변과 상관없어요.' }], c),
        hints: ['옆면을 이은 직사각형의 가로 = 밑면의 둘레', `${a} + ${b} + (나머지 변) = ${L}`, `나머지 변: ${L} - ${a} - ${b} = ${c}(cm)`],
        solution: [`밑면의 둘레 = ${L} cm`, `나머지 변: ${L} - ${a} - ${b} = ${c}(cm)`],
        key: `u2s4-triside|${a}|${b}|${c}|${h}`,
        data: { want: c },
      };
    },
  });

  // 응용: 그리다 만 전개도의 남은 옆면
  const s4rest = A({
    id: 'u2s4-missing', sub: 'u2s4', tiers: [2], styleName: '남은 옆면 그리기',
    build(r) {
      const a = r.int(2, 9), b = r.int(2, 9), h = r.int(3, 12);
      if (a === b) return null;
      const f = r.int(0, 1);
      const want = f === 0 ? b : b * h;
      return {
        text: `밑면이 가로 ${cm(a)}, 세로 ${cm(b)}인 직사각형이고 높이가 ${cm(h)}인 사각기둥의 전개도를 그리고 있어요. 옆면을 가로 ${a} cm, ${b} cm, ${a} cm 순서로 3개 그렸어요. 마지막 옆면의 ${f === 0 ? '가로는 몇 cm인가요?' : '넓이는 몇 cm²인가요?'}`,
        answer: NA(want, f === 0 ? 'cm' : 'cm²'),
        patterns: P([{ value: f === 0 ? a : a * h, cause: 'concept', msg: '마주 보는 옆면끼리 합동이에요. 두 번째 옆면과 같아요.' }, { value: f === 0 ? h : a * b, cause: 'concept', msg: f === 0 ? '높이는 옆면의 세로예요.' : '밑면의 넓이가 아니에요.' }], want),
        hints: ['옆면 4개의 가로는 밑면의 네 변이에요. 마주 보는 두 옆면은 합동이에요.', `가로: ${a}, ${b}, ${a}, 다음은 ${b} cm`, f === 0 ? `마지막 옆면의 가로: ${b} cm` : `넓이: ${b} × ${h} = ${want}(cm²)`],
        solution: [`마지막 옆면의 가로: ${b} cm`, ...(f === 0 ? [] : [`넓이: ${b} × ${h} = ${want}(cm²)`])],
        key: `u2s4-missing|${a}|${b}|${h}|${f}`,
        data: { want },
      };
    },
  });

  // ======================================================================
  // u2s5 각뿔 알아보기
  // ======================================================================
  // 응용·심화: 옆 모서리의 길이의 합
  const s5side = A({
    id: 'u2s5-sideedge', sub: 'u2s5', tiers: [2, 3], styleName: '옆 모서리의 길이',
    build(r) {
      const n = r.int(3, 8), a = r.int(2, 9), e = r.int(4, 15);
      if (a === e) return null;
      const f = r.int(0, 2);
      const all = n * a + n * e;
      if (f === 0) {
        return {
          text: `밑면이 정${pg(n)}이고 각뿔의 꼭짓점과 밑면을 잇는 모서리(옆 모서리)의 길이가 모두 ${cm(e)}인 각뿔이 있어요. 옆 모서리의 길이를 모두 더하면 몇 cm인가요?`,
          answer: NA(n * e, 'cm'),
          patterns: P([{ value: 2 * n * e, cause: 'concept', msg: `각뿔의 꼭짓점에서 만나는 옆 모서리는 ${n}개예요.` }, { value: (n + 1) * e, cause: 'concept', msg: `옆 모서리는 밑면의 변의 수와 같은 ${n}개예요.` }], n * e),
          hints: ['옆 모서리 = 각뿔의 꼭짓점에서 만나는 모서리', `그 수는 밑면의 변의 수와 같아요: ${n}개`, `${e} × ${n} = ${n * e}(cm)`],
          solution: [`옆 모서리: ${n}개`, `합: ${e} × ${n} = ${n * e}(cm)`],
          key: `u2s5-sideedge|0|${n}|${e}`,
          data: { want: n * e },
        };
      }
      if (f === 1) {
        const want = 2 * e + a;
        return {
          text: `밑면이 한 변 ${cm(a)}인 정${pg(n)}이고 옆 모서리가 모두 ${cm(e)}인 각뿔이 있어요. 옆면 하나의 둘레는 몇 cm인가요?`,
          answer: NA(want, 'cm'),
          patterns: P([{ value: e + 2 * a, cause: 'concept', msg: '옆면은 옆 모서리 2개와 밑면의 변 1개로 된 삼각형이에요.' }, { value: n * a, cause: 'condition', msg: '밑면의 둘레예요.' }], want),
          hints: ['옆면은 이등변삼각형이에요.', `두 변은 옆 모서리 ${e} cm, 한 변은 밑면의 변 ${a} cm`, `${e} × 2 + ${a} = ${want}(cm)`],
          solution: [`옆면의 세 변: ${e} cm, ${e} cm, ${a} cm`, `둘레: ${e} × 2 + ${a} = ${want}(cm)`],
          key: `u2s5-sideedge|1|${n}|${a}|${e}`,
          data: { want },
        };
      }
      return {
        text: `밑면이 한 변 ${cm(a)}인 정${pg(n)}인 각뿔의 모든 모서리의 길이의 합이 ${cm(all)}예요. 옆 모서리의 길이가 모두 같을 때, 옆 모서리 하나는 몇 cm인가요?`,
        answer: NA(e, 'cm'),
        patterns: P([{ value: (all - n * a) / 2, cause: 'concept', msg: `옆 모서리는 ${n}개예요.` }, { value: all - n * a, cause: 'condition', msg: '옆 모서리 전체의 합이에요. 하나의 길이를 구해요.' }], e),
        hints: ['모든 모서리 = 밑면의 변 + 옆 모서리', `옆 모서리 ${n}개의 합: ${all} - ${a} × ${n} = ${all - n * a}(cm)`, `하나: ${all - n * a} ÷ ${n} = ${e}(cm)`],
        solution: [`밑면의 변의 합: ${a} × ${n} = ${n * a}(cm)`, `옆 모서리의 합: ${all} - ${n * a} = ${all - n * a}(cm)`, `옆 모서리 하나: ${all - n * a} ÷ ${n} = ${e}(cm)`],
        key: `u2s5-sideedge|2|${n}|${a}|${e}`,
        data: { want: e },
      };
    },
  });

  // 응용: 각뿔에 대한 바른 설명
  const s5true = A({
    id: 'u2s5-truth', sub: 'u2s5', tiers: [2], styleName: '바른 설명 고르기',
    build(r) {
      const n = r.int(3, 8);
      const nmP = nameOf('pyramid', n);
      const rights = ['옆면은 모두 삼각형이에요.', `옆면은 ${n}개예요.`, '밑면은 1개예요.', `꼭짓점은 ${n + 1}개예요.`, `모서리는 ${2 * n}개예요.`, '옆면이 모두 한 점에서 만나요.'];
      const right = r.pick(rights);
      const wrongs = ['옆면은 모두 직사각형이에요.', '밑면은 2개예요.', `꼭짓점은 ${2 * n}개예요.`, `모서리는 ${3 * n}개예요.`, '밑면과 옆면은 수직으로 만나요.', '옆 모서리의 길이가 각뿔의 높이예요.', `면은 ${n + 2}개예요.`];
      return {
        text: `${nmP}에 대한 설명으로 옳은 것을 고르세요.`,
        answer: choice(r, right, wrongs, `${nmP}: 밑면 1개, 옆면은 삼각형 ${n}개, 꼭짓점 ${n + 1}개, 면 ${n + 1}개, 모서리 ${2 * n}개`),
        figure: fig('pyramid', n),
        hints: ['각뿔의 밑면은 1개, 옆면은 모두 삼각형이에요.', `옆면의 수 = 밑면의 변의 수 = ${n}`, `꼭짓점 ${n + 1}개, 면 ${n + 1}개, 모서리 ${2 * n}개`],
        solution: [`옳은 설명: ${right}`],
        key: `u2s5-truth|${n}|${right}`,
        data: { ans: right },
      };
    },
  });

  // 심화: 옆면이 모두 정삼각형인 각뿔
  const s5equi = A({
    id: 'u2s5-equi', sub: 'u2s5', tiers: [3], styleName: '모서리가 모두 같은 각뿔',
    build(r) {
      const n = r.pick([3, 4, 5]), a = r.int(2, 15);
      const tot = 2 * n * a;
      const f = r.int(0, 1);
      if (f === 0) {
        return {
          text: `모든 모서리의 길이가 ${cm(a)}로 같은 각뿔이 있어요. 모든 모서리의 길이의 합이 ${cm(tot)}일 때, 이 각뿔의 면은 몇 개인가요?`,
          answer: NA(n + 1, '개'),
          patterns: P([{ value: n, cause: 'condition', msg: '밑면의 변의 수예요. 면의 수는 1을 더해요.' }, { value: 2 * n, cause: 'condition', msg: '모서리의 수예요.' }], n + 1),
          hints: [`모서리의 수: ${tot} ÷ ${a} = ${2 * n}(개)`, `각뿔의 모서리의 수 = (밑면의 변의 수) × 2 → 밑면의 변: ${n}개`, `면의 수: ${n} + 1 = ${n + 1}(개)`],
          solution: [`모서리의 수: ${tot} ÷ ${a} = ${2 * n}(개)`, `밑면의 변의 수: ${2 * n} ÷ 2 = ${n}(개)`, `면의 수: ${n} + 1 = ${n + 1}(개)`],
          key: `u2s5-equi|0|${n}|${a}`,
          data: { want: n + 1 },
        };
      }
      return {
        text: `모든 모서리의 길이가 같은 ${nameOf('pyramid', n)}의 모든 모서리의 길이의 합이 ${cm(tot)}예요. 옆면 하나의 둘레는 몇 cm인가요?`,
        answer: NA(3 * a, 'cm'),
        patterns: P([{ value: a, cause: 'condition', msg: '모서리 하나의 길이예요. 옆면은 삼각형이에요.' }, { value: n * a, cause: 'condition', msg: '밑면의 둘레예요.' }], 3 * a),
        hints: [`${nameOf('pyramid', n)}의 모서리: ${n} × 2 = ${2 * n}(개)`, `모서리 하나: ${tot} ÷ ${2 * n} = ${a}(cm)`, `옆면(정삼각형)의 둘레: ${a} × 3 = ${3 * a}(cm)`],
        solution: [`모서리의 수: ${n} × 2 = ${2 * n}(개)`, `모서리 하나: ${tot} ÷ ${2 * n} = ${a}(cm)`, `옆면의 둘레: ${a} × 3 = ${3 * a}(cm)`],
        key: `u2s5-equi|1|${n}|${a}`,
        data: { want: 3 * a },
      };
    },
  });

  // 심화: 사각뿔의 모든 면의 넓이
  const s5area = A({
    id: 'u2s5-allarea', sub: 'u2s5', tiers: [3], styleName: '모든 면의 넓이의 합',
    build(r) {
      const a = r.int(2, 10) * 2, s = r.int(3, 15);
      const base = a * a, side = (a * s) / 2, want = base + 4 * side;
      return {
        text: `밑면은 한 변이 ${cm(a)}인 정사각형이고, 옆면은 모두 밑변이 ${cm(a)}, 높이가 ${cm(s)}인 합동인 삼각형이에요. 이 사각뿔의 모든 면의 넓이의 합은 몇 cm²인가요?`,
        answer: NA(want, 'cm²'),
        patterns: P([{ value: 4 * side, cause: 'condition', msg: '밑면의 넓이도 더해요.' }, { value: base + 4 * a * s, cause: 'concept', msg: '삼각형의 넓이는 (밑변) × (높이) ÷ 2예요.' }, { value: base + side, cause: 'condition', msg: '옆면은 4개예요.' }], want),
        hints: ['모든 면 = 밑면 1개 + 옆면 4개', `밑면: ${a} × ${a} = ${base}(cm²), 옆면 하나: ${a} × ${s} ÷ 2 = ${side}(cm²)`, `${base} + ${side} × 4 = ${want}(cm²)`],
        solution: [`밑면: ${a} × ${a} = ${base}(cm²)`, `옆면 하나: ${a} × ${s} ÷ 2 = ${side}(cm²)`, `합: ${base} + ${side} × 4 = ${want}(cm²)`],
        key: `u2s5-allarea|${a}|${s}`,
        data: { want },
      };
    },
  });

  // 응용: 각뿔의 꼭짓점과 밑면의 꼭짓점
  const s5vert = A({
    id: 'u2s5-vertex', sub: 'u2s5', tiers: [2], styleName: '꼭짓점과 모서리 나누어 세기',
    build(r) {
      const n = r.int(3, 12);
      const ask = r.pick(['base', 'notapex', 'sum']);
      const want = ask === 'base' ? n : ask === 'notapex' ? n : 3 * n + 1;
      const q = ask === 'base' ? '밑면에 있는 모서리는 몇 개인가요?' : ask === 'notapex' ? '각뿔의 꼭짓점이 아닌 꼭짓점은 몇 개인가요?' : '꼭짓점의 수와 모서리의 수의 합은 몇 개인가요?';
      return {
        text: `${nameOf('pyramid', n)}에서 ${q}`,
        answer: NA(want, '개'),
        figure: n <= 8 ? fig('pyramid', n) : undefined,
        patterns: P([{ value: ask === 'sum' ? 3 * n + 2 : 2 * n, cause: 'concept', msg: ask === 'sum' ? `꼭짓점은 ${n + 1}개, 모서리는 ${2 * n}개예요.` : `${nameOf('pyramid', n)}의 모서리 전체가 ${2 * n}개예요.` }, { value: n + 1, cause: 'condition', msg: '각뿔의 꼭짓점까지 센 수예요.' }], want),
        hints: [`${nameOf('pyramid', n)}: 밑면의 변 ${n}개`, `꼭짓점 ${n + 1}개(각뿔의 꼭짓점 1개 + 밑면의 꼭짓점 ${n}개), 모서리 ${2 * n}개(밑면 ${n}개 + 옆 모서리 ${n}개)`, `그래서 답은 ${want}개예요.`],
        solution: [`꼭짓점: ${n} + 1 = ${n + 1}(개)`, `모서리: ${n} × 2 = ${2 * n}(개)`, `답: ${want}개`],
        key: `u2s5-vertex|${n}|${ask}`,
        data: { want },
      };
    },
  });

  // ======================================================================
  // 🏔️ 최상위
  // ======================================================================
  const steps3 = (a, b, c) => [a, b, c];
  // u2s1: 철사로 뼈대 만들기
  const t1wire = TOP({
    id: 'u2s1-top-wire', sub: 'u2s1', styleName: '최상위: 철사로 만든 각기둥 뼈대',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const n = r.int(3, 8), a = r.int(2, 9), h = r.int(3, 15), x = r.int(3, 30);
      if (a === h) return null;
      const used = 2 * n * a + n * h, L = used + x;
      if (f === 0) {
        return {
          text: `철사로 밑면이 한 변 ${cm(a)}인 정${pg(n)}이고 높이가 ${cm(h)}인 각기둥의 뼈대를 만들었더니 철사가 ${cm(x)} 남았어요. 처음 철사는 몇 cm였나요?`,
          answer: NA(L, 'cm'),
          patterns: P([{ value: used, cause: 'condition', msg: '남은 철사도 더해요.' }, { value: n * a + n * h + x, cause: 'condition', msg: '밑면은 2개예요.' }], L),
          hints: ['뼈대에 쓴 철사 = 두 밑면의 변 + 높이인 모서리', `두 밑면: ${a} × ${n} × 2 = ${2 * n * a}(cm), 높이: ${h} × ${n} = ${n * h}(cm)`, `처음 철사: ${used} + ${x} = ${L}(cm)`],
          solution: steps3(`두 밑면: ${a} × ${2 * n} = ${2 * n * a}(cm)`, `높이인 모서리: ${h} × ${n} = ${n * h}(cm)`, `처음 철사: ${2 * n * a} + ${n * h} + ${x} = ${L}(cm)`),
          key: `u2s1-top-wire|0|${n}|${a}|${h}|${x}`,
          data: { want: L },
        };
      }
      return {
        text: `길이가 ${cm(L)}인 철사로 밑면이 한 변 ${cm(a)}인 정${pg(n)}인 각기둥의 뼈대를 만들었더니 ${cm(x)}가 남았어요. 이 각기둥의 높이는 몇 cm인가요?`,
        answer: NA(h, 'cm'),
        patterns: P([{ value: (L - x - n * a) / n, cause: 'condition', msg: '밑면은 2개예요.' }, { value: L - x - 2 * n * a, cause: 'condition', msg: `높이인 모서리 ${n}개의 합이에요.` }], h),
        hints: [`쓴 철사: ${L} - ${x} = ${used}(cm)`, `두 밑면의 변: ${a} × ${2 * n} = ${2 * n * a}(cm) → 높이인 모서리의 합: ${used - 2 * n * a}(cm)`, `높이: ${used - 2 * n * a} ÷ ${n} = ${h}(cm)`],
        solution: [`쓴 철사: ${L} - ${x} = ${used}(cm)`, `두 밑면의 변: ${a} × ${2 * n} = ${2 * n * a}(cm)`, `높이인 모서리의 합: ${used} - ${2 * n * a} = ${used - 2 * n * a}(cm)`, `높이: ${used - 2 * n * a} ÷ ${n} = ${h}(cm)`],
        key: `u2s1-top-wire|1|${n}|${a}|${h}|${x}`,
        data: { want: h },
      };
    },
  });

  // u2s1: 옆면의 넓이 → 높이 → 모서리의 합
  const t1side = TOP({
    id: 'u2s1-top-sidearea', sub: 'u2s1', styleName: '최상위: 옆면의 넓이로 모서리의 합',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const n = r.int(3, 8), a = r.int(2, 9), h = r.int(3, 12);
      if (a === h) return null;
      const per = n * a, Sd = per * h, tot = 2 * per + n * h;
      const one = a * h;
      const given = f === 0 ? `옆면 ${n}개의 넓이의 합이 ${Sd} cm²` : `옆면 하나의 넓이가 ${one} cm²`;
      return {
        text: `밑면이 한 변 ${cm(a)}인 정${pg(n)}인 각기둥이 있어요. ${given}일 때, 이 각기둥의 모든 모서리의 길이의 합은 몇 cm인가요?`,
        answer: NA(tot, 'cm'),
        patterns: P([{ value: per + n * h, cause: 'condition', msg: '밑면은 2개예요.' }, { value: h, cause: 'condition', msg: '높이예요. 모든 모서리의 합까지 구해요.' }], tot),
        hints: [f === 0 ? `옆면을 이으면 가로가 밑면의 둘레 ${a} × ${n} = ${per}(cm)인 직사각형이에요.` : `옆면 하나는 가로 ${a} cm인 직사각형이에요.`, f === 0 ? `높이: ${Sd} ÷ ${per} = ${h}(cm)` : `높이: ${one} ÷ ${a} = ${h}(cm)`, `모든 모서리: ${per} × 2 + ${h} × ${n} = ${tot}(cm)`],
        solution: f === 0 ? [`밑면의 둘레: ${a} × ${n} = ${per}(cm)`, `높이: ${Sd} ÷ ${per} = ${h}(cm)`, `모든 모서리: ${per} × 2 + ${h} × ${n} = ${tot}(cm)`] : [`높이: ${one} ÷ ${a} = ${h}(cm)`, `밑면의 둘레: ${a} × ${n} = ${per}(cm)`, `모든 모서리: ${per} × 2 + ${h} × ${n} = ${tot}(cm)`],
        key: `u2s1-top-sidearea|${f}|${n}|${a}|${h}`,
        data: { want: tot },
      };
    },
  });

  // u2s1: 각기둥을 쌓아 만든 각기둥
  const t1stack = TOP({
    id: 'u2s1-top-stack', sub: 'u2s1', styleName: '최상위: 똑같은 각기둥을 쌓으면',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const n = r.int(3, 6), a = r.int(2, 9), h = r.int(2, 8), k = r.int(2, 5);
      const H = h * k, per = n * a;
      const want = f === 0 ? 2 * per + n * H : (2 * per + n * h) * k - (2 * per + n * H);
      return {
        text: `밑면이 한 변 ${cm(a)}인 정${pg(n)}이고 높이가 ${cm(h)}인 각기둥 ${k}개를 밑면끼리 꼭 맞게 포개어 쌓아서 큰 각기둥 하나를 만들었어요. ${f === 0 ? '큰 각기둥의 모든 모서리의 길이의 합은 몇 cm인가요?' : `작은 각기둥 ${k}개의 모서리의 길이의 합은 큰 각기둥의 모든 모서리의 길이의 합보다 몇 cm 더 긴가요?`}`,
        answer: NA(want, 'cm'),
        patterns: P(f === 0 ? [{ value: (2 * per + n * h) * k, cause: 'concept', msg: '쌓으면 붙은 밑면의 모서리는 큰 각기둥의 모서리가 아니에요.' }, { value: per + n * H, cause: 'condition', msg: '큰 각기둥도 밑면이 2개예요.' }] : [{ value: 2 * per * k, cause: 'concept', msg: '사라지는 것은 붙은 밑면들의 모서리예요.' }], want),
        hints: [`큰 각기둥의 높이: ${h} × ${k} = ${H}(cm)`, `큰 각기둥의 모서리: 밑면의 변 ${per} × 2 + 높이 ${H} × ${n}`, f === 0 ? `${per * 2} + ${H * n} = ${want}(cm)` : `작은 것 ${k}개: ${(2 * per + n * h) * k}(cm), 큰 것: ${2 * per + n * H}(cm) → 차: ${want}(cm)`],
        solution: f === 0 ? [`큰 각기둥의 높이: ${h} × ${k} = ${H}(cm)`, `두 밑면의 변: ${per} × 2 = ${2 * per}(cm)`, `모든 모서리: ${2 * per} + ${H} × ${n} = ${want}(cm)`] : [`작은 각기둥 하나: ${per} × 2 + ${h} × ${n} = ${2 * per + n * h}(cm)`, `${k}개: ${2 * per + n * h} × ${k} = ${(2 * per + n * h) * k}(cm)`, `큰 각기둥: ${per} × 2 + ${H} × ${n} = ${2 * per + n * H}(cm)`, `차: ${(2 * per + n * h) * k} - ${2 * per + n * H} = ${want}(cm)`],
        key: `u2s1-top-stack|${f}|${n}|${a}|${h}|${k}`,
        data: { want },
      };
    },
  });

  // u2s2 · u2s6: 세 수의 합으로 찾기
  function sumTop(sub, kind) {
    const k3 = kind === 'prism' ? 6 : 4; // V+F+E = 6n+2 / 4n+2
    return TOP({
      id: `${sub}-top-sum3`, sub, styleName: '최상위: 세 수의 합으로 이름 찾기',
      build(r, lv, v) {
        const f = form(r, v, 2);
        const n = r.int(3, 15);
        const Ssum = k3 * n + 2;
        const w = f === 0 ? 'e' : 'v';
        const want = cnt(kind, w, n);
        return {
          text: `어떤 ${kw(kind)}의 꼭짓점의 수, 면의 수, 모서리의 수를 모두 더하면 ${Ssum}개예요. 이 ${kw(kind)}의 ${wk(w)} 몇 개인가요?`,
          answer: NA(want, '개'),
          patterns: P([{ value: n, cause: 'condition', msg: `${NB(kind)}의 변의 수예요. 묻는 수를 구해요.` }, { value: cnt(kind, w, Math.round(Ssum / k3)), cause: 'calc', msg: '2를 빼고 나누어요.' }], want),
          hints: [`${NB(kind)}의 변의 수를 ■라고 하면 세 수의 합은 ${kind === 'prism' ? '(■ × 2) + (■ + 2) + (■ × 3) = ■ × 6 + 2' : '(■ + 1) + (■ + 1) + (■ × 2) = ■ × 4 + 2'}`, `■ × ${k3} = ${Ssum} - 2 = ${Ssum - 2} → ■ = ${n}`, `${WHAT[w]}의 수: ${U.FORMULA[kind][w]} = ${want}(개)`],
          solution: [`■ × ${k3}: ${Ssum} - 2 = ${Ssum - 2}`, `■: ${Ssum - 2} ÷ ${k3} = ${n}`, `${WHAT[w]}의 수: ${want}개`],
          key: `${sub}-top-sum3|${f}|${n}`,
          data: { want },
        };
      },
    });
  }

  // u2s2 · u2s6: 두 입체도형의 변의 수 찾기 (합과 차)
  function twoTop(sub, kind) {
    return TOP({
      id: `${sub}-top-two`, sub, styleName: '최상위: 두 입체도형의 합과 차',
      build(r, lv, v) {
        const f = form(r, v, 2);
        const n = r.int(4, 12), m = r.int(3, n - 1);
        const e = kind === 'prism' ? 3 : 2;
        const E = e * (n + m), D = n - m;
        const w = f === 0 ? 'f' : 'v';
        const want = cnt(kind, w, n);
        return {
          text: `두 ${kw(kind)} 가와 나가 있어요. 가의 ${NB(kind)}의 변은 나보다 ${D}개 더 많고, 두 ${kw(kind)}의 모서리의 수를 더하면 ${E}개예요. 가의 ${WHAT[w]}은 몇 개인가요?`,
          answer: NA(want, '개'),
          patterns: P([{ value: cnt(kind, w, m), cause: 'condition', msg: '나의 수예요. 가는 변이 더 많아요.' }, { value: n, cause: 'condition', msg: `가의 ${NB(kind)}의 변의 수예요.` }], want),
          hints: [`모서리의 수 = ${U.FORMULA[kind].e} → 두 입체도형의 변의 수의 합: ${E} ÷ ${e} = ${n + m}`, `가의 변의 수: (${n + m} + ${D}) ÷ 2 = ${n}`, `가의 ${WHAT[w]}: ${U.FORMULA[kind][w]} = ${want}(개)`],
          solution: [`변의 수의 합: ${E} ÷ ${e} = ${n + m}`, `가의 변의 수: (${n + m} + ${D}) ÷ 2 = ${n}`, `가의 ${WHAT[w]}의 수: ${want}개`],
          key: `${sub}-top-two|${f}|${n}|${m}`,
          data: { want },
        };
      },
    });
  }

  // u2s2 · u2s6: 꼭짓점을 잘라 내면
  function cutTop(sub, kind) {
    return TOP({
      id: `${sub}-top-cutcorner`, sub, styleName: '최상위: 꼭짓점을 잘라 낸 입체도형',
      build(r, lv, v) {
        const f = form(r, v, 2);
        const n = r.int(3, 8), k = r.int(1, kind === 'prism' ? Math.min(4, 2 * n) : Math.min(4, n));
        const w = r.pick(['v', 'f', 'e']);
        const add = { v: 2, f: 1, e: 3 }[w];
        const base0 = cnt(kind, w, n), want = base0 + add * k;
        const where = kind === 'prism' ? '꼭짓점' : '밑면의 꼭짓점';
        const ask = f === 0 ? `${WHAT[w]}은 몇 개인가요?`.replace('모서리은', '모서리는') : `${WHAT[w]}은 처음보다 몇 개 늘어나나요?`.replace('모서리은', '모서리는');
        const ans = f === 0 ? want : add * k;
        return {
          text: `${nameOf(kind, n)}의 ${where} ${k}개를 작은 삼각뿔 모양으로 잘라 냈어요. (자른 자리마다 삼각형 모양의 면이 하나씩 생기고, 잘라 낸 부분끼리는 겹치지 않아요.) 남은 입체도형의 ${ask}`,
          answer: NA(ans, '개'),
          patterns: P([{ value: f === 0 ? base0 : base0 + add * k, cause: 'concept', msg: f === 0 ? '꼭짓점을 잘라 내면 수가 바뀌어요.' : '처음 수까지 더한 값이에요. 늘어난 수만 구해요.' }, { value: f === 0 ? base0 + k : k, cause: 'concept', msg: `한 꼭짓점을 자를 때 ${WHAT[w]}은 ${add}개씩 늘어요.`.replace('모서리은', '모서리는') }], ans),
          hints: ['한 꼭짓점을 자르면: 꼭짓점 1개가 없어지고 3개가 생겨요(+2), 삼각형 면 1개(+1), 모서리 3개(+3)', `처음 ${nameOf(kind, n)}의 ${WHAT[w]}: ${base0}개`, f === 0 ? `${base0} + ${add} × ${k} = ${want}(개)` : `늘어난 수: ${add} × ${k} = ${ans}(개)`],
          solution: f === 0 ? [`처음 ${WHAT[w]}: ${base0}개`, `늘어난 수: ${add} × ${k} = ${add * k}`, `남은 입체도형: ${base0} + ${add * k} = ${want}(개)`] : [`한 번 자를 때 늘어나는 수: ${add}개`, `늘어난 수: ${add} × ${k} = ${ans}(개)`],
          key: `${sub}-top-cutcorner|${f}|${n}|${k}|${w}`,
          data: { want: ans },
        };
      },
    });
  }

  // u2s2: 면의 수가 같은 / 모서리 수가 같은 각뿔
  const t2match = TOP({
    id: 'u2s2-top-match', sub: 'u2s2', styleName: '최상위: 모서리의 수가 같은 각뿔',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const n = r.int(2, 15) * 2; // 각기둥 밑면의 변 (짝수)
      const E = 3 * n, m = E / 2;
      const w = f === 0 ? 'v' : 'f';
      const want = cnt('pyramid', w, m);
      return {
        text: `면의 수가 ${n + 2}개인 각기둥이 있어요. 이 각기둥과 모서리의 수가 같은 각뿔의 ${WHAT[w]}은 몇 개인가요?`,
        answer: NA(want, '개'),
        patterns: P([{ value: cnt('prism', w, n), cause: 'condition', msg: '각기둥의 수예요. 각뿔의 수를 구해요.' }, { value: m, cause: 'condition', msg: '각뿔의 밑면의 변의 수예요.' }], want),
        hints: [`각기둥: 한 밑면의 변 ${n + 2} - 2 = ${n}개, 모서리 ${n} × 3 = ${E}개`, `각뿔의 모서리 = (밑면의 변) × 2 = ${E} → 밑면의 변: ${E} ÷ 2 = ${m}`, `각뿔의 ${WHAT[w]}: ${m} + 1 = ${want}(개)`],
        solution: [`각기둥의 밑면의 변: ${n + 2} - 2 = ${n}`, `각기둥의 모서리: ${n} × 3 = ${E}`, `각뿔의 밑면의 변: ${E} ÷ 2 = ${m}`, `각뿔의 ${WHAT[w]}: ${m} + 1 = ${want}`],
        key: `u2s2-top-match|${f}|${n}`,
        data: { want },
      };
    },
  });

  // u2s3: 전개도 넓이로 높이 → 모서리의 합
  const t3box = TOP({
    id: 'u2s3-top-box', sub: 'u2s3', styleName: '최상위: 전개도의 넓이로 모서리의 합',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = r.int(2, 9), b = r.int(2, 9), h = r.int(2, 12);
      if (a === b) return null;
      const base = 2 * a * b, per = 2 * (a + b), Sa = base + per * h, tot = 4 * (a + b + h);
      const want = f === 0 ? tot : per * h;
      return {
        text: `밑면이 가로 ${cm(a)}, 세로 ${cm(b)}인 직사각형인 사각기둥의 전개도의 넓이가 ${Sa} cm²예요. ${f === 0 ? '이 사각기둥의 모든 모서리의 길이의 합은 몇 cm인가요?' : `이 사각기둥의 높이를 2배로 늘린 사각기둥의 옆면 4개의 넓이의 합은 몇 cm²인가요?`}`,
        answer: NA(f === 0 ? tot : per * h * 2, f === 0 ? 'cm' : 'cm²'),
        patterns: P(f === 0 ? [{ value: 4 * (a + b) + h, cause: 'calc', msg: '높이인 모서리도 4개예요.' }, { value: h, cause: 'condition', msg: '높이예요. 끝까지 구해요.' }] : [{ value: per * h, cause: 'condition', msg: '높이를 2배로 늘렸어요.' }], f === 0 ? tot : per * h * 2),
        hints: [`밑면 2개: ${a} × ${b} × 2 = ${base}(cm²), 옆면 4개: ${Sa} - ${base} = ${per * h}(cm²)`, `옆면을 이은 가로는 밑면의 둘레 ${per} cm → 높이: ${per * h} ÷ ${per} = ${h}(cm)`, f === 0 ? `모든 모서리: (${a} + ${b} + ${h}) × 4 = ${tot}(cm)` : `높이 ${h * 2} cm → 옆면: ${per} × ${h * 2} = ${per * h * 2}(cm²)`],
        solution: [`밑면 2개: ${a} × ${b} × 2 = ${base}(cm²)`, `옆면 4개: ${Sa} - ${base} = ${per * h}(cm²)`, `높이: ${per * h} ÷ ${per} = ${h}(cm)`, f === 0 ? `모든 모서리: (${a} + ${b} + ${h}) × 4 = ${tot}(cm)` : `늘린 옆면: ${per} × ${h * 2} = ${per * h * 2}(cm²)`],
        key: `u2s3-top-box|${f}|${a}|${b}|${h}`,
        data: { want: f === 0 ? tot : per * h * 2 },
      };
    },
  });

  // u2s3: 옆면을 이은 직사각형 → 정사각형 밑면 → 전개도 넓이
  const t3strip = TOP({
    id: 'u2s3-top-square', sub: 'u2s3', styleName: '최상위: 옆면 띠로 전개도의 넓이',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = r.int(2, 9), h = r.int(3, 12);
      if (a === h) return null;
      const L = 4 * a;
      const net = 2 * a * a + L * h;
      const given = f === 0 ? `옆면 4개를 이어 붙인 직사각형의 가로가 ${cm(L)}, 세로가 ${cm(h)}` : `옆면 4개를 이어 붙인 직사각형의 둘레가 ${cm(2 * (L + h))}, 세로(높이)가 ${cm(h)}`;
      return {
        text: `밑면이 정사각형인 사각기둥의 전개도에서 ${given}예요. 이 전개도 전체의 넓이는 몇 cm²인가요?`,
        answer: NA(net, 'cm²'),
        patterns: P([{ value: L * h, cause: 'condition', msg: '밑면 2개의 넓이도 더해요.' }, { value: a * a + L * h, cause: 'condition', msg: '밑면은 2개예요.' }], net),
        hints: [f === 0 ? `가로 ${L} cm = 밑면의 둘레 → 한 변: ${L} ÷ 4 = ${a}(cm)` : `가로: ${2 * (L + h)} ÷ 2 - ${h} = ${L}(cm) → 한 변: ${L} ÷ 4 = ${a}(cm)`, `밑면 2개: ${a} × ${a} × 2 = ${2 * a * a}(cm²), 옆면: ${L} × ${h} = ${L * h}(cm²)`, `${2 * a * a} + ${L * h} = ${net}(cm²)`],
        solution: [...(f === 0 ? [] : [`가로: ${2 * (L + h)} ÷ 2 - ${h} = ${L}(cm)`]), `밑면의 한 변: ${L} ÷ 4 = ${a}(cm)`, `밑면 2개: ${a} × ${a} × 2 = ${2 * a * a}(cm²)`, `옆면: ${L} × ${h} = ${L * h}(cm²)`, `전개도: ${2 * a * a} + ${L * h} = ${net}(cm²)`],
        key: `u2s3-top-square|${f}|${a}|${h}`,
        data: { want: net },
      };
    },
  });

  // u2s3: 종이 여러 장에 전개도
  const t3left = TOP({
    id: 'u2s3-top-leftover', sub: 'u2s3', styleName: '최상위: 전개도를 오리고 남은 종이',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = r.int(2, 6), b = r.int(2, 6), h = r.int(2, 8), k = r.int(2, 6);
      if (a === b) return null;
      const net = 2 * a * b + 2 * (a + b) * h;
      const Wd = 2 * (a + b) + r.int(1, 5), Ht = h + 2 * Math.max(a, b) + r.int(1, 5);
      const paper = Wd * Ht, left = paper - net;
      const want = f === 0 ? left * k : net * k;
      return {
        text: `가로 ${cm(Wd)}, 세로 ${cm(Ht)}인 종이 ${k}장에 밑면이 가로 ${cm(a)}, 세로 ${cm(b)}인 직사각형이고 높이가 ${cm(h)}인 사각기둥의 전개도를 한 장에 하나씩 그려서 오렸어요. ${f === 0 ? '오리고 남은 종이는 모두 몇 cm²인가요?' : '오려 낸 전개도의 넓이는 모두 몇 cm²인가요?'}`,
        answer: NA(want, 'cm²'),
        patterns: P([{ value: f === 0 ? left : net, cause: 'condition', msg: `종이는 ${k}장이에요.` }, { value: f === 0 ? (paper - (a * b + 2 * (a + b) * h)) * k : (a * b + 2 * (a + b) * h) * k, cause: 'condition', msg: '밑면은 2개예요.' }], want),
        hints: [`전개도 하나: ${a} × ${b} × 2 + (${a} + ${b}) × 2 × ${h} = ${net}(cm²)`, `종이 한 장: ${Wd} × ${Ht} = ${paper}(cm²) → 남는 종이: ${left}(cm²)`, f === 0 ? `${left} × ${k} = ${want}(cm²)` : `${net} × ${k} = ${want}(cm²)`],
        solution: f === 0 ? [`전개도 하나: ${a} × ${b} × 2 + (${a} + ${b}) × 2 × ${h} = ${net}(cm²)`, `종이 한 장: ${Wd} × ${Ht} = ${paper}(cm²)`, `한 장에서 남는 종이: ${paper} - ${net} = ${left}(cm²)`, `모두: ${left} × ${k} = ${want}(cm²)`] : [`밑면 2개: ${a} × ${b} × 2 = ${2 * a * b}(cm²)`, `옆면: (${a} + ${b}) × 2 × ${h} = ${2 * (a + b) * h}(cm²)`, `전개도 하나: ${2 * a * b} + ${2 * (a + b) * h} = ${net}(cm²)`, `모두: ${net} × ${k} = ${want}(cm²)`],
        key: `u2s3-top-leftover|${f}|${a}|${b}|${h}|${k}|${Wd}|${Ht}`,
        data: { want },
      };
    },
  });

  // u2s4: 점선과 실선의 길이
  const t4lines = TOP({
    id: 'u2s4-top-lines', sub: 'u2s4', styleName: '최상위: 실선과 점선의 길이',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const n = r.int(3, 8), a = r.int(2, 9), h = r.int(3, 12);
      if (a === h) return null;
      const dash = (n - 1) * h + 2 * a, solid = 2 * h + 4 * (n - 1) * a;
      const want = f === 0 ? solid : solid - dash;
      if (want <= 0) return null;
      return {
        text: `밑면이 한 변 ${cm(a)}인 정${pg(n)}이고 높이가 ${cm(h)}인 각기둥의 전개도를 그렸어요. 옆면 ${n}개를 한 줄로 이어 그리고, 두 밑면은 옆면 줄의 위와 아래에 하나씩 붙였어요. ${f === 0 ? '실선(자르는 선)의 길이를 모두 더하면 몇 cm인가요?' : '실선(자르는 선)의 길이의 합은 점선(접는 선)의 길이의 합보다 몇 cm 더 긴가요?'}`,
        answer: NA(want, 'cm'),
        patterns: P([{ value: 2 * h + 2 * n * a, cause: 'condition', msg: '밑면 둘레의 실선도 더해요.' }, { value: dash, cause: 'condition', msg: '점선의 길이예요.' }], want),
        hints: [`점선: 옆면 사이 ${n - 1}개(${h} cm), 밑면과 붙은 곳 2개(${a} cm) → ${dash} cm`, `실선: 옆면 줄의 양 끝 ${h} cm 2개 + 길이 ${a} cm인 변 ${4 * (n - 1)}개 → ${solid} cm`, f === 0 ? `실선: ${h} × 2 + ${a} × ${4 * (n - 1)} = ${solid}(cm)` : `차: ${solid} - ${dash} = ${want}(cm)`],
        solution: f === 0 ? [`양 끝의 실선: ${h} × 2 = ${2 * h}(cm)`, `변 ${a} cm인 실선의 수: (${n} - 1) × 4 = ${4 * (n - 1)}`, `실선: ${2 * h} + ${a} × ${4 * (n - 1)} = ${solid}(cm)`] : [`점선: ${h} × ${n - 1} + ${a} × 2 = ${dash}(cm)`, `실선: ${h} × 2 + ${a} × ${4 * (n - 1)} = ${solid}(cm)`, `차: ${solid} - ${dash} = ${want}(cm)`],
        key: `u2s4-top-lines|${f}|${n}|${a}|${h}`,
        data: { want },
      };
    },
  });

  // u2s4: 꼭 맞는 종이와 남는 부분
  const t4paper = TOP({
    id: 'u2s4-top-sheet', sub: 'u2s4', styleName: '최상위: 전개도를 그릴 가장 작은 종이',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = r.int(2, 8), b = r.int(2, 8), h = r.int(3, 12);
      if (a === b) return null;
      // 옆면 순서 a, b, a, b 한 줄 / 밑면(a×b)은 가로 a인 옆면 위아래에 → 세로 h + 2b
      const Wd = 2 * (a + b), Ht = h + 2 * b;
      const net = 2 * a * b + Wd * h;
      const want = f === 0 ? Wd * Ht : Wd * Ht - net;
      return {
        text: `밑면이 가로 ${cm(a)}, 세로 ${cm(b)}인 직사각형이고 높이가 ${cm(h)}인 사각기둥의 전개도를 그려요. 옆면 4개를 가로 ${a} cm, ${b} cm, ${a} cm, ${b} cm 순서로 한 줄로 그리고, 두 밑면은 가로가 ${a} cm인 옆면의 위와 아래에 하나씩 붙여요. ${f === 0 ? '이 전개도가 꼭 맞게 들어가는 가장 작은 직사각형 종이의 넓이는 몇 cm²인가요?' : '가장 작은 직사각형 종이에 그리고 오려 내면 남는 종이는 몇 cm²인가요?'}`,
        answer: NA(want, 'cm²'),
        patterns: P([{ value: Wd * (h + 2 * a), cause: 'concept', msg: `밑면은 가로 ${a} cm인 옆면에 붙어서, 위아래로 ${b} cm씩 튀어나와요.` }, { value: f === 0 ? net : Wd * Ht, cause: 'condition', msg: f === 0 ? '전개도의 넓이예요.' : '종이 전체예요. 전개도를 빼요.' }], want),
        hints: [`종이의 가로 = 옆면 4개의 가로 = (${a} + ${b}) × 2 = ${Wd}(cm)`, `종이의 세로 = ${h} + ${b} × 2 = ${Ht}(cm)`, f === 0 ? `${Wd} × ${Ht} = ${want}(cm²)` : `종이 ${Wd * Ht} - 전개도 ${net} = ${want}(cm²)`],
        solution: [`가로: (${a} + ${b}) × 2 = ${Wd}(cm)`, `세로: ${h} + ${b} × 2 = ${Ht}(cm)`, `종이: ${Wd} × ${Ht} = ${Wd * Ht}(cm²)`, ...(f === 0 ? [] : [`전개도: ${a} × ${b} × 2 + ${Wd} × ${h} = ${net}(cm²)`, `남는 종이: ${Wd * Ht} - ${net} = ${want}(cm²)`])],
        key: `u2s4-top-sheet|${f}|${a}|${b}|${h}`,
        data: { want },
      };
    },
  });

  // u2s4: 이등변삼각형 밑면의 전개도
  const t4iso = TOP({
    id: 'u2s4-top-iso', sub: 'u2s4', styleName: '최상위: 옆면 띠로 밑면의 변 찾기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = r.int(3, 12), b = r.int(2, 2 * a - 1), h = r.int(3, 12);
      if (a === b) return null;
      const L = 2 * a + b;
      const big = f === 0, pickS = big ? Math.max(a, b) : Math.min(a, b), other = big ? Math.min(a, b) : Math.max(a, b);
      const want = pickS * h;
      return {
        text: `밑면이 이등변삼각형인 삼각기둥의 전개도에서 옆면 3개를 이어 붙인 직사각형의 가로가 ${cm(L)}, 세로가 ${cm(h)}예요. 이등변삼각형의 길이가 같은 두 변은 각각 ${cm(a)}예요. 옆면 중 가장 ${big ? '넓은' : '좁은'} 면의 넓이는 몇 cm²인가요?`,
        answer: NA(want, 'cm²'),
        patterns: P([{ value: other * h, cause: 'condition', msg: `가장 ${big ? '넓은' : '좁은'} 면은 가로가 가장 ${big ? '긴' : '짧은'} 면이에요.` }, { value: (L - a) * h, cause: 'condition', msg: '같은 두 변을 모두 빼요.' }, { value: L * h, cause: 'condition', msg: '옆면 3개 전체의 넓이예요.' }], want),
        hints: ['옆면 띠의 가로 = 밑면의 둘레', `나머지 한 변: ${L} - ${a} × 2 = ${b}(cm)`, `가장 ${big ? '긴' : '짧은'} 변 ${pickS} cm → ${pickS} × ${h} = ${want}(cm²)`],
        solution: [`나머지 한 변: ${L} - ${a} × 2 = ${b}(cm)`, `가장 ${big ? '긴' : '짧은'} 변: ${pickS} cm`, `가장 ${big ? '넓은' : '좁은'} 면: ${pickS} × ${h} = ${want}(cm²)`],
        key: `u2s4-top-iso|${f}|${a}|${b}|${h}`,
        data: { want },
      };
    },
  });

  // u2s5: 철사로 각뿔 뼈대
  const t5wire = TOP({
    id: 'u2s5-top-wire', sub: 'u2s5', styleName: '최상위: 철사로 만든 각뿔 뼈대',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const n = r.int(3, 8), a = r.int(2, 9), e = r.int(4, 15), x = r.int(3, 30);
      if (a === e) return null;
      const used = n * a + n * e, L = used + x;
      if (f === 0) {
        return {
          text: `길이가 ${cm(L)}인 철사로 밑면이 한 변 ${cm(a)}인 정${pg(n)}이고 옆 모서리가 모두 ${cm(e)}인 각뿔의 뼈대를 만들었어요. 남은 철사는 몇 cm인가요?`,
          answer: NA(x, 'cm'),
          patterns: P([{ value: L - n * a - e, cause: 'concept', msg: `옆 모서리는 ${n}개예요.` }, { value: used, cause: 'condition', msg: '쓴 철사예요. 남은 철사를 구해요.' }], x),
          hints: ['뼈대 = 밑면의 변 + 옆 모서리', `밑면의 변: ${a} × ${n} = ${n * a}(cm), 옆 모서리: ${e} × ${n} = ${n * e}(cm)`, `남은 철사: ${L} - ${used} = ${x}(cm)`],
          solution: [`밑면의 변: ${a} × ${n} = ${n * a}(cm)`, `옆 모서리: ${e} × ${n} = ${n * e}(cm)`, `남은 철사: ${L} - ${n * a} - ${n * e} = ${x}(cm)`],
          key: `u2s5-top-wire|0|${n}|${a}|${e}|${x}`,
          data: { want: x },
        };
      }
      return {
        text: `길이가 ${cm(L)}인 철사로 밑면이 한 변 ${cm(a)}인 정${pg(n)}인 각뿔의 뼈대를 만들었더니 ${cm(x)}가 남았어요. 옆 모서리의 길이가 모두 같을 때, 옆 모서리 하나는 몇 cm인가요?`,
        answer: NA(e, 'cm'),
        patterns: P([{ value: L - x - n * a, cause: 'condition', msg: `옆 모서리 ${n}개의 합이에요.` }, { value: (L - n * a) / n, cause: 'condition', msg: '남은 철사를 먼저 빼요.' }], e),
        hints: [`쓴 철사: ${L} - ${x} = ${used}(cm)`, `옆 모서리의 합: ${used} - ${a} × ${n} = ${n * e}(cm)`, `하나: ${n * e} ÷ ${n} = ${e}(cm)`],
        solution: [`쓴 철사: ${L} - ${x} = ${used}(cm)`, `옆 모서리의 합: ${used} - ${n * a} = ${n * e}(cm)`, `옆 모서리 하나: ${n * e} ÷ ${n} = ${e}(cm)`],
        key: `u2s5-top-wire|1|${n}|${a}|${e}|${x}`,
        data: { want: e },
      };
    },
  });

  // u2s5: 각뿔의 윗부분을 잘라 낸 입체도형
  const t5frustum = TOP({
    id: 'u2s5-top-frustum', sub: 'u2s5', styleName: '최상위: 각뿔의 윗부분을 잘라 내면',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const n = r.int(3, 12);
      const V = 2 * n, Fc = n + 2, E = 3 * n;
      const w = r.pick(['v', 'f', 'e']);
      const val = { v: V, f: Fc, e: E }[w];
      const want = f === 0 ? val : V + Fc + E - (cnt('pyramid', 'v', n) + cnt('pyramid', 'f', n) + cnt('pyramid', 'e', n));
      return {
        text: `${nameOf('pyramid', n)}을 밑면과 평행한 평면으로 잘라서 각뿔의 꼭짓점이 있는 윗부분을 떼어 냈어요. 남은 아랫부분의 입체도형에서 ${f === 0 ? `${wk(w)} 몇 개인가요?` : '(꼭짓점의 수) + (면의 수) + (모서리의 수)는 처음 각뿔보다 몇 개 늘어났나요?'}`,
        answer: NA(want, '개'),
        patterns: P([{ value: f === 0 ? cnt('pyramid', w, n) : 0, cause: 'concept', msg: '잘라 낸 자리에 밑면과 같은 모양의 면이 새로 생겨요.' }, { value: f === 0 ? cnt('prism', w, n) + 1 : n, cause: 'calc', msg: '옆면은 삼각형에서 사각형으로 바뀌고, 수는 그대로예요.' }], want),
        hints: [`잘라 낸 자리에 ${pg(n)} 모양 면이 생겨요. 위아래에 ${pg(n)} 2개, 옆면 ${n}개`, `꼭짓점: 위 ${n}개 + 아래 ${n}개 = ${V}개, 면: ${n} + 2 = ${Fc}개, 모서리: 위 ${n} + 아래 ${n} + 옆 ${n} = ${E}개`, f === 0 ? `그래서 ${WHAT[w]}의 수는 ${val}개예요.` : `처음 ${n + 1} + ${n + 1} + ${2 * n} = ${4 * n + 2}개 → 지금 ${6 * n + 2}개, ${want}개 늘었어요.`],
        solution: f === 0 ? [`꼭짓점: ${n} × 2 = ${V}(개)`, `면: ${n} + 2 = ${Fc}(개)`, `모서리: ${n} × 3 = ${E}(개)`] : [`처음 각뿔: ${n + 1} + ${n + 1} + ${2 * n} = ${4 * n + 2}(개)`, `남은 입체도형: ${V} + ${Fc} + ${E} = ${6 * n + 2}(개)`, `늘어난 수: ${6 * n + 2} - ${4 * n + 2} = ${want}(개)`],
        key: `u2s5-top-frustum|${f}|${n}|${w}`,
        data: { want },
      };
    },
  });

  // u2s5: 사각뿔 모든 면의 넓이 (거꾸로)
  const t5faces = TOP({
    id: 'u2s5-top-faces', sub: 'u2s5', styleName: '최상위: 모든 면의 넓이로 길이 구하기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = r.int(2, 8) * 2, s = r.int(3, 15);
      const base = a * a, side = (a * s) / 2, tot = base + 4 * side;
      if (f === 0) {
        return {
          text: `밑면이 한 변 ${cm(a)}인 정사각형이고 옆면은 모두 합동인 삼각형인 사각뿔이 있어요. 모든 면의 넓이의 합이 ${tot} cm²일 때, 옆면인 삼각형의 높이는 몇 cm인가요?`,
          answer: NA(s, 'cm'),
          patterns: P([{ value: (tot - base) / (4 * a), cause: 'concept', msg: '삼각형의 넓이는 (밑변) × (높이) ÷ 2예요.' }, { value: (tot - base) / 4, cause: 'condition', msg: '옆면 하나의 넓이예요. 높이까지 구해요.' }], s),
          hints: [`옆면 4개의 넓이: ${tot} - ${a} × ${a} = ${4 * side}(cm²)`, `옆면 하나: ${4 * side} ÷ 4 = ${side}(cm²)`, `높이: ${side} × 2 ÷ ${a} = ${s}(cm)`],
          solution: [`밑면: ${a} × ${a} = ${base}(cm²)`, `옆면 4개: ${tot} - ${base} = ${4 * side}(cm²)`, `옆면 하나: ${4 * side} ÷ 4 = ${side}(cm²)`, `높이: ${side} × 2 ÷ ${a} = ${s}(cm)`],
          key: `u2s5-top-faces|0|${a}|${s}`,
          data: { want: s },
        };
      }
      const want = 4 * side - base;
      if (want <= 0) return null;
      return {
        text: `밑면이 한 변 ${cm(a)}인 정사각형이고 옆면은 모두 밑변 ${cm(a)}, 높이 ${cm(s)}인 합동인 삼각형인 사각뿔이 있어요. 옆면 4개의 넓이의 합은 밑면의 넓이보다 몇 cm² 더 넓은가요?`,
        answer: NA(want, 'cm²'),
        patterns: P([{ value: side - base > 0 ? side - base : 1, cause: 'condition', msg: '옆면은 4개예요.' }, { value: 4 * a * s - base, cause: 'concept', msg: '삼각형의 넓이는 ÷ 2를 해요.' }], want),
        hints: [`옆면 하나: ${a} × ${s} ÷ 2 = ${side}(cm²)`, `옆면 4개: ${side} × 4 = ${4 * side}(cm²), 밑면: ${a} × ${a} = ${base}(cm²)`, `차: ${4 * side} - ${base} = ${want}(cm²)`],
        solution: [`옆면 하나: ${a} × ${s} ÷ 2 = ${side}(cm²)`, `옆면 4개: ${side} × 4 = ${4 * side}(cm²)`, `밑면: ${a} × ${a} = ${base}(cm²)`, `차: ${4 * side} - ${base} = ${want}(cm²)`],
        key: `u2s5-top-faces|1|${a}|${s}`,
        data: { want },
      };
    },
  });

  // u2s5: 각기둥 위에 각뿔을 얹은 입체도형
  const t5house = TOP({
    id: 'u2s5-top-house', sub: 'u2s5', styleName: '최상위: 각기둥 위에 각뿔을 얹으면',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const n = r.int(3, 10);
      const V = 2 * n + 1, Fc = 2 * n + 1, E = 4 * n;
      const w = r.pick(['v', 'f', 'e']);
      const val = { v: V, f: Fc, e: E }[w];
      const want = f === 0 ? val : V + Fc + E;
      return {
        text: `${nameOf('prism', n)}의 윗면에 밑면이 똑같은 ${nameOf('pyramid', n)}을 꼭 맞게 붙여서 지붕이 뾰족한 입체도형을 만들었어요. ${f === 0 ? `이 입체도형의 ${wk(w)} 몇 개인가요?` : '이 입체도형의 꼭짓점, 면, 모서리의 수를 모두 더하면 몇 개인가요?'}`,
        answer: NA(want, '개'),
        patterns: P([{ value: f === 0 ? cnt('prism', w, n) + cnt('pyramid', w, n) : (6 * n + 2) + (4 * n + 2), cause: 'concept', msg: '붙인 면과 그 둘레는 두 번 세면 안 돼요.' }], want),
        hints: ['붙인 면(각기둥의 윗면 = 각뿔의 밑면)은 겉에서 보이지 않아요.', `꼭짓점: 각기둥 ${2 * n}개 + 각뿔의 꼭짓점 1개 = ${V}개, 면: 아래 밑면 1 + 옆면 ${n} + 지붕 ${n} = ${Fc}개`, `모서리: 각기둥 ${3 * n}개 + 지붕의 옆 모서리 ${n}개 = ${E}개${f === 0 ? '' : ` → 합: ${want}개`}`],
        solution: f === 0 ? [`꼭짓점: ${2 * n} + 1 = ${V}(개)`, `면: 1 + ${n} + ${n} = ${Fc}(개)`, `모서리: ${3 * n} + ${n} = ${E}(개)`] : [`꼭짓점: ${2 * n} + 1 = ${V}(개)`, `면: 1 + ${n} + ${n} = ${Fc}(개)`, `모서리: ${3 * n} + ${n} = ${E}(개)`, `합: ${V} + ${Fc} + ${E} = ${want}(개)`],
        key: `u2s5-top-house|${f}|${n}|${w}`,
        data: { want },
      };
    },
  });

  M5.addTemplates([
    s1edge, s1hsum, s1true, s1all,
    vfeTpl('u2s2', 'prism'), exprTpl('u2s2', 'prism'), rangeTpl('u2s2', 'prism'), totalTpl('u2s2', 'prism'), mostTpl('u2s2', 'prism'),
    s3why, s3edges, s3back, s3wide, s3paint,
    s4cut, s4paper, s4dsum, s4tri, s4rest,
    s5side, s5true, s5equi, s5area, s5vert,
    vfeTpl('u2s6', 'pyramid'), exprTpl('u2s6', 'pyramid'), rangeTpl('u2s6', 'pyramid'), totalTpl('u2s6', 'pyramid'), mostTpl('u2s6', 'pyramid'),
    t1wire, t1side, t1stack,
    sumTop('u2s2', 'prism'), twoTop('u2s2', 'prism'), cutTop('u2s2', 'prism'), t2match,
    t3box, t3strip, t3left,
    t4lines, t4paper, t4iso,
    t5wire, t5frustum, t5faces, t5house,
    sumTop('u2s6', 'pyramid'), twoTop('u2s6', 'pyramid'), cutTop('u2s6', 'pyramid'),
  ]);
})();
