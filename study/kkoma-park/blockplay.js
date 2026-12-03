// 🧩 나만의 블록놀이터: "따라 해봐"
// 내 캐릭터가 먼저 따라 해봐 동작(인사·점프·노래 …)을 보여 주고, 아이는 똑같이 움직이도록 세로 블록을 쌓는다.
// 로봇 공장(길 찾기)과 달리 말하기·표정·소리·기다리기·반복·키·점수·만약·신호 같은 "동작과 이야기" 블록을 배운다.
// 힌트는 엔트리처럼 정답 블록 자리를 회색 ? 로 보여 주고, 누를 때마다 한 칸씩 드러낸다.
import { drawChar } from './chars.js';
import { beep, note } from './audio.js';

const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NOTE_HZ = { 도: 261.63, 레: 293.66, 미: 329.63, 파: 349.23, 솔: 392.0, 라: 440.0, 시: 493.88, '높은 도': 523.25 };
export const SAYS = ['안녕!', '반가워!', '야호!', '도착!', '고마워!', '하나', '둘', '셋', '출발!', '준비', '끝!', '우승!', '노래할게!', '다녀왔어!', '스페이스를 눌러!', '춤 끝!', '노래 시작!'];
export const COLS = 9; // 무대 칸 0 ~ 8

// ---------- 블록 ----------
const NUM = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const DEF = {
  start: { k: 'ev', hat: true, label: () => '▶ 시작하기를 클릭했을 때' },
  key: { k: 'ev', hat: true, label: () => '⌨️ <b class="bv">스페이스</b> 키를 눌렀을 때' },
  recv: { k: 'sig', hat: true, p: { v: ['출발', '박수', '노래'] }, def: { v: '출발' }, label: (b) => `📣 ${V(b, 'v')} 신호를 받았을 때` },
  right: { k: 'move', p: { v: NUM(1, 8) }, def: { v: 1 }, label: (b) => `➡️ 오른쪽으로 ${V(b, 'v')}칸 가기` },
  left: { k: 'move', p: { v: NUM(1, 8) }, def: { v: 1 }, label: (b) => `⬅️ 왼쪽으로 ${V(b, 'v')}칸 가기` },
  jump: { k: 'move', label: () => '⤴️ 점프하기' },
  say: { k: 'look', p: { v: SAYS }, def: { v: '안녕!' }, label: (b) => `💬 ${V(b, 'v')} 말하기` },
  face: { k: 'look', label: () => '😄 표정 바꾸기' },
  sound: { k: 'sound', p: { v: Object.keys(NOTE_HZ) }, def: { v: '도' }, label: (b) => `🎵 ${V(b, 'v')} 소리 내기` },
  wait: { k: 'flow', p: { v: [0.5, 1, 2] }, def: { v: 1 }, label: (b) => `⏱ ${V(b, 'v')}초 기다리기` },
  repeat: { k: 'flow', c: true, p: { v: NUM(2, 10) }, def: { v: 2 }, label: (b) => `🔁 ${V(b, 'v')}번 반복하기` },
  if: { k: 'flow', c: true, p: { l: ['내 위치', '점수'], op: ['=', '≥', '≤'], n: NUM(0, 10) }, def: { l: '내 위치', op: '=', n: 4 }, label: (b) => `❓ 만약 ${V(b, 'l')} ${V(b, 'op')} ${V(b, 'n')} 이라면` },
  set: { k: 'var', p: { v: NUM(0, 10) }, def: { v: 0 }, label: (b) => `🔢 점수를 ${V(b, 'v')}(으)로 정하기` },
  add: { k: 'var', p: { v: NUM(1, 5) }, def: { v: 1 }, label: (b) => `➕ 점수에 ${V(b, 'v')}만큼 더하기` },
  sayv: { k: 'var', label: () => '💬 점수 말하기' },
  send: { k: 'sig', p: { v: ['출발', '박수', '노래'] }, def: { v: '출발' }, label: (b) => `📣 ${V(b, 'v')} 신호 보내기` },
};
const V = (b, name) => `<b class="bv ed" data-p="${name}">${esc(b[name])}</b>`;
const plain = (b) => DEF[b.t].label(b).replace(/ ed"/g, '"');

// ---------- 실행 (계산만: 따라 해봐·내 작품·채점이 같이 쓴다) ----------
// 동작을 하나씩 내보낸다: R/L 한 칸, B 벽에 부딪힘, J 점프, F 표정, S:음, T:말, W:초, P:점수, K 키 누름
// 키 블록이 있으면 시작 블록이 끝난 뒤 스페이스를 pz.keys 번 눌러 본다. 신호는 받는 블록을 그 자리에서 다 하고 돌아온다.
export function* play(scripts, pz) {
  const st = { x: pz.x0 ?? 1, score: 0 };
  let n = 0;
  function* run(blocks, depth = 0) {
    for (const b of blocks) {
      if (++n > 300 || depth > 6) return;
      switch (b.t) {
        case 'right': case 'left': for (let i = 0; i < b.v; i++) { const nx = st.x + (b.t === 'right' ? 1 : -1); if (nx < 0 || nx >= COLS) { yield { e: 'B', x: st.x }; break; } st.x = nx; yield { e: b.t === 'right' ? 'R' : 'L', x: st.x }; } break;
        case 'jump': yield { e: 'J' }; break;
        case 'face': yield { e: 'F' }; break;
        case 'sound': yield { e: `S:${b.v}` }; break;
        case 'say': yield { e: `T:${b.v}` }; break;
        case 'sayv': yield { e: `T:${st.score}` }; break;
        case 'wait': yield { e: `W:${b.v}` }; break;
        case 'set': st.score = b.v; yield { e: `P:${st.score}`, score: st.score }; break;
        case 'add': st.score += b.v; yield { e: `P:${st.score}`, score: st.score }; break;
        case 'repeat': for (let i = 0; i < b.v; i++) yield* run(b.body, depth + 1); break;
        case 'if': { const left = b.l === '점수' ? st.score : st.x; if (b.op === '=' ? left === b.n : b.op === '≥' ? left >= b.n : left <= b.n) yield* run(b.body, depth + 1); break; }
        case 'send': for (const sc of scripts) if (sc.hat.t === 'recv' && sc.hat.v === b.v) yield* run(sc.body, depth + 1); break;
        default: break;
      }
    }
  }
  for (const sc of scripts) if (sc.hat.t === 'start') yield* run(sc.body);
  if (pz.keys) for (let k = 0; k < pz.keys; k++) { yield { e: 'K' }; for (const sc of scripts) if (sc.hat.t === 'key') yield* run(sc.body); }
}
export const trace = (scripts, pz) => [...play(scripts, pz)].map((s) => s.e);
const uses = (list, t) => list.some((b) => b.t === t || (b.body && uses(b.body, t)));
const usesIn = (scripts, t) => scripts.some((s) => s.hat.t === t || uses(s.body, t));
const NAME = { if: '❓ 만약', send: '📣 신호 보내기', recv: '📣 신호를 받았을 때', key: '⌨️ 키를 눌렀을 때', repeat: '🔁 반복하기', add: '➕ 점수에 더하기' };
const count = (list) => list.reduce((n, b) => n + 1 + (b.body ? count(b.body) : 0), 0);
export const countBlocks = (scripts) => scripts.reduce((n, s) => n + 1 + count(s.body), 0);
// 동작 이름 (틀린 곳 알려 줄 때)
const SAYE = (e) => {
  if (!e) return '(끝)';
  if (e === 'R') return '오른쪽으로 한 칸'; if (e === 'L') return '왼쪽으로 한 칸'; if (e === 'B') return '벽에 부딪힘'; if (e === 'J') return '점프'; if (e === 'F') return '표정 바꾸기'; if (e === 'K') return '스페이스 키';
  const [k, v] = [e[0], e.slice(2)];
  return { S: `"${v}" 소리`, T: `"${v}" 말하기`, W: `${v}초 기다리기`, P: `점수 ${v}` }[k] || e;
};

export function makePuzzle(pz, api) {
  const look = api.look || {};
  const card = api.card; card.classList.add('pz-wide', 'pz-make');
  const sol = pz.sol; const want = trace(sol, pz); const need = countBlocks(sol);
  // 미션 글
  const mis = el('div', 'mk-mis', `<b>${esc(pz.stageName)}</b> · ${pz.no}번째 미션<br>👀 <b>따라 해봐!</b> 먼저 보여 주는 동작을 잘 보고 똑같이 움직이게 만들어요! ${esc(pz.goal)}${pz.need ? `<br><small>🧩 꼭 쓸 블록: ${pz.need.map((t) => NAME[t]).join(', ')}</small>` : ''}${pz.max ? `<br><small>🧱 블록을 <b>${pz.max}개</b>까지만 쓸 수 있어요 (시작 블록 포함).</small>` : ''}${pz.keys ? `<br><small>⌨️ 실행하면 스페이스 키를 ${pz.keys}번 눌러 볼게요.</small>` : ''}`);
  const ws = el('div', 'mk-ws mk-ws2');
  const left = el('div', 'mk-left'); const pal = el('div', 'mk-pal'); const asmBox = el('div', 'mk-asmbox'); const asm = el('div', 'mk-asm'); const used = el('div', 'mk-used');
  asmBox.append(asm, used);
  const stage = el('div', 'mk-stage');
  const ground = el('div', 'mk-ground'); for (let i = 0; i < COLS; i++) ground.append(el('i', '', pz.nums ? `<em>${i}</em>` : ''));
  const actor = el('div', 'mk-actor'); const cv = el('canvas'); const bubble = el('div', 'mk-bubble'); bubble.hidden = true; actor.append(bubble, cv);
  const scoreEl = el('div', 'mk-score'); scoreEl.hidden = !want.some((e) => e[0] === 'P') && !pz.blocks.includes('set');
  const keyEl = el('div', 'mk-key', '⌨️ 스페이스'); keyEl.hidden = !pz.keys;
  const tag = el('div', 'mk-tag'); tag.hidden = true;
  stage.append(ground, actor, scoreEl, keyEl, tag);
  const btns = el('div', 'mk-btns');
  const showB = el('button', 'ghost', '👀 따라 해봐 다시 보기'); const runB = el('button', 'ok', '▶ 내 블록 실행'); const delB = el('button', 'ghost', '⌫ 하나 빼기'); const clrB = el('button', 'ghost', '🗑️ 모두 지우기');
  for (const b of [showB, runB, delB, clrB]) { b.type = 'button'; btns.append(b); }
  const hintBox = el('div', 'mk-hint'); hintBox.hidden = true;
  left.append(stage, btns, hintBox);
  ws.append(left, pal, asmBox);
  api.body.append(mis, ws);

  // ---------- 무대 ----------
  const FACES = [look.face | 0, 1, 4, 7, 2, 5].filter((v, i, a) => a.indexOf(v) === i);
  const st = { x: 0, face: 0, flip: false };
  function drawActor() {
    const c = drawChar({ ...look, face: FACES[st.face % FACES.length] }, st.flip ? 'sideL' : 'front');
    if (c) { cv.width = c.width; cv.height = c.height; const g = cv.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.drawImage(c, 0, 0); }
  }
  const place = (anim = true) => { actor.style.transition = anim ? 'left .22s linear, transform .2s' : 'none'; actor.style.left = `${((st.x + 0.5) / COLS) * 100}%`; };
  function resetStage() { st.x = pz.x0 ?? 1; st.face = 0; st.flip = false; bubble.hidden = true; actor.style.transform = ''; scoreEl.textContent = '🔢 점수: 0'; drawActor(); place(false); }
  // 동작 하나를 무대에서 보여 준다
  async function show(s, my) {
    const e = s.e; const k = e[0]; const v = e.slice(2);
    if (k === 'R' || k === 'L') { if (st.flip !== (k === 'L')) { st.flip = k === 'L'; drawActor(); } st.x = s.x; place(); beep(400, 0.03, 'square', 0.03); await sleep(240); return; }
    if (k === 'B') { actor.classList.add('mk-bump'); beep(150, 0.1, 'sawtooth', 0.05); await sleep(300); actor.classList.remove('mk-bump'); return; }
    if (st.flip) { st.flip = false; drawActor(); }
    if (k === 'J') { actor.style.transform = 'translate(-50%, -45%)'; beep(520, 0.1, 'sine', 0.08); await sleep(260); actor.style.transform = ''; await sleep(240); return; }
    if (k === 'F') { st.face += 1; drawActor(); beep(700, 0.05, 'triangle', 0.05); await sleep(320); return; }
    if (k === 'S') { note(NOTE_HZ[v], 0.3, 'triangle', 0.22); actor.classList.add('mk-sing'); await sleep(360); actor.classList.remove('mk-sing'); return; }
    if (k === 'T') { bubble.textContent = v; bubble.hidden = false; await sleep(800); return; }
    if (k === 'W') { const end = Date.now() + Number(v) * 1000; while (Date.now() < end && my === token) await sleep(50); return; }
    if (k === 'P') { scoreEl.textContent = `🔢 점수: ${s.score}`; scoreEl.classList.add('on'); beep(880, 0.05, 'square', 0.05); await sleep(260); scoreEl.classList.remove('on'); return; }
    if (k === 'K') { bubble.hidden = true; keyEl.classList.add('on'); beep(980, 0.05, 'square', 0.05); await sleep(350); keyEl.classList.remove('on'); }
  }
  let token = 0; let busy = false;
  // 내 작품을 실행하는 동안만 조립판을 잠근다 (따라 해봐를 보는 동안에는 블록을 쌓아도 된다)
  async function perform(scripts, label) {
    const mine = !label.startsWith('👀');
    const my = ++token; busy = mine; card.classList.toggle('mk-running', mine); runB.disabled = mine; showB.disabled = true;
    resetStage(); tag.textContent = label; tag.hidden = false; tag.className = `mk-tag ${label.startsWith('👀') ? 'model' : 'mine'}`;
    await sleep(300);
    for (const s of play(scripts, pz)) { if (my !== token) return false; await show(s, my); }
    await sleep(500);
    if (my !== token) return false;
    showB.disabled = false;
    busy = false; card.classList.remove('mk-running'); runB.disabled = false; showB.disabled = false; tag.hidden = true;
    return true;
  }

  // ---------- 조립판 (시작 블록 여러 개 + 반복·만약 안) ----------
  let scripts = [];
  let tgt = null; let sel = null;
  const listAt = (t) => { if (!t || !scripts[t.si]) return null; let list = scripts[t.si].body; for (const i of t.path) list = list[i]?.body; return list || null; };
  const make = (t) => ({ t, ...(DEF[t].def || {}), ...(DEF[t].c ? { body: [] } : {}) });
  function addBlock(t) {
    if (busy) return;
    if (pz.max && countBlocks(scripts) + (scripts.length || DEF[t].hat ? 0 : 1) >= pz.max) { api.say(`🧱 블록은 ${pz.max}개까지만 쓸 수 있어요. 🔁 반복하기로 줄여 봐요!`, 'hint'); return; }
    const d = DEF[t];
    if (d.hat) { scripts.push({ hat: make(t), body: [] }); tgt = { si: scripts.length - 1, path: [] }; }
    else {
      if (!scripts.length) { scripts.push({ hat: make('start'), body: [] }); tgt = { si: 0, path: [] }; }
      if (!listAt(tgt)) tgt = { si: scripts.length - 1, path: [] };
      const list = listAt(tgt); list.push(make(t));
      if (d.c) tgt = { si: tgt.si, path: [...tgt.path, list.length - 1] }; // 반복·만약 안으로
    }
    sel = null; beep(620, 0.05, 'square', 0.05); draw();
  }
  function del() {
    if (busy) return;
    if (sel) { if (sel.hatOf != null) scripts.splice(sel.hatOf, 1); else sel.list.splice(sel.list.indexOf(sel.b), 1); sel = null; tgt = scripts.length ? { si: scripts.length - 1, path: [] } : null; draw(); return; }
    const list = listAt(tgt);
    if (list && list.length) list.pop();
    else if (tgt && tgt.path.length) { const parent = listAt({ si: tgt.si, path: tgt.path.slice(0, -1) }); parent.splice(tgt.path.at(-1), 1); tgt = { si: tgt.si, path: tgt.path.slice(0, -1) }; }
    else if (tgt) { scripts.splice(tgt.si, 1); tgt = scripts.length ? { si: scripts.length - 1, path: [] } : null; }
    draw();
  }
  const same = (a, b) => a && b && a.si === b.si && a.path.join() === b.path.join();
  function draw() {
    asm.innerHTML = '';
    if (!scripts.length) asm.append(el('div', 'bp-tip', '👈 블록을 눌러 쌓아요. 첫 블록을 누르면 ▶ 시작 블록이 저절로 생겨요.<br>블록 안의 <b class="bv">하얀 값</b>을 누르면 바꿀 수 있어요.<br>🔁 반복하기·❓ 만약을 누르면 그 <b>안</b>에 쌓여요. 밖으로 나오려면 그 아래 <b>⬇ 밖에 쌓아요</b> 칸을 눌러요.'));
    scripts.forEach((sc, si) => {
      const col = el('div', 'bp-script mk-script');
      col.append(blk(sc.hat, { si, path: [] }, null, si), list(sc.body, { si, path: [] }));
      asm.append(col);
    });
    const n = countBlocks(scripts);
    used.textContent = pz.max ? `🧱 쓴 블록 ${n} / ${pz.max}` : `🧱 쓴 블록 ${n}개`;
    used.classList.toggle('full', !!pz.max && n >= pz.max);
    asm.scrollTop = asm.scrollHeight;
  }
  function list(blocks, at) {
    const box = el('div', 'bp-list');
    blocks.forEach((b, i) => {
      if (DEF[b.t].c) {
        const inner = { si: at.si, path: [...at.path, i] };
        const c = el('div', `bp-c c-${DEF[b.t].k}`);
        c.append(blk(b, inner, blocks));
        const inWrap = el('div', 'bp-in'); inWrap.append(list(b.body, inner)); const foot = el('div', `bp-foot k-${DEF[b.t].k}`);
        foot.addEventListener('click', () => { if (!busy) { tgt = at; sel = null; draw(); } }); // 반복·만약의 아래 테두리를 누르면 밖으로
        c.append(inWrap, foot);
        box.append(c);
      } else box.append(blk(b, at, blocks));
    });
    if (same(at, tgt)) box.append(el('div', 'bp-slot', '＋ 다음 블록은 여기에'));
    else if (tgt && tgt.si === at.si && tgt.path.length === at.path.length + 1 && tgt.path.join().startsWith(at.path.join())) {
      // 지금 반복·만약 안에 쌓고 있으면, 그 바로 아래에 '밖으로 나가기' 자리를 보여 준다
      const name = blocks[tgt.path.at(-1)]?.t === 'if' ? '❓ 만약' : '🔁 반복하기';
      const out = el('div', 'bp-slot dim mk-out', `⬇ 여기를 누르면 ${name} <b>밖</b>(아래)에 쌓아요`);
      out.addEventListener('click', () => { if (!busy) { tgt = at; sel = null; beep(520, 0.04, 'square', 0.05); draw(); } });
      box.append(out);
    }
    return box;
  }
  function blk(b, at, owner, hatOf = null) {
    const d = DEF[b.t];
    const e = el('div', `bp-blk k-${d.k}${d.hat ? ' hat' : ''}${sel && sel.b === b ? ' mk-sel' : ''}`, d.label(b));
    e.addEventListener('click', (ev) => {
      if (busy) return;
      const ed = ev.target.closest('.ed');
      if (ed) { editValue(b, ed.dataset.p, ed); return; }
      if (d.c || d.hat) tgt = at; // 반복·만약·시작 블록을 누르면 그 안(아래)에 쌓는다
      sel = d.hat ? { b, hatOf } : { b, list: owner };
      draw();
    });
    return e;
  }
  function editValue(b, name, anchor) {
    card.querySelector('.mk-pop')?.remove();
    const pop = el('div', 'mk-pop');
    for (const o of DEF[b.t].p[name]) { const x = el('button', o === b[name] ? 'on' : '', esc(o)); x.type = 'button'; x.addEventListener('click', () => { b[name] = o; pop.remove(); beep(760, 0.04, 'square', 0.05); draw(); }); pop.append(x); }
    const r = anchor.getBoundingClientRect(); const cr = card.getBoundingClientRect();
    pop.style.left = `${Math.max(4, Math.min(r.left - cr.left, cr.width - 290))}px`; pop.style.top = `${r.bottom - cr.top + card.scrollTop + 4}px`;
    card.append(pop);
    setTimeout(() => document.addEventListener('pointerdown', function off(e) { if (!pop.contains(e.target)) { pop.remove(); document.removeEventListener('pointerdown', off); } }), 0);
  }
  // 꾸러미: 이 미션에서 쓰는 블록만
  pal.append(el('div', 'mk-cat k-move', '블록 꾸러미'));
  for (const t of pz.blocks) { const e = el('div', `bp-blk k-${DEF[t].k}${DEF[t].hat ? ' hat' : ''}`, plain(make(t))); e.addEventListener('click', () => addBlock(t)); pal.append(e); }

  // ---------- 힌트: 정답 자리를 ? 로, 누를 때마다 한 칸씩 ----------
  function drawHint() {
    const lv = api.hintLevel();
    if (!lv) return;
    const step = Math.max(1, Math.ceil(need / 4));
    const showN = Math.min(need, 2 + (lv - 1) * step); // 시작 블록 + 첫 블록부터
    let k = 0;
    const g = (blocks) => {
      const box = el('div', 'bp-list');
      for (const b of blocks) {
        const open = k < showN; k += 1; const d = DEF[b.t];
        if (d.c) { const c = el('div', `bp-c ${open ? `c-${d.k}` : 'c-q'}`); c.append(el('div', `bp-blk ${open ? `k-${d.k}` : 'k-q'}`, open ? plain(b) : '?')); const inW = el('div', 'bp-in'); inW.append(g(b.body)); c.append(inW, el('div', `bp-foot ${open ? `k-${d.k}` : 'k-q'}`)); box.append(c); }
        else box.append(el('div', `bp-blk ${open ? `k-${d.k}` : 'k-q'}`, open ? plain(b) : '?'));
      }
      return box;
    };
    hintBox.innerHTML = `<b>💡 힌트 ${lv}</b> · 모두 <b>${need}개</b>의 블록이 필요해요 (시작 블록 포함)${showN < need ? ' · 💡를 또 누르면 더 보여요' : ''}`;
    const wrap = el('div', 'mk-hint-scripts');
    for (const sc of sol) { const col = el('div', 'bp-script'); const open = k < showN; k += 1; col.append(el('div', `bp-blk ${open ? `k-${DEF[sc.hat.t].k}` : 'k-q'} hat`, open ? plain(sc.hat) : '?'), g(sc.body)); wrap.append(col); }
    hintBox.append(wrap);
    if (pz.tip) hintBox.append(el('p', '', esc(pz.tip)));
    hintBox.hidden = false;
  }
  card.querySelector('.pz-icon[aria-label="힌트 보기"]')?.addEventListener('click', () => setTimeout(drawHint, 0));
  api.onHint2 = () => { drawHint(); api.say('💡 회색 ? 블록 자리에 무엇이 올지 👀 따라 해봐를 다시 보며 생각해 봐요!', 'hint'); };

  // ---------- 실행과 채점: 따라 해봐와 동작 순서가 똑같으면 성공 ----------
  async function run() {
    if (busy) return;
    if (!scripts.length) { api.say('👉 블록을 먼저 쌓아 봐요!', 'hint'); return; }
    for (const t of pz.need || []) if (!usesIn(scripts, t)) { api.say(`🧩 이 미션은 "${NAME[t]}" 블록을 꼭 써야 해요!`, 'hint'); return; }
    card.querySelector('.mk-pop')?.remove();
    const got = trace(scripts, pz);
    if (!(await perform(scripts, '▶ 내 작품'))) return;
    let i = 0; while (i < want.length && i < got.length && want[i] === got[i]) i += 1;
    if (i === want.length && i === got.length) { api.win(`🧩 ${pz.stageName} ${pz.no}번째 미션 성공! 따라 해봐와 똑같이 움직였어요!`); card.querySelector('.pz-msg')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return; }
    const good = i ? `👍 처음 동작 ${i}개는 똑같아요! ` : '';
    const why = i >= got.length ? `따라 해봐에서는 ${i + 1}번째로 ${SAYE(want[i])}을(를) 했는데, 내 작품은 거기서 끝났어요.`
      : i >= want.length ? `따라 해봐는 거기서 끝났는데, 내 작품은 ${SAYE(got[i])}을(를) 더 했어요.`
        : `${i + 1}번째 동작이 달라요: 따라 해봐에서는 ${SAYE(want[i])}, 내 작품은 ${SAYE(got[i])}.`;
    api.wrong(good + why);
    setTimeout(drawHint, 0);
  }
  runB.addEventListener('click', run);
  showB.addEventListener('click', () => { if (!busy) perform(sol, '👀 따라 해봐'); });
  delB.addEventListener('click', del);
  clrB.addEventListener('click', () => { if (busy) return; scripts = []; tgt = null; sel = null; resetStage(); draw(); });
  api.setCleanup(() => { token += 1; });
  if (/[?&]debug/.test(location.search)) window.__mk = { get scripts() { return scripts; }, set scripts(s) { scripts = s; draw(); }, sol, run, want };
  resetStage(); draw();
  setTimeout(() => { if (!busy && card.isConnected) perform(sol, '👀 따라 해봐'); }, 700); // 들어오면 따라 해봐를 한 번 보여 준다
}
