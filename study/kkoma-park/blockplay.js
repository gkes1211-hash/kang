// 🧩 나만의 블록놀이터: 엔트리처럼 세로로 블록을 쌓아 내 캐릭터를 움직이는 만들기 미션
// 블록 안의 값(칸 수·말·음·횟수)은 눌러서 바꿀 수 있다. 정답이 하나가 아니고, 미션의 조건만 채우면 통과.
import { drawChar } from './chars.js';
import { beep, note } from './audio.js';

const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NOTE_HZ = { 도: 261.63, 레: 293.66, 미: 329.63, 파: 349.23, 솔: 392.0, 라: 440.0, 시: 493.88, '높은 도': 523.25 };
const COLS = 9; // 무대 칸: 0 ~ 8

// ---------- 블록 ----------
// k: 엔트리 색 갈래, band: 이 학년 묶음부터 꾸러미에 보인다 (0 = 1·2, 1 = 3·4, 2 = 5·6)
// p: 바꿀 수 있는 값 { 이름: 고를 것 목록 | 'text' }
const NUM = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const DEF = {
  start: { k: 'ev', hat: true, band: 0, label: () => '▶ 시작하기를 클릭했을 때' },
  key: { k: 'ev', hat: true, band: 1, label: () => '⌨️ <b class="bv">스페이스</b> 키를 눌렀을 때' },
  recv: { k: 'sig', hat: true, band: 2, p: { v: ['출발', '박수', '노래'] }, def: { v: '출발' }, label: (b) => `📣 ${V(b, 'v')} 신호를 받았을 때` },
  right: { k: 'move', band: 0, p: { v: NUM(1, 8) }, def: { v: 1 }, label: (b) => `➡️ 오른쪽으로 ${V(b, 'v')}칸 움직이기` },
  left: { k: 'move', band: 0, p: { v: NUM(1, 8) }, def: { v: 1 }, label: (b) => `⬅️ 왼쪽으로 ${V(b, 'v')}칸 움직이기` },
  jump: { k: 'move', band: 0, label: () => '⤴️ 점프하기' },
  say: { k: 'look', band: 0, p: { v: 'text' }, def: { v: '안녕!' }, label: (b) => `💬 ${V(b, 'v')} 말하기` },
  face: { k: 'look', band: 0, label: () => '😄 표정 바꾸기' },
  sound: { k: 'sound', band: 0, p: { v: Object.keys(NOTE_HZ) }, def: { v: '도' }, label: (b) => `🎵 ${V(b, 'v')} 소리 내기` },
  wait: { k: 'flow', band: 1, p: { v: [0.5, 1, 2, 3] }, def: { v: 1 }, label: (b) => `⏱ ${V(b, 'v')}초 기다리기` },
  repeat: { k: 'flow', band: 1, c: true, p: { v: NUM(2, 10) }, def: { v: 3 }, label: (b) => `🔁 ${V(b, 'v')}번 반복하기` },
  if: { k: 'flow', band: 2, c: true, p: { l: ['내 위치', '점수'], op: ['≥', '=', '≤'], n: NUM(0, 10) }, def: { l: '내 위치', op: '≥', n: 8 }, label: (b) => `❓ 만약 ${V(b, 'l')} ${V(b, 'op')} ${V(b, 'n')} 이라면` },
  set: { k: 'var', band: 2, p: { v: NUM(0, 10) }, def: { v: 0 }, label: (b) => `🔢 점수를 ${V(b, 'v')}(으)로 정하기` },
  add: { k: 'var', band: 2, p: { v: NUM(1, 5) }, def: { v: 1 }, label: (b) => `➕ 점수에 ${V(b, 'v')}만큼 더하기` },
  sayv: { k: 'var', band: 2, label: () => '💬 점수 말하기' },
  send: { k: 'sig', band: 2, p: { v: ['출발', '박수', '노래'] }, def: { v: '출발' }, label: (b) => `📣 ${V(b, 'v')} 신호 보내기` },
};
const V = (b, name) => `<b class="bv ed" data-p="${name}">${esc(b[name])}</b>`;
const PAL = [['시작', 'ev', ['start', 'key']], ['움직임', 'move', ['right', 'left', 'jump']], ['생김새', 'look', ['say', 'face']], ['소리', 'sound', ['sound']], ['흐름', 'flow', ['wait', 'repeat', 'if']], ['자료', 'var', ['set', 'add', 'sayv']], ['신호', 'sig', ['send', 'recv']]];

