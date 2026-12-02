// 문제집 오답 세트 (부모님이 보낸 문제집 사진에서 Claude가 옮겨 적은 문제) — 6학년 1학기
//
// 세트를 추가하는 방법 (Claude가 할 일):
//   1. 사진 속 문제를 글(text)과 그림(figure)으로 옮겨 적어요. 사진 파일은 올리지 않아요.
//   2. 정답(answer)을 직접 계산해 확인하고, 아이가 쓴 답(childAnswer, childValue)이 있으면 왜 틀렸는지(diagnosis)를 적어요.
//      diagnosis.cause: concept(개념 부족) | calc(계산 실수) | condition(조건 놓침) | form(약분·표현 미완성)
//   3. 풀이(solution)는 한 단계씩 열어 보는 줄 목록, 힌트(hints)는 꼭 3개.
//   4. 연습 문제(practice)는 같은 유형의 문제 틀 { tid, level }을 먼저 써요.
//   5. node tests/run.js 로 검사한 뒤 main에 올려요.
//   kind: 'wrong'(틀린 문제) | 'unknown'(모르는 문제·안 푼 문제, 풀이부터)
//   아이 답을 정확히 읽을 수 없을 때: childAnswer·diagnosis 대신 mistakes: [{ value, cause, title, msg }, …] (2개 이상)
//   객관식(choice) 답은 보기 번호(0부터)로 적고, 아이가 고른 보기와 실수 보기에는 pattern { cause, title, msg }를 달아요.
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const S = M5.solid, U = M5.u2;
  const D = '2026-12-02';
  const cm = (v) => `${v} cm`;
  const NAMES = (kind, ns) => ns.map((n) => U.nameOf(kind, n));

  // ---------- 그림 ----------
  // 38쪽 16번: 밑면이 사다리꼴인 사각기둥의 전개도 (점 이름은 문제집과 같게)
  const N16 = (() => {
    const u = 0.42, s = Math.sqrt(5);
    const X = [0, 5, 5 + s, 8 + s, 8 + 2 * s].map((x) => x * u), H = 4 * u;
    const P = { ㄴ: [X[0], 0], ㅍ: [X[1], 0], ㅌ: [X[2], 0], ㅋ: [X[3], 0], ㅊ: [X[4], 0], ㄷ: [X[0], H], ㄹ: [X[1], H], ㅁ: [X[2], H], ㅇ: [X[3], H], ㅈ: [X[4], H], ㄱ: [1 * u, -2 * u], ㅎ: [4 * u, -2 * u], ㅂ: [X[2] - 1 * u, H + 2 * u], ㅅ: [X[3] + 1 * u, H + 2 * u] };
    const L = (a, b, cls = 'box') => ({ a: P[a], b: P[b], cls });
    const c = [(X[0] + X[4]) / 2, H / 2];
    return {
      type: 'geo',
      polys: [{ pts: [P.ㄴ, P.ㅊ, P.ㅈ, P.ㄷ], cls: 'netface' }, { pts: [P.ㄴ, P.ㄱ, P.ㅎ, P.ㅍ], cls: 'netface' }, { pts: [P.ㅁ, P.ㅇ, P.ㅅ, P.ㅂ], cls: 'netface' }],
      segs: [L('ㄴ', 'ㄱ'), L('ㄱ', 'ㅎ'), L('ㅎ', 'ㅍ'), L('ㅍ', 'ㅊ'), L('ㅊ', 'ㅈ'), L('ㅈ', 'ㅇ'), L('ㅇ', 'ㅅ'), L('ㅅ', 'ㅂ'), L('ㅂ', 'ㅁ'), L('ㅁ', 'ㄷ'), L('ㄷ', 'ㄴ'),
        L('ㄴ', 'ㅍ', 'dash'), L('ㅍ', 'ㄹ', 'dash'), L('ㅌ', 'ㅁ', 'dash'), L('ㅋ', 'ㅇ', 'dash'), L('ㅁ', 'ㅇ', 'dash')],
      labels: Object.entries(P).map(([t, p]) => ({ p, t, c: t === 'ㄱ' || t === 'ㅎ' ? [2.5 * 0.42, 0] : t === 'ㅂ' || t === 'ㅅ' ? [X[2] + 1.5 * 0.42, H] : c, d: 0.32 })),
      scale: 46, pad: 0.6, title: '사각기둥의 전개도',
    };
  })();

  // 48쪽 2번: 눕혀 놓은 삼각기둥 (밑면: 5, 12, 13 cm인 직각삼각형, 높이 6 cm)
  const F48_2 = (() => {
    const sc = 2.6 / 12;
    const Dd = S.lying([[0, 0], [12 * sc, 0], [0, 5 * sc]], 1.9, { scale: 46, pad: 1.3 });
    const back = Dd.Bk[Dd.map.findIndex((p) => p[0] === 12 * sc && p[1] === 0)];
    Dd.fig.sides = [{ a: [0, 0], b: [12 * sc, 0], t: '12 cm', c: [1, -1] }, { a: [0, 0], b: [0, -5 * sc], t: '5 cm', c: [1, -0.5] }, { a: [12 * sc, 0], b: [0, -5 * sc], t: '13 cm', c: [0, 0], d: 0.35 }, { a: [12 * sc, 0], b: back, t: '6 cm', c: [12 * sc, -5 * sc] }];
    Dd.fig.angles = [{ v: [0, 0], a: [1, 0], b: [0, -1], right: true }];
    return Dd.fig;
  })();

  // 48쪽 3번: 눕혀 놓은 사각기둥(밑면 사다리꼴) + 사각뿔
  const F48_3 = (() => {
    const sc = 2.8 / 12;
    const fr = [[0, 0], [12 * sc, 0], [12 * sc, 8 * sc], [6 * sc, 8 * sc]];
    const Pz = S.lying(fr, 1.7, { scale: 34 });
    const sides = [{ a: [0, 0], b: [12 * sc, 0], t: '12 cm', c: [1, -1] }, { a: [12 * sc, 0], b: [12 * sc, -8 * sc], t: '8 cm', c: [0, -1] }, { a: [0, 0], b: [6 * sc, -8 * sc], t: '10 cm', c: [3, 0] }, { a: [6 * sc, -8 * sc], b: [12 * sc, -8 * sc], t: '6 cm', c: [1, 2] }];
    const back = Pz.Bk[Pz.map.findIndex((p) => p[0] === 12 * sc && p[1] === 0)];
    sides.push({ a: [12 * sc, 0], b: back, t: '6 cm', c: [12 * sc, -4] });
    const g = U.pyrHeightFig(4, 10, 6, 8);
    const dx = 6.6, sh = (p) => [p[0] + dx, p[1]];
    return {
      type: 'geo',
      polys: [...Pz.fig.polys, ...g.polys.map((p) => ({ ...p, pts: p.pts.map(sh) }))],
      segs: [...Pz.fig.segs, ...g.segs.map((sg) => ({ ...sg, a: sh(sg.a), b: sh(sg.b) }))],
      sides: [...sides, ...g.sides.map((s2) => ({ ...s2, a: sh(s2.a), b: sh(s2.b), c: sh(s2.c) }))],
      angles: [{ v: [12 * sc, 0], a: [0, 0], b: [12 * sc, -1], right: true }, ...g.angles.map((q) => ({ ...q, v: sh(q.v), a: sh(q.a), b: sh(q.b) }))],
      scale: 34, pad: 1.3, title: '각기둥과 각뿔',
    };
  })();

  // 50쪽 14번: 오각기둥의 전개도 (밑면의 변 3, 3, 4, 4 cm, 높이 5 cm), 맨 오른쪽 옆면 색칠
  const F50_14 = (() => {
    const u = 0.3, r5 = Math.sqrt(5);
    const X = [0, 3, 7, 11, 15, 18].map((x) => x * u), H = 5 * u;
    const polys = [], segs = [];
    for (let i = 0; i < 5; i++) polys.push({ pts: [[X[i], 0], [X[i + 1], 0], [X[i + 1], H], [X[i], H]], cls: i === 4 ? 'shade' : 'netface' });
    const top = [[X[2], 0], [X[3], 0], [X[3], -4 * u], [X[2] + 2 * u, -(4 + r5) * u], [X[2], -4 * u]];
    const bot = [[X[1], H], [X[2], H], [X[2], H + 4 * u], [X[1] + 2 * u, H + (4 + r5) * u], [X[1], H + 4 * u]];
    polys.push({ pts: top, cls: 'netface' }, { pts: bot, cls: 'netface' });
    const ring = (pts, skip) => pts.forEach((p, i) => { if (i !== skip) segs.push({ a: p, b: pts[(i + 1) % pts.length], cls: 'box' }); });
    ring(top, 0); ring(bot, 0);
    segs.push({ a: [X[0], 0], b: [X[2], 0], cls: 'box' }, { a: [X[3], 0], b: [X[5], 0], cls: 'box' }, { a: [X[0], H], b: [X[1], H], cls: 'box' }, { a: [X[2], H], b: [X[5], H], cls: 'box' }, { a: [X[0], 0], b: [X[0], H], cls: 'box' }, { a: [X[5], 0], b: [X[5], H], cls: 'box' });
    for (let i = 1; i < 5; i++) segs.push({ a: [X[i], 0], b: [X[i], H], cls: 'dash' });
    segs.push({ a: [X[2], 0], b: [X[3], 0], cls: 'dash' }, { a: [X[1], H], b: [X[2], H], cls: 'dash' });
    const tc = [X[2] + 2 * u, -3 * u];
    return { type: 'geo', polys, segs, sides: [{ a: top[2], b: top[3], t: '3 cm', c: tc }, { a: top[3], b: top[4], t: '3 cm', c: tc }, { a: top[1], b: top[2], t: '4 cm', c: tc }, { a: top[4], b: top[0], t: '4 cm', c: tc }, { a: [X[0], 0], b: [X[0], H], t: '5 cm', c: [X[1], H / 2] }], scale: 50, pad: 0.8, title: '오각기둥의 전개도' };
  })();

  // 50쪽 15번: 정육각형 밑면의 각기둥 전개도, 옆면 3개를 이어서 색칠
  const F50_15 = (() => {
    const N = S.net({ sides: Array(6).fill(3), angles: S.regAngles(6), H: 6, k: 2, m: 3, u: 0.3, shade: [2, 3, 4] });
    const st = N.polys.find((p) => p.face === 0).pts, tp = N.polys.find((p) => p.face === 'top').pts;
    N.fig.sides = [{ a: st[0], b: st[3], t: '6 cm', c: [st[0][0] + 1, st[0][1]] }, { a: tp[2], b: tp[3], t: '3 cm', c: N.center(tp) }];
    return N.fig;
  })();

  // 51쪽 1번: 각기둥·각뿔 고르기 (가 사각뿔, 나 사각뿔대, 다 삼각기둥, 라 거꾸로 놓인 오각뿔 대신 육각뿔, 마 원뿔, 바 밑면이 사다리꼴인 사각기둥)
  const SH51 = [S.SHAPES.pyramid(4), S.SHAPES.frustum(4), S.SHAPES.prism(3), S.SHAPES.pyramid(5), S.SHAPES.cone(), S.SHAPES.trapPrism()];
  const KEYS51 = ['가', '나', '다', '라', '마', '바'];

  // 51쪽 5번: 밑면이 육각형인 각기둥의 전개도
  const F51_5 = S.net({ sides: Array(6).fill(2), angles: S.regAngles(6), H: 3, k: 0, m: 2, u: 0.42 }).fig;

  const choice = (texts, right, pats) => ({ type: 'choice', value: right, options: texts.map((t, i) => Object.assign({ text: t, correct: i === right }, pats[i] ? { pattern: pats[i] } : {})) });

  M5.addHomework([
    {
      id: `${D}-p38-16`, date: D, source: '2단원 38쪽 16번', title: '전개도에서 맞닿는 선분', kind: 'wrong', sub: 'u2s3',
      problem: {
        text: '전개도를 접었을 때 선분 ㄱㅎ과 맞닿는 선분을 고르세요.',
        figure: N16,
        answer: choice(['선분 ㅋㅌ', '선분 ㅍㅌ', '선분 ㅋㅊ', '선분 ㅂㅅ'], 0, [null,
          { cause: 'concept', title: '바로 옆 옆면의 선분을 골랐어요', msg: '선분 ㅍㅌ은 밑면의 변 ㅎㅍ과 맞닿아요. 점 ㅍ에서부터 지퍼처럼 차례로: ㅎㅍ ↔ ㅍㅌ, 그다음 ㄱㅎ ↔ ㅌㅋ이에요.' },
          { cause: 'concept', title: '한 칸 더 간 선분을 골랐어요', msg: '선분 ㅋㅊ은 밑면의 변 ㄱㄴ과 맞닿아요. ㄱㅎ은 그 앞의 옆면(ㅌㅋ)과 맞닿아요.' },
          { cause: 'condition', title: '다른 밑면의 변을 골랐어요', msg: '선분 ㅂㅅ은 아래쪽 밑면의 변이에요. 위쪽 밑면의 변 ㄱㅎ은 옆면의 윗변과 맞닿아요.' }]),
      },
      mistakes: [
        { value: 1, cause: 'concept', title: '바로 옆 옆면의 선분을 골랐어요', msg: '선분 ㅍㅌ은 밑면의 변 ㅎㅍ과 맞닿아요. 점 ㅍ에서부터 지퍼처럼 차례로: ㅎㅍ ↔ ㅍㅌ, 그다음 ㄱㅎ ↔ ㅌㅋ이에요.' },
        { value: 2, cause: 'concept', title: '한 칸 더 간 선분을 골랐어요', msg: '선분 ㅋㅊ은 밑면의 변 ㄱㄴ과 맞닿아요. ㄱㅎ은 그 앞의 옆면(ㅌㅋ)과 맞닿아요.' },
      ],
      hints: ['위쪽 밑면 ㄱㄴㅍㅎ은 옆면 ㄴㅍ에 붙어 있어요. 밑면의 나머지 변들이 오른쪽 옆면들의 윗변과 차례로 맞닿아요.', '점 ㅍ에서 시작해요: 변 ㅎㅍ은 바로 옆 옆면의 윗변 ㅍㅌ과 맞닿아요. 그러면 점 ㅎ과 점 ㅌ이 만나요.', '그다음 변 ㄱㅎ은 그다음 옆면의 윗변 ㅌㅋ과 맞닿아요 (ㅎ ↔ ㅌ, ㄱ ↔ ㅋ).'],
      solution: ['위쪽 밑면은 옆면 ㄴㄷㄹㅍ의 윗변 ㄴㅍ에 붙어 있어요.', '변 ㅎㅍ ↔ 선분 ㅍㅌ (점 ㅎ과 점 ㅌ이 만나요)', '변 ㄱㅎ ↔ 선분 ㅌㅋ (점 ㄱ과 점 ㅋ이 만나요)', '변 ㄱㄴ ↔ 선분 ㅋㅊ', '답: 선분 ㅋㅌ'],
      check: () => true,
      practice: [{ tid: 'u2s3-touch', level: 3 }, { tid: 'u2s3-touch', level: 4 }, { tid: 'u2s4-blank', level: 3 }],
    },
    {
      id: `${D}-p48-2`, date: D, source: '2단원 48쪽 2번', title: '눕혀 놓은 각기둥의 높이', kind: 'wrong', sub: 'u2s1',
      problem: { text: '각기둥의 높이는 몇 cm일까요?', figure: F48_2, answer: { type: 'num', value: '6', unit: 'cm' } },
      childAnswer: '5 cm', childValue: '5',
      diagnosis: { cause: 'concept', title: '세로로 서 있는 변을 높이로 생각했어요', msg: '각기둥이 눕혀져 있으면 세로로 선 변(5 cm)은 밑면(삼각형)의 변이에요. 각기둥의 높이는 두 밑면 사이의 거리예요. 앞뒤의 삼각형이 밑면이니, 두 삼각형을 잇는 모서리 6 cm가 높이예요.' },
      hints: ['먼저 밑면을 찾아요. 서로 평행하고 합동인 두 면 = 앞뒤의 삼각형이에요.', '높이는 두 밑면 사이의 거리예요. 옆면끼리 만나서 생긴 모서리의 길이와 같아요.', '두 삼각형을 잇는 모서리: 6 cm'],
      solution: ['밑면: 세 변이 5 cm, 12 cm, 13 cm인 앞뒤의 두 삼각형', '5 cm, 12 cm, 13 cm는 밑면의 변이에요.', '높이(두 밑면 사이의 거리) = 6 cm'],
      check: () => 5 * 5 + 12 * 12 === 13 * 13,
      practice: [{ tid: 'u2s1-height', level: 2 }, { tid: 'u2s1-height', level: 3 }, { tid: 'u2s1-top-height', level: 4 }],
    },
    {
      id: `${D}-p48-3`, date: D, source: '2단원 48쪽 3번', title: '각기둥과 각뿔의 높이의 차', kind: 'wrong', sub: 'u2s1',
      problem: { text: '각기둥의 높이와 각뿔의 높이의 차는 몇 cm일까요?', figure: F48_3, answer: { type: 'num', value: '2', unit: 'cm' } },
      mistakes: [
        { value: '0', cause: 'concept', title: '눕혀 놓은 각기둥의 세로를 높이로 생각했어요', msg: '각기둥의 세로 변 8 cm는 밑면(사다리꼴)의 변이에요. 앞뒤의 사다리꼴이 밑면이라서 각기둥의 높이는 6 cm예요. 그래서 8 - 6 = 2(cm)예요.' },
        { value: '4', cause: 'concept', title: '각뿔의 비스듬한 모서리를 높이로 생각했어요', msg: '각뿔의 높이는 꼭짓점에서 밑면에 수직인 선분(직각 표시가 있는 8 cm)이에요. 비스듬한 10 cm는 모서리예요.' },
      ],
      hints: ['각기둥: 서로 평행하고 합동인 두 밑면(앞뒤의 사다리꼴) 사이의 거리가 높이예요.', '각뿔: 각뿔의 꼭짓점에서 밑면에 수직으로 내린 선분(직각 표시)이 높이예요.', '각기둥의 높이 6 cm, 각뿔의 높이 8 cm → 8 - 6 = 2'],
      solution: ['각기둥의 밑면: 앞뒤의 사다리꼴 → 높이(두 밑면 사이의 거리): 6 cm', '각뿔의 높이(꼭짓점에서 밑면에 수직인 선분): 8 cm', '차: 8 - 6 = 2(cm)'],
      check: () => 8 - 6 === 2,
      practice: [{ tid: 'u2s1-top-height', level: 4 }, { tid: 'u2s5-height', level: 2 }, { tid: 'u2s1-height', level: 3 }],
    },
    {
      id: `${D}-p50-14`, date: D, source: '2단원 50쪽 14번', title: '전개도에서 색칠한 옆면의 넓이', kind: 'wrong', sub: 'u2s3',
      problem: { text: '오각기둥의 전개도에서 색칠한 부분의 넓이는 몇 cm²일까요?', figure: F50_14, answer: { type: 'num', value: '15', unit: 'cm²' } },
      childAnswer: '20 cm²', childValue: '20',
      diagnosis: { cause: 'concept', title: '색칠한 옆면과 맞닿는 밑면의 변을 잘못 찾았어요', msg: '20 cm²는 4 × 5예요. 색칠한 옆면의 가로를 4 cm로 생각했어요. 옆면은 밑면의 변을 차례로 따라 이어져요. 밑면이 붙은 가운데 옆면에서 오른쪽으로: 4 cm 옆면 → 3 cm 옆면(색칠)이에요. 그래서 3 × 5 = 15(cm²)예요.' },
      hints: ['옆면의 세로는 높이(5 cm)예요. 옆면의 가로는 접었을 때 맞닿는 밑면의 변의 길이와 같아요.', '위쪽 밑면은 가운데 옆면에 붙어 있어요. 그 오른쪽 옆면부터 밑면의 변을 차례로 따라가요: 4 cm, 3 cm', '색칠한 옆면: 가로 3 cm, 세로 5 cm → 3 × 5 = 15'],
      solution: ['위쪽 밑면은 가운데 옆면에 붙어 있어요.', '오른쪽으로 옆면의 가로: 4 cm(밑면의 오른쪽 세로 변), 3 cm(오른쪽 위 변)', '색칠한 옆면의 가로: 3 cm, 세로: 5 cm', '넓이: 3 × 5 = 15(cm²)'],
      check: () => 3 * 5 === 15 && 4 * 5 === 20,
      practice: [{ tid: 'u2s3-area', level: 3 }, { tid: 'u2s3-area', level: 4 }, { tid: 'u2s3-top-area', level: 4 }],
    },
    {
      id: `${D}-p50-15`, date: D, source: '2단원 50쪽 15번', title: '정육각기둥 전개도에서 색칠한 부분의 넓이', kind: 'unknown', sub: 'u2s3',
      problem: { text: '밑면의 모양이 정육각형인 각기둥의 전개도예요. 전개도에서 색칠한 부분의 넓이는 몇 cm²일까요?', figure: F50_15, answer: { type: 'num', value: '54', unit: 'cm²' } },
      hints: ['정육각형은 여섯 변의 길이가 모두 같아요. 그래서 옆면의 가로는 모두 3 cm예요.', '색칠한 부분은 옆면 3개가 이어진 직사각형이에요: 가로 3 × 3 = 9(cm), 세로 6 cm', '9 × 6 = 54'],
      solution: ['정육각형의 한 변이 3 cm라서 옆면의 가로는 모두 3 cm예요.', '색칠한 부분: 옆면 3개 → 가로 3 × 3 = 9(cm), 세로(높이) 6 cm', '넓이: 9 × 6 = 54(cm²)'],
      check: () => 3 * 3 * 6 === 54,
      practice: [{ tid: 'u2s3-top-area', level: 4 }, { tid: 'u2s3-area', level: 2 }, { tid: 'u2s3-area', level: 3 }],
    },
    {
      id: `${D}-p50-16`, date: D, source: '2단원 50쪽 16번', title: '육각기둥의 모서리의 수', kind: 'wrong', sub: 'u2s2',
      problem: { text: '입체도형의 모서리는 몇 개일까요?', figure: S.SHAPES.prism(6).fig, answer: { type: 'num', value: '18', unit: '개' } },
      childAnswer: '19개', childValue: '19',
      diagnosis: { cause: 'calc', title: '모서리를 하나 더 셌어요', msg: '그림에 표시하며 하나씩 세다 보면 같은 모서리를 두 번 세기 쉬워요. 육각기둥의 모서리는 (한 밑면의 변의 수) × 3 = 6 × 3 = 18(개)예요. 위 밑면 6개 + 아래 밑면 6개 + 옆 모서리 6개로 나누어 세면 실수가 없어요.' },
      hints: ['육각기둥: 한 밑면의 변이 6개예요.', '모서리 = 위 밑면의 변 + 아래 밑면의 변 + 높이와 같은 모서리', '6 + 6 + 6 = 18 (= 6 × 3)'],
      solution: ['위 밑면의 변: 6개, 아래 밑면의 변: 6개, 높이와 같은 모서리: 6개', '모서리의 수: 6 × 3 = 18(개)'],
      check: () => 6 * 3 === 18,
      practice: [{ tid: 'u2s2-count', level: 1 }, { tid: 'u2s2-count', level: 3 }, { tid: 'u2s2-sum', level: 2 }],
    },
    {
      id: `${D}-p50-18`, date: D, source: '2단원 50쪽 18번', title: '면이 10개인 각기둥과 꼭짓점의 수가 같은 각뿔', kind: 'wrong', sub: 'u2s6',
      problem: {
        text: '면이 10개인 각기둥과 꼭짓점의 수가 같은 각뿔의 이름을 고르세요.',
        answer: choice(NAMES('pyramid', [15, 8, 16, 10]), 0, [null,
          { cause: 'concept', title: '각기둥과 밑면이 같은 각뿔을 찾았어요', msg: '면이 10개인 각기둥은 팔각기둥이에요. 그런데 문제는 밑면이 같은 각뿔이 아니라 꼭짓점의 수가 같은 각뿔을 묻고 있어요. 팔각기둥의 꼭짓점 8 × 2 = 16개 → 각뿔의 밑면의 변 16 - 1 = 15개 → 십오각뿔이에요.' },
          { cause: 'concept', title: '각뿔의 꼭짓점에서 1을 빼지 않았어요', msg: '각뿔의 꼭짓점 = (밑면의 변의 수) + 1이에요. 꼭짓점 16개 → 밑면의 변 15개예요.' },
          { cause: 'concept', title: '면의 수로 이름을 정했어요', msg: '각기둥의 꼭짓점의 수를 먼저 구해야 해요.' }]),
      },
      childAnswer: '팔각뿔', childValue: 1,
      diagnosis: { cause: 'concept', title: '각기둥과 밑면이 같은 각뿔을 찾았어요', msg: '면이 10개인 각기둥은 팔각기둥이에요(10 - 2 = 8). 여기까지는 잘 했어요! 그런데 문제는 "꼭짓점의 수가 같은" 각뿔이에요. 팔각기둥의 꼭짓점은 8 × 2 = 16개이고, 꼭짓점이 16개인 각뿔은 밑면의 변이 16 - 1 = 15개인 십오각뿔이에요.' },
      hints: ['먼저 각기둥을 찾아요: (면의 수) = (한 밑면의 변의 수) + 2', '팔각기둥의 꼭짓점: 8 × 2 = 16개', '각뿔의 꼭짓점 = (밑면의 변의 수) + 1 = 16 → 밑면의 변 15개 → 십오각뿔'],
      solution: ['각기둥의 한 밑면의 변의 수: 10 - 2 = 8 (팔각기둥)', '팔각기둥의 꼭짓점: 8 × 2 = 16(개)', '각뿔의 밑면의 변의 수: 16 - 1 = 15', '답: 십오각뿔'],
      check: () => (10 - 2) * 2 - 1 === 15,
      practice: [{ tid: 'u2s2-top-count', level: 4 }, { tid: 'u2s6-top-count', level: 4 }, { tid: 'u2s6-reverse', level: 3 }],
    },
    {
      id: `${D}-p51-1`, date: D, source: '2단원 51쪽 단원 평가 1번', title: '각기둥 찾기 (눕혀 놓은 모양)', kind: 'wrong', sub: 'u2s1',
      problem: {
        text: '입체도형을 보고 각기둥을 모두 고르세요.',
        answer: { type: 'multi', values: [2, 5], options: SH51.map((sh, i) => ({ key: KEYS51[i], text: `${KEYS51[i]}`, figure: sh.fig, correct: i === 2 || i === 5 })) },
      },
      childAnswer: '다', childValue: [2],
      diagnosis: { cause: 'concept', title: '밑면이 사다리꼴인 사각기둥을 놓쳤어요', msg: '바는 위아래 면의 크기가 같은 사각기둥이에요. 밑면(서로 평행하고 합동인 두 면)이 사다리꼴이라서 직육면체처럼 보이지 않지만, 옆면이 모두 직사각형이니 각기둥이에요. 반대로 나(사각뿔대)는 위아래 면의 크기가 달라서 각기둥이 아니에요.' },
      hints: ['각기둥: 서로 평행하고 합동인 두 밑면 + 직사각형 옆면', '밑면이 꼭 직사각형이나 정다각형일 필요는 없어요. 사다리꼴, 오목한 다각형도 될 수 있어요.', '각기둥: 다(삼각기둥), 바(사각기둥)'],
      solution: ['가: 사각뿔, 나: 사각뿔대 (위아래 크기가 달라요), 마: 원뿔, 라: 오각뿔', '다: 삼각기둥', '바: 밑면이 사다리꼴인 사각기둥', '답: 다, 바'],
      check: () => SH51[2].kind === 'prism' && SH51[5].kind === 'prism' && SH51.filter((s2) => s2.kind === 'prism').length === 2,
      practice: [{ tid: 'u2s1-find', level: 3 }, { tid: 'u2s1-find', level: 4 }, { tid: 'u2s5-find', level: 3 }],
    },
    {
      id: `${D}-p51-5`, date: D, source: '2단원 51쪽 단원 평가 5번', title: '전개도를 보고 각기둥의 이름 쓰기', kind: 'wrong', sub: 'u2s3',
      problem: {
        text: '전개도를 접었을 때 만들어지는 입체도형의 이름을 고르세요.',
        figure: F51_5,
        answer: choice(NAMES('prism', [6, 5, 7, 8]), 0, [null,
          { cause: 'calc', title: '밑면의 변의 수를 잘못 셌어요', msg: '밑면(합동인 두 다각형)의 꼭짓점을 하나씩 짚으며 세어 봐요. 6개예요. 옆면(직사각형)도 6개예요.' },
          { cause: 'calc', title: '밑면의 변의 수를 잘못 셌어요', msg: '밑면의 꼭짓점을 하나씩 짚으며 다시 세어요.' },
          { cause: 'calc', title: '밑면의 변의 수를 잘못 셌어요', msg: '밑면의 꼭짓점을 하나씩 짚으며 다시 세어요.' }]),
      },
      childAnswer: '오각기둥', childValue: 1,
      diagnosis: { cause: 'calc', title: '밑면의 변의 수를 잘못 셌어요', msg: '밑면이 육각형인데 오각형으로 셌어요. 꼭짓점에 번호를 붙이며 세거나, 옆면(직사각형)의 수를 세어 확인해요. 옆면의 수 = 한 밑면의 변의 수예요.' },
      hints: ['먼저 두 밑면(직사각형이 아닌 합동인 면)을 찾아요.', '밑면의 꼭짓점에 1, 2, 3 … 번호를 붙이며 세어요. 옆면의 수와도 맞춰 봐요.', '밑면: 육각형, 옆면 6개 → 육각기둥'],
      solution: ['밑면의 모양: 육각형 (꼭짓점 6개)', '옆면(직사각형): 6개 — 옆면의 수와 밑면의 변의 수가 같아요.', '답: 육각기둥'],
      check: () => true,
      practice: [{ tid: 'u2s3-name', level: 2 }, { tid: 'u2s3-name', level: 4 }, { tid: 'u2s2-name', level: 3 }],
    },
    {
      id: `${D}-p52-13`, date: D, source: '2단원 52쪽 단원 평가 13번', title: '구성 요소의 수 비교하기', kind: 'wrong', sub: 'u2s6',
      problem: {
        text: '수가 작은 것부터 차례로 기호를 쓴 것을 고르세요.\n㉠ 사각뿔의 모서리의 수\n㉡ 팔각뿔의 꼭짓점의 수\n㉢ 구각기둥의 면의 수',
        answer: choice(['㉠, ㉡, ㉢', '㉢, ㉡, ㉠', '㉡, ㉢, ㉠', '㉡, ㉠, ㉢'], 0, [null,
          { cause: 'condition', title: '큰 것부터 썼어요', msg: '㉠ 8개, ㉡ 9개, ㉢ 11개예요. 작은 것부터 차례로 쓰면 ㉠, ㉡, ㉢이에요.' },
          { cause: 'concept', title: '각뿔의 모서리를 ■ × 3으로 계산했어요', msg: '각뿔의 모서리는 (밑면의 변의 수) × 2예요. 사각뿔: 4 × 2 = 8개예요.' },
          { cause: 'concept', title: '수를 잘못 구했어요', msg: '㉠ 4 × 2 = 8, ㉡ 8 + 1 = 9, ㉢ 9 + 2 = 11이에요.' }]),
      },
      mistakes: [
        { value: 1, cause: 'condition', title: '큰 것부터 썼어요', msg: '㉠ 8개, ㉡ 9개, ㉢ 11개예요. 작은 것부터 차례로 쓰면 ㉠, ㉡, ㉢이에요.' },
        { value: 2, cause: 'concept', title: '각뿔의 모서리를 ■ × 3으로 계산했어요', msg: '각뿔의 모서리는 (밑면의 변의 수) × 2예요. 사각뿔: 4 × 2 = 8개예요.' },
      ],
      hints: ['각뿔: 꼭짓점 ■ + 1, 면 ■ + 1, 모서리 ■ × 2 / 각기둥: 꼭짓점 ■ × 2, 면 ■ + 2, 모서리 ■ × 3', '㉠ 4 × 2 = 8, ㉡ 8 + 1 = 9, ㉢ 9 + 2 = 11', '작은 것부터: ㉠(8), ㉡(9), ㉢(11)'],
      solution: ['㉠ 사각뿔의 모서리: 4 × 2 = 8(개)', '㉡ 팔각뿔의 꼭짓점: 8 + 1 = 9(개)', '㉢ 구각기둥의 면: 9 + 2 = 11(개)', '작은 것부터: ㉠, ㉡, ㉢'],
      check: () => 4 * 2 < 8 + 1 && 8 + 1 < 9 + 2,
      practice: [{ tid: 'u2s6-order', level: 2 }, { tid: 'u2s6-count', level: 2 }, { tid: 'u2s2-count', level: 2 }],
    },
    {
      id: `${D}-p52-15`, date: D, source: '2단원 52쪽 단원 평가 15번', title: '팔각형 밑면 각기둥의 면과 모서리의 수의 합', kind: 'wrong', sub: 'u2s2',
      problem: { text: '밑면의 모양이 팔각형인 각기둥의 면의 수와 모서리의 수의 합은 몇 개일까요?', answer: { type: 'num', value: '34', unit: '개' } },
      childAnswer: '32개', childValue: '32',
      diagnosis: { cause: 'concept', title: '면의 수에서 두 밑면을 빠뜨렸어요', msg: '32 = 8 + 24예요. 모서리 8 × 3 = 24개는 맞았어요. 면은 옆면 8개에 밑면 2개를 더해 8 + 2 = 10개예요. 그래서 10 + 24 = 34(개)예요.' },
      hints: ['밑면이 팔각형 → 팔각기둥 (한 밑면의 변 8개)', '면: 8 + 2 = 10 (옆면 8개 + 밑면 2개), 모서리: 8 × 3 = 24', '10 + 24 = 34'],
      solution: ['팔각기둥의 면: 8 + 2 = 10(개)', '팔각기둥의 모서리: 8 × 3 = 24(개)', '합: 10 + 24 = 34(개)'],
      check: () => (8 + 2) + 8 * 3 === 34,
      practice: [{ tid: 'u2s2-sum', level: 2 }, { tid: 'u2s2-sum', level: 3 }, { tid: 'u2s2-count', level: 2 }],
    },
    {
      id: `${D}-p53-16`, date: D, source: '2단원 53쪽 단원 평가 16번', title: '육각기둥의 모든 모서리의 길이의 합', kind: 'wrong', sub: 'u2s2',
      problem: { text: '밑면의 모양이 한 변의 길이가 10 cm인 정육각형이고 높이가 20 cm인 육각기둥의 모든 모서리의 길이의 합은 몇 cm일까요?', figure: S.SHAPES.prism(6).fig, answer: { type: 'num', value: '240', unit: 'cm' } },
      childAnswer: '230 cm', childValue: '230',
      diagnosis: { cause: 'calc', title: '밑면의 변을 하나 빠뜨렸어요', msg: '230 cm는 정답보다 10 cm 적어요. 길이가 10 cm인 밑면의 변을 하나 빠뜨린 거예요. 밑면의 변은 위아래 합해서 6 × 2 = 12개예요: 10 × 12 = 120, 높이 모서리 20 × 6 = 120 → 240 cm.' },
      hints: ['육각기둥의 모서리 18개 = 밑면의 변 12개 + 높이와 같은 모서리 6개', '밑면의 변: 10 × 12 = 120, 높이: 20 × 6 = 120', '120 + 120 = 240'],
      solution: ['밑면의 변 12개: 10 × 12 = 120(cm)', '높이와 같은 모서리 6개: 20 × 6 = 120(cm)', '합: 120 + 120 = 240(cm)'],
      check: () => 10 * 12 + 20 * 6 === 240,
      practice: [{ tid: 'u2s2-edgesum', level: 2 }, { tid: 'u2s2-edgesum', level: 3 }, { tid: 'u2s2-top-edgesum', level: 4 }],
    },
    {
      id: `${D}-p53-18`, date: D, source: '2단원 53쪽 단원 평가 18번', title: '밑면과 옆면을 보고 모서리의 길이의 합 구하기', kind: 'wrong', sub: 'u2s2',
      problem: {
        text: '밑면과 옆면의 모양이 다음과 같은 입체도형의 모든 모서리의 길이의 합은 몇 cm일까요? (밑면: 한 변이 6 cm인 정사각형, 옆면: 가로 6 cm, 세로 8 cm인 직사각형)',
        answer: { type: 'num', value: '80', unit: 'cm' },
      },
      childAnswer: '282 cm', childValue: '282',
      diagnosis: { cause: 'concept', title: '모서리의 길이 대신 넓이처럼 곱한 값을 더했어요', msg: '282 cm는 모서리의 길이의 합으로는 나올 수 없을 만큼 커요. 풀이 흔적을 보면 24, 96처럼 곱한 값을 더했어요. 모서리는 선분이라서 길이를 더하기만 하면 돼요. 사각기둥의 모서리 12개 = 6 cm짜리 8개 + 8 cm짜리 4개 → 48 + 32 = 80 cm.' },
      hints: ['밑면이 사각형이고 옆면이 직사각형 → 사각기둥 (모서리 12개)', '6 cm인 모서리: 밑면의 변 8개, 8 cm인 모서리: 높이와 같은 모서리 4개', '6 × 8 + 8 × 4 = 48 + 32 = 80'],
      solution: ['입체도형: 사각기둥 (모서리 12개)', '6 cm인 모서리 8개: 6 × 8 = 48(cm)', '8 cm인 모서리 4개: 8 × 4 = 32(cm)', '합: 48 + 32 = 80(cm)'],
      check: () => 6 * 8 + 8 * 4 === 80,
      practice: [{ tid: 'u2s2-top-edgesum', level: 4 }, { tid: 'u2s2-edgesum', level: 2 }, { tid: 'u2s2-edgesum', level: 4 }],
    },
    {
      id: `${D}-p53-20`, date: D, source: '2단원 53쪽 단원 평가 20번', title: '면이 8개인 각뿔의 모서리의 수', kind: 'wrong', sub: 'u2s6',
      problem: { text: '면이 8개인 각뿔의 모서리는 몇 개일까요?', answer: { type: 'num', value: '14', unit: '개' } },
      childAnswer: '13개', childValue: '13',
      diagnosis: { cause: 'concept', title: '각뿔의 밑면의 변의 수를 바로 구하지 않았어요', msg: '각뿔의 면 = (밑면의 변의 수) + 1이라서, 면이 8개면 밑면의 변은 8 - 1 = 7개(칠각뿔)예요. 각뿔의 모서리 = (밑면의 변의 수) × 2 = 7 × 2 = 14(개)예요. 먼저 이름(칠각뿔)을 찾고 공식을 쓰면 실수가 줄어요.' },
      hints: ['각뿔의 (면의 수) = (밑면의 변의 수) + 1', '밑면의 변: 8 - 1 = 7 → 칠각뿔', '모서리: 7 × 2 = 14'],
      solution: ['밑면의 변의 수: 8 - 1 = 7 (칠각뿔)', '모서리의 수: 7 × 2 = 14(개)'],
      check: () => (8 - 1) * 2 === 14,
      practice: [{ tid: 'u2s5-top-count', level: 4 }, { tid: 'u2s6-count', level: 2 }, { tid: 'u2s6-reverse', level: 2 }],
    },
    {
      id: `${D}-p34-3`, date: D, source: '2단원 34쪽 3번', title: '각기둥의 옆면의 모양', kind: 'wrong', sub: 'u2s1',
      problem: {
        text: '오각기둥의 옆면의 모양으로 가장 알맞은 것을 고르세요.',
        figure: S.SHAPES.prism(5).fig,
        answer: choice(['직사각형', '사각형', '오각형', '삼각형'], 0, [null,
          { cause: 'concept', title: '"직"을 빠뜨렸어요', msg: '옆면은 사각형인 것도 맞지만, 네 각이 모두 직각인 직사각형이에요. 교과서와 시험에서는 "직사각형"이라고 정확히 써요.' },
          { cause: 'concept', title: '밑면의 모양을 골랐어요', msg: '오각형은 밑면의 모양이에요. 각기둥의 옆면은 항상 직사각형이에요.' },
          { cause: 'concept', title: '각뿔의 옆면과 헷갈렸어요', msg: '삼각형은 각뿔의 옆면이에요. 각기둥의 옆면은 직사각형이에요.' }]),
      },
      childAnswer: '사각형', childValue: 1,
      diagnosis: { cause: 'concept', title: '"직"을 빠뜨렸어요', msg: '옆면의 모양을 "사각형"이라고 썼어요. 사각형인 것도 맞지만, 각기둥의 옆면은 네 각이 모두 직각인 "직사각형"이에요. 시험에서는 더 정확한 이름인 직사각형을 써야 맞아요.' },
      hints: ['각기둥의 옆면은 두 밑면과 수직으로 만나요.', '그래서 옆면의 네 각은 모두 직각이에요.', '옆면의 모양: 직사각형 (밑면의 모양과 상관없이 항상)'],
      solution: ['각기둥의 옆면은 두 밑면과 수직으로 만나서 네 각이 모두 직각이에요.', '답: 직사각형'],
      check: () => true,
      practice: [{ tid: 'u2s1-shape', level: 2 }, { tid: 'u2s1-ox', level: 2 }, { tid: 'u2s1-pick', level: 2 }],
    },
    {
      id: `${D}-p44-3`, date: D, source: '2단원 44쪽 3번 (1)', title: '각뿔의 밑면과 옆면은 수직일까?', kind: 'wrong', sub: 'u2s5',
      problem: { text: '각뿔에 대한 설명이 옳으면 O, 틀리면 X를 고르세요.\n"각뿔의 밑면과 옆면은 항상 수직으로 만납니다."', figure: S.SHAPES.pyramid(4).fig, answer: { type: 'ox', value: false } },
      childAnswer: 'O', childValue: true,
      diagnosis: { cause: 'concept', title: '각기둥의 성질과 헷갈렸어요', msg: '밑면과 옆면이 수직으로 만나는 것은 각기둥이에요. 각뿔의 옆면은 꼭짓점을 향해 비스듬히 기울어져 있어서 밑면과 수직이 아니에요.' },
      hints: ['각기둥: 밑면과 옆면이 수직', '각뿔의 옆면은 모두 한 꼭짓점(각뿔의 꼭짓점)에서 만나려고 안쪽으로 기울어져 있어요.', '그래서 각뿔의 밑면과 옆면은 수직이 아니에요 → X'],
      solution: ['각뿔의 옆면은 각뿔의 꼭짓점을 향해 기울어져 있어요.', '밑면과 옆면이 수직이 아니므로 틀린 설명이에요 → X'],
      check: () => true,
      practice: [{ tid: 'u2s5-ox', level: 2 }, { tid: 'u2s5-compare', level: 2 }, { tid: 'u2s5-ox', level: 3 }],
    },
  ]);
})();
