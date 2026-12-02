// 2단원 각기둥과 각뿔 — 입체도형 겨냥도와 각기둥 전개도 그리기 (M5.solid)
//   겨냥도: 보이는 모서리는 실선, 보이지 않는 모서리는 점선 (교과서와 같아요)
//   좌표는 draw/figure.js 의 geo 그림 좌표(아래로 갈수록 y가 커짐)로 돌려줘요.
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const NAMES = ['', '', '', '삼', '사', '오', '육', '칠', '팔', '구', '십'];
  const DIG = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  const nm = (n) => (n <= 10 ? NAMES[n] : n < 20 ? '십' + DIG[n - 10] : DIG[Math.floor(n / 10)] + '십' + DIG[n % 10]); // 삼각기둥 … 십오각뿔
  const name = (n, kind) => `${nm(n)}각${kind === 'pyramid' ? '뿔' : '기둥'}`;
  const LABELS = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  const FACE = ['㉠', '㉡', '㉢', '㉣', '㉤', '㉥', '㉦', '㉧', '㉨', '㉩'];

  // 밑면 다각형 (평면 좌표 x: 오른쪽, z: 안쪽) — 시계 반대 방향 (위에서 볼 때)
  function regular(n, R = 1, tilt = 0.32) {
    const a0 = -Math.PI / 2 - Math.PI / n + tilt;
    return Array.from({ length: n }, (_, i) => [R * Math.cos(a0 + (2 * Math.PI * i) / n), R * Math.sin(a0 + (2 * Math.PI * i) / n)]);
  }
  // 사다리꼴 밑면 (사각기둥이지만 직육면체처럼 안 보이게)
  const trapezoid = () => [[-1.1, -0.55], [1.1, -0.55], [0.55, 0.55], [-0.55, 0.55]];
  const K = 0.42; // 안쪽(z)이 화면에서 위로 올라가는 비율

  // 세워 놓은 각기둥·각뿔·각뿔대 (밑면이 아래)
  //   kind: 'prism' | 'pyramid' | 'frustum',  base: 평면 다각형,  H: 높이,  top: 각뿔대 윗면 비율
  function solid(kind, base, H = 1.6, opt = {}) {
    const n = base.length;
    const scr = (p, h) => [p[0], -(h + K * p[1])];
    const vis = base.map((p, i) => base[(i + 1) % n][0] - p[0] > 1e-9); // 옆면 i가 앞쪽을 향하는지
    const segs = [], polys = [];
    const B = base.map((p) => scr(p, 0));
    const r = kind === 'frustum' ? opt.top || 0.55 : 1;
    const T = kind === 'pyramid' ? null : base.map((p) => scr([p[0] * r, p[1] * r], H));
    const apex = scr([0, 0], H * 1.15);
    // 옆면 색칠 (보이는 면만)
    for (let i = 0; i < n; i++) {
      if (!vis[i]) continue;
      const j = (i + 1) % n;
      polys.push({ pts: kind === 'pyramid' ? [B[i], B[j], apex] : [B[i], B[j], T[j], T[i]], cls: opt.fill || 'netface' });
    }
    if (T) polys.push({ pts: T, cls: opt.topFill || opt.fill || 'netface' });
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, prev = (i - 1 + n) % n;
      segs.push({ a: B[i], b: B[j], cls: vis[i] ? 'box' : 'dash' });
      const side = vis[i] || vis[prev];
      if (kind === 'pyramid') segs.push({ a: B[i], b: apex, cls: side ? 'box' : 'dash' });
      else { segs.push({ a: B[i], b: T[i], cls: side ? 'box' : 'dash' }); segs.push({ a: T[i], b: T[j], cls: 'box' }); }
    }
    return { B, T, apex, fig: { type: 'geo', polys, segs, scale: opt.scale || 42, pad: opt.pad != null ? opt.pad : 0.35, title: opt.title || '입체도형' } };
  }

  // 눕혀 놓은 각기둥: 밑면(앞면) 다각형 front[(x, y위)] 을 오른쪽 위 안쪽으로 L만큼 민 모양
  function lying(front, L, opt = {}) {
    const n = front.length;
    const d = [L * 0.62, L * 0.36]; // 안쪽으로 미는 방향 (x, y위)
    const scr = (p) => [p[0], -p[1]];
    // 앞면이 시계 반대 방향이 되게
    let area = 0; for (let i = 0; i < n; i++) { const a = front[i], b = front[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
    const F = area > 0 ? front : front.slice().reverse();
    const vis = F.map((a, i) => { const b = F[(i + 1) % n]; const nx = b[1] - a[1], ny = -(b[0] - a[0]); return nx * d[0] + ny * d[1] > 1e-9; });
    const Fs = F.map(scr), Bk = F.map((p) => scr([p[0] + d[0], p[1] + d[1]]));
    const polys = [], segs = [];
    for (let i = 0; i < n; i++) if (vis[i]) { const j = (i + 1) % n; polys.push({ pts: [Fs[i], Fs[j], Bk[j], Bk[i]], cls: opt.fill || 'netface' }); }
    polys.push({ pts: Fs, cls: opt.frontFill || 'shade' });
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, prev = (i - 1 + n) % n;
      segs.push({ a: Fs[i], b: Fs[j], cls: 'box' });
      segs.push({ a: Bk[i], b: Bk[j], cls: vis[i] ? 'box' : 'dash' });
      segs.push({ a: Fs[i], b: Bk[i], cls: vis[i] || vis[prev] ? 'box' : 'dash' });
    }
    return { F: Fs, Bk, map: F, fig: { type: 'geo', polys, segs, scale: opt.scale || 26, pad: opt.pad != null ? opt.pad : 1.1, title: opt.title || '눕혀 놓은 각기둥' } };
  }

  // 원기둥·원뿔·구 (각기둥이 아닌 것 고르기용)
  function round(kind, opt = {}) {
    const N = 36, R = 0.9, H = 1.6;
    const ell = (h, r = R) => Array.from({ length: N }, (_, i) => { const a = (2 * Math.PI * i) / N; return [r * Math.cos(a), -(h + K * r * Math.sin(a))]; });
    const segs = [], polys = [];
    if (kind === 'sphere') {
      polys.push({ pts: Array.from({ length: N }, (_, i) => { const a = (2 * Math.PI * i) / N; return [R * Math.cos(a), -(R + R * Math.sin(a))]; }), cls: opt.fill || 'netface' });
      const e = ell(R);
      for (let i = 0; i < N; i++) segs.push({ a: e[i], b: e[(i + 1) % N], cls: i < N / 2 ? 'dash' : 'box' });
      const c = polys[0].pts; for (let i = 0; i < N; i++) segs.push({ a: c[i], b: c[(i + 1) % N], cls: 'box' });
    } else {
      const bot = ell(0), top = kind === 'cone' ? null : ell(H);
      polys.push({ pts: kind === 'cone' ? [[-R, 0], [R, 0], [0, -H * 1.15]] : [[-R, 0], [R, 0], [R, -H], [-R, -H]], cls: opt.fill || 'netface' });
      polys.push({ pts: bot.slice(0, N / 2 + 1), cls: opt.fill || 'netface' });
      if (top) polys.push({ pts: top, cls: opt.fill || 'netface' });
      for (let i = 0; i < N; i++) segs.push({ a: bot[i], b: bot[(i + 1) % N], cls: i < N / 2 ? 'box' : 'dash' });
      if (top) for (let i = 0; i < N; i++) segs.push({ a: top[i], b: top[(i + 1) % N], cls: 'box' });
      if (kind === 'cone') { segs.push({ a: [-R, 0], b: [0, -H * 1.15], cls: 'box' }); segs.push({ a: [R, 0], b: [0, -H * 1.15], cls: 'box' }); }
      else { segs.push({ a: [-R, 0], b: [-R, -H], cls: 'box' }); segs.push({ a: [R, 0], b: [R, -H], cls: 'box' }); }
    }
    return { fig: { type: 'geo', polys, segs, scale: opt.scale || 42, pad: 0.35, title: opt.title || '입체도형' } };
  }

  // 도형 이름표 → 그림 (고르기 문제의 보기)
  const SHAPES = {
    prism: (n) => ({ kind: 'prism', n, name: name(n, 'prism'), fig: solid('prism', regular(n)).fig }),
    pyramid: (n) => ({ kind: 'pyramid', n, name: name(n, 'pyramid'), fig: solid('pyramid', regular(n)).fig }),
    frustum: (n) => ({ kind: 'frustum', n, name: `${nm(n)}각뿔대`, fig: solid('frustum', regular(n)).fig }),
    trapPrism: () => ({ kind: 'prism', n: 4, name: '사각기둥', fig: solid('prism', trapezoid(), 1.3).fig }),
    lyingPrism: (n) => ({ kind: 'prism', n, name: name(n, 'prism'), fig: lying(regular(n, 0.9, 0.2).map(([x, z]) => [x, z]), 2.4).fig }),
    cylinder: () => ({ kind: 'cylinder', name: '원기둥', fig: round('cylinder').fig }),
    cone: () => ({ kind: 'cone', name: '원뿔', fig: round('cone').fig }),
    sphere: () => ({ kind: 'sphere', name: '구', fig: round('sphere').fig }),
  };

  // 밑면 다각형의 변과 각 (전개도용). 변 sides[i], 꼭짓점 i의 안쪽 각 angles[i] (꼭짓점 i는 변 i-1과 변 i 사이)
  const regAngles = (n) => Array(n).fill(Math.PI - (2 * Math.PI) / n);
  function triAngles(a, b, c) { // 변 a(0), b(1), c(2) — 꼭짓점 0은 변 c와 a 사이
    const ang = (x, y, opp) => Math.acos((x * x + y * y - opp * opp) / (2 * x * y));
    return [ang(c, a, b), ang(a, b, c), ang(b, c, a)];
  }

  // 각기둥 전개도 (옆면을 한 줄로 늘어놓고, 윗밑면은 옆면 k 위에, 아랫밑면은 옆면 m 아래에)
  //   sides: 밑면의 변 길이, angles: 안쪽 각, H: 높이(옆면 세로), u: 그림 배율
  function net({ sides, angles, H, k = 0, m = 0, u = 1, shade = [], faceLabels = false, sameSide = false, baseSides = null }) {
    const bs = baseSides || sides; // 밑면을 그릴 변 (틀린 전개도 보기에서만 옆면과 다르게)
    const n = sides.length;
    const xs = [0]; for (let i = 0; i < n; i++) xs.push(xs[i] + sides[i] * u);
    const h = H * u;
    const T = xs.map((x) => [x, 0]), Bt = xs.map((x) => [x, h]);
    // 밑면 다각형: start → (방향)으로 변 sides[e] … 수학 좌표(y 위)로 계산해서 뒤집어요
    function base(e0, startPt, dir0, down) {
      const pts = {};
      let p = startPt, ang = dir0, e = e0;
      const order = [];
      for (let s = 0; s < n; s++) {
        const L = bs[e] * u;
        const q = [p[0] + L * Math.cos(ang), p[1] - L * Math.sin(ang)];
        order.push({ e, a: p, b: q });
        // 다음 변
        const nextE = down ? (e - 1 + n) % n : (e + 1) % n;
        const vtx = down ? e : (e + 1) % n; // 지나는 꼭짓점의 번호
        ang += Math.PI - angles[vtx];
        p = q; e = nextE;
      }
      return order;
    }
    // 위: 옆면 k의 윗변을 왼쪽→오른쪽으로 (안쪽이 위)
    const top = base(k, T[k], 0, false);
    // 아래: 옆면 m의 아랫변을 오른쪽→왼쪽으로 (안쪽이 아래)
    // sameSide: 틀린 전개도 보기용 (두 밑면이 모두 위쪽에 붙어 있어서 접으면 겹쳐요)
    const bot = sameSide ? base(m, T[m], 0, false) : base(m, Bt[m + 1], Math.PI, true);
    const polys = [];
    for (let i = 0; i < n; i++) polys.push({ pts: [T[i], T[i + 1], Bt[i + 1], Bt[i]], cls: shade.includes(i) ? 'shade' : 'netface', face: i });
    polys.push({ pts: top.map((o) => o.a), cls: shade.includes('top') ? 'shade' : 'netface', face: 'top' });
    polys.push({ pts: bot.map((o) => o.a), cls: shade.includes('bot') ? 'shade' : 'netface', face: 'bot' });
    const segs = [];
    // 바깥 둘레(잘린 모서리)는 실선, 접는 선은 점선
    const outline = [];
    outline.push([T[0], Bt[0]], [T[n], Bt[n]]);
    for (let i = 0; i < n; i++) { if (i !== k && !(sameSide && i === m)) outline.push([T[i], T[i + 1]]); if (sameSide || i !== m) outline.push([Bt[i], Bt[i + 1]]); }
    for (const o of top) if (o.e !== k) outline.push([o.a, o.b]);
    for (const o of bot) if (o.e !== m) outline.push([o.a, o.b]);
    for (const [a, b] of outline) segs.push({ a, b, cls: 'box' });
    for (let i = 1; i < n; i++) segs.push({ a: T[i], b: Bt[i], cls: 'dash' });
    segs.push({ a: T[k], b: T[k + 1], cls: 'dash' }, sameSide ? { a: T[m], b: T[m + 1], cls: 'dash' } : { a: Bt[m], b: Bt[m + 1], cls: 'dash' });
    const fig = { type: 'geo', polys: polys.map(({ pts, cls }) => ({ pts, cls })), segs, scale: 34, pad: 0.7, title: '각기둥의 전개도' };
    const center = (pts) => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
    if (faceLabels) fig.texts = polys.map((p, i) => ({ p: center(p.pts), t: FACE[i] }));
    // 꼭짓점 이름 (맞닿는 선분 문제)
    const pts = [];
    const add = (p) => { let i = pts.findIndex((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-6); if (i < 0) { pts.push(p); i = pts.length - 1; } return i; };
    const glue = []; // [[점, 점], [점, 점]] 맞닿는 두 선분 (끝점끼리 대응)
    glue.push([[add(T[0]), add(Bt[0])], [add(T[n]), add(Bt[n])]]);
    for (const o of top) if (o.e !== k) glue.push([[add(o.a), add(o.b)], [add(T[o.e]), add(T[o.e + 1])]]);
    for (const o of bot) if (o.e !== m) glue.push([[add(o.a), add(o.b)], [add(Bt[o.e + 1]), add(Bt[o.e])]]);
    return { fig, polys, pts, glue, perim: outline.reduce((s, [a, b]) => s + Math.hypot(a[0] - b[0], a[1] - b[1]), 0) / u, center };
  }

  // 그림의 중심에서 바깥쪽으로 이름 붙이기
  function labelPts(fig, pts, names, c) {
    const cx = c || [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
    fig.labels = pts.map((p, i) => ({ p, t: names[i], c: cx, d: 0.38 }));
    return fig;
  }

  M5.solid = { nm, name, regular, trapezoid, solid, lying, round, SHAPES, regAngles, triAngles, net, labelPts, LABELS, FACE };
})();