// ---------- 미션 조건 ----------
const CHECK = {
  start: (T, P) => P.hat('start'), right2: (T) => T.r >= 2, back: (T) => T.r >= 2 && T.l >= 2, end0: (T) => T.minX === 0, end8: (T) => T.maxX >= COLS - 1,
  say: (T) => T.says >= 1, say3: (T) => T.says >= 3, jump: (T) => T.jumps >= 1, jump2: (T) => T.jumps >= 2, jump3: (T) => T.jumps >= 3, face: (T) => T.faces >= 1,
  sound3: (T) => T.sounds >= 3, sound4: (T) => T.sounds >= 4, repeat: (T) => T.loops >= 1, wait: (T) => T.waits >= 1,
  key: (T) => T.keyRuns >= 1, keyJump: (T) => T.keyJumps >= 1, keyMove: (T) => T.keyMoves >= 1,
  var3: (T) => T.maxScore >= 3, var5: (T) => T.maxScore >= 5, var10: (T) => T.maxScore >= 10, sayv: (T) => T.sayVar >= 1,
  if: (T) => T.ifTrue >= 1, ifSay: (T) => T.ifSay >= 1, send: (T) => T.sends >= 1, recvJump: (T) => T.recvJumps >= 1, recvSound: (T) => T.recvSounds >= 1,
  moveScore: (T) => T.r >= 4 && T.maxScore >= 4,
};

