// 6학년 1학기 2단원 각기둥과 각뿔 — 단계별 문제 종류 (📘 기본 → 응용 → 심화) + 🧩 사고력 + 🏔️ 최상위 더하기
//   tiers: [1] 기본 = 용어·한 번 세기, [2] 응용 = 비교·두 단계, [3] 심화 = 조건으로 거꾸로 찾기·길이와 넓이
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const T = M5.text, S = M5.solid, U = M5.u2, W = M5.words;
  const j = T.j;
  const nameOf = U.nameOf, cnt = U.cnt, WHAT = U.WHAT;
  const pg = (n) => U.POLY[n] || `${S.nm(n)}각형`;
  const kw = U.kindWord;
  const NA = (v, unit) => (unit ? { type: 'num', value: String(v), unit } : { type: 'num', value: String(v) });
  const vWant = (p) => Number(p.answer.value) === p.data.want;
  const A = (o) => Object.assign({ unit: 2, style: 'A', levels: [1, 4], verify: vWant }, o);
  const B = (o) => Object.assign({ unit: 2, style: 'B', levels: [1, 4] }, o);
  const TOP = (o) => Object.assign({ unit: 2, style: 'A', levels: [4, 4], tier: 'top', verify: vWant }, o);
  const form = M5.topForm;
  const cm = (v) => `${v} cm`;
  const P = (list, ans) => list.filter((pt, i, a) => Number(pt.value) > 0 && Number.isInteger(Number(pt.value)) && Number(pt.value) !== Number(ans) && a.findIndex((q) => q.value === pt.value) === i).map((pt) => Object.assign(pt, { value: String(pt.value) }));
  const fig = (kind, n) => (kind === 'prism' ? S.SHAPES.prism(Math.min(n, 8)) : S.SHAPES.pyramid(Math.min(n, 8))).fig;
  const who = (r) => r.pick(W.names);
  // 이름 고르기 보기
  function nameChoice(r, kind, n, why) {
    const ns = new Set([n]);
    for (const d of r.shuffle([-2, -1, 1, 2, 3])) if (n + d >= 3 && ns.size < 4) ns.add(n + d);
    const kinds = [...ns].sort((a, b) => a - b).map((m) => ({ text: nameOf(kind, m), correct: m === n, ...(m === n ? {} : { pattern: { cause: 'calc', msg: why(m) } }) }));
    return { type: 'choice', options: kinds };
  }
  // 정의 고르기
  const TERMS = {
    prism: [
      ['서로 평행하고 합동인 두 면', '밑면'],
      ['두 밑면과 만나는 면', '옆면'],
      ['면과 면이 만나는 선분', '모서리'],
      ['모서리와 모서리가 만나는 점', '꼭짓점'],
      ['두 밑면 사이의 거리', '높이'],
    ],
    pyramid: [
      ['밑에 놓인 면', '밑면'],
      ['밑면과 만나는 삼각형 모양의 면', '옆면'],
      ['옆면이 모두 만나는 점', '각뿔의 꼭짓점'],
      ['각뿔의 꼭짓점에서 밑면에 수직인 선분의 길이', '높이'],
      ['면과 면이 만나는 선분', '모서리'],
    ],
  };

  // ======================================================================
  // 기본 · 응용 · 심화 (각기둥: u2s1·u2s2, 각뿔: u2s5·u2s6)
  // ======================================================================
  function defineTpl(sub, kind) {
    return A({
      id: `${sub}-define`, sub, tiers: [1], styleName: '용어 알기',
      build(r) {
        const list = TERMS[kind];
        const [desc, ans] = r.pick(list);
        const words = r.shuffle(list.map((x) => x[1])).slice(0, 4);
        if (!words.includes(ans)) words[0] = ans;
        const opts = r.shuffle(words).map((w) => ({ text: w, correct: w === ans, ...(w === ans ? {} : { pattern: { cause: 'concept', msg: `'${w}': ${list.find((x) => x[1] === w)[0]}` } }) }));
        return {
          text: `${kw(kind)}에서 '${desc}'을 무엇이라고 하나요?`.replace(`${desc}'을`, `${desc}'${/[면점분]$/.test(desc) ? '을' : '를'}`),
          answer: { type: 'choice', options: opts },
          figure: fig(kind, r.int(3, 6)),
          hints: [`${kw(kind)}의 각 부분의 이름을 떠올려 봐요.`, `그림에서 '${desc}'에 해당하는 곳을 손가락으로 짚어 봐요.`, `'${desc}' → ${ans}`],
          solution: [`'${desc}' → ${ans}`],
          key: `${sub}-define|${desc}|${words.join(',')}`,
          data: { ans },
        };
      },
      verify(p) { return p.answer.options[p.answer.value].text === p.data.ans; },
    });
  }

  // 기본: 옆면의 수 / 밑면의 수
  function sideTpl(sub, kind) {
    return A({
      id: `${sub}-sides`, sub, tiers: [1], styleName: '밑면과 옆면의 수',
      build(r) {
        const n = r.int(3, 12);
        const ask = r.pick(['side', 'base', 'all']);
        const nb = kind === 'prism' ? 2 : 1;
        const want = ask === 'side' ? n : ask === 'base' ? nb : n + nb;
        const q = ask === 'side' ? '옆면은 몇 개' : ask === 'base' ? '밑면은 몇 개' : '면은 모두 몇 개';
        return {
          text: `밑면의 모양이 ${pg(n)}인 ${kw(kind)}이 있어요. 이 ${kw(kind)}의 ${q}인가요?`,
          answer: NA(want, '개'),
          patterns: P([{ value: ask === 'base' ? (nb === 2 ? 1 : 2) : ask === 'side' ? n + nb : n, cause: 'concept', msg: kind === 'prism' ? '각기둥은 밑면 2개, 옆면은 밑면의 변의 수만큼 있어요.' : '각뿔은 밑면 1개, 옆면은 밑면의 변의 수만큼 있어요.' }], want),
          hints: [`${kw(kind)}의 밑면은 ${nb}개예요.`, `옆면의 수 = 밑면의 변의 수 = ${n}`, `${q.replace(' 몇 개', '')}: ${want}개`],
          solution: [`밑면 ${nb}개, 옆면 ${n}개`, `그래서 답은 ${want}개예요.`],
          key: `${sub}-sides|${n}|${ask}`,
          data: { want },
        };
      },
    });
  }

  // 응용: 두 입체도형의 수 비교 (차)
  function diffTpl(sub, kind) {
    return A({
      id: `${sub}-diff`, sub, tiers: [2], styleName: '구성 요소의 수 비교',
      build(r) {
        const n = r.int(3, 10), m = r.int(3, 10);
        if (n === m) return null;
        const w = r.pick(['v', 'f', 'e']);
        const a = cnt(kind, w, n), b = cnt(kind, w, m);
        const want = Math.abs(a - b);
        return {
          text: `${nameOf(kind, n)}과 ${nameOf(kind, m)}의 ${WHAT[w]}의 수의 차는 몇 개인가요?`.replace(`${nameOf(kind, n)}과`, j(nameOf(kind, n), '와/과')),
          answer: NA(want, '개'),
          patterns: P([{ value: Math.abs(n - m), cause: 'concept', msg: `밑면의 변의 수의 차가 아니라 ${WHAT[w]}의 수의 차예요.` }, { value: a + b, cause: 'condition', msg: '합이 아니라 차를 구해요.' }], want),
          hints: [`${WHAT[w]}의 수 = ${U.FORMULA[kind][w]}`, `${nameOf(kind, n)}: ${a}개, ${nameOf(kind, m)}: ${b}개`, `차: ${Math.max(a, b)} - ${Math.min(a, b)} = ${want}(개)`],
          solution: [`${nameOf(kind, n)}의 ${WHAT[w]}: ${a}개`, `${nameOf(kind, m)}의 ${WHAT[w]}: ${b}개`, `차: ${Math.max(a, b)} - ${Math.min(a, b)} = ${want}(개)`],
          key: `${sub}-diff|${n}|${m}|${w}`,
          data: { want },
        };
      },
    });
  }

  // 응용: 한 꼭짓점 / 각뿔의 꼭짓점에서 만나는 것
  function meetTpl(sub, kind) {
    return A({
      id: `${sub}-meet`, sub, tiers: [2], styleName: '만나는 면과 모서리',
      build(r) {
        const n = r.int(3, 10);
        if (kind === 'pyramid') {
          const ask = r.pick(['f', 'e']);
          return {
            text: `${nameOf(kind, n)}에서 각뿔의 꼭짓점에서 만나는 ${ask === 'f' ? '면' : '모서리'}은 모두 몇 개인가요?`.replace('모서리은', '모서리는'),
            answer: NA(n, '개'),
            figure: fig(kind, n),
            patterns: P([{ value: n + 1, cause: 'concept', msg: '밑면은 각뿔의 꼭짓점과 만나지 않아요.' }, { value: 2 * n, cause: 'concept', msg: '밑면에 있는 모서리는 각뿔의 꼭짓점에서 만나지 않아요.' }], n),
            hints: ['각뿔의 꼭짓점은 옆면이 모두 만나는 점이에요.', `옆면은 ${n}개, 옆면끼리 만나는 모서리도 ${n}개예요.`, `그래서 답은 ${n}개예요.`],
            solution: [`옆면의 수 = 밑면의 변의 수 = ${n}`, `그래서 답은 ${n}개예요.`],
            key: `${sub}-meet|${n}|${ask}`,
            data: { want: n },
          };
        }
        const ask = r.pick(['perp', 'hedge']);
        if (ask === 'perp') {
          return {
            text: `${nameOf(kind, n)}에서 한 밑면과 수직으로 만나는 면은 모두 몇 개인가요?`,
            answer: NA(n, '개'),
            figure: fig(kind, n),
            patterns: P([{ value: n + 1, cause: 'concept', msg: '다른 밑면은 평행해요. 수직이 아니에요.' }, { value: 2, cause: 'concept', msg: '옆면은 모두 밑면과 수직으로 만나요.' }], n),
            hints: ['각기둥의 두 밑면은 서로 평행하고, 옆면은 밑면과 수직으로 만나요.', `옆면의 수 = 밑면의 변의 수 = ${n}`, `그래서 답은 ${n}개예요.`],
            solution: [`밑면과 수직인 면 = 옆면 = ${n}`, `그래서 답은 ${n}개예요.`],
            key: `${sub}-meet|${n}|perp`,
            data: { want: n },
          };
        }
        return {
          text: `${nameOf(kind, n)}에서 높이를 잴 수 있는 모서리(두 밑면을 잇는 모서리)는 모두 몇 개인가요?`,
          answer: NA(n, '개'),
          figure: fig(kind, n),
          patterns: P([{ value: 3 * n, cause: 'concept', msg: '모든 모서리가 아니라 옆면끼리 만나는 모서리만 세요.' }, { value: 2 * n, cause: 'concept', msg: '밑면의 모서리는 높이가 아니에요.' }], n),
          hints: ['각기둥에서 높이는 두 밑면 사이의 거리예요.', `옆면끼리 만나서 생긴 모서리의 길이가 높이와 같아요. 그 모서리는 밑면의 꼭짓점 수만큼 있어요.`, `그래서 답은 ${n}개예요.`],
          solution: [`두 밑면을 잇는 모서리 = 한 밑면의 꼭짓점 수 = ${n}`, `그래서 답은 ${n}개예요.`],
          key: `${sub}-meet|${n}|hedge`,
          data: { want: n },
        };
      },
    });
  }

  // 응용: 입체도형이 각기둥(각뿔)이 아닌 이유
  function whyNotTpl(sub, kind) {
    return A({
      id: `${sub}-whynot`, sub, tiers: [2], styleName: `${kw(kind)}이 아닌 이유`,
      build(r) {
        const n = r.int(3, 6);
        const cases = kind === 'prism'
          ? [
            { sh: S.SHAPES.pyramid(n), why: '밑면이 1개이고 옆면이 삼각형이에요.' },
            { sh: S.SHAPES.frustum(n), why: '위와 아래의 면이 평행하지만 크기가 달라서 합동이 아니에요.' },
            { sh: S.SHAPES.cylinder(), why: '밑면이 원이고 옆면이 굽은 면이에요.' },
          ]
          : [
            { sh: S.SHAPES.prism(n), why: '밑면이 2개이고 옆면이 직사각형이에요.' },
            { sh: S.SHAPES.frustum(n), why: '옆면이 삼각형이 아니라 사다리꼴이에요.' },
            { sh: S.SHAPES.cone(), why: '밑면이 원이고 옆면이 굽은 면이에요.' },
          ];
        const c = r.pick(cases);
        const others = cases.filter((x) => x !== c).map((x) => x.why);
        const fake = kind === 'prism' ? '꼭짓점이 너무 많아요.' : '모서리의 길이가 모두 달라요.';
        const opts = [{ text: c.why, correct: true }, ...others.map((t) => ({ text: t, correct: false, pattern: { cause: 'concept', msg: '그림을 다시 보세요. 이 설명은 그림의 입체도형과 맞지 않아요.' } })), { text: fake, correct: false, pattern: { cause: 'concept', msg: `${kw(kind)}인지는 개수가 아니라 밑면과 옆면의 모양으로 정해요.` } }];
        return {
          text: `그림의 입체도형이 ${kw(kind)}이 아닌 이유로 알맞은 것을 고르세요.`,
          answer: { type: 'choice', options: opts },
          figure: c.sh.fig,
          hints: [kind === 'prism' ? '각기둥: 서로 평행하고 합동인 밑면 2개 + 직사각형 옆면' : '각뿔: 다각형 밑면 1개 + 삼각형 옆면', '그림에서 밑면이 몇 개인지, 옆면이 어떤 모양인지 봐요.', c.why],
          solution: [`이유: ${c.why}`],
          key: `${sub}-whynot|${c.sh.name}`,
          data: { ans: c.why },
        };
      },
      verify(p) { return p.answer.options[p.answer.value].text === p.data.ans; },
    });
  }

  // 심화: 조건을 보고 이름 찾기
  function condTpl(sub, kind) {
    return A({
      id: `${sub}-cond`, sub, tiers: [3], styleName: '조건으로 이름 찾기',
      build(r) {
        const n = r.int(3, 15);
        const f = r.int(0, 2);
        let clue, steps;
        if (kind === 'prism') {
          if (f === 0) { clue = `꼭짓점의 수, 면의 수, 모서리의 수를 모두 더하면 ${6 * n + 2}개예요.`; steps = [`(■ × 2) + (■ + 2) + (■ × 3) = ■ × 6 + 2`, `■ × 6 + 2 = ${6 * n + 2} → ■ × 6 = ${6 * n}`, `■ = ${n}`]; }
          else if (f === 1) { clue = `모서리의 수가 꼭짓점의 수보다 ${n}개 더 많아요.`; steps = [`(■ × 3) - (■ × 2) = ■`, `■ = ${n}`, `밑면: ${pg(n)}`]; }
          else { clue = `모서리의 수와 면의 수의 차가 ${2 * n - 2}개예요.`; steps = [`(■ × 3) - (■ + 2) = ■ × 2 - 2`, `■ × 2 - 2 = ${2 * n - 2} → ■ × 2 = ${2 * n}`, `■ = ${n}`]; }
        } else {
          if (f === 0) { clue = `꼭짓점의 수, 면의 수, 모서리의 수를 모두 더하면 ${4 * n + 2}개예요.`; steps = [`(■ + 1) + (■ + 1) + (■ × 2) = ■ × 4 + 2`, `■ × 4 + 2 = ${4 * n + 2} → ■ × 4 = ${4 * n}`, `■ = ${n}`]; }
          else if (f === 1) { clue = `모서리의 수가 꼭짓점의 수보다 ${n - 1}개 더 많아요.`; steps = [`(■ × 2) - (■ + 1) = ■ - 1`, `■ - 1 = ${n - 1}`, `■ = ${n}`]; }
          else { clue = `꼭짓점의 수와 면의 수의 합이 ${2 * n + 2}개예요.`; steps = [`(■ + 1) + (■ + 1) = ■ × 2 + 2`, `■ × 2 + 2 = ${2 * n + 2} → ■ × 2 = ${2 * n}`, `■ = ${n}`]; }
        }
        if (kind === 'pyramid' && f === 1 && n < 4) return null;
        return {
          text: `다음 조건을 만족하는 ${kw(kind)}의 이름을 고르세요.\n• ${clue}`,
          answer: nameChoice(r, kind, n, (m) => `${nameOf(kind, m)}에서 조건을 계산해 보면 맞지 않아요. 밑면의 변의 수를 ■로 놓고 식을 세워요.`),
          keepOrder: true,
          hints: [`밑면의 변의 수를 ■라고 놓고 꼭짓점, 면, 모서리의 수를 ■로 나타내요.`, steps[0], `${steps.slice(1).join(' → ')} → ${nameOf(kind, n)}`],
          solution: [...steps, `이름: ${nameOf(kind, n)}`],
          key: `${sub}-cond|${f}|${n}`,
          data: { n, kind },
        };
      },
      verify(p) { return p.answer.options[p.answer.value].text === nameOf(p.data.kind, p.data.n); },
    });
  }

  // 심화: 모든 모서리의 길이가 같을 때
  function sameEdgeTpl(sub, kind) {
    return A({
      id: `${sub}-sameedge`, sub, tiers: [3], styleName: '모서리의 길이가 모두 같을 때',
      build(r) {
        const n = r.int(3, 10), a = r.int(2, 9);
        const E = cnt(kind, 'e', n), tot = E * a;
        const f = r.int(0, 1);
        if (f === 0) {
          return {
            text: `모든 모서리의 길이가 ${cm(a)}로 같은 ${kw(kind)}이 있어요. 모든 모서리의 길이의 합이 ${cm(tot)}일 때, 이 ${kw(kind)}의 꼭짓점은 몇 개인가요?`,
            answer: NA(cnt(kind, 'v', n), '개'),
            patterns: P([{ value: E, cause: 'condition', msg: '모서리의 수예요. 꼭짓점의 수를 구해요.' }, { value: n, cause: 'condition', msg: '밑면의 변의 수예요.' }], cnt(kind, 'v', n)),
            hints: ['모서리의 수부터 구해요: (모서리의 길이의 합) ÷ (한 모서리의 길이)', `모서리: ${tot} ÷ ${a} = ${E}(개) → 밑면의 변: ${E} ÷ ${kind === 'prism' ? 3 : 2} = ${n}`, `꼭짓점: ${U.FORMULA[kind].v.replace('(한 밑면의 변의 수)', n).replace('(밑면의 변의 수)', n)} = ${cnt(kind, 'v', n)}(개)`],
            solution: [`모서리의 수: ${tot} ÷ ${a} = ${E}`, `밑면의 변의 수: ${E} ÷ ${kind === 'prism' ? 3 : 2} = ${n}`, `꼭짓점의 수 = ${cnt(kind, 'v', n)}`],
            key: `${sub}-sameedge|0|${n}|${a}`,
            data: { want: cnt(kind, 'v', n) },
          };
        }
        return {
          text: `모든 모서리의 길이가 ${cm(a)}로 같은 ${nameOf(kind, n)}의 모든 모서리의 길이의 합은 몇 cm인가요?`,
          answer: NA(tot, 'cm'),
          figure: fig(kind, n),
          patterns: P([{ value: cnt(kind, 'v', n) * a, cause: 'concept', msg: '꼭짓점이 아니라 모서리의 수를 곱해요.' }, { value: n * a, cause: 'condition', msg: '밑면의 모서리만 더했어요.' }], tot),
          hints: [`모서리의 수 = ${U.FORMULA[kind].e}`, `${nameOf(kind, n)}의 모서리: ${E}개`, `${a} × ${E} = ${tot}(cm)`],
          solution: [`모서리의 수 = ${E}`, `합: ${a} × ${E} = ${tot}(cm)`],
          key: `${sub}-sameedge|1|${n}|${a}`,
          data: { want: tot },
        };
      },
    });
  }

  // 심화: 옆면 넓이의 합
  function sideAreaTpl(sub, kind) {
    return A({
      id: `${sub}-sidearea`, sub, tiers: [3], styleName: '옆면의 넓이',
      build(r) {
        const n = r.int(3, 8), a = r.int(2, 9), h = r.int(3, 12);
        const one = kind === 'prism' ? a * h : (a * h) / 2;
        if (!Number.isInteger(one)) return null;
        const tot = one * n;
        const f = r.int(0, 1);
        const desc = kind === 'prism'
          ? `밑면이 한 변의 길이가 ${cm(a)}인 정${pg(n)}이고 높이가 ${cm(h)}인 각기둥`
          : `밑면이 한 변의 길이가 ${cm(a)}인 정${pg(n)}이고, 옆면이 모두 밑변 ${cm(a)}, 높이 ${cm(h)}인 합동인 삼각형인 각뿔`;
        if (f === 0) {
          return {
            text: `${desc}이 있어요. 옆면의 넓이를 모두 더하면 몇 cm²인가요?`,
            answer: NA(tot, 'cm²'),
            patterns: P([{ value: one, cause: 'condition', msg: '옆면 한 개의 넓이예요. 옆면의 수를 곱해요.' }, { value: a * h * n, cause: 'concept', msg: '삼각형의 넓이는 (밑변) × (높이) ÷ 2예요.' }], tot),
            hints: [`옆면은 ${kind === 'prism' ? '직사각형' : '삼각형'}이고 모두 ${n}개예요.`, `옆면 하나: ${kind === 'prism' ? `${a} × ${h}` : `${a} × ${h} ÷ 2`} = ${one}(cm²)`, `${one} × ${n} = ${tot}(cm²)`],
            solution: [`옆면 하나: ${kind === 'prism' ? `${a} × ${h}` : `${a} × ${h} ÷ 2`} = ${one}(cm²)`, `옆면 ${n}개: ${one} × ${n} = ${tot}(cm²)`],
            key: `${sub}-sidearea|0|${n}|${a}|${h}`,
            data: { want: tot },
          };
        }
        // 거꾸로: 옆면 넓이의 합 → 높이
        const desc2 = kind === 'prism' ? `밑면이 한 변의 길이가 ${cm(a)}인 정${pg(n)}인 각기둥` : `밑면이 한 변의 길이가 ${cm(a)}인 정${pg(n)}이고 옆면이 모두 합동인 삼각형인 각뿔`;
        return {
          text: `${desc2}이 있어요. 옆면의 넓이를 모두 더하면 ${tot} cm²예요. ${kind === 'prism' ? '이 각기둥의 높이' : '옆면 삼각형의 높이'}는 몇 cm인가요?`,
          answer: NA(h, 'cm'),
          patterns: P([{ value: tot / a, cause: 'condition', msg: `옆면이 ${n}개예요. 먼저 옆면 하나의 넓이를 구해요.` }, { value: one / a, cause: 'concept', msg: '삼각형의 넓이는 (밑변) × (높이) ÷ 2예요.' }], h),
          hints: [`먼저 옆면 하나의 넓이를 구해요: ${tot} ÷ ${n}`, `옆면 하나: ${one} cm²`, kind === 'prism' ? `높이: ${one} ÷ ${a} = ${h}(cm)` : `높이: ${one} × 2 ÷ ${a} = ${h}(cm)`],
          solution: [`옆면 하나: ${tot} ÷ ${n} = ${one}(cm²)`, kind === 'prism' ? `높이: ${one} ÷ ${a} = ${h}(cm)` : `높이: ${one} × 2 ÷ ${a} = ${h}(cm)`],
          key: `${sub}-sidearea|1|${n}|${a}|${h}`,
          data: { want: h },
        };
      },
    });
  }

  // ======================================================================
  // 전개도 (u2s3, u2s4)
  // ======================================================================
  const s3faces = A({
    id: 'u2s3-faces', sub: 'u2s3', tiers: [1], styleName: '전개도의 면',
    build(r) {
      const n = r.int(3, 10), ask = r.pick(['side', 'all', 'base']);
      const want = ask === 'side' ? n : ask === 'all' ? n + 2 : 2;
      const q = ask === 'side' ? '직사각형 모양의 옆면은 몇 개' : ask === 'all' ? '면은 모두 몇 개' : '밑면은 몇 개';
      return {
        text: `${nameOf('prism', n)}의 전개도에서 ${q}인가요?`,
        answer: NA(want, '개'),
        patterns: P([{ value: ask === 'side' ? n + 2 : n, cause: 'concept', msg: '전개도의 면은 각기둥의 면과 같아요. 밑면 2개, 옆면은 밑면의 변의 수만큼이에요.' }, { value: 1, cause: 'concept', msg: '각기둥의 밑면은 2개예요.' }], want),
        hints: ['전개도는 각기둥을 펼친 것이라 면의 수가 같아요.', `${nameOf('prism', n)}: 밑면 2개, 옆면 ${n}개`, `그래서 답은 ${want}개예요.`],
        solution: [`밑면 2개, 옆면 ${n}개`, `그래서 답은 ${want}개예요.`],
        key: `u2s3-faces|${n}|${ask}`,
        data: { want },
      };
    },
  });

  const s3fold = A({
    id: 'u2s3-fold', sub: 'u2s3', tiers: [2], styleName: '전개도를 접으면',
    build(r) {
      const n = r.int(3, 10), w = r.pick(['v', 'e', 'f']);
      const want = cnt('prism', w, n);
      const clue = r.pick([`밑면이 ${pg(n)}`, `직사각형 모양의 옆면이 ${n}개`]);
      return {
        text: `${clue}인 전개도를 접어서 각기둥을 만들었어요. 이 각기둥의 ${WHAT[w]}은 몇 개인가요?`.replace('모서리은', '모서리는').replace('면은 몇', '면은 몇'),
        answer: NA(want, '개'),
        patterns: P([{ value: cnt('pyramid', w, n), cause: 'concept', msg: '각뿔의 수로 계산했어요. 각기둥의 식을 써요.' }, { value: n, cause: 'condition', msg: '밑면의 변의 수예요.' }], want),
        hints: [clue.includes('옆면') ? `옆면의 수 = 밑면의 변의 수 = ${n} → ${nameOf('prism', n)}` : `밑면이 ${pg(n)} → ${nameOf('prism', n)}`, `${WHAT[w]}의 수 = ${U.FORMULA.prism[w]}`, `그래서 ${WHAT[w]}은 ${want}개예요.`.replace("모서리은", "모서리는")],
        solution: [`각기둥: ${nameOf('prism', n)}`, `${WHAT[w]}의 수 = ${want}`],
        key: `u2s3-fold|${n}|${w}|${clue.length}`,
        data: { want },
      };
    },
  });

  // 심화: 옆면을 이은 큰 직사각형
  const s3strip = A({
    id: 'u2s3-strip', sub: 'u2s3', tiers: [3], styleName: '옆면을 이은 직사각형',
    build(r) {
      const n = r.int(3, 8), a = r.int(2, 9), h = r.int(3, 12);
      const f = r.int(0, 2);
      const Wd = n * a;
      if (f === 0) {
        return {
          text: `밑면이 한 변의 길이가 ${cm(a)}인 정${pg(n)}이고 높이가 ${cm(h)}인 각기둥의 전개도를 그렸어요. 옆면 ${n}개를 이어 붙이면 큰 직사각형이 돼요. 이 큰 직사각형의 둘레는 몇 cm인가요?`,
          answer: NA(2 * (Wd + h), 'cm'),
          patterns: P([{ value: Wd + h, cause: 'concept', msg: '직사각형의 둘레는 (가로 + 세로) × 2예요.' }, { value: 2 * (a + h), cause: 'condition', msg: '옆면 하나의 둘레예요.' }], 2 * (Wd + h)),
          hints: ['큰 직사각형의 가로는 밑면의 둘레, 세로는 각기둥의 높이예요.', `가로: ${a} × ${n} = ${Wd}(cm), 세로: ${h} cm`, `둘레: (${Wd} + ${h}) × 2 = ${2 * (Wd + h)}(cm)`],
          solution: [`가로: ${a} × ${n} = ${Wd}(cm)`, `둘레: (${Wd} + ${h}) × 2 = ${2 * (Wd + h)}(cm)`],
          key: `u2s3-strip|0|${n}|${a}|${h}`,
          data: { want: 2 * (Wd + h) },
        };
      }
      if (f === 1) {
        return {
          text: `밑면이 정${pg(n)}인 각기둥의 전개도에서 옆면 ${n}개를 이어 붙인 큰 직사각형의 가로가 ${cm(Wd)}, 세로가 ${cm(h)}예요. 이 각기둥의 밑면의 한 변의 길이는 몇 cm인가요?`,
          answer: NA(a, 'cm'),
          patterns: P([{ value: h, cause: 'concept', msg: '세로는 각기둥의 높이예요.' }, { value: Wd / 2, cause: 'concept', msg: `가로는 밑면의 둘레예요. 변이 ${n}개예요.` }], a),
          hints: ['옆면을 이은 직사각형의 가로 = 밑면의 둘레', `정${pg(n)}의 둘레 = (한 변) × ${n}`, `한 변: ${Wd} ÷ ${n} = ${a}(cm)`],
          solution: [`밑면의 둘레 = ${Wd}`, `한 변: ${Wd} ÷ ${n} = ${a}(cm)`],
          key: `u2s3-strip|1|${n}|${a}|${h}`,
          data: { want: a },
        };
      }
      const area = Wd * h;
      return {
        text: `밑면이 한 변의 길이가 ${cm(a)}인 정${pg(n)}인 각기둥의 전개도에서 옆면 ${n}개의 넓이의 합이 ${area} cm²예요. 이 각기둥의 높이는 몇 cm인가요?`,
        answer: NA(h, 'cm'),
        patterns: P([{ value: area / a, cause: 'condition', msg: `옆면이 ${n}개예요. 이은 직사각형의 가로는 ${a} × ${n}이에요.` }], h),
        hints: ['옆면을 모두 이으면 큰 직사각형 하나가 돼요.', `가로: ${a} × ${n} = ${Wd}(cm)`, `높이: ${area} ÷ ${Wd} = ${h}(cm)`],
        solution: [`가로: ${a} × ${n} = ${Wd}(cm)`, `높이: ${area} ÷ ${Wd} = ${h}(cm)`],
        key: `u2s3-strip|2|${n}|${a}|${h}`,
        data: { want: h },
      };
    },
  });

  // 기본: 접는 선(점선)의 수
  const s4dash = A({
    id: 'u2s4-dash', sub: 'u2s4', tiers: [1], styleName: '접는 선과 자르는 선',
    build(r) {
      const n = r.int(3, 10);
      const f = r.pick(['fold', 'cut']);
      const fold = n + 1, cut = 3 * n - (n + 1);
      const want = f === 'fold' ? fold : cut;
      return {
        text: f === 'fold'
          ? `${nameOf('prism', n)}의 전개도를 그릴 때 점선(잘리지 않은 모서리, 접는 선)은 몇 개인가요?`
          : `${nameOf('prism', n)}의 모서리를 잘라서 전개도를 만들려고 해요. 잘라야 하는 모서리는 몇 개인가요?`,
        answer: NA(want, '개'),
        patterns: P([{ value: f === 'fold' ? n + 2 : 3 * n, cause: 'concept', msg: f === 'fold' ? '면이 ' + (n + 2) + '개이면 이어 붙일 곳은 하나 적은 ' + (n + 1) + '군데예요.' : '모든 모서리를 자르면 면이 다 떨어져요. 접는 선은 남겨요.' }, { value: f === 'fold' ? cut : fold, cause: 'concept', msg: f === 'fold' ? '자르는 모서리의 수예요.' : '접는 선의 수예요.' }], want),
        hints: ['전개도는 면이 모두 이어져 있어야 해요. 면 사이를 잇는 선이 접는 선이에요.', `면 ${n + 2}개를 하나로 이으려면 접는 선 = (면의 수) - 1 = ${fold}`, f === 'fold' ? `접는 선: ${fold}개` : `자르는 모서리 = (모서리 수) - (접는 선) = ${3 * n} - ${fold} = ${cut}`],
        solution: f === 'fold' ? [`접는 선 = ${n + 2} - 1 = ${fold}`] : [`접는 선 = ${n + 2} - 1 = ${fold}`, `자르는 모서리 = ${3 * n} - ${fold} = ${cut}`],
        key: `u2s4-dash|${n}|${f}`,
        data: { want },
      };
    },
  });

  // 응용: 사각기둥 전개도의 길이
  const s4len = A({
    id: 'u2s4-len', sub: 'u2s4', tiers: [2], styleName: '전개도의 길이 구하기',
    build(r) {
      const a = r.int(2, 9), b = r.int(2, 9), h = r.int(3, 12);
      if (a === b) return null;
      const f = r.int(0, 1);
      if (f === 0) {
        const want = 2 * (a + b);
        return {
          text: `밑면이 가로 ${cm(a)}, 세로 ${cm(b)}인 직사각형이고 높이가 ${cm(h)}인 사각기둥의 전개도를 그리려고 해요. 옆면 4개를 한 줄로 이어 그리면 그 가로는 몇 cm인가요?`,
          answer: NA(want, 'cm'),
          patterns: P([{ value: a + b, cause: 'concept', msg: '옆면은 4개예요. 밑면의 둘레만큼이에요.' }, { value: 4 * h, cause: 'concept', msg: '높이는 옆면의 세로예요.' }], want),
          hints: ['옆면을 한 줄로 이으면 가로는 밑면의 둘레와 같아요.', `밑면의 둘레: (${a} + ${b}) × 2`, `= ${want}(cm)`],
          solution: [`가로 = 밑면의 둘레: (${a} + ${b}) × 2 = ${want}(cm)`],
          key: `u2s4-len|0|${a}|${b}|${h}`,
          data: { want },
        };
      }
      const want = 2 * (a * b) + 2 * (a + b) * h;
      return {
        text: `밑면이 가로 ${cm(a)}, 세로 ${cm(b)}인 직사각형이고 높이가 ${cm(h)}인 사각기둥의 전개도를 그렸어요. 전개도 전체의 넓이는 몇 cm²인가요?`,
        answer: NA(want, 'cm²'),
        patterns: P([{ value: a * b + 2 * (a + b) * h, cause: 'condition', msg: '밑면은 2개예요.' }, { value: 2 * (a + b) * h, cause: 'condition', msg: '밑면의 넓이도 더해요.' }], want),
        hints: ['전개도의 넓이 = (밑면 2개의 넓이) + (옆면 전체의 넓이)', `밑면 2개: ${a} × ${b} × 2 = ${2 * a * b}, 옆면: (${a} + ${b}) × 2 × ${h} = ${2 * (a + b) * h}`, `${2 * a * b} + ${2 * (a + b) * h} = ${want}(cm²)`],
        solution: [`밑면 2개: ${a} × ${b} × 2 = ${2 * a * b}(cm²)`, `옆면: (${a} + ${b}) × 2 × ${h} = ${2 * (a + b) * h}(cm²)`, `전개도: ${2 * a * b} + ${2 * (a + b) * h} = ${want}(cm²)`],
        key: `u2s4-len|1|${a}|${b}|${h}`,
        data: { want },
      };
    },
  });

  // 심화: 삼각기둥 전개도 (직각삼각형 밑면)
  const s4tri = A({
    id: 'u2s4-tri', sub: 'u2s4', tiers: [3], styleName: '삼각기둥의 전개도',
    build(r) {
      const [p, q, s] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]);
      const h = r.int(2, 10);
      const f = r.int(0, 1);
      const base = (p * q) / 2, side = (p + q + s) * h;
      if (f === 0) {
        const want = base * 2 + side;
        return {
          text: `밑면이 세 변의 길이가 ${p} cm, ${q} cm, ${s} cm인 직각삼각형이고 높이가 ${cm(h)}인 삼각기둥의 전개도의 넓이는 몇 cm²인가요?`,
          answer: NA(want, 'cm²'),
          patterns: P([{ value: base + side, cause: 'condition', msg: '밑면은 2개예요.' }, { value: p * q * 2 + side, cause: 'concept', msg: '직각삼각형의 넓이는 (밑변) × (높이) ÷ 2예요.' }], want),
          hints: [`직각삼각형의 넓이 = (직각을 낀 두 변의 곱) ÷ 2 = ${p} × ${q} ÷ 2`, `밑면 2개: ${base} × 2 = ${base * 2}, 옆면: (${p} + ${q} + ${s}) × ${h} = ${side}`, `${base * 2} + ${side} = ${want}(cm²)`],
          solution: [`밑면 하나: ${p} × ${q} ÷ 2 = ${base}(cm²)`, `옆면: (${p} + ${q} + ${s}) × ${h} = ${side}(cm²)`, `전개도: ${base} × 2 + ${side} = ${want}(cm²)`],
          key: `u2s4-tri|0|${p}|${h}`,
          data: { want },
        };
      }
      return {
        text: `밑면이 세 변의 길이가 ${p} cm, ${q} cm, ${s} cm인 직각삼각형인 삼각기둥의 전개도에서 옆면 3개의 넓이의 합이 ${side} cm²예요. 이 삼각기둥의 높이는 몇 cm인가요?`,
        answer: NA(h, 'cm'),
        patterns: P([{ value: side / s, cause: 'condition', msg: '옆면 3개를 이으면 가로는 세 변의 합이에요.' }], h),
        hints: ['옆면 3개를 이으면 큰 직사각형이 돼요.', `가로: ${p} + ${q} + ${s} = ${p + q + s}(cm)`, `높이: ${side} ÷ ${p + q + s} = ${h}(cm)`],
        solution: [`가로: ${p} + ${q} + ${s} = ${p + q + s}(cm)`, `높이: ${side} ÷ ${p + q + s} = ${h}(cm)`],
        key: `u2s4-tri|1|${p}|${h}`,
        data: { want: h },
      };
    },
  });

  // 심화: 전개도의 둘레를 이루는 선분
  const s4edge = A({
    id: 'u2s4-outline', sub: 'u2s4', tiers: [3], styleName: '전개도의 둘레',
    build(r) {
      const n = r.int(3, 8), a = r.int(2, 9), h = r.int(3, 12);
      // 정n각기둥, 옆면을 한 줄로 이은 띠 + 밑면 2개를 붙인 전개도: 둘레 = (4n - 4) × a + 2h
      const want = (4 * n - 4) * a + 2 * h;
      return {
        text: `밑면이 한 변의 길이가 ${cm(a)}인 정${pg(n)}이고 높이가 ${cm(h)}인 각기둥의 전개도를 옆면 ${n}개를 한 줄로 잇고, 두 밑면을 위아래 옆면에 하나씩 붙여서 그렸어요. 전개도의 둘레는 몇 cm인가요?`,
        answer: NA(want, 'cm'),
        patterns: P([{ value: 2 * (n * a + h), cause: 'condition', msg: '옆면만의 둘레예요. 밑면을 붙이면 둘레가 달라져요.' }, { value: 2 * (n * a + h) + 2 * n * a, cause: 'condition', msg: '밑면이 붙은 변은 둘레가 아니에요.' }], want),
        hints: ['둘레를 이루는 선분이 한 변 ' + a + ' cm인 것이 몇 개, 높이 ' + h + ' cm인 것이 몇 개인지 세요.', `옆면 띠의 위아래 변 ${2 * n}개 중 밑면이 붙은 2개는 빠지고, 밑면 둘의 남은 변 ${2 * (n - 1)}개가 더해져요 → ${a} cm 변: ${4 * n - 4}개`, `${a} × ${4 * n - 4} + ${h} × 2 = ${want}(cm)`],
        solution: [`${a} cm인 변: ${2 * n} - 2 + ${2 * (n - 1)} = ${4 * n - 4}(개)`, `둘레: ${a} × ${4 * n - 4} + ${h} × 2 = ${want}(cm)`],
        key: `u2s4-outline|${n}|${a}|${h}`,
        data: { want },
      };
    },
  });

  // ======================================================================
  // 🧩 사고력
  // ======================================================================
  // 나는 누구일까요?
  function riddleTpl(sub, mode) {
    return B({
      id: `${sub}-think-riddle`, sub, styleName: '나는 누구일까요?',
      build(r) {
        const kind = mode === 'mixed' ? r.pick(['prism', 'pyramid']) : mode;
        const n = r.int(3, mode === 'mixed' ? 12 : 8);
        const clues = mode === 'mixed'
          ? r.shuffle([
            `나의 ${WHAT.e}는 ${cnt(kind, 'e', n)}개예요.`.replace('모서리는', '모서리는'),
            `나의 ${WHAT.v}은 ${cnt(kind, 'v', n)}개예요.`,
            `나의 ${WHAT.f}은 ${cnt(kind, 'f', n)}개예요.`,
          ]).slice(0, 2)
          : [kind === 'prism' ? '나는 서로 평행하고 합동인 밑면이 2개예요.' : '나는 밑면이 1개이고 옆면은 모두 삼각형이에요.', `나의 옆면은 ${n}개예요.`];
        // 두 단서로 하나만 정해지는지 확인
        const all = [];
        for (const k of ['prism', 'pyramid']) for (let m = 3; m <= 20; m++) {
          const ok = clues.every((c) => {
            const num = Number((c.match(/(\d+)개/) || [])[1]);
            if (c.includes('합동인 밑면')) return k === 'prism';
            if (c.includes('삼각형')) return k === 'pyramid';
            if (c.includes('모서리')) return cnt(k, 'e', m) === num;
            if (c.includes('꼭짓점')) return cnt(k, 'v', m) === num;
            if (c.includes('나의 면')) return cnt(k, 'f', m) === num;
            if (c.includes('옆면은')) return m === num;
            return true;
          });
          if (ok) all.push([k, m]);
        }
        if (all.length !== 1) return null;
        const opts = [[kind, n], [kind === 'prism' ? 'pyramid' : 'prism', n], [kind, n + 1], [kind === 'prism' ? 'pyramid' : 'prism', n + 1]]
          .map(([k, m]) => ({ text: nameOf(k, m), correct: k === kind && m === n, ...(k === kind && m === n ? {} : { pattern: { cause: 'concept', msg: `${nameOf(k, m)}의 꼭짓점 ${cnt(k, 'v', m)}개, 면 ${cnt(k, 'f', m)}개, 모서리 ${cnt(k, 'e', m)}개예요. 단서와 하나씩 맞춰 봐요.` } }) }));
        return {
          text: `단서를 읽고 "나"는 어떤 입체도형인지 고르세요.\n${clues.map((c) => '• ' + c).join('\n')}`,
          answer: { type: 'choice', options: r.shuffle(opts) },
          hints: ['보기마다 꼭짓점·면·모서리의 수를 구해서 단서와 비교해요.', `각기둥: 꼭짓점 ■×2, 면 ■+2, 모서리 ■×3 / 각뿔: 꼭짓점 ■+1, 면 ■+1, 모서리 ■×2`, `두 단서를 모두 만족하는 것: ${nameOf(kind, n)}`],
          solution: [`단서를 모두 만족하는 입체도형: ${nameOf(kind, n)}`],
          key: `${sub}-think-riddle|${kind}|${n}|${clues.join('|')}`,
          data: { kind, n },
        };
      },
      verify(p) { return p.answer.options[p.answer.value].text === nameOf(p.data.kind, p.data.n); },
    });
  }

  // 빨대와 찰흙으로 뼈대 만들기
  function skeletonTpl(sub, kind) {
    return B({
      id: `${sub}-think-skeleton`, sub, styleName: '뼈대 만들기',
      build(r) {
        const n = r.int(3, 9), k = r.int(2, 6);
        const V = cnt(kind, 'v', n), E = cnt(kind, 'e', n);
        const f = r.int(0, 1);
        if (f === 0) {
          const want = E * k;
          return {
            text: `찰흙 공을 꼭짓점에, 빨대를 모서리에 써서 ${nameOf(kind, n)} 모양의 뼈대를 ${k}개 만들려고 해요. 빨대는 모두 몇 개 필요한가요?`,
            answer: NA(want, '개'),
            patterns: P([{ value: V * k, cause: 'concept', msg: '찰흙 공의 수예요. 빨대는 모서리에 써요.' }, { value: E, cause: 'condition', msg: `뼈대 하나에 필요한 수예요. ${k}개를 만들어요.` }], want),
            hints: ['빨대 하나가 모서리 하나예요.', `${nameOf(kind, n)}의 모서리: ${U.FORMULA[kind].e} = ${E}개`, `${E} × ${k} = ${want}(개)`],
            solution: [`모서리의 수 = ${E}`, `빨대: ${E} × ${k} = ${want}(개)`],
            key: `${sub}-think-skeleton|0|${n}|${k}`,
            data: { want },
          };
        }
        // 찰흙 공 Vk개와 빨대 Ek개를 남김없이 써서 같은 뼈대 몇 개 → 몇 개를 만들었나 (답이 하나뿐일 때만)
        const sols = [];
        for (let m = 3; m <= 40; m++) { const v = cnt(kind, 'v', m), e = cnt(kind, 'e', m); if ((V * k) % v === 0 && (E * k) % e === 0 && (V * k) / v === (E * k) / e) sols.push(m); }
        if (sols.length !== 1) return null;
        return {
          text: `찰흙 공 ${V * k}개와 빨대 ${E * k}개를 남김없이 사용해서 똑같은 ${kw(kind)} 모양의 뼈대를 여러 개 만들었어요. 찰흙 공은 꼭짓점에, 빨대는 모서리에 썼어요. 뼈대를 몇 개 만들었나요?`,
          answer: NA(k, '개'),
          patterns: [],
          hints: [`뼈대 하나에 쓴 찰흙 공과 빨대의 수를 ■로 나타내 봐요. ${kind === 'prism' ? '꼭짓점 ■×2, 모서리 ■×3' : '꼭짓점 ■+1, 모서리 ■×2'}`, `${kw(kind)}의 밑면의 변의 수를 3, 4, 5, …로 바꿔 가며 찰흙 공과 빨대가 같은 수의 뼈대로 나누어떨어지는지 확인해요.`, `${nameOf(kind, n)}: 찰흙 공 ${V}개, 빨대 ${E}개 → ${V * k} ÷ ${V} = ${k}, ${E * k} ÷ ${E} = ${k}`],
          solution: [`뼈대 하나: ${nameOf(kind, n)} (찰흙 공 ${V}개, 빨대 ${E}개)`, `뼈대의 수: ${V * k} ÷ ${V} = ${k}`],
          key: `${sub}-think-skeleton|1|${n}|${k}`,
          data: { want: k, V: V * k, E: E * k, kind },
        };
      },
      verify(p) {
        if (p.data.V == null) return vWant(p);
        // 가능한 (밑면의 변의 수, 뼈대 수)가 하나뿐인지 확인
        const sols = [];
        for (let m = 3; m <= 40; m++) { const v = cnt(p.data.kind, 'v', m), e = cnt(p.data.kind, 'e', m); if (p.data.V % v === 0 && p.data.E % e === 0 && p.data.V / v === p.data.E / e) sols.push(p.data.V / v); }
        return sols.length === 1 && sols[0] === Number(p.answer.value);
      },
    });
  }

  // 규칙 찾기: 삼각기둥, 사각기둥, …
  function seqTpl(sub, kind) {
    return B({
      id: `${sub}-think-seq`, sub, styleName: '규칙 찾기',
      build(r) {
        const w = r.pick(['v', 'f', 'e']), k = r.int(8, 20);
        const seq = [3, 4, 5].map((n) => cnt(kind, w, n));
        const want = cnt(kind, w, k + 2);
        const step = seq[1] - seq[0];
        return {
          text: `${nameOf(kind, 3)}, ${nameOf(kind, 4)}, ${nameOf(kind, 5)}, … 와 같이 밑면의 변의 수가 1개씩 늘어나는 ${kw(kind)}을 차례로 늘어놓았어요. ${WHAT[w]}의 수는 ${seq.join(', ')}, …예요. ${k}번째 ${kw(kind)}의 ${WHAT[w]}은 몇 개인가요?`.replace('모서리은', '모서리는'),
          answer: NA(want, '개'),
          patterns: P([{ value: seq[0] + step * k, cause: 'calc', msg: `첫째에서 ${k}번째까지는 ${k - 1}번 늘어나요.` }, { value: cnt(kind, w, k), cause: 'concept', msg: `${k}번째 ${kw(kind)}은 밑면의 변이 ${k + 2}개예요.` }], want),
          hints: [`첫째는 ${nameOf(kind, 3)}이에요. ${k}번째는 밑면의 변이 몇 개일까요?`, `${k}번째: 밑면의 변 3 + ${k - 1} = ${k + 2}개 → ${nameOf(kind, k + 2)}`, `${WHAT[w]}: ${U.FORMULA[kind][w].replace(/\(.*?\)/, k + 2)} = ${want}(개)`],
          solution: [`밑면의 변: 3 + ${k - 1} = ${k + 2}`, `${WHAT[w]}의 수 = ${want}`],
          key: `${sub}-think-seq|${w}|${k}`,
          data: { want },
        };
      },
      verify: vWant,
    });
  }

  // 각기둥을 잘라서 / 각뿔 두 개를 붙여서
  const t1cut = B({
    id: 'u2s1-think-cut', sub: 'u2s1', styleName: '자르고 붙이기',
    build(r) {
      const n = r.int(3, 9), w = r.pick(['v', 'f', 'e']);
      const one = cnt('prism', w, n), want = one * 2;
      return {
        text: `${nameOf('prism', n)}을 밑면과 평행하게 한 번 잘라서 두 개의 입체도형으로 나누었어요. 나누어진 두 입체도형의 ${WHAT[w]}의 수를 모두 더하면 몇 개인가요?`.replace(`${nameOf('prism', n)}을`, j(nameOf('prism', n), '을/를')),
        answer: NA(want, '개'),
        figure: fig('prism', n),
        patterns: P([{ value: one, cause: 'concept', msg: '자르면 입체도형이 2개가 돼요. 둘 다 세요.' }, { value: one + n, cause: 'concept', msg: '잘린 두 도형은 각각 완전한 각기둥이에요.' }], want),
        hints: ['밑면과 평행하게 자르면 잘린 면도 밑면과 같은 모양이에요. 두 입체도형은 각각 어떤 입체도형일까요?', `두 개 모두 ${nameOf('prism', n)}이에요. 하나의 ${WHAT[w]}: ${one}개`, `${one} × 2 = ${want}(개)`],
        solution: [`잘린 두 도형: 모두 ${nameOf('prism', n)}`, `${WHAT[w]}: ${one} × 2 = ${want}(개)`],
        key: `u2s1-think-cut|${n}|${w}`,
        data: { want },
      };
    },
    verify: vWant,
  });

  const t5glue = B({
    id: 'u2s5-think-glue', sub: 'u2s5', styleName: '자르고 붙이기',
    build(r) {
      const n = r.int(3, 9), w = r.pick(['v', 'f', 'e']);
      const vals = { v: n + 2, f: 2 * n, e: 3 * n };
      const want = vals[w];
      return {
        text: `합동인 ${nameOf('pyramid', n)} 2개를 밑면끼리 꼭 맞게 붙여서 새로운 입체도형을 만들었어요. 새 입체도형의 ${WHAT[w]}은 몇 개인가요?`.replace('모서리은', '모서리는'),
        answer: NA(want, '개'),
        figure: fig('pyramid', n),
        patterns: P([{ value: cnt('pyramid', w, n) * 2, cause: 'concept', msg: '붙인 밑면 쪽은 겹쳐서 하나가 돼요. 겹친 것은 한 번만 세요.' }, { value: cnt('pyramid', w, n), cause: 'condition', msg: '각뿔 하나의 수예요.' }], want),
        hints: ['붙이면 두 밑면은 안쪽으로 들어가서 보이지 않아요. 밑면에 있던 꼭짓점과 모서리는 겹쳐요.', w === 'v' ? `밑면의 꼭짓점 ${n}개 + 위아래 뿔의 꼭짓점 2개` : w === 'f' ? `옆면만 남아요: ${n} × 2` : `옆 모서리 ${n} × 2 + 밑면 모서리 ${n}`, `그래서 답은 ${want}개예요.`],
        solution: [w === 'v' ? `꼭짓점: ${n} + 2 = ${want}` : w === 'f' ? `면: ${n} × 2 = ${want}` : `모서리: ${n} × 2 + ${n} = ${want}`],
        key: `u2s5-think-glue|${n}|${w}`,
        data: { want },
      };
    },
    verify: vWant,
  });

  // 전개도 O/X
  const t3ox = M5.tb.oxWhy({
    id: 'u2s3-think-ox', unit: 2, sub: 'u2s3',
    gen(r) {
      const n = r.int(3, 8);
      const cases = [
        { statement: `${nameOf('prism', n)}의 전개도에는 직사각형이 ${n}개 이상 있어요.`, truth: true, why: `옆면 ${n}개가 모두 직사각형이에요`, wrong: ['밑면이 항상 직사각형이기 때문이에요', '전개도의 면은 모두 직사각형이기 때문이에요'] },
        { statement: `각기둥의 전개도에서 밑면과 옆면은 변의 길이가 같은 곳끼리 붙어 있어요.`, truth: true, why: '접었을 때 맞닿는 선분의 길이가 같아야 해요', wrong: ['모든 변의 길이가 같기 때문이에요', '밑면과 옆면은 합동이기 때문이에요'] },
        { statement: `${nameOf('prism', n)}의 전개도는 모양이 한 가지뿐이에요.`, truth: false, why: '어느 모서리를 자르느냐에 따라 여러 가지로 그릴 수 있어요', wrong: ['면의 수가 정해져 있기 때문이에요', '밑면이 2개이기 때문이에요'] },
        { statement: `전개도에서 두 밑면이 옆면의 같은 쪽에 붙어 있어도 각기둥을 만들 수 있어요.`, truth: false, why: '두 밑면이 같은 쪽에 있으면 접었을 때 겹쳐요', wrong: ['밑면은 어디에 붙여도 되기 때문이에요', '옆면이 직사각형이기 때문이에요'] },
      ];
      const c = r.pick(cases);
      return Object.assign(c, { key: `${n}|${c.statement}`, hint: '전개도를 실제로 접는다고 생각해 봐요.' });
    },
  });

  // 전개도 접는 선 비교
  const t4cut = B({
    id: 'u2s4-think-cut', sub: 'u2s4', styleName: '논리·추론',
    build(r) {
      const n = r.int(3, 8), m = r.int(3, 8);
      if (n === m) return null;
      const cut = (x) => 2 * x - 1;
      const want = cut(n) + cut(m);
      return {
        text: `${nameOf('prism', n)}과 ${nameOf('prism', m)}을 각각 모서리를 잘라 펼쳐서 전개도를 만들었어요. 두 각기둥에서 자른 모서리는 모두 몇 개인가요?`.replace(`${nameOf('prism', n)}과`, j(nameOf('prism', n), '와/과')).replace(`${nameOf('prism', m)}을`, j(nameOf('prism', m), '을/를')),
        answer: NA(want, '개'),
        patterns: P([{ value: 3 * n + 3 * m, cause: 'concept', msg: '모든 모서리를 자르면 면이 떨어져요. 접는 선은 자르지 않아요.' }, { value: n + 1 + m + 1, cause: 'concept', msg: '접는 선의 수예요.' }], want),
        hints: ['자르지 않은 모서리(접는 선) = (면의 수) - 1', `${nameOf('prism', n)}: ${3 * n} - ${n + 1} = ${cut(n)}, ${nameOf('prism', m)}: ${3 * m} - ${m + 1} = ${cut(m)}`, `${cut(n)} + ${cut(m)} = ${want}(개)`],
        solution: [`${nameOf('prism', n)}: ${3 * n} - ${n + 1} = ${cut(n)}`, `${nameOf('prism', m)}: ${3 * m} - ${m + 1} = ${cut(m)}`, `합: ${cut(n)} + ${cut(m)} = ${want}`],
        key: `u2s4-think-cut|${n}|${m}`,
        data: { want },
      };
    },
    verify: vWant,
  });

  // ======================================================================
  // 🏔️ 최상위
  // ======================================================================
  const top1 = TOP({
    id: 'u2s1-top-cut', sub: 'u2s1', styleName: '최상위: 잘라서 생긴 각기둥',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const n = r.int(3, 8), a = r.int(2, 8), h = r.int(4, 15);
      const before = 2 * n * a + n * h, after = 4 * n * a + n * h;
      if (f === 0) {
        return {
          text: `밑면이 한 변의 길이가 ${cm(a)}인 정${pg(n)}이고 높이가 ${cm(h)}인 각기둥을 밑면과 평행하게 잘라서 각기둥 2개를 만들었어요. 두 각기둥의 모든 모서리의 길이를 더하면 몇 cm인가요?`,
          answer: NA(after, 'cm'),
          patterns: P([{ value: before, cause: 'condition', msg: '자르기 전의 모서리 길이의 합이에요. 잘린 곳에 새 밑면이 2개 생겨요.' }, { value: before + n * a, cause: 'condition', msg: '잘린 곳에 생긴 밑면은 위, 아래 각기둥에 하나씩 모두 2개예요.' }], after),
          hints: ['자르기 전 모서리 길이의 합을 구하고, 잘린 곳에 새로 생긴 모서리를 더해요.', `자르기 전: ${a} × ${2 * n} + ${h} × ${n} = ${before}(cm)`, `새 밑면 2개의 둘레: ${a} × ${n} × 2 = ${2 * n * a} → ${before} + ${2 * n * a} = ${after}(cm)`],
          solution: [`밑면의 모서리: ${a} × ${2 * n} = ${2 * n * a}(cm)`, `높이의 모서리: ${h} × ${n} = ${n * h}(cm)`, `자르기 전: ${2 * n * a} + ${n * h} = ${before}(cm)`, `잘라서 생긴 모서리: ${a} × ${n} × 2 = ${2 * n * a}(cm)`, `합: ${before} + ${2 * n * a} = ${after}(cm)`],
          key: `u2s1-top-cut|0|${n}|${a}|${h}`,
          data: { want: after },
        };
      }
      // 거꾸로: 자른 뒤의 합 → 높이
      return {
        text: `밑면이 한 변의 길이가 ${cm(a)}인 정${pg(n)}인 각기둥을 밑면과 평행하게 잘라서 각기둥 2개를 만들었더니, 두 각기둥의 모든 모서리의 길이의 합이 ${cm(after)}였어요. 자르기 전 각기둥의 높이는 몇 cm인가요?`,
        answer: NA(h, 'cm'),
        patterns: P([{ value: (after - 2 * n * a) / n, cause: 'condition', msg: '잘라서 생긴 밑면 2개의 모서리도 빼야 해요.' }], h),
        hints: ['두 각기둥의 밑면은 모두 4개예요. 높이를 나타내는 모서리는 두 각기둥을 합쳐 ' + n + '개 길이만큼이에요.', `밑면 4개의 모서리: ${a} × ${n} × 4 = ${4 * n * a}(cm) → 높이 모서리의 합: ${after} - ${4 * n * a} = ${n * h}(cm)`, `높이: ${n * h} ÷ ${n} = ${h}(cm)`],
        solution: [`밑면 4개의 모서리: ${a} × ${n} × 4 = ${4 * n * a}(cm)`, `높이 모서리의 합: ${after} - ${4 * n * a} = ${n * h}(cm)`, `높이: ${n * h} ÷ ${n} = ${h}(cm)`],
        key: `u2s1-top-cut|1|${n}|${a}|${h}`,
        data: { want: h },
      };
    },
  });

  const top2 = TOP({
    id: 'u2s2-top-straw', sub: 'u2s2', styleName: '최상위: 빨대로 만든 뼈대',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const n = r.int(3, 10), a = r.int(3, 9), h = r.int(4, 15);
      if (a === h) return null;
      const L = 2 * n * a + n * h;
      const want = f === 0 ? 2 * n : n + 2;
      return {
        text: `길이가 ${cm(a)}인 빨대와 ${cm(h)}인 빨대로 각기둥의 뼈대를 하나 만들었어요. 밑면의 모서리는 모두 ${cm(a)} 빨대, 높이를 나타내는 모서리는 모두 ${cm(h)} 빨대를 썼고, 쓴 빨대의 길이를 모두 더하면 ${cm(L)}예요. 이 각기둥의 ${f === 0 ? '꼭짓점' : '면'}은 몇 개인가요?`.replace(`${cm(L)}예요`, j(cm(L), '이에요/예요')),
        answer: NA(want, '개'),
        patterns: P([{ value: n, cause: 'condition', msg: '밑면의 변의 수예요. 끝까지 구해요.' }, { value: f === 0 ? n + 2 : 2 * n, cause: 'concept', msg: f === 0 ? '면의 수예요. 꼭짓점은 ■ × 2예요.' : '꼭짓점의 수예요. 면은 ■ + 2예요.' }], want),
        hints: ['밑면의 변의 수를 ■라고 하면, 짧은 빨대는 ■ × 2개, 긴 빨대(높이)는 ■개예요.', `${a} × (■ × 2) + ${h} × ■ = (${2 * a} + ${h}) × ■ = ${L} → ■ = ${L} ÷ ${2 * a + h} = ${n}`, f === 0 ? `꼭짓점: ${n} × 2 = ${want}(개)` : `면: ${n} + 2 = ${want}(개)`],
        solution: [`빨대 한 묶음(밑면 2변 + 높이 1변): ${a} × 2 + ${h} = ${2 * a + h}(cm)`, `밑면의 변의 수: ${L} ÷ ${2 * a + h} = ${n}`, f === 0 ? `꼭짓점: ${n} × 2 = ${want}` : `면: ${n} + 2 = ${want}`],
        key: `u2s2-top-straw|${f}|${n}|${a}|${h}`,
        data: { want },
      };
    },
  });

  const top3 = TOP({
    id: 'u2s3-top-strip', sub: 'u2s3', styleName: '최상위: 전개도로 모서리의 합 구하기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const n = r.int(3, 8), a = r.int(2, 9), h = r.int(3, 12);
      const area = n * a * h, edge = 2 * n * a + n * h;
      if (f === 0) {
        return {
          text: `밑면이 한 변의 길이가 ${cm(a)}인 정${pg(n)}인 각기둥의 전개도에서 옆면의 넓이의 합이 ${area} cm²예요. 이 각기둥의 모든 모서리의 길이의 합은 몇 cm인가요?`,
          answer: NA(edge, 'cm'),
          patterns: P([{ value: 2 * n * a, cause: 'condition', msg: '밑면의 모서리만 더했어요. 높이를 구해서 높이의 모서리도 더해요.' }, { value: n * a + n * h, cause: 'condition', msg: '밑면은 2개예요.' }], edge),
          hints: ['먼저 각기둥의 높이를 구해요. 옆면을 이으면 가로가 밑면의 둘레인 직사각형이에요.', `가로: ${a} × ${n} = ${n * a}(cm), 높이: ${area} ÷ ${n * a} = ${h}(cm)`, `모서리의 합: ${a} × ${2 * n} + ${h} × ${n} = ${edge}(cm)`],
          solution: [`밑면의 둘레: ${a} × ${n} = ${n * a}(cm)`, `높이: ${area} ÷ ${n * a} = ${h}(cm)`, `밑면의 모서리: ${a} × ${2 * n} = ${2 * n * a}(cm)`, `높이의 모서리: ${h} × ${n} = ${n * h}(cm)`, `합: ${2 * n * a} + ${n * h} = ${edge}(cm)`],
          key: `u2s3-top-strip|0|${n}|${a}|${h}`,
          data: { want: edge },
        };
      }
      return {
        text: `밑면이 정${pg(n)}인 각기둥이 있어요. 모든 모서리의 길이의 합은 ${cm(edge)}, 높이는 ${cm(h)}예요. 이 각기둥의 전개도에서 옆면의 넓이의 합은 몇 cm²인가요?`,
        answer: NA(area, 'cm²'),
        patterns: P([{ value: a * h, cause: 'condition', msg: '옆면 하나의 넓이예요.' }], area),
        hints: ['모서리 길이의 합에서 높이의 모서리를 빼면 밑면 2개의 둘레예요.', `높이 모서리: ${h} × ${n} = ${n * h} → 밑면 2개: ${edge} - ${n * h} = ${2 * n * a} → 한 변: ${2 * n * a} ÷ ${2 * n} = ${a}(cm)`, `옆면: ${a} × ${n} × ${h} = ${area}(cm²)`],
        solution: [`높이의 모서리: ${h} × ${n} = ${n * h}(cm)`, `밑면의 모서리: ${edge} - ${n * h} = ${2 * n * a}(cm)`, `한 변: ${2 * n * a} ÷ ${2 * n} = ${a}(cm)`, `옆면의 넓이: ${a * n} × ${h} = ${area}(cm²)`],
        key: `u2s3-top-strip|1|${n}|${a}|${h}`,
        data: { want: area },
      };
    },
  });

  const top4 = TOP({
    id: 'u2s4-top-tri', sub: 'u2s4', styleName: '최상위: 삼각기둥 전개도의 넓이',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const [p, q, s] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15]]);
      const h = r.int(2, 12);
      const base = (p * q) / 2, side = (p + q + s) * h, all = 2 * base + side;
      if (f === 0) {
        return {
          text: `밑면이 세 변의 길이가 ${p} cm, ${q} cm, ${s} cm인 직각삼각형인 삼각기둥의 전개도의 넓이가 ${all} cm²예요. 이 삼각기둥의 높이는 몇 cm인가요?`,
          answer: NA(h, 'cm'),
          patterns: P([{ value: all / (p + q + s), cause: 'condition', msg: '밑면 2개의 넓이를 먼저 빼요.' }, { value: (all - base) / (p + q + s), cause: 'condition', msg: '밑면은 2개예요.' }], h),
          hints: ['전개도의 넓이 = 밑면 2개 + 옆면 3개', `밑면 2개: ${p} × ${q} ÷ 2 × 2 = ${2 * base} → 옆면: ${all} - ${2 * base} = ${side}`, `높이: ${side} ÷ (${p} + ${q} + ${s}) = ${h}(cm)`],
          solution: [`밑면 하나: ${p} × ${q} ÷ 2 = ${base}(cm²)`, `옆면: ${all} - ${base} × 2 = ${side}(cm²)`, `세 변의 합: ${p} + ${q} + ${s} = ${p + q + s}(cm)`, `높이: ${side} ÷ ${p + q + s} = ${h}(cm)`],
          key: `u2s4-top-tri|0|${p}|${h}`,
          data: { want: h },
        };
      }
      // 모서리 합 → 전개도 넓이
      const edge = 2 * (p + q + s) + 3 * h;
      return {
        text: `밑면이 세 변의 길이가 ${p} cm, ${q} cm, ${s} cm인 직각삼각형인 삼각기둥의 모든 모서리의 길이의 합이 ${cm(edge)}예요. 이 삼각기둥의 전개도의 넓이는 몇 cm²인가요?`.replace(`${cm(edge)}예요`, j(cm(edge), '이에요/예요')),
        answer: NA(all, 'cm²'),
        patterns: P([{ value: base + side, cause: 'condition', msg: '밑면은 2개예요.' }, { value: side, cause: 'condition', msg: '밑면의 넓이도 더해요.' }], all),
        hints: ['먼저 높이를 구해요. 모서리 합 = 밑면 2개의 둘레 + 높이 × 3', `밑면 둘레 2개: (${p} + ${q} + ${s}) × 2 = ${2 * (p + q + s)} → 높이: (${edge} - ${2 * (p + q + s)}) ÷ 3 = ${h}`, `전개도: ${base} × 2 + ${p + q + s} × ${h} = ${all}(cm²)`],
        solution: [`밑면 2개의 둘레: (${p} + ${q} + ${s}) × 2 = ${2 * (p + q + s)}(cm)`, `높이: (${edge} - ${2 * (p + q + s)}) ÷ 3 = ${h}(cm)`, `밑면 2개: ${p} × ${q} ÷ 2 × 2 = ${2 * base}(cm²)`, `옆면: ${p + q + s} × ${h} = ${side}(cm²)`, `전개도: ${2 * base} + ${side} = ${all}(cm²)`],
        key: `u2s4-top-tri|1|${p}|${h}`,
        data: { want: all },
      };
    },
  });

  const top5 = TOP({
    id: 'u2s5-top-glue', sub: 'u2s5', styleName: '최상위: 각뿔 두 개를 붙인 입체도형',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const n = r.int(3, 12);
      if (f === 0) {
        const want = (n + 2) + 2 * n + 3 * n;
        return {
          text: `합동인 ${nameOf('pyramid', n)} 2개를 밑면끼리 꼭 맞게 붙여 새 입체도형을 만들었어요. 새 입체도형의 꼭짓점, 면, 모서리의 수를 모두 더하면 몇 개인가요?`,
          answer: NA(want, '개'),
          patterns: P([{ value: 2 * (4 * n + 2), cause: 'concept', msg: '붙인 곳의 꼭짓점과 모서리는 겹쳐요. 밑면 2개는 안으로 들어가요.' }], want),
          hints: ['붙이면 밑면 2개는 안으로 숨고, 밑면에 있던 꼭짓점과 모서리는 하나로 겹쳐요.', `꼭짓점: ${n} + 2 = ${n + 2}, 면: ${n} × 2 = ${2 * n}, 모서리: ${n} × 2 + ${n} = ${3 * n}`, `${n + 2} + ${2 * n} + ${3 * n} = ${want}(개)`],
          solution: [`꼭짓점: ${n} + 2 = ${n + 2}`, `면: ${n} × 2 = ${2 * n}`, `모서리: ${n} × 3 = ${3 * n}`, `합: ${n + 2} + ${2 * n} + ${3 * n} = ${want}`],
          key: `u2s5-top-glue|0|${n}`,
          data: { want },
        };
      }
      // 거꾸로: 새 입체도형의 면 → 모서리
      const F2 = 2 * n;
      return {
        text: `합동인 각뿔 2개를 밑면끼리 꼭 맞게 붙여 만든 입체도형의 면이 ${F2}개예요. 이 입체도형의 꼭짓점과 모서리의 수의 합은 몇 개인가요?`,
        answer: NA(n + 2 + 3 * n, '개'),
        patterns: P([{ value: 2 * (n + 1) + 4 * n, cause: 'concept', msg: '붙인 밑면 쪽은 겹쳐요. 겹친 꼭짓점과 모서리는 한 번만 세요.' }], n + 2 + 3 * n),
        hints: ['면은 두 각뿔의 옆면만 남아요. 각뿔 하나의 옆면 = 밑면의 변의 수', `밑면의 변: ${F2} ÷ 2 = ${n} → 꼭짓점: ${n} + 2 = ${n + 2}, 모서리: ${n} × 3 = ${3 * n}`, `${n + 2} + ${3 * n} = ${4 * n + 2}(개)`],
        solution: [`밑면의 변의 수: ${F2} ÷ 2 = ${n}`, `꼭짓점: ${n} + 2 = ${n + 2}`, `모서리: ${n} × 3 = ${3 * n}`, `합: ${n + 2} + ${3 * n} = ${4 * n + 2}`],
        key: `u2s5-top-glue|1|${n}`,
        data: { want: 4 * n + 2 },
      };
    },
  });

  const top6 = TOP({
    id: 'u2s5-top-height', sub: 'u2s5', styleName: '최상위: 각뿔을 담은 각기둥',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const n = r.int(3, 8), a = r.int(2, 9), h = r.int(3, 12);
      const prism = 2 * n * a + n * h;
      if (f === 1) {
        return {
          text: `밑면이 정${pg(n)}인 각기둥 안에, 밑면과 높이가 각기둥과 같은 각뿔이 꼭 맞게 들어 있어요. 각뿔의 높이는 ${cm(h)}이고, 각기둥의 모든 모서리의 길이의 합은 ${cm(prism)}예요. 각기둥의 밑면의 한 변의 길이는 몇 cm인가요?`.replace(`${cm(prism)}예요`, j(cm(prism), '이에요/예요')),
          answer: NA(a, 'cm'),
          patterns: P([{ value: (prism - n * h) / n, cause: 'condition', msg: '밑면은 2개예요. 밑면의 모서리는 ' + (2 * n) + '개예요.' }], a),
          hints: ['각기둥의 높이 = 각뿔의 높이예요.', `높이의 모서리: ${h} × ${n} = ${n * h} → 밑면의 모서리: ${prism} - ${n * h} = ${2 * n * a}`, `한 변: ${2 * n * a} ÷ ${2 * n} = ${a}(cm)`],
          solution: [`높이의 모서리: ${h} × ${n} = ${n * h}(cm)`, `밑면의 모서리: ${prism} - ${n * h} = ${2 * n * a}(cm)`, `한 변: ${2 * n * a} ÷ ${2 * n} = ${a}(cm)`],
          key: `u2s5-top-height|1|${n}|${a}|${h}`,
          data: { want: a },
        };
      }
      return {
        text: `밑면이 한 변의 길이가 ${cm(a)}인 정${pg(n)}인 각기둥 안에, 밑면과 높이가 각기둥과 같은 각뿔이 꼭 맞게 들어 있어요. 각기둥의 모든 모서리의 길이의 합이 ${cm(prism)}일 때, 각뿔의 높이는 몇 cm인가요?`,
        answer: NA(h, 'cm'),
        patterns: P([{ value: (prism - n * a) / n, cause: 'condition', msg: '각기둥의 밑면은 2개예요.' }], h),
        hints: ['각뿔의 높이 = 각기둥의 높이예요. 각기둥의 높이를 구해요.', `밑면 2개의 모서리: ${a} × ${2 * n} = ${2 * n * a} → 높이 모서리 합: ${prism} - ${2 * n * a} = ${n * h}`, `높이: ${n * h} ÷ ${n} = ${h}(cm)`],
        solution: [`밑면의 모서리: ${a} × ${2 * n} = ${2 * n * a}(cm)`, `높이의 모서리: ${prism} - ${2 * n * a} = ${n * h}(cm)`, `높이: ${n * h} ÷ ${n} = ${h}(cm)`],
        key: `u2s5-top-height|0|${n}|${a}|${h}`,
        data: { want: h },
      };
    },
  });

  const top7 = TOP({
    id: 'u2s6-top-clay', sub: 'u2s6', styleName: '최상위: 찰흙 공과 빨대',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const n = r.int(3, 9), k = r.int(2, 9);
      const V = (n + 1) * k, E = 2 * n * k;
      // 해가 하나인지 확인
      const sols = [];
      for (let m = 3; m <= 60; m++) if (V % (m + 1) === 0 && E % (2 * m) === 0 && V / (m + 1) === E / (2 * m)) sols.push(m);
      if (sols.length !== 1) return null;
      const want = f === 0 ? k : n + 1;
      return {
        text: `찰흙 공 ${V}개와 빨대 ${E}개를 남김없이 사용해서 똑같은 각뿔 모양의 뼈대를 여러 개 만들었어요. 찰흙 공은 꼭짓점에, 빨대는 모서리에 썼어요. ${f === 0 ? '뼈대를 몇 개 만들었나요?' : '만든 각뿔 하나의 면은 몇 개인가요?'}`,
        answer: NA(want, '개'),
        patterns: P([{ value: f === 0 ? n : k, cause: 'condition', msg: f === 0 ? '밑면의 변의 수예요.' : '뼈대의 수예요.' }], want),
        hints: [`밑면의 변의 수를 ■라고 하면 뼈대 하나에 찰흙 공 (■ + 1)개, 빨대 (■ × 2)개가 들어요.`, `${V} ÷ (■ + 1)과 ${E} ÷ (■ × 2)가 같아지는 ■를 찾아요. ■ = ${n}이면 ${V} ÷ ${n + 1} = ${k}, ${E} ÷ ${2 * n} = ${k}`, f === 0 ? `뼈대: ${k}개` : `면: ${n} + 1 = ${n + 1}(개)`],
        solution: [`밑면의 변의 수 = ${n}`, `뼈대 하나: 찰흙 공 ${n + 1}개, 빨대 ${2 * n}개`, f === 0 ? `뼈대의 수: ${V} ÷ ${n + 1} = ${k}` : `면의 수: ${n} + 1 = ${n + 1}`],
        key: `u2s6-top-clay|${f}|${n}|${k}`,
        data: { want },
      };
    },
  });

  M5.addTemplates([
    defineTpl('u2s1', 'prism'), sideTpl('u2s1', 'prism'), meetTpl('u2s1', 'prism'), whyNotTpl('u2s1', 'prism'), sideAreaTpl('u2s1', 'prism'), sameEdgeTpl('u2s1', 'prism'),
    diffTpl('u2s2', 'prism'), condTpl('u2s2', 'prism'),
    s3faces, s3fold, s3strip,
    s4dash, s4len, s4tri, s4edge,
    defineTpl('u2s5', 'pyramid'), sideTpl('u2s5', 'pyramid'), meetTpl('u2s5', 'pyramid'), whyNotTpl('u2s5', 'pyramid'), sideAreaTpl('u2s5', 'pyramid'),
    diffTpl('u2s6', 'pyramid'), condTpl('u2s6', 'pyramid'), sameEdgeTpl('u2s6', 'pyramid'),
    riddleTpl('u2s1', 'prism'), riddleTpl('u2s5', 'pyramid'), riddleTpl('u2s2', 'mixed'), riddleTpl('u2s6', 'mixed'),
    skeletonTpl('u2s2', 'prism'), skeletonTpl('u2s6', 'pyramid'), seqTpl('u2s2', 'prism'), seqTpl('u2s6', 'pyramid'),
    t1cut, t5glue, t3ox, t4cut,
    top1, top2, top3, top4, top5, top6, top7,
  ]);

  // ---------- 원래 있던 틀의 단계 ----------
  const TIERS = {
    'u2s1-find': [1], 'u2s1-faces': [1, 2], 'u2s1-height': [2],
    'u2s2-name': [1], 'u2s2-count': [1], 'u2s2-reverse': [2], 'u2s2-edgesum': [2, 3],
    'u2s3-name': [1], 'u2s3-base': [1], 'u2s3-touch': [2], 'u2s3-area': [2], 'u2s3-perim': [3],
    'u2s4-blank': [1, 2], 'u2s4-count': [2],
    'u2s5-find': [1], 'u2s5-parts': [1], 'u2s5-height': [2],
    'u2s6-name': [1], 'u2s6-count': [1], 'u2s6-reverse': [2], 'u2s6-edgesum': [2, 3],
  };
  // 한 단계짜리 대표 문제가 있는 예전 최상위는 심화로 (두 단계 이상인 꼴만)
  const TOP_TO_DEEP = ['u2s2-top-count', 'u2s5-top-count'];
  for (const t of M5.templates) {
    if (t.unit !== 2) continue;
    if (TOP_TO_DEEP.includes(t.id)) {
      const b0 = t.build;
      t.build = (r, lv) => b0(r, lv, r.pick([2, 3]));
      delete t.tier; t.levels = [1, 4]; t.tiers = [3]; t.styleName = t.styleName.replace(/^최상위: /, '');
    }
    if (TIERS[t.id]) t.tiers = TIERS[t.id];
  }
})();
