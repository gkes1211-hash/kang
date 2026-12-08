// 코딩 방탈출 · 화면과 놀이 흐름
// 이야기: 공장 기계 5대가 멈췄어요. 기계마다 고장 난 곳 3군데를 고치면 장난감이 나오고 문에 불이 하나 켜져요.
// 화면: door(공장 문 · 불 5개) → stageIntro(이번 기계는?) → play(기계 하나 = 고장 3군데) → clear(기계가 움직여요) → end(문 열고 탈출)
(function () {
  const E = window.Engine; const ROOM = window.ROOM; const S = window.Sound;
  const app = document.getElementById('app');
  const STAGES = ROOM.stages;
  const KEY = 'coding-escape-v1';
  const STEP_MS = 430;

  const BLK = { R: ['➡️', '오른쪽'], L: ['⬅️', '왼쪽'], U: ['⬆️', '위'], D: ['⬇️', '아래'], P: ['🤏', '줍기'], CLAP: ['👏', '박수'], JUMP: ['🦘', '점프'], PUT: ['🧸', '넣기'] };
  const ARROW = { R: '→', L: '←', U: '↑', D: '↓', P: '🤏' };
  const ITEM_SFX = { '👏': 'clap', '🥁': 'drum', '🦶': 'stomp' };
  const ACT_SFX = { CLAP: 'clap', JUMP: 'jump', PUT: 'put', P: 'pick' };
  // 받침에 따라 조사 고르기 (자동차를 / 로켓을)
  const hasJong = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 !== 0; };
  const eul = (w) => w + (hasJong(w) ? '을' : '를');
  const iga = (w) => w + (hasJong(w) ? '이' : '가');
  const iya = (w) => w + (hasJong(w) ? '이어야' : '여야');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- 기록 (이 기기에만) ----------
  const load = () => {
    try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && Array.isArray(d.cleared)) return d; } catch (e) { /* 새로 */ }
    return { cleared: [false, false, false, false, false], escaped: false, last: {}, sfx: true };
  };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(rec)); } catch (e) { /* 저장 못 함 */ } };
  const rec = load();
  if (rec.intro == null) rec.intro = rec.cleared.some(Boolean); // 이미 놀던 기기는 안내를 건너뛰어요
  S.on = rec.sfx !== false;
  const nextStage = () => { const i = rec.cleared.indexOf(false); return i < 0 ? -1 : i; };
  const unlocked = (i) => i === 0 || rec.cleared[i - 1];

  // ---------- 상태 ----------
  let st = rec.intro ? { screen: 'door', bubble: '' } : { screen: 'intro', page: 0 };
  let timers = []; let runId = 0;
  const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
  const stop = () => { timers.forEach(clearTimeout); timers = []; runId++; };

  const freshBox = () => ({
    wrong: 0, hintLv: 0, msg: '', kind: '', running: false, solved: false,
    fill: [], prog: [], loopOpen: false, pickFor: -1, chosen: null, guess: null, lights: [], playing: -1,
    botAt: null, lit: [], taken: [],
  });
  const prob = () => st.boxes[st.box];

  // 기계마다 ⭐·⭐⭐·⭐⭐⭐ 에서 하나씩, 지난번에 나온 문제는 되도록 빼고
  const draw = (si) => {
    const last = rec.last[si] || [];
    const out = [1, 2, 3].map((lv) => {
      const all = STAGES[si].problems.filter((p) => p.lv === lv);
      const fresh = all.filter((p) => !last.includes(p.id));
      const pool = fresh.length ? fresh : all;
      return pool[Math.floor(Math.random() * pool.length)];
    });
    rec.last[si] = out.map((p) => p.id); save();
    return out;
  };

  // ---------- 화면 그리기 ----------
  const sfxBtn = () => `<button class="ic-btn" data-act="sfx" aria-label="효과음 ${S.on ? '끄기' : '켜기'}">${S.on ? '🔔' : '🔕'}</button>`;
  const shelf = (newAt = -1) => `<div class="shelf" aria-label="찾은 장난감">${STAGES.map((s, i) => `<span class="slot${rec.cleared[i] ? ' has' : ''}${i === newAt ? ' new' : ''}" title="${esc(s.toyName)}">${rec.cleared[i] ? s.toy : ''}</span>`).join('')}</div>`;

  const doorBubble = () => {
    const nx = nextStage();
    const opened = rec.cleared.filter(Boolean).length;
    return rec.escaped ? '우리가 탈출했어! 기계를 골라 다시 고쳐 봐도 돼.'
      : opened === 0 ? '공장 기계가 모두 멈췄어. 노란 버튼을 눌러 1번 기계부터 고쳐 보자! 기계를 고치면 문에 불이 하나 켜져.'
        : nx < 0 ? '기계를 다 고쳤어! 문에 불이 다 켜졌어. 문을 열러 가자.'
          : `기계 ${5 - opened}대만 더 고치면 나갈 수 있어!`;
  };
  const doorView = () => {
    const nx = nextStage();
    const bubble = st.bubble || doorBubble();
    st.bubbleNow = bubble;
    const locks = STAGES.map((s, i) => {
      const cls = rec.cleared[i] ? 'on' : i === nx ? 'now' : unlocked(i) ? 'open' : 'lock';
      return `<button class="lk ${cls}" data-act="open" data-arg="${i}"><i></i><span><small>${i + 1}번 기계</small>${esc(s.name)}</span></button>`;
    }).join('');
    const cta = nx >= 0 ? `<button class="cta" data-act="open" data-arg="${nx}">🔧 ${nx + 1}번 기계 고치기</button>`
      : rec.escaped ? '' : '<button class="cta" data-act="ending">🚪 문 열기</button>';
    return `<div class="scr door-scr night">
      <header class="bar">
        <div class="rooms"><span class="room now">🏭 1번 방 · ${esc(ROOM.name)}</span><button class="room soon" data-act="soon">🔒 2번 방 · 준비 중</button></div>
        <button class="how-btn" data-act="showIntro">❓ 놀이 방법</button>
        ${sfxBtn()}
      </header>
      <div class="door-stage">
        <div class="buddy">
          <div class="bubble"><span>${esc(bubble)}</span><button class="ic-btn sm" data-act="sayBubble" aria-label="읽어 주기">🔊</button></div>
          ${window.bandi('big')}
        </div>
        <div class="bigdoor${rec.escaped ? ' escaped' : ''}"><div class="locks">${locks}</div></div>
        <div class="cta-wrap">${cta}</div>
      </div>
      <footer class="shelf-row"><span>기계가 만든 장난감</span>${shelf()}</footer>
    </div>`;
  };

  // 줄(벨트) 하나: 묶음 테두리(hint 2), 반짝임(hint 3), 소리 재생 중 표시
  const groupCls = (i, unit, on) => (on && unit ? ` g${Math.floor(i / unit) % 2}${i % unit === 0 ? ' gs' : ''}${i % unit === unit - 1 ? ' ge' : ''}` : '');
  const belt = (row, p, b, opts = {}) => `<div class="belt${opts.small ? ' small' : ''}">${row.map((x, i) => {
    const q = x === '?';
    let face = q ? '❓' : x;
    let cls = 'tile';
    if (q) {
      cls += ' q';
      if (opts.fill) { const k = row.slice(0, i).filter((y) => y === '?').length; if (b.fill[k]) { face = b.fill[k]; cls += ' filled'; } if (opts.badAt === k) cls += ' bad'; }
    }
    cls += groupCls(i, p.unit, b.hintLv >= 2 && !opts.noGroup);
    if (b.playing === i) cls += ' playing';
    if (opts.odd) { if (b.hintLv >= 3 && i === p.ans) cls += ' hl'; return `<button class="${cls}" data-act="odd" data-arg="${i}">${face}</button>`; }
    return `<span class="${cls}">${face}</span>`;
  }).join('')}</div>`;

  const blockChip = (t, extra = '') => `<span class="blk b-${t}${extra}">${BLK[t][0]}<small>${BLK[t][1]}</small></span>`;
  // 읽기만 하는 프로그램 (보기·문제 안)
  const progView = (prog, opts = {}) => `<div class="prog-ro">${prog.map((b, i) => {
    if (b.t === 'LOOP') {
      const n = b.n == null ? (opts.n != null ? opts.n : '❓') : b.n;
      return `<div class="loop ro${opts.hlNum ? ' hl' : ''}"><div class="loop-head">🔁 <b class="num">${n}</b>번 반복</div><div class="loop-body">${b.body.map((x, j) => (opts.fix ? fixChip(x.t, i, j) : blockChip(x.t))).join('')}</div></div>`;
    }
    return opts.fix ? fixChip(b.t, i, -1) : blockChip(b.t);
  }).join('')}</div>`;
  const fixChip = (t, i, j) => {
    const p = prob(); const b = st.b;
    const orig = j < 0 ? p.prog[i].t : p.prog[i].body[j].t;
    const sol = j < 0 ? p.sol[i].t : p.sol[i].body[j].t;
    let cls = t !== orig ? ' changed' : '';
    if (b.hintLv >= 3 && orig !== sol) cls += ' hl';
    return `<button class="blk tap b-${t}${cls}" data-act="fixTap" data-arg="${i}:${j}">${BLK[t][0]}<small>${BLK[t][1]}</small></button>`;
  };

  // 격자 (반디·벽·문·장난감·지나간 길·힌트 화살표)
  const gridView = (g, b, opts = {}) => {
    const walls = new Set(g.walls || []); const toys = new Set(g.toys || []);
    const trail = {};
    if (b.hintLv >= 2 && opts.trail) Object.assign(trail, opts.trail);
    const cells = [];
    for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
      const k = E.key(r, c);
      let cls = 'cell'; let inner = '';
      if (walls.has(k)) cls += ' wall';
      if (g.door && g.door[0] === r && g.door[1] === c) { cls += ' door'; inner = '🚪'; }
      if (toys.has(k)) { cls += ' toy'; inner = `<span class="toy-e">🧸</span>`; if (b.taken.includes(k)) cls += ' taken'; }
      if (b.lit.includes(k)) cls += ' lit';
      if (trail[k]) inner += `<span class="trail">${trail[k]}</span>`;
      if (opts.where) {
        if (b.guess && b.guess[0] === r && b.guess[1] === c) cls += ' guess';
        if (b.hintLv >= 3 && opts.ans[0] === r && opts.ans[1] === c) cls += ' hl';
        cells.push(`<button class="${cls}" data-rc="${k}" data-act="where" data-arg="${k}" aria-label="${r + 1}줄 ${c + 1}칸">${inner}</button>`);
      } else cells.push(`<div class="${cls}" data-rc="${k}">${inner}</div>`);
    }
    const size = `--rows:${g.rows};--cols:${g.cols}`;
    return `<div class="grid-wrap"><div class="grid" style="${size}">${cells.join('')}<div class="bot" style="--r:${(b.botAt || g.start)[0]};--c:${(b.botAt || g.start)[1]}">${window.bandi('mini')}</div></div></div>`;
  };
  // 힌트 2: 정답대로 갈 때 지나가는 칸에 화살표 (또는 반복이 끝나는 칸에 번호)
  const trailOf = (g, prog, mode) => {
    const out = {}; let [r, c] = g.start;
    prog.forEach((blk) => {
      const runs = blk.t === 'LOOP' ? Array.from({ length: blk.n }, () => blk.body.map((x) => x.t)) : [[blk.t]];
      runs.forEach((acts, k) => {
        acts.forEach((a) => {
          const m = E.MOVE[a];
          if (mode === 'arrows' && (m || a === 'P')) out[E.key(r, c)] = (out[E.key(r, c)] && a === 'P') ? out[E.key(r, c)] + '🤏' : ARROW[a];
          if (m) { r += m[0]; c += m[1]; }
        });
        if (mode === 'count' && blk.t === 'LOOP') out[E.key(r, c)] = String(k + 1);
      });
    });
    return out;
  };

  // 블록 편집기 (반복 묶기 · 길 만들기)
  const editor = (p, b) => {
    const used = E.count(b.prog);
    const dots = Array.from({ length: p.limit }, (_, i) => `<i class="${i < used ? 'on' : ''}"></i>`).join('');
    const prog = b.prog.map((blk, i) => {
      if (blk.t === 'LOOP') {
        const open = b.loopOpen && i === b.prog.length - 1;
        const picker = b.pickFor === i ? `<div class="nums">${[2, 3, 4, 5, 6, 7, 8, 9].map((k) => `<button class="n${k === blk.n ? ' sel' : ''}" data-act="setLoopN" data-arg="${i}:${k}">${k}</button>`).join('')}</div>` : '';
        return `<div class="loop${open ? ' open' : ''}"><button class="loop-head" data-act="pickN" data-arg="${i}">🔁 <b class="num">${blk.n}</b>번 반복 <small>숫자 누르기</small></button>${picker}
          <div class="loop-body">${blk.body.map((x) => blockChip(x.t)).join('')}${open && used < p.limit ? '<span class="slot-in">여기에 넣어요</span>' : ''}</div></div>`;
      }
      return blockChip(blk.t);
    }).join('');
    const pal = p.palette.map((t) => (t === 'LOOP'
      ? `<button class="pal b-LOOP" data-act="add" data-arg="LOOP" ${b.running ? 'disabled' : ''}>🔁<small>반복</small></button>`
      : `<button class="pal b-${t}" data-act="add" data-arg="${t}" ${b.running ? 'disabled' : ''}>${BLK[t][0]}<small>${BLK[t][1]}</small></button>`)).join('');
    return `<div class="editor">
      <div class="prog-box"><div class="prog-head"><span>내 블록</span><span class="dots" aria-label="블록 ${used}개 / ${p.limit}개">${dots}<b>${used} / ${p.limit}</b></span></div>
        <div class="prog">${prog || '<span class="empty">아래 블록을 눌러서 넣어요</span>'}</div>
        ${b.loopOpen ? '<button class="close-loop" data-act="closeLoop">✓ 반복 닫기</button>' : ''}
      </div>
      <div class="palette">${pal}<button class="pal undo" data-act="undo" ${b.running ? 'disabled' : ''}>⌫<small>빼기</small></button></div>
      <button class="go" data-act="run" ${b.running ? 'disabled' : ''}>🔦 출발!</button>
    </div>`;
  };

  const choiceFace = (c) => {
    if (c.items && c.items.length === 1) return `<span class="one">${c.items[0]}</span>`;
    if (c.items) return `<span class="mini-belt">${c.items.map((x) => `<span class="mt">${x}</span>`).join('')}</span>`;
    if (c.prog) return progView(c.prog);
    if (c.blocks) return `<span class="strip">${c.blocks.map((t) => blockChip(t)).join('')}</span>`;
    if (c.n != null) return `<span class="big-n">${c.n}<small>번</small></span>`;
    return `<span class="txt">${esc(c.text)}</span>`;
  };

  const bodyView = (p, b) => {
    switch (p.kind) {
      case 'pick': {
        let top = '';
        if (p.listen) {
          top = `<div class="listen"><div class="lamp${b.playing >= 0 ? ' on' : ''}">${b.playing >= 0 && b.hintLv >= 2 ? b.playing + 1 : '👂'}</div>
            <button class="soft-btn" data-act="listen" ${b.playing >= 0 ? 'disabled' : ''}>🔊 들어 보기</button>${progView(p.prog)}</div>`;
        } else if (p.row) {
          top = `<div class="belt-area">${p.rowLabel ? `<span class="belt-label">${esc(p.rowLabel)}</span>` : ''}${belt(p.row, p, b)}${p.sound ? '<button class="soft-btn" data-act="playRow">🔊 들어 보기</button>' : ''}</div>`;
        } else if (p.rowBlocks) {
          top = `<div class="belt-area"><span class="strip big${b.hintLv >= 2 ? ' grouped' : ''}">${p.rowBlocks.map((t, i) => blockChip(t, groupCls(i, p.unit, b.hintLv >= 2))).join('')}</span></div>`;
        }
        const ch = p.choices.map((c, i) => `<button class="choice${b.hintLv >= 3 && i === p.ans ? ' hl' : ''}${b.chosen === i ? (i === p.ans ? ' right' : ' wrong') : ''}" data-act="choose" data-arg="${i}">${choiceFace(c)}</button>`).join('');
        const stack = p.choices.some((c) => c.items && c.items.length > 4);
        return `<div class="col">${top}<div class="choices n${p.choices.length}${stack ? ' stack' : ''}">${ch}</div></div>`;
      }
      case 'fill': {
        const nextIdx = b.fill.length;
        const pal = p.palette.map((x) => `<button class="pal item${b.hintLv >= 3 && p.ans[nextIdx] === x ? ' hl' : ''}" data-act="fillAdd" data-arg="${x}">${x}</button>`).join('');
        const scene = p.scene ? gridView(p.scene, b, {}) : '';
        return `<div class="col">${scene ? `<div class="scene-sm">${scene}</div>` : ''}<div class="belt-area">${belt(p.row, p, b, { fill: true, badAt: b.badAt })}${p.sound ? '<button class="soft-btn" data-act="playRow">🔊 들어 보기</button>' : ''}</div>
          <div class="palette center">${pal}<button class="pal undo" data-act="fillUndo">⌫<small>지우기</small></button></div></div>`;
      }
      case 'odd':
        return `<div class="col"><div class="belt-area">${belt(p.row, p, b, { odd: true })}</div></div>`;
      case 'loopify': {
        const lights = p.target.map((t, i) => blockChip(t, (b.lights[i] ? ' ' + b.lights[i] : '') + groupCls(i, p.unit, b.hintLv >= 2))).join('');
        return `<div class="two"><div class="side"><span class="belt-label">반디가 할 일</span><span class="strip big target">${lights}</span>
          ${b.over ? `<span class="over">+ ${b.over}개 더 했어요</span>` : ''}</div>${editor(p, b)}</div>`;
      }
      case 'build':
        return `<div class="two"><div class="side">${gridView(p.grid, b, { trail: trailOf(p.grid, p.sol, 'arrows') })}</div>${editor(p, b)}</div>`;
      case 'setn': {
        const sol = p.prog.map((x) => (x.t === 'LOOP' ? { ...x, n: p.ans } : x));
        const scene = p.scene.shelf
          ? `<div class="shelf-scene">${Array.from({ length: p.scene.shelf }, (_, i) => `<span class="box${i < (b.filled || 0) ? ' full' : ''}">${i < (b.filled || 0) ? '🧸' : ''}${b.hintLv >= 2 ? `<em>${i + 1}</em>` : ''}</span>`).join('')}${b.spill ? '<span class="spill">🧸</span>' : ''}</div>`
          : gridView(p.scene, b, { trail: trailOf(p.scene, sol, 'count') });
        const nums = p.choices.map((k) => `<button class="choice num-c${b.hintLv >= 3 && k === p.ans ? ' hl' : ''}${b.chosen === k ? (k === p.ans ? ' right' : ' wrong') : ''}" data-act="setn" data-arg="${k}" ${b.running ? 'disabled' : ''}><span class="big-n">${k}<small>번</small></span></button>`).join('');
        return `<div class="two"><div class="side">${scene}</div><div class="side">${progView(p.prog, { n: b.chosen })}<div class="choices n3">${nums}</div></div></div>`;
      }
      case 'where': {
        const first = { t: 'LOOP', n: 1, body: p.prog[0].body };
        return `<div class="two"><div class="side">${gridView(p.scene, b, { where: true, ans: p.ans, trail: trailOf(p.scene, [first], 'arrows') })}</div><div class="side">${progView(p.prog)}<p class="tip">도착할 칸을 눌러요</p></div></div>`;
      }
      case 'fix':
        return `<div class="two"><div class="side">${gridView(p.grid, b, { trail: trailOf(p.grid, p.sol, 'arrows') })}</div>
          <div class="side">${progView(b.prog, { fix: true })}<p class="tip">블록을 누르면 바뀌어요 · 하나만 바꿀 수 있어요</p><button class="go" data-act="runFix" ${b.running ? 'disabled' : ''}>🔦 출발!</button></div></div>`;
      default: return '';
    }
  };

  const playView = () => {
    const s = STAGES[st.stage]; const p = prob(); const b = st.b;
    const boxes = [0, 1, 2].map((i) => `<i class="${i < st.box ? 'done' : i === st.box ? 'now' : ''}">${i < st.box ? '✓' : i + 1}</i>`).join('');
    const msg = b.msg ? `<div class="msg ${b.kind}" role="status">${esc(b.msg)}</div>` : '';
    return `<div class="scr play-scr night">
      <header class="bar">
        <button class="back" data-act="toDoor">← 문으로</button>
        <div class="title"><b>${st.stage + 1}번 기계 · ${esc(s.name)}</b><span class="boxes" aria-label="고장 난 곳 ${st.box + 1} / 3">🔧 ${boxes}</span></div>
        ${sfxBtn()}
      </header>
      <div class="ask">${window.bandi('face')}<p>${esc(p.q)}</p>
        <button class="ic-btn" data-act="sayQ" aria-label="문제 읽어 주기">🔊</button>
        <button class="hint-btn" data-act="hint" ${b.solved ? 'disabled' : ''}>💡 힌트 <small>${b.hintLv} / 3</small></button></div>
      ${msg}
      <main class="body kind-${p.kind}">${bodyView(p, b)}</main>
    </div>`;
  };

  const clearView = () => {
    const s = STAGES[st.stage];
    const last = st.stage === STAGES.length - 1;
    const primary = !last ? `<button class="cta" data-act="open" data-arg="${st.stage + 1}">다음 기계로 →</button>`
      : !rec.escaped ? '<button class="cta" data-act="ending">🚪 문 열기</button>'
        : '<button class="cta" data-act="toDoor">🏭 문으로</button>';
    return `<div class="scr clear-scr night">
      <button class="ic-btn corner" data-act="sayClear" aria-label="읽어 주기">🔊</button>
      <div class="hero"><span class="toy">${s.toy}</span></div>
      <h2>${st.stage + 1}번 기계가 다시 움직여요!</h2>
      <p class="praise">${st.roomHints ? '힌트를 보고 끝까지 해냈어요!' : '힌트 없이 혼자 해냈어요!'}</p>
      <p class="lesson">${esc(s.lesson)}</p>
      <div class="shelf-row center"><span>${esc(iga(s.toyName))} 나왔어요</span>${shelf(st.stage)}</div>
      <div class="actions">${primary}<button class="text-btn" data-act="open" data-arg="${st.stage}">한 번 더 하기</button></div>
    </div>`;
  };

  const endView = () => `<div class="scr end-scr night">
      <div class="light"></div>
      <div class="exit"><div class="leaf l"></div><div class="leaf r"></div><div class="out">${window.bandi('big walk')}<span class="kid">🧒</span></div></div>
      <h2>장난감 공장 탈출!</h2>
      <p class="praise">반디와 함께 기계 5대를 모두 고쳤어요.</p>
      <div class="shelf-row center"><span>찾은 장난감</span>${shelf()}</div>
      <p class="soon-note">2번 방은 준비 중이에요. 곧 열릴 거예요!</p>
      <div class="actions"><button class="cta" data-act="toDoor">🏭 공장 문으로</button></div>
    </div>`;

  // ---------- 처음 안내 (이야기 → 목표 → 기계 고치는 법 → 도와주는 버튼) ----------
  const INTRO = [
    {
      title: '멈춰 버린 장난감 공장',
      say: '안녕! 나는 반디야. 밤에 장난감 공장에 들어왔는데, 기계가 모두 멈추고 불이 꺼지고 문까지 잠겨 버렸어. 우리 같이 기계를 고치고 탈출하자!',
      art: () => `<div class="art art-story">${window.bandi('big')}<span class="big-e stopped" aria-hidden="true">⚙️</span><div class="mini-door shut"><span>🔒</span></div></div>`,
    },
    {
      title: '기계 5대를 고쳐요',
      say: '공장에 멈춘 기계가 5대 있어. 기계를 하나 고칠 때마다 큰 문에 불이 하나씩 켜져. 5대를 다 고치면 문이 열려!',
      art: () => `<div class="art"><div class="mini-door"><div class="mini-locks">${STAGES.map((s, i) => `<i style="--d:${0.4 + i * 0.5}s">${i + 1}</i>`).join('')}</div></div><span class="arrow">→</span><div class="mini-door open"><span>✨</span></div></div>`,
    },
    {
      title: '기계마다 고장 3군데',
      say: '기계마다 고장 난 곳이 3군데 있어. 문제를 하나 풀면 한 군데가 고쳐져. 3군데를 다 고치면 기계가 움직여서 장난감이 나와!',
      art: () => `<div class="art"><span class="boxes3"><span>🔧</span><span>🔧</span><span>🔧</span></span><span class="arrow">→</span><span class="big-e toy-pop">🚗</span></div>`,
    },
    {
      title: '이렇게 도와줄게',
      say: '글을 읽어 주는 버튼과 힌트 버튼이 있어. 틀려도 괜찮아. 다시 해 보면 돼. 자, 기계를 고치러 가자!',
      art: () => `<ul class="helps">
        <li><span class="ic-btn" aria-hidden="true">🔊</span><b>누르면 글을 읽어 줘요</b></li>
        <li><span class="hint-btn" aria-hidden="true">💡 힌트</span><b>막히면 눌러요. 점점 자세해져요</b></li>
        <li><span class="ic-btn ok" aria-hidden="true">🙂</span><b>틀려도 괜찮아요. 다시 해 봐요</b></li></ul>`,
    },
  ];
  const introView = () => {
    const i = st.page; const pg = INTRO[i]; const last = i === INTRO.length - 1;
    return `<div class="scr intro-scr night">
      <header class="bar"><span class="room now">🔦 코딩 방탈출</span><span class="grow"></span>${last ? '' : '<button class="text-btn" data-act="introDone">건너뛰기</button>'}</header>
      <div class="intro-card" data-page="${i}">
        <div class="art-wrap">${pg.art()}</div>
        <h2>${esc(pg.title)}</h2>
        <div class="bubble wide"><span>${esc(pg.say)}</span><button class="ic-btn sm" data-act="sayIntro" aria-label="읽어 주기">🔊</button></div>
      </div>
      <div class="intro-nav">
        ${i ? '<button class="text-btn" data-act="introPrev">← 이전</button>' : '<span></span>'}
        <span class="dots-nav">${INTRO.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</span>
        ${last ? '<button class="cta" data-act="introDone">🔧 고치러 가자!</button>' : '<button class="cta" data-act="introNext">다음 →</button>'}
      </div>
    </div>`;
  };

  // ---------- 기계를 고치기 전: 이번 기계는? ----------
  const stageArt = (i) => {
    const t = (x, q) => `<span class="tile sm${q ? ' q' : ''}">${x}</span>`;
    if (i === 0) return `<div class="belt small">${['🚗', '🧸', '🚗', '🧸'].map((x) => t(x)).join('')}${t('❓', 1)}</div>`;
    if (i === 1) return `<div class="belt small">${['🪀', '🚀', '🪀', '🚀'].map((x) => t(x)).join('')}${t('❓', 1)}${t('❓', 1)}</div>`;
    if (i === 2) return `<div class="art-row"><span class="strip">${['R', 'R', 'R'].map((x) => blockChip(x)).join('')}</span><span class="arrow">→</span>${progView([{ t: 'LOOP', n: 3, body: [{ t: 'R' }] }])}</div>`;
    if (i === 3) return `<div class="art-row">${progView([{ t: 'LOOP', n: null, body: [{ t: 'R' }] }])}<span class="arrow">→</span><span class="big-n">3<small>번</small></span></div>`;
    return `<div class="art-row"><span class="limit-dots">블록 <i class="on"></i><i class="on"></i><i></i> 3개까지</span><span class="arrow">→</span>${progView([{ t: 'LOOP', n: 4, body: [{ t: 'R' }, { t: 'D' }] }])}</div>`;
  };
  const STEPS = {
    pick: ['보고', '눌러서 골라요'],
    blocks: ['블록을 눌러 넣고', '🔁 숫자를 눌러 바꾸고', '🔦 출발!'],
  };
  const stageIntroView = () => {
    const i = st.stage; const s = STAGES[i];
    const steps = i === 2 || i === 4 ? STEPS.blocks : null;
    return `<div class="scr stage-intro night">
      <header class="bar"><button class="back" data-act="toDoor">← 문으로</button><span class="grow"></span>${sfxBtn()}</header>
      <div class="si-main">
        <span class="si-tag">🔧 ${i + 1}번 기계</span>
        <h2>${esc(s.name)}</h2>
        <div class="si-row">${window.bandi('big')}<div class="bubble wide"><span>${esc(s.how)}</span><button class="ic-btn sm" data-act="sayHow" aria-label="읽어 주기">🔊</button></div></div>
        <div class="si-art">${stageArt(i)}</div>
        ${steps ? `<ol class="steps">${steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}
        <p class="si-prize">고장 난 곳 3군데를 고치면 <b>${s.toy} ${esc(s.toyName)}</b>${hasJong(s.toyName) ? '이' : '가'} 나와요</p>
      </div>
      <div class="actions"><button class="cta" data-act="startStage">🔧 고치기 시작</button></div>
    </div>`;
  };

  const render = () => {
    if (st.screen === 'intro') { app.innerHTML = introView(); return; }
    if (st.screen === 'stageIntro') { app.innerHTML = stageIntroView(); return; }
    app.innerHTML = st.screen === 'play' ? playView() : st.screen === 'clear' ? clearView() : st.screen === 'end' ? endView() : doorView();
  };

  // ---------- 기계·고장 흐름 ----------
  const openStage = (i) => {
    if (!unlocked(i)) { st.bubble = '앞 기계를 먼저 고쳐야 해.'; render(); S.say(st.bubble); return; }
    stop(); S.hush();
    st = { screen: 'stageIntro', stage: i, boxes: draw(i), box: 0, roomHints: 0, b: null };
    render(); S.say(`${i + 1}번 기계, ${STAGES[i].name}. ${STAGES[i].how}`);
  };
  const startStage = () => { S.hush(); st.screen = 'play'; startBox(); };
  const startBox = () => {
    const p = prob();
    st.b = freshBox();
    if (p.kind === 'fix') st.b.prog = E.clone(p.prog);
    render(); S.say(p.say);
  };
  const toDoor = () => { stop(); S.hush(); st = { screen: 'door', bubble: '' }; render(); };

  const hintText = (lv) => `💡 힌트 ${lv} · ${prob().hints[lv - 1]}`;
  const fail = (why) => {
    const b = st.b;
    b.wrong++;
    let msg = why;
    if (b.wrong >= 2) { b.hintLv = Math.min(3, b.hintLv + 1); msg += ' ' + hintText(b.hintLv); }
    b.msg = msg; b.kind = 'bad';
    S.play('bump'); render(); S.say(msg);
  };
  const showHint = () => {
    const b = st.b; if (b.solved || b.running) return;
    b.hintLv = Math.min(3, b.hintLv + 1);
    b.msg = hintText(b.hintLv); b.kind = 'hint';
    render(); S.say(b.msg);
  };
  const solve = () => {
    const b = st.b; b.solved = true; b.running = false;
    st.roomHints += b.hintLv;
    b.msg = st.box < 2 ? '딩동댕! 한 군데 고쳤어요.' : '딩동댕! 마지막 고장까지 고쳤어요!'; b.kind = 'ok';
    S.play('ding'); render(); S.say(b.msg);
    later(() => {
      if (st.box < 2) { st.box++; startBox(); return; }
      const first = !rec.cleared[st.stage];
      rec.cleared[st.stage] = true; save();
      st.screen = 'clear'; st.first = first;
      S.play('tada'); render(); sayClear();
    }, 1400);
  };
  const sayClear = () => {
    const s = STAGES[st.stage];
    S.say(`${st.stage + 1}번 기계가 다시 움직여요! ${st.roomHints ? '힌트를 보고 끝까지 해냈어요!' : '힌트 없이 혼자 해냈어요!'} ${iga(s.toyName)} 나왔어요. ${s.lesson}`);
  };

  // ---------- 고르기 · 채우기 · 틀린 칸 ----------
  const choose = (i) => {
    const p = prob(); const b = st.b; if (b.solved || b.running) return;
    b.chosen = i;
    if (i === p.ans) solve(); else fail('아니에요. ' + p.why[i]);
  };
  const fillAdd = (x) => {
    const p = prob(); const b = st.b; if (b.solved) return;
    const need = p.ans.length; if (b.fill.length >= need) return;
    b.fill.push(x); b.badAt = undefined; b.msg = '';
    S.play(ITEM_SFX[x] || 'click', !!ITEM_SFX[x]); render();
    if (b.fill.length === need) {
      const k = b.fill.findIndex((y, j) => y !== p.ans[j]);
      if (k < 0) { solve(); return; }
      b.badAt = k;
      fail(`${k + 1}번째 빈칸이 무늬와 달라요. 다시 채워 봐요.`);
      later(() => { if (!b.solved) { b.fill = b.fill.slice(0, k); b.badAt = undefined; render(); } }, 1200);
    }
  };
  const fillUndo = () => { const b = st.b; if (b.solved || !b.fill.length) return; b.fill.pop(); b.badAt = undefined; S.play('undo'); render(); };
  const odd = (i) => {
    const p = prob(); const b = st.b; if (b.solved) return;
    if (+i === p.ans) solve(); else fail('아니에요. ' + p.why);
  };

  // 소리 줄 들려주기 (손뼉·북·발은 효과음을 꺼도 들려요)
  const playRow = () => {
    const p = prob(); const b = st.b; if (b.playing >= 0) return;
    const row = p.kind === 'fill' ? (() => { let k = 0; return p.row.map((x) => (x === '?' ? (b.fill[k++] || '?') : x)); })() : p.row;
    const id = ++runId;
    row.forEach((x, i) => later(() => { if (runId !== id) return; b.playing = i; if (ITEM_SFX[x]) S.play(ITEM_SFX[x], true); render(); }, i * 520));
    later(() => { if (runId !== id) return; b.playing = -1; render(); }, row.length * 520);
  };
  const listen = () => {
    const p = prob(); const b = st.b; if (b.playing >= 0) return;
    const id = ++runId; S.hush();
    for (let i = 0; i < p.listen.times; i++) later(() => { if (runId !== id) return; b.playing = i; S.play(ITEM_SFX[p.listen.item], true); render(); }, 300 + i * 650);
    later(() => { if (runId !== id) return; b.playing = -1; render(); }, 300 + p.listen.times * 650);
  };

  // ---------- 블록 편집 ----------
  const add = (t) => {
    const p = prob(); const b = st.b; if (b.running || b.solved) return;
    b.pickFor = -1; b.lights = []; b.over = 0;
    if (E.count(b.prog) >= p.limit) { b.msg = `블록은 ${p.limit}개까지만! 반복으로 묶어 봐요.`; b.kind = 'info'; S.play('bump'); render(); return; }
    if (t === 'LOOP') {
      if (b.loopOpen) { b.msg = '반복 안에 반복은 넣지 않아요. 먼저 반복을 닫아요.'; b.kind = 'info'; render(); return; }
      b.prog.push({ t: 'LOOP', n: 2, body: [] }); b.loopOpen = true; b.msg = '반복 안에 넣을 블록을 눌러요. 숫자를 누르면 횟수가 바뀌어요.'; b.kind = 'info';
    } else {
      const last = b.prog[b.prog.length - 1];
      if (last && last.t === 'LOOP' && b.loopOpen) last.body.push({ t }); else b.prog.push({ t });
      b.msg = '';
    }
    S.play('click'); render();
  };
  const undo = () => {
    const b = st.b; if (b.running || b.solved || !b.prog.length) return;
    const last = b.prog[b.prog.length - 1];
    if (last.t === 'LOOP' && b.loopOpen && last.body.length) last.body.pop();
    else if (last.t === 'LOOP' && !b.loopOpen && last.body.length) { b.loopOpen = true; last.body.pop(); }
    else { b.prog.pop(); b.loopOpen = false; }
    b.pickFor = -1; b.lights = []; b.over = 0; b.msg = '';
    S.play('undo'); render();
  };
  const closeLoop = () => {
    const b = st.b; const last = b.prog[b.prog.length - 1];
    if (last && last.t === 'LOOP' && !last.body.length) { b.msg = '반복 안에 블록을 먼저 넣어요.'; b.kind = 'info'; render(); return; }
    b.loopOpen = false; b.msg = ''; S.play('click'); render();
  };
  const pickN = (i) => { const b = st.b; if (b.running || b.solved) return; b.pickFor = b.pickFor === +i ? -1 : +i; render(); };
  const setLoopN = (arg) => { const b = st.b; const [i, k] = arg.split(':').map(Number); if (b.prog[i]) b.prog[i].n = k; b.pickFor = -1; b.lights = []; b.over = 0; S.play('click'); render(); };

  // ---------- 실행 ----------
  const botEl = () => app.querySelector('.grid .bot');
  const moveBot = (r, c, bump) => {
    st.b.botAt = [r, c];
    const el = botEl(); if (!el) return;
    el.style.setProperty('--r', r); el.style.setProperty('--c', c);
    el.classList.toggle('bump', !!bump);
  };
  const lightCell = (r, c) => { const k = E.key(r, c); if (!st.b.lit.includes(k)) st.b.lit.push(k); const el = app.querySelector(`.cell[data-rc="${E.key(r, c)}"]`); if (el) el.classList.add('lit'); };
  const resetGrid = (g, id) => {
    later(() => {
      if (runId !== id || st.b.solved) return;
      st.b.lit = []; st.b.taken = [];
      app.querySelectorAll('.cell.lit').forEach((x) => x.classList.remove('lit'));
      app.querySelectorAll('.cell.taken').forEach((x) => x.classList.remove('taken'));
      moveBot(g.start[0], g.start[1]);
    }, 1500);
  };
  const whyText = (res, g) => {
    if (res.why === 'wall') return `앗! ${res.stepNo}번째 걸음에서 벽에 쿵 부딪혔어요.`;
    if (res.why === 'out') return `앗! ${res.stepNo}번째 걸음에서 공장 밖으로 나가려 했어요.`;
    if (res.why === 'nopick') return `${res.stepNo}번째에서 줍기를 했는데 거기엔 장난감이 없어요.`;
    if (res.why === 'toys') return `장난감 ${res.left}개를 아직 못 주웠어요.`;
    if (res.why === 'short') {
      const dr = g.door[0] - res.at[0]; const dc = g.door[1] - res.at[1];
      const parts = [];
      if (dc) parts.push(`${dc > 0 ? '오른쪽' : '왼쪽'} ${Math.abs(dc)}칸`);
      if (dr) parts.push(`${dr > 0 ? '아래' : '위'} ${Math.abs(dr)}칸`);
      return `반디가 문까지 못 갔어요. ${parts.join(', ')} 더 가야 해요.`;
    }
    return '반디가 길을 잃었어요.';
  };
  // 격자 위에서 움직이기: 한 걸음씩 그리고 끝나면 done(res)
  const animate = (g, acts, done) => {
    const b = st.b; const res = E.simulate(g, acts); const id = ++runId;
    b.running = true; b.msg = ''; b.lights = []; b.lit = []; b.taken = []; b.botAt = null;
    render();
    moveBot(g.start[0], g.start[1]); lightCell(g.start[0], g.start[1]);
    res.steps.forEach((s, i) => later(() => {
      if (runId !== id) return;
      moveBot(s.r, s.c); lightCell(s.r, s.c);
      if (s.pick) { b.taken.push(s.pick); const el = app.querySelector(`.cell[data-rc="${s.pick}"]`); if (el) el.classList.add('taken'); S.play('pick'); }
      else S.play(ACT_SFX[s.act] || 'step');
    }, 250 + i * STEP_MS));
    later(() => {
      if (runId !== id) return;
      if (!res.ok && (res.why === 'wall' || res.why === 'out')) moveBot(res.at[0], res.at[1], true);
      b.running = false;
      done(res, id);
    }, 250 + res.steps.length * STEP_MS + 150);
  };
  const run = () => {
    const p = prob(); const b = st.b; if (b.running || b.solved) return;
    if (!b.prog.length) { b.msg = '블록을 먼저 넣어 줘!'; b.kind = 'info'; render(); return; }
    b.pickFor = -1; b.loopOpen = false;
    const empty = b.prog.find((x) => x.t === 'LOOP' && !x.body.length);
    if (empty) { b.msg = '빈 반복이 있어요. 반복 안에 블록을 넣어요.'; b.kind = 'info'; render(); return; }
    if (p.kind === 'loopify') return runLoopify();
    animate(p.grid, E.expand(b.prog), (res, id) => {
      if (res.ok) { solve(); return; }
      let why = whyText(res, p.grid);
      if (!E.hasLoop(b.prog)) why += ' 반복 블록을 써 볼까요?';
      fail(why); resetGrid(p.grid, id);
    });
  };
  // 반복 묶기: 만든 블록을 풀어 가며 위의 줄과 하나씩 맞춰 봐요
  const runLoopify = () => {
    const p = prob(); const b = st.b; const acts = E.expand(b.prog); const id = ++runId;
    b.running = true; b.msg = ''; b.lights = []; b.over = 0; render();
    const n = Math.max(acts.length, p.target.length);
    let badAt = -1;
    for (let i = 0; i < n; i++) {
      if (i >= acts.length || i >= p.target.length || acts[i] !== p.target[i]) { badAt = i; break; }
    }
    const shown = badAt < 0 ? p.target.length : Math.min(badAt + 1, p.target.length);
    for (let i = 0; i < shown; i++) {
      later(() => {
        if (runId !== id) return;
        b.lights[i] = i === badAt ? 'bad' : 'ok';
        S.play(i === badAt ? 'bump' : (ACT_SFX[acts[i]] || 'step'));
        render();
      }, 250 + i * 380);
    }
    later(() => {
      if (runId !== id) return;
      b.running = false;
      if (badAt < 0) { solve(); return; }
      let why;
      if (badAt >= acts.length) why = `${acts.length}개까지는 똑같아요. ${p.target.length - acts.length}개가 모자라요.`;
      else if (badAt >= p.target.length) { b.over = acts.length - p.target.length; why = `너무 많이 했어요. ${b.over}개를 더 했어요.`; }
      else why = `${badAt + 1}번째가 달라요. ${iya(BLK[p.target[badAt]][1])} 하는데 ${eul(BLK[acts[badAt]][1])} 했어요.`;
      fail(why);
      later(() => { if (runId === id && !b.solved) { b.lights = []; b.over = 0; render(); } }, 1600);
    }, 250 + shown * 380 + 200);
  };
  // 반복 횟수 고르기
  const setn = (k) => {
    const p = prob(); const b = st.b; if (b.running || b.solved) return;
    k = +k; b.chosen = k;
    if (p.scene.shelf) {
      const id = ++runId; b.running = true; b.filled = 0; b.spill = false; b.msg = ''; render();
      for (let i = 0; i < k; i++) later(() => { if (runId !== id) return; if (i < p.scene.shelf) b.filled = i + 1; else b.spill = true; S.play(i < p.scene.shelf ? 'put' : 'bump'); render(); }, 250 + i * 420);
      later(() => {
        if (runId !== id) return;
        b.running = false;
        if (k === p.ans) { solve(); return; }
        fail(k < p.scene.shelf ? `빈 상자가 ${p.scene.shelf - k}개 남았어요.` : `상자가 다 찼는데 ${k - p.scene.shelf}번 더 넣어서 곰 인형이 넘쳤어요.`);
        later(() => { if (runId === id && !b.solved) { b.filled = 0; b.spill = false; b.chosen = null; render(); } }, 1600);
      }, 250 + k * 420 + 200);
      return;
    }
    const prog = p.prog.map((x) => (x.t === 'LOOP' ? { ...x, n: k } : x));
    animate(p.scene, E.expand(prog), (res, id) => {
      if (res.ok) { solve(); return; }
      fail(whyText(res, p.scene) + (res.why === 'short' ? ' 횟수를 늘려 볼까요?' : ' 횟수를 줄여 볼까요?'));
      resetGrid(p.scene, id);
      later(() => { if (runId === id && !b.solved) { b.chosen = null; render(); } }, 1550);
    });
  };
  // 어디에 도착할까: 칸을 고르면 반디가 직접 가 봐요
  const where = (k) => {
    const p = prob(); const b = st.b; if (b.running || b.solved) return;
    b.guess = k.split(',').map(Number);
    S.play('click');
    animate(p.scene, E.expand(p.prog), (res, id) => {
      if (b.guess[0] === p.ans[0] && b.guess[1] === p.ans[1]) { solve(); return; }
      fail(`반디는 ${p.ans[0] + 1}줄 ${p.ans[1] + 1}칸에 섰어요. 고른 칸이 아니에요.`);
      resetGrid(p.scene, id);
      later(() => { if (runId === id && !b.solved) { b.guess = null; render(); } }, 1550);
    });
  };
  // 고장 난 블록 고치기: 누를 때마다 다음 방향으로, 바꾼 블록은 하나만
  const fixTap = (arg) => {
    const p = prob(); const b = st.b; if (b.running || b.solved) return;
    const [i, j] = arg.split(':').map(Number);
    const get = (prog) => (j < 0 ? prog[i] : prog[i].body[j]);
    const cur = get(b.prog); const opts = p.options;
    // 다른 블록을 이미 바꿨으면 그건 원래대로 (원래 프로그램에서 누른 칸만 바꿔요)
    const fresh = E.clone(p.prog);
    const nextT = opts[(opts.indexOf(cur.t) + 1) % opts.length];
    get(fresh).t = nextT;
    b.prog = fresh; b.msg = ''; S.play('click'); render();
  };
  const runFix = () => {
    const p = prob(); const b = st.b; if (b.running || b.solved) return;
    animate(p.grid, E.expand(b.prog), (res, id) => {
      if (res.ok) { solve(); return; }
      fail(whyText(res, p.grid));
      resetGrid(p.grid, id);
    });
  };

  // ---------- 버튼 ----------
  const ACT = {
    sfx: () => { S.on = !S.on; rec.sfx = S.on; save(); if (S.on) S.play('click'); render(); },
    open: (i) => openStage(+i),
    soon: () => { st.bubble = '2번 방은 아직 준비 중이야. 곧 열릴 거야!'; render(); S.say(st.bubble); },
    sayBubble: () => S.say(st.bubbleNow),
    toDoor,
    ending: () => {
      stop(); rec.escaped = true; save();
      st = { screen: 'end' }; render(); S.play('door', true);
      S.say('장난감 공장 탈출! 반디와 함께 기계 다섯 대를 모두 고쳤어요.');
    },
    sayQ: () => S.say(prob().say),
    showIntro: () => { stop(); S.hush(); st = { screen: 'intro', page: 0 }; render(); },
    introNext: () => { st.page = Math.min(INTRO.length - 1, st.page + 1); S.play('click'); render(); S.say(INTRO[st.page].say); },
    introPrev: () => { st.page = Math.max(0, st.page - 1); render(); S.say(INTRO[st.page].say); },
    introDone: () => { rec.intro = true; save(); S.hush(); st = { screen: 'door', bubble: '' }; render(); S.say(doorBubble()); },
    sayIntro: () => S.say(INTRO[st.page].say),
    sayHow: () => { const s = STAGES[st.stage]; S.say(`${st.stage + 1}번 기계, ${s.name}. ${s.how}`); },
    startStage,
    hint: showHint,
    choose: (i) => choose(+i),
    fillAdd, fillUndo, odd, playRow, listen,
    add, undo, closeLoop, pickN, setLoopN, run,
    setn, where, fixTap, runFix,
    sayClear,
  };
  app.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled || !app.contains(el)) return;
    const f = ACT[el.dataset.act]; if (f) f(el.dataset.arg);
  });

  render();
})();
