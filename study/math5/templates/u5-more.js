// 5학년 2학기 5단원 직육면체 — 단계별 문제 더하기 (📘 기본 → 응용 → 심화, 🏔️ 최상위)
//   tiers: [1] 기본 = 찾기·세기, [2] 응용 = 길이·넓이 한두 단계, [3] 심화 = 리본·전개도 넓이·거꾸로 구하기
//   verify는 꼭짓점 좌표나 면 목록으로 직접 세어 정답을 다시 확인한다.
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const T = M5.text, W = M5.words, B = M5.box;
  const j = T.j, n = T.num;
  const form = M5.topForm;
  const NA = (v, unit) => (unit ? { type: 'num', value: String(v), unit } : { type: 'num', value: String(v) });
  const pats = (ans, list) => {
    const seen = new Set([String(ans)]);
    return list.filter((pt) => {
      const v = Number(pt.value);
      if (!Number.isFinite(v) || v <= 0 || !Number.isInteger(v)) return false;
      const s = String(v);
      if (seen.has(s)) return false;
      seen.add(s); pt.value = s; return true;
    });
  };
  const A = (o) => Object.assign({ unit: 5, style: 'A', levels: [1, 4] }, o);
  const TOP = (o) => Object.assign({ unit: 5, style: 'A', levels: [4, 4], tier: 'top' }, o);
  const who = (r) => r.pick(W.names);
  const cm = (v) => `${v} cm`;
  const fig = (a, h, c, opt = {}) => { const k = 9 / Math.max(a, h, c, 9); const g = B.boxFig({ a: a * 0.32 * k * 1.6, h: h * 0.32 * k * 1.6, c: c * 0.32 * k * 1.6 }, Object.assign({ lens: { a: cm(a), h: cm(h), c: cm(c) }, scale: 34 }, opt)); g.pad = 1.5; return g; };
  // 면의 가로·세로 (a: 가로, h: 높이, c: 깊이)
  const DIM = { top: ['a', 'c'], bottom: ['a', 'c'], front: ['a', 'h'], back: ['a', 'h'], left: ['c', 'h'], right: ['c', 'h'] };
  const areaOf = (f, d) => d[DIM[f][0]] * d[DIM[f][1]];
  const list = [];

  // ======================================================================
  // u5s1 직육면체와 정육면체
  // ======================================================================
  // 심화: 상자를 리본으로 묶기 (십자로 한 번씩 + 매듭)
  list.push(A({
    id: 'u5s1-ribbon', sub: 'u5s1', tiers: [3], styleName: '상자를 리본으로 묶기',
    build(r) {
      const a = r.int(10, 30), c = r.int(8, 25), h = r.int(4, 15), k = r.pick([15, 20, 25, 30]);
      if (a === c) return null;
      const ans = 2 * a + 2 * c + 4 * h + k;
      return {
        text: `가로 ${a} cm, 세로 ${c} cm, 높이 ${h} cm인 직육면체 모양의 상자를 가로 방향으로 한 번, 세로 방향으로 한 번 리본을 십자 모양으로 둘러 묶었어요. 매듭을 짓는 데 리본이 ${k} cm 더 들었다면, 사용한 리본은 모두 몇 cm인가요?`,
        figure: fig(a, h, c),
        answer: NA(ans, 'cm'),
        patterns: pats(ans, [
          { value: 2 * a + 2 * c + 4 * h, cause: 'condition', msg: `매듭에 쓴 ${k} cm도 더해요.` },
          { value: 2 * a + 2 * c + 2 * h + k, cause: 'concept', msg: '리본이 높이를 지나는 곳은 가로 방향에서 2번, 세로 방향에서 2번 → 모두 4번이에요.' },
          { value: 4 * (a + c + h) + k, cause: 'concept', msg: '모든 모서리의 길이의 합이 아니에요. 리본이 지나가는 곳만 더해요.' },
        ]),
        hints: ['리본이 지나가는 길을 따라가 봐요. 가로 방향으로 한 바퀴, 세로 방향으로 한 바퀴예요.', `가로 방향 한 바퀴 = ${a} × 2 + ${h} × 2, 세로 방향 한 바퀴 = ${c} × 2 + ${h} × 2`, `${a} × 2 + ${c} × 2 + ${h} × 4 + ${k} = ${ans}(cm)`],
        solution: [`가로 방향 = ${a} × 2 + ${h} × 2 = ${2 * a + 2 * h}(cm)`, `세로 방향 = ${c} × 2 + ${h} × 2 = ${2 * c + 2 * h}(cm)`, `모두 = ${2 * a + 2 * h} + ${2 * c + 2 * h} + ${k} = ${ans}(cm)`],
        key: `u5s1-ribbon|${a}|${c}|${h}|${k}`,
        data: { a, c, h, k },
      };
    },
    verify(p) {
      const { a, c, h, k } = p.data;
      // 리본이 지나는 면을 하나씩: 윗면(가로+세로), 아랫면(가로+세로), 앞·뒤(높이 2번), 왼·오른쪽(높이 2번)
      const loop1 = [a, h, a, h], loop2 = [c, h, c, h];
      return [...loop1, ...loop2].reduce((s, x) => s + x, 0) + k === Number(p.answer.value);
    },
  }));

  // 응용·심화: 철사로 정육면체 만들기
  list.push(A({
    id: 'u5s1-cubewire', sub: 'u5s1', tiers: [2, 3], styleName: '철사로 정육면체 만들기',
    build(r, lv) {
      const c = r.int(2, 9), L = r.int(30, 400);
      const k = Math.floor(L / (12 * c)), left = L - 12 * c * k;
      if (k < 1 || left === 0) return null;
      const f = lv <= 2 ? 0 : r.int(0, 1);
      const ans = f === 0 ? k : left;
      return {
        text: `철사 ${L} cm로 한 모서리의 길이가 ${c} cm인 정육면체 모양을 ${f === 0 ? '최대 몇 개 만들 수 있나요?' : '만들 수 있는 만큼 많이 만들었어요. 남은 철사는 몇 cm인가요?'} (겹치는 부분은 없어요.)`,
        answer: NA(ans, f === 0 ? '개' : 'cm'),
        patterns: pats(ans, f === 0 ? [
          { value: Math.floor(L / (6 * c)), cause: 'concept', msg: '정육면체의 모서리는 6개가 아니라 12개예요.' },
          { value: Math.floor(L / (8 * c)), cause: 'concept', msg: '꼭짓점은 8개, 모서리는 12개예요.' },
          { value: Math.ceil(L / (12 * c)), cause: 'concept', msg: '모자라는 철사로는 정육면체를 만들 수 없어요 (버림).' },
        ] : [
          { value: k, cause: 'condition', msg: '만든 개수예요. 남은 철사의 길이를 구해요.' },
          { value: L - 6 * c * Math.floor(L / (6 * c)), cause: 'concept', msg: '정육면체 하나에 모서리 12개가 들어요.' },
        ]),
        hints: [`정육면체는 길이가 같은 모서리가 12개예요.`, `하나에 드는 철사 = ${c} × 12 = ${12 * c}(cm)`, `${L} ÷ ${12 * c} = ${k} … ${left} → ${f === 0 ? `${k}개` : `${left} cm 남아요`}`],
        solution: [`하나에 드는 철사 = ${c} × 12 = ${12 * c}(cm)`, `${L} ÷ ${12 * c} = ${k} … ${left}`, f === 0 ? `최대 ${k}개` : `남은 철사 = ${left}(cm)`],
        key: `u5s1-cubewire|${c}|${L}|${f}`,
        data: { c, L, f },
      };
    },
    verify(p) {
      const { c, L, f } = p.data;
      const per = B.EDGES.length * c;
      let k = 0; while ((k + 1) * per <= L) k++;
      return Number(p.answer.value) === (f === 0 ? k : L - k * per);
    },
  }));

  // 심화: 여섯 면의 넓이의 합
  list.push(A({
    id: 'u5s1-allfaces', sub: 'u5s1', tiers: [3], styleName: '여섯 면의 넓이의 합',
    build(r) {
      const a = r.int(3, 12), h = r.int(2, 10), c = r.int(2, 10);
      if (new Set([a, h, c]).size < 2) return null;
      const ans = 2 * (a * h + a * c + h * c);
      return {
        text: '직육면체의 여섯 면의 넓이를 모두 더하면 몇 cm²인가요?',
        figure: fig(a, h, c),
        answer: NA(ans, 'cm²'),
        patterns: pats(ans, [
          { value: a * h + a * c + h * c, cause: 'condition', msg: '서로 다른 세 면만 더했어요. 마주 보는 면은 넓이가 같아서 2배를 해요.' },
          { value: a * h * c, cause: 'concept', msg: '세 길이를 모두 곱한 것은 면의 넓이가 아니에요.' },
          { value: 4 * (a + h + c), cause: 'concept', msg: '모서리의 길이의 합이 아니라 면의 넓이의 합을 구해요.' },
        ]),
        hints: ['직육면체에서 마주 보는 두 면은 모양과 크기가 같아요.', `서로 다른 세 면: ${a} × ${h} = ${a * h}, ${a} × ${c} = ${a * c}, ${h} × ${c} = ${h * c}`, `(${a * h} + ${a * c} + ${h * c}) × 2 = ${ans}(cm²)`],
        solution: [`서로 다른 세 면의 넓이 = ${a * h} + ${a * c} + ${h * c} = ${a * h + a * c + h * c}(cm²)`, `여섯 면 = ${a * h + a * c + h * c} × 2 = ${ans}(cm²)`],
        key: `u5s1-allfaces|${a}|${h}|${c}`,
        data: { a, h, c },
      };
    },
    verify(p) {
      const d = p.data;
      return Object.keys(B.FACES).reduce((s, f) => s + areaOf(f, d), 0) === Number(p.answer.value);
    },
  }));

  // ======================================================================
  // u5s2 직육면체의 겨냥도
  // ======================================================================
  list.push(A({
    id: 'u5s2-seenedge', sub: 'u5s2', tiers: [2, 3], styleName: '보이는 모서리와 보이지 않는 모서리',
    build(r, lv) {
      const f = lv <= 2 ? 0 : r.int(0, 2);
      if (f === 0 || f === 1) {
        const a = r.int(3, 12), h = r.int(2, 10), c = r.int(2, 10);
        const vis = 3 * (a + h + c), hid = a + h + c;
        const ans = f === 0 ? vis : vis - hid;
        return {
          text: f === 0 ? '직육면체의 겨냥도에서 보이는 모서리의 길이의 합은 몇 cm인가요?' : '직육면체의 겨냥도에서 보이는 모서리의 길이의 합은 보이지 않는 모서리의 길이의 합보다 몇 cm 더 긴가요?',
          figure: fig(a, h, c),
          answer: NA(ans, 'cm'),
          patterns: pats(ans, f === 0 ? [
            { value: 4 * (a + h + c), cause: 'condition', msg: '보이지 않는 모서리(점선)는 빼요.' },
            { value: hid, cause: 'concept', msg: '보이지 않는 모서리(점선)의 합이에요. 실선의 합을 구해요.' },
          ] : [
            { value: vis, cause: 'condition', msg: '보이는 모서리의 합이에요. 보이지 않는 모서리의 합을 빼요.' },
            { value: vis + hid, cause: 'condition', msg: '합이 아니라 차를 구해요.' },
          ]),
          hints: ['겨냥도에서 보이는 모서리는 실선 9개, 보이지 않는 모서리는 점선 3개예요.', `가로, 세로, 높이 모서리가 실선에 3개씩 → (${a} + ${h} + ${c}) × 3 = ${vis}`, f === 0 ? `답: ${vis} cm` : `점선 = ${a} + ${h} + ${c} = ${hid} → ${vis} - ${hid} = ${ans}`],
          solution: [`보이는 모서리 = (${a} + ${h} + ${c}) × 3 = ${vis}(cm)`, ...(f === 1 ? [`보이지 않는 모서리 = ${a} + ${h} + ${c} = ${hid}(cm)`, `차 = ${vis} - ${hid} = ${ans}(cm)`] : [])],
          key: `u5s2-seenedge|${f}|${a}|${h}|${c}`,
          data: { f, a, h, c },
        };
      }
      const c = r.int(2, 15), hid = 3 * c, ans = 9 * c;
      return {
        text: `정육면체의 겨냥도에서 보이지 않는 모서리의 길이의 합이 ${hid} cm예요. 보이는 모서리의 길이의 합은 몇 cm인가요?`,
        figure: B.boxFig({ a: 1.5, h: 1.5, c: 1.5 }, { scale: 40 }),
        answer: NA(ans, 'cm'),
        patterns: pats(ans, [
          { value: 12 * c, cause: 'condition', msg: '모든 모서리의 합이에요. 보이는 모서리는 9개예요.' },
          { value: 3 * hid + hid, cause: 'concept', msg: '보이는 모서리는 9개, 보이지 않는 모서리는 3개예요.' },
          { value: 6 * c, cause: 'concept', msg: '보이는 모서리는 9개예요.' },
        ]),
        hints: ['정육면체는 모서리 12개의 길이가 모두 같아요. 보이지 않는 모서리는 3개예요.', `한 모서리 = ${hid} ÷ 3 = ${c}(cm)`, `보이는 모서리 9개 → ${c} × 9 = ${ans}(cm)`],
        solution: [`한 모서리 = ${hid} ÷ 3 = ${c}(cm)`, `보이는 모서리의 합 = ${c} × 9 = ${ans}(cm)`],
        key: `u5s2-seenedge|2|${c}`,
        data: { f, a: c, h: c, c },
      };
    },
    verify(p) {
      const { f, a, h, c } = p.data;
      const len = { a, h, c };
      let vis = 0, hid = 0;
      for (const e of B.EDGES) { if (B.hiddenEdge(e)) hid += len[e[2]]; else vis += len[e[2]]; }
      return Number(p.answer.value) === (f === 1 ? vis - hid : vis);
    },
  }));

  // ======================================================================
  // u5s3 직육면체의 성질
  // ======================================================================
  const FN = ['top', 'bottom', 'front', 'back', 'left', 'right'];
  list.push(A({
    id: 'u5s3-twofaces', sub: 'u5s3', tiers: [3], styleName: '수직이면서 평행한 면',
    build(r) {
      const a = r.int(4, 12), h = r.int(3, 10), c = r.int(3, 10);
      if (new Set([a * h, a * c, h * c]).size < 3) return null;
      const d = { a, h, c };
      const f1 = r.pick(FN), f2 = r.pick(FN.filter((f) => f !== f1 && f !== B.OPP[f1]));
      const ansF = B.OPP[f2];
      const ans = areaOf(ansF, d);
      const third = FN.find((f) => f !== f1 && f !== B.OPP[f1] && f !== f2 && f !== ansF);
      return {
        text: `직육면체에서 ${B.faceName(f1)}과 수직이고, ${B.faceName(f2)}과 평행한 면의 넓이는 몇 cm²인가요?`,
        figure: fig(a, h, c, { labels: true }),
        answer: NA(ans, 'cm²'),
        patterns: pats(ans, [
          { value: areaOf(f1, d), cause: 'concept', msg: `${B.faceName(f1)}과 수직인 면은 ${B.faceName(f1)}과 만나는 면이에요. ${B.faceName(f1)} 자신은 아니에요.` },
          { value: areaOf(third, d), cause: 'concept', msg: `${B.faceName(f2)}과 평행한 면은 ${B.faceName(f2)}과 마주 보는 면이에요.` },
        ]),
        hints: [`${B.faceName(f2)}과 평행한 면은 마주 보는 면 하나뿐이에요.`, `${B.faceName(f2)}과 평행한 면 = ${B.faceName(ansF)} (이 면은 ${B.faceName(f1)}과도 수직이에요.)`, `${B.faceName(ansF)}의 넓이 = ${d[DIM[ansF][0]]} × ${d[DIM[ansF][1]]} = ${ans}(cm²)`],
        solution: [`조건에 맞는 면 = ${B.faceName(ansF)}`, `넓이 = ${d[DIM[ansF][0]]} × ${d[DIM[ansF][1]]} = ${ans}(cm²)`],
        key: `u5s3-twofaces|${f1}|${f2}|${a}|${h}|${c}`,
        data: { f1, f2, a, h, c },
      };
    },
    verify(p) {
      const { f1, f2, a, h, c } = p.data;
      // 꼭짓점으로 판단: 수직 = 꼭짓점 2개를 함께 가짐, 평행 = 같이 가진 꼭짓점 없음(자기 자신 제외)
      const shared = (x, y) => B.FACES[x].filter((v) => B.FACES[y].includes(v)).length;
      const ok = FN.filter((f) => shared(f, f1) === 2 && f !== f2 && shared(f, f2) === 0);
      if (ok.length !== 1) return false;
      const P = B.FACES[ok[0]].map((v) => B.V[v].map((t, i) => t * [a, h, c][i]));
      const ds = [0, 1, 2].map((i) => Math.max(...P.map((q) => q[i])) - Math.min(...P.map((q) => q[i]))).filter((x) => x > 0);
      return ds[0] * ds[1] === Number(p.answer.value);
    },
  }));

  // ======================================================================
  // u5s4 정육면체의 전개도 / u5s5 직육면체의 전개도
  // ======================================================================
  list.push(A({
    id: 'u5s4-netperim', sub: 'u5s4', tiers: [3], styleName: '정육면체 전개도의 둘레',
    build(r) {
      const c = r.int(2, 20), f = r.int(0, 1);
      const ans = f === 0 ? 14 * c : c;
      const P = 14 * c;
      return {
        text: f === 0
          ? `한 모서리의 길이가 ${c} cm인 정육면체의 전개도를 그렸어요. 전개도의 둘레(바깥 선의 길이)는 몇 cm인가요? (정육면체의 전개도는 어떻게 그려도 둘레가 같아요.)`
          : `어떤 정육면체의 전개도를 그렸더니 전개도의 둘레(바깥 선의 길이)가 ${P} cm였어요. 이 정육면체의 한 모서리의 길이는 몇 cm인가요?`,
        answer: NA(ans, 'cm'),
        patterns: pats(ans, f === 0 ? [
          { value: 12 * c, cause: 'concept', msg: '정육면체의 모서리 수(12)가 아니라 전개도 바깥 선의 수를 세요.' },
          { value: 24 * c, cause: 'concept', msg: '정사각형 6개의 변을 모두 더하면 붙어 있는 안쪽 선도 들어가요. 안쪽 선 5개는 두 번씩 셌으니 빼요.' },
          { value: 6 * c, cause: 'concept', msg: '면의 수가 아니라 바깥 선의 수를 세요.' },
        ] : [
          { value: P / 12, cause: 'concept', msg: '전개도의 둘레는 모서리 12개가 아니라 선분 14개예요.' },
          { value: P / 24, cause: 'concept', msg: '안쪽 선은 둘레가 아니에요. 바깥 선은 14개예요.' },
        ].filter((pt) => Number.isInteger(pt.value))),
        hints: ['정사각형 6개의 변은 모두 6 × 4 = 24개예요.', '6개의 면이 이어지려면 안쪽에서 붙은 선이 5개 있어요. 붙은 선 하나는 변 2개를 써요.', `바깥 선 = 24 - 5 × 2 = 14개 → ${f === 0 ? `${c} × 14 = ${ans}(cm)` : `${P} ÷ 14 = ${ans}(cm)`}`],
        solution: ['전개도 바깥 선의 수 = 24 - 5 × 2 = 14(개)', f === 0 ? `둘레 = ${c} × 14 = ${ans}(cm)` : `한 모서리 = ${P} ÷ 14 = ${ans}(cm)`],
        key: `u5s4-netperim|${c}|${f}`,
        data: { c, f },
      };
    },
    verify(p) {
      const { c, f } = p.data;
      // 실제 전개도 하나를 골라 바깥 선분 수를 센다
      const net = B.NETS[0];
      const cells = new Set(net.map((q) => q.join(',')));
      let out = 0;
      for (const [x, y] of net) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!cells.has(`${x + dx},${y + dy}`)) out++;
      return Number(p.answer.value) === (f === 0 ? out * c : c) && out === 14;
    },
  }));

  list.push(A({
    id: 'u5s5-netarea', sub: 'u5s5', tiers: [3], styleName: '전개도의 넓이로 길이 구하기',
    build(r) {
      const a = r.int(3, 12), c = r.int(2, 10), h = r.int(2, 12);
      const X = 2 * a * c + 2 * (a + c) * h;
      const f = r.int(0, 1);
      const ans = f === 0 ? X : h;
      return {
        text: f === 0
          ? `가로 ${a} cm, 세로 ${c} cm, 높이 ${h} cm인 직육면체의 전개도를 그렸어요. 전개도 전체의 넓이는 몇 cm²인가요?`
          : `가로 ${a} cm, 세로 ${c} cm인 직육면체의 전개도를 그렸더니 전개도 전체의 넓이가 ${X} cm²였어요. 이 직육면체의 높이는 몇 cm인가요?`,
        answer: NA(ans, f === 0 ? 'cm²' : 'cm'),
        patterns: pats(ans, f === 0 ? [
          { value: a * c + a * h + c * h, cause: 'condition', msg: '전개도에는 면이 6개 있어요. 마주 보는 면까지 모두 더해요.' },
          { value: a * c * h, cause: 'concept', msg: '전개도의 넓이는 여섯 면의 넓이의 합이에요.' },
        ] : [
          { value: (X - a * c) / (a + c), cause: 'condition', msg: '윗면과 아랫면, 2개의 넓이를 빼야 해요.' },
          { value: (X - 2 * a * c) / (a + c), cause: 'concept', msg: `옆면 4개의 넓이는 (가로 + 세로) × 2 × 높이예요. ${2 * (a + c)}로 나눠요.` },
        ].filter((pt) => Number.isInteger(pt.value))),
        hints: ['전개도의 넓이 = 직육면체 여섯 면의 넓이의 합', f === 0 ? `윗면·아랫면 = ${a} × ${c} × 2 = ${2 * a * c}, 옆면 4개 = (${a} + ${c}) × 2 × ${h} = ${2 * (a + c) * h}` : `윗면·아랫면 = ${a} × ${c} × 2 = ${2 * a * c} → 옆면 4개 = ${X} - ${2 * a * c} = ${X - 2 * a * c}`, f === 0 ? `${2 * a * c} + ${2 * (a + c) * h} = ${X}(cm²)` : `옆면 4개 = (${a} + ${c}) × 2 × 높이 → 높이 = ${X - 2 * a * c} ÷ ${2 * (a + c)} = ${h}(cm)`],
        solution: f === 0 ? [`윗면과 아랫면 = ${a} × ${c} × 2 = ${2 * a * c}(cm²)`, `옆면 = (${a} + ${c}) × 2 × ${h} = ${2 * (a + c) * h}(cm²)`, `전개도 넓이 = ${X}(cm²)`] : [`윗면과 아랫면 = ${2 * a * c}(cm²)`, `옆면 4개 = ${X} - ${2 * a * c} = ${X - 2 * a * c}(cm²)`, `높이 = ${X - 2 * a * c} ÷ ${2 * (a + c)} = ${h}(cm)`],
        key: `u5s5-netarea|${a}|${c}|${h}|${f}`,
        data: { a, c, h, f },
      };
    },
    verify(p) {
      const { a, c, h, f } = p.data;
      const S = (hh) => Object.keys(B.FACES).reduce((s, fc) => s + areaOf(fc, { a, c, h: hh }), 0);
      if (f === 0) return S(h) === Number(p.answer.value);
      for (let t = 1; t <= 50; t++) if (S(t) === S(h)) return t === Number(p.answer.value);
      return false;
    },
  }));

  // ======================================================================
  // 최상위
  // ======================================================================
  // 리본 길이로 높이 거꾸로 구하기
  list.push(TOP({
    id: 'u5s1-top-ribbon', sub: 'u5s1', styleName: '최상위: 리본 길이로 높이 구하기',
    build(r) {
      const a = r.int(10, 30), c = r.int(8, 25), h = r.int(4, 15), k = r.pick([15, 20, 25, 30]);
      if (a === c) return null;
      const L = 2 * a + 2 * c + 4 * h + k;
      return {
        text: `가로 ${a} cm, 세로 ${c} cm인 직육면체 모양의 상자를 가로 방향으로 한 번, 세로 방향으로 한 번 리본을 십자 모양으로 둘러 묶었어요. 매듭을 짓는 데 ${k} cm를 썼고, 사용한 리본은 모두 ${L} cm예요. 상자의 높이는 몇 cm인가요?`,
        figure: (() => { const g = fig(a, h, c); g.sides[1] = Object.assign({}, g.sides[1], { t: '? cm' }); return g; })(),
        answer: NA(h, 'cm'),
        patterns: pats(h, [
          { value: (L - 2 * a - 2 * c) / 4, cause: 'condition', msg: `매듭에 쓴 ${k} cm를 먼저 빼요.` },
          { value: (L - k - 2 * a - 2 * c) / 2, cause: 'concept', msg: '리본은 높이를 4번 지나가요.' },
          { value: (L - k) / 4 - a - c, cause: 'concept', msg: '가로와 세로는 2번씩, 높이는 4번 지나가요.' },
        ].filter((pt) => Number.isInteger(pt.value))),
        hints: [`리본 = 가로 × 2 + 세로 × 2 + 높이 × 4 + 매듭`, `높이 × 4 = ${L} - ${k} - ${a} × 2 - ${c} × 2 = ${4 * h}`, `높이 = ${4 * h} ÷ 4 = ${h}(cm)`],
        solution: [`높이 4번의 합 = ${L} - ${k} - ${2 * a} - ${2 * c} = ${4 * h}(cm)`, `높이 = ${4 * h} ÷ 4 = ${h}(cm)`],
        key: `u5s1-top-ribbon|${a}|${c}|${h}|${k}`,
        data: { a, c, k, L },
      };
    },
    verify(p) {
      const { a, c, k, L } = p.data;
      for (let h = 1; h <= 60; h++) if (2 * a + 2 * c + 4 * h + k === L) return h === Number(p.answer.value);
      return false;
    },
  }));

  // 쌓은 정육면체의 겉면 칠하기
  list.push(TOP({
    id: 'u5s3-top-paint', sub: 'u5s3', styleName: '최상위: 겉면을 칠한 작은 정육면체',
    build(r, lv, v) {
      const N = r.int(3, 7), f = form(r, v, 4);
      const cnt = [Math.pow(N - 2, 3), 6 * (N - 2) * (N - 2), 12 * (N - 2), 8];
      const ans = cnt[f];
      if (ans <= 0) return null;
      const what = ['한 면도 색칠되지 않은', '한 면만 색칠된', '두 면만 색칠된', '세 면이 색칠된'][f];
      return {
        text: `크기가 같은 작은 정육면체 ${N * N * N}개를 쌓아서 가로, 세로, 높이에 ${N}개씩 놓인 큰 정육면체를 만들었어요. 큰 정육면체의 겉면(바닥 포함)을 모두 색칠한 다음 다시 떼어 놓았어요. ${what} 작은 정육면체는 몇 개인가요?`,
        figure: B.boxFig({ a: 2, h: 2, c: 2 }, { scale: 40 }),
        answer: NA(ans, '개'),
        patterns: pats(ans, [
          ...cnt.map((x, i) => ({ value: x, cause: 'concept', msg: ['가운데에 숨은 것은 색칠되지 않아요.', '면의 가운데 부분은 한 면만 색칠돼요.', '모서리의 가운데 부분은 두 면이 색칠돼요.', '꼭짓점에 있는 것은 세 면이 색칠돼요.'][i] + ' 어디에 있는 작은 정육면체인지 다시 생각해요.' })).filter((_, i) => i !== f),
          { value: f === 2 ? 12 * N : f === 1 ? 6 * N * N : N * N, cause: 'calc', msg: '모서리와 면 끝에 있는 것(꼭짓점 쪽)은 빼고 세요.' },
        ]),
        hints: ['작은 정육면체가 큰 정육면체의 어디에 있는지 생각해요: 꼭짓점 → 세 면, 모서리 가운데 → 두 면, 면 가운데 → 한 면, 속 → 0면', `한 모서리에 ${N}개씩 → 꼭짓점을 빼면 모서리 가운데에 ${N - 2}개, 면 가운데에 ${N - 2} × ${N - 2}개`, ['속: ', '면 6개: ', '모서리 12개: ', '꼭짓점: '][f] + [`${N - 2} × ${N - 2} × ${N - 2}`, `${(N - 2) * (N - 2)} × 6`, `${N - 2} × 12`, '8'][f] + ` = ${ans}(개)`],
        solution: [`꼭짓점(세 면) = 8개`, `모서리 가운데(두 면) = ${N - 2} × 12 = ${12 * (N - 2)}(개)`, `면 가운데(한 면) = ${(N - 2) * (N - 2)} × 6 = ${6 * (N - 2) * (N - 2)}(개)`, `속(0면) = ${N - 2} × ${N - 2} × ${N - 2} = ${Math.pow(N - 2, 3)}(개)`],
        key: `u5s3-top-paint|${N}|${f}`,
        data: { N, f },
      };
    },
    verify(p) {
      const { N, f } = p.data;
      const want = [0, 1, 2, 3][f];
      let c = 0;
      for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) {
        const k = [x, y, z].filter((t) => t === 0 || t === N - 1).length;
        if (k === want) c++;
      }
      return c === Number(p.answer.value);
    },
  }));

  M5.addTemplates(list);

  // ---------- 예전 문제 틀에 단계 정하기 ----------
  const TIERS = {
    'u5s1-count': [1], 'u5s1-which': [1], 'u5s1-face': [1], 'u5s1-edgesum': [1, 2], 'u5s1-edgeinv': [2, 3], 'u5s1-wire': [2],
    'u5s2-count': [1], 'u5s2-sketch': [1], 'u5s2-dash': [1, 2], 'u5s2-missing': [2], 'u5s2-hidden': [2, 3],
    'u5s3-parallel': [1], 'u5s3-perp': [1], 'u5s3-count': [1], 'u5s3-meet': [1, 2], 'u5s3-base': [2], 'u5s3-measure': [2, 3],
    'u5s4-isnet': [1], 'u5s4-opposite': [1, 2], 'u5s4-perp': [2], 'u5s4-point': [2, 3], 'u5s4-edge': [2, 3],
    'u5s5-isnet': [1], 'u5s5-length': [1, 2], 'u5s5-opposite': [1, 2], 'u5s5-point': [2, 3], 'u5s5-edge': [2, 3], 'u5s5-perim': [2, 3],
  };
  for (const t of M5.templates) if (t.unit === 5 && TIERS[t.id]) t.tiers = TIERS[t.id];
})();
