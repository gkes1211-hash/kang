// 코딩 방탈출 · 2번 방 「과자 공장」 조건(만약 ~이면) 계산
// 화면과 상관없는 순수 계산이라 tests/run.js 에서도 그대로 써요.
(function (root) {
  // ---------- 과자 나누기 ----------
  // 젤리는 색과 모양이 있어요. 다른 과자(🍫🍬🍪🍭)는 색·모양 규칙에 맞지 않아요.
  const COLOR = { '🔴': '빨강', '🟥': '빨강', '🟡': '노랑', '🟨': '노랑', '🔵': '파랑', '🟦': '파랑', '🟢': '초록', '🟩': '초록' };
  const SHAPE = { '🔴': '동그라미', '🟡': '동그라미', '🔵': '동그라미', '🟢': '동그라미', '🟥': '네모', '🟨': '네모', '🟦': '네모', '🟩': '네모' };
  const ADJ = { 빨강: '빨간', 노랑: '노란', 파랑: '파란', 초록: '초록' };
  // 조건 c: { is:'🍫' } 또는 { color:'빨강' } 또는 { shape:'동그라미' } (여러 개면 모두 맞아야 해요)
  //   3~6학년: { any:[c, c] } 또는 · { all:[c, c] } 그리고 · { not:c } ~가 아니면
  const match = (c, x) => {
    if (c.any) return c.any.some((d) => match(d, x));
    if (c.all) return c.all.every((d) => match(d, x));
    if (c.not) return !match(c.not, x);
    return (c.is == null || c.is === x) && (c.color == null || COLOR[x] === c.color) && (c.shape == null || SHAPE[x] === c.shape);
  };
  // 규칙: { rules:[{c, to}], else:'box' } 위에서부터 처음 맞는 줄을 따라가요
  //   to 와 else 에 규칙이 또 들어가면 「만약 안에 만약」이에요
  const isRule = (v) => !!(v && v.rules);
  const sortOne = (rule, x) => { let to = rule.else; for (let i = 0; i < rule.rules.length; i++) if (match(rule.rules[i].c, x)) { to = rule.rules[i].to; break; } return isRule(to) ? sortOne(to, x) : to; };
  const whichLine = (rule, x) => rule.rules.findIndex((r) => match(r.c, x)); // -1 이면 '아니면'
  // 거쳐 가는 줄 (바깥 규칙부터): [줄 번호, 줄 번호, ...]
  const linePath = (rule, x) => { const i = whichLine(rule, x); const to = i >= 0 ? rule.rules[i].to : rule.else; return [i].concat(isRule(to) ? linePath(to, x) : []); };
  // 규칙에 나오는 담는 곳 모두
  const binsOf = (rule) => { const out = []; const add = (v) => { if (isRule(v)) { v.rules.forEach((r) => add(r.to)); add(v.else); } else if (!out.includes(v)) out.push(v); }; add(rule); return out; };
  // 조건을 글로: 🍫 / 빨간색 / 동그라미 / 빨간 동그라미
  const condWord = (c) => {
    if (c.any) return c.any.map(condWord).join(' 또는 ');
    if (c.all) return c.all.map(condWord).join(' 그리고 ');
    if (c.not) return condWord(c.not);
    if (c.is) return c.is;
    if (c.color && c.shape) return `${ADJ[c.color]} ${c.shape}`;
    if (c.color) return `${ADJ[c.color]}색`;
    return c.shape;
  };

  // ---------- 과자 길 ----------
  // 길: '. 🍬 🕳️ . 🚪' 처럼 칸마다 하나 ('.' 은 빈칸, 🚪 은 문). 반디는 0번 칸에서 출발해요.
  // 담을 과자가 여러 가지면 want 를 ['🍬', '🍫'] 처럼 줘요. 🪨 바위는 걸어서 못 지나가요 (뛰어넘기는 돼요).
  const track = (s, want = null) => {
    const cells = s.trim().split(/\s+/).map((t) => (t === '.' ? '' : t));
    return { cells, door: cells.indexOf('🚪'), want };
  };
  const TREATS = ['🍬', '🍫', '🍪', '🍭'];
  // 조건: 'on:🍬' (지금 칸에 🍬가 있으면), 'ahead:🕳️' (바로 앞 칸이 🕳️ 이면)
  // 3~6학년: 'a|b' 또는 · 'a&b' 그리고 · '!a' ~가 아니면
  const test = (c, cells, pos) => {
    if (c.includes('|')) return c.split('|').some((d) => test(d, cells, pos));
    if (c.includes('&')) return c.split('&').every((d) => test(d, cells, pos));
    if (c[0] === '!') return !test(c.slice(1), cells, pos);
    const i = c.indexOf(':'); const k = c.slice(0, i); const v = c.slice(i + 1);
    if (k === 'on') return cells[pos] === v;
    if (k === 'ahead') return cells[pos + 1] === v;
    return false;
  };
  // 블록: {t:'R'} 앞으로, {t:'P'} 줍기, {t:'HOP'} 뛰어넘기(두 칸), {t:'LOOP', n, body}, {t:'IF', c, body:[..], else:[..] 또는 없음}
  //       {t:'UNTIL', body} 🚪에 닿을 때까지 반복 (3~6학년)
  const count = (prog) => prog.reduce((a, b) => a + 1 + (b.body ? count(b.body) : 0) + (b.else ? count(b.else) : 0), 0);
  const hasIf = (prog) => prog.some((b) => b.t === 'IF' || (b.body && hasIf(b.body)));
  const hasLoop = (prog) => prog.some((b) => b.t === 'LOOP' || b.t === 'UNTIL');
  const hasUntil = (prog) => prog.some((b) => b.t === 'UNTIL' || (b.body && hasUntil(b.body)) || (b.else && hasUntil(b.else)));
  // 만약 안에 만약 (만약의 할 일이나 아니면 쪽에 만약이 또 있어요)
  const hasNestIf = (prog) => prog.some((b) => (b.t === 'IF' && [...b.body, ...(b.else || [])].some((x) => x.t === 'IF')) || (b.body && hasNestIf(b.body)) || (b.else && hasNestIf(b.else)));
  const hasOr = (prog) => prog.some((b) => (b.t === 'IF' && /[|&!]/.test(b.c)) || (b.body && hasOr(b.body)) || (b.else && hasOr(b.else)));
  const wants = (world) => (world.want == null ? [] : [].concat(world.want));
  const clone = (prog) => JSON.parse(JSON.stringify(prog));

  // 반디를 움직여 봐요. 문 칸에 닿으면 바로 멈춰요.
  // 돌려주는 것: { ok, why, pos, basket, steps:[{pos, act, pick}], stepNo, hops }
  //   why: 'hole' 구멍에 빠짐, 'out' 길 밖, 'nopick' 빈 곳에서 줍기, 'short' 문까지 못 감,
  //        'left' 담을 과자가 남음, 'wrong' 다른 과자를 담음, 'long' 너무 오래 걸림
  const run = (world, prog) => {
    const cells = world.cells.slice();
    const last = cells.length - 1;
    let pos = 0; const basket = []; const steps = []; let hops = 0; let n = 0;
    const STOP = {};
    let end = null;
    const fail = (why) => { end = { why }; throw STOP; };
    const act = (a) => {
      n++;
      if (n > 300) fail('long');
      if (a === 'R' || a === 'HOP') {
        const to = pos + (a === 'R' ? 1 : 2);
        if (to > last) fail('out');
        if (cells[to] === '🪨') { steps.push({ pos, act: a, bump: true }); fail('rock'); }
        if (cells[to] === '🕳️') { steps.push({ pos: to, act: a, fall: true }); pos = to; fail('hole'); }
        pos = to; if (a === 'HOP') hops++;
        steps.push({ pos, act: a });
        if (pos === world.door) { end = { why: '' }; throw STOP; }
      } else if (a === 'P') {
        if (!TREATS.includes(cells[pos])) fail('nopick');
        basket.push(cells[pos]); steps.push({ pos, act: a, pick: cells[pos] }); cells[pos] = '';
      } else fail('bad');
    };
    const exec = (list) => list.forEach((b) => {
      if (b.t === 'LOOP') { for (let k = 0; k < b.n; k++) exec(b.body); }
      else if (b.t === 'UNTIL') { // 문에 닿으면 멈춰요. 한 바퀴 돌아도 움직이지 않으면 제자리걸음이에요
        for (let k = 0; ; k++) { const was = n; exec(b.body); if (n === was) fail('stuck'); if (k > 300) fail('long'); }
      }
      else if (b.t === 'IF') { if (test(b.c, cells, pos)) exec(b.body); else if (b.else) exec(b.else); }
      else act(b.t);
    });
    try { exec(prog); } catch (e) { if (e !== STOP) throw e; }
    const out = { pos, basket, steps, stepNo: n, hops, cells };
    if (end && end.why) return { ...out, ok: false, why: end.why };
    if (world.want) {
      const ws = wants(world);
      const wrong = basket.find((x) => !ws.includes(x));
      if (wrong) return { ...out, ok: false, why: 'wrong', wrongItem: wrong };
      const left = cells.filter((x) => ws.includes(x)).length;
      if (left) return { ...out, ok: false, why: 'left', left };
    }
    if (world.door >= 0 && pos !== world.door) return { ...out, ok: false, why: 'short' };
    return { ...out, ok: true, why: '' };
  };

  const Cond = { COLOR, SHAPE, ADJ, match, isRule, sortOne, whichLine, linePath, binsOf, condWord, track, TREATS, test, count, hasIf, hasLoop, hasUntil, hasNestIf, hasOr, wants, clone, run };
  if (typeof module !== 'undefined' && module.exports) module.exports = Cond;
  else root.Cond = Cond;
})(typeof window !== 'undefined' ? window : globalThis);
