// 코딩 방탈출 문제 확인:  node study/coding-escape/tests/run.js
// 문제마다 정답이 진짜 정답인지, 틀린 보기가 진짜 틀렸는지, 블록 문제는 반복 없이 풀 수 없는지 모두 확인해요.
const fs = require('fs');
const path = require('path');
const E = require('../engine.js');
const ROOM = require('../problems.js');

let bad = 0; let n = 0;
const check = (where, ok, msg) => { n++; if (!ok) { bad++; console.log(`✗ [${where}] ${msg}`); } };
const filled = (s) => typeof s === 'string' && s.trim().length > 0;
const EMOJI = /\p{Extended_Pictographic}/u;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// 줄이 unit 길이로 되풀이되는지 ('?' 는 건너뜀). 맞으면 각 자리의 모양을 돌려줘요.
const periodic = (row, unit) => {
  const base = [];
  for (let i = 0; i < row.length; i++) {
    if (row[i] === '?') continue;
    const k = i % unit;
    if (base[k] === undefined) base[k] = row[i];
    else if (base[k] !== row[i]) return null;
  }
  return base;
};
// 가장 짧은 되풀이 길이 (없으면 줄 길이)
const period = (row) => { for (let u = 1; u < row.length; u++) if (row.length % u === 0 && periodic(row, u)) return u; return row.length; };

// 블록 limit 개 이하로 만들 수 있는 모든 프로그램 (반복은 겹치지 않고, 횟수 2~9)
const allPrograms = (palette, limit) => {
  const simple = palette.filter((t) => t !== 'LOOP');
  const useLoop = palette.includes('LOOP');
  const out = [];
  const seqs = (len) => { let r = [[]]; for (let i = 0; i < len; i++) r = r.flatMap((s) => simple.map((t) => s.concat(t))); return r; };
  const go = (prog, left) => {
    if (prog.length) out.push(prog);
    if (left <= 0) return;
    simple.forEach((t) => go(prog.concat({ t }), left - 1));
    if (useLoop) {
      for (let len = 1; len <= left - 1; len++) {
        seqs(len).forEach((body) => { for (let k = 2; k <= 9; k++) go(prog.concat({ t: 'LOOP', n: k, body: body.map((t) => ({ t })) }), left - 1 - len); });
      }
    }
  };
  go([], limit);
  return out;
};

