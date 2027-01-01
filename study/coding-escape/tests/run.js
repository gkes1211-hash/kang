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

// ================= 2번 방 「과자 공장」: 조건 =================
const C = require('../cond.js');
const ROOM2 = require('../problems2.js');
const NUMN = [2, 3, 4, 5, 6, 7, 8, 9];
// 빈칸('?')을 v 로 바꾼 프로그램
const fillSlot = (prog, v) => JSON.parse(JSON.stringify(prog), (k, x) => {
  if (x && typeof x === 'object' && x.t === '?') return { t: v };
  if (x && typeof x === 'object' && x.t === 'IF' && x.c === '?') return { ...x, c: v };
  return x;
});
const slots = (prog) => (JSON.stringify(prog).match(/"(t|c)":"\?"/g) || []).length;
// 블록 limit 개 이하로 만들 수 있는 모든 프로그램 (만약은 칸마다 블록 하나, 반복 안에 반복은 없음)
const allIfPrograms = (palette, limit) => {
  const simple = palette.filter((t) => !t.includes(':') && t !== 'LOOP');
  const elems = simple.map((t) => ({ b: { t }, cost: 1 }));
  palette.filter((t) => t.startsWith('IF:')).forEach((t) => simple.forEach((s) => elems.push({ b: { t: 'IF', c: t.slice(3), body: [{ t: s }] }, cost: 2 })));
  palette.filter((t) => t.startsWith('IFE:')).forEach((t) => simple.forEach((s) => simple.forEach((e) => elems.push({ b: { t: 'IF', c: t.slice(4), body: [{ t: s }], else: [{ t: e }] }, cost: 3 }))));
  const seqs = []; // 반복 안에 넣을 줄 (비용과 함께)
  const mk = (cur, cost, max) => { if (cur.length) seqs.push({ list: cur, cost }); elems.forEach((e) => { if (cost + e.cost <= max) mk(cur.concat(e.b), cost + e.cost, max); }); };
  mk([], 0, limit - 1);
  const out = [];
  const go = (prog, left) => {
    if (prog.length) out.push(prog);
    elems.forEach((e) => { if (e.cost <= left) go(prog.concat(e.b), left - e.cost); });
    if (palette.includes('LOOP')) seqs.forEach((q) => { if (q.cost + 1 <= left) NUMN.forEach((n) => go(prog.concat({ t: 'LOOP', n, body: q.list }), left - 1 - q.cost)); });
  };
  go([], limit);
  return out;
};
const binsOf = (rule) => [...new Set([...rule.rules.map((r) => r.to), rule.else])];
const sortAll = (rule, result) => Object.entries(result).every(([bin, xs]) => xs.every((x) => C.sortOne(rule, x) === bin));

