// 코딩 방탈출 · 3번 방 3~4학년 · 5~6학년 문제 확인 (tests/run.js 가 불러요)
// 정답이 진짜 정답인지, 틀린 보기가 진짜 틀렸는지, 버그를 고치는 방법이 하나뿐인지,
// 반복이나 ⭐ 내 블록 없이는 풀 수 없는지 확인해요.
const E = require('../engine.js');
const UP3 = require('../up3.js');
const BASE = require('../problems3.js');

module.exports = ({ check, ids, same, filled, EMOJI }) => {
  const okOn = (g, prog) => E.runOn(g, prog).ok;
  const cardOk = (c) => typeof c === 'string' && /^\S+ \S/.test(c);
  const HARD = ['wall', 'out', 'nopick', 'order', 'long', 'bad'];
  // 카드 줄에서 ⭐ 카드를 내 블록 안의 카드로 바꿔요
  const unroll = (main, fn) => main.flatMap((c) => (c.startsWith('⭐') ? fn : [c]));
  const swaps = (list) => { const out = []; for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const q = list.slice(); [q[i], q[j]] = [q[j], q[i]]; out.push(q); } return out; };
  const full = (p, prog, fn) => (fn || p.fn ? E.withFn(prog, fn || p.fn) : prog);

  // 블록 limit 개 이하의 프로그램 (반복은 한 겹, 횟수 2~9) 중 풀리는 것 찾기
  const search = ({ palette, limit, prefixOk, isSol }) => {
    const simple = palette.filter((t) => t !== 'LOOP' && t !== 'FN');
    const loop = palette.includes('LOOP');
    const flatLists = (s) => { if (s <= 0) return [[]]; const out = [[]]; simple.forEach((t) => flatLists(s - 1).forEach((r) => out.push([{ t }, ...r]))); return out; };
    const bodies = loop ? flatLists(Math.min(limit - 1, 5)).filter((x) => x.length) : []; // 반복 안은 5개까지 살펴봐요
    let found = null;
    const go = (prog, left) => {
      if (found) return;
      if (prog.length && isSol(prog)) { found = prog; return; }
      if (left <= 0) return;
      simple.forEach((t) => { const q = prog.concat([{ t }]); if (prefixOk(q)) go(q, left - 1); });
      if (loop) bodies.forEach((body) => { if (1 + body.length > left) return; for (let n = 2; n <= 9; n++) { const q = prog.concat([{ t: 'LOOP', n, body }]); if (prefixOk(q)) go(q, left - 1 - body.length); } });
    };
    go([], limit);
    return found;
  };

  // 고칠 수 있는 자리: 블록 (FN 은 빼요) 과 nOpts 가 있으면 반복 숫자
  const slotsOf = (p) => {
    const out = [];
    const walk = (list, pre) => list.forEach((b, i) => {
      const k = pre ? `${pre}.${i}` : String(i);
      if (b.body) { if (p.nOpts && b.t === 'LOOP') out.push({ k, n: true }); walk(b.body, k); } else if (b.t !== 'FN') out.push({ k });
    });
    walk(p.prog, '');
    return out;
  };
  const variants = (p, prog, slot) => {
    const cur = E.at(prog, slot.k); const vals = slot.n ? p.nOpts : p.options;
    return vals.filter((v) => (slot.n ? cur.n !== v : cur.t !== v)).map((v) => { const q = E.clone(prog); if (slot.n) E.at(q, slot.k).n = v; else E.at(q, slot.k).t = v; return q; });
  };
  const fixRuns = (p, prog) => (p.main ? okOn(p.grid, E.withFn(p.main, prog)) : okOn(p.grid, full(p, prog)));

  // 기계마다 쓸 수 있는 문제 종류
  const KINDS = [['order', 'seqpick'], ['order', 'swap', 'gap', 'seqpick'], ['where', 'gpick', 'build', 'pick'], ['fix', 'bugstep', 'swapfix', 'delfix', 'gpick'], ['build', 'gpick', 'fix']];
  const KINDS3 = [['order', 'seqpick'], ['pick', 'gpick'], ['where', 'gpick'], ['fix', 'gpick'], ['build']];

  [2, 3].forEach((band) => {
    const stages = UP3[band];
    check(`3번 방 ${band}`, Array.isArray(stages) && stages.length === 5, '기계 5대의 문제가 있어야 해요');
    stages.forEach((s, si) => {
      const w0 = `3번 방 ${band === 2 ? '3~4' : '5~6'}학년 ${si + 1}번 기계`;
      check(w0, filled(s.how) && !EMOJI.test(s.how) && s.how.length <= 60, '기계 안내는 그림 글자 없이 60자 이하');
      check(w0, filled(s.lesson), '배운 것이 비었어요');
      check(w0, s.problems.length === 7, `문제는 7개 (${s.problems.length})`);
      [1, 2, 3].forEach((lv) => check(w0, s.problems.some((p) => p.lv === lv), `⭐${lv} 문제가 없어요`));
      s.problems.forEach((p) => {
        const w = `${w0} ${p.id}`;
        check(w, !ids.has('u3-' + p.id), 'id 가 겹쳐요'); ids.add('u3-' + p.id);
        check(w, (band === 2 ? KINDS : KINDS3)[si].includes(p.kind), `이 기계에 맞지 않는 종류: ${p.kind}`);
        check(w, !BASE.stages[si].problems.some((b) => same(b.prog, p.prog) && same(b.cards, p.cards) && b.q === p.q), '1~2학년 문제와 똑같아요');
        check(w, filled(p.q) && p.q.length <= 34, `질문이 비었거나 길어요 (${(p.q || '').length}자)`);
        check(w, filled(p.say) && !EMOJI.test(p.say) && p.say.length <= 90, '읽어 주는 글이 비었거나 그림 글자가 섞였거나 길어요');
        check(w, Array.isArray(p.hints) && p.hints.length === 3 && p.hints.every((h) => filled(h) && h.length <= 70), '힌트는 70자 이하 3개');
        if (p.why) check(w, p.why.length === p.choices.length && p.why.every((y, i) => (i === p.ans ? y === '' : filled(y))), '틀린 보기마다 이유가 있어야 해요');
        if (p.clues) check(w, p.clues.every((c) => filled(c) && !EMOJI.test(c)), '규칙 글이 비었거나 그림 글자가 섞였어요');
        if (band === 3 && si > 0) check(w, E.hasFn([].concat(p.prog || [], p.show || [], p.sol || [], p.main || [], ...(p.choices || []).map((c) => c.prog || [])) ) || (p.choices || []).some((c) => c.fn), '⭐ 내 블록이 안 나와요');
        const fc = p.fnc;
        switch (p.kind) {
          case 'order': {
            check(w, p.cards.every(cardOk) && same([...p.cards].sort(), [...p.ans].sort()), '카드와 정답 카드가 달라요');
            check(w, !same(p.cards, p.ans), '처음부터 맞는 순서예요');
            if (!fc) check(w, new Set(p.ans).size === p.ans.length, '같은 카드가 있어요');
            if (fc && fc.ask === 'do') check(w, same(p.ans, unroll(fc.main, fc.cards)), '정답이 반디가 하는 일과 달라요');
            if (fc && fc.ask === 'fn') check(w, same(unroll(fc.main, p.ans), fc.did), '정답을 넣어도 반디가 한 일과 달라요');
            break;
          }
          case 'seqpick': {
            check(w, new Set(p.choices.map((c) => c.cards.join('|'))).size === p.choices.length, '보기 순서가 겹쳐요');
            check(w, p.choices.every((c) => same([...c.cards].sort(), [...p.choices[0].cards].sort())), '보기마다 카드가 달라요 (순서만 달라야 해요)');
            check(w, !p.key || p.choices[0].cards.includes(p.key), '힌트 카드가 보기에 없어요');
            if (fc) {
              const ok = (c) => (fc.ask === 'do' ? same(c.cards, unroll(fc.main, fc.cards)) : fc.ask === 'fn' ? same(unroll(fc.main, c.cards), fc.did) : same(unroll(c.cards, fc.cards), fc.did));
              p.choices.forEach((c, i) => check(w, ok(c) === (i === p.ans), `보기 ${i + 1} 판단이 틀려요`));
            }
            break;
          }
          case 'swap': {
            const n = p.swaps || 1;
            const bad = p.cards.map((c, i) => c !== p.ans[i]);
            check(w, p.cards.every(cardOk) && same([...p.cards].sort(), [...p.ans].sort()), '카드와 정답 카드가 달라요');
            check(w, bad.filter(Boolean).length === 2 * n, `틀린 자리가 ${2 * n}개여야 해요`);
            // 바꿀 두 장씩 묶음: 서로 자리를 바꾸면 둘 다 맞아요
            const pairs = []; bad.forEach((x, i) => { if (!x) return; const j = p.ans.indexOf(p.cards[i]); if (j > i && p.cards[j] === p.ans[i]) pairs.push([i, j]); });
            check(w, pairs.length === n, '두 장씩 서로 바꾸면 맞는 묶음이어야 해요');
            if (n > 1) check(w, !swaps(p.cards).some((q) => same(q, p.ans)), '한 번만 바꿔도 맞아요');
            break;
          }
          case 'gap':
            check(w, p.row.filter((x) => x === '?').length === 1 && p.choices.every((c) => cardOk(c.card)), '빈칸은 하나, 보기는 카드여야 해요');
            check(w, new Set(p.choices.map((c) => c.card)).size === p.choices.length && p.ans >= 0 && p.ans < p.choices.length, '보기가 겹치거나 정답 번호가 밖이에요');
            break;
          case 'where': {
            const r = E.runOn(p.scene, full(p, p.prog));
            check(w, r.ok && same(r.at, p.ans), `도착 칸이 달라요 (${r.at})`);
            check(w, E.hasLoop(p.prog) || E.hasFn(p.prog), '반복이나 내 블록이 없어요');
            break;
          }
          case 'pick': {
            const target = E.expand(full(p, p.show || p.rowBlocks.map((t) => ({ t }))));
            const acts = (c) => E.expand(c.blocks ? c.blocks.map((t) => ({ t })) : full(p, c.prog));
            p.choices.forEach((c, i) => check(w, same(acts(c), target) === (i === p.ans), `보기 ${i + 1} 판단이 틀려요`));
            break;
          }
          case 'gpick':
            p.choices.forEach((c, i) => check(w, okOn(p.grid, c.fn ? E.withFn(p.main, c.fn) : full(p, c.prog)) === (i === p.ans), `보기 ${i + 1} 판단이 틀려요`));
            break;
          case 'build': {
            const fnE = !!p.fnEdit;
            const run = fnE ? E.withFn(p.sol, p.solFn) : p.sol;
            const used = E.count(p.sol) + (fnE ? E.count(p.solFn) : 0);
            check(w, okOn(p.grid, run), '정답 블록으로 못 가요');
            check(w, used <= p.limit, '정답이 블록 수를 넘어요');
            check(w, E.depth(run) <= (fnE ? 2 : 1) && E.depth(p.sol) <= 1 && (!fnE || E.depth(p.solFn) <= 1), '반복 안에 반복이 있어요');
            check(w, !fnE || (p.palette.includes('FN') && E.hasFn(p.sol) && !E.hasFn(p.solFn)), '⭐ 내 블록을 써야 해요');
            check(w, fnE || p.palette.includes('LOOP'), '3~4학년 블록 만들기에는 반복이 있어야 해요');
            // 꼭 써야 하는 것 없이는 못 풀어요: 5~6학년은 ⭐ 없이 (반복은 있으면 써도 돼요), 3~4학년은 반복 없이
            const weak = p.palette.filter((t) => (fnE ? t !== 'FN' : t !== 'LOOP'));
            const prefixOk = (q) => !HARD.includes(E.runOn(p.grid, q).why);
            const cheat = search({ palette: weak, limit: p.limit, prefixOk, isSol: (q) => okOn(p.grid, q) });
            check(w, !cheat, `${fnE ? '내 블록' : '반복'} 없이도 풀려요: ${JSON.stringify(cheat)}`);
            break;
          }
          case 'bugstep': {
            const prog = p.prog.map((b) => b.t); const sol = p.sol.map((b) => b.t);
            check(w, !okOn(p.grid, p.prog) && okOn(p.grid, p.sol), '버그 블록이 이미 풀리거나 정답이 안 풀려요');
            check(w, prog.findIndex((t, i) => t !== sol[i]) === p.ans, '처음 틀린 블록 번호가 달라요');
            break;
          }
          case 'fix': {
            const c = p.changes || 1;
            check(w, !fixRuns(p, p.prog) && fixRuns(p, p.sol), '고장 난 블록이 이미 풀리거나 고친 블록이 안 풀려요');
            check(w, !!p.main === !p.fn || (!p.main && !p.fn), 'main 과 fn 은 하나만 써요');
            const slots = slotsOf(p);
            const one = []; const two = [];
            slots.forEach((s) => variants(p, p.prog, s).forEach((q) => {
              if (fixRuns(p, q)) one.push(q);
              if (c > 1) slots.forEach((s2) => { if (s2.k === s.k && !!s2.n === !!s.n) return; variants(p, q, s2).forEach((q2) => { if (fixRuns(p, q2)) two.push(q2); }); });
            }));
            if (c === 1) check(w, one.length === 1 && same(one[0], p.sol), `하나 바꿔서 풀리는 방법이 ${one.length}개예요`);
            else {
              check(w, !one.length, '하나만 바꿔도 풀려요');
              const uniq = new Set(two.map((q) => JSON.stringify(q)));
              check(w, uniq.size === 1 && uniq.has(JSON.stringify(p.sol)), `두 개 바꿔서 풀리는 방법이 ${uniq.size}개예요`);
            }
            break;
          }
          case 'swapfix': {
            const prog = p.prog.map((b) => b.t);
            check(w, !okOn(p.grid, p.prog), '버그 블록이 이미 풀려요');
            const wins = new Set(swaps(prog).filter((q) => E.simulate(p.grid, q).ok).map((q) => q.join(',')));
            check(w, wins.size === 1 && wins.has(p.sol.map((b) => b.t).join(',')), `두 블록 바꿔서 풀리는 방법이 ${wins.size}개예요`);
            break;
          }
          case 'delfix': {
            const prog = p.prog.map((b) => b.t);
            check(w, !okOn(p.grid, p.prog), '버그 블록이 이미 풀려요');
            const wins = new Set(prog.map((_, i) => prog.filter((__, j) => j !== i)).filter((q) => E.simulate(p.grid, q).ok).map((q) => q.join(',')));
            check(w, wins.size === 1 && wins.has(p.sol.map((b) => b.t).join(',')), `블록 하나 빼서 풀리는 방법이 ${wins.size}개예요`);
            break;
          }
          default: check(w, false, `모르는 종류: ${p.kind}`);
        }
      });
    });
  });
};
