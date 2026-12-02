// 6학년 1학기 2단원 🧩 사고력 몇 가지 + 🏔️ 최상위 (각기둥과 각뿔)
//   최상위: 대표 문제 → 변형 3문제 (build의 v: 0 = 대표, 1~3 = 변형). 풀이는 "식 = 값" 꼴 (🧭 같이 풀기)
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const T = M5.text, S = M5.solid, U = M5.u2;
  const j = T.j;
  const form = M5.topForm;
  const top = (o) => Object.assign({ unit: 2, style: 'A', levels: [4, 4], tier: 'top' }, o);
  const think = (o) => Object.assign({ unit: 2, style: 'B', levels: [1, 4] }, o);
  const cm = (v) => `${v} cm`;
  const nameOf = U.nameOf, cnt = U.cnt, WHAT = U.WHAT, POLY = U.POLY;
  const notAns = (ans) => (pt) => Number(pt.value) > 0 && Number(pt.value) !== Number(ans);
  const num = (v, unit) => ({ type: 'num', value: String(v), unit });

  // ---------------------------------------------------------------- 🧩 사고력
  // 각기둥과 각뿔의 같은 점·다른 점
  const tCompare = think({
    id: 'u2s5-compare', sub: 'u2s5', styleName: '같은 점과 다른 점',
    build(r) {
      const n = r.int(3, 6);
      const same = r.chance(0.5);
      const SAME = [`밑면의 모양이 ${POLY[n]}으로 같아요.`.replace('삼각형으로', '삼각형으로'), `밑면의 변의 수가 ${n}개로 같아요.`, `옆면의 수가 ${n}개로 같아요.`];
      const DIFF = ['각기둥은 밑면이 2개, 각뿔은 밑면이 1개예요.', '각기둥의 옆면은 직사각형, 각뿔의 옆면은 삼각형이에요.', `꼭짓점의 수가 각기둥은 ${2 * n}개, 각뿔은 ${n + 1}개예요.`];
      const FALSE_SAME = ['밑면의 수가 같아요.', '옆면의 모양이 같아요.', '꼭짓점의 수가 같아요.', '모서리의 수가 같아요.'];
      const FALSE_DIFF = [`밑면의 모양이 서로 달라요.`, '옆면의 수가 서로 달라요.', '두 입체도형 모두 밑면과 옆면이 수직으로 만나요.'];
      const right = r.pick(same ? SAME : DIFF);
      const wrongs = r.sample(same ? FALSE_SAME : FALSE_DIFF, 3);
      const opts = [{ text: right, correct: true }, ...wrongs.map((t) => ({ text: t, correct: false, pattern: { cause: 'concept', msg: same ? '두 입체도형에서 직접 세어 비교해 봐요. 이건 서로 달라요.' : '두 입체도형을 다시 비교해 봐요. 이 설명은 틀렸어요.' } }))];
      const fig = S.SHAPES.prism(n).fig, fig2 = S.SHAPES.pyramid(n).fig;
      // 두 그림을 나란히
      const shift = (f, dx) => ({ ...f, polys: f.polys.map((p) => ({ ...p, pts: p.pts.map(([x, y]) => [x + dx, y]) })), segs: f.segs.map((sg) => ({ ...sg, a: [sg.a[0] + dx, sg.a[1]], b: [sg.b[0] + dx, sg.b[1]] })) });
      const both = { type: 'geo', polys: [...fig.polys, ...shift(fig2, 3).polys], segs: [...fig.segs, ...shift(fig2, 3).segs], texts: [{ p: [0, 0.75], t: nameOf('prism', n) }, { p: [3, 0.75], t: nameOf('pyramid', n) }], scale: 40, pad: 0.4, title: '각기둥과 각뿔' };
      return {
        text: `${nameOf('prism', n)}과 ${nameOf('pyramid', n)}을 비교했어요. ${same ? '같은 점' : '다른 점'}을 바르게 말한 것을 고르세요.`.replace(`${nameOf('prism', n)}과`, `${j(nameOf('prism', n), '와/과')}`),
        figure: both,
        answer: { type: 'choice', options: opts },
        hints: ['각기둥: 밑면 2개, 옆면은 직사각형 / 각뿔: 밑면 1개, 옆면은 삼각형', `두 입체도형의 밑면은 모두 ${POLY[n]}이에요.`, `바른 설명: ${right}`],
        solution: [`각기둥: 밑면 2개(${POLY[n]}), 옆면 ${n}개(직사각형), 꼭짓점 ${2 * n}개`, `각뿔: 밑면 1개(${POLY[n]}), 옆면 ${n}개(삼각형), 꼭짓점 ${n + 1}개`, `바른 설명: ${right}`],
        key: `u2s5-compare|${n}|${same}|${right}`,
        data: { right },
      };
    },
    verify(p) { return p.answer.options[p.answer.value].text === p.data.right; },
  });

  // 사각기둥 전개도 바르게 그린 것 고르기 (옆면의 가로가 밑면의 변과 맞는지)
  const tCheck = think({
    id: 'u2s4-check', sub: 'u2s4', styleName: '바르게 그린 전개도',
    build(r) {
      let a = r.int(2, 5), b = r.int(2, 5); if (a === b) b = a + 2;
      const H = r.int(3, 6);
      const u = 0.32;
      // 밑면은 언제나 가로 a, 세로 b인 직사각형으로 그리고, 옆면 띠만 바꿔서 틀린 보기를 만들어요
      const draw = (strip, base, H2) => {
        const N = S.net({ sides: strip, baseSides: base, angles: S.regAngles(4), H: H2, k: 0, m: 0, u: 0.42 });
        // 길이 표시: 옆면의 가로(아래), 옆면의 세로, 윗밑면의 세로
        const lab = [];
        for (let i = 0; i < 4; i++) { const pp = N.polys[i].pts; lab.push({ a: pp[3], b: pp[2], t: String(strip[i]), c: [pp[3][0], -5] }); }
        const p0 = N.polys[3].pts; lab.push({ a: p0[1], b: p0[2], t: String(H2), c: [-5, p0[1][1]] });
        const tp = N.polys[4].pts; lab.push({ a: tp[1], b: tp[2], t: String(base[1]), c: [-5, tp[1][1]] });
        N.fig.sides = lab;
        N.fig.scale = 30;
        return N.fig;
      };
      const good = draw([a, b, a, b], [a, b, a, b], H);
      const opts = r.shuffle([
        { key: 'good', figure: good, text: '바르게 그렸어요', correct: true },
        { key: 'order', figure: draw([a, a, b, b], [a, b, a, b], H), text: '옆면 순서', correct: false, pattern: { cause: 'concept', msg: `옆면의 가로는 밑면의 변을 차례로 따라가야 해요: ${a}, ${b}, ${a}, ${b} cm. 접었을 때 맞닿는 선분의 길이가 달라요.` } },
        { key: 'height', figure: draw([a, b, a, b], [a, b, a, b], H + 2), text: '옆면 세로', correct: false, pattern: { cause: 'concept', msg: `옆면의 세로는 각기둥의 높이 ${H} cm와 같아야 해요.` } },
        { key: 'width', figure: draw([b, a, b, a], [a, b, a, b], H), text: '밑면 붙인 곳', correct: false, pattern: { cause: 'concept', msg: '밑면이 붙은 옆면의 가로가 밑면의 변과 길이가 달라요. 맞닿는 선분의 길이가 같아야 해요.' } },
      ]);
      return {
        text: `밑면이 가로 ${cm(a)}, 세로 ${cm(b)}인 직사각형이고 높이가 ${cm(H)}인 사각기둥의 전개도를 바르게 그린 것을 고르세요. (그림의 수는 길이(cm)예요.)`,
        answer: { type: 'choice', options: opts },
        keepOrder: true,
        hints: ['옆면의 세로는 높이와 같아요. 옆면의 가로는 밑면의 변을 차례로 따라가요.', `옆면의 가로: ${a}, ${b}, ${a}, ${b} cm (번갈아), 세로: ${H} cm`, '밑면은 같은 길이의 옆면의 가로에 붙어야 해요.'],
        solution: [`옆면의 가로가 ${a}, ${b}, ${a}, ${b} cm로 번갈아 있고, 세로가 ${H} cm이고, 밑면이 같은 길이의 변에 붙은 것이 바른 전개도예요.`],
        key: `u2s4-check|${a}|${b}|${H}`,
        data: {},
      };
    },
    verify(p) { return p.answer.options[p.answer.value].key === 'good'; },
  });

  // ---------------------------------------------------------------- 🏔️ 최상위
  // u2s1: 높이 구하기 (눕혀 놓은 각기둥, 각뿔)
  const tHeight = top({
    id: 'u2s1-top-height', sub: 'u2s1', styleName: '최상위: 각기둥과 각뿔의 높이',
    build(r, lv, v) {
      const f = form(r, v, 3);
      const P = U.lyingTri(r);
      if (f === 0 || f === 1) {
        const n = r.int(3, 6), h = r.int(4, 18), e = h + r.int(1, 4), b = r.int(4, 12);
        if (h === P.L || [P.a, P.b, P.c].includes(h) || b === e || b === h) return null;
        const ans = f === 0 ? Math.abs(P.L - h) : P.L + h;
        // 두 그림을 나란히
        const g2 = U.pyrHeightFig(n, e, b, h);
        const dx = 8.8;
        const sh = (p) => [p[0] + dx, p[1]];
        const fig = { type: 'geo', polys: [...P.fig.polys, ...g2.polys.map((p) => ({ ...p, pts: p.pts.map(sh) }))], segs: [...P.fig.segs, ...g2.segs.map((sg) => ({ ...sg, a: sh(sg.a), b: sh(sg.b) }))], sides: [...P.fig.sides, ...g2.sides.map((s2) => ({ ...s2, a: sh(s2.a), b: sh(s2.b), c: sh(s2.c) }))], angles: [...P.fig.angles, ...g2.angles.map((q) => ({ ...q, v: sh(q.v), a: sh(q.a), b: sh(q.b) }))], scale: 32, pad: 1.3, title: '각기둥과 각뿔' };
        return {
          text: `각기둥의 높이와 각뿔의 높이의 ${f === 0 ? '차' : '합'}는 몇 cm인가요?`,
          figure: fig,
          answer: num(ans, 'cm'),
          patterns: [{ value: String(f === 0 ? Math.abs(P.a - h) : P.a + h), cause: 'concept', msg: '눕혀 놓은 각기둥은 세로로 선 변이 높이가 아니에요. 두 밑면 사이의 거리가 높이예요.' }, { value: String(f === 0 ? Math.abs(P.L - e) : P.L + e), cause: 'concept', msg: '각뿔의 비스듬한 모서리는 높이가 아니에요. 꼭짓점에서 밑면에 수직인 선분이 높이예요.' }].filter(notAns(ans)),
          hints: ['각기둥의 높이: 두 밑면 사이의 거리. 눕혀 놓았으니 앞뒤의 삼각형이 밑면이에요.', '각뿔의 높이: 꼭짓점에서 밑면에 수직인 선분(직각 표시가 있는 점선)의 길이', `각기둥 ${P.L} cm, 각뿔 ${h} cm → ${f === 0 ? `${Math.max(P.L, h)} - ${Math.min(P.L, h)}` : `${P.L} + ${h}`} = ${ans}(cm)`],
          solution: [`각기둥의 높이: ${P.L} cm`, `각뿔의 높이: ${h} cm`, `${f === 0 ? '차' : '합'}: ${f === 0 ? `${Math.max(P.L, h)} - ${Math.min(P.L, h)}` : `${P.L} + ${h}`} = ${ans}(cm)`],
          key: `u2s1-top-height|${f}|${P.a}|${P.b}|${P.L}|${n}|${h}|${e}`,
          data: { f, L: P.L, h },
        };
      }
      const ans = (P.a + P.b + P.c) * P.L;
      return {
        text: '눕혀 놓은 삼각기둥이에요. 옆면 3개의 넓이의 합은 몇 cm²인가요?',
        figure: P.fig,
        answer: num(ans, 'cm²'),
        patterns: [{ value: String((P.a + P.b + P.c) * P.a), cause: 'concept', msg: '옆면의 세로는 각기둥의 높이(두 밑면 사이의 거리)예요.' }, { value: String(P.b * P.L), cause: 'condition', msg: '옆면은 3개예요. 모두 더해요.' }].filter(notAns(ans)),
        hints: ['옆면은 직사각형 3개예요. 가로는 밑면(삼각형)의 세 변, 세로는 각기둥의 높이예요.', `높이: ${P.L} cm, 밑면의 둘레: ${P.a} + ${P.b} + ${P.c} = ${P.a + P.b + P.c}(cm)`, `${P.a + P.b + P.c} × ${P.L} = ${ans}(cm²)`],
        solution: [`각기둥의 높이: ${P.L} cm`, `밑면의 둘레: ${P.a} + ${P.b} + ${P.c} = ${P.a + P.b + P.c}(cm)`, `옆면의 넓이의 합: ${P.a + P.b + P.c} × ${P.L} = ${ans}(cm²)`],
        key: `u2s1-top-height|2|${P.a}|${P.b}|${P.L}`,
        data: { f, L: P.L, a: P.a, b: P.b, c: P.c },
      };
    },
    verify(p) {
      const d = p.data, x = Number(p.answer.value);
      if (d.f === 2) return x === (d.a + d.b + d.c) * d.L;
      return x === (d.f === 0 ? Math.abs(d.L - d.h) : d.L + d.h);
    },
  });

  // u2s1: 밑면이 같은 각기둥과 각뿔 비교
  const tPair = top({
    id: 'u2s1-top-pair', sub: 'u2s1', styleName: '최상위: 밑면이 같은 각기둥과 각뿔',
    build(r, lv, v) {
      const f = form(r, v, 3);
      const n = r.int(3, 12);
      if (f === 0) {
        const w = r.pick(['v', 'f', 'e']);
        const ans = cnt('prism', w, n) - cnt('pyramid', w, n);
        if (ans <= 0) return null;
        return {
          text: `밑면의 모양이 같은 ${nameOf('prism', n)}과 ${nameOf('pyramid', n)}이 있어요. 두 입체도형의 ${WHAT[w]}의 수의 차는 몇 개인가요?`.replace(`${nameOf('prism', n)}과`, j(nameOf('prism', n), '와/과')),
          answer: num(ans, '개'),
          patterns: [{ value: String(cnt('prism', w, n) + cnt('pyramid', w, n)), cause: 'condition', msg: '합이 아니라 차를 구해요.' }].filter(notAns(ans)),
          hints: [`각기둥의 ${WHAT[w]}의 수 = ${U.FORMULA.prism[w]}, 각뿔은 ${U.FORMULA.pyramid[w]}`, `${nameOf('prism', n)}: ${cnt('prism', w, n)}개, ${nameOf('pyramid', n)}: ${cnt('pyramid', w, n)}개`, `${cnt('prism', w, n)} - ${cnt('pyramid', w, n)} = ${ans}(개)`],
          solution: [`${nameOf('prism', n)}의 ${WHAT[w]}: ${cnt('prism', w, n)}개`, `${nameOf('pyramid', n)}의 ${WHAT[w]}: ${cnt('pyramid', w, n)}개`, `차: ${cnt('prism', w, n)} - ${cnt('pyramid', w, n)} = ${ans}(개)`],
          key: `u2s1-top-pair|0|${n}|${w}`,
          data: { f, n, w },
        };
      }
      if (f === 1) {
        const D = n - 1; // 꼭짓점 수의 차 = 2n - (n+1)
        return {
          text: `밑면의 모양이 같은 각기둥과 각뿔이 있어요. 각기둥의 꼭짓점의 수가 각뿔의 꼭짓점의 수보다 ${D}개 더 많아요. 밑면의 변은 몇 개인가요?`,
          answer: num(n, '개'),
          patterns: [{ value: String(D), cause: 'concept', msg: '꼭짓점의 수의 차가 곧 변의 수는 아니에요. (■ × 2) - (■ + 1) = ■ - 1이에요.' }, { value: String(D + 2), cause: 'calc', msg: '(■ × 2) - (■ + 1) = ■ - 1이에요. 1을 더해요.' }].filter(notAns(n)),
          hints: ['밑면의 변의 수를 ■라 하면 각기둥의 꼭짓점: ■ × 2, 각뿔의 꼭짓점: ■ + 1', '차: (■ × 2) - (■ + 1) = ■ - 1', `■ - 1 = ${D} → ■ = ${D} + 1 = ${n}`],
          solution: ['차: (■ × 2) - (■ + 1) = ■ - 1', `■ = ${D} + 1 = ${n}`],
          key: `u2s1-top-pair|1|${n}`,
          data: { f, n },
        };
      }
      const ans = cnt('prism', 'e', n) + cnt('pyramid', 'e', n);
      return {
        text: `밑면이 ${POLY[n] || `${S.nm(n)}각형`}인 각기둥과 각뿔이 있어요. 두 입체도형의 모서리의 수를 모두 더하면 몇 개인가요?`,
        answer: num(ans, '개'),
        patterns: [{ value: String(6 * n), cause: 'concept', msg: '각뿔의 모서리는 ■ × 3이 아니라 ■ × 2예요.' }, { value: String(4 * n), cause: 'concept', msg: '각기둥의 모서리는 ■ × 3이에요.' }].filter(notAns(ans)),
        hints: [`밑면의 변의 수: ${n}개`, `각기둥의 모서리: ${n} × 3 = ${3 * n}, 각뿔의 모서리: ${n} × 2 = ${2 * n}`, `${3 * n} + ${2 * n} = ${ans}(개)`],
        solution: [`각기둥의 모서리: ${n} × 3 = ${3 * n}(개)`, `각뿔의 모서리: ${n} × 2 = ${2 * n}(개)`, `합: ${3 * n} + ${2 * n} = ${ans}(개)`],
        key: `u2s1-top-pair|2|${n}`,
        data: { f, n },
      };
    },
    verify(p) {
      const d = p.data, x = Number(p.answer.value);
      if (d.f === 0) return x === cnt('prism', d.w, d.n) - cnt('pyramid', d.w, d.n);
      if (d.f === 1) return 2 * x - (x + 1) === d.n - 1;
      return x === 5 * d.n;
    },
  });

  // u2s2: 구성 요소의 수 거꾸로
  const tCount = top({
    id: 'u2s2-top-count', sub: 'u2s2', styleName: '최상위: 수로 각기둥 찾기',
    build(r, lv, v) {
      const f = form(r, v, 3);
      const n = r.int(4, 12);
      if (f === 0) {
        const V = 2 * n, ans = 3 * n;
        return {
          text: `꼭짓점이 ${V}개인 각기둥이 있어요. 이 각기둥의 모서리는 몇 개인가요?`,
          answer: num(ans, '개'),
          patterns: [{ value: String(3 * V), cause: 'concept', msg: '꼭짓점의 수에 3을 곱하면 안 돼요. 먼저 밑면의 변의 수를 구해요.' }, { value: String(V), cause: 'concept', msg: '꼭짓점의 수와 모서리의 수는 달라요.' }].filter(notAns(ans)),
          hints: ['먼저 한 밑면의 변의 수를 구해요. (꼭짓점의 수) = (한 밑면의 변의 수) × 2', `한 밑면의 변의 수: ${V} ÷ 2 = ${n}`, `모서리: ${n} × 3 = ${ans}(개)`],
          solution: [`한 밑면의 변의 수: ${V} ÷ 2 = ${n}`, `모서리의 수: ${n} × 3 = ${ans}(개)`],
          key: `u2s2-top-count|0|${n}`,
          data: { f, n },
        };
      }
      if (f === 1) {
        const Sm = (n + 2) + 3 * n, ans = 2 * n;
        return {
          text: `면의 수와 모서리의 수의 합이 ${Sm}개인 각기둥이 있어요. 이 각기둥의 꼭짓점은 몇 개인가요?`,
          answer: num(ans, '개'),
          patterns: [{ value: String(n), cause: 'condition', msg: '한 밑면의 변의 수를 구했어요. 꼭짓점의 수까지 구해요.' }, { value: String(Sm - ans), cause: 'concept', msg: '합에서 빼는 방법이 아니라, 밑면의 변의 수 ■로 식을 세워요.' }].filter(notAns(ans)),
          hints: ['한 밑면의 변의 수를 ■라 하면 면: ■ + 2, 모서리: ■ × 3', `(■ + 2) + (■ × 3) = ■ × 4 + 2 = ${Sm} → ■ × 4 = ${Sm - 2}`, `■ = ${(Sm - 2)} ÷ 4 = ${n} → 꼭짓점: ${n} × 2 = ${ans}(개)`],
          solution: [`■ × 4 + 2 = ${Sm} → ■ × 4 = ${Sm - 2}`, `한 밑면의 변의 수: ${Sm - 2} ÷ 4 = ${n}`, `꼭짓점의 수: ${n} × 2 = ${ans}(개)`],
          key: `u2s2-top-count|1|${n}`,
          data: { f, n },
        };
      }
      // 면이 F개인 각기둥과 꼭짓점의 수가 같은 각뿔의 이름
      const F = n + 2, V = 2 * n, m = V - 1;
      const opts = [m, n, V, m + 2].filter((x, i, a) => a.indexOf(x) === i && x >= 3).slice(0, 4).map((x) => ({ text: nameOf('pyramid', x), correct: x === m, ...(x === m ? {} : { pattern: { cause: 'concept', msg: x === n ? '각기둥과 같은 밑면의 각뿔이 아니에요. 꼭짓점의 수가 같은 각뿔을 찾아요.' : x === V ? '각뿔의 꼭짓점 수는 (밑면의 변의 수) + 1이에요. 1을 빼야 해요.' : '꼭짓점의 수를 다시 계산해 봐요.' } }) }));
      if (opts.length < 3) return null;
      return {
        text: `면이 ${F}개인 각기둥이 있어요. 이 각기둥과 꼭짓점의 수가 같은 각뿔의 이름을 고르세요.`,
        answer: { type: 'choice', options: r.shuffle(opts) },
        hints: ['먼저 각기둥의 밑면의 변의 수를 구해요. (면의 수) = ■ + 2', `각기둥: ${F} - 2 = ${n} → 꼭짓점 ${n} × 2 = ${V}개`, `각뿔: (밑면의 변의 수) + 1 = ${V} → 밑면의 변 ${m}개 → ${nameOf('pyramid', m)}`],
        solution: [`각기둥의 한 밑면의 변의 수: ${F} - 2 = ${n}`, `각기둥의 꼭짓점: ${n} × 2 = ${V}`, `각뿔의 밑면의 변의 수: ${V} - 1 = ${m}`, `각뿔의 이름: ${nameOf('pyramid', m)}`],
        key: `u2s2-top-count|2|${n}`,
        data: { f, n, ans: nameOf('pyramid', m) },
      };
    },
    verify(p) {
      const d = p.data;
      if (d.f === 0) return Number(p.answer.value) === 3 * d.n;
      if (d.f === 1) return Number(p.answer.value) === 2 * d.n;
      return p.answer.options[p.answer.value].text === d.ans;
    },
  });

  // u2s2: 모서리의 길이의 합
  const tEdge = top({
    id: 'u2s2-top-edgesum', sub: 'u2s2', styleName: '최상위: 모서리의 길이의 합',
    build(r, lv, v) {
      const f = form(r, v, 3);
      const n = r.int(3, 8), a = r.int(2, 12), H = r.int(3, 20);
      if (a === H) return null;
      const total = n * (2 * a + H);
      if (f === 0) {
        return {
          text: `밑면이 한 변의 길이가 ${cm(a)}인 정${POLY[n]}이고 높이가 ${cm(H)}인 ${nameOf('prism', n)}의 모든 모서리의 길이의 합은 몇 cm인가요?`,
          answer: num(total, 'cm'),
          patterns: [{ value: String(n * (a + H)), cause: 'concept', msg: '밑면은 2개라서 밑면의 변은 위아래에 모두 있어요.' }, { value: String(3 * n * a), cause: 'concept', msg: '높이와 같은 모서리는 밑면의 변과 길이가 달라요.' }].filter(notAns(total)),
          hints: [`밑면의 변: ${2 * n}개, 높이와 같은 모서리: ${n}개`, `${a} × ${2 * n} = ${2 * n * a}, ${H} × ${n} = ${n * H}`, `${2 * n * a} + ${n * H} = ${total}(cm)`],
          solution: [`밑면의 변 ${2 * n}개: ${a} × ${2 * n} = ${2 * n * a}(cm)`, `높이와 같은 모서리 ${n}개: ${H} × ${n} = ${n * H}(cm)`, `합: ${2 * n * a} + ${n * H} = ${total}(cm)`],
          key: `u2s2-top-edgesum|0|${n}|${a}|${H}`,
          data: { f, n, a, H },
        };
      }
      if (f === 1) {
        return {
          text: `밑면이 한 변의 길이가 ${cm(a)}인 정${POLY[n]}인 ${nameOf('prism', n)}의 모든 모서리의 길이의 합이 ${cm(total)}예요. 이 각기둥의 높이는 몇 cm인가요?`.replace(`${cm(total)}예요`, `${j(cm(total), '이에요/예요')}`),
          answer: num(H, 'cm'),
          patterns: [{ value: String((total - n * a) / n), cause: 'concept', msg: '밑면은 2개예요. 밑면의 변은 모두 ' + 2 * n + '개예요.' }].filter((pt) => Number.isInteger(Number(pt.value)) && notAns(H)(pt)),
          hints: ['모서리의 길이의 합 = (밑면의 변의 길이의 합) + (높이와 같은 모서리의 길이의 합)', `밑면의 변 ${2 * n}개: ${a} × ${2 * n} = ${2 * n * a} → 높이와 같은 모서리 ${n}개의 합: ${total} - ${2 * n * a} = ${n * H}`, `높이: ${n * H} ÷ ${n} = ${H}(cm)`],
          solution: [`밑면의 변의 길이의 합: ${a} × ${2 * n} = ${2 * n * a}(cm)`, `높이와 같은 모서리의 합: ${total} - ${2 * n * a} = ${n * H}(cm)`, `높이: ${n * H} ÷ ${n} = ${H}(cm)`],
          key: `u2s2-top-edgesum|1|${n}|${a}|${H}`,
          data: { f, n, a, H },
        };
      }
      // 밑면(정사각형)과 옆면(직사각형)의 그림을 보고 (발전 문제 18번처럼)
      const ans = 8 * a + 4 * H;
      const sc = 2.4 / Math.max(a, H);
      const sq = [[0, 0], [a * sc, 0], [a * sc, a * sc], [0, a * sc]];
      const rc = [[3.2, a * sc - H * sc], [3.2 + a * sc, a * sc - H * sc], [3.2 + a * sc, a * sc], [3.2, a * sc]];
      const fig = { type: 'geo', polys: [{ pts: sq, cls: 'shade' }, { pts: rc, cls: 'shade' }], segs: [...sq.map((p, i) => ({ a: p, b: sq[(i + 1) % 4], cls: 'box' })), ...rc.map((p, i) => ({ a: p, b: rc[(i + 1) % 4], cls: 'box' }))], sides: [{ a: sq[3], b: sq[2], t: cm(a), c: [a * sc / 2, 0] }, { a: sq[1], b: sq[2], t: cm(a), c: [0, a * sc / 2] }, { a: rc[3], b: rc[2], t: cm(a), c: [3.2 + a * sc / 2, 0] }, { a: rc[1], b: rc[2], t: cm(H), c: [3.2, 0] }], texts: [{ p: [a * sc / 2, a * sc + 0.9], t: '밑면' }, { p: [3.2 + a * sc / 2, a * sc + 0.9], t: '옆면' }], scale: 40, pad: 0.8, title: '밑면과 옆면' };
      return {
        text: '밑면과 옆면의 모양이 다음과 같은 각기둥의 모든 모서리의 길이의 합은 몇 cm인가요?',
        figure: fig,
        answer: num(ans, 'cm'),
        patterns: [{ value: String(4 * a + 4 * H), cause: 'concept', msg: '밑면은 2개라서 밑면의 변은 8개예요.' }, { value: String(8 * a + H), cause: 'concept', msg: '높이와 같은 모서리는 4개예요.' }, { value: String(a * a * 2 + a * H * 4), cause: 'concept', msg: '넓이가 아니라 모서리의 길이를 더해요.' }].filter(notAns(ans)),
        hints: ['밑면이 정사각형이니 사각기둥이에요. 모서리: 밑면의 변 8개 + 높이와 같은 모서리 4개', `밑면의 변: ${a} × 8 = ${8 * a}, 높이: ${H} × 4 = ${4 * H}`, `${8 * a} + ${4 * H} = ${ans}(cm)`],
        solution: ['밑면이 사각형 → 사각기둥 (모서리 12개)', `밑면의 변 8개: ${a} × 8 = ${8 * a}(cm)`, `높이와 같은 모서리 4개: ${H} × 4 = ${4 * H}(cm)`, `합: ${8 * a} + ${4 * H} = ${ans}(cm)`],
        key: `u2s2-top-edgesum|2|${a}|${H}`,
        data: { f, a, H },
      };
    },
    verify(p) {
      const d = p.data, x = Number(p.answer.value);
      if (d.f === 0) return x === d.n * (2 * d.a + d.H);
      if (d.f === 1) return d.n * (2 * d.a + x) === d.n * (2 * d.a + d.H);
      return x === 8 * d.a + 4 * d.H;
    },
  });

  // u2s3: 전개도의 둘레
  const tPerim = top({
    id: 'u2s3-top-perim', sub: 'u2s3', styleName: '최상위: 전개도의 둘레',
    build(r, lv, v) {
      const f = form(r, v, 3);
      if (f < 2) {
        const n = r.int(3, 7), a = r.int(2, 8), H = r.int(3, 12);
        if (a === H) return null;
        const k = r.int(0, n - 1), m = r.int(0, n - 1);
        const u = U.scaleFor(Array(n).fill(a), H);
        const N = S.net({ sides: Array(n).fill(a), angles: S.regAngles(n), H, k, m, u });
        const strip = N.polys.find((p) => p.face === 0).pts;
        const P = 2 * H + 4 * (n - 1) * a;
        N.fig.sides = [{ a: strip[0], b: strip[1], t: cm(a), c: [strip[0][0], strip[0][1] + 1] }, { a: strip[0], b: strip[3], t: f === 0 ? cm(H) : '□ cm', c: [strip[0][0] + 1, strip[0][1]] }];
        if (f === 0) {
          return {
            text: `밑면이 정${POLY[n]}인 ${nameOf('prism', n)}의 전개도예요. 전개도의 둘레는 몇 cm인가요?`,
            figure: N.fig,
            answer: num(P, 'cm'),
            patterns: [{ value: String(n * (2 * a + H)), cause: 'concept', msg: '모서리의 길이의 합이 아니라 전개도의 바깥 둘레를 구해요.' }, { value: String(4 * n * a + 2 * H), cause: 'calc', msg: '밑면이 옆면에 붙은 변은 둘레가 아니에요.' }].filter(notAns(P)),
            hints: ['전개도의 둘레는 바깥쪽 실선의 길이를 모두 더한 거예요.', `${a} cm인 선분: ${4 * (n - 1)}개, ${H} cm인 선분: 2개`, `${a} × ${4 * (n - 1)} + ${H} × 2 = ${P}(cm)`],
            solution: [`${a} cm인 선분: ${a} × ${4 * (n - 1)} = ${4 * (n - 1) * a}(cm)`, `${H} cm인 선분: ${H} × 2 = ${2 * H}(cm)`, `둘레: ${4 * (n - 1) * a} + ${2 * H} = ${P}(cm)`],
            key: `u2s3-top-perim|0|${n}|${a}|${H}|${k}|${m}`,
            data: { f, n, a, H },
          };
        }
        return {
          text: `밑면이 정${POLY[n]}인 ${nameOf('prism', n)}의 전개도의 둘레가 ${cm(P)}예요. □ 안에 알맞은 수를 쓰세요.`.replace(`${cm(P)}예요`, j(cm(P), '이에요/예요')),
          figure: N.fig,
          answer: num(H, 'cm'),
          patterns: [{ value: String((P - 4 * n * a) / 2), cause: 'calc', msg: '밑면이 붙은 변은 둘레가 아니에요. 둘레에 있는 ' + a + ' cm인 선분을 다시 세어요.' }].filter((pt) => Number.isInteger(Number(pt.value)) && notAns(H)(pt)),
          hints: [`둘레에는 ${a} cm인 선분이 ${4 * (n - 1)}개, □ cm인 선분이 2개 있어요.`, `${a} × ${4 * (n - 1)} = ${4 * (n - 1) * a} → □ × 2 = ${P} - ${4 * (n - 1) * a} = ${2 * H}`, `□ = ${2 * H} ÷ 2 = ${H}`],
          solution: [`${a} cm인 선분의 합: ${a} × ${4 * (n - 1)} = ${4 * (n - 1) * a}(cm)`, `□ × 2: ${P} - ${4 * (n - 1) * a} = ${2 * H}`, `□: ${2 * H} ÷ 2 = ${H}`],
          key: `u2s3-top-perim|1|${n}|${a}|${H}|${k}|${m}`,
          data: { f, n, a, H },
        };
      }
      // 밑면이 직각삼각형인 삼각기둥
      const [a, b, c] = r.pick(U.TRIPLES.slice(0, 3));
      const H = r.int(3, 9);
      if ([a, b, c].includes(H)) return null;
      const sides = r.shuffle([a, b, c]);
      const k = r.int(0, 2), m = r.int(0, 2);
      const u = U.scaleFor(sides, H);
      const N = S.net({ sides, angles: S.triAngles(...sides), H, k, m, u });
      const top = N.polys.find((p) => p.face === 'top'), cc = N.center(top.pts);
      N.fig.sides = [];
      for (let i = 0; i < 3; i++) { const p1 = top.pts[i], p2 = top.pts[(i + 1) % 3]; N.fig.sides.push({ a: p1, b: p2, t: cm(Math.round(Math.hypot(p1[0] - p2[0], p1[1] - p2[1]) / u)), c: cc }); }
      const strip = N.polys.find((p) => p.face === 0).pts;
      N.fig.sides.push({ a: strip[0], b: strip[3], t: cm(H), c: [strip[0][0] + 1, strip[0][1]] });
      const P = a + b + c;
      const ans = 2 * H + 2 * (P - sides[k]) + 2 * (P - sides[m]);
      return {
        text: '밑면이 직각삼각형인 삼각기둥의 전개도예요. 전개도의 둘레는 몇 cm인가요?',
        figure: N.fig,
        answer: num(ans, 'cm'),
        patterns: [{ value: String(2 * P + 3 * H), cause: 'concept', msg: '모서리의 길이의 합이 아니라 전개도의 바깥 둘레를 구해요.' }, { value: String(4 * P + 2 * H), cause: 'calc', msg: '밑면이 옆면에 붙은 변은 둘레가 아니에요.' }].filter(notAns(ans)),
        hints: ['둘레 = 옆면 띠의 양 끝(높이 2개) + 띠의 위아래에서 밑면이 붙지 않은 변 + 두 밑면에서 붙지 않은 변', `옆면 띠의 위: ${P} - ${sides[k]} = ${P - sides[k]}, 아래: ${P} - ${sides[m]} = ${P - sides[m]} (밑면의 붙지 않은 변도 같은 길이씩)`, `${H} × 2 + ${P - sides[k]} × 2 + ${P - sides[m]} × 2 = ${ans}(cm)`],
        solution: [`높이 2개: ${H} × 2 = ${2 * H}(cm)`, `위쪽(띠의 윗변 + 윗밑면): ${P - sides[k]} × 2 = ${2 * (P - sides[k])}(cm)`, `아래쪽(띠의 아랫변 + 아랫밑면): ${P - sides[m]} × 2 = ${2 * (P - sides[m])}(cm)`, `둘레: ${2 * H} + ${2 * (P - sides[k])} + ${2 * (P - sides[m])} = ${ans}(cm)`],
        key: `u2s3-top-perim|2|${sides.join(',')}|${H}|${k}|${m}`,
        data: { f, sides, H, k, m },
      };
    },
    verify(p) {
      const d = p.data, x = Number(p.answer.value);
      if (d.f === 0) return x === 2 * d.H + 4 * (d.n - 1) * d.a;
      if (d.f === 1) return x === d.H;
      const P = d.sides.reduce((s2, y) => s2 + y, 0);
      // 전개도의 둘레 = 2 × (자른 모서리의 길이의 합): 옆 모서리 1개 + 위 밑면의 변 2개 + 아래 밑면의 변 2개
      return x === 2 * (d.H + (P - d.sides[d.k]) + (P - d.sides[d.m]));
    },
  });

  // u2s3: 전개도의 넓이
  const tArea = top({
    id: 'u2s3-top-area', sub: 'u2s3', styleName: '최상위: 전개도에서 넓이 구하기',
    build(r, lv, v) {
      const f = form(r, v, 3);
      if (f === 2) {
        // 정육각기둥: 옆면 3개를 이어 색칠
        const a = r.int(2, 6), H = r.int(3, 10), q = r.int(2, 4);
        if (a === H) return null;
        const n = 6;
        const k = r.int(0, 5), m = r.int(0, 5);
        const st = r.int(0, n - q);
        const u = U.scaleFor(Array(n).fill(a), H);
        const N = S.net({ sides: Array(n).fill(a), angles: S.regAngles(n), H, k, m, u, shade: Array.from({ length: q }, (_, i) => st + i) });
        const strip = N.polys.find((p) => p.face === 0).pts;
        const tp = N.polys.find((p) => p.face === 'top').pts;
        N.fig.sides = [{ a: strip[0], b: strip[3], t: cm(H), c: [strip[0][0] + 1, strip[0][1]] }, { a: tp[2], b: tp[3], t: cm(a), c: N.center(tp) }];
        const ans = q * a * H;
        return {
          text: `밑면이 정육각형인 각기둥의 전개도예요. 색칠한 부분의 넓이는 몇 cm²인가요?`,
          figure: N.fig,
          answer: num(ans, 'cm²'),
          patterns: [{ value: String(a * H), cause: 'condition', msg: `색칠한 옆면은 ${q}개예요.` }, { value: String(q * a + H), cause: 'concept', msg: '넓이는 (가로) × (세로)예요.' }].filter(notAns(ans)),
          hints: ['정육각형의 변은 모두 같아서 옆면의 가로도 모두 같아요.', `색칠한 부분: 가로 ${a} × ${q} = ${a * q}(cm), 세로 ${H} cm`, `${a * q} × ${H} = ${ans}(cm²)`],
          solution: [`색칠한 부분의 가로: ${a} × ${q} = ${a * q}(cm)`, `세로(높이): ${H} cm`, `넓이: ${a * q} × ${H} = ${ans}(cm²)`],
          key: `u2s3-top-area|2|${a}|${H}|${q}|${st}|${k}|${m}`,
          data: { f, a, H, q },
        };
      }
      const [x, y, z] = r.pick(U.TRIPLES.slice(0, 3));
      const sides = r.shuffle([x, y, z]);
      const H = r.int(3, 9);
      if (sides.includes(H)) return null;
      const k = r.int(0, 2), m = r.int(0, 2);
      const face = f === 0 ? r.pick([0, 1, 2].filter((i) => i !== k)) : null;
      const u = U.scaleFor(sides, H);
      const N = S.net({ sides, angles: S.triAngles(...sides), H, k, m, u, shade: f === 0 ? [face] : [0, 1, 2] });
      const top = N.polys.find((p) => p.face === 'top'), cc = N.center(top.pts);
      N.fig.sides = [];
      for (let i = 1; i < 3; i++) { const p1 = top.pts[i], p2 = top.pts[(i + 1) % 3]; N.fig.sides.push({ a: p1, b: p2, t: cm(Math.round(Math.hypot(p1[0] - p2[0], p1[1] - p2[1]) / u)), c: cc }); }
      const strip = N.polys.find((p) => p.face === k).pts;
      N.fig.sides.push({ a: strip[0], b: strip[1], t: cm(sides[k]), c: [strip[0][0], strip[0][1] + 1] });
      const s0 = N.polys.find((p) => p.face === 0).pts;
      N.fig.sides.push({ a: s0[0], b: s0[3], t: cm(H), c: [s0[0][0] + 1, s0[0][1]] });
      const P = x + y + z;
      const ans = f === 0 ? sides[face] * H : P * H;
      return {
        text: f === 0 ? '삼각기둥의 전개도예요. 색칠한 옆면의 넓이는 몇 cm²인가요?' : '삼각기둥의 전개도예요. 옆면 3개(색칠한 부분)의 넓이의 합은 몇 cm²인가요?',
        figure: N.fig,
        answer: num(ans, 'cm²'),
        patterns: (f === 0 ? sides.filter((s2) => s2 !== sides[face]).map((s2) => ({ value: String(s2 * H), cause: 'concept', msg: '색칠한 옆면의 가로는 접었을 때 맞닿는 밑면의 변과 같아요. 옆면은 밑면의 변을 차례로 따라 이어져요.' })) : [{ value: String(P * H + x * y), cause: 'condition', msg: '밑면은 빼고 옆면만 더해요.' }, { value: String(P + H), cause: 'concept', msg: '넓이는 (가로) × (세로)예요.' }]).filter(notAns(ans)),
        hints: ['옆면의 세로는 높이, 가로는 맞닿는 밑면의 변의 길이예요.', f === 0 ? `윗밑면이 붙은 옆면의 가로는 ${sides[k]} cm예요. 그 옆으로 밑면의 변을 차례로 따라가요: ${sides.join(', ')} cm` : `옆면의 가로를 모두 더하면 밑면의 둘레: ${x} + ${y} + ${z} = ${P}(cm)`, f === 0 ? `색칠한 옆면: ${sides[face]} × ${H} = ${ans}(cm²)` : `${P} × ${H} = ${ans}(cm²)`],
        solution: f === 0 ? [`옆면의 가로(차례로): ${sides.join(', ')} cm`, `색칠한 옆면의 가로: ${sides[face]} cm`, `넓이: ${sides[face]} × ${H} = ${ans}(cm²)`] : [`옆면의 가로의 합(밑면의 둘레): ${x} + ${y} + ${z} = ${P}(cm)`, `넓이의 합: ${P} × ${H} = ${ans}(cm²)`],
        key: `u2s3-top-area|${f}|${sides.join(',')}|${H}|${k}|${m}|${face}`,
        data: { f, sides, H, face },
      };
    },
    verify(p) {
      const d = p.data, x = Number(p.answer.value);
      if (d.f === 2) return x === d.q * d.a * d.H;
      if (d.f === 0) return x === d.sides[d.face] * d.H;
      return x === d.sides.reduce((s2, y) => s2 + y, 0) * d.H;
    },
  });

  // u2s4: 전개도를 그리는 데 필요한 종이 (6단원 겉넓이로 이어져요)
  const tPaper = top({
    id: 'u2s4-top-paper', sub: 'u2s4', styleName: '최상위: 전개도의 넓이',
    build(r, lv, v) {
      const f = form(r, v, 3);
      let a = r.int(2, 8), b = r.int(2, 8), H = r.int(2, 10);
      if (f === 1) b = a;
      if (f !== 1 && a === b) return null;
      const side = 2 * (a + b) * H, bases = 2 * a * b;
      const ans = f === 2 ? side : side + bases;
      const desc = f === 1 ? `밑면이 한 변의 길이가 ${cm(a)}인 정사각형이고 높이가 ${cm(H)}인 사각기둥` : `밑면이 가로 ${cm(a)}, 세로 ${cm(b)}인 직사각형이고 높이가 ${cm(H)}인 사각기둥`;
      return {
        text: f === 2 ? `${desc}의 전개도에서 옆면 4개의 넓이의 합은 몇 cm²인가요?` : `${desc}의 전개도를 그렸어요. 전개도의 넓이는 몇 cm²인가요?`,
        figure: S.net({ sides: [a, b, a, b], angles: S.regAngles(4), H, k: 0, m: 0, u: U.scaleFor([a, b, a, b], H), shade: f === 2 ? [0, 1, 2, 3] : [] }).fig,
        answer: num(ans, 'cm²'),
        patterns: (f === 2 ? [{ value: String(side + bases), cause: 'condition', msg: '밑면은 빼고 옆면 4개만 더해요.' }, { value: String((a + b) * H), cause: 'calc', msg: '옆면은 4개예요. 밑면의 둘레 × 높이로 구해요.' }] : [{ value: String(side), cause: 'condition', msg: '밑면 2개의 넓이도 더해요.' }, { value: String(side + a * b), cause: 'concept', msg: '밑면은 2개예요.' }]).filter(notAns(ans)),
        hints: ['전개도의 넓이 = (두 밑면의 넓이) + (옆면의 넓이)', `옆면을 이어 붙이면 가로가 밑면의 둘레 (${a} + ${b}) × 2 = ${2 * (a + b)}, 세로가 ${H}인 직사각형이에요.`, f === 2 ? `${2 * (a + b)} × ${H} = ${side}(cm²)` : `밑면 2개: ${a} × ${b} × 2 = ${bases}, 옆면: ${2 * (a + b)} × ${H} = ${side} → ${bases} + ${side} = ${ans}(cm²)`],
        solution: f === 2 ? [`밑면의 둘레: (${a} + ${b}) × 2 = ${2 * (a + b)}(cm)`, `옆면의 넓이: ${2 * (a + b)} × ${H} = ${side}(cm²)`] : [`두 밑면: ${a} × ${b} × 2 = ${bases}(cm²)`, `밑면의 둘레: (${a} + ${b}) × 2 = ${2 * (a + b)}(cm)`, `옆면: ${2 * (a + b)} × ${H} = ${side}(cm²)`, `전개도의 넓이: ${bases} + ${side} = ${ans}(cm²)`],
        key: `u2s4-top-paper|${f}|${a}|${b}|${H}`,
        data: { f, a, b, H },
      };
    },
    verify(p) { const { f, a, b, H } = p.data, side = 2 * (a + b) * H; return Number(p.answer.value) === (f === 2 ? side : side + 2 * a * b); },
  });

  // u2s5: 각뿔의 구성 요소 거꾸로
  const tPyr = top({
    id: 'u2s5-top-count', sub: 'u2s5', styleName: '최상위: 수로 각뿔 찾기',
    build(r, lv, v) {
      const f = form(r, v, 3);
      const n = r.int(4, 14);
      if (f === 0) {
        const F = n + 1, ans = 2 * n;
        return {
          text: `면이 ${F}개인 각뿔이 있어요. 이 각뿔의 모서리는 몇 개인가요?`,
          answer: num(ans, '개'),
          patterns: [{ value: String(2 * F), cause: 'concept', msg: '면의 수에 2를 곱하면 안 돼요. 먼저 밑면의 변의 수를 구해요.' }, { value: String(3 * (F - 2)), cause: 'concept', msg: '각기둥의 규칙과 헷갈렸어요. 각뿔의 면은 (밑면의 변의 수) + 1이에요.' }].filter(notAns(ans)),
          hints: ['각뿔의 (면의 수) = (밑면의 변의 수) + 1', `밑면의 변의 수: ${F} - 1 = ${n}`, `모서리: ${n} × 2 = ${ans}(개)`],
          solution: [`밑면의 변의 수: ${F} - 1 = ${n}`, `모서리의 수: ${n} × 2 = ${ans}(개)`],
          key: `u2s5-top-count|0|${n}`,
          data: { f, n },
        };
      }
      if (f === 1) {
        const E = 2 * n, ans = n + 1;
        return {
          text: `모서리가 ${E}개인 각뿔이 있어요. 이 각뿔의 꼭짓점은 몇 개인가요?`,
          answer: num(ans, '개'),
          patterns: [{ value: String(n), cause: 'condition', msg: '밑면의 변의 수를 구했어요. 꼭짓점은 각뿔의 꼭짓점까지 1개 더 있어요.' }, { value: String(E + 1), cause: 'concept', msg: '먼저 밑면의 변의 수를 구해요. (모서리의 수) = (밑면의 변의 수) × 2' }].filter(notAns(ans)),
          hints: ['각뿔의 (모서리의 수) = (밑면의 변의 수) × 2', `밑면의 변의 수: ${E} ÷ 2 = ${n}`, `꼭짓점: ${n} + 1 = ${ans}(개)`],
          solution: [`밑면의 변의 수: ${E} ÷ 2 = ${n}`, `꼭짓점의 수: ${n} + 1 = ${ans}(개)`],
          key: `u2s5-top-count|1|${n}`,
          data: { f, n },
        };
      }
      const Sm = (n + 1) + (n + 1) + 2 * n;
      const opts = [n, n - 1, n + 1, Math.floor((Sm - 2) / 6)].filter((x, i, a) => a.indexOf(x) === i && x >= 3).map((x) => ({ text: nameOf('pyramid', x), correct: x === n, ...(x === n ? {} : { pattern: { cause: 'concept', msg: `${nameOf('pyramid', x)}의 꼭짓점·면·모서리 수의 합은 ${4 * x + 2}개예요.` } }) }));
      if (opts.length < 3) return null;
      return {
        text: `꼭짓점의 수, 면의 수, 모서리의 수를 모두 더하면 ${Sm}개인 각뿔의 이름을 고르세요.`,
        answer: { type: 'choice', options: r.shuffle(opts) },
        hints: ['밑면의 변의 수를 ■라 하면 꼭짓점: ■ + 1, 면: ■ + 1, 모서리: ■ × 2', `모두 더하면 ■ × 4 + 2 = ${Sm} → ■ × 4 = ${Sm - 2}`, `■ = ${Sm - 2} ÷ 4 = ${n} → ${nameOf('pyramid', n)}`],
        solution: ['(■ + 1) + (■ + 1) + (■ × 2) = ■ × 4 + 2', `■ × 4: ${Sm} - 2 = ${Sm - 2}`, `■: ${Sm - 2} ÷ 4 = ${n} → ${nameOf('pyramid', n)}`],
        key: `u2s5-top-count|2|${n}`,
        data: { f, n, ans: nameOf('pyramid', n) },
      };
    },
    verify(p) {
      const d = p.data;
      if (d.f === 0) return Number(p.answer.value) === 2 * d.n;
      if (d.f === 1) return Number(p.answer.value) === d.n + 1;
      return p.answer.options[p.answer.value].text === d.ans;
    },
  });

  // u2s6: 각뿔의 모서리의 길이의 합
  const tPyrEdge = top({
    id: 'u2s6-top-edgesum', sub: 'u2s6', styleName: '최상위: 각뿔의 모서리의 길이',
    build(r, lv, v) {
      const f = form(r, v, 3);
      const n = r.int(3, 8), a = r.int(2, 10), b = r.int(a, a + 10);
      if (a === b) return null;
      const total = n * (a + b);
      if (f === 0) {
        return {
          text: `밑면이 한 변의 길이가 ${cm(a)}인 정${POLY[n]}이고, 옆면이 모두 밑변 ${cm(a)}, 나머지 두 변이 ${cm(b)}인 이등변삼각형인 각뿔이 있어요. 이 각뿔의 모든 모서리의 길이의 합은 몇 cm인가요?`,
          answer: num(total, 'cm'),
          patterns: [{ value: String(2 * n * a + n * b), cause: 'concept', msg: '각뿔의 밑면은 1개예요.' }, { value: String(n * a + 2 * n * b), cause: 'concept', msg: `옆면의 이등변삼각형끼리 변을 나눠 가져요. 각뿔의 꼭짓점에서 내려오는 모서리는 ${n}개예요.` }].filter(notAns(total)),
          hints: [`모서리 ${2 * n}개: 밑면의 변 ${n}개 + 각뿔의 꼭짓점에서 내려오는 모서리 ${n}개`, `${a} × ${n} = ${n * a}, ${b} × ${n} = ${n * b}`, `${n * a} + ${n * b} = ${total}(cm)`],
          solution: [`밑면의 변 ${n}개: ${a} × ${n} = ${n * a}(cm)`, `옆 모서리 ${n}개: ${b} × ${n} = ${n * b}(cm)`, `합: ${n * a} + ${n * b} = ${total}(cm)`],
          key: `u2s6-top-edgesum|0|${n}|${a}|${b}`,
          data: { f, n, a, b },
        };
      }
      if (f === 1) {
        return {
          text: `밑면이 한 변의 길이가 ${cm(a)}인 정${POLY[n]}인 각뿔이 있어요. 옆면은 모두 합동인 이등변삼각형이고, 모든 모서리의 길이의 합은 ${cm(total)}예요. 각뿔의 꼭짓점에서 내려오는 모서리 하나의 길이는 몇 cm인가요?`.replace(`${cm(total)}예요`, j(cm(total), '이에요/예요')),
          answer: num(b, 'cm'),
          patterns: [{ value: String((total - n * a) / (2 * n)), cause: 'concept', msg: `꼭짓점에서 내려오는 모서리는 ${2 * n}개가 아니라 ${n}개예요.` }].filter((pt) => Number.isInteger(Number(pt.value)) && notAns(b)(pt)),
          hints: [`밑면의 변 ${n}개의 합: ${a} × ${n} = ${n * a}`, `옆 모서리 ${n}개의 합: ${total} - ${n * a} = ${n * b}`, `하나의 길이: ${n * b} ÷ ${n} = ${b}(cm)`],
          solution: [`밑면의 변의 합: ${a} × ${n} = ${n * a}(cm)`, `옆 모서리의 합: ${total} - ${n * a} = ${n * b}(cm)`, `하나: ${n * b} ÷ ${n} = ${b}(cm)`],
          key: `u2s6-top-edgesum|1|${n}|${a}|${b}`,
          data: { f, n, a, b },
        };
      }
      const H = r.int(3, 15);
      const prism = n * (2 * a + H), pyr = n * (a + b), ans = Math.abs(prism - pyr);
      if (!ans) return null;
      return {
        text: `밑면이 한 변의 길이가 ${cm(a)}인 정${POLY[n]}인 각기둥과 각뿔이 있어요. 각기둥의 높이는 ${cm(H)}이고, 각뿔의 꼭짓점에서 내려오는 모서리는 모두 ${cm(b)}예요. 두 입체도형의 모든 모서리의 길이의 합의 차는 몇 cm인가요?`,
        answer: num(ans, 'cm'),
        patterns: [{ value: String(prism + pyr), cause: 'condition', msg: '합이 아니라 차를 구해요.' }, { value: String(Math.abs(n * (a + H) - pyr)), cause: 'concept', msg: '각기둥의 밑면은 2개예요.' }].filter(notAns(ans)),
        hints: ['각기둥: 밑면의 변 ' + 2 * n + '개 + 높이 ' + n + '개, 각뿔: 밑면의 변 ' + n + '개 + 옆 모서리 ' + n + '개', `각기둥: ${a} × ${2 * n} + ${H} × ${n} = ${prism}, 각뿔: ${a} × ${n} + ${b} × ${n} = ${pyr}`, `${Math.max(prism, pyr)} - ${Math.min(prism, pyr)} = ${ans}(cm)`],
        solution: [`각기둥: ${a} × ${2 * n} + ${H} × ${n} = ${prism}(cm)`, `각뿔: ${a} × ${n} + ${b} × ${n} = ${pyr}(cm)`, `차: ${Math.max(prism, pyr)} - ${Math.min(prism, pyr)} = ${ans}(cm)`],
        key: `u2s6-top-edgesum|2|${n}|${a}|${b}|${H}`,
        data: { f, n, a, b, H },
      };
    },
    verify(p) {
      const d = p.data, x = Number(p.answer.value);
      if (d.f === 0) return x === d.n * (d.a + d.b);
      if (d.f === 1) return x === d.b;
      return x === Math.abs(d.n * (2 * d.a + d.H) - d.n * (d.a + d.b));
    },
  });

  // u2s6: 각기둥과 각뿔을 이어서
  const tPyrCount = top({
    id: 'u2s6-top-count', sub: 'u2s6', styleName: '최상위: 각기둥과 각뿔을 이어서',
    build(r, lv, v) {
      const f = form(r, v, 3);
      const n = r.int(3, 10);
      if (f === 0) {
        // 면이 F개인 각기둥과 꼭짓점의 수가 같은 각뿔의 모서리
        const F = n + 2, V = 2 * n, m = V - 1, ans = 2 * m;
        return {
          text: `면이 ${F}개인 각기둥과 꼭짓점의 수가 같은 각뿔이 있어요. 이 각뿔의 모서리는 몇 개인가요?`,
          answer: num(ans, '개'),
          patterns: [{ value: String(2 * V), cause: 'concept', msg: '각뿔의 꼭짓점 수는 (밑면의 변의 수) + 1이에요. 먼저 밑면의 변의 수를 구해요.' }, { value: String(2 * n), cause: 'concept', msg: '각기둥과 밑면이 같은 각뿔이 아니에요. 꼭짓점의 수가 같은 각뿔이에요.' }].filter(notAns(ans)),
          hints: [`각기둥의 한 밑면의 변: ${F} - 2 = ${n} → 꼭짓점: ${n} × 2 = ${V}`, `각뿔의 밑면의 변: ${V} - 1 = ${m}`, `각뿔의 모서리: ${m} × 2 = ${ans}(개)`],
          solution: [`각기둥의 한 밑면의 변의 수: ${F} - 2 = ${n}`, `각기둥의 꼭짓점: ${n} × 2 = ${V}`, `각뿔의 밑면의 변의 수: ${V} - 1 = ${m}`, `각뿔의 모서리: ${m} × 2 = ${ans}(개)`],
          key: `u2s6-top-count|0|${n}`,
          data: { f, n },
        };
      }
      if (f === 1) {
        // 모서리가 E개인 각기둥과 밑면의 모양이 같은 각뿔의 면
        const E = 3 * n, ans = n + 1;
        return {
          text: `모서리가 ${E}개인 각기둥과 밑면의 모양이 같은 각뿔이 있어요. 이 각뿔의 면은 몇 개인가요?`,
          answer: num(ans, '개'),
          patterns: [{ value: String(n + 2), cause: 'concept', msg: '각기둥의 면의 수예요. 각뿔의 면은 (밑면의 변의 수) + 1이에요.' }, { value: String(E / 2 + 1), cause: 'concept', msg: '각기둥의 모서리는 ■ × 3이에요. 3으로 나눠요.' }].filter((pt) => Number.isInteger(Number(pt.value)) && notAns(ans)(pt)),
          hints: ['각기둥의 (모서리의 수) = (한 밑면의 변의 수) × 3', `밑면의 변의 수: ${E} ÷ 3 = ${n}`, `각뿔의 면: ${n} + 1 = ${ans}(개)`],
          solution: [`밑면의 변의 수: ${E} ÷ 3 = ${n}`, `각뿔의 면의 수: ${n} + 1 = ${ans}(개)`],
          key: `u2s6-top-count|1|${n}`,
          data: { f, n },
        };
      }
      // 각뿔의 꼭짓점의 수와 각기둥의 면의 수가 같을 때
      const m = n + 1; // 각뿔의 밑면의 변 (꼭짓점 m+1 = 각기둥 면 n+2)
      const ans = 3 * n + 2 * m;
      return {
        text: `${nameOf('pyramid', m)}의 꼭짓점의 수와 면의 수가 같은 각기둥이 있어요. 이 각기둥의 모서리의 수와 ${nameOf('pyramid', m)}의 모서리의 수의 합은 몇 개인가요?`,
        answer: num(ans, '개'),
        patterns: [{ value: String(3 * m + 2 * m), cause: 'concept', msg: '각기둥의 밑면은 각뿔과 같지 않아요. 면의 수가 같은 각기둥을 먼저 찾아요.' }].filter(notAns(ans)),
        hints: [`${nameOf('pyramid', m)}의 꼭짓점: ${m} + 1 = ${m + 1}`, `각기둥의 면: ■ + 2 = ${m + 1} → ■ = ${n} (${nameOf('prism', n)})`, `${n} × 3 + ${m} × 2 = ${3 * n} + ${2 * m} = ${ans}(개)`],
        solution: [`${nameOf('pyramid', m)}의 꼭짓점: ${m} + 1 = ${m + 1}(개)`, `각기둥의 한 밑면의 변: ${m + 1} - 2 = ${n}`, `각기둥의 모서리: ${n} × 3 = ${3 * n}(개)`, `각뿔의 모서리: ${m} × 2 = ${2 * m}(개)`, `합: ${3 * n} + ${2 * m} = ${ans}(개)`],
        key: `u2s6-top-count|2|${n}`,
        data: { f, n },
      };
    },
    verify(p) {
      const d = p.data, x = Number(p.answer.value);
      if (d.f === 0) return x === 2 * (2 * d.n - 1);
      if (d.f === 1) return x === d.n + 1;
      return x === 3 * d.n + 2 * (d.n + 1);
    },
  });

  // 이야기 문제: 정육각기둥 위에 정육각뿔 지붕을 올린 모형
  const tStory = top({
    id: 'u2s4-top-story', sub: 'u2s4', story: true, styleName: '최상위 이야기: 정자 모형 만들기',
    build(r) {
      const a = r.int(4, 10), H = r.int(10, 25), b = r.int(a + 2, a + 12);
      const ans = 12 * a + 6 * H + 6 * b;
      const price = r.pick([10, 20, 30]);
      return {
        text: `지호는 철사로 정자 모형의 뼈대를 만들려고 해요.\n• 아래는 밑면이 한 변 ${cm(a)}인 정육각형이고 높이가 ${cm(H)}인 육각기둥이에요.\n• 위에는 같은 정육각형을 밑면으로 하는 육각뿔 지붕을 올려요. 지붕의 꼭짓점에서 내려오는 모서리는 모두 ${cm(b)}예요.\n• 육각기둥과 지붕이 맞닿는 모서리는 한 번만 만들어요.\n필요한 철사는 모두 몇 cm인가요?`,
        answer: num(ans, 'cm'),
        patterns: [
          { value: String(ans + 6 * a), cause: 'condition', msg: '육각기둥의 윗면과 지붕의 밑면은 같은 모서리예요. 한 번만 세요.' },
          { value: String(6 * a + 6 * H + 6 * b), cause: 'concept', msg: '육각기둥의 아래 밑면의 모서리도 있어요. 정육각형 변은 아래 6개, 위 6개예요.' },
          { value: String(12 * a + 6 * H), cause: 'condition', msg: '지붕의 모서리도 더해요.' },
        ].filter(notAns(ans)),
        hints: ['겹치는 모서리를 빼고 하나씩 세어요: 정육각형 변(아래, 위), 기둥의 세로 모서리, 지붕의 모서리', `정육각형 변 12개: ${a} × 12 = ${12 * a}, 기둥 세로 6개: ${H} × 6 = ${6 * H}, 지붕 6개: ${b} × 6 = ${6 * b}`, `${12 * a} + ${6 * H} + ${6 * b} = ${ans}(cm)`],
        solution: [`정육각형의 변 (아래 6개 + 위 6개): ${a} × 12 = ${12 * a}(cm)`, `육각기둥의 높이와 같은 모서리 6개: ${H} × 6 = ${6 * H}(cm)`, `지붕의 모서리 6개: ${b} × 6 = ${6 * b}(cm)`, `모두: ${12 * a} + ${6 * H} + ${6 * b} = ${ans}(cm)`],
        key: `u2s4-top-story|${a}|${H}|${b}|${price}`,
        data: { a, H, b },
      };
    },
    verify(p) { const { a, H, b } = p.data; return Number(p.answer.value) === 12 * a + 6 * H + 6 * b; },
  });

  M5.addTemplates([tCompare, tCheck, tHeight, tPair, tCount, tEdge, tPerim, tArea, tPaper, tPyr, tPyrEdge, tPyrCount, tStory]);
})();