check('2번 방', ROOM2.stages.length === 5, '기계는 5대여야 해요');
ROOM2.stages.forEach((st, si) => {
  const where0 = `2번 방 ${si + 1}번 기계`;
  for (const k of ['name', 'toy', 'toyName', 'lesson', 'how']) check(where0, filled(st[k]), `${k} 가 비었어요`);
  check(where0, !EMOJI.test(st.how) && st.how.length <= 60, '기계 안내는 그림 글자 없이 60자 이하');
  check(where0, st.problems.length === 7, `문제는 7개 (${st.problems.length})`);
  [1, 2, 3].forEach((lv) => check(where0, st.problems.some((p) => p.lv === lv), `⭐${lv} 문제가 없어요`));
  st.problems.forEach((p) => {
    const w = `${where0} ${p.id}`;
    check(w, !ids.has('2-' + p.id), 'id 가 겹쳐요'); ids.add('2-' + p.id);
    check(w, filled(p.q) && p.q.length <= 34, `질문이 비었거나 길어요 (${(p.q || '').length}자)`);
    check(w, filled(p.say) && !EMOJI.test(p.say), '읽어 주는 글이 비었거나 그림 글자가 섞였어요');
    check(w, Array.isArray(p.hints) && p.hints.length === 3 && p.hints.every((h) => filled(h) && h.length <= 70), '힌트는 70자 이하 3개');
    if (p.why) check(w, p.why.length === p.choices.length && p.why.every((y, i) => (i === p.ans ? y === '' : filled(y))), '틀린 보기마다 이유가 있어야 해요');
    switch (p.kind) {
      case 'sort': {
        const used = new Set(p.items.map((x) => C.sortOne(p.rule, x)));
        check(w, same([...binsOf(p.rule)].sort(), [...p.bins].sort()), '규칙의 담는 곳과 bins 가 달라요');
        check(w, p.bins.every((b) => used.has(b)), '과자가 하나도 안 가는 곳이 있어요');
        break;
      }
      case 'rpick': {
        p.choices.forEach((c, i) => {
          let ok;
          if (p.ask === 'rule') ok = sortAll(c.rule, p.result);
          else if (p.ask === 'bin') ok = C.sortOne(p.rule, p.item) === c.bin;
          else if (p.ask === 'into') ok = C.sortOne(p.rule, c.item) === p.bin;
          check(w, ok === (i === p.ans), `보기 ${i + 1} ${i === p.ans ? '이 정답이 아니에요' : '도 정답이에요'}`);
        });
        break;
      }
      case 'oddbin': {
        const bad = [];
        Object.entries(p.result).forEach(([bin, xs]) => xs.forEach((x, k) => { if (C.sortOne(p.rule, x) !== bin) bad.push([bin, k]); }));
        check(w, bad.length === 1 && same(bad[0], p.ans), `잘못 들어간 과자가 ${bad.length}개예요`);
        break;
      }
      case 'ifslot': {
        check(w, slots(p.prog) === 1, '빈칸은 하나여야 해요');
        p.options.forEach((o, i) => {
          const r = C.run(p.world, fillSlot(p.prog, o));
          check(w, r.ok === (i === p.ans), `${o} 가 ${i === p.ans ? `안 풀려요 (${r.why})` : '도 풀려요 (답이 둘)'}`);
        });
        break;
      }
      case 'tpick': {
        if (p.ask === 'ok') {
          p.choices.forEach((c, i) => { const r = C.run(p.world, c.prog); check(w, r.ok === (i === p.ans), `보기 ${i + 1} 판단이 틀려요 (${r.why})`); });
          break;
        }
        const r = C.run(p.world, p.prog);
        check(w, r.ok, `블록대로 가다가 멈춰요 (${r.why})`);
        const val = p.ask === 'count' ? r.basket.length : p.ask === 'hops' ? r.hops : r.basket;
        p.choices.forEach((c, i) => check(w, same(p.ask === 'basket' ? c.items : c.n, val) === (i === p.ans), `보기 ${i + 1} 판단이 틀려요 (답은 ${JSON.stringify(val)})`));
        break;
      }
      case 'twhere': {
        const r = C.run(p.world, p.prog);
        check(w, r.ok && r.pos === p.ans, `도착 칸이 달라요 (${r.pos}, ${r.why})`);
        check(w, p.world.door < 0, '어디에 설까 문제에는 문이 없어야 해요');
        break;
      }
      case 'ifbuild': {
        const r = C.run(p.world, p.sol);
        check(w, r.ok, `정답 블록으로 못 가요 (${r.why})`);
        check(w, C.count(p.sol) <= p.limit, `정답이 블록 수를 넘어요 (${C.count(p.sol)})`);
        const sols = allIfPrograms(p.palette, p.limit).filter((q) => C.run(p.world, q).ok);
        check(w, sols.length >= 1, '풀 수 있는 방법이 없어요');
        const cheat = sols.find((q) => !C.hasIf(q) || !C.hasLoop(q));
        check(w, !cheat, `반복이나 만약 없이도 풀려요: ${JSON.stringify(cheat)}`);
        break;
      }
      default: check(w, false, `모르는 종류: ${p.kind}`);
    }
  });
});

