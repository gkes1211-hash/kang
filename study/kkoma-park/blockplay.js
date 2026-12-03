// 🧩 나만의 블록놀이터: 엔트리 "미션 해결하기"처럼 세로 블록을 쌓아 내 캐릭터를 깃발까지 데려간다.
// 단계마다 새 블록이 하나씩 늘어난다 (앞으로 가기 → 돌기 → 뛰어넘기 → 반복하기 → 만약 · 도착할 때까지).
// 힌트는 엔트리처럼 정답 블록 자리를 "?" 로 보여 주고, 누를 때마다 한 칸씩 정답 블록을 드러낸다.
import { drawChar } from './chars.js';
import { beep } from './audio.js';

const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- 블록 ----------
// 바꿀 수 있는 값: 반복 횟수, 만약의 조건
const DEF = {
  fwd: { k: 'move', label: () => '⬆️ 앞으로 가기' },
  left: { k: 'move', label: () => '↩️ 왼쪽으로 돌기' },
  right: { k: 'move', label: () => '↪️ 오른쪽으로 돌기' },
  jump: { k: 'look', label: () => '⤴️ 뛰어넘기' },
  repeat: { k: 'flow', c: true, p: { v: [2, 3, 4, 5, 6, 7, 8, 9] }, def: { v: 2 }, label: (b) => `🔁 ${V(b, 'v')}번 반복하기` },
  until: { k: 'flow', c: true, label: () => '🔁 🚩 도착할 때까지 반복하기' },
  if: { k: 'flow', c: true, els: true, p: { cond: ['앞에 함정이 있다면', '앞에 길이 없다면'] }, def: { cond: '앞에 함정이 있다면' }, label: (b) => `❓ 만약 ${V(b, 'cond')}` },
};
const V = (b, name) => `<b class="bv ed" data-p="${name}">${esc(b[name])}</b>`;
const NAME = { fwd: '앞으로 가기', left: '왼쪽으로 돌기', right: '오른쪽으로 돌기', jump: '뛰어넘기', repeat: '반복하기', until: '도착할 때까지 반복하기', if: '만약' };

// ---------- 길판 ----------
// 칸: '#' 빈 땅(길 없음) · '.' 길 · 'S' 출발 · 'G' 깃발 · 'c' 쿠키 · 'x' 함정 · '?' 실행할 때마다 함정이 생기거나 없어지는 칸
const DIRS = { U: [0, -1], R: [1, 0], D: [0, 1], L: [-1, 0] };
const TURN_L = { U: 'L', L: 'D', D: 'R', R: 'U' }; const TURN_R = { U: 'R', R: 'D', D: 'L', L: 'U' };
function layout(pz, rnd = Math.random) {
  const rows = pz.map.map((r) => r.split(''));
  const qs = []; rows.forEach((r, y) => r.forEach((t, x) => { if (t === '?') qs.push([x, y]); }));
  // 물음표 칸: 함정 반, 길 반 (둘 이상이면 함정과 길이 적어도 하나씩)
  let pick = qs.map(() => rnd() < 0.5);
  if (qs.length >= 2) { if (pick.every(Boolean)) pick[Math.floor(rnd() * qs.length)] = false; if (!pick.some(Boolean)) pick[Math.floor(rnd() * qs.length)] = true; }
  qs.forEach(([x, y], i) => { rows[y][x] = pick[i] ? 'x' : '.'; });
  let start = [0, 0];
  rows.forEach((r, y) => r.forEach((t, x) => { if (t === 'S') start = [x, y]; }));
  return { rows, W: rows[0].length, H: rows.length, start };
}
const tileAt = (L, x, y) => (y < 0 || y >= L.H || x < 0 || x >= L.W ? '#' : L.rows[y][x]);
const road = (t) => t !== '#' && t !== 'x';

