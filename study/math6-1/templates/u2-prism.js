// 6학년 1학기 2단원 각기둥과 각뿔 — 기본(A) 문제와 새로운 유형(B) 문제
//   그림은 templates/u2-draw.js (M5.solid)
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const T = M5.text, S = M5.solid;
  const j = T.j;
  const tpl = (o) => Object.assign({ unit: 2, levels: [1, 4] }, o);

  M5.addUnit({
    id: 2,
    name: '각기둥과 각뿔',
    subs: [
      { id: 'u2s1', name: '각기둥 알아보기', concept: '두 면이 서로 평행하고 합동인 다각형으로 이루어진 기둥 모양의 입체도형을 각기둥이라고 해요.\n밑면: 서로 평행하고 합동인 두 면 (2개)\n옆면: 두 밑면과 만나는 면. 옆면은 모두 직사각형이에요. (그냥 사각형이 아니라 직사각형!)\n두 밑면은 옆면과 모두 수직으로 만나요.\n바닥에 놓인 면이 밑면이 아니에요. 서로 평행하고 합동인 두 면이 밑면이에요.\n높이: 두 밑면 사이의 거리 (옆면끼리 만나서 생긴 모서리의 길이)' },
      { id: 'u2s2', name: '각기둥의 이름', concept: '각기둥의 이름은 밑면의 모양에 따라 정해져요. 밑면이 삼각형 → 삼각기둥, 사각형 → 사각기둥, 오각형 → 오각기둥 …\n한 밑면의 변의 수를 ■라고 하면\n(꼭짓점의 수) = ■ × 2\n(면의 수) = ■ + 2\n(모서리의 수) = ■ × 3' },
      { id: 'u2s3', name: '각기둥의 전개도 알아보기', concept: '각기둥의 모서리를 잘라서 평면 위에 펼쳐 놓은 그림을 각기둥의 전개도라고 해요.\n전개도에서 먼저 두 밑면(서로 합동인 다각형)을 찾아요. 밑면의 모양으로 이름을 알 수 있어요.\n옆면은 모두 직사각형이고, 옆면의 수는 한 밑면의 변의 수와 같아요.\n전개도를 접었을 때 맞닿는 선분의 길이는 같아요. 밑면의 변은 그 변과 맞닿는 옆면의 가로와 길이가 같아요.' },
      { id: 'u2s4', name: '각기둥의 전개도 그리기', concept: '전개도를 그릴 때 주의할 점\n① 접었을 때 서로 겹치는 면이 없게 그려요.\n② 접었을 때 맞닿는 선분의 길이가 같게 그려요.\n③ 옆면의 수는 한 밑면의 변의 수와 같게 그려요.\n잘린 모서리는 실선, 잘리지 않은 모서리(접는 선)는 점선으로 그려요.\n접는 선(점선)의 수 = (면의 수) - 1' },
      { id: 'u2s5', name: '각뿔 알아보기', concept: '밑에 놓인 면이 다각형이고 옆으로 둘러싼 면이 모두 삼각형인 뿔 모양의 입체도형을 각뿔이라고 해요.\n밑면: 밑에 놓인 면 (1개)\n옆면: 밑면과 만나는 면. 옆면은 모두 삼각형이에요.\n각뿔의 꼭짓점: 옆면이 모두 만나는 점\n높이: 각뿔의 꼭짓점에서 밑면에 수직인 선분의 길이 (비스듬한 모서리의 길이가 아니에요!)\n각뿔의 밑면과 옆면은 수직이 아니에요.' },
      { id: 'u2s6', name: '각뿔의 이름', concept: '각뿔의 이름은 밑면의 모양에 따라 정해져요. 밑면이 삼각형 → 삼각뿔, 사각형 → 사각뿔 …\n밑면의 변의 수를 ■라고 하면\n(꼭짓점의 수) = ■ + 1\n(면의 수) = ■ + 1\n(모서리의 수) = ■ × 2\n각기둥과 헷갈리지 않게 조심해요. 각기둥은 꼭짓점 ■ × 2, 면 ■ + 2, 모서리 ■ × 3이에요.' },
    ],
  });

  const nm = S.nm;
  const PRISM = { v: (n) => 2 * n, f: (n) => n + 2, e: (n) => 3 * n };
  const PYR = { v: (n) => n + 1, f: (n) => n + 1, e: (n) => 2 * n };
  const WHAT = { v: '꼭짓점', f: '면', e: '모서리' };
  const FORMULA = {
    prism: { v: '(한 밑면의 변의 수) × 2', f: '(한 밑면의 변의 수) + 2', e: '(한 밑면의 변의 수) × 3' },
    pyramid: { v: '(밑면의 변의 수) + 1', f: '(밑면의 변의 수) + 1', e: '(밑면의 변의 수) × 2' },
  };
  const cnt = (kind, w, n) => (kind === 'prism' ? PRISM : PYR)[w](n);
  const nameOf = (kind, n) => S.name(n, kind);
  const kindWord = (kind) => (kind === 'prism' ? '각기둥' : '각뿔');
  const cm = (v) => `${v} cm`;

  // 이름 고르기 보기: 정답 이름 + 헷갈리는 이름 3개
  function nameOptions(r, kind, n, wrongMsg) {
    const cands = new Set([n]);
    for (const d of r.shuffle([-1, 1, 2, -2, 3])) if (n + d >= 3 && n + d <= 10 && cands.size < 4) cands.add(n + d);
    const ns = [...cands].sort((a, b) => a - b);
    const opts = ns.map((x) => ({ text: nameOf(kind, x), correct: x === n, ...(x === n ? {} : { pattern: { cause: 'concept', msg: wrongMsg(x) } }) }));
    const other = kind === 'prism' ? 'pyramid' : 'prism';
    if (r.chance(0.5)) opts[opts.findIndex((o) => !o.correct)] = { text: nameOf(other, n), correct: false, pattern: { cause: 'concept', msg: kind === 'prism' ? '각뿔이 아니라 각기둥이에요. 밑면이 2개이고 옆면이 직사각형이에요.' : '각기둥이 아니라 각뿔이에요. 밑면이 1개이고 옆면이 삼각형이에요.' } };
    return opts;
  }

  // ======================================================================
  // u2s1 각기둥 알아보기
  // ======================================================================
  function findTpl(sub, kind) {
    return tpl({
      id: `${sub}-find`, sub, style: 'A', styleName: `${kindWord(kind)} 찾기`,
      build(r, lv) {
        const yes = kind === 'prism'
          ? r.sample(['p3', 'p4', 'p5', 'p6', 'p8', 'trap', 'ly3', 'ly6'], r.int(1, lv <= 2 ? 2 : 3))
          : r.sample(['y3', 'y4', 'y5', 'y6'], r.int(1, lv <= 2 ? 2 : 3));
        const noPool = kind === 'prism' ? ['y3', 'y4', 'y5', 'fr4', 'fr5', 'cyl', 'cone', 'sph'] : ['p3', 'p4', 'p5', 'fr4', 'fr5', 'cone', 'cyl', 'sph'];
        const no = r.sample(noPool, 5 - yes.length);
        // 같은 이름(예: 사각기둥 두 개)이 겹치지 않게
        const make = (id) => {
          const n = Number(id.replace(/\D/g, '')) || 4;
          if (id.startsWith('ly')) return S.SHAPES.lyingPrism(n);
          if (id === 'trap') return S.SHAPES.trapPrism();
          if (id.startsWith('fr')) return S.SHAPES.frustum(n);
          if (id === 'cyl') return S.SHAPES.cylinder();
          if (id === 'cone') return S.SHAPES.cone();
          if (id === 'sph') return S.SHAPES.sphere();
          return id[0] === 'p' ? S.SHAPES.prism(n) : S.SHAPES.pyramid(n);
        };
        const why = (sh) => {
          if (sh.kind === kind) return null;
          if (sh.kind === 'frustum') return `${sh.name}예요. 위아래 두 면이 평행하지만 크기가 달라서 합동이 아니고, 뿔 모양도 아니에요.`;
          if (sh.kind === 'cylinder' || sh.kind === 'cone' || sh.kind === 'sphere') return `${sh.name}예요. 밑면이 원이거나 굽은 면이 있어서 다각형으로만 둘러싸여 있지 않아요.`;
          return kind === 'prism' ? `${sh.name}이에요. 밑면이 1개이고 옆면이 삼각형이에요.` : `${sh.name}이에요. 밑면이 2개이고 옆면이 직사각형이에요.`;
        };
        const ids = r.shuffle([...yes, ...no]);
        const shapes = ids.map(make);
        const opts = shapes.map((sh, i) => ({ key: ids[i], figure: sh.fig, text: sh.name, correct: sh.kind === kind, ...(sh.kind === kind ? {} : { pattern: { cause: 'concept', msg: why(sh) } }) }));
        return {
          text: `${kindWord(kind)}을 모두 고르세요.`.replace('각뿔을', '각뿔을'),
          answer: { type: 'multi', options: opts },
          keepOrder: true,
          hints: kind === 'prism'
            ? ['각기둥은 서로 평행하고 합동인 두 밑면이 있어요. 옆면은 모두 직사각형이에요.', '바닥에 놓인 면이 밑면이 아닐 수도 있어요. 눕혀 놓은 각기둥도 찾아요. 위아래 크기가 다른 것(각뿔대)은 각기둥이 아니에요.', `각기둥: ${shapes.filter((s) => s.kind === kind).map((s) => s.name).join(', ')}`]
            : ['각뿔은 밑면이 1개이고 옆면이 모두 삼각형이에요. 뾰족한 꼭짓점이 있어요.', '원뿔은 밑면이 원이라서 각뿔이 아니에요. 위가 잘린 모양(각뿔대)도 각뿔이 아니에요.', `각뿔: ${shapes.filter((s) => s.kind === kind).map((s) => s.name).join(', ')}`],
          solution: shapes.map((s) => `${s.name}: ${s.kind === kind ? `${kindWord(kind)}이에요.` : `${kindWord(kind)}이 아니에요.`}`),
          key: `${sub}-find|${ids.join(',')}`,
          data: { kinds: shapes.map((s) => s.kind), kind },
        };
      },
      verify(p) { const { kinds, kind } = p.data; return p.answer.options.every((o, i) => (kinds[i] === kind) === p.answer.values.includes(i)); },
    });
  }

  const tFaces = tpl({
    id: 'u2s1-faces', sub: 'u2s1', style: 'A', styleName: '밑면과 옆면', levels: [1, 4],
    build(r, lv) {
      const n = r.int(3, lv <= 2 ? 6 : 8);
      const ask = r.pick(['base', 'side', 'perp', 'par']);
      const Q = { base: ['밑면은 몇 개인가요?', 2, '각기둥의 밑면은 서로 평행하고 합동인 두 면이라서 항상 2개예요.'], side: ['옆면은 몇 개인가요?', n, `옆면의 수는 한 밑면의 변의 수와 같아서 ${n}개예요.`], perp: ['한 밑면과 수직으로 만나는 면은 몇 개인가요?', n, `밑면과 수직으로 만나는 면은 옆면이에요. 옆면은 ${n}개예요.`], par: ['한 밑면과 평행한 면은 몇 개인가요?', 1, '한 밑면과 평행한 면은 다른 밑면 1개예요.'] }[ask];
      const ans = Q[1];
      return {
        text: `${nameOf('prism', n)}을 보고 물음에 답하세요.\n${Q[0]}`,
        figure: S.SHAPES.prism(n).fig,
        answer: { type: 'num', value: String(ans), unit: '개' },
        patterns: [{ value: String(n + 2), cause: 'condition', msg: '면 전체의 수가 아니에요. 물어본 면만 세요.' }, { value: String(ask === 'base' ? 1 : 2), cause: 'concept', msg: '각기둥의 밑면은 2개예요. 옆면은 한 밑면의 변의 수만큼 있어요.' }, { value: String(n - 1), cause: 'calc', msg: '빠뜨린 면이 있어요. 보이지 않는 면(점선)까지 세요.' }].filter((pt) => Number(pt.value) !== ans && Number(pt.value) > 0),
        hints: ['각기둥에서 서로 평행하고 합동인 두 면이 밑면, 나머지가 옆면이에요.', `한 밑면은 ${nm(n)}각형이라 변이 ${n}개예요.`, Q[2]],
        solution: [Q[2], `답: ${ans}개`],
        key: `u2s1-faces|${n}|${ask}`,
        data: { n, ask, ans },
      };
    },
    verify(p) { const { n, ask } = p.data; return Number(p.answer.value) === ({ base: 2, side: n, perp: n, par: 1 })[ask]; },
  });

  // 눕혀 놓은 삼각기둥의 높이 (밑면이 옆에 있을 때)
  const TRIPLES = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15]];
  function lyingTri(r) {
    const [a, b, c] = r.pick(TRIPLES);
    let L = r.int(4, 20);
    while ([a, b, c].includes(L)) L++;
    const sc = 2.6 / Math.max(a, b);
    const front = [[0, 0], [b * sc, 0], [0, a * sc]];
    const D = S.lying(front, Math.min(4.6, L * sc * 0.8 + 1.8), { scale: 46, pad: 1.3 });
    // 길이 표시: 앞 삼각형 세 변 + 안쪽으로 민 모서리
    const [P0, P1, P2] = D.map.map((p) => [p[0], -p[1]]);
    const back = D.Bk[D.map.findIndex((p) => p[0] === b * sc && p[1] === 0)];
    const c0 = [(P0[0] + P1[0] + P2[0]) / 3, (P0[1] + P1[1] + P2[1]) / 3];
    D.fig.sides = [
      { a: [0, 0], b: [b * sc, 0], t: cm(b), c: c0 },
      { a: [0, 0], b: [0, -a * sc], t: cm(a), c: c0 },
      { a: [b * sc, 0], b: [0, -a * sc], t: cm(c), c: [0, 0], d: 0.35 },
      { a: [b * sc, 0], b: back, t: cm(L), c: [b * sc, -a * sc] },
    ];
    D.fig.angles = [{ v: [0, 0], a: [1, 0], b: [0, -1], right: true }];
    return { a, b, c, L, fig: D.fig };
  }
  const tHeight = tpl({
    id: 'u2s1-height', sub: 'u2s1', style: 'A', styleName: '각기둥의 높이', levels: [1, 4],
    build(r) {
      const { a, b, c, L, fig } = lyingTri(r);
      return {
        text: '눕혀 놓은 삼각기둥이에요. 이 각기둥의 높이는 몇 cm인가요?',
        figure: fig,
        answer: { type: 'num', value: String(L), unit: 'cm' },
        patterns: [{ value: String(a), cause: 'concept', msg: '세로로 서 있는 변이 높이가 아니에요. 각기둥의 높이는 두 밑면 사이의 거리예요.' }, { value: String(b), cause: 'concept', msg: '이 변은 밑면(삼각형)의 변이에요. 두 밑면 사이의 거리를 찾아요.' }, { value: String(c), cause: 'concept', msg: '이 변은 밑면(삼각형)의 변이에요.' }],
        hints: ['먼저 밑면을 찾아요. 서로 평행하고 합동인 두 면이 밑면이에요. 여기서는 앞뒤의 삼각형이에요.', '높이는 두 밑면 사이의 거리예요. 옆면끼리 만나서 생긴 모서리의 길이와 같아요.', `두 삼각형 밑면 사이의 모서리: ${cm(L)}`],
        solution: ['밑면: 앞뒤에 있는 두 삼각형', `높이(두 밑면 사이의 거리): ${L} cm`],
        key: `u2s1-height|${a}|${b}|${L}`,
        data: { L },
      };
    },
    verify(p) { return Number(p.answer.value) === p.data.L; },
  });

  const SIDE_SHAPES = ['삼각형', '직사각형', '사다리꼴', '오각형', '육각형'];
  const POLY = ['', '', '', '삼각형', '사각형', '오각형', '육각형', '칠각형', '팔각형', '구각형', '십각형'];
  function shapeTpl(sub, kind) {
    return tpl({
      id: `${sub}-shape`, sub, style: 'B', styleName: '밑면과 옆면의 모양', levels: [1, 4],
      build(r, lv) {
        const n = r.int(3, lv <= 2 ? 6 : 8);
        const ask = r.chance(0.5) ? 'base' : 'side';
        const ans = ask === 'base' ? POLY[n] : kind === 'prism' ? '직사각형' : '삼각형';
        const pool = ask === 'base' ? r.shuffle(POLY.slice(3).filter((x) => x !== ans && x !== '사각형' || x === ans)).slice(0, 3) : r.shuffle(SIDE_SHAPES.filter((x) => x !== ans)).slice(0, 3);
        const names = [...new Set([ans, ...pool])].slice(0, 4);
        if (names.length < 4) return null;
        const opts = names.map((x) => ({ text: x, correct: x === ans, ...(x === ans ? {} : { pattern: { cause: 'concept', msg: ask === 'base' ? `밑면의 변의 수를 세어 봐요. ${nm(n)}각형이에요.` : kind === 'prism' ? '각기둥의 옆면은 항상 직사각형이에요.' : '각뿔의 옆면은 항상 삼각형이에요.' } }) }));
        return {
          text: `${nameOf(kind, n)}의 ${ask === 'base' ? '밑면' : '옆면'}의 모양을 고르세요.`,
          figure: (kind === 'prism' ? S.SHAPES.prism(n) : S.SHAPES.pyramid(n)).fig,
          answer: { type: 'choice', options: opts },
          hints: [kind === 'prism' ? '각기둥의 밑면은 서로 평행하고 합동인 두 면이고, 옆면은 두 밑면과 만나는 면이에요.' : '각뿔의 밑면은 밑에 놓인 면이고, 옆면은 밑면과 만나는 면이에요.', ask === 'base' ? `이름의 앞부분(${nm(n)}각)이 밑면의 모양을 알려 줘요.` : kind === 'prism' ? '옆면은 네 각이 모두 직각이에요.' : '옆면은 모두 각뿔의 꼭짓점에서 만나요.', `${ask === 'base' ? '밑면' : '옆면'}: ${ans}`],
          solution: [`${nameOf(kind, n)}의 ${ask === 'base' ? '밑면' : '옆면'}: ${ans}`],
          key: `${sub}-shape|${n}|${ask}`,
          data: { ans },
        };
      },
      verify(p) { return p.answer.options[p.answer.value].text === p.data.ans; },
    });
  }

  // O/X와 이유 (새로운 유형)
  const OX = {
    u2s1: [
      ['각기둥의 옆면은 모두 직사각형이에요.', true, '각기둥의 옆면은 네 각이 모두 직각인 직사각형이에요', ['옆면은 모두 정사각형이기 때문이에요', '옆면은 밑면과 모양이 같기 때문이에요']],
      ['각기둥의 밑면과 옆면은 수직으로 만나요.', true, '두 밑면은 옆면과 모두 수직으로 만나요', ['밑면과 옆면은 평행하기 때문이에요', '밑면이 바닥에 놓여 있기 때문이에요']],
      ['오각기둥의 밑면은 5개예요.', false, '각기둥의 밑면은 항상 2개예요', ['밑면의 변이 5개이기 때문이에요', '옆면이 5개이기 때문이에요']],
      ['각기둥에서 바닥에 놓인 면이 항상 밑면이에요.', false, '서로 평행하고 합동인 두 면이 밑면이에요. 눕혀 놓으면 옆면이 바닥에 놓여요', ['바닥에 놓인 면이 밑면이라는 뜻이기 때문이에요', '각기둥은 항상 밑면이 바닥에 놓이기 때문이에요']],
      ['각기둥의 두 밑면은 서로 평행하고 합동이에요.', true, '각기둥은 서로 평행하고 합동인 두 다각형을 밑면으로 해요', ['두 밑면은 크기만 같으면 되기 때문이에요', '두 밑면은 서로 수직이기 때문이에요']],
      ['위아래 두 면이 평행하지만 크기가 다른 입체도형도 각기둥이에요.', false, '두 밑면이 합동이 아니면 각기둥이 아니에요', ['평행하기만 하면 각기둥이기 때문이에요', '옆면이 사각형이기 때문이에요']],
    ],
    u2s4: [
      ['전개도에서 잘린 모서리는 점선으로 그려요.', false, '잘린 모서리는 실선, 잘리지 않은 모서리는 점선으로 그려요', ['접는 선이 실선이기 때문이에요', '모든 모서리는 점선으로 그리기 때문이에요']],
      ['전개도를 접었을 때 맞닿는 선분의 길이는 같아요.', true, '맞닿는 두 선분은 접으면 하나의 모서리가 돼요', ['맞닿는 선분은 서로 수직이기 때문이에요', '전개도의 모든 선분은 길이가 같기 때문이에요']],
      ['육각기둥의 전개도에는 옆면이 6개 있어요.', true, '옆면의 수는 한 밑면의 변의 수와 같아요', ['옆면의 수는 꼭짓점의 수와 같기 때문이에요', '밑면이 6개이기 때문이에요']],
      ['전개도를 접었을 때 겹치는 면이 있어도 돼요.', false, '접었을 때 서로 겹치는 면이 없어야 전개도예요', ['면이 겹쳐도 각기둥이 되기 때문이에요', '밑면은 겹쳐도 되기 때문이에요']],
      ['사각기둥의 전개도는 한 가지뿐이에요.', false, '어느 모서리를 자르는지에 따라 여러 가지 전개도가 나와요', ['모서리를 자르는 방법은 하나뿐이기 때문이에요', '밑면이 사각형이기 때문이에요']],
    ],
    u2s5: [
      ['각뿔의 밑면과 옆면은 항상 수직으로 만나요.', false, '각뿔의 옆면은 비스듬히 기울어져 있어서 밑면과 수직이 아니에요', ['각기둥처럼 수직으로 만나기 때문이에요', '옆면이 삼각형이기 때문이에요']],
      ['각뿔의 옆면은 모두 삼각형이에요.', true, '각뿔의 옆면은 모두 각뿔의 꼭짓점에서 만나는 삼각형이에요', ['옆면이 직사각형이기 때문이에요', '밑면이 삼각형이기 때문이에요']],
      ['각뿔의 밑면은 2개예요.', false, '각뿔의 밑면은 1개예요', ['각기둥처럼 밑면이 2개이기 때문이에요', '꼭짓점이 2개이기 때문이에요']],
      ['각뿔을 잘라 만든, 위가 평평한 입체도형도 각뿔이에요.', false, '위가 잘리면 뿔 모양이 아니고 옆면이 사각형이 돼요', ['처음에 각뿔이었기 때문이에요', '밑면이 다각형이기 때문이에요']],
      ['각뿔의 높이는 각뿔의 꼭짓점에서 밑면에 수직인 선분의 길이예요.', true, '높이는 꼭짓점에서 밑면에 수직으로 내린 선분의 길이예요', ['비스듬한 모서리의 길이가 높이이기 때문이에요', '밑면의 한 변의 길이가 높이이기 때문이에요']],
    ],
  };
  // 도형마다 달라지는 문장 (같은 문제가 자주 나오지 않게)
  const OXN = {
    u2s1: (n) => [
      [`${nameOf('prism', n)}의 밑면은 ${n}개예요.`, false, '각기둥의 밑면은 항상 2개예요', [`밑면의 변이 ${n}개이기 때문이에요`, `옆면이 ${n}개이기 때문이에요`]],
      [`${nameOf('prism', n)}의 옆면은 ${n}개예요.`, true, '옆면의 수는 한 밑면의 변의 수와 같아요', ['옆면은 항상 4개이기 때문이에요', '밑면이 2개이기 때문이에요']],
      [`${nameOf('prism', n)}에서 한 밑면과 수직으로 만나는 면은 ${n}개예요.`, true, `밑면과 수직인 면은 옆면이고, 옆면은 ${n}개예요`, ['밑면끼리 수직이기 때문이에요', '수직인 면은 항상 2개이기 때문이에요']],
      [`${nameOf('prism', n)}의 옆면의 모양은 ${POLY[n]}이에요.`, n === 4 ? false : false, '각기둥의 옆면은 밑면과 상관없이 항상 직사각형이에요', ['옆면은 밑면과 모양이 같기 때문이에요', '옆면의 수가 밑면의 변의 수와 같기 때문이에요']],
      [`${nameOf('prism', n)}에서 한 밑면과 평행한 면은 1개예요.`, true, '한 밑면과 평행한 면은 다른 밑면 하나뿐이에요', ['옆면끼리 평행하기 때문이에요', `밑면이 ${n}각형이기 때문이에요`]],
    ],
    u2s5: (n) => [
      [`${nameOf('pyramid', n)}의 옆면은 ${n}개예요.`, true, '옆면의 수는 밑면의 변의 수와 같아요', ['옆면은 항상 3개이기 때문이에요', '밑면이 1개이기 때문이에요']],
      [`${nameOf('pyramid', n)}의 밑면은 2개예요.`, false, '각뿔의 밑면은 1개예요', ['각기둥처럼 밑면이 2개이기 때문이에요', `밑면의 변이 ${n}개이기 때문이에요`]],
      [`${nameOf('pyramid', n)}의 옆면의 모양은 ${POLY[n]}이에요.`, false, '각뿔의 옆면은 밑면과 상관없이 항상 삼각형이에요', ['옆면은 밑면과 모양이 같기 때문이에요', '옆면의 수가 밑면의 변의 수와 같기 때문이에요']],
      [`${nameOf('pyramid', n)}에서 각뿔의 꼭짓점은 ${n + 1}개예요.`, false, '각뿔의 꼭짓점은 옆면이 모두 만나는 점 1개예요. (꼭짓점 전체가 ' + (n + 1) + '개예요)', ['밑면의 꼭짓점까지 세기 때문이에요', '옆면마다 꼭짓점이 있기 때문이에요']],
      [`${nameOf('pyramid', n)}에서 밑면과 만나는 면은 ${n}개예요.`, true, `밑면과 만나는 면은 옆면이고 ${n}개예요`, ['밑면과 만나는 면은 1개뿐이기 때문이에요', '모든 면이 밑면과 만나기 때문이에요']],
    ],
  };
  function oxTpl(sub) {
    return M5.tb.oxWhy({
      id: `${sub}-ox`, unit: 2, sub,
      gen(r) {
        if (OXN[sub] && r.chance(0.6)) {
          const n = r.int(3, 10), list = OXN[sub](n), i = r.int(0, list.length - 1);
          const [statement, truth, why, wrong] = list[i];
          return { statement, truth, why, wrong, key: `n${n}|${i}`, hint: '그림을 떠올리거나 개념 설명을 다시 읽어 봐요.' };
        }
        const i = r.int(0, OX[sub].length - 1);
        const [statement, truth, why, wrong] = OX[sub][i];
        return { statement, truth, why, wrong, key: String(i), hint: '그림을 떠올리거나 개념 설명을 다시 읽어 봐요.' };
      },
    });
  }

  // ======================================================================
  // u2s2 · u2s6 이름과 구성 요소의 수
  // ======================================================================
  function nameTpl(sub, kind) {
    return tpl({
      id: `${sub}-name`, sub, style: 'A', styleName: `${kindWord(kind)}의 이름`,
      build(r, lv) {
        const n = r.int(3, lv <= 1 ? 8 : 10);
        const lyingFig = kind === 'prism' && lv >= 2 && r.chance(0.5);
        const fig = lyingFig ? S.SHAPES.lyingPrism(n).fig : (kind === 'prism' ? S.SHAPES.prism(n) : S.SHAPES.pyramid(n)).fig;
        return {
          text: `${kindWord(kind)}의 이름을 고르세요.`.replace('각기둥의', '입체도형의').replace('각뿔의', '입체도형의'),
          figure: fig,
          answer: { type: 'choice', options: nameOptions(r, kind, n, (x) => `밑면의 변의 수를 다시 세어 봐요. 밑면이 ${nm(n)}각형이에요. (${nm(x)}각형이 아니에요)`) },
          hints: [`${kindWord(kind)}의 이름은 밑면의 모양으로 정해져요.`, lyingFig ? '눕혀 놓았어요. 앞쪽에 색칠한 면이 밑면이에요.' : `밑면의 꼭짓점(또는 변)을 세어 봐요. 보이지 않는 점선도 세요.`, `밑면: ${nm(n)}각형 → ${nameOf(kind, n)}`],
          solution: [`밑면의 모양: ${nm(n)}각형`, `이름: ${nameOf(kind, n)}`],
          key: `${sub}-name|${n}|${lyingFig}`,
          data: { name: nameOf(kind, n) },
        };
      },
      verify(p) { return p.answer.options[p.answer.value].text === p.data.name; },
    });
  }

  function countTpl(sub, kind) {
    return tpl({
      id: `${sub}-count`, sub, style: 'A', styleName: '구성 요소의 수',
      build(r, lv) {
        const n = r.int(3, lv <= 1 ? 9 : 12);
        const w = r.pick(['v', 'f', 'e']);
        const ans = cnt(kind, w, n);
        const other = kind === 'prism' ? 'pyramid' : 'prism';
        const pats = [
          { value: String(cnt(other, w, n)), cause: 'concept', msg: `${kindWord(other)}의 규칙과 헷갈렸어요. ${kindWord(kind)}의 ${WHAT[w]}의 수 = ${FORMULA[kind][w]}` },
          ...['v', 'f', 'e'].filter((x) => x !== w).map((x) => ({ value: String(cnt(kind, x, n)), cause: 'concept', msg: `${WHAT[x]}의 수를 구했어요. ${WHAT[w]}의 수를 구해요.` })),
          { value: String(ans + 1), cause: 'calc', msg: '하나를 더 셌어요. 다시 세어 봐요.' }, { value: String(ans - 1), cause: 'calc', msg: '하나를 빠뜨렸어요. 보이지 않는 것까지 세요.' },
        ].filter((pt) => Number(pt.value) !== ans && Number(pt.value) > 0);
        return {
          text: `${nameOf(kind, n)}의 ${WHAT[w]}은 몇 개인가요?`.replace('꼭짓점은', '꼭짓점은').replace('모서리은', '모서리는').replace('면은', '면은'),
          figure: n <= 8 && lv <= 2 ? (kind === 'prism' ? S.SHAPES.prism(n) : S.SHAPES.pyramid(n)).fig : undefined,
          answer: { type: 'num', value: String(ans), unit: '개' },
          patterns: pats,
          hints: [`${nameOf(kind, n)}의 밑면은 ${nm(n)}각형이라서 ${kind === 'prism' ? '한 밑면의' : '밑면의'} 변이 ${n}개예요.`, `${kindWord(kind)}에서 (${WHAT[w]}의 수) = ${FORMULA[kind][w]}`, `${FORMULA[kind][w].replace(/\(.*\)/, String(n))} = ${ans}`],
          solution: [`${WHAT[w]}의 수 = ${FORMULA[kind][w]}`, `${FORMULA[kind][w].replace(/\(.*\)/, String(n))} = ${ans}(개)`],
          key: `${sub}-count|${n}|${w}`,
          data: { n, w, kind },
        };
      },
      verify(p) { const { n, w, kind } = p.data; return Number(p.answer.value) === cnt(kind, w, n); },
    });
  }

  function reverseTpl(sub, kind) {
    return tpl({
      id: `${sub}-reverse`, sub, style: 'A', styleName: '수를 보고 이름 찾기', levels: [1, 4],
      build(r, lv) {
        const n = r.int(3, lv <= 1 ? 8 : 10);
        const w = kind === 'pyramid' && r.chance(0.5) ? r.pick(['v', 'f']) : r.pick(['v', 'f', 'e']);
        const v = cnt(kind, w, n);
        const step = kind === 'prism' ? { v: `${v} ÷ 2 = ${n}`, f: `${v} - 2 = ${n}`, e: `${v} ÷ 3 = ${n}` }[w] : { v: `${v} - 1 = ${n}`, f: `${v} - 1 = ${n}`, e: `${v} ÷ 2 = ${n}` }[w];
        return {
          text: `${WHAT[w]}이 ${v}개인 ${kindWord(kind)}의 이름을 고르세요.`.replace('모서리이', '모서리가').replace('면이', '면이'),
          answer: { type: 'choice', options: nameOptions(r, kind, n, (x) => `${nameOf(kind, x)}의 ${WHAT[w]}의 수는 ${cnt(kind, w, x)}개예요. ${FORMULA[kind][w]}를 거꾸로 생각해요.`) },
          hints: [`${kindWord(kind)}에서 (${WHAT[w]}의 수) = ${FORMULA[kind][w]}`, '거꾸로 생각해서 밑면의 변의 수를 구해요.', `밑면의 변의 수: ${step} → ${nameOf(kind, n)}`],
          solution: [`밑면의 변의 수: ${step}`, `이름: ${nameOf(kind, n)}`],
          key: `${sub}-reverse|${n}|${w}`,
          data: { name: nameOf(kind, n) },
        };
      },
      verify(p) { return p.answer.options[p.answer.value].text === p.data.name; },
    });
  }

  // 모서리의 길이의 합 (밑면이 정다각형)
  function edgeSumTpl(sub, kind) {
    return tpl({
      id: `${sub}-edgesum`, sub, style: 'A', styleName: '모서리의 길이의 합', levels: [2, 4],
      build(r, lv) {
        const n = r.int(3, lv <= 2 ? 5 : 8), a = r.int(2, 12), h = r.int(3, 20);
        if (a === h) return null;
        const ans = kind === 'prism' ? 2 * n * a + n * h : n * a + n * h;
        const what = kind === 'prism' ? '높이' : '옆면의 모서리(밑면과 만나지 않는 모서리)';
        return {
          text: kind === 'prism'
            ? `밑면이 한 변의 길이가 ${cm(a)}인 정${POLY[n]}이고, 높이가 ${cm(h)}인 ${nameOf(kind, n)}이 있어요. 이 각기둥의 모든 모서리의 길이의 합은 몇 cm인가요?`
            : `밑면이 한 변의 길이가 ${cm(a)}인 정${POLY[n]}이고, 옆면이 모두 ${a}, ${h}, ${h} cm인 이등변삼각형인 ${nameOf(kind, n)}이 있어요. 이 각뿔의 모든 모서리의 길이의 합은 몇 cm인가요?`,
          answer: { type: 'num', value: String(ans), unit: 'cm' },
          patterns: (kind === 'prism'
            ? [{ value: String(n * a + n * h), cause: 'concept', msg: '밑면은 2개예요. 밑면의 모서리는 위아래에 모두 있어요.' }, { value: String(2 * n * a + h), cause: 'concept', msg: `높이와 같은 모서리는 ${n}개예요.` }, { value: String(3 * n * a), cause: 'concept', msg: '모든 모서리의 길이가 같지 않아요. 밑면의 변과 높이를 나누어 생각해요.' }]
            : [{ value: String(2 * n * a + n * h), cause: 'concept', msg: '각뿔의 밑면은 1개예요.' }, { value: String(n * a + h), cause: 'concept', msg: `옆면의 모서리(꼭짓점에서 내려오는 모서리)는 ${n}개예요.` }]).filter((pt) => Number(pt.value) !== ans),
          hints: kind === 'prism'
            ? [`${nameOf(kind, n)}의 모서리는 ${3 * n}개: 밑면의 변 ${2 * n}개 + 높이와 같은 모서리 ${n}개`, `밑면의 변: ${a} × ${2 * n} = ${2 * n * a}, 높이: ${h} × ${n} = ${n * h}`, `${2 * n * a} + ${n * h} = ${ans}(cm)`]
            : [`${nameOf(kind, n)}의 모서리는 ${2 * n}개: 밑면의 변 ${n}개 + ${what} ${n}개`, `밑면: ${a} × ${n} = ${n * a}, 옆 모서리: ${h} × ${n} = ${n * h}`, `${n * a} + ${n * h} = ${ans}(cm)`],
          solution: kind === 'prism'
            ? [`밑면의 변 ${2 * n}개: ${a} × ${2 * n} = ${2 * n * a}(cm)`, `높이와 같은 모서리 ${n}개: ${h} × ${n} = ${n * h}(cm)`, `모두: ${2 * n * a} + ${n * h} = ${ans}(cm)`]
            : [`밑면의 변 ${n}개: ${a} × ${n} = ${n * a}(cm)`, `옆 모서리 ${n}개: ${h} × ${n} = ${n * h}(cm)`, `모두: ${n * a} + ${n * h} = ${ans}(cm)`],
          key: `${sub}-edgesum|${n}|${a}|${h}`,
          data: { n, a, h, kind },
        };
      },
      verify(p) { const { n, a, h, kind } = p.data; return Number(p.answer.value) === (kind === 'prism' ? n * (2 * a + h) : n * (a + h)); },
    });
  }

  // 새로운 유형: 수가 작은 것부터 차례로 (각기둥·각뿔 섞어서)
  const tOrder = tpl({
    id: 'u2s6-order', sub: 'u2s6', style: 'B', styleName: '크기 비교', levels: [1, 4],
    build(r) {
      const items = [];
      for (let t = 0; t < 30 && items.length < 3; t++) {
        const kind = r.pick(['prism', 'pyramid']), n = r.int(3, 9), w = r.pick(['v', 'f', 'e']);
        const v = cnt(kind, w, n);
        if (items.some((x) => x.v === v)) continue;
        items.push({ kind, n, w, v, text: `${nameOf(kind, n)}의 ${WHAT[w]}의 수` });
      }
      if (items.length < 3) return null;
      const L = ['㉠', '㉡', '㉢'];
      const sorted = items.map((x, i) => ({ ...x, l: L[i] })).sort((a, b) => a.v - b.v);
      const right = sorted.map((x) => x.l).join(', ');
      const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((pp) => pp.map((i) => L[i]).join(', '));
      const rev = [...sorted].reverse().map((x) => x.l).join(', ');
      const opts = r.shuffle(perms.filter((x) => x !== right && x !== rev)).slice(0, 2).concat([rev]).map((t) => ({ text: t, correct: false, pattern: { cause: t === rev ? 'condition' : 'calc', msg: t === rev ? '큰 것부터 썼어요. 작은 것부터 차례로 써요.' : '수를 하나씩 구해서 다시 비교해요.' } }));
      opts.push({ text: right, correct: true });
      return {
        text: `수가 작은 것부터 차례로 기호를 쓴 것을 고르세요.\n${items.map((x, i) => `${L[i]} ${x.text}`).join('\n')}`,
        answer: { type: 'choice', options: opts },
        hints: ['각기둥: 꼭짓점 ■×2, 면 ■+2, 모서리 ■×3 / 각뿔: 꼭짓점 ■+1, 면 ■+1, 모서리 ■×2', items.map((x, i) => `${L[i]} ${x.v}개`).join(', '), `작은 것부터: ${right}`],
        solution: [...items.map((x, i) => `${L[i]} ${x.text}: ${x.v}개`), `작은 것부터: ${right}`],
        key: `u2s6-order|${items.map((x) => x.text).join('|')}`,
        data: { right },
      };
    },
    verify(p) { return p.answer.options[p.answer.value].text === p.data.right; },
  });

  // 새로운 유형: 친구들의 말 중 잘못 말한 사람 (구성 요소의 수)
  const FRIENDS = ['서아', '민수', '태하', '은호', '지우', '하린'];
  function claim(r, truth) {
    for (let t = 0; t < 50; t++) {
      const type = r.int(0, 3);
      const kind = r.pick(['prism', 'pyramid']), n = r.int(3, 8);
      if (type === 0) { // 비교: A는 B보다 ○○의 수가 k개 더 많다
        const m = n + r.int(1, 3), w = r.pick(['v', 'f', 'e']);
        const real = cnt(kind, w, m) - cnt(kind, w, n);
        const k = truth ? real : real + r.pick([-1, 1, 2]);
        if (k <= 0) continue;
        return `${nameOf(kind, m)}${kind === 'prism' ? '은' : '은'} ${nameOf(kind, n)}보다 ${WHAT[w]}의 수가 ${k}개 더 많아.`;
      }
      if (type === 1) { // 배
        const w1 = r.pick(['v', 'f', 'e']), w2 = r.pick(['v', 'f', 'e']);
        if (w1 === w2) continue;
        const a = cnt(kind, w1, n), b = cnt(kind, w2, n);
        if (a % b) continue;
        const k = a / b;
        if (k === 1 && truth) return `${nameOf(kind, n)}에서 ${WHAT[w1]}의 수는 ${WHAT[w2]}의 수와 같아.`;
        if (k === 1) continue;
        return truth ? `${nameOf(kind, n)}에서 ${WHAT[w1]}의 수는 ${WHAT[w2]}의 수의 ${k}배야.` : `${nameOf(kind, n)}에서 ${WHAT[w1]}의 수는 ${WHAT[w2]}의 수의 ${k + 1}배야.`;
      }
      if (type === 2) { // 같다
        const w1 = r.pick(['v', 'f', 'e']), w2 = r.pick(['v', 'f', 'e']);
        if (w1 === w2) continue;
        const same = cnt(kind, w1, n) === cnt(kind, w2, n);
        if (same !== truth) continue;
        return `${nameOf(kind, n)}에서 ${WHAT[w1]}의 수와 ${WHAT[w2]}의 수는 같아.`.replace('꼭짓점의 수와', '꼭짓점의 수와').replace('면의 수와', '면의 수와').replace('모서리의 수와', '모서리의 수와');
      }
      const w = r.pick(['v', 'f', 'e']), v = cnt(kind, w, n) + (truth ? 0 : r.pick([-1, 1, 2]));
      if (v <= 0) continue;
      return `${nameOf(kind, n)}의 ${WHAT[w]}은 ${v}개야.`.replace('모서리은', '모서리는');
    }
    return null;
  }
  function friendsTpl(sub) {
    return tpl({
      id: `${sub}-friends`, sub, style: 'B', styleName: '잘못 말한 사람 찾기', levels: [1, 4],
      build(r) {
        const ppl = r.sample(FRIENDS, 3), bad = r.int(0, 2);
        const says = ppl.map((_, i) => claim(r, i !== bad));
        if (says.some((x) => !x) || new Set(says).size < 3) return null;
        const opts = ppl.map((pname, i) => ({ text: pname, correct: i === bad, ...(i === bad ? {} : { pattern: { cause: 'concept', msg: `${pname}의 말은 맞아요. 수를 직접 구해서 확인해 봐요.` } }) }));
        return {
          text: `각기둥과 각뿔에 대해 잘못 말한 사람을 고르세요.\n${ppl.map((pname, i) => `${pname}: "${says[i]}"`).join('\n')}`,
          answer: { type: 'choice', options: opts },
          keepOrder: true,
          hints: ['각기둥: 꼭짓점 ■×2, 면 ■+2, 모서리 ■×3', '각뿔: 꼭짓점 ■+1, 면 ■+1, 모서리 ■×2', `잘못 말한 사람: ${ppl[bad]}`],
          solution: [`${ppl[bad]}의 말이 틀렸어요. 수를 직접 구해 보면 달라요.`],
          key: `${sub}-friends|${says.join('|')}`,
          data: { bad: ppl[bad], says, ppl },
        };
      },
      verify(p) { return p.answer.options[p.answer.value].text === p.data.bad; },
    });
  }

  // 새로운 유형: 수를 합해서 (면의 수 + 모서리의 수 등)
  function sumTpl(sub, kind) {
    return tpl({
      id: `${sub}-sum`, sub, style: 'B', styleName: '구성 요소의 수 더하기', levels: [1, 4],
      build(r, lv) {
        const n = r.int(3, lv <= 2 ? 6 : 10);
        const [w1, w2] = r.sample(['v', 'f', 'e'], 2);
        const a = cnt(kind, w1, n), b = cnt(kind, w2, n), ans = a + b;
        const viaBase = r.chance(0.5) && lv >= 2;
        const text = viaBase
          ? `밑면의 모양이 ${POLY[n] || `${n}각형`}인 ${kindWord(kind)}의 ${WHAT[w1]}의 수와 ${WHAT[w2]}의 수의 합은 몇 개인가요?`
          : `${nameOf(kind, n)}의 ${WHAT[w1]}의 수와 ${WHAT[w2]}의 수의 합은 몇 개인가요?`;
        return {
          text,
          answer: { type: 'num', value: String(ans), unit: '개' },
          patterns: [{ value: String(cnt(kind === 'prism' ? 'pyramid' : 'prism', w1, n) + cnt(kind === 'prism' ? 'pyramid' : 'prism', w2, n)), cause: 'concept', msg: `${kindWord(kind === 'prism' ? 'pyramid' : 'prism')}의 규칙과 헷갈렸어요.` }, { value: String(ans - 2), cause: 'calc', msg: '하나씩 다시 구해 봐요.' }].filter((pt) => Number(pt.value) !== ans && Number(pt.value) > 0),
          hints: [`밑면의 변의 수: ${n}`, `${WHAT[w1]}: ${FORMULA[kind][w1].replace(/\(.*\)/, String(n))} = ${a}, ${WHAT[w2]}: ${FORMULA[kind][w2].replace(/\(.*\)/, String(n))} = ${b}`, `${a} + ${b} = ${ans}`],
          solution: [`${WHAT[w1]}의 수: ${FORMULA[kind][w1].replace(/\(.*\)/, String(n))} = ${a}`, `${WHAT[w2]}의 수: ${FORMULA[kind][w2].replace(/\(.*\)/, String(n))} = ${b}`, `합: ${a} + ${b} = ${ans}(개)`],
          key: `${sub}-sum|${n}|${w1}|${w2}|${viaBase}`,
          data: { n, w1, w2, kind },
        };
      },
      verify(p) { const { n, w1, w2, kind } = p.data; return Number(p.answer.value) === cnt(kind, w1, n) + cnt(kind, w2, n); },
    });
  }

  // ======================================================================
  // u2s3 · u2s4 전개도
  // ======================================================================
  // 밑면: 정다각형, 직사각형, 직각삼각형
  function baseShape(r, lv, opt = {}) {
    const t = opt.only || r.pick(lv <= 2 ? ['reg', 'rect'] : ['reg', 'rect', 'tri']);
    if (t === 'tri') { const tr = r.pick(TRIPLES.slice(0, 3)); const [a, b, c] = r.shuffle(tr); return { n: 3, sides: [a, b, c], angles: S.triAngles(a, b, c), kind: 'tri' }; }
    if (t === 'rect') { let a = r.int(2, 8), b = r.int(2, 8); if (a === b) b = a + 1; return { n: 4, sides: [a, b, a, b], angles: S.regAngles(4), kind: 'rect' }; }
    const n = opt.n || r.int(3, lv <= 2 ? 6 : 8), a = r.int(2, 6);
    return { n, sides: Array(n).fill(a), angles: S.regAngles(n), kind: 'reg' };
  }
  const scaleFor = (sides, H) => 5.4 / Math.max(sides.reduce((s, x) => s + x, 0), H * 1.6);

  const tNetName = tpl({
    id: 'u2s3-name', sub: 'u2s3', style: 'A', styleName: '전개도를 보고 이름 찾기', levels: [1, 4],
    build(r, lv) {
      const n = r.int(3, lv <= 2 ? 6 : 8);
      const k = r.int(0, n - 1), m = r.int(0, n - 1);
      const N = S.net({ sides: Array(n).fill(2), angles: S.regAngles(n), H: lv <= 2 ? 3 : r.int(2, 4), k, m, u: Math.min(0.55, 4.8 / (2 * n)) });
      return {
        text: '전개도를 접었을 때 만들어지는 입체도형의 이름을 고르세요.',
        figure: N.fig,
        answer: { type: 'choice', options: nameOptions(r, 'prism', n, (x) => `밑면(서로 합동인 두 다각형)의 변의 수를 세어 봐요. ${nm(n)}각형이에요.`) },
        hints: ['먼저 서로 합동인 두 밑면을 찾아요. 직사각형이 아닌 두 면이 밑면이에요.', `밑면의 변의 수(또는 옆면의 수)를 세어요: ${n}개`, `밑면이 ${nm(n)}각형 → ${nameOf('prism', n)}`],
        solution: [`밑면: ${nm(n)}각형, 옆면: 직사각형 ${n}개`, `이름: ${nameOf('prism', n)}`],
        key: `u2s3-name|${n}|${k}|${m}`,
        data: { name: nameOf('prism', n) },
      };
    },
    verify(p) { return p.answer.options[p.answer.value].text === p.data.name; },
  });

  // 전개도에서 다른 밑면 찾기 (면에 ㉠㉡…)
  const tNetBase = tpl({
    id: 'u2s3-base', sub: 'u2s3', style: 'A', styleName: '전개도에서 밑면 찾기', levels: [1, 4],
    build(r, lv) {
      const n = r.int(3, lv <= 2 ? 4 : 6);
      const k = r.int(0, n - 1), m = r.int(0, n - 1);
      const cube = n === 4 && r.chance(0.5);
      const N = S.net({ sides: Array(n).fill(2), angles: S.regAngles(n), H: cube ? 2 : 3, k, m, u: Math.min(0.6, 4.8 / (2 * n)), faceLabels: true });
      // 면 번호: 옆면 0..n-1, 윗밑면 n, 아랫밑면 n+1
      const L = S.FACE;
      const given = r.chance(0.5) ? n : n + 1, other = given === n ? n + 1 : n;
      const cand = [other, ...r.shuffle([...Array(n).keys()]).slice(0, 3)];
      const opts = cand.map((i) => ({ text: L[i], correct: i === other, ...(i === other ? {} : { pattern: { cause: 'concept', msg: `${L[i]}은 옆면이에요. 두 밑면은 접었을 때 서로 마주 보는 면이에요.`.replace(`${L[i]}은`, `${L[i]}${j(L[i], '은/는').slice(-1)}`) } }) }));
      return {
        text: `전개도를 접어서 만든 ${nameOf('prism', n)}의 한 밑면이 ${L[given]}일 때, 다른 한 밑면을 고르세요.`,
        figure: N.fig,
        answer: { type: 'choice', options: opts },
        hints: ['각기둥의 두 밑면은 서로 평행해서, 접었을 때 마주 보는 면이에요.', cube ? '사각기둥(정육면체)은 어느 면이든 밑면이 될 수 있어요. 한 줄로 이어진 옆면들의 위와 아래에 붙은 두 면을 찾아요.' : '옆면(직사각형)들은 한 줄로 이어져 있어요. 그 줄의 위와 아래에 붙은 두 면이 밑면이에요.', `다른 한 밑면: ${L[other]}`],
        solution: [`옆면: ${[...Array(n).keys()].map((i) => L[i]).join(', ')}`, `두 밑면: ${L[n]}, ${L[n + 1]} → 다른 한 밑면: ${L[other]}`],
        key: `u2s3-base|${n}|${k}|${m}|${given}`,
        data: { ans: L[other] },
      };
    },
    verify(p) { return p.answer.options[p.answer.value].text === p.data.ans; },
  });

  // 맞닿는 선분 (삼각기둥·사각기둥)
  const segName = (pts, names, a, b) => `선분 ${names[a]}${names[b]}`;
  const tTouch = tpl({
    id: 'u2s3-touch', sub: 'u2s3', style: 'A', styleName: '맞닿는 선분 찾기', levels: [2, 4], weak: ['concept'],
    build(r, lv) {
      const n = lv <= 2 ? 4 : r.pick([3, 4]);
      const sides = n === 3 ? [3, 3, 3] : [2, 3, 2, 3];
      const k = r.int(0, n - 1), m = r.int(0, n - 1);
      const N = S.net({ sides, angles: S.regAngles(n), H: 3.2, k, m, u: 0.62 });
      if (N.pts.length > 14) return null;
      const names = S.LABELS.slice(0, N.pts.length);
      // 이름은 왼쪽 위부터 시계 방향으로 붙이지 않고, 점 순서대로 (전개도마다 달라요)
      S.labelPts(N.fig, N.pts, names);
      const g = r.pick(N.glue);
      const flip = r.chance(0.5);
      const [A, B] = flip ? [g[1], g[0]] : [g[0], g[1]];
      const ans = segName(N.pts, names, B[0], B[1]);
      const others = N.glue.filter((x) => x !== g).flatMap((x) => [x[0], x[1]]).filter((s) => !(s[0] === A[0] && s[1] === A[1]));
      const cand = r.shuffle(others).slice(0, 3).map((s) => segName(N.pts, names, s[0], s[1]));
      const opts = [{ text: ans, correct: true }, ...cand.map((t) => ({ text: t, correct: false, pattern: { cause: 'concept', msg: '접었을 때 그 선분과 만나지 않아요. 점 하나씩 만나는 점을 찾아 따라가 봐요.' } }))];
      if (new Set(opts.map((o) => o.text)).size < 4) return null;
      return {
        text: `전개도를 접었을 때 ${segName(N.pts, names, A[0], A[1])}과 맞닿는 선분을 고르세요.`.replace(/(선분 \S+)과 맞닿는/, (all, s) => `${j(s, '와/과')} 맞닿는`),
        figure: N.fig,
        answer: { type: 'choice', options: opts },
        hints: ['맞닿는 두 선분은 길이가 같아요. 밑면의 변은 그 변과 이어진 옆면의 가로와 맞닿아요.', '꺾인 곳(안쪽으로 오목한 곳)에서부터 지퍼를 닫듯이 차례로 맞닿는 선분을 찾아요. 옆면을 한 줄로 이은 띠의 양 끝도 서로 맞닿아요.', `맞닿는 선분: ${ans}`],
        solution: [`${segName(N.pts, names, A[0], A[1])}${j(segName(N.pts, names, A[0], A[1]), '와/과').slice(-1)} 맞닿는 선분: ${ans}`],
        key: `u2s3-touch|${n}|${k}|${m}|${A.join(',')}`,
        data: { ans },
      };
    },
    verify(p) { return p.answer.options[p.answer.value].text === p.data.ans; },
  });

  // 전개도에서 색칠한 면의 넓이
  const tNetArea = tpl({
    id: 'u2s3-area', sub: 'u2s3', style: 'A', styleName: '전개도에서 색칠한 면의 넓이', levels: [1, 4], weak: ['concept'],
    build(r, lv) {
      const B = baseShape(r, lv, lv >= 3 ? { only: r.pick(['tri', 'rect', 'tri']) } : {});
      const n = B.n, H = r.int(3, 9);
      const k = r.int(0, n - 1), m = r.int(0, n - 1);
      let face = r.int(0, n - 1);
      if (B.kind !== 'reg' && lv >= 3) { const far = [...Array(n).keys()].filter((i) => i !== k && B.sides[i] !== B.sides[k]); if (far.length) face = r.pick(far); }
      const u = scaleFor(B.sides, H);
      const N = S.net({ sides: B.sides, angles: B.angles, H, k, m, u, shade: [face] });
      // 길이 표시: 위 밑면의 변들 (붙은 변 제외)과 옆면 세로
      const top = N.polys.find((p) => p.face === 'top');
      const c = N.center(top.pts);
      const tp = top.pts;
      const sidesLbl = [];
      for (let i = 0; i < tp.length; i++) {
        const a = tp[i], b = tp[(i + 1) % tp.length];
        const len = Math.hypot(a[0] - b[0], a[1] - b[1]) / u;
        if (i === 0) continue; // 옆면에 붙은 변
        sidesLbl.push({ a, b, t: cm(Math.round(len * 100) / 100), c });
      }
      const strip = N.polys.find((p) => p.face === 0).pts;
      sidesLbl.push({ a: strip[0], b: strip[3], t: cm(H), c: [strip[0][0] + 1, strip[0][1] + 1] });
      N.fig.sides = sidesLbl;
      const ans = B.sides[face] * H;
      const wrong = [...new Set(B.sides)].filter((s) => s !== B.sides[face]).map((s) => ({ value: String(s * H), cause: 'concept', msg: `색칠한 옆면의 가로는 접었을 때 맞닿는 밑면의 변과 길이가 같아요. 어느 변과 맞닿는지 다시 찾아요.` }));
      return {
        text: `${nameOf('prism', n)}의 전개도예요. 색칠한 면의 넓이는 몇 cm²인가요?`,
        figure: N.fig,
        answer: { type: 'num', value: String(ans), unit: 'cm²' },
        patterns: [...wrong, { value: String(B.sides[face] + H), cause: 'concept', msg: '넓이는 (가로) × (세로)예요.' }].filter((pt) => Number(pt.value) !== ans),
        hints: ['색칠한 옆면의 세로는 각기둥의 높이와 같아요.', '색칠한 옆면의 가로는 접었을 때 맞닿는 밑면의 변의 길이와 같아요. 옆면은 밑면의 변을 차례로 따라 이어져요.', `가로 ${B.sides[face]} cm, 세로 ${H} cm → ${B.sides[face]} × ${H} = ${ans}(cm²)`],
        solution: [`색칠한 면의 가로: ${B.sides[face]} cm (맞닿는 밑면의 변)`, `세로: ${H} cm (높이)`, `넓이: ${B.sides[face]} × ${H} = ${ans}(cm²)`],
        key: `u2s3-area|${B.sides.join(',')}|${H}|${k}|${m}|${face}`,
        data: { sides: B.sides, H, face },
      };
    },
    verify(p) { const { sides, H, face } = p.data; return Number(p.answer.value) === sides[face] * H; },
  });

  // 전개도의 둘레 (밑면이 정다각형)
  const tPerim = tpl({
    id: 'u2s3-perim', sub: 'u2s3', style: 'A', styleName: '전개도의 둘레', levels: [2, 4],
    build(r, lv) {
      const n = r.int(3, lv <= 2 ? 5 : 7), a = r.int(2, 8), H = r.int(3, 12);
      if (a === H) return null;
      const k = r.int(0, n - 1), m = r.int(0, n - 1);
      const u = scaleFor(Array(n).fill(a), H);
      const N = S.net({ sides: Array(n).fill(a), angles: S.regAngles(n), H, k, m, u });
      const strip = N.polys.find((p) => p.face === 0).pts;
      N.fig.sides = [{ a: strip[0], b: strip[1], t: cm(a), c: [strip[0][0], strip[0][1] + 1] }, { a: strip[0], b: strip[3], t: cm(H), c: [strip[0][0] + 1, strip[0][1]] }];
      const ans = 2 * H + 4 * (n - 1) * a;
      return {
        text: `밑면이 정${POLY[n]}인 ${nameOf('prism', n)}의 전개도예요. 이 전개도의 둘레는 몇 cm인가요?`,
        figure: N.fig,
        answer: { type: 'num', value: String(ans), unit: 'cm' },
        patterns: [{ value: String(2 * n * a + n * H), cause: 'concept', msg: '모서리의 길이의 합이 아니라 전개도의 바깥 둘레를 구해요.' }, { value: String(4 * n * a + 2 * H), cause: 'calc', msg: '밑면이 붙어 있는 변은 둘레가 아니에요.' }].filter((pt) => Number(pt.value) !== ans),
        hints: ['전개도의 둘레는 실선(잘린 모서리)으로 된 바깥쪽 선분의 길이를 모두 더한 거예요.', `${a} cm인 선분과 ${H} cm인 선분이 바깥쪽에 각각 몇 개 있는지 세어요.`, `${a} cm: ${4 * (n - 1)}개, ${H} cm: 2개 → ${a} × ${4 * (n - 1)} + ${H} × 2 = ${ans}(cm)`],
        solution: [`${a} cm인 선분: ${4 * (n - 1)}개 → ${a} × ${4 * (n - 1)} = ${4 * (n - 1) * a}(cm)`, `${H} cm인 선분: 2개 → ${H} × 2 = ${2 * H}(cm)`, `둘레: ${4 * (n - 1) * a} + ${2 * H} = ${ans}(cm)`],
        key: `u2s3-perim|${n}|${a}|${H}|${k}|${m}`,
        data: { n, a, H },
      };
    },
    verify(p) { const { n, a, H } = p.data; return Number(p.answer.value) === 2 * H + 4 * (n - 1) * a; },
  });

  // 전개도가 될 수 있는 것 고르기 (새로운 유형)
  const validTpl = (sub) => tpl({
    id: `${sub}-valid`, sub, style: 'B', styleName: '전개도 고르기', levels: [1, 4],
    build(r) {
      const n = r.int(4, 6);
      const k = r.int(0, n - 2), m = r.int(0, n - 2);
      const make = () => S.net({ sides: Array(n).fill(2), angles: S.regAngles(n), H: 2.6, k, m, u: 0.4 }).fig;
      const good = make();
      // 옆면 수가 다른 전개도: 밑면은 그대로 두고 오른쪽 끝 옆면을 하나 빼거나 더해요
      const same = (p, q) => Math.abs(p[0] - q[0]) < 1e-9 && Math.abs(p[1] - q[1]) < 1e-9;
      const isSeg = (sg, p, q) => (same(sg.a, p) && same(sg.b, q)) || (same(sg.a, q) && same(sg.b, p));
      const wrongCount = (d) => {
        const f = make();
        const [t0, t1, b1, b0] = f.polys[n - 1].pts, w = t1[0] - t0[0];
        if (d > 0) {
          const t2 = [t1[0] + w, t1[1]], b2 = [b1[0] + w, b1[1]];
          f.polys.push({ pts: [t1, t2, b2, b1], cls: 'netface' });
          f.segs.forEach((sg) => { if (isSeg(sg, t1, b1)) sg.cls = 'dash'; });
          f.segs.push({ a: t1, b: t2, cls: 'box' }, { a: b1, b: b2, cls: 'box' }, { a: t2, b: b2, cls: 'box' });
        } else {
          f.polys.splice(n - 1, 1);
          f.segs = f.segs.filter((sg) => !isSeg(sg, t0, t1) && !isSeg(sg, b0, b1) && !isSeg(sg, t1, b1));
          f.segs.forEach((sg) => { if (isSeg(sg, t0, b0)) sg.cls = 'box'; });
        }
        return f;
      };
      // 두 밑면이 같은 쪽 (접으면 겹쳐요)
      const sameSide = S.net({ sides: Array(n).fill(2), angles: S.regAngles(n), H: 2.6, k: 0, m: n >= 4 ? 2 : 1, u: 0.4, sameSide: true }).fig;
      const opts = r.shuffle([
        { key: 'good', figure: good, text: '맞는 전개도', correct: true },
        { key: 'less', figure: wrongCount(-1), text: '옆면이 모자라요', correct: false, pattern: { cause: 'concept', msg: `옆면의 수는 한 밑면의 변의 수와 같아야 해요. 이 전개도는 옆면이 ${n - 1}개예요.` } },
        { key: 'more', figure: wrongCount(1), text: '옆면이 많아요', correct: false, pattern: { cause: 'concept', msg: `옆면의 수는 한 밑면의 변의 수와 같아야 해요. 이 전개도는 옆면이 ${n + 1}개예요.` } },
        { key: 'same', figure: sameSide, text: '밑면이 같은 쪽', correct: false, pattern: { cause: 'concept', msg: '두 밑면이 옆면의 같은 쪽에 있으면 접었을 때 겹쳐요. 두 밑면은 위와 아래에 하나씩 있어야 해요.' } },
      ]);
      return {
        text: `${nameOf('prism', n)}의 전개도를 고르세요.`,
        answer: { type: 'choice', options: opts },
        keepOrder: true,
        hints: ['전개도는 접었을 때 겹치는 면이 없어야 해요.', `${nameOf('prism', n)}의 전개도에는 ${nm(n)}각형 밑면 2개, 직사각형 옆면 ${n}개가 있어요.`, '두 밑면은 옆면 띠의 위와 아래에 하나씩 붙어 있어야 해요.'],
        solution: [`밑면 2개, 옆면 ${n}개이고 접었을 때 겹치지 않는 것이 ${nameOf('prism', n)}의 전개도예요.`],
        key: `${sub}-valid|${n}|${k}|${m}`,
        data: {},
      };
    },
    verify(p) { return p.answer.options[p.answer.value].key === 'good'; },
  });

  // 전개도 그리기: □ 안에 알맞은 길이
  const tNetBlank = tpl({
    id: 'u2s4-blank', sub: 'u2s4', style: 'A', styleName: '전개도의 길이', levels: [1, 4],
    build(r, lv) {
      const B = baseShape(r, lv, { only: lv <= 2 ? 'rect' : r.pick(['rect', 'tri']) });
      const n = B.n, H = r.int(3, 9);
      if (B.sides.includes(H)) return null;
      const k = r.int(0, n - 1), m = r.int(0, n - 1);
      const u = scaleFor(B.sides, H);
      const N = S.net({ sides: B.sides, angles: B.angles, H, k, m, u });
      // 겨냥도 대신 글로 각기둥의 길이를 알려 주고, 전개도의 한 선분에 □
      const strip = (i) => N.polys.find((p) => p.face === i).pts;
      const choices = [];
      for (let i = 0; i < n; i++) if (i !== k) choices.push({ a: strip(i)[0], b: strip(i)[1], len: B.sides[i], c: [strip(i)[0][0], strip(i)[0][1] + 1] });
      choices.push({ a: strip(n - 1)[1], b: strip(n - 1)[2], len: H, c: [strip(n - 1)[1][0] - 1, strip(n - 1)[1][1]] });
      const top = N.polys.find((p) => p.face === 'top'), c = N.center(top.pts);
      for (let i = 1; i < top.pts.length; i++) { const a = top.pts[i], b = top.pts[(i + 1) % top.pts.length]; choices.push({ a, b, len: Math.round((Math.hypot(a[0] - b[0], a[1] - b[1]) / u) * 100) / 100, c }); }
      const pick = r.pick(choices);
      N.fig.sides = [{ a: pick.a, b: pick.b, t: '□ cm', c: pick.c }];
      const desc = B.kind === 'rect' ? `밑면이 가로 ${B.sides[0]} cm, 세로 ${B.sides[1]} cm인 직사각형이고 높이가 ${H} cm인 사각기둥` : `밑면이 세 변의 길이가 ${B.sides.join(' cm, ')} cm인 삼각형이고 높이가 ${H} cm인 삼각기둥`;
      return {
        text: `${desc}의 전개도예요. □ 안에 알맞은 수를 쓰세요.`,
        figure: N.fig,
        answer: { type: 'num', value: String(pick.len), unit: 'cm' },
        patterns: [...new Set([...B.sides, H])].filter((x) => x !== pick.len).map((x) => ({ value: String(x), cause: 'concept', msg: '접었을 때 맞닿는 선분의 길이가 같아요. □인 선분이 어느 모서리가 되는지 생각해요.' })),
        hints: ['옆면의 세로는 각기둥의 높이와 같아요.', '옆면의 가로와 밑면의 변은 접었을 때 맞닿아서 길이가 같아요. 옆면은 밑면의 변을 차례로 따라 이어져요.', `□ 안에 알맞은 수: ${pick.len}`],
        solution: [`□인 선분은 접었을 때 길이가 ${pick.len} cm인 모서리가 돼요.`, `□: ${pick.len}`],
        key: `u2s4-blank|${B.sides.join(',')}|${H}|${k}|${m}|${pick.a.join(',')}|${pick.b.join(',')}`,
        data: { len: pick.len },
      };
    },
    verify(p) { return Number(p.answer.value) === p.data.len; },
  });

  const tNetCount = tpl({
    id: 'u2s4-count', sub: 'u2s4', style: 'A', styleName: '전개도를 그리기 전에', levels: [1, 4],
    build(r, lv) {
      const n = r.int(3, lv <= 2 ? 6 : 10);
      const ask = r.pick(['side', 'base', 'fold', 'cut']);
      const Q = {
        side: ['옆면을 몇 개 그려야 하나요?', n, `옆면의 수는 한 밑면의 변의 수와 같아요: ${n}개`],
        base: ['밑면을 몇 개 그려야 하나요?', 2, '각기둥의 밑면은 2개예요.'],
        fold: ['점선(접는 선)은 몇 개인가요?', n + 1, `면이 ${n + 2}개이고 서로 붙어 있는 곳이 접는 선이에요. 접는 선의 수: (면의 수) - 1 = ${n + 2} - 1 = ${n + 1}`],
        cut: ['자른 모서리는 몇 개인가요?', 2 * n - 1, `모서리 ${3 * n}개 중에서 접는 선 ${n + 1}개를 뺀 나머지를 잘라요: ${3 * n} - ${n + 1} = ${2 * n - 1}`],
      }[ask];
      const ans = Q[1];
      return {
        text: `${nameOf('prism', n)}의 전개도를 그리려고 해요. ${Q[0]}`,
        answer: { type: 'num', value: String(ans), unit: '개' },
        patterns: [{ value: String(n + 2), cause: 'condition', msg: '면의 수가 아니라 물어본 것을 구해요.' }, { value: String(3 * n), cause: 'concept', msg: '모서리를 모두 자르면 면이 모두 떨어져요. 일부만 잘라요.' }, { value: String(ask === 'side' ? n - 1 : n), cause: 'calc', msg: '다시 세어 봐요.' }].filter((pt) => Number(pt.value) !== ans && Number(pt.value) > 0),
        hints: [`${nameOf('prism', n)}: 밑면 2개, 옆면 ${n}개, 모서리 ${3 * n}개`, '전개도에서 면과 면이 붙어 있는 곳은 접는 선(점선), 떨어진 곳은 자른 모서리(실선)예요.', Q[2]],
        solution: [Q[2], `답: ${ans}개`],
        key: `u2s4-count|${n}|${ask}`,
        data: { n, ask, ans },
      };
    },
    verify(p) { const { n, ask } = p.data; return Number(p.answer.value) === ({ side: n, base: 2, fold: n + 1, cut: 2 * n - 1 })[ask]; },
  });

  // 새로운 유형: 전개도를 접었을 때 색칠한 면과 수직으로 만나는 면의 수
  const tPerp = tpl({
    id: 'u2s3-perp', sub: 'u2s3', style: 'B', styleName: '수직으로 만나는 면', levels: [1, 4],
    build(r, lv) {
      const rect = r.chance(0.5);
      const n = rect ? 4 : r.int(3, lv <= 2 ? 6 : 8);
      const k = r.int(0, n - 1), m = r.int(0, n - 1);
      const baseShaded = !rect || r.chance(0.5);
      const shade = baseShaded ? [r.pick(['top', 'bot'])] : [r.int(0, n - 1)];
      const sides = rect ? [2, 3, 2, 3] : Array(n).fill(2);
      const N = S.net({ sides, angles: S.regAngles(n), H: 3, k, m, u: Math.min(0.55, 4.8 / sides.reduce((a2, b2) => a2 + b2, 0)), shade });
      const ans = baseShaded ? n : 4;
      return {
        text: `${nameOf('prism', n)}의 전개도예요. 전개도를 접었을 때 색칠한 면과 수직으로 만나는 면은 몇 개인가요?`,
        figure: N.fig,
        answer: { type: 'num', value: String(ans), unit: '개' },
        patterns: [{ value: String(baseShaded ? 1 : 2), cause: 'concept', msg: baseShaded ? '평행한 면이 아니라 수직인 면을 세요. 밑면과 수직인 면은 옆면이에요.' : '두 밑면만 센 것 같아요. 직사각형 밑면의 사각기둥은 이웃한 옆면도 수직이에요.' }, { value: String(n + 1), cause: 'concept', msg: '마주 보는(평행한) 면은 수직이 아니에요.' }].filter((pt) => Number(pt.value) !== ans),
        hints: ['각기둥에서 밑면과 옆면은 수직으로 만나요. 마주 보는 면은 평행해요.', baseShaded ? '색칠한 면은 밑면이에요. 밑면과 수직인 면은 옆면 전체예요.' : '색칠한 옆면은 두 밑면과 수직이에요. 밑면이 직사각형이면 이웃한 두 옆면과도 수직이에요.', `수직으로 만나는 면: ${ans}개`],
        solution: [baseShaded ? `밑면과 수직인 면 = 옆면 ${n}개` : '옆면과 수직인 면: 두 밑면 2개 + 이웃한 옆면 2개', `답: ${ans}개`],
        key: `u2s3-perp|${n}|${k}|${m}|${shade}`,
        data: { ans },
      };
    },
    verify(p) { return Number(p.answer.value) === p.data.ans; },
  });

  // 새로운 유형: 바르게 설명한 것 고르기 (O/X 문장 모음에서)
  function tPick(sub) {
    return tpl({
      id: `${sub}-pick`, sub, style: 'B', styleName: '바른 설명 고르기', levels: [1, 4],
      build(r) {
        const T0 = OX[sub].filter((x) => x[1]), F0 = OX[sub].filter((x) => !x[1]);
        const wantTrue = r.chance(0.6);
        const right = r.pick(wantTrue ? T0 : F0);
        const others = r.sample(wantTrue ? F0 : T0, Math.min(3, (wantTrue ? F0 : T0).length));
        if (others.length < 3) return null;
        const opts = [{ text: right[0], correct: true }, ...others.map((x) => ({ text: x[0], correct: false, pattern: { cause: 'concept', msg: `${wantTrue ? '틀린 설명이에요' : '맞는 설명이에요'}. ${x[2]}.` } }))];
        return {
          text: `각기둥에 대해 ${wantTrue ? '바르게' : '잘못'} 설명한 것을 고르세요.`,
          answer: { type: 'choice', options: opts },
          hints: ['각기둥: 서로 평행하고 합동인 두 밑면, 직사각형 옆면, 밑면과 옆면은 수직', '문장을 하나씩 그림과 맞춰 봐요.', `${wantTrue ? '바른' : '잘못된'} 설명: ${right[0]}`],
          solution: [`${right[0]} → ${right[1] ? '맞아요' : '틀려요'}. ${right[2]}.`],
          key: `${sub}-pick|${right[0]}|${wantTrue}`,
          data: { right: right[0] },
        };
      },
      verify(p) { return p.answer.options[p.answer.value].text === p.data.right; },
    });
  }

  // ======================================================================
  // u2s5 각뿔 알아보기
  // ======================================================================
  const tPyrParts = tpl({
    id: 'u2s5-parts', sub: 'u2s5', style: 'A', styleName: '밑면과 옆면', levels: [1, 4],
    build(r, lv) {
      const n = r.int(3, lv <= 2 ? 6 : 8);
      const ask = r.pick(['base', 'side', 'apex', 'touch']);
      const Q = { base: ['밑면은 몇 개인가요?', 1, '각뿔의 밑면은 1개예요.'], side: ['옆면은 몇 개인가요?', n, `옆면의 수는 밑면의 변의 수와 같아요: ${n}개`], apex: ['각뿔의 꼭짓점은 몇 개인가요?', 1, '옆면이 모두 만나는 점, 각뿔의 꼭짓점은 1개예요.'], touch: ['밑면과 만나는 면은 몇 개인가요?', n, `밑면과 만나는 면은 옆면이에요: ${n}개`] }[ask];
      const ans = Q[1];
      return {
        text: `${nameOf('pyramid', n)}을 보고 물음에 답하세요.\n${Q[0]}`,
        figure: S.SHAPES.pyramid(n).fig,
        answer: { type: 'num', value: String(ans), unit: '개' },
        patterns: [{ value: String(n + 1), cause: 'condition', msg: '면 전체의 수가 아니에요. 물어본 것만 세요.' }, { value: String(ask === 'base' ? 2 : ask === 'apex' ? n + 1 : n - 1), cause: 'concept', msg: ask === 'base' ? '각기둥과 달리 각뿔의 밑면은 1개예요.' : ask === 'apex' ? '꼭짓점 전체가 아니라 "각뿔의 꼭짓점"은 맨 위의 한 점이에요.' : '보이지 않는 면까지 세요.' }].filter((pt) => Number(pt.value) !== ans && Number(pt.value) > 0),
        hints: ['각뿔에서 밑에 놓인 면이 밑면, 밑면과 만나는 삼각형이 옆면이에요.', `밑면은 ${nm(n)}각형이라 변이 ${n}개예요.`, Q[2]],
        solution: [Q[2], `답: ${ans}개`],
        key: `u2s5-parts|${n}|${ask}`,
        data: { n, ask, ans },
      };
    },
    verify(p) { const { n, ask } = p.data; return Number(p.answer.value) === ({ base: 1, side: n, apex: 1, touch: n })[ask]; },
  });

  // 각뿔의 높이: 비스듬한 모서리, 밑면의 변, 높이(점선)
  function pyrHeightFig(n, e, b, h) {
    const D = S.solid('pyramid', S.regular(n, 1.5), 2.6, { scale: 48, pad: 1 });
    const foot = [0, 0];
    D.fig.segs.push({ a: D.apex, b: foot, cls: 'dash' });
    const front = D.B[0], right = D.B[1];
    const left = D.B.reduce((m, p) => (p[0] < m[0] ? p : m), D.B[0]);
    D.fig.angles = [{ v: foot, a: D.apex, b: [0.5, 0], right: true }];
    D.fig.sides = [
      { a: D.apex, b: left, t: cm(e), c: [3, 0], d: 0.5 }, // 비스듬한 모서리: 왼쪽 바깥
      { a: front, b: right, t: cm(b), c: [0, -3] }, // 밑면의 변: 아래
      { a: D.apex, b: foot, t: `높이 ${cm(h)}`, c: [-3, -1.2], d: 1.25 }, // 높이: 점선 오른쪽
    ];
    return D.fig;
  }
  const tPyrHeight = tpl({
    id: 'u2s5-height', sub: 'u2s5', style: 'A', styleName: '각뿔의 높이', levels: [1, 4],
    build(r) {
      const n = r.int(3, 6), h = r.int(5, 15), e = h + r.int(1, 5), b = r.int(4, 12);
      if (b === h || b === e) return null;
      return {
        text: '각뿔의 높이는 몇 cm인가요?',
        figure: pyrHeightFig(n, e, b, h),
        answer: { type: 'num', value: String(h), unit: 'cm' },
        patterns: [{ value: String(e), cause: 'concept', msg: '비스듬한 모서리의 길이는 높이가 아니에요. 높이는 각뿔의 꼭짓점에서 밑면에 수직으로 내린 선분이에요.' }, { value: String(b), cause: 'concept', msg: '밑면의 변의 길이예요. 높이는 꼭짓점에서 밑면에 수직인 선분이에요.' }],
        hints: ['각뿔의 높이는 각뿔의 꼭짓점에서 밑면에 수직인 선분의 길이예요.', '직각 표시가 있는 점선을 찾아요.', `높이: ${h} cm`],
        solution: [`꼭짓점에서 밑면에 수직인 선분(점선): ${h} cm`, `높이: ${h} cm`],
        key: `u2s5-height|${n}|${e}|${b}|${h}`,
        data: { h },
      };
    },
    verify(p) { return Number(p.answer.value) === p.data.h; },
  });

  M5.addTemplates([
    findTpl('u2s1', 'prism'), tFaces, tHeight, shapeTpl('u2s1', 'prism'), oxTpl('u2s1'),
    nameTpl('u2s2', 'prism'), countTpl('u2s2', 'prism'), reverseTpl('u2s2', 'prism'), edgeSumTpl('u2s2', 'prism'), sumTpl('u2s2', 'prism'), friendsTpl('u2s2'),
    tNetName, tNetBase, tTouch, tNetArea, tPerim, validTpl('u2s3'), tPerp, tPick('u2s1'),
    tNetBlank, tNetCount, oxTpl('u2s4'), validTpl('u2s4'),
    findTpl('u2s5', 'pyramid'), tPyrParts, tPyrHeight, shapeTpl('u2s5', 'pyramid'), oxTpl('u2s5'),
    nameTpl('u2s6', 'pyramid'), countTpl('u2s6', 'pyramid'), reverseTpl('u2s6', 'pyramid'), edgeSumTpl('u2s6', 'pyramid'), sumTpl('u2s6', 'pyramid'), tOrder,
  ]);
  M5.u2 = { PRISM, PYR, WHAT, FORMULA, cnt, nameOf, kindWord, POLY, lyingTri, pyrHeightFig, baseShape, scaleFor, nameOptions, TRIPLES };
})();
