// 코딩 방탈출 · 블록 계산 (화면과 상관없는 순수 계산이라 tests/run.js 에서도 그대로 써요)
// 블록: { t: 'R' } 같은 한 칸짜리, 또는 반복 { t: 'LOOP', n: 3, body: [ {t:'R'}, ... ] }
(function (root) {
  const MOVE = { R: [0, 1], L: [0, -1], U: [-1, 0], D: [1, 0] };

  // 블록 개수: 반복 블록 1개 + 그 안에 든 블록 수
  const count = (prog) => prog.reduce((a, b) => a + (b.t === 'LOOP' ? 1 + b.body.length : 1), 0);

  // 반복을 풀어서 실제로 하는 일을 차례대로
  const expand = (prog) => {
    const out = [];
    prog.forEach((b) => {
      if (b.t === 'LOOP') { for (let k = 0; k < (b.n || 0); k++) b.body.forEach((x) => out.push(x.t)); }
      else out.push(b.t);
    });
    return out;
  };

  const key = (r, c) => r + ',' + c;
  const hasLoop = (prog) => prog.some((b) => b.t === 'LOOP');
  const clone = (prog) => prog.map((b) => (b.t === 'LOOP' ? { t: 'LOOP', n: b.n, body: b.body.map((x) => ({ t: x.t })) } : { t: b.t }));

  // 격자 위에서 반디를 움직여 본다
  // grid: { rows, cols, start:[r,c], door:[r,c] 또는 없음, walls:['r,c'], toys:['r,c'], order: true 면 toys 순서대로 주워야 해요, faces:{'r,c': 그림} }
  // 돌려주는 것: { steps:[{r,c,act,pick}], ok, why, at:[r,c], stepNo }
  //   why: 'wall' 벽, 'out' 공장 밖, 'nopick' 빈 곳에서 줍기, 'order' 순서를 건너뛰고 주움, 'short' 문까지 못 감, 'toys' 장난감을 다 못 주움
  const simulate = (grid, acts) => {
    const walls = new Set(grid.walls || []);
    const toys = new Set(grid.toys || []);
    let [r, c] = grid.start;
    const steps = [];
    for (let i = 0; i < acts.length; i++) {
      const a = acts[i];
      if (MOVE[a]) {
        const nr = r + MOVE[a][0]; const nc = c + MOVE[a][1];
        if (nr < 0 || nc < 0 || nr >= grid.rows || nc >= grid.cols) return { steps, ok: false, why: 'out', at: [r, c], stepNo: i + 1, toward: [nr, nc] };
        if (walls.has(key(nr, nc))) return { steps, ok: false, why: 'wall', at: [r, c], stepNo: i + 1, toward: [nr, nc] };
        r = nr; c = nc; steps.push({ r, c, act: a });
      } else if (a === 'P') {
        if (!toys.has(key(r, c))) return { steps, ok: false, why: 'nopick', at: [r, c], stepNo: i + 1 };
        if (grid.order) { const want = grid.toys.find((t) => toys.has(t)); if (want !== key(r, c)) return { steps, ok: false, why: 'order', at: [r, c], stepNo: i + 1, want: grid.toys.indexOf(want) + 1, got: grid.toys.indexOf(key(r, c)) + 1 }; }
        toys.delete(key(r, c)); steps.push({ r, c, act: a, pick: key(r, c) });
      } else {
        return { steps, ok: false, why: 'bad', at: [r, c], stepNo: i + 1 };
      }
    }
    if (toys.size) return { steps, ok: false, why: 'toys', at: [r, c], stepNo: acts.length, left: toys.size };
    if (grid.door && !(r === grid.door[0] && c === grid.door[1])) return { steps, ok: false, why: 'short', at: [r, c], stepNo: acts.length };
    return { steps, ok: true, why: '', at: [r, c], stepNo: acts.length };
  };

  // 출발점과 움직임으로 지나가는 칸들 (문제 만들 때 쓰는 도우미)
  const pathOf = (start, acts) => {
    let [r, c] = start; const cells = [key(r, c)];
    acts.forEach((a) => { if (MOVE[a]) { r += MOVE[a][0]; c += MOVE[a][1]; cells.push(key(r, c)); } });
    return cells;
  };
  // 길이 아닌 칸은 모두 벽으로
  const wallsExcept = (rows, cols, keep) => {
    const k = new Set(keep); const out = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (!k.has(key(r, c))) out.push(key(r, c));
    return out;
  };

  const Engine = { MOVE, count, expand, simulate, pathOf, wallsExcept, key, hasLoop, clone };
  if (typeof module !== 'undefined' && module.exports) module.exports = Engine;
  else root.Engine = Engine;
})(typeof window !== 'undefined' ? window : globalThis);