// ---------- 실행 (그림 없이 계산만: 테스트와 같이 쓴다) ----------
// 한 걸음씩 { kind, x, y, dir, … } 를 내보낸다. 끝나면 { end: 'goal' | 'fall' | 'off' | 'short' | 'cookie' | 'loop' }
export function* simulate(pz, prog, L) {
  let [x, y] = L.start; let dir = pz.dir || 'R';
  const left = new Set(); L.rows.forEach((r, yy) => r.forEach((t, xx) => { if (t === 'c') left.add(`${xx},${yy}`); }));
  let steps = 0;
  const ahead = (n = 1) => tileAt(L, x + DIRS[dir][0] * n, y + DIRS[dir][1] * n);
  const atGoal = () => tileAt(L, x, y) === 'G' && !left.size;
  function* step(kind) {
    steps += 1; if (steps > 400) { yield { end: 'loop' }; return true; }
    if (kind === 'left' || kind === 'right') { dir = (kind === 'left' ? TURN_L : TURN_R)[dir]; yield { kind, x, y, dir }; return false; }
    const n = kind === 'jump' ? 2 : 1;
    const nx = x + DIRS[dir][0] * n; const ny = y + DIRS[dir][1] * n; const t = tileAt(L, nx, ny);
    if (kind === 'fwd' && t === 'x') { yield { kind: 'fall', x: nx, y: ny, dir }; yield { end: 'fall', x: nx, y: ny }; return true; }
    if (t === '#') { yield { kind: 'off', x: nx, y: ny, dir }; yield { end: 'off', x: nx, y: ny }; return true; }
    if (t === 'x') { yield { kind: 'fall', x: nx, y: ny, dir }; yield { end: 'fall', x: nx, y: ny }; return true; }
    x = nx; y = ny;
    const ate = left.delete(`${x},${y}`);
    yield { kind, x, y, dir, ate };
    if (tileAt(L, x, y) === 'G') { if (!left.size) { yield { end: 'goal', x, y }; return true; } }
    return false;
  }
  function* run(blocks) {
    for (const b of blocks) {
      if (b.t === 'repeat') { for (let i = 0; i < b.v; i++) if (yield* run(b.body)) return true; continue; }
      if (b.t === 'until') { let guard = 0; while (!atGoal()) { if (++guard > 60) { yield { end: 'loop' }; return true; } if (yield* run(b.body)) return true; } continue; }
      if (b.t === 'if') { const ok = b.cond === '앞에 길이 없다면' ? ahead() === '#' : ahead() === 'x'; if (yield* run(ok ? b.body : (b.body2 || []))) return true; continue; }
      if (yield* step(b.t)) return true;
    }
    return false;
  }
  if (yield* run(prog)) return;
  yield { end: tileAt(L, x, y) === 'G' ? 'cookie' : 'short', x, y };
}
export const countBlocks = (list) => list.reduce((n, b) => n + 1 + (b.body ? countBlocks(b.body) : 0) + (b.body2 ? countBlocks(b.body2) : 0), 0);
const usesBlock = (list, t) => list.some((b) => b.t === t || (b.body && usesBlock(b.body, t)) || (b.body2 && usesBlock(b.body2, t)));
// 정답 적기: ['fwd', ['repeat', 3, [...]], ['if', '앞에 함정이 있다면', [...], [...]], ['until', [...]]] → 블록
export function solBlocks(sol) {
  return sol.map((s) => {
    if (typeof s === 'string') return { t: s };
    if (s[0] === 'repeat') return { t: 'repeat', v: s[1], body: solBlocks(s[2]) };
    if (s[0] === 'until') return { t: 'until', body: solBlocks(s[1]) };
    return { t: 'if', cond: s[1], body: solBlocks(s[2]), body2: solBlocks(s[3] || []) };
  });
}

