// 코딩 방탈출 · 3~4학년 · 5~6학년 문제 확인 (tests/run.js 가 불러요)
// 정답이 진짜 정답인지, 틀린 보기가 진짜 틀렸는지, 겹 반복·문까지 반복 없이는 풀 수 없는지 확인해요.
const E = require('../engine.js');
const UP1 = require('../up1.js');
const BASE = require('../problems.js');

module.exports = ({ check, ids, periodic, period, same, filled, EMOJI }) => {
  const okOn = (g, prog) => E.runOn(g, prog).ok;
  // 온전한 줄이 unit 길이로 되풀이되면 그 묶음
  const fillRow = (row, vals) => { let k = 0; return row.map((x) => (x === '?' ? vals[k++] : x)); };
  // 가장 짧은 되풀이 길이 (줄 길이가 나누어떨어지지 않아도 돼요)
  const unitOf = (row) => { for (let u = 1; u < row.length; u++) if (periodic(row, u)) return u; return row.length; };
  // 색과 모양이 따로 도는 규칙: rule = { colors:[...], shapes:[...] } 로 i 번째에 와야 할 것
  const C = require('../cond.js');
  const ruleAt = (rule, i) => Object.keys(C.COLOR).find((x) => C.COLOR[x] === rule.colors[i % rule.colors.length] && C.SHAPE[x] === rule.shapes[i % rule.shapes.length]);
  const leafCount = (prog) => prog.reduce((a, b) => a + (b.body ? leafCount(b.body) : 1), 0);

  // ----- 블록 limit 개 이하의 프로그램 찾기 (겹 반복 · 문까지 반복까지) -----
  // prefixOk(prog): 여기까지는 괜찮은지 (아니면 더 이어 붙이지 않아요) · isSol(prog): 정답인지
  const search = ({ palette, limit, maxDepth, prefixOk, isSol, stopAt = Infinity }) => {
    const simple = palette.filter((t) => t !== 'LOOP' && t !== 'UNTIL');
    const loops = palette.filter((t) => t === 'LOOP' || t === 'UNTIL');
    const memoL = new Map();
    // 크기 s 이하, 깊이 d 이하의 블록 목록 (비어 있지 않은 것)
    const lists = (s, d) => {
      const k = s + ':' + d; if (memoL.has(k)) return memoL.get(k);
      const out = [];
      items(s, d).forEach(([x, xs]) => { out.push([x]); lists(s - xs, d).forEach((rest) => out.push([x, ...rest])); });
      memoL.set(k, out); return out;
    };
    const memoI = new Map();
    const items = (s, d) => {
      const k = s + ':' + d; if (memoI.has(k)) return memoI.get(k);
      const out = [];
      if (s >= 1) simple.forEach((t) => out.push([{ t }, 1]));
      if (d >= 1 && s >= 2) {
        lists(s - 1, d - 1).forEach((body) => {
          const sz = 1 + E.count(body);
          loops.forEach((t) => {
            if (t === 'UNTIL') out.push([{ t, body }, sz]);
            else for (let n = 2; n <= 9; n++) out.push([{ t, n, body }, sz]);
          });
        });
      }
      memoI.set(k, out); return out;
    };
    const sols = [];
    const go = (prog, left) => {
      if (sols.length >= stopAt) return;
      if (prog.length && isSol(prog)) sols.push(prog);
      if (left <= 0) return;
      items(left, maxDepth).forEach(([x, xs]) => { const q = prog.concat([x]); if (prefixOk(q)) go(q, left - xs); });
    };
    go([], limit);
    return sols;
  };
  const isPrefix = (a, b) => a.length <= b.length && a.every((x, i) => x === b[i]);
  const HARD = ['wall', 'out', 'nopick', 'order', 'long', 'bad'];
  const gridOk = (grids) => (q) => grids.every((g) => !HARD.includes(E.runOn(g, q).why));
  const needOf = (p) => p.need || 'nest';
  // 필요한 것 없이 풀리는지: 깊이를 줄이거나 문까지 반복을 빼고 찾아봐요
  const weaker = (p) => {
    const need = needOf(p); const nest = p.nest || 1;
    if (need === 'until') return { palette: p.palette.filter((t) => t !== 'UNTIL'), maxDepth: nest };
    if (need === 'deep') return { palette: p.palette, maxDepth: 2 };
    if (need === 'nest') return { palette: p.palette, maxDepth: 1 };
    return { palette: p.palette.filter((t) => t !== 'LOOP' && t !== 'UNTIL'), maxDepth: 0 };
  };

  const baseIds = new Set(BASE.stages.flatMap((s) => s.problems.map((p) => p.id)));
  [2, 3].forEach((band) => {
    const stages = UP1[band];
    check(`${band}단계`, stages.length === 5, '기계는 5대여야 해요');
    stages.forEach((st, si) => {
      const w0 = `1번 방 ${band === 2 ? '3~4' : '5~6'}학년 ${si + 1}번 기계`;
      check(w0, filled(st.how) && !EMOJI.test(st.how) && st.how.length <= 60, '기계 안내는 그림 글자 없이 60자 이하');
      check(w0, filled(st.lesson), 'lesson 이 비었어요');
      check(w0, st.problems.length === 7, `문제는 7개 (${st.problems.length})`);
      [1, 2, 3].forEach((lv) => check(w0, st.problems.some((p) => p.lv === lv), `⭐${lv} 문제가 없어요`));
      st.problems.forEach((p) => {
        const w = `${w0} ${p.id}`;
        check(w, !ids.has(p.id) && !baseIds.has(p.id), 'id 가 겹쳐요'); ids.add(p.id);
        check(w, filled(p.q) && p.q.length <= 34, `질문이 비었거나 길어요 (${(p.q || '').length}자)`);
        check(w, filled(p.say) && !EMOJI.test(p.say), '읽어 주는 글이 비었거나 그림 글자가 섞였어요');
        check(w, Array.isArray(p.hints) && p.hints.length === 3 && p.hints.every((h) => filled(h) && h.length <= 70), '힌트는 70자 이하 3개');
        const rowLen = (p.row || p.rowBlocks || p.target || []).length;
        if (p.groups) check(w, p.groups.reduce((a, b) => a + b, 0) === rowLen, '묶음 길이 합이 줄 길이와 달라요');
        if (p.full) {
          check(w, p.full.length === p.row.length && p.row.every((x, i) => x === '?' || x === p.full[i]), 'full 이 줄과 맞지 않아요');
        }
        switch (p.kind) {
          case 'pick': {
            check(w, p.ans >= 0 && p.ans < p.choices.length, '정답 번호가 보기 밖이에요');
            check(w, p.why.length === p.choices.length && p.why.every((y, i) => (i === p.ans ? y === '' : filled(y))), '틀린 보기마다 이유가 있어야 해요');
            const judge = (f, what) => p.choices.forEach((c, i) => check(w, !!f(c) === (i === p.ans), `보기 ${i + 1} ${what}: ${i === p.ans ? '정답이 아니에요' : '정답과 같아요'}`));
            if (p.row && p.row.includes('?')) {
              const blanks = p.row.filter((x) => x === '?').length;
              if (p.full) judge((c) => same(c.items, p.full.filter((_, i) => p.row[i] === '?')), '빈칸');
              else if (blanks === 1) {
                const base = periodic(p.row, p.unit); check(w, !!base, `줄이 ${p.unit}개씩 되풀이되지 않아요`);
                judge((c) => base && c.items[0] === base[p.row.indexOf('?') % p.unit], '빈칸');
              } else judge((c) => c.items.length === blanks && periodic(fillRow(p.row, c.items), p.unit), '빈칸');
            }
            if (p.findUnit) judge((c) => unitOf(p.row) === c.items.length && same(periodic(p.row, c.items.length), c.items), '묶음');
            if (p.nth) {
              const base = periodic(p.row, p.unit); check(w, !!base && unitOf(p.row) === p.unit, '줄이 묶음대로 되풀이되지 않아요');
              judge((c) => base && c.items[0] === base[(p.nth - 1) % p.unit], `${p.nth}번째`);
            }
            if (p.rowBlocks && p.choices.every((c) => c.prog)) {
              const match = p.choices.map((c) => same(E.expand(c.prog), p.rowBlocks));
              if (p.shortest) {
                const best = Math.min(...p.choices.filter((_, i) => match[i]).map((c) => E.count(c.prog)));
                judge((c) => same(E.expand(c.prog), p.rowBlocks) && E.count(c.prog) === best, '가장 짧은 것');
                check(w, p.choices.filter((c, i) => match[i] && E.count(c.prog) === best).length === 1, '가장 짧은 것이 둘이에요');
                check(w, match.filter(Boolean).length >= 2, '똑같이 움직이는 보기가 둘 이상이어야 해요');
              } else judge((c) => same(E.expand(c.prog), p.rowBlocks), '움직임');
            }
            if (p.show && p.choices.every((c) => c.blocks)) judge((c) => same(E.expand(p.show), c.blocks), '움직임');
            if (p.count && p.show) {
              const acts = E.expand(p.show, p.scene);
              check(w, !acts.long, '보여 주는 블록이 끝나지 않아요');
              if (p.scene) check(w, okOn(p.scene, p.show), '보여 주는 블록으로 문까지 못 가요');
              const v = p.count === 'turns' ? acts.ends.length : p.count === '*' ? acts.length : acts.filter((t) => t === p.count).length;
              judge((c) => c.n === v, `세기(${v})`);
            }
            if (p.more) {
              const v = p.choices.map((c) => (c.prog ? E.expand(c.prog).filter((t) => t === p.count).length : null));
              const top = Math.max(...v.filter((x) => x != null));
              check(w, v.filter((x) => x === top).length === 1 && v[p.ans] === top, '더 많은 보기가 정답이 아니에요');
            }
            if (p.grids) judge((c) => p.grids.every((g) => okOn(g, c.prog)), '세 길');
            if (p.row2) {
              const a = unitOf(p.row); const b = unitOf(p.row2);
              let k = 1; while (!(p.row[k % a] === p.meet[0] && p.row2[k % b] === p.meet[1])) k++;
              judge((c) => c.text === `${k + 1}번째`, '만나는 곳');
            }
            if (p.demo) check(w, !okOn(p.scene, p.show), '실행해 보기가 이미 잘 돼요');
            break;
          }
          case 'fill': {
            const blanks = p.row.filter((x) => x === '?').length;
            check(w, p.ans.length === blanks, '빈칸 수와 정답 수가 달라요');
            check(w, p.ans.every((a) => p.palette.includes(a)), '정답이 고르는 칸에 없어요');
            if (p.full) check(w, same(p.ans, p.full.filter((_, i) => p.row[i] === '?')), '정답이 full 과 달라요');
            else check(w, !!periodic(fillRow(p.row, p.ans), p.unit) && !!periodic(p.row, p.unit), '채운 줄이 묶음대로 되풀이되지 않아요');
            if (p.scene) check(w, E.simulate(p.scene, fillRow(p.row, p.ans).map((x) => ({ '➡️': 'R', '⬆️': 'U', '⬇️': 'D', '⬅️': 'L' }[x]))).ok, '그림의 길과 화살표가 맞지 않아요');
            break;
          }
          case 'odd': {
            if (p.rule) { // 색·모양 규칙으로: 규칙과 다른 칸이 딱 하나
              const bad = p.row.map((x, i) => (x !== ruleAt(p.rule, i) ? i : -1)).filter((i) => i >= 0);
              check(w, bad.length === 1 && bad[0] === p.ans && ruleAt(p.rule, p.ans) === p.right, `규칙과 다른 칸: ${bad}`);
              check(w, !!periodic(p.row.map((_, i) => ruleAt(p.rule, i)), p.unit), '규칙이 묶음대로 되풀이되지 않아요');
            } else {
              const fixed = p.row.slice(); fixed[p.ans] = p.right;
              check(w, !!periodic(fixed, p.unit), '틀린 칸을 고쳐도 무늬가 안 돼요');
              const kinds = [...new Set([...p.row, p.right])];
              p.row.forEach((_, i) => {
                if (i === p.ans) return;
                kinds.forEach((x) => { const r = p.row.slice(); r[i] = x; if (x !== p.row[i]) check(w, !periodic(r, p.unit), `${i + 1}번째 칸을 바꿔도 무늬가 돼요 (답이 둘)`); });
              });
            }
            check(w, filled(p.why), '틀렸을 때 이유가 없어요');
            break;
          }
          case 'loopify':
          case 'build':
          case 'buildall': {
            const grids = p.kind === 'build' ? [p.grid] : p.grids;
            const isSol = p.kind === 'loopify' ? (q) => same(E.expand(q), p.target) : (q) => grids.every((g) => okOn(g, q));
            const prefixOk = p.kind === 'loopify' ? (q) => { const a = E.expand(q); return !a.long && isPrefix(a, p.target); } : gridOk(grids);
            check(w, isSol(p.sol), '정답 블록으로 안 풀려요');
            check(w, E.count(p.sol) <= p.limit, '정답이 블록 수를 넘어요');
            check(w, E.depth(p.sol) <= (p.nest || 1), '정답이 허용한 겹보다 깊어요');
            const sols = search({ palette: p.palette, limit: p.limit, maxDepth: p.nest || 1, prefixOk, isSol, stopAt: 1 });
            check(w, sols.length >= 1, '풀 수 있는 방법이 없어요');
            const wk = weaker(p);
            const cheat = search({ ...wk, limit: p.limit, prefixOk, isSol, stopAt: 1 });
            check(w, !cheat.length, `${needOf(p)} 없이도 풀려요: ${JSON.stringify(cheat[0])}`);
            break;
          }
          case 'setn': {
            const fillN = (prog, k) => JSON.parse(JSON.stringify(prog), (key, v) => (key === 'n' && v === null ? k : v));
            p.choices.forEach((k) => {
              const prog = fillN(p.prog, k);
              const ok = p.scene.shelf ? E.expand(prog).filter((t) => t === 'PUT').length === p.scene.shelf : okOn(p.scene, prog);
              check(w, ok === (k === p.ans), `${k}번이 ${k === p.ans ? '안 풀려요' : '풀려요 (답이 둘)'}`);
            });
            break;
          }
          case 'where': {
            const r = E.runOn(p.scene, p.prog);
            check(w, r.ok && same(r.at, p.ans), `도착 칸이 달라요 (${r.at})`);
            break;
          }
          case 'fix': {
            check(w, !okOn(p.grid, p.prog), '고장 난 프로그램이 이미 풀려요');
            check(w, okOn(p.grid, p.sol), '고친 프로그램으로 못 가요');
            const paths = [];
            const walk = (list, pre) => list.forEach((b, i) => { const k = pre ? `${pre}.${i}` : String(i); if (b.body) walk(b.body, k); else paths.push(k); });
            walk(p.prog, '');
            const wins = [];
            paths.forEach((k) => p.options.forEach((t) => {
              const q = E.clone(p.prog); const x = E.at(q, k); if (x.t === t) return; x.t = t;
              if (okOn(p.grid, q)) wins.push(q);
            }));
            check(w, wins.length === 1 && same(wins[0], p.sol), `블록 하나 바꿔서 풀리는 방법이 ${wins.length}개예요`);
            check(w, leafCount(p.prog) === leafCount(p.sol), '고친 것과 고장 난 것의 블록 수가 달라요');
            break;
          }
          default: check(w, false, `모르는 종류: ${p.kind}`);
        }
      });
    });
  });
};
