// 코딩 방탈출 · 화면과 놀이 흐름
// 방: 1번 「장난감 공장」(반복, problems.js) · 2번 「과자 공장」(조건, problems2.js) · 3번 「로봇 공장」(순서와 버그, problems3.js) — 앞 방을 탈출하면 다음 방이 열려요.
// 이야기: 공장 기계 5대가 멈췄어요. 기계마다 고장 난 곳 3군데를 고치면 장난감(과자 · 로봇 부품)이 나오고 문에 불이 하나 켜져요.
// 화면: who(이름·학년 쓰기 · 누가 할까?) → door(공장 문 · 불 5개) → stageIntro(이번 기계는?) → play(기계 하나 = 고장 3군데) → clear(기계가 움직여요) → end(문 열고 탈출)
(function () {
  const E = window.Engine; const C = window.Cond; const S = window.Sound;
  const app = document.getElementById('app');
  const ROOMS = [window.ROOM, window.ROOM2, window.ROOM3];
  if (window.UP1) window.ROOM.up = window.UP1; // 1번 방 3~4학년 · 5~6학년 문제
  if (window.UP2) window.ROOM2.up = window.UP2; // 2번 방 3~4학년 · 5~6학년 문제
  if (window.UP3) window.ROOM3.up = window.UP3; // 3번 방 3~4학년 · 5~6학년 문제
  let room = ROOMS[0]; let STAGES = room.stages;
  const KEY = 'coding-escape-v1';
  const STEP_MS = 430;

  const BLK = { R: ['➡️', '오른쪽'], L: ['⬅️', '왼쪽'], U: ['⬆️', '위'], D: ['⬇️', '아래'], P: ['🤏', '줍기'], CLAP: ['👏', '박수'], JUMP: ['🦘', '점프'], PUT: ['🧸', '넣기'], FN: ['⭐', '내 블록'] };
  const ARROW = { R: '→', L: '←', U: '↑', D: '↓', P: '🤏' };
  const ITEM_SFX = { '👏': 'clap', '🥁': 'drum', '🦶': 'stomp' };
  const ACT_SFX = { CLAP: 'clap', JUMP: 'jump', PUT: 'put', P: 'pick' };
  // 받침에 따라 조사 고르기 (자동차를 / 로켓을)
  const hasJong = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 !== 0; };
  const eul = (w) => w + (hasJong(w) ? '을' : '를');
  const iga = (w) => w + (hasJong(w) ? '이' : '가');
  const iya = (w) => w + (hasJong(w) ? '이어야' : '여야');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- 아이들 (이 기기에만) ----------
  // coding-escape-players: { list:[{ id, name, grade }], cur(지금 아이 id), dev:{ sfx, voice, rate, pitch } (기기 설정) }
  // 아이마다 기록 한 칸: p1 은 예전 기록 칸(coding-escape-v1) 그대로, 다른 아이는 coding-escape-v1:p2 …
  const PKEY = 'coding-escape-players';
  const recKey = (id) => (id === 'p1' ? KEY : `${KEY}:${id}`);
  const players = (() => {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(PKEY)); } catch (e) { /* 새로 */ }
    if (!d || !Array.isArray(d.list)) {
      let old = {}; try { old = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* 없음 */ }
      d = { list: [], cur: null, dev: { sfx: old.sfx, voice: old.voice, rate: old.rate, pitch: old.pitch } };
    }
    if (!d.dev) d.dev = {};
    return d;
  })();
  const dev = players.dev;
  const savePlayers = () => { try { localStorage.setItem(PKEY, JSON.stringify(players)); } catch (e) { /* 저장 못 함 */ } };
  const me = () => players.list.find((x) => x.id === players.cur) || null;
  // 반디가 부르는 이름: 세 글자 한글 이름은 성을 빼고 (김민준 → 민준아, 지우 → 지우야)
  const callName = () => {
    const p = me(); if (!p) return '';
    const n = /^[가-힣]{3}$/.test(p.name) ? p.name.slice(1) : p.name;
    return /[가-힣]$/.test(n) ? n + (hasJong(n) ? '아' : '야') : n;
  };
  const hi = (t) => (me() ? `${callName()}, ${t}` : t);

  // ---------- 기록 (아이마다) ----------
  // { rooms: { 방 id: { cleared:[5], escaped, last } }, room(지금 방), intro, seen:{방 id: 안내 봤음} }
  const blankRoom = () => ({ cleared: [false, false, false, false, false], escaped: false, last: {} });
  const load = (id) => {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(recKey(id))); } catch (e) { /* 새로 */ }
    if (!d || typeof d !== 'object') d = {};
    if (!d.rooms) { // 예전 기록(방이 하나뿐일 때)을 1번 방으로 옮겨요
      d.rooms = {};
      if (Array.isArray(d.cleared)) d.rooms[ROOMS[0].id] = { cleared: d.cleared, escaped: !!d.escaped, last: d.last || {} };
      delete d.cleared; delete d.escaped; delete d.last;
    }
    ROOMS.forEach((r) => { if (!d.rooms[r.id]) d.rooms[r.id] = blankRoom(); });
    if (!d.seen) d.seen = {};
    if (d.intro == null) d.intro = d.rooms[ROOMS[0].id].cleared.some(Boolean); // 이미 놀던 기록은 안내를 건너뛰어요
    delete d.sfx; delete d.voice; delete d.rate; delete d.pitch; // 기기 설정으로 옮겼어요
    return d;
  };
  const save = () => { savePlayers(); if (!players.cur) return; try { localStorage.setItem(recKey(players.cur), JSON.stringify(rec)); } catch (e) { /* 저장 못 함 */ } };
  let rec = load(players.cur || 'none');
  S.on = dev.sfx !== false;
  // 읽어 주기: 말풍선 옆 🔊 를 누르면 꺼지고(🔇) 다시 누르면 켜져요. 꺼 두면 저절로 읽지 않아요 (수업 시간에 조용히)
  const say = (t) => { if (dev.voice !== false) S.say(t); };
  // 읽는 빠르기·높낮이 (⚙️ 읽기 설정)
  const RATE = { slow: ['🐢 천천히', 0.75], mid: ['보통', 0.92], fast: ['🐇 빠르게', 1.12] };
  const PITCH = { low: ['낮게', 0.8], mid: ['보통', 1.1], high: ['높게', 1.4] };
  const applyVoice = () => { S.rate = (RATE[dev.rate] || RATE.mid)[1]; S.pitch = (PITCH[dev.pitch] || PITCH.mid)[1]; };
  applyVoice();
  const roomOpen = (i) => i === 0 || rec.rooms[ROOMS[i - 1].id].escaped;
  let rr; // 지금 방의 기록
  const setRoom = (i) => { room = ROOMS[i]; STAGES = room.stages; rr = rec.rooms[room.id]; rec.room = i; save(); };
  const pickRoom = () => setRoom(rec.room > 0 && rec.room < ROOMS.length && roomOpen(rec.room) ? rec.room : 0);
  pickRoom();
  const roomNo = () => ROOMS.indexOf(room);
  // 학년 단계: 1~2학년 1 · 3~4학년 2 · 5~6학년 3. 방에 그 단계 문제가 있으면 그걸 써요.
  const band = () => { const g = me() ? me().grade : 1; return g >= 5 ? 3 : g >= 3 ? 2 : 1; };
  const upBand = () => (room.up && room.up[band()] ? band() : 1);
  const stageOf = (i) => (upBand() > 1 ? { ...STAGES[i], ...room.up[band()][i] } : STAGES[i]);
  const BAND_NAME = { 2: '3~4학년', 3: '5~6학년' };
  const nextStage = () => { const i = rr.cleared.indexOf(false); return i < 0 ? -1 : i; };
  const unlocked = (i) => i === 0 || rr.cleared[i - 1];

  // ---------- 상태 ----------
  const firstScreen = () => (rec.intro && (!roomNo() || rec.seen[room.id]) ? { screen: 'door', bubble: '' } : { screen: 'intro', page: 0 });
  // 처음(아이가 없음) → 이름 쓰기, 여러 아이 → 누가 할까?, 한 아이 → 바로
  let st = !players.list.length ? { screen: 'who', edit: 'new' } : players.list.length > 1 || !me() ? { screen: 'who' } : firstScreen();
  let timers = []; let runId = 0;
  const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
  const stop = () => { timers.forEach(clearTimeout); timers = []; runId++; };

  const freshBox = () => ({
    wrong: 0, hintLv: 0, msg: '', kind: '', running: false, solved: false,
    fill: [], prog: [], loopOpen: false, pickFor: -1, chosen: null, guess: null, lights: [], playing: -1,
    botAt: null, lit: [], taken: [],
    si: 0, placed: {}, slotPick: null, tpos: 0, basket: [], tlit: [], fall: false,
    seq: [], cards: null, sel: null, del: -1, depth: 0, gi: null, gres: null, wi: null, wres: null,
  });
  const prob = () => st.boxes[st.box];

  // 기계마다 ⭐·⭐⭐·⭐⭐⭐ 에서 하나씩, 지난번에 나온 문제는 되도록 빼고
  const draw = (si) => {
    const last = rr.last[si] || [];
    const out = [1, 2, 3].map((lv) => {
      const all = stageOf(si).problems.filter((p) => p.lv === lv);
      const fresh = all.filter((p) => !last.includes(p.id));
      const pool = fresh.length ? fresh : all;
      return pool[Math.floor(Math.random() * pool.length)];
    });
    rr.last[si] = out.map((p) => p.id); save();
    return out;
  };

  // ---------- 화면 그리기 ----------
  // 말풍선 옆 스피커: 켜져 있으면 🔊 (누르면 끄기), 꺼져 있으면 🔇 (누르면 켜고 읽기)
  const spk = (act, cls = 'sm') => { const on = dev.voice !== false; return `<button class="ic-btn ${cls} spk${on ? '' : ' off'}" data-act="${act}" aria-label="읽어 주기 ${on ? '끄기' : '켜기'}" aria-pressed="${on}">${on ? '🔊' : '🔇'}</button>`; };
  const sfxBtn = () => `<button class="ic-btn" data-act="sfx" aria-label="효과음 ${S.on ? '끄기' : '켜기'}">${S.on ? '🔔' : '🔕'}</button>`;
  const shelf = (newAt = -1) => `<div class="shelf" aria-label="찾은 장난감">${STAGES.map((s, i) => `<span class="slot${rr.cleared[i] ? ' has' : ''}${i === newAt ? ' new' : ''}" title="${esc(s.toyName)}">${rr.cleared[i] ? s.toy : ''}</span>`).join('')}</div>`;

  const doorBubble = () => {
    const nx = nextStage();
    const opened = rr.cleared.filter(Boolean).length;
    return rr.escaped ? hi('우리가 탈출했어! 기계를 골라 다시 고쳐 봐도 돼.')
      : opened === 0 ? hi('') + '공장 기계가 모두 멈췄어. 노란 버튼을 눌러 1번 기계부터 고쳐 보자! 기계를 고치면 문에 불이 하나 켜져.'
        : nx < 0 ? '기계를 다 고쳤어! 문에 불이 다 켜졌어. 문을 열러 가자.'
          : `기계 ${5 - opened}대만 더 고치면 나갈 수 있어!`;
  };
  const voicePanel = () => {
    const row = (key, list, cur) => Object.keys(list).map((k) => `<button class="opt-chip${(cur || 'mid') === k ? ' sel' : ''}" data-act="setVoice" data-arg="${key}:${k}" aria-pressed="${(cur || 'mid') === k}">${list[k][0]}</button>`).join('');
    const on = dev.voice !== false;
    return `<div class="panel-back" data-act="voiceClose"></div><div class="panel" role="dialog" aria-label="읽기 설정">
      <h3>⚙️ 읽기 설정</h3>
      <div class="set-row"><b>읽어 주기</b><div class="chips"><button class="opt-chip${on ? ' sel' : ''}" data-act="setVoice" data-arg="voice:on">🔊 켬</button><button class="opt-chip${on ? '' : ' sel'}" data-act="setVoice" data-arg="voice:off">🔇 끔</button></div></div>
      <div class="set-row"><b>빠르기</b><div class="chips">${row('rate', RATE, dev.rate)}</div></div>
      <div class="set-row"><b>높낮이</b><div class="chips">${row('pitch', PITCH, dev.pitch)}</div></div>
      <div class="panel-act"><button class="soft-btn" data-act="voiceTry">▶ 들어 보기</button><button class="cta" data-act="voiceClose">다 됐어요</button></div>
    </div>`;
  };
  const doorView = () => {
    const nx = nextStage();
    const bubble = st.bubble || doorBubble();
    st.bubbleNow = bubble;
    const locks = STAGES.map((s, i) => {
      const cls = rr.cleared[i] ? 'on' : i === nx ? 'now' : unlocked(i) ? 'open' : 'lock';
      return `<button class="lk ${cls}" data-act="open" data-arg="${i}"><i></i><span><small>${i + 1}번 기계</small>${esc(s.name)}</span></button>`;
    }).join('');
    const cta = nx >= 0 ? `<button class="cta" data-act="open" data-arg="${nx}">🔧 ${nx + 1}번 기계 고치기</button>`
      : rr.escaped ? '' : '<button class="cta" data-act="ending">🚪 문 열기</button>';
    return `<div class="scr door-scr night">
      <header class="bar">
        <div class="rooms">${ROOMS.map((r, i) => (r === room ? `<span class="room now">${r.icon || '🏭'} ${i + 1}번 방 · ${esc(r.name)}</span>`
    : `<button class="room${roomOpen(i) ? '' : ' soon'}" data-act="room" data-arg="${i}" aria-label="${i + 1}번 방 ${esc(r.name)}">${roomOpen(i) ? r.icon || '🏭' : '🔒'} ${i + 1}번 방<span class="rn"> · ${esc(r.name)}</span></button>`)).join('')}</div>
        ${me() ? `<button class="how-btn who-btn" data-act="who" aria-label="다른 친구로 바꾸기">👤 ${esc(me().name)} <small>${me().grade}학년</small></button>` : ''}
        <button class="how-btn" data-act="voiceSet">⚙️ 읽기 설정</button>
        <button class="how-btn" data-act="showIntro">❓ 놀이 방법</button>
        ${sfxBtn()}
      </header>
      <div class="door-stage">
        <div class="buddy">
          <div class="bubble"><span>${esc(bubble)}</span>${spk('sayBubble')}</div>
          ${window.bandi('big')}
        </div>
        <div class="bigdoor${rr.escaped ? ' escaped' : ''}"><div class="locks">${locks}</div></div>
        <div class="cta-wrap">${cta}</div>
      </div>
      <footer class="shelf-row"><span>기계가 만든 ${room.thing || '장난감'}</span>${shelf()}</footer>
      ${st.panel ? voicePanel() : ''}
    </div>`;
  };

  // 줄(벨트) 하나: 묶음 테두리(hint 2), 반짝임(hint 3), 소리 재생 중 표시
  const groupCls = (i, unit, on) => (on && unit ? ` g${Math.floor(i / unit) % 2}${i % unit === 0 ? ' gs' : ''}${i % unit === unit - 1 ? ' ge' : ''}` : '');
  const grpCls = (i, p, on) => {
    if (!on) return '';
    if (!p.groups) return groupCls(i, p.unit, on);
    let s0 = 0;
    for (let g = 0; g < p.groups.length; g++) { const e = s0 + p.groups[g]; if (i < e) return ` g${g % 2}${i === s0 ? ' gs' : ''}${i === e - 1 ? ' ge' : ''}`; s0 = e; }
    return '';
  };
  const belt = (row, p, b, opts = {}) => `<div class="belt${opts.small ? ' small' : ''}">${row.map((x, i) => {
    const q = x === '?';
    let face = q ? '❓' : x;
    let cls = 'tile';
    if (q) {
      cls += ' q';
      if (opts.fill) { const k = row.slice(0, i).filter((y) => y === '?').length; if (b.fill[k]) { face = b.fill[k]; cls += ' filled'; } if (opts.badAt === k) cls += ' bad'; }
    }
    cls += grpCls(i, p, b.hintLv >= 2 && !opts.noGroup);
    if (b.playing === i) cls += ' playing';
    if (opts.odd) { if (b.hintLv >= 3 && i === p.ans) cls += ' hl'; return `<button class="${cls}" data-act="odd" data-arg="${i}">${face}</button>`; }
    return `<span class="${cls}">${face}</span>`;
  }).join('')}</div>`;

  const blkName = (t) => (t === 'R' && room === ROOMS[1] ? '앞으로' : BLK[t][1]); // 2번 방 과자 길에서는 오른쪽 = 앞으로
  const blockChip = (t, extra = '') => `<span class="blk b-${t}${extra}">${BLK[t][0]}<small>${blkName(t)}</small></span>`;
  // 읽기만 하는 프로그램 (보기·문제 안). 반복 안에 반복, 문까지 반복도 그려요.
  const loopHead = (b, n) => (b.t === 'UNTIL' ? '🔁 <b class="num door-n">🚪</b>에 닿을 때까지' : `🔁 <b class="num">${n}</b>번 반복`);
  const progItems = (prog, opts, pre) => prog.map((b, i) => {
    const path = pre ? `${pre}.${i}` : String(i);
    if (E.isLoop(b)) {
      const n = b.n == null ? (opts.n != null ? opts.n : '❓') : b.n;
      const head = opts.fix && prob().nOpts && b.t === 'LOOP' ? fixHead(b, path) : loopHead(b, n);
      return `<div class="loop ro${b.t === 'UNTIL' ? ' until' : ''}${opts.hlNum ? ' hl' : ''}"><div class="loop-head">${head}</div><div class="loop-body">${progItems(b.body, opts, path)}</div></div>`;
    }
    return opts.fix && b.t !== 'FN' ? fixChip(b.t, path) : blockChip(b.t);
  }).join('');
  const progView = (prog, opts = {}) => `<div class="prog-ro">${progItems(prog, opts, '')}</div>`;
  // 고치기: 반복 숫자를 누르면 횟수가 바뀌어요 (nOpts)
  const fixHead = (blk, path) => {
    const p = prob(); const b = st.b;
    const orig = E.at(p.prog, path).n; const sol = E.at(p.sol, path).n;
    const cls = (blk.n !== orig ? ' changed' : '') + (b.hintLv >= 3 && orig !== sol && blk.n === orig ? ' hl' : '');
    return `🔁 <button class="num tap${cls}" data-act="fixTap" data-arg="${path}#n" aria-label="반복 횟수 ${blk.n}번, 눌러서 바꾸기">${blk.n}</button>번 반복`;
  };
  // ⭐ 내 블록 상자 (안에 든 블록을 보여 줘요)
  const fnBox = (fn, inner) => `<div class="fn-box"><div class="fn-head">⭐ 내 블록 <small>안에 든 블록</small></div>${inner || progView(fn)}</div>`;
  // 내 블록을 풀어서 반디가 실제로 하는 블록으로
  const full = (p, prog, fn) => (fn || p.fn ? E.withFn(prog, fn || p.fn) : prog);
  const fixChip = (t, path) => {
    const p = prob(); const b = st.b;
    const orig = E.at(p.prog, path).t;
    const sol = E.at(p.sol, path).t;
    let cls = t !== orig ? ' changed' : '';
    if (b.hintLv >= 3 && orig !== sol) cls += ' hl';
    return `<button class="blk tap b-${t}${cls}" data-act="fixTap" data-arg="${path}">${BLK[t][0]}<small>${BLK[t][1]}</small></button>`;
  };
  // 반복 횟수가 빈(❓) 블록을 k 로 채우기
  const fillN = (prog, k) => JSON.parse(JSON.stringify(prog), (key, v) => (key === 'n' && v === null ? k : v));
  const hasNull = (b) => b.n === null || (!!b.body && b.body.some(hasNull));

  // 격자 (반디·벽·문·장난감·지나간 길·힌트 화살표)
  const gridView = (g, b0, opts = {}) => {
    const multi = opts.g != null;
    const b = multi && b0.gi !== opts.g ? { lit: [], taken: [], botAt: null, guess: null, hintLv: b0.hintLv } : b0;
    const walls = new Set(g.walls || []); const toys = new Set(g.toys || []);
    const trail = {};
    if (b.hintLv >= 2 && opts.trail) Object.assign(trail, opts.trail);
    const cells = [];
    for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
      const k = E.key(r, c);
      let cls = 'cell'; let inner = '';
      if (walls.has(k)) cls += ' wall';
      if (g.door && g.door[0] === r && g.door[1] === c) { cls += ' door'; inner = '🚪'; }
      if (toys.has(k)) { cls += ' toy'; inner = `<span class="toy-e">${(g.faces && g.faces[k]) || '🧸'}</span>${g.order ? `<em class="ord">${g.toys.indexOf(k) + 1}</em>` : ''}${cls.includes('door') ? '<em class="dr">🚪</em>' : ''}`; if (b.taken.includes(k)) cls += ' taken'; }
      if (b.lit.includes(k)) cls += ' lit';
      if (trail[k]) inner += `<span class="trail">${trail[k]}</span>`;
      if (opts.where) {
        if (b.guess && b.guess[0] === r && b.guess[1] === c) cls += ' guess';
        if (b.hintLv >= 3 && opts.ans[0] === r && opts.ans[1] === c) cls += ' hl';
        cells.push(`<button class="${cls}" data-rc="${k}" data-act="where" data-arg="${k}" aria-label="${r + 1}줄 ${c + 1}칸">${inner}</button>`);
      } else cells.push(`<div class="${cls}" data-rc="${k}">${inner}</div>`);
    }
    const size = `--rows:${g.rows};--cols:${g.cols}`;
    const lab = multi ? `<div class="g-lab">${opts.g + 1}번 길${b0.gres && b0.gres[opts.g] != null ? (b0.gres[opts.g] ? ' <b class="ok">✓</b>' : ' <b class="no">✗</b>') : ''}</div>` : '';
    return `<div class="grid-wrap">${lab}<div class="grid${multi && b0.gi === opts.g ? ' active' : ''}"${multi ? ` data-g="${opts.g}"` : ''} style="${size}">${cells.join('')}<div class="bot" style="--r:${(b.botAt || g.start)[0]};--c:${(b.botAt || g.start)[1]}">${window.bandi('mini')}</div></div></div>`;
  };
  // 힌트 2: 정답대로 갈 때 지나가는 칸에 화살표 (또는 반복이 끝나는 칸에 번호)
  const trailOf = (g, prog, mode, only = -1) => {
    const out = {}; const acts = E.expand(prog, g);
    if (mode === 'count') { // 맨 바깥 반복의 한 바퀴가 끝나는 칸에 번호 (only: 그 블록만)
      acts.ends.forEach((e) => { if (only < 0 || e.b === only) out[E.key(e.at[0], e.at[1])] = String(e.k); });
      return out;
    }
    let [r, c] = g.start;
    acts.forEach((a) => {
      const m = E.MOVE[a];
      if (m || a === 'P') { // 줍고 나서 움직이면 🤏 를 남겨요
        const k = E.key(r, c); const was = out[k] || '';
        out[k] = a === 'P' ? was + '🤏' : was.includes('🤏') ? was + ARROW[a] : ARROW[a];
      }
      if (m) { r += m[0]; c += m[1]; }
    });
    return out;
  };

  // 블록 편집기 (반복 묶기 · 길 만들기)
  // 열린 반복은 늘 맨 끝 블록이에요. b.depth = 열려 있는 반복 겹 수 (0 이면 맨 바깥에 넣어요)
  const contAt = (b) => { let c = b.prog; for (let k = 0; k < (b.depth || 0); k++) c = c[c.length - 1].body; return c; };
  const openPaths = (b) => { const out = []; let c = b.prog; let pre = ''; for (let k = 0; k < (b.depth || 0); k++) { const i = c.length - 1; pre = pre ? `${pre}.${i}` : String(i); out.push(pre); c = c[i].body; } return out; };
  const NUMS = [2, 3, 4, 5, 6, 7, 8, 9];
  const edItems = (list, pre, ctx) => list.map((blk, i) => {
    const path = pre ? `${pre}.${i}` : String(i);
    if (!E.isLoop(blk)) return blockChip(blk.t);
    const open = ctx.open.includes(path); const inner = open && ctx.open[ctx.open.length - 1] === path;
    const head = blk.t === 'UNTIL' ? `<div class="loop-head">${loopHead(blk)}</div>`
      : `<button class="loop-head" data-act="pickN" data-arg="${path}">🔁 <b class="num">${blk.n}</b>번 반복 <small>숫자 누르기</small></button>`;
    const picker = blk.t === 'LOOP' && String(ctx.pickFor) === path ? `<div class="nums">${NUMS.map((k) => `<button class="n${k === blk.n ? ' sel' : ''}" data-act="setLoopN" data-arg="${path}:${k}">${k}</button>`).join('')}</div>` : '';
    return `<div class="loop${open ? ' open' : ''}${blk.t === 'UNTIL' ? ' until' : ''}">${head}${picker}
      <div class="loop-body">${edItems(blk.body, path, ctx)}${inner && ctx.room ? '<span class="slot-in">여기에 넣어요</span>' : ''}</div></div>`;
  }).join('');
  // 블록 수: ⭐ 내 블록을 만드는 문제는 내 블록 안 + 프로그램을 모두 세요
  const usedOf = (p, b) => (p.fnEdit ? E.count(b.fnP) + E.count(b.mainP) : E.count(b.prog));
  const editor = (p, b) => {
    const used = usedOf(p, b);
    const dots = Array.from({ length: p.limit }, (_, i) => `<i class="${i < used ? 'on' : ''}"></i>`).join('');
    const mk = (list, on) => edItems(list, '', { open: on ? openPaths(b) : [], pickFor: on ? b.pickFor : -1, room: on && used < p.limit });
    const prog = p.fnEdit ? '' : mk(b.prog, true);
    const dis = b.running ? 'disabled' : '';
    const pal = p.palette.map((t) => (t === 'FN' ? `<button class="pal b-FN" data-act="add" data-arg="FN" ${dis || (b.edFn ? 'disabled' : '')}>⭐<small>내 블록</small></button>`
      : t === 'LOOP' ? `<button class="pal b-LOOP" data-act="add" data-arg="LOOP" ${dis}>🔁<small>반복</small></button>`
      : t === 'UNTIL' ? `<button class="pal b-UNTIL" data-act="add" data-arg="UNTIL" ${dis}>🔁🚪<small>문까지 반복</small></button>`
        : `<button class="pal b-${t}" data-act="add" data-arg="${t}" ${dis}>${BLK[t][0]}<small>${BLK[t][1]}</small></button>`)).join('');
    const close = b.depth ? `<button class="close-loop" data-act="closeLoop">✓ ${b.depth > 1 ? '안쪽 ' : ''}반복 닫기</button>` : '';
    return `<div class="editor">
      <div class="prog-box"><div class="prog-head"><span>내 블록</span><span class="dots" aria-label="블록 ${used}개 / ${p.limit}개">${dots}<b>${used} / ${p.limit}</b></span></div>
        ${p.fnEdit ? `<div class="ed-part${b.edFn ? ' on' : ''}"><button class="ed-tab" data-act="edTo" data-arg="fn" ${dis}>⭐ 내 블록 <small>${b.edFn ? '여기에 넣는 중' : '눌러서 고치기'}</small></button>
          <div class="prog fnp">${mk(b.fnP, b.edFn) || '<span class="empty">내 블록 안에 넣을 블록</span>'}</div></div>
        <div class="ed-part${b.edFn ? '' : ' on'}"><button class="ed-tab" data-act="edTo" data-arg="main" ${dis}>프로그램 <small>${b.edFn ? '눌러서 고치기' : '여기에 넣는 중'}</small></button>
          <div class="prog">${mk(b.mainP, !b.edFn) || '<span class="empty">⭐ 를 꺼내 쓸 프로그램</span>'}</div></div>`
    : `<div class="prog">${prog || '<span class="empty">아래 블록을 눌러서 넣어요</span>'}</div>`}
        ${close}
      </div>
      <div class="palette">${pal}<button class="pal undo" data-act="undo" ${dis}>⌫<small>빼기</small></button></div>
      <button class="go" data-act="run" ${dis}>🔦 출발!</button>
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
          top = `<div class="belt-area">${p.rowLabel ? `<span class="belt-label">${esc(p.rowLabel)}</span>` : ''}${belt(p.row, p, b)}${p.row2 ? belt(p.row2, { unit: 0 }, b, { noGroup: true }) : ''}${p.sound ? '<button class="soft-btn" data-act="playRow">🔊 들어 보기</button>' : ''}</div>`;
        } else if (p.grids) {
          top = `<div class="grids n${p.grids.length}">${p.grids.map((g, gi) => gridView(g, b, { g: gi })).join('')}</div>`;
        } else if (p.scene) {
          top = `<div class="pick-top">${gridView(p.scene, b, { trail: trailOf(p.scene, p.show, 'count') })}<div class="pick-prog">${progView(p.show)}${p.demo ? `<button class="soft-btn" data-act="demo" ${b.running ? 'disabled' : ''}>🔦 실행해 보기</button>` : ''}</div></div>`;
        } else if (p.show) {
          top = `<div class="belt-area">${progView(p.show)}${p.fn ? fnBox(p.fn) : ''}</div>`;
        } else if (p.rowBlocks) {
          top = `<div class="belt-area"><span class="strip big${b.hintLv >= 2 ? ' grouped' : ''}">${p.rowBlocks.map((t, i) => blockChip(t, grpCls(i, p, b.hintLv >= 2))).join('')}</span>${p.fn ? fnBox(p.fn) : ''}</div>`;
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
        const lights = p.target.map((t, i) => blockChip(t, (b.lights[i] ? ' ' + b.lights[i] : '') + grpCls(i, p, b.hintLv >= 2))).join('');
        return `<div class="two"><div class="side"><span class="belt-label">반디가 할 일</span><span class="strip big target">${lights}</span>
          ${b.over ? `<span class="over">+ ${b.over}개 더 했어요</span>` : ''}</div>${editor(p, b)}</div>`;
      }
      case 'build':
        return `<div class="two"><div class="side">${gridView(p.grid, b, { trail: trailOf(p.grid, p.fnEdit ? E.withFn(p.sol, p.solFn) : p.sol, 'arrows') })}</div>${editor(p, b)}</div>`;
      case 'buildall':
        return `<div class="two"><div class="side grids n${p.grids.length}">${p.grids.map((g, gi) => gridView(g, b, { g: gi, trail: trailOf(g, p.sol, 'arrows') })).join('')}</div>${editor(p, b)}</div>`;
      case 'setn': {
        const sol = fillN(p.prog, p.ans);
        const cols = p.scene.shelfCols;
        const scene = p.scene.shelf
          ? `<div class="shelf-scene${cols ? ' rows' : ''}"${cols ? ` style="--sc:${cols}"` : ''}>${Array.from({ length: p.scene.shelf }, (_, i) => `<span class="box${i < (b.filled || 0) ? ' full' : ''}">${i < (b.filled || 0) ? '🧸' : ''}${b.hintLv >= 2 ? `<em>${cols ? (i % cols) + 1 : i + 1}</em>` : ''}</span>`).join('')}${b.spill ? '<span class="spill">🧸</span>' : ''}</div>`
          : gridView(p.scene, b, { trail: trailOf(p.scene, sol, 'count', p.prog.findIndex(hasNull)) });
        const nums = p.choices.map((k) => `<button class="choice num-c${b.hintLv >= 3 && k === p.ans ? ' hl' : ''}${b.chosen === k ? (k === p.ans ? ' right' : ' wrong') : ''}" data-act="setn" data-arg="${k}" ${b.running ? 'disabled' : ''}><span class="big-n">${k}<small>번</small></span></button>`).join('');
        return `<div class="two"><div class="side">${scene}</div><div class="side">${progView(p.prog, { n: b.chosen })}<div class="choices n3">${nums}</div></div></div>`;
      }
      case 'where': {
        const fp = full(p, p.prog);
        const first = fp[0].t === 'LOOP' ? [{ t: 'LOOP', n: 1, body: fp[0].body }] : fp.slice(0, Math.ceil(fp.length / 2)); // 바깥 반복(또는 내 블록) 한 바퀴
        const rich = E.hasLoop(p.prog) || E.hasFn(p.prog);
        return `<div class="two"><div class="side">${gridView(p.scene, b, { where: true, ans: p.ans, trail: trailOf(p.scene, first, 'arrows') })}</div><div class="side">${rich ? progView(p.prog) : tapProg(p.prog)}${p.fn ? fnBox(p.fn) : ''}<p class="tip">도착할 칸을 눌러요</p></div></div>`;
      }
      case 'fix': {
        const many = (p.changes || 1) > 1;
        const tip = `${p.main ? '내 블록 안의 블록을' : '블록을'} 누르면 바뀌어요${p.nOpts ? ' · 숫자도 눌러요' : ''} · ${many ? `${p.changes}개까지` : '하나만'} 바꿀 수 있어요`;
        const solRun = p.main ? E.withFn(p.main, p.sol) : full(p, p.sol);
        const right = p.main
          ? `<span class="belt-label">프로그램</span>${progView(p.main)}${fnBox(null, progView(b.prog, { fix: true }))}`
          : `${progView(b.prog, { fix: true })}${p.fn ? fnBox(p.fn) : ''}`;
        return `<div class="two"><div class="side">${gridView(p.grid, b, { trail: trailOf(p.grid, solRun, 'arrows') })}</div>
          <div class="side">${right}<p class="tip">${tip}</p><button class="go" data-act="runFix" ${b.running ? 'disabled' : ''}>🔦 출발!</button></div></div>`;
      }
      default: return body3(p, b) || body2(p, b);
    }
  };

  // ================= 2번 방 「과자 공장」: 조건 =================
  BLK.HOP = ['🦘', '뛰어넘기'];
  const NAME = {
    '🍬': '사탕', '🍫': '초콜릿', '🍪': '쿠키', '🍭': '막대사탕', '🕳️': '구멍', '🪨': '바위',
    '🔴': '빨간 동그라미 젤리', '🟥': '빨간 네모 젤리', '🟡': '노란 동그라미 젤리', '🟨': '노란 네모 젤리',
    '🔵': '파란 동그라미 젤리', '🟦': '파란 네모 젤리', '🟢': '초록 동그라미 젤리', '🟩': '초록 네모 젤리',
  };
  const nm = (x) => NAME[x] || x;
  const eun = (w) => w + (hasJong(w) ? '은' : '는');
  const binOf = (id) => ROOMS[1].bins[id];
  const binFace = (id) => `<span class="bin-f">${binOf(id)[0]} ${binOf(id)[1]}</span>`;
  // 조건 글자: 🍫이면 · 빨간색이면 · 동그라미면
  // name: 읽어 줄 때처럼 그림 대신 이름으로 (🍫 → 초콜릿)
  const jongOf = (w) => C.TREATS.includes(w) || /[^가-힣]$/.test(w) || hasJong(w);
  const ifWord = (c, name) => {
    const word = (d) => { const w = C.condWord(d); return name && d.is ? nm(d.is) : w; };
    if (c.not) { // ~가 아니면 · ~도 ~도 아니면
      if (c.not.any) return `${c.not.any.map((d) => word(d) + '도').join(' ')} 아니면`;
      const w = word(c.not); return `${w}${jongOf(w) ? '이' : '가'} 아니면`;
    }
    if (c.any || c.all) {
      const parts = c.any || c.all; const last = parts[parts.length - 1];
      const head = parts.slice(0, -1).map((d) => (d.not ? ifWord(d, name).replace(/ 아니면$/, ' 아니고') : word(d))).join(c.any ? ' 또는 ' : ' 그리고 ');
      return `${head} ${c.any ? '또는' : '그리고'} ${ifWord(last, name)}`.replace(/ (또는|그리고) \1 /, ' $1 ');
    }
    const w = word(c); return w + (jongOf(w) ? '이면' : '면');
  };
  // 규칙 카드. hl: 불을 켤 줄 [바깥 줄, 안쪽 줄, ...] (-1 은 아니면 줄)
  const ruleCard = (rule, opts = {}, hl = opts.hl) => {
    const at = hl && hl.length ? hl[0] : null; const rest = hl && hl.length > 1 ? hl.slice(1) : null;
    const to = (v, on) => (C.isRule(v) ? ruleCard(v, { small: true, inner: true }, on ? rest : null) : binFace(v));
    return `<div class="rule${opts.small ? ' small' : ''}${opts.inner ? ' inner' : ''}">${opts.inner ? '' : `<b class="rule-t">📋 ${opts.title ? esc(opts.title) : '규칙'}</b>`}${rule.rules.map((r, i) => `<div class="rl${at === i ? ' on' : ''}${C.isRule(r.to) ? ' nest' : ''}"><span>${i ? '아니고 만약' : '만약'}</span><b>${esc(ifWord(r.c))}</b><span>→</span>${to(r.to, at === i)}</div>`).join('')}
    <div class="rl else${at === -1 ? ' on' : ''}${C.isRule(rule.else) ? ' nest' : ''}"><span>${rule.rules.length > 1 ? '모두 아니면' : '아니면'}</span><span>→</span>${to(rule.else, at === -1)}</div></div>`;
  };
  // 젤리 밑에 붙이는 이름표 (힌트 2)
  const tag = (x) => (C.COLOR[x] ? `${C.COLOR[x]} · ${C.SHAPE[x]}` : nm(x));
  const itemEl = (x, opts = {}) => `<span class="it${opts.big ? ' big' : ''}">${x}${opts.tag ? `<em>${esc(tag(x))}</em>` : ''}</span>`;
  const binsView = (result, b, opts = {}) => `<div class="bins">${Object.keys(result).map((id) => `<div class="bin"><div class="bin-h">${binFace(id)}</div><div class="bin-in">${result[id].map((x, k) => (opts.odd
    ? `<button class="it-btn${b.hintLv >= 3 && opts.ans[0] === id && opts.ans[1] === k ? ' hl' : ''}${b.chosen === id + ':' + k ? ' wrong' : ''}" data-act="oddbin" data-arg="${id}:${k}">${itemEl(x, { tag: b.hintLv >= 2 })}</button>`
    : itemEl(x, { tag: b.hintLv >= 2 && opts.tags }))).join('') || '<small>비어 있어요</small>'}</div></div>`).join('')}</div>`;

  // 조건 칩: 🍬 위면 · 앞에 🕳️이면
  const condText = (c, name) => {
    const f = (v) => (name ? nm(v) : v);
    const kv = (d) => { const neg = d[0] === '!'; const x = neg ? d.slice(1) : d; const i = x.indexOf(':'); return { neg, k: x.slice(0, i), v: f(x.slice(i + 1)) }; };
    const end = (v) => (name && !hasJong(v) ? '면' : '이면');
    if (c.includes('|')) { // 앞에 🕳️ 또는 🪨이면 · 🍬 또는 🍫 위면
      const ps = c.split('|').map(kv);
      if (ps.every((p) => p.k === 'on')) return `${ps.map((p) => p.v).join(' 또는 ')} 위면`;
      if (ps.every((p) => p.k === 'ahead')) return `앞에 ${ps.map((p) => p.v).join(' 또는 ')}${end(ps[ps.length - 1].v)}`;
      return c.split('|').map((d) => condText(d, name).replace(/이?면$/, '')).join(' 또는 ') + '면';
    }
    if (c.includes('&')) {
      const ps = c.split('&').map(kv);
      if (ps.every((p) => p.neg && p.k === 'on')) return `${ps.map((p) => p.v + ' 위도').join(' ')} 아니면`;
      return ps.map((p) => (p.k === 'on' ? `${p.v} 위` : `앞에 ${p.v}`)).join(' 그리고 ') + (ps[ps.length - 1].k === 'on' ? '면' : end(ps[ps.length - 1].v));
    }
    const p = kv(c);
    if (p.neg) return p.k === 'on' ? `${p.v} 위가 아니면` : `앞에 ${p.v}${name && !hasJong(p.v) ? '가' : '이'} 없으면`;
    return p.k === 'on' ? `${p.v} 위면` : `앞에 ${p.v}${end(p.v)}`;
  };
  const condSay = (c) => condText(c, true);
  const condChip = (c, fill) => (c === '?' ? `<b class="cond blank${fill ? ' filled' : ''}">${fill ? esc(condText(fill)) : '❓'}</b>` : `<b class="cond">${esc(condText(c))}</b>`);
  // 블록 그리기 (반복 · 만약 · 빈칸). ed: 블록 만들기 편집 중일 때 { open: 열린 반복, pend: 채울 만약 }
  const view2 = (list, opts = {}, ed = null) => list.map((b, i) => {
    if (b.t === 'LOOP') {
      if (ed && ed.top) {
        const open = ed.loopOpen && i === list.length - 1;
        const picker = String(ed.pickFor) === String(i) ? `<div class="nums">${[2, 3, 4, 5, 6, 7, 8, 9].map((k) => `<button class="n${k === b.n ? ' sel' : ''}" data-act="setLoopN" data-arg="${i}:${k}">${k}</button>`).join('')}</div>` : '';
        return `<div class="loop${open ? ' open' : ''}"><button class="loop-head" data-act="pickN" data-arg="${i}">🔁 <b class="num">${b.n}</b>번 반복 <small>숫자 누르기</small></button>${picker}
          <div class="loop-body">${view2(b.body, opts, { ...ed, top: false })}${open && !ed.pend && ed.room ? '<span class="slot-in">여기에 넣어요</span>' : ''}</div></div>`;
      }
      return `<div class="loop ro"><div class="loop-head">🔁 <b class="num">${b.n}</b>번 반복</div><div class="loop-body">${view2(b.body, opts, ed)}</div></div>`;
    }
    if (b.t === 'UNTIL') {
      const open = ed && ed.top && ed.loopOpen && i === list.length - 1;
      return `<div class="loop until${ed && ed.top ? '' : ' ro'}${open ? ' open' : ''}"><div class="loop-head">🔁 <b class="num door-n">🚪</b>에 닿을 때까지</div>
        <div class="loop-body">${view2(b.body, opts, ed && { ...ed, top: false })}${open && !ed.pend && ed.room ? '<span class="slot-in">여기에 넣어요</span>' : ''}</div></div>`;
    }
    if (b.t === 'IF') {
      const pend = ed && ed.pend === b;
      const slotIn = '<span class="slot-in">할 일</span>';
      const part = (xs, first) => (xs.length ? view2(xs, opts, ed) : pend && (first || b.body.length) ? slotIn : '<span class="slot-in dim">할 일</span>');
      return `<div class="ifb${pend ? ' open' : ''}"><div class="if-head">❓ 만약 ${condChip(b.c, opts.fillCond)}</div><div class="if-body">${part(b.body, true)}</div>${b.else ? `<div class="if-else">아니면</div><div class="if-body">${part(b.else, false)}</div>` : ''}</div>`;
    }
    if (b.t === '?') return opts.fillAct ? blockChip(opts.fillAct, ' filled') : '<span class="blk blank">❓</span>';
    return blockChip(b.t);
  }).join('');
  const prog2 = (prog, opts = {}) => `<div class="prog-ro">${view2(prog, opts)}</div>`;
  const fillSlot = (prog, v) => JSON.parse(JSON.stringify(prog), (k, x) => {
    if (x && typeof x === 'object' && x.t === '?') return { t: v };
    if (x && typeof x === 'object' && x.t === 'IF' && x.c === '?') return { ...x, c: v };
    return x;
  });
  const isCond = (o) => o.includes(':');
  // 힌트 2: 정답대로 갈 때 칸마다 할 일 (→ 앞으로, 🦘 뛰어넘기, 🤏 줍기)
  const marksOf = (w, prog) => {
    const r = C.run(w, prog); const m = {}; let pos = 0;
    r.steps.forEach((s) => {
      if (s.pick) m[s.pos] = (m[s.pos] || '') + '🤏';
      else { m[pos] = (m[pos] || '') + (s.act === 'HOP' ? '🦘' : '→'); pos = s.pos; }
    });
    return m;
  };
  // 힌트 2 (어디에 설까): 반복을 한 번 돌 때마다 서는 칸에 번호
  const iterMarks = (w, prog) => {
    const lp = prog[0]; const m = {};
    for (let k = 1; k <= lp.n; k++) { const r = C.run(w, [{ ...lp, n: k }]); m[r.pos] = (m[r.pos] ? m[r.pos] + '·' : '') + k; }
    return m;
  };
  // 과자 길: 칸마다 과자·구멍·문, 그 위에 반디, 아래에 바구니
  const trackView = (w, b0, opts = {}) => {
    const multi = opts.wi != null; // 길이 여러 개: 지금 가는 길만 움직여요
    const b = multi && b0.wi !== opts.wi ? { taken: [], tlit: [], tpos: 0, basket: [], fall: false, hintLv: b0.hintLv } : b0;
    const cells = w.cells.map((x, i) => {
      let cls = 'tc'; let inner = '';
      if (x === '🕳️') { cls += ' hole'; inner = '<span class="ti">🕳️</span>'; }
      else if (x === '🪨') { cls += ' rock'; inner = '<span class="ti">🪨</span>'; }
      else if (x === '🚪') { cls += ' door'; inner = '<span class="ti">🚪</span>'; }
      else if (x) { inner = `<span class="ti${b.taken.includes(i) ? ' taken' : ''}">${x}</span>`; }
      if (b.tlit.includes(i)) cls += ' lit';
      if (opts.marks && b.hintLv >= 2 && opts.marks[i]) inner += `<span class="mk">${opts.marks[i]}</span>`;
      if (opts.where) {
        if (b.guess === i) cls += ' guess';
        if (b.hintLv >= 3 && i === opts.ans) cls += ' hl';
        return `<button class="${cls}" data-act="twhere" data-arg="${i}" aria-label="${i + 1}번째 칸"><em class="no">${i + 1}</em>${inner}</button>`;
      }
      return `<div class="${cls}">${inner}</div>`;
    }).join('');
    const bot = `<div class="tbot${b.fall ? ' fall' : ''}" style="--c:${b.tpos || 0}">${window.bandi('mini')}</div>`;
    const basket = opts.noBasket ? '' : `<div class="basket">🧺 <span>${b.basket.length ? b.basket.join('') : '<small>담은 과자 없음</small>'}</span></div>`;
    const lab = multi ? `<div class="g-lab">${opts.wi + 1}번 길${b0.wres && b0.wres[opts.wi] != null ? (b0.wres[opts.wi] ? ' <b class="ok">✓</b>' : ' <b class="no">✗</b>') : ''}</div>` : '';
    return `<div class="track-wrap${multi && b0.wi === opts.wi ? ' active' : ''}">${lab}<div class="track" style="--n:${w.cells.length}">${cells}${bot}</div>${basket}</div>`;
  };
  const optFace = (o) => (isCond(o) ? `<b class="cond">${esc(condText(o))}</b>` : blockChip(o));

  const body2 = (p, b) => {
    switch (p.kind) {
      case 'sort': {
        const x = p.items[b.si];
        const line = x != null ? C.whichLine(p.rule, x) : null;
        const right = x != null ? C.sortOne(p.rule, x) : null;
        const queue = p.items.map((y, i) => `<span class="q-it${i < b.si ? ' gone' : i === b.si ? ' now' : ''}">${y}</span>`).join('');
        const now = x != null ? `<div class="now-item">${itemEl(x, { big: true, tag: b.hintLv >= 2 })}</div>` : '';
        const bins = p.bins.map((id) => `<button class="bin bin-btn${b.hintLv >= 3 && id === right ? ' hl' : ''}" data-act="sortTo" data-arg="${id}"><div class="bin-h">${binFace(id)}</div><div class="bin-in">${(b.placed[id] || []).join('')}</div></button>`).join('');
        const nested = C.binsOf(p.rule).length > p.rule.rules.length + 1 || p.rule.rules.some((r) => C.isRule(r.to)) || C.isRule(p.rule.else);
        return `<div class="col">${ruleCard(p.rule, { hl: x != null && b.hintLv >= 2 && (p.rule.rules.length > 1 || nested) ? C.linePath(p.rule, x) : null })}<div class="queue">${queue}</div>${now}<div class="bins">${bins}</div></div>`;
      }
      case 'rpick': {
        let top = '';
        if (p.ask === 'rule') top = binsView(p.result, b, { tags: true });
        else if (p.ask === 'bin') top = `<div class="art-row">${ruleCard(p.rule)}<div class="now-item">${itemEl(p.item, { big: true, tag: b.hintLv >= 2 })}</div></div>`;
        else if (p.ask === 'swap') top = `<div class="art-row swap-cards">${ruleCard(p.rule, { small: true, title: '카드 1' })}${ruleCard(p.rule2, { small: true, title: '카드 2' })}</div>`;
        else top = `<div class="art-row">${ruleCard(p.rule)}<div class="now-item target">${binFace(p.bin)}<small>에 들어갈 것은?</small></div></div>`;
        const face = (c) => (c.rule ? ruleCard(c.rule, { small: true }) : c.bin ? binFace(c.bin) : itemEl(c.item, { big: true, tag: b.hintLv >= 2 }));
        const ch = p.choices.map((c, i) => `<button class="choice${c.rule ? ' rule-c' : ''}${b.hintLv >= 3 && i === p.ans ? ' hl' : ''}${b.chosen === i ? (i === p.ans ? ' right' : ' wrong') : ''}" data-act="choose" data-arg="${i}">${face(c)}</button>`).join('');
        return `<div class="col">${top}<div class="choices n${p.choices.length}${p.choices[0].rule ? ' rules' : ''}">${ch}</div></div>`;
      }
      case 'oddbin':
        return `<div class="col">${ruleCard(p.rule)}${binsView(p.result, b, { odd: true, ans: p.ans })}</div>`;
      case 'ifslot': {
        const sol = fillSlot(p.prog, p.options[p.ans]);
        const pick = b.slotPick;
        const opts = p.options.map((o, i) => `<button class="choice opt${b.hintLv >= 3 && i === p.ans ? ' hl' : ''}${pick === o ? ' sel' : ''}" data-act="slot" data-arg="${i}" ${b.running ? 'disabled' : ''}>${optFace(o)}</button>`).join('');
        return `<div class="two"><div class="side">${trackView(p.world, b, { marks: marksOf(p.world, sol) })}</div>
          <div class="side">${prog2(p.prog, pick ? (isCond(pick) ? { fillCond: pick } : { fillAct: pick }) : {})}<p class="tip">❓ 빈칸에 넣을 것을 골라요. 고르면 반디가 출발해요</p><div class="choices n${p.options.length}">${opts}</div></div></div>`;
      }
      case 'tpick': {
        const okAsk = p.ask === 'ok';
        const marks = marksOf(p.world, okAsk ? p.choices[p.ans].prog : p.prog);
        const face = (c) => (c.prog ? prog2(c.prog) : c.items ? `<span class="mini-belt">${c.items.map((x) => `<span class="mt">${x}</span>`).join('')}</span>` : `<span class="big-n">${c.n}<small>${p.ask === 'hops' ? '번' : '개'}</small></span>`);
        const ch = p.choices.map((c, i) => `<button class="choice${c.prog ? ' prog-c' : ''}${b.hintLv >= 3 && i === p.ans ? ' hl' : ''}${b.chosen === i ? (i === p.ans ? ' right' : ' wrong') : ''}" data-act="tchoose" data-arg="${i}" ${b.running ? 'disabled' : ''}>${face(c)}</button>`).join('');
        return `<div class="two"><div class="side">${trackView(p.world, b, { marks })}</div>
          <div class="side">${okAsk ? '' : prog2(p.prog)}<div class="choices n${p.choices.length}${okAsk ? ' stack' : ''}">${ch}</div></div></div>`;
      }
      case 'twhere':
        return `<div class="two"><div class="side">${trackView(p.world, b, { where: true, ans: p.ans, marks: iterMarks(p.world, p.prog), noBasket: true })}</div>
          <div class="side">${prog2(p.prog)}<p class="tip">반디가 설 칸을 눌러요</p></div></div>`;
      case 'ifbuild':
        return `<div class="two"><div class="side">${trackView(p.world, b, { marks: marksOf(p.world, p.sol) })}</div>${editor2(p, b)}</div>`;
      case 'ifall':
        return `<div class="two"><div class="side tracks">${p.worlds.map((w, wi) => trackView(w, b, { wi, marks: marksOf(w, p.sol) })).join('')}</div>${editor2(p, b)}</div>`;
      default: return '';
    }
  };

  // 블록 만들기 편집기 (만약 안에는 할 일 블록 하나씩)
  const contOf = (b) => (b.loopOpen ? b.prog[b.prog.length - 1].body : b.prog);
  // 할 일이 빈 만약 (만약 안의 만약이면 가장 안쪽 것)
  const pendIn = (x) => {
    if (!x || x.t !== 'IF') return null;
    if (!x.body.length) return x;
    const a = pendIn(x.body[x.body.length - 1]); if (a) return a;
    if (x.else) { if (!x.else.length) return x; const e = pendIn(x.else[x.else.length - 1]); if (e) return e; }
    return null;
  };
  const pendingIf = (b) => { const c = contOf(b); return pendIn(c[c.length - 1]); };
  const palFace = (t) => {
    if (t === 'LOOP') return '🔁<small>반복</small>';
    if (t === 'UNTIL') return '🔁🚪<small>문까지 반복</small>';
    if (t.startsWith('IFE:')) return `❓<small>만약 ${esc(condText(t.slice(4)))} · 아니면</small>`;
    if (t.startsWith('IF:')) return `❓<small>만약 ${esc(condText(t.slice(3)))}</small>`;
    return `${BLK[t][0]}<small>${blkName(t)}</small>`;
  };
  const editor2 = (p, b) => {
    const used = C.count(b.prog);
    const dots = Array.from({ length: p.limit }, (_, i) => `<i class="${i < used ? 'on' : ''}"></i>`).join('');
    const pend = pendingIf(b);
    const prog = view2(b.prog, {}, { top: true, loopOpen: b.loopOpen, pickFor: b.pickFor, pend, room: used < p.limit });
    const pal = p.palette.map((t) => `<button class="pal b-${t.includes(':') ? 'IF' : t}" data-act="add" data-arg="${t}" ${b.running ? 'disabled' : ''}>${palFace(t)}</button>`).join('');
    return `<div class="editor">
      <div class="prog-box"><div class="prog-head"><span>내 블록</span><span class="dots" aria-label="블록 ${used}개 / ${p.limit}개">${dots}<b>${used} / ${p.limit}</b></span></div>
        <div class="prog">${prog || '<span class="empty">아래 블록을 눌러서 넣어요</span>'}</div>
        ${b.loopOpen && !pend ? '<button class="close-loop" data-act="closeLoop">✓ 반복 닫기</button>' : ''}
      </div>
      <div class="palette${p.palette.length > 6 ? ' many' : ''}">${pal}<button class="pal undo" data-act="undo" ${b.running ? 'disabled' : ''}>⌫<small>빼기</small></button></div>
      <button class="go" data-act="run" ${b.running ? 'disabled' : ''}>🔦 출발!</button>
    </div>`;
  };


  // ================= 3번 방 「로봇 공장」: 순서와 버그 =================
  const cardOf = (s) => { const i = s.indexOf(' '); return [s.slice(0, i), s.slice(i + 1)]; };
  const cardName = (s) => cardOf(s)[1];
  const cardIn = (s) => { const [e, n] = cardOf(s); return `<b>${e}</b><small>${esc(n)}</small>`; };
  const cluesView = (p) => (p.clues ? `<div class="rule clues"><b class="rule-t">📋 규칙</b>${p.clues.map((c) => `<div class="rl">• ${esc(c)}</div>`).join('')}</div>` : '');
  // 번호가 붙은 블록 줄 (act 가 있으면 누를 수 있어요)
  const tapProg = (prog, act, clsOf = () => '') => `<div class="prog-ro seq">${prog.map((x, i) => (act
    ? `<button class="blk tap b-${x.t}${clsOf(i)}" data-act="${act}" data-arg="${i}" ${st.b && st.b.running ? 'disabled' : ''}><em class="no">${i + 1}</em>${BLK[x.t][0]}<small>${blkName(x.t)}</small></button>`
    : `<span class="blk b-${x.t}${clsOf(i)}"><em class="no">${i + 1}</em>${BLK[x.t][0]}<small>${blkName(x.t)}</small></span>`)).join('')}</div>`;
  const sameProg = (a, b) => a.length === b.length && a.every((x, i) => x.t === b[i].t);
  const delAns = (p) => p.prog.findIndex((_, i) => sameProg(p.prog.filter((x, j) => j !== i), p.sol));
  const delProg = (p, b) => p.prog.filter((_, i) => i !== b.del);
  const gRun = (p, c) => (c.fn ? E.withFn(p.main, c.fn) : full(p, c.prog));
  // 카드로 보는 ⭐ 내 블록: ⭐ 이름 = 안에 든 카드 · 프로그램 카드 · 반디가 한 일
  const fncView = (p) => {
    const f = p.fnc; if (!f) return '';
    const row = (cards) => `<span class="fnc-row">${cards.map((c) => `<span class="card sm${c.startsWith('⭐') ? ' star' : ''}">${cardIn(c)}</span>`).join('')}</span>`;
    const inside = f.cards ? row(f.cards) : '<span class="card sm q"><b>❓</b></span>';
    return `<div class="fnc">
      <div class="fnc-line fn"><b class="fnc-t">⭐ ${esc(f.name)}</b><span class="eq">=</span>${inside}</div>
      ${f.main ? `<div class="fnc-line"><b class="fnc-t">프로그램</b>${row(f.main)}</div>` : ''}
      ${f.did ? `<div class="fnc-line"><b class="fnc-t">반디가 한 일</b>${row(f.did)}</div>` : ''}
    </div>`;
  };
  const body3 = (p, b) => {
    const dis = b.running ? 'disabled' : '';
    const pick = (i) => (b.hintLv >= 3 && i === p.ans ? ' hl' : '') + (b.chosen === i ? (i === p.ans ? ' right' : ' wrong') : '');
    switch (p.kind) {
      case 'order': {
        const n = p.ans.length; const next = p.ans[b.seq.length];
        const slots = p.ans.map((_, k) => { const c = b.seq[k]; return `<span class="cslot${c != null ? ' filled' : ''}${b.badAt === k ? ' bad' : ''}"><i>${k + 1}</i>${c != null ? cardIn(p.cards[c]) : ''}</span>`; }).join('');
        const badge = (c) => (b.hintLv >= 2 && c === p.ans[0] ? '<em class="no">1</em>' : b.hintLv >= 2 && c === p.ans[n - 1] ? `<em class="no">${n}</em>` : '');
        const pool = p.cards.map((c, i) => (b.seq.includes(i) ? '<span class="card ghost"></span>'
          : `<button class="card tap${b.hintLv >= 3 && c === next ? ' hl' : ''}" data-act="ordPick" data-arg="${i}">${badge(c)}${cardIn(c)}</button>`)).join('');
        return `<div class="col">${cluesView(p)}${fncView(p)}<div class="cslots n${n}">${slots}</div><div class="cards">${pool}</div>
          <button class="soft-btn" data-act="ordUndo" ${b.seq.length ? '' : 'disabled'}>⌫ 하나 빼기</button></div>`;
      }
      case 'swap': {
        const bad = b.cards.map((c, i) => c !== p.ans[i]);
        const row = b.cards.map((c, i) => `<button class="card tap${b.sel === i ? ' sel' : ''}${b.hintLv >= 3 && bad[i] ? ' hl' : ''}" data-act="swapTap" data-arg="${i}">${b.hintLv >= 2 && bad[i] ? '<em class="no q">?</em>' : ''}${cardIn(c)}<i class="pos">${i + 1}</i></button>`).join('');
        return `<div class="col"><div class="cards line">${row}</div><p class="tip">${b.sel == null ? '바꿀 카드 두 장을 차례로 눌러요' : '바꿀 카드를 하나 더 눌러요'}</p></div>`;
      }
      case 'gap': {
        const qi = p.row.indexOf('?');
        const row = p.row.map((c, i) => (c === '?' ? '<span class="card q"><b>❓</b></span>'
          : `<span class="card${b.hintLv >= 2 && Math.abs(i - qi) === 1 ? ' nb' : ''}">${cardIn(c)}<i class="pos">${i + 1}</i></span>`)).join('');
        const ch = p.choices.map((c, i) => `<button class="choice card-c${pick(i)}" data-act="choose" data-arg="${i}"><span class="card">${cardIn(c.card)}</span></button>`).join('');
        return `<div class="col"><div class="cards line">${row}</div><div class="choices n3">${ch}</div></div>`;
      }
      case 'seqpick': {
        const ch = p.choices.map((c, i) => `<button class="choice seq-c${pick(i)}" data-act="choose" data-arg="${i}"><span class="mini-cards">${c.cards.map((x, k) => `<span class="mc${b.hintLv >= 2 && x === p.key ? ' nb' : ''}"><i>${k + 1}</i>${cardIn(x)}</span>`).join('')}</span></button>`).join('');
        return `<div class="col">${cluesView(p)}${fncView(p)}<div class="choices stack">${ch}</div></div>`;
      }
      case 'gpick': {
        const face = (c) => (c.fn ? `<span class="fn-face">⭐ =</span>${tapProg(c.fn)}` : E.hasLoop(c.prog) || E.hasFn(c.prog) ? progView(c.prog) : tapProg(c.prog));
        const ch = p.choices.map((c, i) => `<button class="choice prog-c${pick(i)}" data-act="gchoose" data-arg="${i}" ${dis}>${face(c)}</button>`).join('');
        const solRun = gRun(p, p.choices[p.ans]);
        const info = p.main ? `<span class="belt-label">프로그램 · ⭐ 안에 무엇이 들어갈까?</span>${progView(p.main)}` : p.fn ? fnBox(p.fn) : '';
        return `<div class="two"><div class="side">${gridView(p.grid, b, { trail: trailOf(p.grid, solRun, 'arrows') })}</div><div class="side">${info}<div class="choices stack">${ch}</div></div></div>`;
      }
      case 'bugstep':
        return `<div class="two"><div class="side">${gridView(p.grid, b, { trail: trailOf(p.grid, p.sol, 'arrows') })}</div>
          <div class="side">${tapProg(p.prog, 'bugTap', pick)}<p class="tip">처음 틀린 블록을 눌러요</p><button class="soft-btn" data-act="bugRun" ${dis}>▶ 먼저 돌려 보기</button></div></div>`;
      case 'swapfix': {
        const cls = (i) => (b.sel === i ? ' sel' : '') + (b.prog[i].t !== p.prog[i].t ? ' changed' : '') + (b.hintLv >= 3 && p.prog[i].t !== p.sol[i].t && b.prog[i].t === p.prog[i].t ? ' hl' : '');
        return `<div class="two"><div class="side">${gridView(p.grid, b, { trail: trailOf(p.grid, p.sol, 'arrows') })}</div>
          <div class="side">${tapProg(b.prog, 'sfTap', cls)}<p class="tip">${b.sel == null ? '두 블록을 차례로 누르면 자리가 바뀌어요' : '바꿀 블록을 하나 더 눌러요'}</p>
          <div class="btn-row"><button class="soft-btn" data-act="sfReset" ${dis}>↺ 처음대로</button><button class="go" data-act="runEdit" ${dis}>🔦 출발!</button></div></div></div>`;
      }
      case 'delfix': {
        const da = delAns(p);
        const cls = (i) => (i === b.del ? ' gone' : '') + (b.hintLv >= 3 && i === da && b.del !== da ? ' hl' : '');
        return `<div class="two"><div class="side">${gridView(p.grid, b, { trail: trailOf(p.grid, p.sol, 'arrows') })}</div>
          <div class="side">${tapProg(p.prog, 'delTap', cls)}<p class="tip">${b.del < 0 ? '뺄 블록을 눌러요 · 하나만 뺄 수 있어요' : '다시 누르면 돌아와요'}</p><button class="go" data-act="runEdit" ${dis}>🔦 출발!</button></div></div>`;
      }
      default: return '';
    }
  };
  const stageArt3 = (i) => {
    if (i === 0) return `<div class="cslots demo">${['🦿 다리', '🟦 몸통', '🤖 머리'].map((c, k) => `<span class="cslot filled"><i>${k + 1}</i>${cardIn(c)}</span>`).join('')}</div>`;
    if (i === 1) return `<div class="art-row"><div class="cards line"><span class="card">${cardIn('🤖 머리')}</span><span class="card">${cardIn('🟦 몸통')}</span></div><span class="arrow">⇄</span><div class="cards line"><span class="card">${cardIn('🟦 몸통')}</span><span class="card">${cardIn('🤖 머리')}</span></div></div>`;
    if (i === 2) return `<div class="art-row">${tapProg([{ t: 'U' }, { t: 'R' }, { t: 'R' }])}<span class="arrow">→</span><span class="big-e">🚪</span></div>`;
    if (i === 3) return `<div class="art-row"><span class="strip">${blockChip('R')}${blockChip('R')}${blockChip('L', ' bug')}</span><span class="arrow">→</span><span class="big-e">🐞</span></div>`;
    return `<div class="art-row"><span class="mini-belt"><span class="mt ordd">🦿<em>1</em></span><span class="mt ordd">🦾<em>2</em></span><span class="mt ordd">🤖<em>3</em></span></span><span class="arrow">→</span><span class="big-e">🚪</span></div>`;
  };

  // 3번 방 3~4학년 · 5~6학년 기계 안내 그림
  const stageArt3Up = (i) => {
    const b3 = upBand() === 3; const arrow = '<span class="arrow">→</span>';
    const Lx = (n, ...xs) => ({ t: 'LOOP', n, body: xs.map((t) => ({ t })) });
    if (b3) {
      if (i === 0) return `<div class="fnc demo"><div class="fnc-line fn"><b class="fnc-t">⭐ 인사하기</b><span class="eq">=</span><span class="fnc-row"><span class="card sm">${cardIn('👋 손 흔들기')}</span><span class="card sm">${cardIn('🙇 고개 숙이기')}</span></span></div></div>`;
      if (i === 1) return `<div class="art-row">${progView([{ t: 'FN' }, { t: 'FN' }])}<span class="arrow">=</span><span class="strip">${['R', 'U', 'R', 'U'].map((x) => blockChip(x)).join('')}</span></div>`;
      if (i === 2) return `<div class="art-row">${progView([{ t: 'FN' }, { t: 'R' }, { t: 'FN' }])}${arrow}<span class="big-e">🚪</span></div>`;
      if (i === 3) return `<div class="art-row">${fnBox(null, `<span class="strip">${blockChip('R')}${blockChip('D', ' bug')}</span>`)}${arrow}<span class="big-e">🐞</span></div>`;
      return `<div class="art-row">${fnBox(null, `<span class="strip">${blockChip('R')}${blockChip('R')}${blockChip('P')}</span>`)}${arrow}${progView([{ t: 'FN' }, { t: 'FN' }, { t: 'U' }])}</div>`;
    }
    if (i === 0) return `<div class="cslots demo">${['🦾 팔 끼우기', '🔁 나사 3번 조이기', '🔋 전지 넣기'].map((c, k) => `<span class="cslot filled"><i>${k + 1}</i>${cardIn(c)}</span>`).join('')}</div>`;
    if (i === 1) return `<div class="art-row"><div class="cards line"><span class="card">${cardIn('🐣 알 깨기')}</span><span class="card">${cardIn('🥚 알')}</span><span class="card">${cardIn('🐔 닭')}</span><span class="card">${cardIn('🐥 병아리')}</span></div><span class="big-e">🐞🐞</span></div>`;
    if (i === 2) return `<div class="art-row">${progView([Lx(3, 'U', 'R')])}<span class="arrow">≠</span>${progView([Lx(3, 'R', 'U')])}</div>`;
    if (i === 3) return `<div class="art-row">${progView([Lx(4, 'R')])}${arrow}<span class="big-n">5<small>번?</small></span></div>`;
    return `<div class="art-row"><span class="mini-belt"><span class="mt ordd">🦿<em>1</em></span><span class="mt ordd">🦾<em>2</em></span><span class="mt ordd">🤖<em>3</em></span></span>${arrow}${progView([Lx(3, 'R', 'P')])}</div>`;
  };

  // 기계 안내 그림 (3~4학년 · 5~6학년)
  const RR = (rules, els) => ({ rules: rules.map(([c, to]) => ({ c, to })), else: els });
  const IFb = (c, a, e) => ({ t: 'IF', c, body: [typeof a === 'string' ? { t: a } : a], else: [typeof e === 'string' ? { t: e } : e] });
  const stageArt2Up = (i) => {
    const b3 = upBand() === 3;
    if (i === 0) return `<div class="art-row">${ruleCard(b3 ? RR([[{ any: [{ color: '빨강' }, { color: '파랑' }] }, 'basket']], 'box') : RR([[{ shape: '동그라미' }, RR([[{ color: '빨강' }, 'basket']], 'box')]], 'bag'), { small: true })}</div>`;
    if (i === 1) return `<div class="art-row"><span class="sorted-demo"><span>🧺 ${b3 ? '🟥' : '🔴🔴'}</span><span>📦 ${b3 ? '🔴🟦' : '🔵🟡'}</span>${b3 ? '' : '<span>🛍️ 🟥🟦</span>'}</span><span class="arrow">→</span><span class="big-n">📋<small>${b3 ? '그리고? 또는?' : '❓'}</small></span></div>`;
    if (i === 2) return `<div class="art-row">${prog2(b3 ? [{ t: 'UNTIL', body: [IFb('ahead:🕳️|ahead:🪨', 'HOP', 'R')] }] : [{ t: 'LOOP', n: 9, body: [IFb('on:🍬', 'P', IFb('ahead:🕳️', 'HOP', 'R'))] }])}</div>`;
    if (i === 3) return `<div class="art-row"><span class="mini-belt"><span class="mt">🤖</span><span class="mt">🍬</span><span class="mt">🕳️</span><span class="mt">${b3 ? '🪨' : '🍬'}</span><span class="mt">🚪</span></span><span class="arrow">→</span><span class="big-n">🧺<small>❓</small></span></div>`;
    return `<div class="art-row"><span class="limit-dots">블록 ${Array.from({ length: b3 ? 4 : 6 }, () => '<i class="on"></i>').join('')} ${b3 ? 4 : 6}개까지</span></div>`;
  };
  const stageArt2 = (i) => {
    if (upBand() > 1) return stageArt2Up(i);
    if (i === 0) return `<div class="art-row">${ruleCard(ROOMS[1].stages[0].problems[0].rule, { small: true })}<span class="arrow">→</span><span class="sorted-demo"><span>🍫 → 🧺</span><span>🍬 → 📦</span></span></div>`;
    if (i === 1) return `<div class="art-row"><span class="sorted-demo"><span>🧺 🔴🔴</span><span>📦 🟡🔵</span></span><span class="arrow">→</span><span class="big-n">📋<small>❓</small></span></div>`;
    if (i === 2) return `<div class="art-row">${prog2([{ t: 'LOOP', n: 3, body: [{ t: 'R' }, { t: 'IF', c: 'on:🍬', body: [{ t: '?' }] }] }])}</div>`;
    if (i === 3) return `<div class="art-row"><span class="mini-belt"><span class="mt">🤖</span><span class="mt">🍬</span><span class="mt">🍫</span><span class="mt">🍬</span></span><span class="arrow">→</span><span class="big-n">🧺<small>❓</small></span></div>`;
    return `<div class="art-row"><span class="limit-dots">블록 <i class="on"></i><i class="on"></i><i class="on"></i><i></i> 4개까지</span><span class="arrow">→</span>${prog2([{ t: 'LOOP', n: 7, body: [{ t: 'R' }, { t: 'IF', c: 'on:🍬', body: [{ t: 'P' }] }] }])}</div>`;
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
        ${spk('sayQ', '')}
        <button class="hint-btn" data-act="hint" ${b.solved ? 'disabled' : ''}>💡 힌트 <small>${b.hintLv} / 3</small></button></div>
      ${msg}
      <main class="body kind-${p.kind}">${bodyView(p, b)}</main>
    </div>`;
  };

  const clearView = () => {
    const s = STAGES[st.stage];
    const last = st.stage === STAGES.length - 1;
    const primary = !last ? `<button class="cta" data-act="open" data-arg="${st.stage + 1}">다음 기계로 →</button>`
      : !rr.escaped ? '<button class="cta" data-act="ending">🚪 문 열기</button>'
        : '<button class="cta" data-act="toDoor">🏭 문으로</button>';
    return `<div class="scr clear-scr night">
      ${spk('sayClear', 'corner')}
      <div class="hero"><span class="toy">${s.toy}</span></div>
      <h2>${st.stage + 1}번 기계가 다시 움직여요!</h2>
      <p class="praise">${esc(hi(st.roomHints ? '힌트를 보고 끝까지 해냈어요!' : '힌트 없이 혼자 해냈어요!'))}</p>
      <p class="lesson">${esc(s.lesson)}</p>
      <div class="shelf-row center"><span>${esc(iga(s.toyName))} 나왔어요</span>${shelf(st.stage)}</div>
      <div class="actions">${primary}<button class="text-btn" data-act="open" data-arg="${st.stage}">한 번 더 하기</button></div>
    </div>`;
  };

  const endView = () => {
    const i = roomNo(); const nx = ROOMS[i + 1];
    const note = nx ? `<p class="soon-note">${i + 2}번 방 「${esc(nx.name)}」${hasJong(nx.name) ? '이' : '가'} 열렸어요!</p>` : '<p class="soon-note">🎉 모든 방을 탈출했어요! 반복, 조건, 순서와 버그 고치기를 다 해냈어요.</p>';
    const go = nx ? `<button class="cta" data-act="room" data-arg="${i + 1}">${nx.icon || '🏭'} ${i + 2}번 방으로</button><button class="text-btn" data-act="toDoor">공장 문으로</button>`
      : '<button class="cta" data-act="toDoor">🏭 공장 문으로</button>';
    return `<div class="scr end-scr night">
      <div class="light"></div>
      <div class="exit"><div class="leaf l"></div><div class="leaf r"></div><div class="out">${window.bandi('big walk')}<span class="kid">🧒</span></div></div>
      ${me() ? `<p class="who-badge">🏅 ${me().grade}학년 ${esc(me().name)}</p>` : ''}
      <h2>${esc(room.name)} 탈출!</h2>
      <p class="praise">반디와 함께 기계 5대를 모두 고쳤어요.</p>
      <div class="shelf-row center"><span>찾은 ${room.thing || '장난감'}</span>${shelf()}</div>
      ${note}
      <div class="actions">${go}</div>
    </div>`;
  };

  // ---------- 처음 안내 (이야기 → 목표 → 기계 고치는 법 → 도와주는 버튼) ----------
  const INTRO1 = [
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
        <li><span class="ic-btn" aria-hidden="true">🔊</span><b>누르면 읽어 주기가 꺼지고, 다시 누르면 켜져요</b></li>
        <li><span class="hint-btn" aria-hidden="true">💡 힌트</span><b>막히면 눌러요. 점점 자세해져요</b></li>
        <li><span class="ic-btn ok" aria-hidden="true">🙂</span><b>틀려도 괜찮아요. 다시 해 봐요</b></li></ul>`,
    },
  ];
  const INTRO2 = [
    {
      title: '달콤한 과자 공장',
      say: '장난감 공장을 나왔더니 옆에 과자 공장이 있었어. 들어가 보니 여기도 기계 5대가 멈추고 문이 잠겼어. 이번에도 같이 고치자!',
      art: () => `<div class="art art-story">${window.bandi('big')}<span class="big-e" aria-hidden="true">🍬</span><div class="mini-door shut"><span>🔒</span></div></div>`,
    },
    {
      title: '만약 ~이면',
      say: '과자 공장 기계는 보고 나서 할 일을 골라. 만약 빨간 젤리면 바구니, 아니면 상자! 이렇게 보고 고르는 걸 조건이라고 해.',
      art: () => `<div class="art">${ruleCard(ROOMS[1].stages[0].problems[1].rule)}<span class="arrow">→</span><span class="sorted-demo"><span>🔴 → 🧺</span><span>🟡 → 📦</span></span></div>`,
    },
    {
      title: '이번에도 기계 5대',
      say: '1번 방처럼 기계마다 고장 난 곳 3군데를 고치면 과자가 나와. 5대를 다 고치면 문이 열려. 자, 기계를 고치러 가자!',
      art: () => `<div class="art"><span class="boxes3"><span>🔧</span><span>🔧</span><span>🔧</span></span><span class="arrow">→</span><span class="big-e toy-pop">🍭</span></div>`,
    },
  ];
  const INTRO3 = [
    {
      title: '반디가 태어난 로봇 공장',
      say: '과자 공장 옆에는 커다란 로봇 공장이 있었어. 사실 나 반디도 여기서 태어났대! 그런데 여기도 기계 5대가 멈추고 문이 잠겼어. 같이 고쳐 줄래?',
      art: () => `<div class="art art-story">${window.bandi('big')}<span class="big-e" aria-hidden="true">🤖</span><div class="mini-door shut"><span>🔒</span></div></div>`,
    },
    {
      title: '순서가 중요해',
      say: '로봇은 시킨 일을 위에서부터 차례대로 해. 순서가 바뀌면 엉뚱한 일이 생겨. 머리부터 쌓으면 로봇이 무너지겠지?',
      art: () => `<div class="art"><div class="cslots demo">${['🦿 다리', '🟦 몸통', '🤖 머리'].map((c, k) => `<span class="cslot filled"><i>${k + 1}</i>${cardIn(c)}</span>`).join('')}</div></div>`,
    },
    {
      title: '버그를 찾아 고쳐요',
      say: '프로그램 속 틀린 곳을 버그라고 해. 버그를 찾아서 바꾸거나 빼면 다시 잘 움직여. 기계 5대를 다 고치면 문이 열려. 자, 고치러 가자!',
      art: () => `<div class="art"><span class="strip">${blockChip('R')}${blockChip('L', ' bug')}${blockChip('U')}</span><span class="arrow">→</span><span class="strip">${blockChip('R')}${blockChip('R', ' changed')}${blockChip('U')}</span></div>`,
    },
  ];
  const intro = () => [INTRO1, INTRO2, INTRO3][roomNo()] || INTRO1;
  // ---------- 누가 할까? · 이름 쓰기 ----------
  const progressOf = (id) => {
    let d = null; try { d = JSON.parse(localStorage.getItem(recKey(id))); } catch (e) { /* 없음 */ }
    const rooms = (d && d.rooms) || {};
    const esc3 = ROOMS.filter((r) => rooms[r.id] && rooms[r.id].escaped).length;
    const fixed = ROOMS.reduce((a, r) => a + ((rooms[r.id] && rooms[r.id].cleared) || []).filter(Boolean).length, 0);
    return { esc3, fixed };
  };
  const formView = () => {
    const p = st.edit === 'new' ? null : players.list.find((x) => x.id === st.edit);
    const draft = st.draft != null ? st.draft : p ? p.name : '';
    const g = st.grade != null ? st.grade : p ? p.grade : null;
    const first = !players.list.length;
    const grades = [1, 2, 3, 4, 5, 6].map((k) => `<button class="grade${g === k ? ' sel' : ''}" data-act="grade" data-arg="${k}" aria-pressed="${g === k}">${k}<small>학년</small></button>`).join('');
    const ask = first ? '반가워! 나는 반디야. 너의 이름과 학년을 알려 줄래?' : p ? '이름이나 학년을 고쳐요.' : '새 친구구나! 이름과 학년을 알려 줘.';
    return `<div class="scr who-scr night">
      <header class="bar">${players.list.length ? '<button class="back" data-act="whoBack">← 뒤로</button>' : '<span class="room now">🔦 코딩 방탈출</span>'}<span class="grow"></span></header>
      <div class="who-main">
        <div class="si-row">${window.bandi('big')}<div class="bubble wide"><span>${esc(ask)}</span>${spk('sayAsk')}</div></div>
        <label class="field"><b>이름</b><input id="who-name" type="text" maxlength="10" autocomplete="off" placeholder="이름을 써요" value="${esc(draft)}"></label>
        <div class="field"><b>학년</b><div class="grades">${grades}</div></div>
        <div class="actions"><button class="cta" data-act="whoSave" ${draft.trim() && g ? '' : 'disabled'}>${p ? '✓ 고치기' : '🔦 시작하기'}</button>
          ${p ? `<button class="text-btn danger" data-act="whoDel" data-arg="${p.id}">${st.delAsk === p.id ? '정말 지울까요? 한 번 더 누르면 기록도 지워져요' : '🗑️ 이 친구 지우기'}</button>` : ''}</div>
        <p class="tip">이름과 기록은 이 기기에만 저장돼요</p>
      </div>
    </div>`;
  };
  const whoView = () => {
    if (st.edit) return formView();
    const cards = players.list.map((p) => {
      const g = progressOf(p.id);
      return `<div class="who-card"><button class="who-pick" data-act="whoPick" data-arg="${p.id}"><span class="who-face">${esc(/^[가-힣]{3}$/.test(p.name) ? p.name[1] : p.name.slice(0, 1))}</span><b>${esc(p.name)}</b><small>${p.grade}학년 · 🔧 ${g.fixed} · 🚪 ${g.esc3}</small></button>
        <button class="who-edit" data-act="whoEdit" data-arg="${p.id}" aria-label="${esc(p.name)} 고치기">✏️</button></div>`;
    }).join('');
    return `<div class="scr who-scr night">
      <header class="bar"><span class="room now">🔦 코딩 방탈출</span><span class="grow"></span>${sfxBtn()}</header>
      <div class="who-main">
        <div class="si-row">${window.bandi('big')}<div class="bubble wide"><span>누가 할 차례야? 이름을 눌러 줘.</span>${spk('sayWho')}</div></div>
        <div class="who-list">${cards}<button class="who-card who-new" data-act="whoEdit" data-arg="new"><span class="who-face">➕</span><b>새 친구</b></button></div>
      </div>
    </div>`;
  };
  const enterPlayer = (id) => {
    stop(); S.hush();
    players.cur = id; savePlayers();
    rec = load(id); pickRoom(); save();
    st = firstScreen();
    render();
    if (st.screen === 'intro') say(introSay(0)); else say(doorBubble());
  };

  const introSay = (i) => intro()[i].say.replace(/^안녕!/, () => (me() ? `안녕, ${callName()}!` : '안녕!'));
  const introView = () => {
    const INTRO = intro();
    const i = st.page; const pg = INTRO[i]; const last = i === INTRO.length - 1;
    return `<div class="scr intro-scr night">
      <header class="bar"><span class="room now">${roomNo() ? `${room.icon} ${roomNo() + 1}번 방 · ${esc(room.name)}` : '🔦 코딩 방탈출'}</span><span class="grow"></span>${last ? '' : '<button class="text-btn" data-act="introDone">건너뛰기</button>'}</header>
      <div class="intro-card" data-page="${i}">
        <div class="art-wrap">${pg.art()}</div>
        <h2>${esc(pg.title)}</h2>
        <div class="bubble wide"><span>${esc(introSay(i))}</span>${spk('sayIntro')}</div>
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
    if (room === ROOMS[1]) return stageArt2(i);
    if (room === ROOMS[2]) return upBand() > 1 ? stageArt3Up(i) : stageArt3(i);
    if (upBand() > 1) return stageArtUp(i);
    if (i === 0) return `<div class="belt small">${['🚗', '🧸', '🚗', '🧸'].map((x) => t(x)).join('')}${t('❓', 1)}</div>`;
    if (i === 1) return `<div class="belt small">${['🪀', '🚀', '🪀', '🚀'].map((x) => t(x)).join('')}${t('❓', 1)}${t('❓', 1)}</div>`;
    if (i === 2) return `<div class="art-row"><span class="strip">${['R', 'R', 'R'].map((x) => blockChip(x)).join('')}</span><span class="arrow">→</span>${progView([{ t: 'LOOP', n: 3, body: [{ t: 'R' }] }])}</div>`;
    if (i === 3) return `<div class="art-row">${progView([{ t: 'LOOP', n: null, body: [{ t: 'R' }] }])}<span class="arrow">→</span><span class="big-n">3<small>번</small></span></div>`;
    return `<div class="art-row"><span class="limit-dots">블록 <i class="on"></i><i class="on"></i><i></i> 3개까지</span><span class="arrow">→</span>${progView([{ t: 'LOOP', n: 4, body: [{ t: 'R' }, { t: 'D' }] }])}</div>`;
  };
  // 3~4학년 · 5~6학년 기계 안내 그림
  const Lb = (n, ...xs) => ({ t: 'LOOP', n, body: xs.map((x) => (typeof x === 'string' ? { t: x } : x)) });
  const Ub = (...xs) => ({ t: 'UNTIL', body: xs.map((x) => (typeof x === 'string' ? { t: x } : x)) });
  const stageArtUp = (i) => {
    const t = (x, q) => `<span class="tile sm${q ? ' q' : ''}">${x}</span>`;
    const arrow = '<span class="arrow">→</span>';
    if (band() === 2) {
      if (i === 0) return `<div class="belt small">${['🔴', '🔵', '🔴', '🔴', '🔵'].map((x) => t(x)).join('')}${t('❓', 1)}</div>`;
      if (i === 1) return `<div class="belt small">${['🚗', '🚗', '🚗', '🧸', '🚗', '🚗'].map((x) => t(x)).join('')}${t('❓', 1)}${t('❓', 1)}</div>`;
      if (i === 2) return `<div class="art-row"><span class="strip">${['R', 'R', 'R', 'D', 'R', 'R', 'R', 'D'].map((x) => blockChip(x)).join('')}</span>${arrow}${progView([Lb(2, Lb(3, 'R'), 'D')])}</div>`;
      if (i === 3) return `<div class="art-row">${progView([Lb(3, Lb(2, 'CLAP'))])}${arrow}<span class="big-n">6<small>번</small></span></div>`;
      return `<div class="art-row"><span class="limit-dots">블록 <i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i> 4개까지</span>${arrow}${progView([Lb(3, Lb(3, 'R'), 'D')])}</div>`;
    }
    if (i === 0) return `<div class="art-row"><div class="belt small">${['🔴', '🟨', '🔵', '🟥'].map((x) => t(x)).join('')}${t('❓', 1)}</div><span class="big-n">20<small>번째?</small></span></div>`;
    if (i === 1) return `<div class="belt small">${t('❓', 1)}${t('❓', 1)}${['🔵', '🟥', '🟡', '🟦'].map((x) => t(x)).join('')}</div>`;
    if (i === 2) return `<div class="art-row"><span class="big-n">➡️<small>× 15</small></span>${arrow}${progView([Lb(3, Lb(5, 'R'))])}</div>`;
    if (i === 3) return `<div class="art-row">${progView([Ub('R')])}${arrow}<span class="big-n">🚪<small>몇 바퀴?</small></span></div>`;
    return `<div class="art-row"><span class="big-n">🛣️<small>길 2개</small></span>${arrow}${progView([Ub(Lb(2, 'R'), 'D')])}</div>`;
  };
  const STEPS = {
    pick: ['보고', '눌러서 골라요'],
    blocks: ['블록을 눌러 넣고', '🔁 숫자를 눌러 바꾸고', '🔦 출발!'],
    ifs: ['🔁 반복을 넣고', '❓ 만약 안에 할 일을 넣고', '🔦 출발!'],
    seq: ['블록을 차례대로 넣고', '🔦 출발!'],
    bug: ['🐞 틀린 블록을 찾고', '바꾸거나 빼고', '🔦 출발!'],
    bug2: ['🐞 출발해서 어디서 멈추는지 보고', '블록이나 🔁 숫자를 눌러 고치고', '버그가 또 있는지 🔦 다시 출발!'],
    fn: ['⭐ 내 블록 칸에 되풀이할 블록을 넣고', '프로그램 칸을 눌러 ⭐를 꺼내 쓰고', '🔦 출발!'],
    fnfix: ['⭐ 내 블록 안의 버그를 찾고', '한 번 고치면 쓴 곳이 모두 고쳐져요', '🔦 출발!'],
    nestIf: ['🔁 반복 안에 ❓ 만약을 넣고', '아니면 칸에 ❓ 만약을 또 넣고', '할 일을 채우고 🔦 출발!'],
    untilIf: ['🔁🚪 문까지 반복을 넣고', '안에 ❓ 만약을 넣고 (또는 · 아니면 만약)', '🔦 출발!'],
    nest: ['🔁 반복을 넣고', '그 안에 🔁 반복을 또 넣고', '✓ 닫기로 한 겹씩 닫고 🔦 출발!'],
    until: ['🔁🚪 문까지 반복을 넣고', '안에 되풀이할 블록을 넣고', '🔦 출발!'],
  };
  const stepsOf = (i) => {
    if (room === ROOMS[1]) { const ub = upBand(); return i === 4 ? (ub === 3 ? STEPS.untilIf : ub === 2 ? STEPS.nestIf : STEPS.ifs) : null; }
    if (room === ROOMS[2]) {
      const ub = upBand();
      if (ub === 3) return i === 4 ? STEPS.fn : i === 3 ? STEPS.fnfix : null;
      if (ub === 2) return i === 4 ? STEPS.blocks : i === 3 ? STEPS.bug2 : null;
      return i === 2 ? STEPS.seq : i === 3 ? STEPS.bug : null;
    }
    const ub = upBand();
    if (ub === 3) return i === 2 ? STEPS.nest : i === 4 ? STEPS.until : null;
    if (i === 2 || i === 4) return ub === 2 ? STEPS.nest : STEPS.blocks;
    return null;
  };
  const stageIntroView = () => {
    const i = st.stage; const s = stageOf(i);
    const steps = stepsOf(i);
    return `<div class="scr stage-intro night">
      <header class="bar"><button class="back" data-act="toDoor">← 문으로</button><span class="grow"></span>${sfxBtn()}</header>
      <div class="si-main">
        <span class="si-tag">🔧 ${i + 1}번 기계${upBand() > 1 ? ` · ${BAND_NAME[upBand()]} 문제` : ''}</span>
        <h2>${esc(s.name)}</h2>
        <div class="si-row">${window.bandi('big')}<div class="bubble wide"><span>${esc(s.how)}</span>${spk('sayHow')}</div></div>
        <div class="si-art">${stageArt(i)}</div>
        ${steps ? `<ol class="steps">${steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}
        <p class="si-prize">고장 난 곳 3군데를 고치면 <b>${s.toy} ${esc(s.toyName)}</b>${hasJong(s.toyName) ? '이' : '가'} 나와요</p>
      </div>
      <div class="actions"><button class="cta" data-act="startStage">🔧 고치기 시작</button></div>
    </div>`;
  };

  let toastMsg = ''; let toastT = null;
  const toast = (m) => { toastMsg = m; clearTimeout(toastT); toastT = setTimeout(() => { toastMsg = ''; const el = app.querySelector('.toast'); if (el) el.remove(); }, 2600); };
  const render = () => { renderScreen(); if (toastMsg) app.insertAdjacentHTML('beforeend', `<div class="toast" role="status">${esc(toastMsg)}</div>`); };
  const renderScreen = () => {
    if (st.screen === 'who') { app.innerHTML = whoView(); return; }
    if (st.screen === 'intro') { app.innerHTML = introView(); return; }
    if (st.screen === 'stageIntro') { app.innerHTML = stageIntroView(); return; }
    app.innerHTML = st.screen === 'play' ? playView() : st.screen === 'clear' ? clearView() : st.screen === 'end' ? endView() : doorView();
  };

  // ---------- 기계·고장 흐름 ----------
  const openStage = (i) => {
    if (!unlocked(i)) { st.bubble = '앞 기계를 먼저 고쳐야 해.'; render(); say(st.bubble); return; }
    stop(); S.hush();
    st = { screen: 'stageIntro', stage: i, boxes: draw(i), box: 0, roomHints: 0, b: null };
    render(); say(`${i + 1}번 기계, ${STAGES[i].name}. ${stageOf(i).how}`);
  };
  const startStage = () => { S.hush(); st.screen = 'play'; startBox(); };
  const startBox = () => {
    const p = prob();
    st.b = freshBox();
    if (p.kind === 'fix' || p.kind === 'swapfix') st.b.prog = E.clone(p.prog);
    if (p.kind === 'swap') st.b.cards = p.cards.slice();
    if (p.fnEdit) { st.b.fnP = []; st.b.mainP = []; st.b.edFn = true; st.b.prog = st.b.fnP; }
    render(); say(p.say);
  };
  const toDoor = () => { stop(); S.hush(); st = { screen: 'door', bubble: '' }; render(); };

  const hintText = (lv) => `💡 힌트 ${lv} · ${prob().hints[lv - 1]}`;
  const fail = (why) => {
    const b = st.b;
    b.wrong++;
    let msg = why;
    if (b.wrong >= 2) { b.hintLv = Math.min(3, b.hintLv + 1); msg += ' ' + hintText(b.hintLv); }
    b.msg = msg; b.kind = 'bad';
    S.play('bump'); render(); say(msg);
  };
  const showHint = () => {
    const b = st.b; if (b.solved || b.running) return;
    b.hintLv = Math.min(3, b.hintLv + 1);
    b.msg = hintText(b.hintLv); b.kind = 'hint';
    render(); say(b.msg);
  };
  const solve = () => {
    const b = st.b; b.solved = true; b.running = false;
    st.roomHints += b.hintLv;
    b.msg = st.box < 2 ? '딩동댕! 한 군데 고쳤어요.' : '딩동댕! 마지막 고장까지 고쳤어요!'; b.kind = 'ok';
    S.play('ding'); render(); say(b.msg);
    later(() => {
      if (st.box < 2) { st.box++; startBox(); return; }
      const first = !rr.cleared[st.stage];
      rr.cleared[st.stage] = true; save();
      st.screen = 'clear'; st.first = first;
      S.play('tada'); render(); sayClear();
    }, 1400);
  };
  // 스피커 누르기: 켜져 있으면 끄고, 꺼져 있으면 켜고 지금 글을 읽어요
  const toggleSay = (text) => {
    dev.voice = dev.voice === false; save();
    if (dev.voice) { toast('🔊 읽어 주기 켬'); render(); S.say(text); } else { S.hush(); toast('🔇 읽어 주기 끔 · 다시 누르면 켜져요'); render(); }
  };
  const sayClear = () => say(clearText());
  const clearText = () => {
    const s = stageOf(st.stage);
    return `${st.stage + 1}번 기계가 다시 움직여요! ${st.roomHints ? '힌트를 보고 끝까지 해냈어요!' : '힌트 없이 혼자 해냈어요!'} ${iga(s.toyName)} 나왔어요. ${s.lesson}`;
  };

  // ---------- 고르기 · 채우기 · 틀린 칸 ----------
  const choose = (i) => {
    const p = prob(); const b = st.b; if (b.solved || b.running) return;
    b.chosen = i;
    if (p.grids && p.choices[i].prog) b.gres = p.grids.map((g) => E.runOn(g, p.choices[i].prog).ok);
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
    if (usedOf(p, b) >= p.limit) { b.msg = `블록은 ${p.limit}개까지만!${p.fnEdit ? ' 되풀이되는 묶음을 ⭐ 내 블록에 넣어 봐요.' : p.palette.includes('LOOP') ? ((p.nest || 1) > 1 ? ' 반복 안에 반복을 넣어 묶어 봐요.' : ' 반복으로 묶어 봐요.') : ' 빼기로 고쳐 봐요.'}`; b.kind = 'info'; S.play('bump'); render(); return; }
    if (t === 'FN' && b.edFn) { b.msg = '내 블록 안에는 ⭐를 넣지 않아요. 프로그램 칸을 눌러요.'; b.kind = 'info'; render(); return; }
    if (t === 'LOOP' || t === 'UNTIL') {
      const max = p.nest || 1;
      if (b.depth >= max) { b.msg = max === 1 ? '반복 안에 반복은 넣지 않아요. 먼저 반복을 닫아요.' : `반복은 ${max}겹까지 넣을 수 있어요. 먼저 반복을 닫아요.`; b.kind = 'info'; render(); return; }
      contAt(b).push(t === 'UNTIL' ? { t, body: [] } : { t, n: 2, body: [] }); b.depth++;
      b.msg = t === 'UNTIL' ? '문에 닿을 때까지 되풀이할 블록을 눌러요.' : b.depth > 1 ? '안쪽 반복에 넣을 블록을 눌러요. 숫자를 누르면 횟수가 바뀌어요.' : '반복 안에 넣을 블록을 눌러요. 숫자를 누르면 횟수가 바뀌어요.';
      b.kind = 'info';
    } else { contAt(b).push({ t }); b.msg = ''; }
    S.play('click'); render();
  };
  // 빼기: 맨 끝 블록 하나. 닫힌 반복이면 다시 열고 그 안의 끝 블록을 빼요
  const undo = () => {
    const b = st.b; if (b.running || b.solved || !b.prog.length) return;
    for (;;) {
      const c = contAt(b);
      if (!c.length) { if (b.depth > 0) { b.depth--; contAt(b).pop(); } break; }
      const x = c[c.length - 1];
      if (E.isLoop(x) && x.body.length) { b.depth++; continue; }
      c.pop(); break;
    }
    b.pickFor = -1; b.lights = []; b.over = 0; b.msg = '';
    S.play('undo'); render();
  };
  // 내 블록 칸 ↔ 프로그램 칸 (열린 반복은 먼저 닫아요)
  const edTo = (arg) => {
    const b = st.b; if (b.running || b.solved) return;
    if (b.depth) { b.msg = '반복을 먼저 닫아요.'; b.kind = 'info'; render(); return; }
    b.edFn = arg === 'fn'; b.prog = b.edFn ? b.fnP : b.mainP; b.pickFor = -1;
    b.msg = b.edFn ? '⭐ 내 블록 안에 넣을 블록을 눌러요.' : '프로그램에 블록을 넣어요. ⭐를 누르면 내 블록을 꺼내 써요.'; b.kind = 'info';
    S.play('click'); render();
  };
  const closeLoop = () => {
    const b = st.b; if (!b.depth) return;
    if (!contAt(b).length) { b.msg = '반복 안에 블록을 먼저 넣어요.'; b.kind = 'info'; render(); return; }
    b.depth--; b.msg = ''; S.play('click'); render();
  };
  const pickN = (arg) => { const b = st.b; if (b.running || b.solved) return; b.pickFor = String(b.pickFor) === String(arg) ? -1 : String(arg); render(); };
  const setLoopN = (arg) => {
    const b = st.b; const j = arg.lastIndexOf(':'); const node = E.at(b.prog, arg.slice(0, j));
    if (node) node.n = +arg.slice(j + 1);
    b.pickFor = -1; b.lights = []; b.over = 0; S.play('click'); render();
  };
  const emptyLoop = (list) => list.some((x) => E.isLoop(x) && (!x.body.length || emptyLoop(x.body)));

  // ---------- 실행 ----------
  const gridRoot = () => (st.b && st.b.gi != null ? app.querySelector(`.grid[data-g="${st.b.gi}"]`) || app : app);
  const botEl = () => gridRoot().querySelector('.bot');
  const moveBot = (r, c, bump) => {
    st.b.botAt = [r, c];
    const el = botEl(); if (!el) return;
    el.style.setProperty('--r', r); el.style.setProperty('--c', c);
    el.classList.toggle('bump', !!bump);
  };
  const lightCell = (r, c) => { const k = E.key(r, c); if (!st.b.lit.includes(k)) st.b.lit.push(k); const el = gridRoot().querySelector(`.cell[data-rc="${E.key(r, c)}"]`); if (el) el.classList.add('lit'); };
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
    const thing = room === ROOMS[2] ? '부품' : '장난감';
    if (res.why === 'nopick') return `${res.stepNo}번째에서 줍기를 했는데 거기엔 ${thing}이 없어요.`;
    if (res.why === 'toys') return `${thing} ${res.left}개를 아직 못 주웠어요.`;
    if (res.why === 'order') return `${res.stepNo}번째에서 ${res.got}번 부품을 주웠어요. ${res.want}번 부품을 먼저 주워야 해요.`;
    if (res.why === 'short') {
      const dr = g.door[0] - res.at[0]; const dc = g.door[1] - res.at[1];
      const parts = [];
      if (dc) parts.push(`${dc > 0 ? '오른쪽' : '왼쪽'} ${Math.abs(dc)}칸`);
      if (dr) parts.push(`${dr > 0 ? '아래' : '위'} ${Math.abs(dr)}칸`);
      return `반디가 문까지 못 갔어요. ${parts.join(', ')} 더 가야 해요.`;
    }
    if (res.why === 'long') return '반디가 문에 닿지 못하고 계속 돌기만 해요.';
    return '반디가 길을 잃었어요.';
  };
  // 격자 위에서 움직이기: 한 걸음씩 그리고 끝나면 done(res)
  const animate = (g, acts, done) => {
    const b = st.b; let res = E.simulate(g, acts); const id = ++runId;
    if (acts.long && (res.ok || res.stepNo >= acts.length)) res = { ...res, ok: false, why: 'long' }; // 문까지 반복이 끝나지 않음
    b.running = true; b.msg = ''; b.lights = []; b.lit = []; b.taken = []; b.botAt = null;
    render();
    moveBot(g.start[0], g.start[1]); lightCell(g.start[0], g.start[1]);
    res.steps.forEach((s, i) => later(() => {
      if (runId !== id) return;
      moveBot(s.r, s.c); lightCell(s.r, s.c);
      if (s.pick) { b.taken.push(s.pick); const el = gridRoot().querySelector(`.cell[data-rc="${s.pick}"]`); if (el) el.classList.add('taken'); S.play('pick'); }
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
    const main = p.fnEdit ? b.mainP : b.prog;
    if (!main.length) { b.msg = p.fnEdit ? '프로그램 칸에 블록을 넣어 줘!' : '블록을 먼저 넣어 줘!'; b.kind = 'info'; render(); return; }
    if (p.fnEdit && E.hasFn(main) && !b.fnP.length) { b.msg = '⭐ 내 블록이 비었어요. 내 블록 칸에 블록을 넣어요.'; b.kind = 'info'; render(); return; }
    b.pickFor = -1; b.loopOpen = false;
    if (emptyLoop(main) || (p.fnEdit && emptyLoop(b.fnP))) { b.msg = '빈 반복이 있어요. 반복 안에 블록을 넣어요.'; b.kind = 'info'; render(); return; }
    b.depth = 0;
    if (p.kind === 'loopify') return runLoopify();
    if (p.kind === 'buildall') return runAll();
    animate(p.grid, E.expand(p.fnEdit ? E.withFn(main, b.fnP) : b.prog, p.grid), (res, id) => {
      if (res.ok) { solve(); return; }
      fail(whyText(res, p.grid) + moreTip(p, b)); resetGrid(p.grid, id);
    });
  };
  const moreTip = (p, b) => {
    if (p.fnEdit) return E.hasFn(b.mainP) ? '' : ' ⭐ 내 블록을 만들어 꺼내 써 볼까요?';
    if (!E.hasLoop(b.prog) && p.palette.includes('LOOP')) return ' 반복 블록을 써 볼까요?';
    if ((p.nest || 1) > 1 && E.depth(b.prog) < 2 && E.count(b.prog) >= p.limit) return ' 반복 안에 반복을 넣어 볼까요?';
    return '';
  };
  // 여러 길: 같은 블록으로 한 길씩 차례로 가 봐요
  const runAll = () => {
    const p = prob(); const b = st.b; b.gres = [];
    const go = (gi) => {
      b.gi = gi; const g = p.grids[gi];
      animate(g, E.expand(b.prog, g), (res, id) => {
        b.gres[gi] = res.ok;
        if (!res.ok) {
          fail(`${gi + 1}번 길: ${whyText(res, g)}${moreTip(p, b)}`);
          later(() => { if (runId === id && !b.solved) { Object.assign(b, { gi: null, lit: [], taken: [], botAt: null, gres: null }); render(); } }, 1600);
          return;
        }
        if (gi + 1 < p.grids.length) { b.running = true; render(); later(() => { if (runId === id) go(gi + 1); }, 450); return; }
        b.gi = null; solve();
      });
    };
    go(0);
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
      const tot = E.expand(fillN(p.prog, k)).filter((t) => t === 'PUT').length; const sh = p.scene.shelf;
      const gap = tot > 8 ? 260 : 420;
      const id = ++runId; b.running = true; b.filled = 0; b.spill = false; b.msg = ''; render();
      for (let i = 0; i < tot; i++) later(() => { if (runId !== id) return; if (i < sh) b.filled = i + 1; else b.spill = true; S.play(i < sh ? 'put' : 'bump'); render(); }, 250 + i * gap);
      later(() => {
        if (runId !== id) return;
        b.running = false;
        if (k === p.ans) { solve(); return; }
        fail(tot < sh ? `곰 인형을 ${tot}번 넣었어요. 빈 상자가 ${sh - tot}개 남았어요.` : `상자가 다 찼는데 ${tot - sh}번 더 넣어서 곰 인형이 넘쳤어요.`);
        later(() => { if (runId === id && !b.solved) { b.filled = 0; b.spill = false; b.chosen = null; render(); } }, 1600);
      }, 250 + tot * gap + 200);
      return;
    }
    const prog = fillN(p.prog, k);
    animate(p.scene, E.expand(prog, p.scene), (res, id) => {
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
    animate(p.scene, E.expand(full(p, p.prog), p.scene), (res, id) => {
      if (b.guess[0] === p.ans[0] && b.guess[1] === p.ans[1]) { solve(); return; }
      fail(`반디는 ${p.ans[0] + 1}줄 ${p.ans[1] + 1}칸에 섰어요. 고른 칸이 아니에요.`);
      resetGrid(p.scene, id);
      later(() => { if (runId === id && !b.solved) { b.guess = null; render(); } }, 1550);
    });
  };
  // 고장 난 블록 고치기: 누를 때마다 다음 방향으로, 바꾼 블록은 하나만
  // 바꿀 수 있는 개수(changes, 없으면 1)를 넘으면 가장 먼저 바꾼 것을 원래대로 돌려요
  const fixTap = (arg) => {
    const p = prob(); const b = st.b; if (b.running || b.solved) return;
    const isN = String(arg).endsWith('#n'); const path = isN ? String(arg).slice(0, -2) : String(arg);
    const key = path + (isN ? '#n' : '');
    const next = E.clone(b.prog); const node = E.at(next, path); const orig = E.at(p.prog, path);
    if (isN) { const ns = p.nOpts; node.n = ns[(ns.indexOf(node.n) + 1) % ns.length]; } else { const o = p.options; node.t = o[(o.indexOf(node.t) + 1) % o.length]; }
    const chg = (b.chg || []).filter((k) => k !== key);
    if (isN ? node.n !== orig.n : node.t !== orig.t) chg.push(key);
    while (chg.length > (p.changes || 1)) {
      const k = chg.shift(); const n = k.endsWith('#n'); const pp = n ? k.slice(0, -2) : k;
      if (n) E.at(next, pp).n = E.at(p.prog, pp).n; else E.at(next, pp).t = E.at(p.prog, pp).t;
    }
    b.chg = chg; b.prog = next; b.msg = ''; S.play('click'); render();
  };
  const runFix = () => {
    const p = prob(); const b = st.b; if (b.running || b.solved) return;
    animate(p.grid, E.expand(p.main ? E.withFn(p.main, b.prog) : full(p, b.prog), p.grid), (res, id) => {
      if (res.ok) { solve(); return; }
      fail(whyText(res, p.grid));
      resetGrid(p.grid, id);
    });
  };
  // 실행해 보기 (고르기 문제): 반디가 직접 움직여 보고, 맞히는 건 아이가 해요
  const demo = () => {
    const p = prob(); const b = st.b; if (b.running || b.solved) return;
    animate(p.scene, E.expand(p.show, p.scene), (res, id) => {
      b.msg = `${res.ok ? '문까지 잘 갔어요.' : whyText(res, p.scene)} 왜 그럴까요?`; b.kind = 'info';
      render(); say(b.msg); resetGrid(p.scene, id);
    });
  };


  // ---------- 3번 방: 카드 순서 ----------
  const ordPick = (i) => {
    const p = prob(); const b = st.b; if (b.solved || b.badAt != null) return;
    i = +i; if (b.seq.includes(i) || b.seq.length >= p.ans.length) return;
    b.seq.push(i); b.msg = ''; S.play('put'); render();
    if (b.seq.length < p.ans.length) return;
    const k = b.seq.findIndex((c, j) => p.cards[c] !== p.ans[j]);
    if (k < 0) { solve(); return; }
    b.badAt = k;
    fail(`${k + 1}번째 칸에 ${eul(cardName(p.cards[b.seq[k]]))} 놓았는데, 아직 그 차례가 아니에요.`);
    later(() => { if (!b.solved) { b.seq = b.seq.slice(0, k); b.badAt = null; render(); } }, 1400);
  };
  const ordUndo = () => { const b = st.b; if (b.solved || !b.seq.length || b.badAt != null) return; b.seq.pop(); S.play('undo'); render(); };
  const swapTap = (i) => {
    const p = prob(); const b = st.b; if (b.solved || b.running) return;
    i = +i;
    if (b.sel == null) { b.sel = i; b.msg = ''; S.play('click'); render(); return; }
    if (b.sel === i) { b.sel = null; render(); return; }
    const before = b.cards.slice();
    const j = b.sel; [b.cards[i], b.cards[j]] = [b.cards[j], b.cards[i]]; b.sel = null; S.play('put');
    if (b.cards.every((c, k) => c === p.ans[k])) { render(); solve(); return; }
    // 바뀐 곳이 두 군데인 문제: 두 장이 모두 제자리로 갔으면 그대로 두고 다음 곳을 찾아요
    if ((p.swaps || 1) > 1 && b.cards[i] === p.ans[i] && b.cards[j] === p.ans[j]) {
      b.msg = '한 군데 고쳤어요! 바뀐 곳이 하나 더 있어요.'; b.kind = 'info'; render(); say(b.msg); return;
    }
    b.running = true;
    const wa = cardName(b.cards[i]); fail(`${wa}${hasJong(wa) ? '과' : '와'} ${eul(cardName(b.cards[j]))} 바꿨는데 아직 순서가 맞지 않아요. 다른 두 카드를 찾아봐요.`);
    later(() => { if (!b.solved) { b.cards = before; b.running = false; render(); } }, 1400);
  };

  // ---------- 3번 방: 블록 순서 · 버그 ----------
  const gchoose = (i) => {
    const p = prob(); const b = st.b; if (b.running || b.solved) return;
    i = +i; b.chosen = i; S.play('click');
    animate(p.grid, E.expand(gRun(p, p.choices[i])), (res, id) => {
      if (i === p.ans) { solve(); return; }
      fail('아니에요. ' + p.why[i]); resetGrid(p.grid, id);
      later(() => { if (runId === id && !b.solved) { b.chosen = null; render(); } }, 1550);
    });
  };
  const bugTap = (i) => {
    const p = prob(); const b = st.b; if (b.running || b.solved) return;
    i = +i; b.chosen = i;
    if (i === p.ans) { solve(); return; }
    fail(i < p.ans ? `${i + 1}번째 블록은 맞아요. 더 뒤에서 찾아봐요.` : `${i + 1}번째보다 앞에 틀린 블록이 있어요.`);
  };
  const bugRun = () => {
    const p = prob(); const b = st.b; if (b.running || b.solved) return;
    b.chosen = null;
    animate(p.grid, E.expand(p.prog), (res, id) => {
      b.msg = whyText(res, p.grid) + ' 어느 블록이 틀렸을까요?'; b.kind = 'info';
      S.play('bump'); render(); say(b.msg); resetGrid(p.grid, id);
    });
  };
  const sfTap = (i) => {
    const b = st.b; if (b.running || b.solved) return;
    i = +i;
    if (b.sel == null) { b.sel = i; b.msg = ''; S.play('click'); render(); return; }
    if (b.sel === i) { b.sel = null; render(); return; }
    const j = b.sel; [b.prog[i], b.prog[j]] = [b.prog[j], b.prog[i]]; b.sel = null; S.play('put'); render();
  };
  const sfReset = () => { const b = st.b; if (b.running || b.solved) return; b.prog = E.clone(prob().prog); b.sel = null; b.msg = ''; S.play('undo'); render(); };
  const delTap = (i) => {
    const b = st.b; if (b.running || b.solved) return;
    i = +i; b.del = b.del === i ? -1 : i; b.msg = ''; S.play(b.del < 0 ? 'undo' : 'click'); render();
  };
  const runEdit = () => {
    const p = prob(); const b = st.b; if (b.running || b.solved) return;
    b.sel = null;
    animate(p.grid, E.expand(p.kind === 'delfix' ? delProg(p, b) : b.prog), (res, id) => {
      if (res.ok) { solve(); return; }
      fail(whyText(res, p.grid)); resetGrid(p.grid, id);
    });
  };

  // ---------- 2번 방: 나누기 · 고르기 ----------
  const binName = (id) => binOf(id)[1];
  const sortWhy = (rule, x, bin) => {
    const line = C.whichLine(rule, x); const to = C.sortOne(rule, x);
    const c = rule.rules[line] && rule.rules[line].c;
    const w = c && ifWord(c, true); // 읽어 줄 때도 들리게 그림 대신 이름으로
    if (C.linePath(rule, x).length > 1) return `아니에요. ${eun(nm(x))} 규칙 카드를 따라가면 ${binName(to)}로 가요.`;
    if (line >= 0) return `아니에요. ${eun(nm(x))} 「만약 ${w}」 줄에 맞아서 ${binName(to)}로 가요.`;
    return `아니에요. ${eun(nm(x))} 어느 만약에도 맞지 않아서 아니면 쪽, ${binName(to)}로 가요.`;
  };
  const sortTo = (bin) => {
    const p = prob(); const b = st.b; if (b.solved) return;
    const x = p.items[b.si]; if (x == null) return;
    if (C.sortOne(p.rule, x) !== bin) { fail(sortWhy(p.rule, x, bin)); return; }
    (b.placed[bin] = b.placed[bin] || []).push(x); b.si++; b.msg = '';
    S.play('put');
    if (b.si >= p.items.length) { solve(); return; }
    render();
  };
  const oddbin = (arg) => {
    const p = prob(); const b = st.b; if (b.solved) return;
    const [bin, k] = arg.split(':'); const x = p.result[bin][+k];
    b.chosen = arg;
    if (bin === p.ans[0] && +k === p.ans[1]) { solve(); return; }
    fail(`${eun(nm(x))} ${binName(bin)}에 맞게 들어갔어요. 다른 과자를 찾아봐요.`);
  };

  // ---------- 2번 방: 과자 길 위에서 움직이기 ----------
  const whyT = (res, w) => {
    if (res.why === 'hole') return `앗! ${res.stepNo}번째에 구멍에 빠졌어요.`;
    if (res.why === 'out') return '앗! 길 밖으로 나가려 했어요.';
    if (res.why === 'nopick') return `${res.stepNo}번째에 줍기를 했는데 거기엔 과자가 없어요.`;
    if (res.why === 'short') return `반디가 문까지 못 갔어요. ${w.door - res.pos}칸 더 가야 해요.`;
    if (res.why === 'rock') return `앗! ${res.stepNo}번째에 바위에 부딪혔어요.`;
    if (res.why === 'stuck') return '반디가 움직이지 않고 제자리에서 계속 돌아요.';
    const want = C.wants(w).map(nm).join(' · ');
    if (res.why === 'left') return `담을 과자 ${res.left}개를 아직 못 담았어요 (${want}).`;
    if (res.why === 'wrong') return `담으면 안 되는 ${eul(nm(res.wrongItem))} 담았어요. ${want}만 담아요.`;
    return '반디가 너무 오래 움직였어요.';
  };
  const animateT = (w, prog, done) => {
    const b = st.b; const res = C.run(w, prog); const id = ++runId;
    b.running = true; b.msg = ''; b.tpos = 0; b.taken = []; b.basket = []; b.tlit = [0]; b.fall = false;
    render();
    res.steps.forEach((s, i) => later(() => {
      if (runId !== id) return;
      if (s.pick) { b.taken.push(s.pos); b.basket.push(s.pick); S.play('pick'); }
      else { b.tpos = s.pos; if (!b.tlit.includes(s.pos)) b.tlit.push(s.pos); if (s.fall) { b.fall = true; S.play('bump'); } else S.play(s.act === 'HOP' ? 'jump' : 'step'); }
      render();
    }, 250 + i * STEP_MS));
    later(() => { if (runId !== id) return; b.running = false; done(res, id); }, 250 + res.steps.length * STEP_MS + 200);
  };
  const resetT = (id, more) => later(() => {
    if (runId !== id || st.b.solved) return;
    Object.assign(st.b, { tpos: 0, taken: [], basket: [], tlit: [], fall: false }, more || {}); render();
  }, 1600);
  const slot = (i) => {
    const p = prob(); const b = st.b; if (b.running || b.solved) return;
    const o = p.options[+i]; b.slotPick = o; S.play('click');
    animateT(p.world, fillSlot(p.prog, o), (res, id) => {
      if (res.ok) { solve(); return; }
      fail(whyT(res, p.world)); resetT(id, { slotPick: null });
    });
  };
  const tchoose = (i) => {
    const p = prob(); const b = st.b; if (b.running || b.solved) return;
    i = +i; b.chosen = i; S.play('click');
    animateT(p.world, p.ask === 'ok' ? p.choices[i].prog : p.prog, (res, id) => {
      if (i === p.ans) { solve(); return; }
      fail('아니에요. ' + p.why[i]); resetT(id, { chosen: null });
    });
  };
  const twhere = (k) => {
    const p = prob(); const b = st.b; if (b.running || b.solved) return;
    b.guess = +k; S.play('click');
    animateT(p.world, p.prog, (res, id) => {
      if (+k === p.ans) { solve(); return; }
      fail(`반디는 ${p.ans + 1}번째 칸에 섰어요. 고른 칸이 아니에요.`); resetT(id, { guess: null });
    });
  };

  // ---------- 2번 방: 블록 만들기 ----------
  const add2 = (t) => {
    const p = prob(); const b = st.b; if (b.running || b.solved) return;
    b.pickFor = -1;
    if (C.count(b.prog) >= p.limit) { b.msg = `블록은 ${p.limit}개까지만! 반복과 만약으로 줄여 봐요.`; b.kind = 'info'; S.play('bump'); render(); return; }
    const pend = pendingIf(b); const cont = contOf(b);
    const nestOk = upBand() > 1; // 3~6학년: 만약의 할 일이나 아니면 칸에 만약을 또 넣을 수 있어요
    if (t === 'LOOP' || t === 'UNTIL' || t.includes(':')) {
      if (pend && !(nestOk && t.includes(':'))) { b.msg = '만약 블록에 할 일을 먼저 넣어요.'; b.kind = 'info'; render(); return; }
      if (t === 'LOOP' || t === 'UNTIL') {
        if (b.loopOpen) { b.msg = '반복 안에 반복은 넣지 않아요. 먼저 반복을 닫아요.'; b.kind = 'info'; render(); return; }
        b.prog.push(t === 'UNTIL' ? { t, body: [] } : { t, n: 2, body: [] }); b.loopOpen = true;
        b.msg = t === 'UNTIL' ? '문에 닿을 때까지 되풀이할 블록을 눌러요.' : '반복 안에 넣을 블록을 눌러요. 숫자를 누르면 횟수가 바뀌어요.'; b.kind = 'info';
      } else {
        const els = t.startsWith('IFE:');
        const nb = els ? { t: 'IF', c: t.slice(4), body: [], else: [] } : { t: 'IF', c: t.slice(3), body: [] };
        if (pend) { if (!pend.body.length) pend.body.push(nb); else pend.else.push(nb); } else cont.push(nb);
        b.msg = pend ? '안쪽 만약이에요. 할 일을 차례로 눌러요.' : els ? '만약일 때 할 일과 아니면 할 일을 차례로 눌러요.' : '만약일 때 할 일을 눌러요.'; b.kind = 'info';
      }
    } else if (pend) {
      if (!pend.body.length) pend.body.push({ t }); else pend.else.push({ t });
      const still = pendingIf(b);
      b.msg = still ? (still === pend ? '이제 아니면 할 일을 눌러요.' : '바깥 만약의 아니면 할 일을 눌러요.') : '';
    } else { cont.push({ t }); b.msg = ''; }
    S.play('click'); render();
  };
  const undo2 = () => {
    const b = st.b; if (b.running || b.solved || !b.prog.length) return;
    const last = b.prog[b.prog.length - 1];
    if (last.t === 'LOOP' && !b.loopOpen) b.loopOpen = true;
    if ((last.t === 'UNTIL') && !b.loopOpen) b.loopOpen = true;
    const cont = contOf(b);
    // 맨 마지막에 넣은 블록 하나를 빼요 (만약 안의 만약이면 가장 안쪽부터)
    const popIn = (list) => { const x = list[list.length - 1]; const br = x.t === 'IF' ? (x.else && x.else.length ? x.else : x.body.length ? x.body : null) : null; if (br) popIn(br); else list.pop(); };
    if (!cont.length) { b.prog.pop(); b.loopOpen = false; } else popIn(cont);
    b.pickFor = -1; b.msg = ''; S.play('undo'); render();
  };
  const closeLoop2 = () => {
    const b = st.b; const last = b.prog[b.prog.length - 1];
    if (pendingIf(b)) { b.msg = '만약 블록에 할 일을 먼저 넣어요.'; b.kind = 'info'; render(); return; }
    if (last && (last.t === 'LOOP' || last.t === 'UNTIL') && !last.body.length) { b.msg = '반복 안에 블록을 먼저 넣어요.'; b.kind = 'info'; render(); return; }
    b.loopOpen = false; b.msg = ''; S.play('click'); render();
  };
  const emptyIf = (list) => list.some((x) => (x.t === 'IF' && (!x.body.length || (x.else && !x.else.length))) || (x.body && emptyIf(x.body)) || (x.else && emptyIf(x.else)));
  const run2 = () => {
    const p = prob(); const b = st.b; if (b.running || b.solved) return;
    if (!b.prog.length) { b.msg = '블록을 먼저 넣어 줘!'; b.kind = 'info'; render(); return; }
    if (emptyIf(b.prog)) { b.msg = '만약 블록에 할 일이 비어 있어요.'; b.kind = 'info'; render(); return; }
    if (b.prog.some((x) => (x.t === 'LOOP' || x.t === 'UNTIL') && !x.body.length)) { b.msg = '빈 반복이 있어요. 반복 안에 블록을 넣어요.'; b.kind = 'info'; render(); return; }
    b.pickFor = -1; b.loopOpen = false;
    const tip = () => {
      if (!C.hasIf(b.prog)) return ' 만약 블록을 써 볼까요?';
      if (!C.hasLoop(b.prog)) return ' 반복 블록을 써 볼까요?';
      if (p.need === 'until' && !C.hasUntil(b.prog)) return ' 문까지 반복을 써 볼까요?';
      if (p.need === 'nest' && !C.hasNestIf(b.prog)) return ' 아니면 칸에 만약을 또 넣어 볼까요?';
      if (p.need === 'or' && !C.hasOr(b.prog)) return ' 또는이 든 만약을 써 볼까요?';
      return '';
    };
    if (p.kind === 'ifall') { // 길마다 차례로
      b.wres = [];
      const go = (wi) => {
        b.wi = wi; const w = p.worlds[wi];
        animateT(w, b.prog, (res, id) => {
          b.wres[wi] = res.ok;
          if (!res.ok) { fail(`${wi + 1}번 길: ${whyT(res, w)}${tip()}`); resetT(id, { wi: null, wres: null }); return; }
          if (wi + 1 < p.worlds.length) { b.running = true; render(); later(() => { if (runId === id) go(wi + 1); }, 450); return; }
          b.wi = null; solve();
        });
      };
      go(0);
      return;
    }
    animateT(p.world, b.prog, (res, id) => {
      if (res.ok) { solve(); return; }
      fail(whyT(res, p.world) + tip()); resetT(id);
    });
  };

  // ---------- 버튼 ----------
  const isB2 = () => prob().kind === 'ifbuild' || prob().kind === 'ifall';
  const ACT = {
    who: () => { stop(); S.hush(); st = { screen: 'who' }; render(); say('누가 할 차례야? 이름을 눌러 줘.'); },
    whoPick: (id) => { S.play('click'); enterPlayer(id); },
    whoEdit: (id) => { S.play('click'); st = { screen: 'who', edit: id }; render(); if (id === 'new') say('새 친구구나! 이름과 학년을 알려 줘.'); },
    whoBack: () => { st = { screen: 'who' }; render(); },
    grade: (k) => { st.draft = (app.querySelector('#who-name') || {}).value; st.grade = +k; S.play('click'); render(); },
    whoSave: () => {
      const name = ((app.querySelector('#who-name') || {}).value || '').trim().slice(0, 10);
      const p = st.edit === 'new' ? null : players.list.find((x) => x.id === st.edit);
      const g = st.grade != null ? st.grade : p && p.grade;
      if (!name || !g) return;
      if (p) { p.name = name; p.grade = g; savePlayers(); S.play('ding'); st = { screen: 'who' }; render(); return; }
      const id = 'p' + (players.list.reduce((m, x) => Math.max(m, +x.id.slice(1) || 0), 0) + 1);
      players.list.push({ id, name, grade: g });
      S.play('ding'); enterPlayer(id);
      toast(`반가워, ${callName()}! 👋`); render();
    },
    whoDel: (id) => {
      if (st.delAsk !== id) { st.delAsk = id; st.draft = (app.querySelector('#who-name') || {}).value; render(); return; }
      players.list = players.list.filter((x) => x.id !== id);
      try { localStorage.removeItem(recKey(id)); } catch (e) { /* 없음 */ }
      if (players.cur === id) players.cur = null;
      savePlayers(); S.play('undo');
      st = players.list.length ? { screen: 'who' } : { screen: 'who', edit: 'new' }; render();
    },
    sayAsk: () => toggleSay(app.querySelector('.who-main .bubble span').textContent),
    sayWho: () => toggleSay('누가 할 차례야? 이름을 눌러 줘.'),
    voiceSet: () => { S.hush(); st.panel = true; render(); },
    voiceClose: () => { st.panel = false; S.hush(); render(); },
    voiceTry: () => S.say('안녕! 나는 반디야. 이렇게 읽어 줄게.'),
    setVoice: (arg) => {
      const [k, v] = arg.split(':');
      if (k === 'voice') { dev.voice = v === 'on'; save(); S.play('click'); render(); if (dev.voice) S.say('읽어 주기를 켰어요.'); else S.hush(); return; }
      dev[k] = v; save(); applyVoice(); S.play('click'); render(); S.say('안녕! 나는 반디야.');
    },
    sfx: () => { S.on = !S.on; dev.sfx = S.on; save(); if (S.on) S.play('click'); render(); },
    open: (i) => openStage(+i),
    room: (i) => {
      i = +i;
      if (!roomOpen(i)) { st = { screen: 'door', bubble: `${i}번 방 ${ROOMS[i - 1].name}${hasJong(ROOMS[i - 1].name) ? '을' : '를'} 탈출하면 열려!` }; render(); say(st.bubble); return; }
      stop(); S.hush(); setRoom(i);
      if (!rec.seen[room.id] && i > 0) { st = { screen: 'intro', page: 0 }; render(); say(introSay(0)); return; }
      st = { screen: 'door', bubble: '' }; render(); say(doorBubble());
    },
    sayBubble: () => toggleSay(st.bubbleNow),
    toDoor,
    ending: () => {
      stop(); rr.escaped = true; save();
      st = { screen: 'end' }; render(); S.play('door', true);
      const nx = ROOMS[roomNo() + 1];
      say(`${me() ? `${me().grade}학년 ${me().name}, ` : ''}${room.name} 탈출! 반디와 함께 기계 다섯 대를 모두 고쳤어요.${nx ? ` ${roomNo() + 2}번 방 ${nx.name}${hasJong(nx.name) ? '이' : '가'} 열렸어요!` : ''}`);
    },
    sayQ: () => toggleSay(prob().say),
    showIntro: () => { stop(); S.hush(); st = { screen: 'intro', page: 0 }; render(); },
    introNext: () => { st.page = Math.min(intro().length - 1, st.page + 1); S.play('click'); render(); say(introSay(st.page)); },
    introPrev: () => { st.page = Math.max(0, st.page - 1); render(); say(introSay(st.page)); },
    introDone: () => { rec.intro = true; rec.seen[room.id] = true; save(); S.hush(); st = { screen: 'door', bubble: '' }; render(); say(doorBubble()); },
    sayIntro: () => toggleSay(introSay(st.page)),
    sayHow: () => { const s = stageOf(st.stage); toggleSay(`${st.stage + 1}번 기계, ${s.name}. ${s.how}`); },
    startStage,
    hint: showHint,
    choose: (i) => choose(+i),
    fillAdd, fillUndo, odd, playRow, listen,
    add: (t) => (isB2() ? add2(t) : add(t)),
    undo: () => (isB2() ? undo2() : undo()),
    closeLoop: () => (isB2() ? closeLoop2() : closeLoop()),
    run: () => (isB2() ? run2() : run()),
    pickN, setLoopN, edTo, sortTo, oddbin, slot, tchoose, twhere,
    setn, where, fixTap, runFix, demo,
    ordPick, ordUndo, swapTap, gchoose, bugTap, bugRun, sfTap, sfReset, delTap, runEdit,
    sayClear: () => toggleSay(clearText()),
  };
  app.addEventListener('input', (e) => {
    if (e.target.id !== 'who-name') return;
    st.draft = e.target.value;
    const b = app.querySelector('[data-act=whoSave]'); const p = st.edit !== 'new' && players.list.find((x) => x.id === st.edit);
    if (b) b.disabled = !(e.target.value.trim() && (st.grade != null || (p && p.grade)));
  });
  app.addEventListener('keydown', (e) => { if (e.target.id === 'who-name' && e.key === 'Enter') { e.preventDefault(); e.target.blur(); ACT.whoSave(); } });
  app.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled || !app.contains(el)) return;
    const f = ACT[el.dataset.act]; if (f) f(el.dataset.arg);
  });

  render();
})();