export function makePuzzle(pz, api) {
  const look = api.look || {};
  const card = api.card; card.classList.add('pz-wide', 'pz-make');
  const sol = solBlocks(pz.sol);
  const need = countBlocks(sol);
  const tools = pz.blocks;
  // 미션 글
  const mis = el('div', 'mk-mis', `<b>${esc(pz.stageName)}</b> · ${pz.no}번째 미션<br>${esc(pz.goal)}${pz.max ? `<br><small>🧱 블록을 <b>${pz.max}개</b>까지만 쓸 수 있어요.</small>` : ''}${pz.map.some((r) => r.includes('?')) ? '<br><small>❓ 표시 칸은 실행할 때마다 함정이 생기거나 없어져요!</small>' : ''}`);
  const ws = el('div', 'mk-ws mk-ws2');
  const left = el('div', 'mk-left'); const pal = el('div', 'mk-pal'); const asmBox = el('div', 'mk-asmbox'); const asm = el('div', 'mk-asm');
  const used = el('div', 'mk-used');
  asmBox.append(asm, used);
  const board = el('div', 'mk-board'); const grid = el('div', 'mk-grid'); const actor = el('div', 'mk-actor2'); const cv = el('canvas'); const arrow = el('i', 'mk-dir'); actor.append(cv, arrow); board.append(grid, actor);
  const btns = el('div', 'mk-btns');
  const runB = el('button', 'ok', '▶ 시작하기'); const delB = el('button', 'ghost', '⌫ 하나 빼기'); const clrB = el('button', 'ghost', '🗑️ 모두 지우기');
  for (const b of [runB, delB, clrB]) { b.type = 'button'; btns.append(b); }
  runB.classList.add('wide');
  const hintBox = el('div', 'mk-hint'); hintBox.hidden = true;
  left.append(board, btns, hintBox);
  ws.append(left, pal, asmBox);
  api.body.append(mis, ws);

  // ---------- 길판 그리기 ----------
  let L = layout(pz, () => 0.5); // 미리보기: 물음표 칸은 물음표로
  let cell = 56;
  const ICON = { G: '🚩', c: '🍪', x: '🕳️', '?': '❓' };
  function drawBoard(preview = true) {
    const rows = preview ? pz.map.map((r) => r.split('')) : L.rows;
    const W = rows[0].length; const H = rows.length;
    grid.style.gridTemplateColumns = `repeat(${W}, 1fr)`;
    cell = Math.min(64, Math.floor(Math.min(board.clientWidth || 420, 520) / W));
    grid.style.width = `${cell * W}px`; board.style.paddingTop = `${Math.round(cell * 0.95)}px`; // 위 칸에 선 캐릭터 머리가 잘리지 않게
    grid.innerHTML = '';
    rows.forEach((r, y) => r.forEach((t, x) => { const c = el('i', `t-${t === '?' ? 'q' : t === '#' ? 'none' : t === 'x' ? 'trap' : 'road'}`, ICON[t] || ''); c.dataset.xy = `${x},${y}`; grid.append(c); }));
  }
  const face = { U: 'back', R: 'front', D: 'front', L: 'sideL' };
  const ARROW = { U: '⬆', R: '➡', D: '⬇', L: '⬅' };
  function putActor(x, y, dir, anim = true) {
    const c = drawChar(look, face[dir]);
    if (c) { cv.width = c.width; cv.height = c.height; cv.getContext('2d').drawImage(c, 0, 0); }
    actor.style.transition = anim ? 'left .28s ease, top .28s ease, transform .2s' : 'none';
    actor.style.width = `${cell * 1.05}px`;
    const gx = grid.offsetLeft; const gy = grid.offsetTop;
    actor.style.left = `${gx + (x + 0.5) * cell}px`; actor.style.top = `${gy + (y + 1) * cell}px`;
    arrow.textContent = ARROW[dir];
  }
  function reset() {
    L = layout(pz, () => 0.5); drawBoard(true);
    actor.classList.remove('mk-fall', 'mk-hop'); grid.querySelectorAll('.bad').forEach((c) => c.classList.remove('bad'));
    putActor(L.start[0], L.start[1], pz.dir || 'R', false);
  }

  // ---------- 조립판 ----------
  // path: [[번호, 'body' | 'body2'], …] 로 반복·만약 안의 자리를 가리킨다
  let prog = [];
  let tgt = []; let sel = null;
  const listAt = (path) => { let list = prog; for (const [i, k] of path) { list = list[i]?.[k]; if (!list) return null; } return list; };
  const make = (t) => ({ t, ...(DEF[t].def || {}), ...(DEF[t].c ? { body: [] } : {}), ...(DEF[t].els ? { body2: [] } : {}) });
  function addBlock(t) {
    if (running) return;
    if (pz.max && countBlocks(prog) >= pz.max) { api.say(`🧱 블록은 ${pz.max}개까지만 쓸 수 있어요. 🔁 반복하기로 줄여 봐요!`, 'hint'); return; }
    const list = listAt(tgt) || (tgt = [], prog);
    const b = make(t); list.push(b);
    if (DEF[t].c) tgt = [...tgt, [list.length - 1, 'body']];
    sel = null; beep(620, 0.05, 'square', 0.05); drawAsm();
  }
  function del() {
    if (running) return;
    if (sel) { sel.list.splice(sel.list.indexOf(sel.b), 1); sel = null; tgt = []; drawAsm(); return; }
    const list = listAt(tgt);
    if (list && list.length) list.pop();
    else if (tgt.length) { const [i] = tgt.at(-1); const parent = listAt(tgt.slice(0, -1)); parent.splice(i, 1); tgt = tgt.slice(0, -1); }
    drawAsm();
  }
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function drawAsm() {
    asm.innerHTML = '';
    const col = el('div', 'bp-script mk-script');
    const hat = el('div', 'bp-blk k-ev hat', '▶ 시작하기를 클릭했을 때');
    hat.addEventListener('click', () => { if (running) return; tgt = []; sel = null; drawAsm(); });
    col.append(hat, list(prog, []));
    asm.append(col);
    if (!prog.length) asm.append(el('div', 'bp-tip', '👈 블록을 눌러서 <b>시작하기</b> 아래에 쌓아요.<br>🔁 반복하기·❓ 만약을 누르면 그 <b>안</b>에 쌓여요. 밖으로 나가려면 위의 초록 <b>시작</b> 블록을 눌러요.'));
    const n = countBlocks(prog);
    used.textContent = pz.max ? `🧱 쓴 블록 ${n} / ${pz.max}` : `🧱 쓴 블록 ${n}개`;
    used.classList.toggle('full', !!pz.max && n >= pz.max);
    asm.scrollTop = asm.scrollHeight;
  }
  function list(blocks, at) {
    const box = el('div', 'bp-list');
    blocks.forEach((b, i) => {
      const d = DEF[b.t];
      if (d.c) {
        const inner = [...at, [i, 'body']];
        const c = el('div', `bp-c c-${d.k}`);
        c.append(blk(b, inner, blocks));
        const inWrap = el('div', 'bp-in'); inWrap.append(list(b.body, inner)); c.append(inWrap);
        if (d.els) {
          const inner2 = [...at, [i, 'body2']];
          const e2 = el('div', `bp-blk k-${d.k} bp-else`, '아니면');
          e2.addEventListener('click', () => { if (running) return; tgt = inner2; sel = null; drawAsm(); });
          const in2 = el('div', 'bp-in'); in2.append(list(b.body2, inner2)); c.append(e2, in2);
        }
        c.append(el('div', `bp-foot k-${d.k}`));
        box.append(c);
      } else box.append(blk(b, at, blocks));
    });
    if (same(at, tgt)) box.append(el('div', 'bp-slot', '＋ 다음 블록은 여기에'));
    return box;
  }
  function blk(b, at, owner) {
    const d = DEF[b.t];
    const e = el('div', `bp-blk k-${d.k}${sel && sel.b === b ? ' mk-sel' : ''}`, d.label(b));
    e.addEventListener('click', (ev) => {
      if (running) return;
      const ed = ev.target.closest('.ed');
      if (ed) { editValue(b, ed.dataset.p, ed); return; }
      if (d.c) tgt = at; // 반복·만약을 누르면 그 안에 쌓는다
      sel = { b, list: owner };
      drawAsm();
    });
    return e;
  }
  function editValue(b, name, anchor) {
    card.querySelector('.mk-pop')?.remove();
    const pop = el('div', 'mk-pop');
    for (const o of DEF[b.t].p[name]) { const x = el('button', o === b[name] ? 'on' : '', esc(o)); x.type = 'button'; x.addEventListener('click', () => { b[name] = o; pop.remove(); beep(760, 0.04, 'square', 0.05); drawAsm(); }); pop.append(x); }
    const r = anchor.getBoundingClientRect(); const cr = card.getBoundingClientRect();
    pop.style.left = `${Math.max(4, Math.min(r.left - cr.left, cr.width - 270))}px`; pop.style.top = `${r.bottom - cr.top + card.scrollTop + 4}px`;
    card.append(pop);
    setTimeout(() => document.addEventListener('pointerdown', function off(e) { if (!pop.contains(e.target)) { pop.remove(); document.removeEventListener('pointerdown', off); } }), 0);
  }
  // 블록 꾸러미: 이 미션에서 쓰는 블록만
  pal.append(el('div', 'mk-cat k-move', '블록 꾸러미'));
  for (const t of tools) { const e = el('div', `bp-blk k-${DEF[t].k}`, DEF[t].label(make(t)).replace(/ ed"/g, '"')); e.addEventListener('click', () => addBlock(t)); pal.append(e); }

  // ---------- 힌트: 정답 자리를 ? 로, 누를 때마다 한 칸씩 ----------
  function drawHint() {
    const lv = api.hintLevel();
    if (!lv) return;
    const show = Math.min(need, lv === 1 ? 1 : 1 + (lv - 1) * Math.max(1, Math.ceil(need / 4)));
    let k = 0;
    const g = (blocks) => {
      const box = el('div', 'bp-list');
      for (const b of blocks) {
        const open = k < show; k += 1;
        const d = DEF[b.t];
        const face2 = open ? d.label(b).replace(/ ed"/g, '"') : '?';
        if (d.c) {
          const c = el('div', `bp-c ${open ? `c-${d.k}` : 'c-q'}`); c.append(el('div', `bp-blk ${open ? `k-${d.k}` : 'k-q'}`, face2));
          const inW = el('div', 'bp-in'); inW.append(g(b.body)); c.append(inW);
          if (d.els) { c.append(el('div', `bp-blk ${open ? `k-${d.k}` : 'k-q'} bp-else`, open ? '아니면' : '?')); const in2 = el('div', 'bp-in'); in2.append(g(b.body2)); c.append(in2); }
          c.append(el('div', `bp-foot ${open ? `k-${d.k}` : 'k-q'}`)); box.append(c);
        } else box.append(el('div', `bp-blk ${open ? `k-${d.k}` : 'k-q'}`, face2));
      }
      return box;
    };
    hintBox.innerHTML = `<b>💡 힌트 ${lv}</b> · 모두 <b>${need}개</b>의 블록이 필요해요${show < need ? ' (힌트를 또 누르면 더 보여요)' : ''}`;
    const sc = el('div', 'bp-script'); sc.append(el('div', 'bp-blk k-ev hat', '▶ 시작하기를 클릭했을 때'), g(sol)); hintBox.append(sc);
    if (pz.tip) hintBox.append(el('p', '', esc(pz.tip)));
    hintBox.hidden = false;
  }
  card.querySelector('.pz-icon[aria-label="힌트 보기"]')?.addEventListener('click', () => setTimeout(drawHint, 0));
  api.onHint2 = () => { drawHint(); api.say('💡 회색 ? 블록 자리에 무엇이 올지 생각해 봐요!', 'hint'); };

  // ---------- 실행 ----------
  let running = false; let token = 0;
  const where = (x, y) => (L.H === 1 ? `거리 ${x}` : '그 칸');
  async function run() {
    if (running) return;
    if (!prog.length) { api.say('👉 블록을 먼저 쌓아 봐요!', 'hint'); return; }
    for (const t of pz.need || []) if (!usesBlock(prog, t)) { api.say(`🧩 이 미션은 "${NAME[t]}" 블록을 꼭 써야 해요!`, 'hint'); return; }
    card.querySelector('.mk-pop')?.remove();
    reset();
    L = layout(pz); drawBoard(false); putActor(L.start[0], L.start[1], pz.dir || 'R', false);
    running = true; const my = ++token; runB.disabled = true; card.classList.add('mk-running');
    await sleep(350);
    let end = null;
    for (const s of simulate(pz, prog, L)) {
      if (my !== token) return;
      if (s.end) { end = s; break; }
      if (s.kind === 'fall' || s.kind === 'off') { actor.classList.add(s.kind === 'fall' ? 'mk-fall' : 'mk-hop'); putActor(s.x, s.y, s.dir); grid.querySelector(`[data-xy="${s.x},${s.y}"]`)?.classList.add('bad'); beep(160, 0.25, 'sawtooth', 0.06); await sleep(500); continue; }
      if (s.kind === 'jump') { actor.classList.add('mk-hop'); beep(520, 0.1, 'sine', 0.08); }
      else if (s.kind === 'fwd') beep(400, 0.04, 'square', 0.04); else beep(300, 0.04, 'triangle', 0.05);
      putActor(s.x, s.y, s.dir);
      if (s.ate) { const c = grid.querySelector(`[data-xy="${s.x},${s.y}"]`); if (c) { c.textContent = ''; } beep(880, 0.08, 'square', 0.05); }
      await sleep(s.kind === 'jump' ? 420 : 330);
      actor.classList.remove('mk-hop');
    }
    if (my !== token) return;
    running = false; runB.disabled = false; card.classList.remove('mk-running');
    if (end.end === 'goal') { beep(1046, 0.2, 'triangle', 0.08); api.win(`🧩 ${pz.stageName} ${pz.no}번째 미션 성공! 블록 ${countBlocks(prog)}개를 썼어요.`); card.querySelector('.pz-msg')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return; }
    const why = {
      fall: `${where(end.x, end.y)}은(는) 함정이에요! 함정 앞에서는 "⤴️ 뛰어넘기"를 써요.`,
      off: '길 밖으로 나가 버렸어요. 캐릭터가 보는 방향(화살표)을 확인해 봐요.',
      short: '아직 깃발에 도착하지 못했어요. 블록이 더 필요해요!',
      cookie: '깃발에 왔지만 🍪 쿠키를 다 먹지 못했어요.',
      loop: '끝나지 않고 계속 돌아요. 반복하기 안을 살펴봐요.',
    }[end.end];
    api.wrong(why);
    setTimeout(drawHint, 0);
  }
  runB.addEventListener('click', run);
  delB.addEventListener('click', del);
  clrB.addEventListener('click', () => { if (running) return; prog = []; tgt = []; sel = null; reset(); drawAsm(); });
  api.setCleanup(() => { token += 1; });
  if (/[?&]debug/.test(location.search)) window.__mk = { get prog() { return prog; }, set prog(p) { prog = p; drawAsm(); }, sol, run, pz };
  requestAnimationFrame(() => { reset(); drawAsm(); });
  new ResizeObserver(() => { if (!running) reset(); }).observe(board);
}