const stages = ROOM.stages;
check('방', stages.length === 5, `기계는 5대여야 해요 (${stages.length})`);
const ids = new Set();
stages.forEach((st, si) => {
  const where0 = `${si + 1}번 기계`;
  for (const k of ['name', 'toy', 'toyName', 'lesson', 'how']) check(where0, filled(st[k]), `${k} 가 비었어요`);
  check(where0, !EMOJI.test(st.how) && st.how.length <= 60, '기계 안내는 그림 글자 없이 60자 이하');
  check(where0, st.problems.length === 7, `문제는 7개 (${st.problems.length})`);
  [1, 2, 3].forEach((lv) => check(where0, st.problems.some((p) => p.lv === lv), `⭐${lv} 문제가 없어요`));
  st.problems.forEach((p) => {
    const w = `${where0} ${p.id}`;
    check(w, !ids.has(p.id), 'id 가 겹쳐요'); ids.add(p.id);
    check(w, filled(p.q) && p.q.length <= 34, `질문이 비었거나 길어요 (${(p.q || '').length}자)`);
    check(w, filled(p.say) && !EMOJI.test(p.say), '읽어 주는 글이 비었거나 그림 글자가 섞였어요');
    check(w, Array.isArray(p.hints) && p.hints.length === 3 && p.hints.every((h) => filled(h) && h.length <= 70), '힌트는 70자 이하 3개');
    switch (p.kind) {
      case 'pick': {
        check(w, p.ans >= 0 && p.ans < p.choices.length, '정답 번호가 보기 밖이에요');
        check(w, p.why.length === p.choices.length && p.why.every((y, i) => (i === p.ans ? y === '' : filled(y))), '틀린 보기마다 이유가 있어야 해요');
        if (p.row && p.row.includes('?')) {
          const base = periodic(p.row, p.unit);
          check(w, !!base, `벨트가 ${p.unit}개씩 되풀이되지 않아요`);
          const want = base && base[p.row.indexOf('?') % p.unit];
          p.choices.forEach((c, i) => check(w, (c.items[0] === want) === (i === p.ans), `보기 ${i + 1} 이 ${i === p.ans ? '정답이 아니에요' : '정답과 같아요'}`));
        }
        if (p.id === '2b') p.choices.forEach((c, i) => check(w, (period(p.row) === c.items.length && periodic(p.row, c.items.length) && same(periodic(p.row, c.items.length), c.items)) === (i === p.ans), `보기 ${i + 1} 판단이 틀려요`));
        if (p.id === '2e') p.choices.forEach((c, i) => check(w, same(c.items, [...p.row, ...p.row, ...p.row]) === (i === p.ans), `보기 ${i + 1} 판단이 틀려요`));
        if (p.id === '2f') {
          const shape = (r) => r.map((x) => r.indexOf(x)).join('');
          p.choices.forEach((c, i) => check(w, (shape(c.items) === shape(p.row)) === (i === p.ans), `보기 ${i + 1} 판단이 틀려요`));
        }
        if (p.rowBlocks) p.choices.forEach((c, i) => check(w, same(E.expand(c.prog), p.rowBlocks) === (i === p.ans), `보기 ${i + 1} 판단이 틀려요`));
        if (p.id === '3g') p.choices.forEach((c, i) => check(w, (period(c.blocks) === c.blocks.length) === (i === p.ans), `보기 ${i + 1} 판단이 틀려요`));
        if (p.listen) check(w, p.choices[p.ans].n === p.listen.times && p.choices.filter((c) => c.n === p.listen.times).length === 1, '들려주는 횟수와 정답이 달라요');
        if (p.id === '4g') {
          const far = p.choices.map((c) => (c.prog ? E.expand(c.prog).length : null));
          check(w, far[0] > far[1] && p.ans === 0, '더 멀리 가는 보기가 정답이 아니에요');
        }
        break;
      }
      case 'fill': {
        const blanks = p.row.filter((x) => x === '?').length;
        const base = periodic(p.row, p.unit);
        check(w, !!base, '벨트가 되풀이되지 않아요');
        check(w, p.ans.length === blanks, '빈칸 수와 정답 수가 달라요');
        let k = 0;
        p.row.forEach((x, i) => { if (x === '?') { check(w, base && base[i % p.unit] === p.ans[k], `${k + 1}번째 빈칸 정답이 무늬와 달라요`); k++; } });
        check(w, p.ans.every((a) => p.palette.includes(a)), '정답이 고르는 칸에 없어요');
        if (p.scene) check(w, E.simulate(p.scene, [...p.row.filter((x) => x !== '?'), ...p.ans].map((x) => ({ '➡️': 'R', '⬆️': 'U', '⬇️': 'D', '⬅️': 'L' }[x]))).ok, '그림의 계단과 명령이 맞지 않아요');
        break;
      }
      case 'odd': {
        const fixed = p.row.slice(); fixed[p.ans] = p.right;
        check(w, !!periodic(fixed, p.unit), '틀린 칸을 고쳐도 무늬가 안 돼요');
        const kinds = [...new Set(p.row)];
        p.row.forEach((_, i) => {
          if (i === p.ans) return;
          kinds.forEach((x) => { const r = p.row.slice(); r[i] = x; if (x !== p.row[i]) check(w, !periodic(r, p.unit), `${i + 1}번째 칸을 바꿔도 무늬가 돼요 (답이 둘)`); });
        });
        check(w, filled(p.why), '틀렸을 때 이유가 없어요');
        break;
      }
      case 'loopify': {
        check(w, same(E.expand(p.sol), p.target), '정답 블록이 늘어선 블록과 달라요');
        check(w, E.count(p.sol) <= p.limit && E.hasLoop(p.sol), '정답이 블록 수를 넘거나 반복이 없어요');
        check(w, p.palette.includes('LOOP'), '반복 블록이 없어요');
        const sols = allPrograms(p.palette, p.limit).filter((q) => same(E.expand(q), p.target));
        check(w, sols.length >= 1 && sols.every(E.hasLoop), '반복 없이도 풀리거나 풀 수가 없어요');
        break;
      }
      case 'build': {
        const r = E.simulate(p.grid, E.expand(p.sol));
        check(w, r.ok, `정답 블록으로 못 가요 (${r.why})`);
        check(w, E.count(p.sol) <= p.limit, '정답이 블록 수를 넘어요');
        const sols = allPrograms(p.palette, p.limit).filter((q) => E.simulate(p.grid, E.expand(q)).ok);
        check(w, sols.length >= 1, '풀 수 있는 방법이 없어요');
        check(w, sols.every(E.hasLoop), `반복 없이도 풀려요: ${JSON.stringify(sols.find((q) => !E.hasLoop(q)))}`);
        break;
      }
      case 'setn': {
        p.choices.forEach((k) => {
          const prog = p.prog.map((b) => (b.t === 'LOOP' ? { ...b, n: k } : b));
          let ok;
          if (p.scene.shelf) ok = k === p.scene.shelf;
          else ok = E.simulate(p.scene, E.expand(prog)).ok;
          check(w, ok === (k === p.ans), `${k}번이 ${k === p.ans ? '안 풀려요' : '풀려요 (답이 둘)'}`);
        });
        break;
      }
      case 'where': {
        const r = E.simulate(p.scene, E.expand(p.prog));
        check(w, r.ok && same(r.at, p.ans), `도착 칸이 달라요 (${r.at})`);
        break;
      }
      case 'fix': {
        check(w, !E.simulate(p.grid, E.expand(p.prog)).ok, '고장 난 프로그램이 이미 풀려요');
        check(w, E.simulate(p.grid, E.expand(p.sol)).ok, '고친 프로그램으로 못 가요');
        // 블록 하나만 바꾼 모든 경우 중 풀리는 것
        const slots = [];
        p.prog.forEach((b, i) => { if (b.t === 'LOOP') b.body.forEach((_, j) => slots.push([i, j])); else slots.push([i, -1]); });
        const wins = [];
        slots.forEach(([i, j]) => p.options.forEach((t) => {
          const q = E.clone(p.prog);
          if (j < 0) { if (q[i].t === t) return; q[i].t = t; } else { if (q[i].body[j].t === t) return; q[i].body[j].t = t; }
          if (E.simulate(p.grid, E.expand(q)).ok) wins.push(q);
        }));
        check(w, wins.length === 1 && same(wins[0], p.sol), `블록 하나 바꿔서 풀리는 방법이 ${wins.length}개예요`);
        break;
      }
      default: check(w, false, `모르는 종류: ${p.kind}`);
    }
  });
});

// 앱 파일이 오프라인 저장 목록(sw.js)에 다 들어 있는지
const ROOT = path.join(__dirname, '..');
const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
[...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]).filter((u) => !u.startsWith('http') && !u.startsWith('../'))
  .forEach((u) => check('sw.js', sw.includes(`'./${u}'`), `${u} 가 오프라인 목록에 없어요`));
fs.readdirSync(path.join(ROOT, 'icons')).forEach((f) => check('sw.js', sw.includes(`'./icons/${f}'`), `icons/${f} 가 오프라인 목록에 없어요`));

console.log(bad ? `\n${bad}개 문제 / 검사 ${n}개` : `✓ 모두 통과 (검사 ${n}개, 문제 ${ids.size}개)`);
process.exit(bad ? 1 : 0);