export function makePuzzle(pz, api) {
  const band = pz.band | 0;
  const look = api.look || {};
  const card = api.card; card.classList.add('pz-wide', 'pz-make');
  // 미션
  const mis = el('div', 'mk-mis', '🎯 이렇게 되면 성공! <small>(어떻게 만들어도 괜찮아요)</small><ul></ul>');
  const ws = el('div', 'mk-ws');
  const pal = el('div', 'mk-pal'); const asm = el('div', 'mk-asm'); const right = el('div', 'mk-right');
  const stage = el('div', 'mk-stage');
  const ground = el('div', 'mk-ground'); for (let i = 0; i < COLS; i++) ground.append(el('i', i === COLS - 1 ? 'flag' : '', i === COLS - 1 ? '🚩' : ''));
  const actor = el('div', 'mk-actor'); const cv = el('canvas'); const bubble = el('div', 'mk-bubble'); bubble.hidden = true; actor.append(bubble, cv);
  const scoreEl = el('div', 'mk-score'); scoreEl.hidden = band < 2;
  const keyBtn = el('button', 'mk-key', '⌨️ 스페이스'); keyBtn.type = 'button'; keyBtn.hidden = true;
  stage.append(ground, actor, scoreEl, keyBtn);
  const btns = el('div', 'mk-btns');
  const runB = el('button', 'ok', '▶ 실행'); const stopB = el('button', 'ghost', '⏹ 멈추기'); const delB = el('button', 'ghost', '⌫ 빼기'); const clrB = el('button', 'ghost', '🗑️ 모두 지우기');
  for (const b of [runB, stopB, delB, clrB]) { b.type = 'button'; btns.append(b); }
  right.append(stage, btns);
  ws.append(pal, asm, right);
  api.body.append(mis, ws);

  // ---------- 무대 ----------
  const FACES = [look.face | 0, 1, 4, 7, 2, 5].filter((v, i, a) => a.indexOf(v) === i);
  const st = { x: pz.x0 ?? 1, face: 0, score: 0, flip: false };
  function drawActor() {
    const c = drawChar({ ...look, face: FACES[st.face % FACES.length] }, st.flip ? 'sideL' : 'front');
    if (c) { cv.width = c.width; cv.height = c.height; const g = cv.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.drawImage(c, 0, 0); }
  }
  const place = (anim = true) => { actor.style.transition = anim ? 'left .2s linear, transform .2s' : 'none'; actor.style.left = `${((st.x + 0.5) / COLS) * 100}%`; };
  function resetStage() { st.x = pz.x0 ?? 1; st.face = 0; st.score = 0; st.flip = false; bubble.hidden = true; actor.style.transform = ''; drawActor(); place(false); showScore(); }
  const showScore = () => { scoreEl.textContent = `🔢 점수: ${st.score}`; };

  // ---------- 조립판 ----------
  let scripts = []; // [{ hat, body: [] }]
  let tgt = null; // 블록을 넣을 곳: { si, path: [블록 번호…] } (path 가 가리키는 c 블록의 body)
  let sel = null; // 고른 블록 (빼기)
  const listAt = (t) => { if (!t || !scripts[t.si]) return null; let list = scripts[t.si].body; for (const i of t.path) list = list[i]?.body; return list || null; };
  const make = (t) => ({ t, ...(DEF[t].def || {}), ...(DEF[t].c ? { body: [] } : {}) });
  function addBlock(t) {
    if (running) return;
    const d = DEF[t];
    if (d.hat) { scripts.push({ hat: make(t), body: [] }); tgt = { si: scripts.length - 1, path: [] }; }
    else {
      if (!scripts.length) { scripts.push({ hat: make('start'), body: [] }); tgt = { si: 0, path: [] }; api.say('👆 시작 블록을 먼저 놓았어요.', 'hint'); }
      const list = listAt(tgt) || scripts[scripts.length - 1].body;
      if (!listAt(tgt)) tgt = { si: scripts.length - 1, path: [] };
      const b = make(t); list.push(b);
      if (d.c) tgt = { si: tgt.si, path: [...tgt.path, list.length - 1] }; // 반복·만약 안으로
    }
    sel = null; beep(620, 0.05, 'square', 0.05); draw();
  }
  function del() {
    if (running) return;
    if (sel) { sel.list.splice(sel.list.indexOf(sel.b), 1); if (sel.hatOf != null) scripts.splice(sel.hatOf, 1); sel = null; tgt = scripts.length ? { si: scripts.length - 1, path: [] } : null; draw(); return; }
    const list = listAt(tgt);
    if (list && list.length) list.pop();
    else if (tgt && tgt.path.length) { const parent = listAt({ si: tgt.si, path: tgt.path.slice(0, -1) }); parent.splice(tgt.path.at(-1), 1); tgt = { si: tgt.si, path: tgt.path.slice(0, -1) }; }
    else if (tgt) { scripts.splice(tgt.si, 1); tgt = scripts.length ? { si: scripts.length - 1, path: [] } : null; }
    draw();
  }
  function draw() {
    asm.innerHTML = '';
    if (!scripts.length) asm.append(el('div', 'bp-tip', '👈 왼쪽 블록을 눌러 쌓아요.<br>블록 안의 <b class="bv">하얀 값</b>을 누르면 바꿀 수 있어요.'));
    scripts.forEach((sc, si) => {
      const col = el('div', 'bp-script mk-script');
      const hat = blk(sc.hat, { si, path: [] }, null, si); hat.classList.add('hat'); col.append(hat);
      col.append(list(sc.body, { si, path: [] }));
      asm.append(col);
    });
    asm.scrollTop = asm.scrollHeight;
  }
  const same = (a, b) => a && b && a.si === b.si && a.path.join() === b.path.join();
  function list(blocks, at) {
    const box = el('div', 'bp-list');
    blocks.forEach((b, i) => {
      if (DEF[b.t].c) {
        const inner = { si: at.si, path: [...at.path, i] };
        const c = el('div', `bp-c c-${DEF[b.t].k}`);
        c.append(blk(b, inner, blocks));
        const inWrap = el('div', 'bp-in'); inWrap.append(list(b.body, inner)); c.append(inWrap, el('div', `bp-foot k-${DEF[b.t].k}`));
        box.append(c);
      } else box.append(blk(b, at, blocks));
    });
    if (same(at, tgt)) box.append(el('div', 'bp-slot', '＋ 여기에 쌓여요'));
    return box;
  }
  function blk(b, at, owner, hatOf = null) {
    const d = DEF[b.t];
    const e = el('div', `bp-blk k-${d.k}${sel && sel.b === b ? ' mk-sel' : ''}`, d.label(b));
    e.addEventListener('click', (ev) => {
      if (running) return;
      const ed = ev.target.closest('.ed');
      if (ed) { editValue(b, ed.dataset.p, ed); return; }
      // 반복·만약·시작 블록을 누르면 그 안에 쌓고, 다른 블록을 누르면 "빼기"로 고른다
      if (d.c || d.hat) tgt = at;
      sel = d.hat ? { b, list: [], hatOf } : { b, list: owner };
      if (d.c) sel = { b, list: owner };
      draw();
    });
    return e;
  }
  // 값 바꾸기: 고를 것 목록은 단추로, 말은 글자로
  function editValue(b, name, anchor) {
    const spec = DEF[b.t].p[name];
    if (spec === 'text') {
      const v = window.prompt('어떤 말을 할까요? (20자까지)', b[name]);
      if (v != null && v.trim()) { b[name] = v.trim().slice(0, 20); draw(); }
      return;
    }
    card.querySelector('.mk-pop')?.remove();
    const pop = el('div', 'mk-pop');
    for (const o of spec) { const x = el('button', o === b[name] ? 'on' : '', esc(o)); x.type = 'button'; x.addEventListener('click', () => { b[name] = o; pop.remove(); beep(760, 0.04, 'square', 0.05); draw(); }); pop.append(x); }
    const r = anchor.getBoundingClientRect(); const cr = card.getBoundingClientRect();
    pop.style.left = `${Math.min(r.left - cr.left, cr.width - 260)}px`; pop.style.top = `${r.bottom - cr.top + card.scrollTop + 4}px`;
    card.append(pop);
    setTimeout(() => document.addEventListener('pointerdown', function off(e) { if (!pop.contains(e.target)) { pop.remove(); document.removeEventListener('pointerdown', off); } }), 0);
  }
  // 꾸러미
  for (const [name, k, ids] of PAL) {
    const vis = ids.filter((t) => DEF[t].band <= band);
    if (!vis.length) continue;
    pal.append(el('div', `mk-cat k-${k}`, name));
    for (const t of vis) { const b = make(t); const e = el('div', `bp-blk k-${k}${DEF[t].hat ? ' hat' : ''}`, DEF[t].label(b).replace(/ ed"/g, '"')); e.addEventListener('click', () => addBlock(t)); pal.append(e); }
  }

  // ---------- 실행 ----------
  let running = false; let token = 0; let T = null;
  const P = { hat: (t) => scripts.some((s) => s.hat.t === t) };
  function paintChecks() {
    const ul = mis.querySelector('ul'); ul.innerHTML = '';
    let all = true;
    for (const [id, label] of pz.checks) { const ok = T ? CHECK[id](T, P) : false; all &&= ok; ul.append(el('li', ok ? 'ok' : '', `${ok ? '✅' : '⬜'} ${esc(label)}`)); }
    return all;
  }
  const newTrace = () => ({ r: 0, l: 0, minX: st.x, maxX: st.x, says: 0, jumps: 0, faces: 0, sounds: 0, loops: 0, waits: 0, keyRuns: 0, keyJumps: 0, keyMoves: 0, maxScore: 0, sayVar: 0, ifTrue: 0, ifSay: 0, sends: 0, recvJumps: 0, recvSounds: 0 });
  let won = false;
  const tick = () => { if (!won && paintChecks()) { won = true; setTimeout(() => { stop(); api.win('🧩 미션 성공! 내가 만든 작품이 멋지게 움직였어요!'); card.querySelector('.pz-msg')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 700); } };
  let active = 0; // 지금 돌고 있는 줄기 (시작·키·신호 스크립트)
  const thread = async (blocks, my, via) => { active += 1; try { await exec(blocks, my, via); } finally { active -= 1; } };
  async function exec(blocks, my, via) {
    for (const b of blocks) {
      if (my !== token) return;
      const v = b.v;
      switch (b.t) {
        case 'right': case 'left': {
          st.flip = b.t === 'left'; drawActor();
          for (let i = 0; i < v; i++) {
            if (my !== token) return;
            const nx = st.x + (b.t === 'right' ? 1 : -1);
            if (nx < 0 || nx >= COLS) { actor.classList.add('mk-bump'); setTimeout(() => actor.classList.remove('mk-bump'), 300); beep(150, 0.1, 'sawtooth', 0.05); await sleep(220); break; }
            st.x = nx; place(); T[b.t === 'right' ? 'r' : 'l'] += 1; T.minX = Math.min(T.minX, st.x); T.maxX = Math.max(T.maxX, st.x);
            if (via === 'key') T.keyMoves += 1;
            await sleep(230);
          }
          st.flip = false; drawActor(); break;
        }
        case 'jump': actor.style.transform = 'translate(-50%, -45%)'; beep(520, 0.1, 'sine', 0.08); await sleep(260); actor.style.transform = ''; await sleep(240); T.jumps += 1; if (via === 'key') T.keyJumps += 1; if (via === 'recv') T.recvJumps += 1; break;
        case 'say': bubble.textContent = v; bubble.hidden = false; T.says += 1; if (b._inIf) T.ifSay += 1; await sleep(700); break;
        case 'sayv': bubble.textContent = String(st.score); bubble.hidden = false; T.says += 1; T.sayVar += 1; if (b._inIf) T.ifSay += 1; await sleep(700); break;
        case 'face': st.face += 1; drawActor(); T.faces += 1; await sleep(250); break;
        case 'sound': note(NOTE_HZ[v], 0.3, 'triangle', 0.22); T.sounds += 1; if (via === 'recv') T.recvSounds += 1; await sleep(330); break;
        case 'wait': T.waits += 1; await sleep(v * 1000); break;
        case 'repeat': T.loops += 1; for (let i = 0; i < v; i++) { if (my !== token) return; await exec(b.body, my, via); await sleep(20); } break;
        case 'if': { const left = b.l === '점수' ? st.score : st.x; const ok = b.op === '≥' ? left >= b.n : b.op === '≤' ? left <= b.n : left === b.n; if (ok) { T.ifTrue += 1; b.body.forEach((x) => { x._inIf = true; }); await exec(b.body, my, via); } else await sleep(30); break; }
        case 'set': st.score = v; showScore(); T.maxScore = Math.max(T.maxScore, st.score); await sleep(120); break;
        case 'add': st.score += v; showScore(); T.maxScore = Math.max(T.maxScore, st.score); beep(880, 0.05, 'square', 0.05); await sleep(160); break;
        case 'send': T.sends += 1; for (const sc of scripts) if (sc.hat.t === 'recv' && sc.hat.v === v) thread(sc.body, my, 'recv'); await sleep(60); break;
        default: break;
      }
      tick();
    }
  }
  const onKey = (e) => { if (running && (e.key === ' ' || e.code === 'Space')) { e.preventDefault(); e.stopPropagation(); pressKey(); } };
  function pressKey() {
    if (!running) return;
    keyBtn.classList.add('on'); setTimeout(() => keyBtn.classList.remove('on'), 150);
    const ks = scripts.filter((s) => s.hat.t === 'key');
    if (ks.length) { T.keyRuns += 1; ks.forEach((s) => thread(s.body, token, 'key')); }
  }
  keyBtn.addEventListener('click', pressKey);
  async function run() {
    if (running) return;
    if (!scripts.length) { api.say('👈 블록을 먼저 쌓아 봐요!', 'hint'); return; }
    card.querySelector('.mk-pop')?.remove();
    resetStage(); T = newTrace(); won = false; running = true; const my = ++token;
    runB.disabled = true; card.classList.add('mk-running');
    const hasKey = P.hat('key');
    keyBtn.hidden = !hasKey;
    if (hasKey) api.say('⌨️ 스페이스 키(또는 무대의 ⌨️ 단추)를 눌러 봐요! 다 했으면 ⏹ 멈추기', 'hint');
    window.addEventListener('keydown', onKey, true);
    await Promise.all(scripts.filter((s) => s.hat.t === 'start').map((s) => thread(s.body, my, 'start')));
    // 신호·키로 시작된 줄기까지 다 끝날 때를 기다린다 (키 블록이 있으면 15초 동안 키를 누를 수 있다)
    const until = Date.now() + (hasKey ? 15000 : 20000);
    while (my === token && !won && Date.now() < until && (hasKey || active > 0)) await sleep(100);
    await sleep(300);
    if (my === token) { finishRun(); }
  }
  function finishRun() {
    if (!running) return;
    running = false; runB.disabled = false; card.classList.remove('mk-running'); keyBtn.hidden = true;
    window.removeEventListener('keydown', onKey, true);
    if (!won && !paintChecks()) {
      const miss = pz.checks.filter(([id]) => !CHECK[id](T, P)).map(([, l]) => l);
      api.say(`🙂 잘 움직였어요! 아직 남은 것: ${miss.join(', ')}`, 'hint');
    }
  }
  function stop() { token += 1; finishRun(); }
  runB.addEventListener('click', run);
  stopB.addEventListener('click', () => { if (running) stop(); else resetStage(); });
  delB.addEventListener('click', del);
  clrB.addEventListener('click', () => { if (running) return; scripts = []; tgt = null; sel = null; resetStage(); draw(); });
  api.setCleanup(() => { token += 1; window.removeEventListener('keydown', onKey, true); });
  api.onHint2 = () => api.say(`💡 ${pz.hint2 || pz.hint || '미션의 ⬜ 칸에 적힌 블록을 꾸러미에서 찾아 쌓아 봐요.'}`, 'hint');
  if (/[?&]debug/.test(location.search)) window.__mk = { st, get T() { return T; }, get scripts() { return scripts; }, get running() { return running; } };
  resetStage(); paintChecks(); draw();
}
