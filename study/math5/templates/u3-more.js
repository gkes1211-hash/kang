// 5학년 2학기 3단원 합동과 대칭 — 단계별 문제 더하기 (📘 기본 → 응용 → 심화, 🏔️ 최상위)
//   tiers: [1] 기본 = 찾기·한 번 읽기, [2] 응용 = 대응 찾아 계산, [3] 심화 = 둘레·넓이·각을 여러 단계로
//   verify는 좌표로 직접 재거나 하나씩 세어 정답을 다시 확인한다.
//   한글 자음(ㄱ~ㅇ)의 이름은 모두 받침으로 끝나서 조사는 '과·은·이·을'을 쓴다.
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const T = M5.text, D = M5.dec;
  const j = T.j, n = T.num;
  const form = M5.topForm;
  const NA = (v, unit) => (unit ? { type: 'num', value: String(v), unit } : { type: 'num', value: String(v) });
  const pats = (ans, list) => {
    const seen = new Set([String(ans)]);
    return list.filter((pt) => {
      const v = Number(pt.value);
      if (!Number.isFinite(v) || v <= 0 || !Number.isInteger(Math.round(v * 1000) / 1000 * 1000)) return false;
      const s = String(Math.round(v * 1000) / 1000);
      if (seen.has(s)) return false;
      seen.add(s); pt.value = s; return true;
    });
  };
  const A = (o) => Object.assign({ unit: 3, style: 'A', levels: [1, 4] }, o);
  const TOP = (o) => Object.assign({ unit: 3, style: 'A', levels: [4, 4], tier: 'top' }, o);
  const cm = (v) => `${v} cm`;
  const dg = (v) => `${v}°`;
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const half = (v) => D.str(D.divInt(D.parse(String(v)), 2)); // 0.5 단위까지

  const list = [];

  // ======================================================================
  // u3s1 도형의 합동
  // ======================================================================
  // 응용·심화: 직사각형 종이에서 합동인 정사각형(직사각형)을 최대 몇 개
  list.push(A({
    id: 'u3s1-cutsq', sub: 'u3s1', tiers: [2, 3], styleName: '합동인 도형으로 자르기',
    build(r, lv) {
      const sq = lv <= 2 || r.chance(0.5);
      const c = r.int(2, 6), d = sq ? c : c + r.int(1, 4);
      const W = c * r.int(3, 8) + (lv >= 3 ? r.int(0, c - 1) : 0), H = d * r.int(2, 6) + (lv >= 3 ? r.int(0, d - 1) : 0);
      const ans = Math.floor(W / c) * Math.floor(H / d);
      const rot = sq ? 0 : Math.floor(W / d) * Math.floor(H / c);
      if (!sq && rot > ans) return null;
      const s = 0.5;
      return {
        text: sq
          ? `가로 ${W} cm, 세로 ${H} cm인 직사각형 모양의 종이가 있어요. 이 종이를 잘라서 한 변의 길이가 ${c} cm인 서로 합동인 정사각형을 만들려고 해요. 정사각형을 최대 몇 개 만들 수 있나요?`
          : `가로 ${W} cm, 세로 ${H} cm인 직사각형 모양의 종이가 있어요. 이 종이를 잘라서 가로 ${c} cm, 세로 ${d} cm인 서로 합동인 직사각형을 만들려고 해요. 종이의 가로와 직사각형의 가로를 나란히 놓고 자를 때, 직사각형을 최대 몇 개 만들 수 있나요?`,
        figure: { type: 'geo', polys: [{ pts: [[0, 0], [W * s, 0], [W * s, H * s], [0, H * s]], cls: 'shape-a' }], sides: [{ a: [0, 0], b: [W * s, 0], t: cm(W), c: [W * s / 2, H * s / 2] }, { a: [0, 0], b: [0, H * s], t: cm(H), c: [W * s / 2, H * s / 2] }], scale: Math.min(22, 240 / (Math.max(W, H) * s)) },
        answer: NA(ans, '개'),
        patterns: pats(ans, [
          { value: Math.floor((W * H) / (c * d)), cause: 'concept', msg: '넓이로 나누면 안 돼요. 남는 조각은 합동인 도형이 될 수 없으니까 가로와 세로로 각각 몇 개씩 들어가는지 세요.' },
          { value: Math.ceil(W / c) * Math.ceil(H / d), cause: 'concept', msg: '모자라는 조각으로는 만들 수 없어요. 가로, 세로 모두 버림해요.' },
          { value: Math.floor(W / c) + Math.floor(H / d), cause: 'calc', msg: '가로로 놓이는 개수와 세로로 놓이는 개수를 곱해요.' },
        ]),
        hints: [`가로 ${W} cm에 ${c} cm짜리가 몇 개 들어가는지, 세로 ${H} cm에 ${d} cm짜리가 몇 개 들어가는지 따로 세요.`, `가로: ${W} ÷ ${c} = ${Math.floor(W / c)}${W % c ? ` … ${W % c}` : ''} → ${Math.floor(W / c)}개, 세로: ${H} ÷ ${d} = ${Math.floor(H / d)}${H % d ? ` … ${H % d}` : ''} → ${Math.floor(H / d)}개`, `${Math.floor(W / c)} × ${Math.floor(H / d)} = ${ans}(개)`],
        solution: [`가로로 놓이는 수 = ${Math.floor(W / c)}(개)`, `세로로 놓이는 수 = ${Math.floor(H / d)}(개)`, `만들 수 있는 수 = ${Math.floor(W / c)} × ${Math.floor(H / d)} = ${ans}(개)`],
        key: `u3s1-cutsq|${W}|${H}|${c}|${d}`,
        data: { W, H, c, d },
      };
    },
    verify(p) {
      const { W, H, c, d } = p.data;
      let k = 0;
      for (let x = 0; x + c <= W; x += c) for (let y = 0; y + d <= H; y += d) k++;
      return k === Number(p.answer.value);
    },
  }));

  // ======================================================================
  // u3s2 합동인 도형의 성질
  // ======================================================================
  // 응용·심화: 대응을 찾아 변의 길이 (꼭짓점 순서가 섞인 경우)
  const L1 = ['ㄱ', 'ㄴ', 'ㄷ'], L2 = ['ㄹ', 'ㅁ', 'ㅂ'];
  list.push(A({
    id: 'u3s2-map', sub: 'u3s2', tiers: [2, 3], styleName: '대응변 찾아 둘레로 구하기',
    build(r, lv) {
      const perm = lv <= 2 ? [0, 1, 2] : r.shuffle([0, 1, 2]); // ㄱㄴㄷ의 i번째 ↔ L2[perm[i]]
      const sides = [r.int(4, 15), r.int(4, 15), r.int(4, 15)]; // ㄱㄴ, ㄴㄷ, ㄷㄱ
      const [a, b, c] = sides;
      if (a + b <= c || b + c <= a || c + a <= b || new Set(sides).size < 3) return null;
      const P = a + b + c;
      const nm2 = perm.map((k) => L2[k]).join('');
      const seg2 = (i, k) => L2[perm[i]] + L2[perm[k]]; // ㄱㄴㄷ 변 ↔ 둘째 삼각형 변
      // 주어진 것: 첫 삼각형 변 하나, 둘째 삼각형 변 하나, 첫 삼각형 둘레 → 둘째 삼각형의 남은 변
      return {
        text: `삼각형 ㄱㄴㄷ과 삼각형 ${nm2}은 서로 합동이에요. (꼭짓점은 쓴 순서대로 대응해요.)\n삼각형 ㄱㄴㄷ의 둘레는 ${P} cm이고, 변 ㄱㄴ은 ${a} cm, 변 ${seg2(1, 2)}은 ${b} cm예요. 변 ${seg2(2, 0)}의 길이는 몇 cm인가요?`,
        answer: NA(c, 'cm'),
        patterns: pats(c, [
          { value: P - a, cause: 'condition', msg: `변 ${seg2(1, 2)}의 대응변 ㄴㄷ도 ${b} cm예요. 둘레에서 두 변을 모두 빼요.` },
          { value: P - 2 * a, cause: 'concept', msg: `변 ${seg2(1, 2)}의 대응변은 변 ㄴㄷ이에요. 대응변을 바르게 찾아요.` },
          { value: a, cause: 'concept', msg: `변 ${seg2(2, 0)}의 대응변은 변 ㄷㄱ이에요.` },
        ]),
        hints: [`쓴 순서대로 ㄱ ↔ ${L2[perm[0]]}, ㄴ ↔ ${L2[perm[1]]}, ㄷ ↔ ${L2[perm[2]]}이에요.`, `변 ${seg2(1, 2)}의 대응변은 변 ㄴㄷ → 변 ㄴㄷ = ${b} cm, 변 ${seg2(2, 0)}의 대응변은 변 ㄷㄱ이에요.`, `변 ㄷㄱ = ${P} - ${a} - ${b} = ${c}(cm)`],
        solution: [`변 ㄴㄷ = 변 ${seg2(1, 2)} = ${b}(cm)`, `변 ㄷㄱ = ${P} - ${a} - ${b} = ${c}(cm)`, `변 ${seg2(2, 0)} = 변 ㄷㄱ = ${c}(cm)`],
        key: `u3s2-map|${perm.join('')}|${sides.join(',')}`,
        data: { sides, P },
      };
    },
    verify(p) { return p.data.P - p.data.sides[0] - p.data.sides[1] === Number(p.answer.value); },
  }));

  // ======================================================================
  // u3s3 선대칭도형과 그 성질
  // ======================================================================
  // 심화: 이등변삼각형(선대칭)의 둘레로 밑변의 반 구하기
  list.push(A({
    id: 'u3s3-isoperim', sub: 'u3s3', tiers: [3], styleName: '선대칭도형의 둘레',
    build(r) {
      const a = r.int(6, 16), h = r.int(2, a - 2); // ㄴㄹ = h (밑변의 반)
      const P = 2 * a + 2 * h;
      const f = r.int(0, 1);
      const top = [0, 0], B = [-h * 0.45, a * 0.42], C = [h * 0.45, a * 0.42], Dp = [0, a * 0.42];
      const ans = f === 0 ? h : a;
      return {
        text: f === 0
          ? `삼각형 ㄱㄴㄷ은 직선 ㄱㄹ을 대칭축으로 하는 선대칭도형이에요. 삼각형 ㄱㄴㄷ의 둘레가 ${P} cm이고 변 ㄱㄴ이 ${a} cm일 때, 선분 ㄴㄹ은 몇 cm인가요?`
          : `삼각형 ㄱㄴㄷ은 직선 ㄱㄹ을 대칭축으로 하는 선대칭도형이에요. 삼각형 ㄱㄴㄷ의 둘레가 ${P} cm이고 선분 ㄹㄷ이 ${h} cm일 때, 변 ㄱㄷ은 몇 cm인가요?`,
        figure: { type: 'geo', polys: [{ pts: [top, B, C], cls: 'shape-a' }], segs: [{ a: [0, -0.6], b: [0, a * 0.42 + 0.6], cls: 'axis' }], labels: [{ p: top, t: 'ㄱ', c: Dp, d: 0.85 }, { p: B, t: 'ㄴ', c: [0, a * 0.2] }, { p: C, t: 'ㄷ', c: [0, a * 0.2] }, { p: Dp, t: 'ㄹ', c: [0.6, 0] }], scale: 44 },
        answer: NA(ans, 'cm'),
        patterns: pats(ans, f === 0 ? [
          { value: P - 2 * a, cause: 'condition', msg: '변 ㄴㄷ의 길이예요. 선분 ㄴㄹ은 그 반이에요.' },
          { value: (P - a) / 2, cause: 'concept', msg: '대칭축으로 나뉜 두 쪽은 합동이라 변 ㄱㄷ도 변 ㄱㄴ과 같아요. 둘레에서 두 변을 빼요.' },
        ] : [
          { value: P - 2 * h, cause: 'concept', msg: '선분 ㄴㄹ도 ㄹㄷ과 같아요. 변 ㄴㄷ = 2 × ㄹㄷ이에요.' },
          { value: (P - h) / 2, cause: 'condition', msg: `밑변 ㄴㄷ은 ${h} cm가 아니라 ${2 * h} cm예요.` },
        ]),
        hints: ['선대칭도형에서 대칭축으로 나뉜 두 쪽은 합동이에요.', f === 0 ? `변 ㄱㄷ = 변 ㄱㄴ = ${a} cm, 그래서 변 ㄴㄷ = ${P} - ${a} - ${a} = ${P - 2 * a}(cm)` : `선분 ㄴㄹ = 선분 ㄹㄷ = ${h} cm, 그래서 변 ㄴㄷ = ${2 * h} cm`, f === 0 ? `선분 ㄴㄹ = ${P - 2 * a} ÷ 2 = ${h}(cm)` : `변 ㄱㄴ + 변 ㄱㄷ = ${P} - ${2 * h} = ${2 * a} → 변 ㄱㄷ = ${a}(cm)`],
        solution: f === 0 ? [`변 ㄴㄷ = ${P} - ${a} × 2 = ${P - 2 * a}(cm)`, `선분 ㄴㄹ = ${P - 2 * a} ÷ 2 = ${h}(cm)`] : [`변 ㄴㄷ = ${h} × 2 = ${2 * h}(cm)`, `변 ㄱㄷ = (${P} - ${2 * h}) ÷ 2 = ${a}(cm)`],
        key: `u3s3-isoperim|${a}|${h}|${f}`,
        data: { a, h, f },
      };
    },
    verify(p) {
      const { a, h, f } = p.data;
      // 좌표로 둘레를 다시 재기: 꼭짓점 (0,0), (-h, y), (h, y), y = sqrt(a²-h²)
      const y = Math.sqrt(a * a - h * h), side = Math.hypot(h, y), Pm = 2 * side + 2 * h;
      return Math.abs(Pm - (2 * a + 2 * h)) < 1e-9 && Number(p.answer.value) === (f === 0 ? h : a);
    },
  }));

  // 심화: 반쪽(직각사다리꼴)을 보고 완성한 선대칭도형의 넓이·둘레
  list.push(A({
    id: 'u3s3-halfshape', sub: 'u3s3', tiers: [3], styleName: '완성한 선대칭도형의 넓이',
    build(r) {
      const t = r.int(2, 6), b = t + r.int(1, 5), h = r.int(3, 9); // 윗변(축에서), 아랫변(축에서), 높이
      const s = 0.55, ax = 0;
      const pts = [[ax, 0], [ax + t * s, 0], [ax + b * s, h * s], [ax, h * s]];
      const mir = pts.slice(1, 3).map((p) => [2 * ax - p[0], p[1]]);
      const ans = (t + b) * h; // 전체 = 사다리꼴 2개 = (t+b)×h/2×2
      return {
        text: `직선 ㄱㄴ을 대칭축으로 하는 선대칭도형의 반쪽이에요. 반쪽은 윗변 ${t} cm, 아랫변 ${b} cm, 높이 ${h} cm인 사다리꼴이에요. 선대칭도형을 완성하면 넓이는 몇 cm²인가요?`,
        figure: { type: 'geo', polys: [{ pts, cls: 'shape-a' }, { pts: [[ax, 0], mir[0], mir[1], [ax, h * s]], cls: 'dash' }], segs: [{ a: [ax, -0.7], b: [ax, h * s + 0.7], cls: 'axis' }], sides: [{ a: pts[0], b: pts[1], t: cm(t), c: pts[3] }, { a: pts[2], b: pts[3], t: cm(b), c: pts[0] }, { a: pts[1], b: pts[2], t: '', c: pts[0] }], labels: [{ p: [ax, -0.7], t: 'ㄱ', c: [ax, 0] }, { p: [ax, h * s + 0.7], t: 'ㄴ', c: [ax, h * s] }], texts: [{ p: [ax - 0.75, h * s / 2], t: `${h} cm`, cls: 'st' }], scale: 34 },
        answer: NA(ans, 'cm²'),
        patterns: pats(ans, [
          { value: ((t + b) * h) / 2, cause: 'condition', msg: '반쪽의 넓이예요. 완성한 도형은 반쪽 2개예요.' },
          { value: t * b * h, cause: 'concept', msg: '사다리꼴의 넓이 = (윗변 + 아랫변) × 높이 ÷ 2예요.' },
          { value: 2 * b * h, cause: 'concept', msg: '사다리꼴은 직사각형이 아니에요. 윗변과 아랫변의 길이가 달라요.' },
        ]),
        hints: ['선대칭도형은 대칭축으로 나뉜 두 쪽이 합동이에요. 그래서 넓이는 반쪽 넓이의 2배예요.', `반쪽 넓이 = (${t} + ${b}) × ${h} ÷ 2 = ${((t + b) * h) / 2}(cm²)`, `전체 = ${((t + b) * h) / 2} × 2 = ${ans}(cm²)`],
        solution: [`반쪽 넓이 = (${t} + ${b}) × ${h} ÷ 2 = ${((t + b) * h) / 2}(cm²)`, `완성한 도형의 넓이 = ${((t + b) * h) / 2} × 2 = ${ans}(cm²)`],
        key: `u3s3-halfshape|${t}|${b}|${h}`,
        data: { t, b, h },
      };
    },
    verify(p) {
      const { t, b, h } = p.data;
      // 완성한 도형의 꼭짓점으로 신발끈 공식
      const P = [[-t, 0], [t, 0], [b, h], [-b, h]];
      let s = 0;
      for (let i = 0; i < 4; i++) { const [x1, y1] = P[i], [x2, y2] = P[(i + 1) % 4]; s += x1 * y2 - x2 * y1; }
      return Math.abs(Math.abs(s) / 2 - Number(p.answer.value)) < 1e-9;
    },
  }));

  // ======================================================================
  // u3s4 점대칭도형과 그 성질
  // ======================================================================
  const HEX = [[-2.6, -1.4], [0.6, -2.4], [3, 0.2], [2.6, 1.4], [-0.6, 2.4], [-3, -0.2]];
  const HL = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ'];
  const hexFig = (sideT, angT) => ({
    type: 'geo', polys: [{ pts: HEX, cls: 'shape-a' }], dots: [{ p: [0, 0], t: 'ㅇ', c: [0, -1] }],
    labels: HEX.map((p, i) => ({ p, t: HL[i], c: [0, 0] })),
    sides: sideT.map(([i, t]) => ({ a: HEX[i], b: HEX[(i + 1) % 6], t, c: [0, 0] })),
    angles: (angT || []).map(([i, t]) => ({ v: HEX[i], a: HEX[(i + 5) % 6], b: HEX[(i + 1) % 6], t, r: 0.5, tr: 0.95 })),
    scale: 38,
  });
  // 심화: 점대칭 육각형의 둘레로 변의 길이
  list.push(A({
    id: 'u3s4-hexside', sub: 'u3s4', tiers: [3], styleName: '점대칭도형의 둘레와 변',
    build(r) {
      const a = r.int(3, 9), b = r.int(3, 9), c = r.int(3, 9);
      const P = 2 * (a + b + c);
      const f = r.int(0, 1);
      const ans = f === 0 ? c : P;
      return {
        text: f === 0
          ? `육각형 ㄱㄴㄷㄹㅁㅂ은 점 ㅇ을 대칭의 중심으로 하는 점대칭도형이에요. 둘레가 ${P} cm일 때 변 ㄷㄹ은 몇 cm인가요?`
          : `육각형 ㄱㄴㄷㄹㅁㅂ은 점 ㅇ을 대칭의 중심으로 하는 점대칭도형이에요. 변 ㄱㄴ은 ${a} cm, 변 ㄴㄷ은 ${b} cm, 변 ㅂㄱ은 ${c} cm예요. 이 도형의 둘레는 몇 cm인가요?`,
        figure: f === 0 ? hexFig([[0, cm(a)], [1, cm(b)], [2, '?']]) : hexFig([[0, cm(a)], [1, cm(b)], [5, cm(c)]]),
        answer: NA(ans, 'cm'),
        patterns: pats(ans, f === 0 ? [
          { value: P - a - b, cause: 'concept', msg: '점대칭도형에서 대응변의 길이는 같아요. 변 ㄹㅁ = 변 ㄱㄴ, 변 ㅁㅂ = 변 ㄴㄷ도 빼야 해요.' },
          { value: P / 2, cause: 'calc', msg: '둘레의 반은 변 ㄱㄴ + 변 ㄴㄷ + 변 ㄷㄹ이에요. 여기서 두 변을 빼요.' },
        ] : [
          { value: a + b + c, cause: 'condition', msg: '반쪽의 길이예요. 대응변까지 더하면 2배예요.' },
          { value: 2 * (a + b) + c, cause: 'concept', msg: `변 ㅂㄱ의 대응변은 변 ㄷㄹ이에요. 변 ㄷㄹ도 ${c} cm예요.` },
        ]),
        hints: ['점대칭도형에서 대칭의 중심을 지나 마주 보는 변(대응변)의 길이는 같아요.', '대응변: 변 ㄱㄴ ↔ 변 ㄹㅁ, 변 ㄴㄷ ↔ 변 ㅁㅂ, 변 ㄷㄹ ↔ 변 ㅂㄱ', f === 0 ? `변 ㄱㄴ + 변 ㄴㄷ + 변 ㄷㄹ = ${P} ÷ 2 = ${P / 2} → 변 ㄷㄹ = ${P / 2} - ${a} - ${b} = ${c}` : `둘레 = (${a} + ${b} + ${c}) × 2 = ${P}`],
        solution: f === 0 ? [`둘레의 반 = ${P} ÷ 2 = ${P / 2}(cm)`, `변 ㄷㄹ = ${P / 2} - ${a} - ${b} = ${c}(cm)`] : [`대응변의 길이가 같으니까`, `둘레 = (${a} + ${b} + ${c}) × 2 = ${P}(cm)`],
        key: `u3s4-hexside|${a}|${b}|${c}|${f}`,
        data: { a, b, c, f },
      };
    },
    verify(p) {
      const { a, b, c, f } = p.data;
      const s = [a, b, c, a, b, c];
      return Number(p.answer.value) === (f === 0 ? s[2] : s.reduce((x, y) => x + y, 0));
    },
  }));

  // 심화: 점대칭 육각형의 각
  list.push(A({
    id: 'u3s4-hexang', sub: 'u3s4', tiers: [3], styleName: '점대칭도형의 각',
    build(r) {
      const x = r.int(95, 150), y = r.int(95, 150), z = 360 - x - y;
      if (z < 70 || z > 170) return null;
      return {
        text: `육각형 ㄱㄴㄷㄹㅁㅂ은 점 ㅇ을 대칭의 중심으로 하는 점대칭도형이에요. 각 ㄴㄱㅂ은 ${x}°, 각 ㄱㄴㄷ은 ${y}°예요. 각 ㄴㄷㄹ의 크기는 몇 도인가요? (육각형의 여섯 각의 합은 720°예요.)`,
        figure: hexFig([], [[0, dg(x)], [1, dg(y)], [2, '?']]),
        answer: NA(z, '°'),
        patterns: pats(z, [
          { value: 720 - x - y, cause: 'concept', msg: '대응각의 크기가 같아서, 마주 보는 세 각도 똑같이 들어 있어요. 720°의 반에서 빼요.' },
          { value: 180 - x, cause: 'concept', msg: '육각형의 각은 삼각형처럼 180°로 구하지 않아요.' },
          { value: 360 - x, cause: 'calc', msg: `360°에서 두 각 ${x}°와 ${y}°를 모두 빼요.` },
        ]),
        hints: ['점대칭도형에서 대응각의 크기는 같아요: 각 ㄱ = 각 ㄹ, 각 ㄴ = 각 ㅁ, 각 ㄷ = 각 ㅂ', `그래서 각 ㄱ + 각 ㄴ + 각 ㄷ = 720° ÷ 2 = 360°`, `각 ㄴㄷㄹ = 360° - ${x}° - ${y}° = ${z}°`],
        solution: ['각 ㄱ + 각 ㄴ + 각 ㄷ = 720° ÷ 2 = 360°', `각 ㄴㄷㄹ = 360° - ${x}° - ${y}° = ${z}°`],
        key: `u3s4-hexang|${x}|${y}`,
        data: { x, y },
      };
    },
    verify(p) {
      const { x, y } = p.data, z = Number(p.answer.value);
      return 2 * (x + y + z) === 720;
    },
  }));

  // 응용·심화: 평행사변형(점대칭)의 대각선과 삼각형의 둘레
  list.push(A({
    id: 'u3s4-diag', sub: 'u3s4', tiers: [2, 3], styleName: '대칭의 중심과 대각선',
    build(r, lv) {
      const d1 = 2 * r.int(4, 11), d2 = 2 * r.int(3, 9), s = r.int(Math.abs(d1 - d2) / 2 + 2, (d1 + d2) / 2 - 1);
      const f = lv <= 2 ? 0 : r.int(0, 1);
      const ans = f === 0 ? d1 / 2 + d2 / 2 + s : d2;
      const P = d1 / 2 + d2 / 2 + s;
      const pg = [[-3, 1.4], [1.2, 1.4], [3, -1.4], [-1.2, -1.4]];
      return {
        text: f === 0
          ? `평행사변형 ㄱㄴㄷㄹ은 점 ㅇ을 대칭의 중심으로 하는 점대칭도형이에요. 대각선 ㄱㄷ은 ${d1} cm, 대각선 ㄴㄹ은 ${d2} cm, 변 ㄱㄴ은 ${s} cm예요. 삼각형 ㄱㅇㄴ의 둘레는 몇 cm인가요?`
          : `평행사변형 ㄱㄴㄷㄹ은 점 ㅇ을 대칭의 중심으로 하는 점대칭도형이에요. 대각선 ㄱㄷ은 ${d1} cm, 변 ㄱㄴ은 ${s} cm이고, 삼각형 ㄱㅇㄴ의 둘레는 ${P} cm예요. 대각선 ㄴㄹ은 몇 cm인가요?`,
        figure: { type: 'geo', polys: [{ pts: pg, cls: 'shape-a' }], segs: [{ a: pg[0], b: pg[2], cls: 'dash' }, { a: pg[1], b: pg[3], cls: 'dash' }], dots: [{ p: [0, 0], t: 'ㅇ', c: [0, -1] }], labels: pg.map((p, i) => ({ p, t: 'ㄱㄴㄷㄹ'[i], c: [0, 0] })), scale: 40 },
        answer: NA(ans, 'cm'),
        patterns: pats(ans, f === 0 ? [
          { value: d1 + d2 + s, cause: 'concept', msg: '대칭의 중심은 대각선을 똑같이 둘로 나눠요. 선분 ㄱㅇ은 대각선 ㄱㄷ의 반이에요.' },
          { value: d1 / 2 + d2 / 2, cause: 'condition', msg: `변 ㄱㄴ ${s} cm도 더해요.` },
        ] : [
          { value: d2 / 2, cause: 'condition', msg: '선분 ㄴㅇ의 길이예요. 대각선 ㄴㄹ은 그 2배예요.' },
          { value: P - s - d1, cause: 'concept', msg: `선분 ㄱㅇ은 ${d1} cm가 아니라 그 반인 ${d1 / 2} cm예요.` },
        ]),
        hints: ['점대칭도형에서 대칭의 중심은 대응점을 이은 선분을 똑같이 둘로 나눠요.', `선분 ㄱㅇ = ${d1} ÷ 2 = ${d1 / 2}(cm)${f === 0 ? `, 선분 ㄴㅇ = ${d2} ÷ 2 = ${d2 / 2}(cm)` : ''}`, f === 0 ? `둘레 = ${d1 / 2} + ${d2 / 2} + ${s} = ${ans}(cm)` : `선분 ㄴㅇ = ${P} - ${s} - ${d1 / 2} = ${d2 / 2} → 대각선 ㄴㄹ = ${d2}(cm)`],
        solution: f === 0 ? [`선분 ㄱㅇ = ${d1} ÷ 2 = ${d1 / 2}(cm)`, `선분 ㄴㅇ = ${d2} ÷ 2 = ${d2 / 2}(cm)`, `둘레 = ${d1 / 2} + ${d2 / 2} + ${s} = ${ans}(cm)`] : [`선분 ㄱㅇ = ${d1} ÷ 2 = ${d1 / 2}(cm)`, `선분 ㄴㅇ = ${P} - ${s} - ${d1 / 2} = ${d2 / 2}(cm)`, `대각선 ㄴㄹ = ${d2 / 2} × 2 = ${d2}(cm)`],
        key: `u3s4-diag|${d1}|${d2}|${s}|${f}`,
        data: { d1, d2, s, f },
      };
    },
    verify(p) {
      const { d1, d2, s, f } = p.data;
      return Number(p.answer.value) === (f === 0 ? d1 / 2 + d2 / 2 + s : d2);
    },
  }));

  // ======================================================================
  // 최상위
  // ======================================================================
  // 남김없이 잘라 가장 큰 합동인 정사각형 (최대공약수)
  list.push(TOP({
    id: 'u3s1-top-square', sub: 'u3s1', styleName: '최상위: 가장 큰 합동인 정사각형',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const g = r.int(2, 9), p = r.int(2, 7), q = r.int(2, 7);
      if (p === q || gcd(p, q) !== 1) return null;
      const W = g * p, H = g * q;
      const ans = f === 0 ? p * q : 4 * g;
      return {
        text: `가로 ${W} cm, 세로 ${H} cm인 직사각형 모양의 종이를 남는 부분 없이 잘라서 크기가 같은 정사각형 여러 개를 만들려고 해요. 정사각형을 가장 크게 만들 때, ${f === 0 ? '정사각형은 몇 개 만들어지나요?' : '정사각형 한 개의 둘레는 몇 cm인가요?'}`,
        answer: NA(ans, f === 0 ? '개' : 'cm'),
        patterns: pats(ans, f === 0 ? [
          { value: W * H, cause: 'concept', msg: '한 변이 1 cm인 정사각형이 아니라 가장 큰 정사각형으로 잘라요.' },
          { value: Math.floor(W / Math.min(W, H)) * Math.floor(H / Math.min(W, H)), cause: 'condition', msg: '남는 부분이 없어야 해요. 한 변은 가로와 세로를 모두 나누어떨어지게 하는 길이예요.' },
          { value: (p * q) / 2, cause: 'calc', msg: `가로로 ${p}개, 세로로 ${q}개 → 곱해요.` },
        ] : [
          { value: g, cause: 'condition', msg: '정사각형의 한 변이에요. 둘레는 4배예요.' },
          { value: 4 * Math.min(W, H), cause: 'condition', msg: '남는 부분이 없어야 해요. 가로와 세로를 모두 나누는 길이를 찾아요.' },
        ]),
        hints: [`정사각형의 한 변은 ${W}와 ${H}를 모두 나누어떨어지게 하는 수, 즉 공약수여야 해요.`, `가장 크게 → 최대공약수 = ${g}(cm)`, f === 0 ? `가로 ${W} ÷ ${g} = ${p}개, 세로 ${H} ÷ ${g} = ${q}개 → ${p} × ${q} = ${ans}개` : `둘레 = ${g} × 4 = ${ans}(cm)`],
        solution: [`한 변 = ${W}와 ${H}의 최대공약수 = ${g}(cm)`, f === 0 ? `개수 = (${W} ÷ ${g}) × (${H} ÷ ${g}) = ${p} × ${q} = ${ans}(개)` : `둘레 = ${g} × 4 = ${ans}(cm)`],
        key: `u3s1-top-square|${W}|${H}|${f}`,
        data: { W, H, f },
      };
    },
    verify(p) {
      const { W, H, f } = p.data;
      let s = 1;
      for (let k = 1; k <= Math.min(W, H); k++) if (W % k === 0 && H % k === 0) s = k;
      return Number(p.answer.value) === (f === 0 ? (W / s) * (H / s) : 4 * s);
    },
  }));

  M5.addTemplates(list);

  // ---------- 예전 문제 틀에 단계 정하기 ----------
  const TIERS = {
    'u3s1-pick': [1], 'u3s1-pair': [1], 'u3s1-tricond': [2], 'u3s1-cut': [2], 'u3s1-count': [2, 3],
    'u3s2-corr': [1], 'u3s2-side': [1], 'u3s2-angle': [1], 'u3s2-perim': [1, 2], 'u3s2-tri180': [2], 'u3s2-wrong': [2], 'u3s2-quad360': [2, 3], 'u3s2-fold': [3], 'u3s2-tiles': [3],
    'u3s3-axes': [1], 'u3s3-which': [1], 'u3s3-side': [1], 'u3s3-most': [2], 'u3s3-kite': [2], 'u3s3-essay': [2], 'u3s3-perp': [2], 'u3s3-perim': [2, 3], 'u3s3-draw': [2, 3],
    'u3s4-which': [1], 'u3s4-side': [1], 'u3s4-angle': [1, 2], 'u3s4-center': [1, 2], 'u3s4-perim': [2], 'u3s4-digits': [2], 'u3s4-area': [2, 3], 'u3s4-draw': [2, 3], 'u3s4-digcount': [3],
  };
  for (const t of M5.templates) if (t.unit === 3 && TIERS[t.id]) t.tiers = TIERS[t.id];
})();
