// 코딩 방탈출 · 블록 계산 (화면과 상관없는 순수 계산이라 tests/run.js 에서도 그대로 써요)
(function (root) {
  const MOVE = { R: [0, 1], L: [0, -1], U: [-1, 0], D: [1, 0] };

  // 블록: { t: 'R' } 같은 한 칸짜리, 반복 { t: 'LOOP', n: 3, body: [...] },
  //       문까지 반복 { t: 'UNTIL', body: [...] } (반디가 문 칸에 서 있으면 멈춰요. 한 바퀴를 시작하기 전에만 봐요)
  // 반복 안에 반복을 넣을 수 있어요 (3~6학년 문제).
  const isLoop = (b) => b.t === 'LOOP' || b.t === 'UNTIL';
  // 블록 개수: 반복 블록 1개 + 그 안에 든 블록 수 (겹쳐도 모두 세요)
  const count = (prog) => prog.reduce((a, b) => a + 1 + (b.body ? count(b.body) : 0), 0);
  const LIMIT = 200; // 문까지 반복이 끝나지 않을 때 멈추는 걸음 수

  // 반복을 풀어서 실제로 하는 일을 차례대로. grid 를 주면 문까지 반복도 풀 수 있어요.
  // 돌려주는 것: 하는 일 목록 (그리고 .long = 너무 오래 돌았음, .ends = 맨 바깥 반복의 한 바퀴가 끝난 곳)
  // 격자 없이 숫자 반복만 풀 때 (검사에서 아주 많이 불러서 빠르게)
  const flat = (list, out) => {
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      if (b.t === 'LOOP') { for (let k = 0; k < (b.n || 0) && out.length < LIMIT; k++) flat(b.body, out); } else if (b.t === 'UNTIL') out.long = true;
      else if (out.length < LIMIT) out.push(b.t); else out.long = true;
    }
    return out;
  };
  const expand = (prog, grid) => {
    if (!grid) { const o = []; o.long = false; o.ends = []; flat(prog, o); if (o.length >= LIMIT) o.long = true; return o; }
    const out = []; out.long = false; out.ends = [];
    let r = grid ? grid.start[0] : 0; let c = grid ? grid.start[1] : 0;
    const atDoor = () => !!(grid && grid.door && grid.door[0] === r && grid.door[1] === c);
    const STOP = {};
    const push = (t) => {
      if (out.length >= LIMIT) { out.long = true; throw STOP; }
      out.push(t);
      if (MOVE[t]) { r += MOVE[t][0]; c += MOVE[t][1]; }
    };
    const exec = (list, top) => list.forEach((b, bi) => {
      if (b.t === 'LOOP') {
        for (let k = 0; k < (b.n || 0); k++) { exec(b.body, false); if (top) out.ends.push({ k: k + 1, at: [r, c], i: out.length, b: bi }); }
      } else if (b.t === 'UNTIL') {
        let k = 0;
        while (!atDoor()) {
          if (!grid) { out.long = true; throw STOP; }
          const before = out.length;
          exec(b.body, false); k++;
          if (top) out.ends.push({ k, at: [r, c], i: out.length, b: bi });
          if (out.length === before) { out.long = true; throw STOP; }
        }
      } else push(b.t);
    });
    try { exec(prog, true); } catch (e) { if (e !== STOP) throw e; }
    return out;
  };

  const key = (r, c) => r + ',' + c;
  const hasLoop = (prog) => prog.some(isLoop);
  const hasUntil = (prog) => prog.some((b) => b.t === 'UNTIL' || (b.body && hasUntil(b.body)));
  const depth = (prog) => prog.reduce((a, b) => Math.max(a, b.body ? 1 + depth(b.body) : 0), 0);
  const clone = (prog) => JSON.parse(JSON.stringify(prog));
  // 길(경로 '0.1.2')로 블록 찾기
  const at = (prog, path) => { const ks = String(path).split('.').map(Number); let list = prog; let x = null; ks.forEach((k, i) => { x = list[k]; if (i < ks.length - 1) list = x.body; }); return x; };
  // 잘 실행했는지 한 번에: 풀고(expand) 움직여 봐요(simulate)
  const runOn = (grid, prog) => {
    const acts = expand(prog, grid);
    const res = simulate(grid, acts);
    if (acts.long && (res.ok || res.stepNo >= acts.length)) return { ...res, ok: false, why: 'long' };
    return res;
  };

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

  // ⭐ 내 블록 (5~6학년 3번 방): 프로그램 속 { t: 'FN' } 자리에 내 블록 안의 블록(fn)을 넣어 풀어요.
  // 한 바퀴짜리 반복으로 감싸서 풀면 움직임은 그대로예요. 내 블록 안에는 내 블록을 넣지 않아요.
  const withFn = (prog, fn) => prog.map((b) => (b.t === 'FN' ? { t: 'LOOP', n: 1, body: clone(fn || []) } : b.body ? { ...b, body: withFn(b.body, fn) } : b));
  const hasFn = (prog) => prog.some((b) => b.t === 'FN' || (b.body && hasFn(b.body)));

  const Engine = { MOVE, isLoop, count, expand, simulate, runOn, pathOf, wallsExcept, key, hasLoop, hasUntil, depth, clone, at, withFn, hasFn };
  if (typeof module !== 'undefined' && module.exports) module.exports = Engine;
  else root.Engine = Engine;
})(typeof window !== 'undefined' ? window : globalThis);
