// 2번 방 3~4학년 · 5~6학년 문제 검사 (tests/run.js 에서 불러요)
module.exports = ({ check, ids, same, filled, EMOJI }) => {
  const C = require('../cond.js');
  const ROOM2 = require('../problems2.js');
  const UP2 = require('../up2.js');
  const NUMN = [2, 3, 4, 5, 6, 7, 8, 9];
  const fillSlot = (prog, v) => JSON.parse(JSON.stringify(prog), (k, x) => {
    if (x && typeof x === 'object' && x.t === '?') return { t: v };
    if (x && typeof x === 'object' && x.t === 'IF' && x.c === '?') return { ...x, c: v };
    return x;
  });
  const slots = (prog) => (JSON.stringify(prog).match(/"(t|c)":"\?"/g) || []).length;
  const sortAll = (rule, result) => Object.entries(result).every(([bin, xs]) => xs.every((x) => C.sortOne(rule, x) === bin));
  const runAll = (p, prog) => (p.worlds || [p.world]).map((w) => C.run(w, prog));
  const okAll = (p, prog) => runAll(p, prog).every((r) => r.ok);

  // 블록 limit 개 이하로 만들 수 있는 프로그램 모두 (만약 안에 만약은 depth 겹까지, 반복 안에 반복은 없음)
  const allPrograms = (palette, limit, depth) => {
    const simple = palette.filter((t) => !t.includes(':') && t !== 'LOOP' && t !== 'UNTIL');
    const ifs = palette.filter((t) => t.startsWith('IF:')).map((t) => t.slice(3));
    const ifes = palette.filter((t) => t.startsWith('IFE:')).map((t) => t.slice(4));
    const max = limit - 1;
    let items = simple.map((t) => ({ b: { t }, cost: 1 }));
    for (let d = 1; d <= depth; d++) {
      const prev = items; const next = simple.map((t) => ({ b: { t }, cost: 1 }));
      ifs.forEach((c) => prev.forEach((a) => { if (1 + a.cost <= max) next.push({ b: { t: 'IF', c, body: [a.b] }, cost: 1 + a.cost }); }));
      // 할 일과 아니면이 똑같은 만약, 같은 조건을 안에서 또 묻는 만약은 뺐어요 (결과가 같아요)
      const same2 = (x, c) => x.t === 'IF' && x.c === c;
      ifes.forEach((c) => prev.forEach((a) => prev.forEach((e) => {
        if (1 + a.cost + e.cost > max || JSON.stringify(a.b) === JSON.stringify(e.b) || same2(a.b, c) || same2(e.b, c)) return;
        next.push({ b: { t: 'IF', c, body: [a.b], else: [e.b] }, cost: 1 + a.cost + e.cost });
      })));
      items = next;
    }
    const seqs = [];
    const mk = (cur, cost) => { if (cur.length) seqs.push({ list: cur, cost }); items.forEach((e) => { if (cost + e.cost <= max) mk(cur.concat(e.b), cost + e.cost); }); };
    mk([], 0);
    const out = [];
    const go = (prog, left) => {
      if (prog.length) out.push(prog);
      items.forEach((e) => { if (e.cost <= left) go(prog.concat(e.b), left - e.cost); });
      seqs.forEach((q) => {
        if (q.cost + 1 > left) return;
        const rest = left - 1 - q.cost;
        // 반복이 맨 끝이면 9번만 해 봐도 돼요 (문에 닿으면 멈추니까 더 많이 돌아도 결과가 같아요)
        if (palette.includes('LOOP')) { out.push(prog.concat({ t: 'LOOP', n: 9, body: q.list })); if (rest > 0) NUMN.forEach((n) => more(prog.concat({ t: 'LOOP', n, body: q.list }), rest)); }
        if (palette.includes('UNTIL')) { out.push(prog.concat({ t: 'UNTIL', body: q.list })); if (rest > 0) more(prog.concat({ t: 'UNTIL', body: q.list }), rest); }
      });
    };
    // 반복 뒤에 블록을 더 붙이기 (반복 뒤에는 반복을 또 넣지 않아요)
    const more = (prog, left) => items.forEach((e) => { if (e.cost <= left) { out.push(prog.concat(e.b)); more(prog.concat(e.b), left - e.cost); } });
    go([], limit);
    return out;
  };
  // 정답 블록이 팔레트에 있는 것만 쓰는지
  const usesPalette = (prog, pal) => prog.every((b) => {
    if (b.t === 'LOOP' || b.t === 'UNTIL') return pal.includes(b.t) && usesPalette(b.body, pal);
    if (b.t === 'IF') return pal.includes((b.else ? 'IFE:' : 'IF:') + b.c) && usesPalette(b.body, pal) && (!b.else || usesPalette(b.else, pal));
    return pal.includes(b.t);
  });
  const condOk = (c) => c.split(/[|&]/).every((d) => /^!?(on|ahead):\S+$/.test(d));

  [2, 3].forEach((band) => {
    const stages = UP2[band];
    const tag = band === 2 ? '3~4학년' : '5~6학년';
    check(`2번 방 ${tag}`, stages.length === 5, '기계는 5대여야 해요');
    stages.forEach((st, si) => {
      const base = ROOM2.stages[si];
      const where0 = `2번 방 ${tag} ${si + 1}번 기계`;
      for (const k of ['lesson', 'how']) check(where0, filled(st[k]), `${k} 가 비었어요`);
      check(where0, !EMOJI.test(st.how) && st.how.length <= 60, `기계 안내는 그림 글자 없이 60자 이하 (${st.how.length}자)`);
      check(where0, st.problems.length === 7, `문제는 7개 (${st.problems.length})`);
      [1, 2, 3].forEach((lv) => check(where0, st.problems.some((p) => p.lv === lv), `⭐${lv} 문제가 없어요`));
      const kinds = new Set(base.problems.map((p) => p.kind));
      st.problems.forEach((p) => {
        const w = `${where0} ${p.id}`;
        check(w, !ids.has('2-' + p.id), 'id 가 겹쳐요'); ids.add('2-' + p.id);
        check(w, kinds.has(p.kind) || (p.kind === 'ifall' && kinds.has('ifbuild')) || (p.kind === 'tpick' && si === 2), `이 기계에 없던 종류예요: ${p.kind}`);
        check(w, filled(p.q) && p.q.length <= 34, `질문이 비었거나 길어요 (${(p.q || '').length}자)`);
        check(w, filled(p.say) && !EMOJI.test(p.say), '읽어 주는 글이 비었거나 그림 글자가 섞였어요');
        check(w, Array.isArray(p.hints) && p.hints.length === 3 && p.hints.every((h) => filled(h) && h.length <= 70), `힌트는 70자 이하 3개 (${(p.hints || []).map((h) => h.length)})`);
        if (p.why) check(w, p.why.length === p.choices.length && p.why.every((y, i) => (i === p.ans ? y === '' : filled(y))), '틀린 보기마다 이유가 있어야 해요');
        JSON.stringify(p, (k, v) => { if (k === 'c' && typeof v === 'string' && v !== '?') check(w, condOk(v), `조건 글자가 이상해요: ${v}`); return v; });
        switch (p.kind) {
          case 'sort': {
            const used = new Set(p.items.map((x) => C.sortOne(p.rule, x)));
            check(w, same(C.binsOf(p.rule).sort(), [...p.bins].sort()), '규칙의 담는 곳과 bins 가 달라요');
            check(w, p.bins.every((b) => used.has(b)), '과자가 하나도 안 가는 곳이 있어요');
            break;
          }
          case 'rpick': {
            p.choices.forEach((c, i) => {
              let ok;
              if (p.ask === 'rule') ok = sortAll(c.rule, p.result);
              else if (p.ask === 'bin') ok = C.sortOne(p.rule, p.item) === c.bin;
              else if (p.ask === 'into') ok = C.sortOne(p.rule, c.item) === p.bin;
              else if (p.ask === 'swap') ok = C.sortOne(p.rule, c.item) !== C.sortOne(p.rule2, c.item);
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
          case 'ifbuild':
          case 'ifall': {
            const rs = runAll(p, p.sol);
            check(w, rs.every((r) => r.ok), `정답 블록으로 못 가요 (${rs.map((r) => r.why)})`);
            check(w, C.count(p.sol) <= p.limit, `정답이 블록 수를 넘어요 (${C.count(p.sol)})`);
            check(w, usesPalette(p.sol, p.palette), '정답에 팔레트에 없는 블록이 있어요');
            if (p.kind === 'ifall') check(w, p.worlds.length >= 2 && p.worlds.every((x) => x.door > 0), '길이 두 개 이상이어야 해요');
            // 새 개념 없이는 안 풀려야 해요
            let pal = p.palette; let depth = 2;
            if (p.need === 'nest') depth = 1;
            else if (p.need === 'until') pal = pal.filter((t) => t !== 'UNTIL');
            else if (p.need === 'or') pal = pal.filter((t) => !/[|&!]/.test(t));
            else check(w, false, `need 가 없어요: ${p.need}`);
            const cheat = allPrograms(pal, p.limit, depth).find((q) => okAll(p, q));
            check(w, !cheat, `${p.need} 없이도 풀려요: ${JSON.stringify(cheat)}`);
            const need = { nest: C.hasNestIf, until: C.hasUntil, or: C.hasOr }[p.need];
            check(w, need && need(p.sol), '정답이 꼭 써야 하는 것을 쓰지 않아요');
            break;
          }
          default: check(w, false, `모르는 종류: ${p.kind}`);
        }
      });
    });
  });
};