// ================= 3번 방 「로봇 공장」: 순서와 고치기 =================
const ROOM3 = require('../problems3.js');
const okRun = (g, prog) => E.simulate(g, prog.map((b) => b.t)).ok;
const swaps = (list) => { const out = []; for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const q = list.slice(); [q[i], q[j]] = [q[j], q[i]]; out.push(q); } return out; };
const cardOk = (c) => typeof c === 'string' && /^\S+ \S/.test(c);
check('3번 방', ROOM3.stages.length === 5, '기계는 5대여야 해요');
ROOM3.stages.forEach((st, si) => {
  const where0 = `3번 방 ${si + 1}번 기계`;
  for (const k of ['name', 'toy', 'toyName', 'lesson', 'how']) check(where0, filled(st[k]), `${k} 가 비었어요`);
  check(where0, !EMOJI.test(st.how) && st.how.length <= 60, '기계 안내는 그림 글자 없이 60자 이하');
  check(where0, st.problems.length === 7, `문제는 7개 (${st.problems.length})`);
  [1, 2, 3].forEach((lv) => check(where0, st.problems.some((p) => p.lv === lv), `⭐${lv} 문제가 없어요`));
  st.problems.forEach((p) => {
    const w = `${where0} ${p.id}`;
    check(w, !ids.has('3-' + p.id), 'id 가 겹쳐요'); ids.add('3-' + p.id);
    check(w, filled(p.q) && p.q.length <= 34, `질문이 비었거나 길어요 (${(p.q || '').length}자)`);
    check(w, filled(p.say) && !EMOJI.test(p.say), '읽어 주는 글이 비었거나 그림 글자가 섞였어요');
    check(w, Array.isArray(p.hints) && p.hints.length === 3 && p.hints.every((h) => filled(h) && h.length <= 70), '힌트는 70자 이하 3개');
    if (p.why) check(w, p.why.length === p.choices.length && p.why.every((y, i) => (i === p.ans ? y === '' : filled(y))), '틀린 보기마다 이유가 있어야 해요');
    if (p.clues) check(w, p.clues.every((c) => filled(c) && !EMOJI.test(c)), '규칙 글이 비었거나 그림 글자가 섞였어요');
    const prog = p.prog && p.prog.map((b) => b.t);
    switch (p.kind) {
      case 'order':
        check(w, p.cards.every(cardOk) && same([...p.cards].sort(), [...p.ans].sort()), '카드와 정답 카드가 달라요');
        check(w, !same(p.cards, p.ans) && new Set(p.ans).size === p.ans.length, '처음부터 맞는 순서이거나 같은 카드가 있어요');
        break;
      case 'swap': {
        const fixes = swaps(p.cards).filter((q) => same(q, p.ans));
        check(w, p.cards.every(cardOk) && !same(p.cards, p.ans) && fixes.length === 1, '두 장만 바꿔서 맞는 순서가 되지 않아요');
        break;
      }
      case 'gap':
        check(w, p.row.filter((x) => x === '?').length === 1 && p.choices.every((c) => cardOk(c.card)), '빈칸은 하나, 보기는 카드여야 해요');
        check(w, new Set(p.choices.map((c) => c.card)).size === p.choices.length && p.ans >= 0 && p.ans < p.choices.length, '보기가 겹치거나 정답 번호가 밖이에요');
        break;
      case 'seqpick':
        check(w, new Set(p.choices.map((c) => c.cards.join('|'))).size === p.choices.length, '보기 순서가 겹쳐요');
        check(w, p.choices.every((c) => same([...c.cards].sort(), [...p.choices[0].cards].sort())), '보기마다 카드가 달라요 (순서만 달라야 해요)');
        break;
      case 'where': {
        const r = E.simulate(p.scene, prog);
        check(w, r.ok && same(r.at, p.ans), `도착 칸이 달라요 (${r.at})`);
        break;
      }
      case 'build':
        check(w, okRun(p.grid, p.sol) && p.sol.length <= p.limit, '정답 블록으로 못 가거나 블록 수를 넘어요');
        check(w, !p.palette.includes('LOOP'), '3번 방 블록 만들기에는 반복이 없어요');
        break;
      case 'gpick':
        p.choices.forEach((c, i) => check(w, okRun(p.grid, c.prog) === (i === p.ans), `보기 ${i + 1} 판단이 틀려요`));
        break;
      case 'bugstep': {
        const sol = p.sol.map((b) => b.t);
        check(w, !okRun(p.grid, p.prog) && okRun(p.grid, p.sol), '버그 블록이 이미 풀리거나 정답이 안 풀려요');
        const first = prog.findIndex((t, i) => t !== sol[i]);
        check(w, first === p.ans, `처음 틀린 블록이 ${first + 1}번째예요`);
        break;
      }
      case 'fix': {
        check(w, !okRun(p.grid, p.prog) && okRun(p.grid, p.sol), '고장 난 블록이 이미 풀리거나 고친 블록이 안 풀려요');
        const wins = [];
        prog.forEach((t0, i) => p.options.forEach((t) => { if (t === t0) return; const q = prog.slice(); q[i] = t; if (E.simulate(p.grid, q).ok) wins.push(q); }));
        check(w, wins.length === 1 && same(wins[0], p.sol.map((b) => b.t)), `블록 하나 바꿔서 풀리는 방법이 ${wins.length}개예요`);
        break;
      }
      case 'swapfix': {
        check(w, !okRun(p.grid, p.prog), '버그 블록이 이미 풀려요');
        const wins = new Set(swaps(prog).filter((q) => E.simulate(p.grid, q).ok).map((q) => q.join(',')));
        check(w, wins.size === 1 && wins.has(p.sol.map((b) => b.t).join(',')), `두 블록 바꿔서 풀리는 방법이 ${wins.size}개예요`);
        break;
      }
      case 'delfix': {
        check(w, !okRun(p.grid, p.prog), '버그 블록이 이미 풀려요');
        const wins = new Set(prog.map((_, i) => prog.filter((__, j) => j !== i)).filter((q) => E.simulate(p.grid, q).ok).map((q) => q.join(',')));
        check(w, wins.size === 1 && wins.has(p.sol.map((b) => b.t).join(',')), `블록 하나 빼서 풀리는 방법이 ${wins.size}개예요`);
        break;
      }
      default: check(w, false, `모르는 종류: ${p.kind}`);
    }
  });
});

// 3~4학년 · 5~6학년 문제
require('./up.js')({ check, ids, periodic, period, same, filled, EMOJI });
require('./up2.js')({ check, ids, same, filled, EMOJI });
require('./up3.js')({ check, ids, same, filled, EMOJI });

// 앱 파일이 오프라인 저장 목록(sw.js)에 다 들어 있는지
const ROOT = path.join(__dirname, '..');
const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
[...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]).filter((u) => !u.startsWith('http') && !u.startsWith('../'))
  .forEach((u) => check('sw.js', sw.includes(`'./${u}'`), `${u} 가 오프라인 목록에 없어요`));
fs.readdirSync(path.join(ROOT, 'icons')).forEach((f) => check('sw.js', sw.includes(`'./icons/${f}'`), `icons/${f} 가 오프라인 목록에 없어요`));

console.log(bad ? `\n${bad}개 문제 / 검사 ${n}개` : `✓ 모두 통과 (검사 ${n}개, 문제 ${ids.size}개)`);
process.exit(bad ? 1 : 0);
