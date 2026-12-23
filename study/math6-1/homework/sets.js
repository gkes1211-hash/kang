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

  // ---------------------------------------------------------------- 3단원 소수의 나눗셈 (2026-12-23 사진)
  //   빨간 동그라미 = 맞음, 빨간 체크(V) = 틀리고 다시 푼 문제. 고친 흔적만 있고 처음 답이 안 보이면 mistakes로.
  const D3 = '2026-12-23';
  const dv = (a, n) => M5.u3.div(a, n);
  M5.addHomework([
    {
      id: `${D3}-u3-a1`, date: D3, source: '3단원 유형 1번', title: '□ × 6 = 38.16', kind: 'wrong', sub: 'u3s2',
      problem: { text: '□ 안에 알맞은 수를 구하세요.\n□ × 6 = 38.16', answer: { type: 'num', value: '6.36' } },
      childAnswer: '63.6', childValue: '63.6',
      diagnosis: { cause: 'calc', title: '몫의 소수점을 한 자리 늦게 찍었어요', msg: '38.16 ÷ 6을 세로로 잘 계산했지만 소수점을 잘못 찍었어요. 몫의 소수점은 나누어지는 수 38.16의 소수점 바로 위에 찍어요. 38 ÷ 6은 6쯤이니 몫은 6.□□예요. 63.6 × 6 = 381.6이라서 맞지 않아요.' },
      hints: ['곱셈의 □는 나눗셈으로 구해요: □ = 38.16 ÷ 6', '어림하면 38 ÷ 6은 약 6이에요. 몫은 6.□□예요.', '38.16 ÷ 6 = 6.36'],
      solution: ['□ = 38.16 ÷ 6', '38.16 ÷ 6 = 6.36', '확인: 6.36 × 6 = 38.16'],
      check: () => dv('38.16', 6) === '6.36',
      practice: [{ tid: 'u3s2-what', level: 2 }, { tid: 'u3s2-calc', level: 2 }, { tid: 'u3s6-point', level: 2 }],
    },
    {
      id: `${D3}-u3-a2`, date: D3, source: '3단원 유형 2번', title: '어떤 수 × 3 = 8.7', kind: 'wrong', sub: 'u3s2',
      problem: { text: '어떤 수에 3을 곱했더니 8.7이 되었어요. 어떤 수를 구하세요.', answer: { type: 'num', value: '2.9' } },
      childAnswer: '2.7', childValue: '2.7',
      diagnosis: { cause: 'calc', title: '나눗셈에서 한 자리를 잘못 계산했어요', msg: '어떤 수 = 8.7 ÷ 3이라고 식은 잘 세웠어요. 그런데 87 ÷ 3 = 29예요. 2.7 × 3 = 8.1이라서 8.7이 되지 않아요. 답을 구한 다음 곱해서 확인하는 습관을 들여요.' },
      hints: ['어떤 수 × 3 = 8.7 → 어떤 수 = 8.7 ÷ 3', '87 ÷ 3 = 29를 이용해요.', '8.7 ÷ 3 = 2.9'],
      solution: ['어떤 수 = 8.7 ÷ 3', '87 ÷ 3 = 29 → 8.7 ÷ 3 = 2.9', '확인: 2.9 × 3 = 8.7'],
      check: () => dv('8.7', 3) === '2.9',
      practice: [{ tid: 'u3s2-what', level: 2 }, { tid: 'u3s1-what', level: 2 }, { tid: 'u3s2-fix', level: 2 }],
    },
    {
      id: `${D3}-u3-a5`, date: D3, source: '3단원 유형 5번', title: '17.91 ÷ 3 < □ 가장 작은 자연수', kind: 'wrong', sub: 'u3s2',
      problem: { text: '□ 안에 들어갈 수 있는 가장 작은 자연수를 구하세요.\n17.91 ÷ 3 < □', answer: { type: 'num', value: '6' } },
      childAnswer: '5.98', childValue: '5.98',
      diagnosis: { cause: 'condition', title: '자연수가 아닌 수를 답으로 썼어요', msg: '17.91 ÷ 3 = 5.97을 구하고 그보다 조금 큰 5.98을 썼어요. 하지만 문제는 □에 들어갈 "자연수"를 물었어요. 5.97보다 큰 자연수는 6, 7, 8, …이고 가장 작은 것은 6이에요.' },
      hints: ['먼저 17.91 ÷ 3을 계산해요.', '17.91 ÷ 3 = 5.97 → 5.97 < □', '5.97보다 큰 자연수 중 가장 작은 수: 6'],
      solution: ['17.91 ÷ 3 = 5.97', '5.97 < □ → □ = 6, 7, 8, …', '가장 작은 자연수: 6'],
      check: () => dv('17.91', 3) === '5.97',
      practice: [{ tid: 'u3s2-natural', level: 2 }, { tid: 'u3s2-digits', level: 3 }, { tid: 'u3s4-natural', level: 2 }],
    },
    {
      id: `${D3}-u3-a8`, date: D3, source: '3단원 유형 8번', title: '수 카드로 몫이 가장 큰 나눗셈', kind: 'wrong', sub: 'u3s6',
      problem: { text: '수 카드 3장 중에서 2장을 골라 한 번씩 사용하여 몫이 가장 큰 나눗셈을 만들고, 그 몫을 소수로 나타내세요.\n수 카드: 8, 6, 5', answer: { type: 'num', value: '1.6' } },
      childAnswer: '0.625', childValue: '0.625',
      diagnosis: { cause: 'concept', title: '작은 수를 큰 수로 나누었어요', msg: '0.625는 5 ÷ 8의 몫이에요. 몫이 가장 크려면 나누어지는 수는 가장 크게(8), 나누는 수는 가장 작게(5) 해야 해요. 8 ÷ 5 = 1.6이에요.' },
      hints: ['몫이 커지려면 나누어지는 수는 크게, 나누는 수는 작게 해요.', '(가장 큰 수) ÷ (가장 작은 수) = 8 ÷ 5', '8 ÷ 5 = ⟪8/5⟫ = ⟪16/10⟫ = 1.6'],
      solution: ['몫이 가장 큰 나눗셈: 8 ÷ 5', '8 ÷ 5 = 1.6'],
      check: () => dv('8', 5) === '1.6' && dv('5', 8) === '0.625',
      practice: [{ tid: 'u3s6-cards', level: 3 }, { tid: 'u3s6-cards4', level: 3 }, { tid: 'u3s4-cards', level: 3 }],
    },
    {
      id: `${D3}-u3-a12`, date: D3, source: '3단원 유형 12번', title: '길 양쪽에 나무 38그루', kind: 'wrong', sub: 'u3s6',
      problem: { text: '길이가 117 m인 곧게 뻗은 길의 양쪽에 같은 간격으로 나무 38그루를 심으려고 해요. 길의 처음과 끝에도 나무를 심는다면 나무 사이의 간격을 몇 m로 해야 하는지 소수로 나타내세요. (나무의 두께는 생각하지 않아요.)', answer: { type: 'num', value: '6.5', unit: 'm' } },
      mistakes: [
        { value: '3', cause: 'condition', title: '양쪽에 심는 것을 생각하지 않았어요', msg: '117 ÷ 38로 나무 전체의 수로 나누었어요. 양쪽에 심으니 한쪽에는 38 ÷ 2 = 19그루예요.' },
        { value: '6.16', cause: 'concept', title: '나무의 수로 나누었어요', msg: '한쪽 19그루를 찾은 것은 좋아요. 처음과 끝에도 심으면 간격의 수는 나무의 수보다 1 작아요: 19 - 1 = 18(군데). 117 ÷ 18 = 6.5예요.' },
      ],
      hints: ['양쪽에 심으니 한쪽에는 38 ÷ 2 = 19(그루)를 심어요.', '처음과 끝에도 심으면 간격의 수 = 19 - 1 = 18(군데)', '117 ÷ 18 = 6.5'],
      solution: ['한쪽에 심는 나무: 38 ÷ 2 = 19', '간격의 수: 19 - 1 = 18', '간격: 117 ÷ 18 = 6.5'],
      check: () => dv('117', 18) === '6.5',
      practice: [{ tid: 'u3s6-gap', level: 3 }, { tid: 'u3s6-top-trees', level: 4 }, { tid: 'u3s2-top-trees', level: 4 }],
    },
    {
      id: `${D3}-u3-a15`, date: D3, source: '3단원 유형 15번', title: '세로셈의 빈칸에서 몫 찾기', kind: 'unknown', sub: 'u3s2',
      problem: { text: '나눗셈의 세로셈이에요. 몫은 2.□이고, 나누는 수는 두 자리 수예요. 몫의 2와 나누는 수를 곱한 값이 58이고, 다음에 뺀 수가 203이며 나머지는 0이에요. 나누어지는 수는 □□.3일 때, 몫을 구하세요.', answer: { type: 'num', value: '2.7' } },
      hints: ['나누는 수 × 2 = 58이에요. 나누는 수 = 58 ÷ 2 = 29', '다음에 뺀 203은 29 × (몫의 소수 첫째 자리 숫자)예요. 203 ÷ 29 = 7', '몫: 2.7 (나누어지는 수: 2.7 × 29 = 78.3)'],
      solution: ['나누는 수: 58 ÷ 2 = 29', '몫의 소수 첫째 자리: 203 ÷ 29 = 7', '몫: 2.7', '확인: 2.7 × 29 = 78.3'],
      check: () => dv('78.3', 29) === '2.7' && 29 * 7 === 203,
      practice: [{ tid: 'u3s2-longdiv', level: 3 }, { tid: 'u3s5-longdiv', level: 3 }, { tid: 'u3s2-calc', level: 2 }],
    },
    {
      id: `${D3}-u3-a16`, date: D3, source: '3단원 유형 16번', title: '7분 동안 14.07 km 가는 버스', kind: 'wrong', sub: 'u3s5',
      problem: { text: '일정한 빠르기로 7분 동안 14.07 km를 가는 버스가 있어요. 이 버스가 1분 동안 가는 거리는 몇 km인가요?', answer: { type: 'num', value: '2.01', unit: 'km' } },
      mistakes: [
        { value: '2.1', cause: 'calc', title: '몫의 소수 첫째 자리에 0을 쓰지 않았어요', msg: '14.07 ÷ 7에서 0은 7로 나눌 수 없어요. 이럴 때는 몫에 0을 쓰고 다음 수 7을 내려 계산해요: 2.01' },
        { value: '20.1', cause: 'calc', title: '몫의 소수점을 잘못 찍었어요', msg: '14 ÷ 7 = 2쯤이니 몫은 2.□□예요. 소수점은 나누어지는 수의 소수점 위에 찍어요.' },
      ],
      hints: ['1분 동안 가는 거리 = 14.07 ÷ 7', '14 ÷ 7 = 2, 소수 첫째 자리 0은 7로 나눌 수 없어서 몫에 0을 써요.', '14.07 ÷ 7 = 2.01'],
      solution: ['1분 동안 가는 거리 = 14.07 ÷ 7', '14.07 ÷ 7 = 2.01'],
      check: () => dv('14.07', 7) === '2.01',
      practice: [{ tid: 'u3s5-calc', level: 2 }, { tid: 'u3s5-unitrate', level: 2 }, { tid: 'u3s5-fix', level: 2 }],
    },
    {
      id: `${D3}-u3-a17`, date: D3, source: '3단원 유형 17번', title: '휘발유 7 L로 98.35 km', kind: 'wrong', sub: 'u3s5',
      problem: { text: '휘발유 7 L로 98.35 km를 갈 수 있는 자동차가 있어요. 이 자동차가 휘발유 4 L로 갈 수 있는 거리는 몇 km인가요?', answer: { type: 'num', value: '56.2', unit: 'km' } },
      mistakes: [
        { value: '14.05', cause: 'condition', title: '휘발유 1 L로 가는 거리까지만 구했어요', msg: '14.05 km는 휘발유 1 L로 가는 거리예요. 4 L로 가는 거리를 물었으니 14.05 × 4 = 56.2(km)예요.' },
        { value: '14.5', cause: 'calc', title: '몫의 소수 첫째 자리 0을 빠뜨렸어요', msg: '98.35 ÷ 7에서 0은 7로 나눌 수 없어서 몫에 0을 써요: 14.05. 그다음 × 4를 해요.' },
        { value: '58', cause: 'calc', title: '몫의 소수 첫째 자리 0을 빠뜨렸어요', msg: '98.35 ÷ 7 = 14.05예요(14.5가 아니에요). 14.05 × 4 = 56.2예요.' },
      ],
      hints: ['먼저 휘발유 1 L로 갈 수 있는 거리를 구해요.', '98.35 ÷ 7 = 14.05(km)', '14.05 × 4 = 56.2(km)'],
      solution: ['휘발유 1 L로 가는 거리: 98.35 ÷ 7 = 14.05', '4 L로 가는 거리: 14.05 × 4 = 56.2'],
      check: () => dv('98.35', 7) === '14.05' && M5.u3.mul('14.05', 4) === '56.2',
      practice: [{ tid: 'u3s5-unitrate', level: 2 }, { tid: 'u3s2-unitrate', level: 2 }, { tid: 'u3s5-top-fuel', level: 4 }],
    },
    {
      id: `${D3}-u3-a18`, date: D3, source: '3단원 유형 18번', title: '반대 방향으로 달린 승용차와 트럭', kind: 'wrong', sub: 'u3s2',
      problem: { text: '승용차는 9분 동안 11.61 km, 트럭은 12분 동안 13.2 km를 일정한 빠르기로 달려요. 승용차와 트럭이 같은 지점에서 동시에 출발하여 서로 반대 방향으로 3분 동안 달렸다면 두 자동차 사이의 거리는 몇 km인가요?', answer: { type: 'num', value: '7.17', unit: 'km' } },
      mistakes: [
        { value: '2.39', cause: 'condition', title: '1분 동안 멀어지는 거리까지만 구했어요', msg: '1분에 1.29 + 1.1 = 2.39(km)씩 멀어져요. 3분 동안 달렸으니 2.39 × 3 = 7.17(km)이에요.' },
        { value: '0.57', cause: 'concept', title: '두 거리의 차를 구했어요', msg: '서로 반대 방향으로 가면 두 자동차가 간 거리를 더해야 사이의 거리가 돼요. (1.29 + 1.1) × 3 = 7.17(km)' },
      ],
      hints: ['먼저 두 자동차가 1분 동안 가는 거리를 구해요: 승용차 11.61 ÷ 9 = 1.29(km), 트럭 13.2 ÷ 12 = 1.1(km)', '반대 방향이니 1분에 1.29 + 1.1 = 2.39(km)씩 멀어져요.', '3분 동안: 2.39 × 3 = 7.17(km)'],
      solution: ['승용차 1분: 11.61 ÷ 9 = 1.29', '트럭 1분: 13.2 ÷ 12 = 1.1', '1분에 멀어지는 거리: 1.29 + 1.1 = 2.39', '3분 뒤: 2.39 × 3 = 7.17'],
      check: () => dv('11.61', 9) === '1.29' && dv('13.2', 12) === '1.1' && M5.u3.mul('2.39', 3) === '7.17',
      practice: [{ tid: 'u3s2-twocar', level: 3 }, { tid: 'u3s4-twocar', level: 3 }, { tid: 'u3s2-top-walk', level: 4 }],
    },
    {
      id: `${D3}-u3-t8`, date: D3, source: '3단원 단원 평가 8번 (2)', title: '33.48 ÷ 4와 105.6 ÷ 8 비교', kind: 'wrong', sub: 'u3s2',
      problem: { text: '계산 결과를 비교하여 ○ 안에 >, =, < 중 알맞은 것을 고르세요.\n33.48 ÷ 4 ○ 105.6 ÷ 8', answer: { type: 'ineq', value: '<' } },
      mistakes: [
        { value: '>', cause: 'calc', title: '몫을 잘못 계산했거나 나누어지는 수만 보고 비교했어요', msg: '33.48 ÷ 4 = 8.37, 105.6 ÷ 8 = 13.2예요. 8.37 < 13.2예요.' },
        { value: '=', cause: 'calc', title: '두 몫이 같다고 생각했어요', msg: '끝까지 계산해 보면 8.37과 13.2로 달라요.' },
      ],
      hints: ['두 나눗셈을 각각 끝까지 계산해요.', '33.48 ÷ 4 = 8.37, 105.6 ÷ 8 = 13.2', '8.37 < 13.2'],
      solution: ['33.48 ÷ 4 = 8.37', '105.6 ÷ 8 = 13.2', '8.37 < 13.2'],
      check: () => dv('33.48', 4) === '8.37' && dv('105.6', 8) === '13.2',
      practice: [{ tid: 'u3s2-compare', level: 2 }, { tid: 'u3s4-compare', level: 2 }, { tid: 'u3s5-compare', level: 2 }],
    },
    {
      id: `${D3}-u3-t9`, date: D3, source: '3단원 단원 평가 9번', title: '5.58 ÷ 9 바르게 계산하기', kind: 'wrong', sub: 'u3s3',
      problem: { text: '어떤 친구가 5.58 ÷ 9를 세로셈으로 계산하여 몫을 6.2라고 썼어요. 잘못 계산한 곳을 찾아 바르게 계산한 몫을 구하세요.', answer: { type: 'num', value: '0.62' } },
      mistakes: [
        { value: '6.2', cause: 'concept', title: '몫이 1보다 작은 것을 놓쳤어요', msg: '5.58은 9보다 작아서 몫은 1보다 작아요. 5는 9로 나눌 수 없으니 몫의 자연수 자리에 0을 쓰고, 55 ÷ 9부터 계산해요: 0.62' },
        { value: '0.602', cause: 'calc', title: '몫에 0을 하나 더 썼어요', msg: '55 ÷ 9 = 6 나머지 1, 18 ÷ 9 = 2이에요. 몫은 0.62예요.' },
      ],
      hints: ['5.58은 9보다 작으니 몫은 1보다 작아요 → 0.□□', '몫의 소수점은 나누어지는 수의 소수점 위에 찍어요. 55 ÷ 9 = 6 … 1', '18 ÷ 9 = 2 → 5.58 ÷ 9 = 0.62'],
      solution: ['5.58 < 9이므로 몫은 1보다 작아요.', '5.58 ÷ 9 = 0.62', '확인: 0.62 × 9 = 5.58'],
      check: () => dv('5.58', 9) === '0.62',
      practice: [{ tid: 'u3s3-fix', level: 2 }, { tid: 'u3s3-calc', level: 1 }, { tid: 'u3s3-ox', level: 2 }],
    },
    {
      id: `${D3}-u3-t10`, date: D3, source: '3단원 단원 평가 10번', title: '몫이 1보다 큰 것 모두 찾기', kind: 'unknown', sub: 'u3s3',
      problem: { text: '몫을 어림하여 몫이 1보다 큰 것을 모두 고르세요.', answer: { type: 'multi', options: [
        { text: '㉠ 1.4 ÷ 5', correct: false, pattern: { cause: 'concept', msg: '1.4는 5보다 작아서 몫이 1보다 작아요 (0.28).' } },
        { text: '㉡ 3.9 ÷ 6', correct: false, pattern: { cause: 'concept', msg: '3.9는 6보다 작아서 몫이 1보다 작아요 (0.65).' } },
        { text: '㉢ 5.35 ÷ 5', correct: true },
        { text: '㉣ 4.52 ÷ 4', correct: true },
        { text: '㉤ 6.84 ÷ 9', correct: false, pattern: { cause: 'concept', msg: '6.84는 9보다 작아서 몫이 1보다 작아요 (0.76).' } },
        { text: '㉥ 7.56 ÷ 3', correct: true },
      ], values: [2, 3, 5] } },
      keepOrder: true,
      hints: ['계산하지 않아도 돼요. 나누어지는 수와 나누는 수의 크기를 비교해요.', '(나누어지는 수) > (나누는 수)이면 몫은 1보다 커요.', '5.35 > 5, 4.52 > 4, 7.56 > 3 → ㉢, ㉣, ㉥'],
      solution: ['㉠ 1.4 < 5, ㉡ 3.9 < 6, ㉤ 6.84 < 9 → 1보다 작아요.', '㉢ 5.35 > 5, ㉣ 4.52 > 4, ㉥ 7.56 > 3 → 1보다 커요.', '답: ㉢, ㉣, ㉥'],
      check: () => [['5.35', 5], ['4.52', 4], ['7.56', 3]].every(([a, n]) => Number(dv(a, n)) > 1) && [['1.4', 5], ['3.9', 6], ['6.84', 9]].every(([a, n]) => Number(dv(a, n)) < 1),
      practice: [{ tid: 'u3s3-over1', level: 2 }, { tid: 'u3s3-ox', level: 2 }, { tid: 'u3s3-compare', level: 2 }],
    },
    {
      id: `${D3}-u3-t18`, date: D3, source: '3단원 단원 평가 18번', title: '몫이 가장 작은 (세 자리 수) ÷ (한 자리 수)', kind: 'wrong', sub: 'u3s6',
      problem: { text: '수 카드 4장을 한 번씩 모두 사용하여 몫이 가장 작은 (세 자리 수) ÷ (한 자리 수)를 만들고, 그 몫을 소수로 나타내세요.\n수 카드: 1, 2, 3, 4', answer: { type: 'num', value: '30.75' } },
      mistakes: [
        { value: '30.7', cause: 'calc', title: '나누기를 끝까지 하지 않았어요', msg: '123 ÷ 4 = 30.7에서 멈추면 나머지가 남아요. 0을 하나 더 내려 20 ÷ 4 = 5까지 계산해요: 30.75' },
        { value: '78', cause: 'concept', title: '나누어지는 수를 가장 작게 만들지 않았어요', msg: '312 ÷ 4 = 78이에요. 몫이 가장 작으려면 남은 카드 1, 2, 3으로 가장 작은 세 자리 수 123을 만들어요.' },
      ],
      hints: ['몫이 가장 작으려면 나누어지는 수는 가장 작게, 나누는 수는 가장 크게 해요.', '나누는 수: 4, 나누어지는 수: 123', '123 ÷ 4 = 30.75 (나머지가 0이 될 때까지 0을 내려요)'],
      solution: ['나누는 수: 가장 큰 수 4', '나누어지는 수: 1, 2, 3으로 가장 작은 세 자리 수 123', '123 ÷ 4 = 30.75'],
      check: () => dv('123', 4) === '30.75' && dv('312', 4) === '78',
      practice: [{ tid: 'u3s6-cards4', level: 3 }, { tid: 'u3s6-cards', level: 3 }, { tid: 'u3s3-top-cards', level: 4 }],
    },
    {
      id: `${D3}-u3-t19`, date: D3, source: '3단원 단원 평가 19번', title: '7.5 ÷ 3 = □ ÷ 6', kind: 'wrong', sub: 'u3s4',
      problem: { text: '□ 안에 알맞은 수를 구하세요.\n7.5 ÷ 3 = □ ÷ 6', answer: { type: 'num', value: '15' } },
      mistakes: [
        { value: '2.5', cause: 'condition', title: '왼쪽 몫까지만 구했어요', msg: '7.5 ÷ 3 = 2.5는 □ ÷ 6의 몫이에요. □ ÷ 6 = 2.5이니 □ = 2.5 × 6 = 15예요.' },
        { value: '1.5', cause: 'concept', title: '□를 구할 때 곱하지 않았어요', msg: '□ ÷ 6 = 2.5처럼 나눈 수를 모를 때는 거꾸로 곱해요: □ = 2.5 × 6 = 15' },
      ],
      hints: ['먼저 왼쪽을 계산해요: 7.5 ÷ 3 = 2.5', '□ ÷ 6 = 2.5 → □ = 2.5 × 6', '□ = 15'],
      solution: ['7.5 ÷ 3 = 2.5', '□ ÷ 6 = 2.5', '□ = 2.5 × 6 = 15'],
      check: () => dv('7.5', 3) === '2.5' && M5.u3.mul('2.5', 6) === '15',
      practice: [{ tid: 'u3s4-equal', level: 3 }, { tid: 'u3s2-equal', level: 3 }, { tid: 'u3s6-equal', level: 3 }],
    },
  ]);
})();
