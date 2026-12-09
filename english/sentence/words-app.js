// 📚 단어 공부: 오늘의 단어(복습 + 새 단어 하루 10개) · 내 단어장 · 자주 틀린 단어 연습.
// 복습 간격: 맞히면 상자가 올라가며 1 → 3 → 7 → 14 → 30일 뒤에 다시, 틀리면 다음 날 다시.
// app.js 가 만든 window.SB(화면·소리·기록 도우미)를 쓴다. 기록은 이 기기에만.
'use strict';

window.WordsUI = (() => {
  const NEW_PER_DAY = 10;
  const INT = { 2: 3, 3: 7, 4: 14, 5: 30 }; // 상자 → 다음 복습까지 날 수
  const MASTER = 4; // 이 상자부터 '외웠어요'
  const STATUS = {
    none: { dot: '⚪', name: '아직' },
    learn: { dot: '🟠', name: '배우는 중' },
    hard: { dot: '😵', name: '자주 틀림' },
    done: { dot: '🟢', name: '외웠어요' },
  };
  const sb = () => window.SB;
  const esc = (s) => sb().esc(s);
  const W = () => window.WORDS;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // ---------- 기록 ----------
  const today = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); };
  function ws() {
    const s = sb().store;
    s.words = s.words || { w: {}, day: 0, newToday: 0, focus: null };
    if (s.words.day !== today()) { s.words.day = today(); s.words.newToday = 0; }
    return s.words;
  }
  const rec = (w) => ws().w[w.en];
  function status(w) {
    const r = rec(w);
    if (!r) return 'none';
    if (r.b >= MASTER) return 'done';
    return r.x >= 2 ? 'hard' : 'learn';
  }
  const due = () => W().filter((w) => { const r = rec(w); return r && r.d <= today(); });
  // 새로 배울 단어: 📌 고른 묶음 먼저, 그다음 🌿 실력 → 🌳 도전 차례 (🌱 기초는 📌로 고를 때만)
  function unseen() {
    const list = W().filter((w) => !rec(w));
    const f = ws().focus;
    return [...list.filter((w) => w.pack === f), ...list.filter((w) => w.pack !== f && w.level !== 'basic')];
  }
  const newLeft = () => Math.max(0, NEW_PER_DAY - ws().newToday);
  const hardList = () => W().filter((w) => status(w) === 'hard');
  const posColor = (w) => sb().ROLES[window.WORD_POS[w.pos].role].color;
  const posPill = (w) => `<span class="pill" style="--c:${posColor(w)}">${esc(window.WORD_POS[w.pos].name)}</span>`;
  const levelName = (w) => { const lv = window.WORD_LEVELS[w.level]; return `${lv.emoji} ${lv.name}`; };
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const spellable = (w) => /^[A-Za-z]+$/.test(w.en) && w.en.length <= 10;
  const exHtml = (w, blank) => esc(w.ex).replace(/\{([^}]+)\}/, (_, f) => (blank ? '<span class="blank">?</span>' : `<b class="wmark" style="--c:${posColor(w)}">${f}</b>`));
  const exText = (w) => w.ex.replace(/[{}]/g, '');

  // ---------- 첫 화면 칸 ----------
  function homeBox() {
    const n = { done: 0, learn: 0, hard: 0 };
    for (const w of W()) { const s = status(w); if (s !== 'none') n[s]++; }
    const d = due().length;
    const left = Math.min(newLeft(), unseen().length);
    const todo = d + left;
    return `<section class="word-box">
      <div class="wb-head"><h2>📚 오늘의 단어</h2><span class="small">🟢 ${n.done} · 🟠 ${n.learn} · 😵 ${n.hard}</span></div>
      <p class="muted small">${todo ? `복습 ${d}개 · 새 단어 ${left}개${left ? ` (${levelName(unseen()[0])})` : ''}` : '오늘 할 단어를 모두 했어요! 내일 또 만나요 👋'}</p>
      ${todo ? '<button type="button" class="btn big primary" data-go="wtoday">▶ 오늘의 단어 시작</button>' : ''}
      <div class="wb-btns">
        <button type="button" class="btn" data-go="wbook">📒 내 단어장</button>
        ${n.hard ? `<button type="button" class="btn hint" data-go="whard">😵 자주 틀린 단어 ${n.hard}개</button>` : ''}
      </div>
    </section>`;
  }

  // ---------- 연습 한 판 ----------
  let ses = null;
  function kindFor(w) {
    const b = rec(w) ? rec(w).b : 1;
    if (b <= 1) return pick(['meaning', 'listen']);
    if (b === 2) return pick(['reverse', 'listen']);
    if (b === 3) return spellable(w) ? 'spell' : 'reverse';
    return pick(spellable(w) ? ['blank', 'spell'] : ['blank', 'reverse']);
  }
  function startToday() {
    const steps = [];
    for (const w of sb().shuffle(due()).slice(0, 20)) steps.push({ t: 'q', w, kind: kindFor(w), review: true });
    const nw = unseen().slice(0, newLeft());
    // 새 단어는 5개씩: 보고 듣기 → 뜻 고르기
    for (let g = 0; g < nw.length; g += 5) {
      const grp = nw.slice(g, g + 5);
      for (const w of grp) steps.push({ t: 'intro', w });
      for (const w of sb().shuffle(grp)) steps.push({ t: 'q', w, kind: 'meaning', fresh: true });
    }
    // 마무리: 새 단어를 듣고 고르기 · 철자 블록으로 한 번 더
    sb().shuffle(nw).forEach((w, i) => steps.push({ t: 'q', w, kind: i % 2 === 0 && spellable(w) ? 'spell' : 'listen', fresh: true }));
    begin(steps, 'today', nw);
  }
  function startHard() {
    const steps = [];
    const list = sb().shuffle(hardList()).slice(0, 10);
    for (const w of list) steps.push({ t: 'q', w, kind: 'meaning', drill: true });
    for (const w of sb().shuffle(list)) steps.push({ t: 'q', w, kind: spellable(w) ? 'spell' : 'reverse', drill: true });
    begin(steps, 'hard', []);
  }
  function begin(steps, mode, nw) {
    if (!steps.length) { sb().home(); return; }
    ses = { steps, idx: 0, mode, nw, right: 0, total: 0 };
    prep();
  }

  // 문제 준비: 보기 만들기
  function others(w, n, key) {
    const same = W().filter((x) => x.pack === w.pack && x !== w);
    const rest = W().filter((x) => x.pack !== w.pack);
    const out = [];
    const seen = new Set([key(w).toLowerCase()]);
    for (const x of [...sb().shuffle(same), ...sb().shuffle(rest)]) {
      const k = key(x).toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k); out.push(x);
      if (out.length === n) break;
    }
    return out;
  }
  function prep() {
    const s = ses.steps[ses.idx];
    s.picked = null; s.miss = 0; s.done = false;
    const canHear = sb().canSpeak();
    if (s.t === 'q' && s.kind === 'listen' && !canHear) s.kind = 'meaning';
    const w = s.w;
    if (s.kind === 'meaning') s.opts = sb().shuffle([w, ...others(w, 3, (x) => x.ko)]).map((x) => ({ v: x.en, label: x.ko }));
    if (s.kind === 'reverse' || s.kind === 'listen') s.opts = sb().shuffle([w, ...others(w, 3, (x) => x.en)]).map((x) => ({ v: x.en, label: x.en }));
    if (s.kind === 'blank') {
      // 문장 첫머리 빈칸이면 보기를 모두 대문자로 시작 (정답만 대문자라 티 나지 않게)
      const atStart = w.ex.startsWith('{');
      const fix = (t) => (atStart ? cap(t) : t);
      const sameKind = W().filter((x) => x.pos === w.pos && x !== w && x.en.toLowerCase() !== w.form.toLowerCase());
      const labels = new Set([fix(w.form)]);
      if (w.form.toLowerCase() !== w.en.toLowerCase()) labels.add(fix(w.en)); // 꼬리(s·es) 붙은 모양이면 원래 모양도 보기에
      for (const x of sb().shuffle(sameKind)) { if (labels.size >= 4) break; labels.add(fix(x.en)); }
      s.opts = sb().shuffle([...labels]).map((l) => ({ v: l, label: l }));
      s.answer = fix(w.form);
    } else s.answer = w.en;
    if (s.kind === 'spell') {
      const letters = w.en.split('');
      let order;
      do { order = sb().shuffle(letters.map((_, i) => i)); } while (letters.length > 1 && order.every((v, i) => letters[v] === letters[i]));
      s.letters = letters; s.order = order; s.placed = 0; s.used = new Set();
    }
    render();
    if (s.t === 'intro') { learn(w); sb().say(w.en); }
    if (s.t === 'q' && (s.kind === 'meaning' || s.kind === 'listen')) sb().say(w.en);
  }

  // 새 단어를 처음 보면 단어장에 넣는다 (내일 첫 복습)
  function learn(w) {
    const st = ws();
    if (st.w[w.en]) return;
    st.w[w.en] = { b: 1, d: today() + 1, x: 0 };
    st.newToday++;
    sb().save();
  }
  function grade(s, ok) {
    const r = rec(s.w);
    if (!r) return;
    if (s.review) {
      if (ok) { r.b = Math.min(5, r.b + 1); r.d = today() + INT[r.b]; } else { r.b = 1; r.d = today() + 1; r.x++; }
    } else if (s.drill) {
      if (ok) r.x = Math.max(0, r.x - 1); else { r.x++; r.d = Math.min(r.d, today() + 1); }
    } else if (!ok) r.x++;
    sb().save();
  }

  // ---------- 그리기 ----------
  function render() {
    const s = ses.steps[ses.idx];
    const w = s.w;
    const n = ses.steps.length;
    const top = `<div class="play-top">
        <button type="button" class="link" data-go="wquit">✕ 그만</button>
        <div class="wbar" aria-label="${ses.idx + 1} / ${n}"><i style="width:${(ses.idx / n) * 100}%"></i></div>
        <span class="muted small">${ses.mode === 'hard' ? '😵 연습' : s.review ? '🔁 복습' : '✨ 새 단어'}</span>
      </div>`;
    let body = '';
    if (s.t === 'intro') {
      body = `<div class="wcard">
          <div class="wemoji" aria-hidden="true">${w.emoji}</div>
          <p class="wen" style="--c:${posColor(w)}">${esc(w.en)}</p>
          <p class="wko">${posPill(w)} ${esc(w.ko)}</p>
          <div class="wsay"><button type="button" class="btn ghost" data-go="wsay" data-t="${esc(w.en)}">🔊 단어</button>
            <button type="button" class="btn ghost" data-go="wsay" data-t="${esc(exText(w))}">🔊 예문</button></div>
          <p class="wex">${exHtml(w)}<br><span class="muted small">${esc(w.exKo)}</span></p>
        </div>
        <button type="button" class="btn big primary" data-go="wnext">알았어요 →</button>`;
    } else {
      const done = s.done;
      const ok = done && s.ok;
      let ask = '';
      if (s.kind === 'meaning') ask = `<p class="wq-label">이 단어의 뜻은?</p><p class="wen big" style="--c:${posColor(w)}">${esc(w.en)}</p><button type="button" class="btn ghost" data-go="wsay" data-t="${esc(w.en)}">🔊 다시 듣기</button>`;
      if (s.kind === 'reverse') ask = `<p class="wq-label">영어로 뭐라고 할까요?</p><div class="wemoji small" aria-hidden="true">${w.emoji}</div><p class="wko big">${esc(w.ko)}</p>`;
      if (s.kind === 'listen') ask = `<p class="wq-label">잘 듣고 고르세요</p><button type="button" class="btn speak-big" data-go="wsay" data-t="${esc(w.en)}" aria-label="다시 듣기">🔊</button>`;
      if (s.kind === 'blank') ask = `<p class="wq-label">빈칸에 알맞은 단어는?</p><p class="wex big">${done ? exHtml(w) : exHtml(w, true)}</p><p class="muted">${esc(w.exKo)}</p>`;
      if (s.kind === 'spell') {
        const slots = s.letters.map((ch, i) => `<span class="lslot${i < s.placed ? ' on' : ''}">${i < s.placed ? esc(ch) : ''}</span>`).join('');
        const tray = s.order.filter((i) => !s.used.has(i)).map((i) => `<button type="button" class="letter" data-go="wletter" data-i="${i}">${esc(s.letters[i])}</button>`).join('');
        ask = `<p class="wq-label">철자 블록을 순서대로 놓아요</p><div class="wemoji small" aria-hidden="true">${w.emoji}</div><p class="wko big">${esc(w.ko)}</p>
          <button type="button" class="btn ghost" data-go="wsay" data-t="${esc(w.en)}">🔊 듣기</button>
          <div class="lslots${s.shake ? ' shake' : ''}">${slots}</div>
          ${done ? '' : `<div class="letters">${tray}</div>`}`;
      }
      const opts = s.opts && s.kind !== 'spell'
        ? `<div class="wopts">${s.opts.map((o) => `<button type="button" class="choice wopt${done && o.v === s.answer ? ' right' : ''}${done && o.v === s.picked && !ok ? ' wrong' : ''}" data-go="wpick" data-v="${esc(o.v)}"${done ? ' disabled' : ''}>${esc(o.label)}</button>`).join('')}</div>` : '';
      let msg = '<p class="msg empty" aria-hidden="true"></p>';
      if (done) {
        const card = `<span class="wans">${w.emoji} <b>${esc(w.en)}</b> = ${esc(w.ko)}</span><span class="wexline">${exHtml(w)} <span class="muted small">${esc(w.exKo)}</span></span>`;
        msg = `<p class="msg ${ok ? 'good' : 'bad'}" role="status">${ok ? '👍 맞아요!' : '🤔 이렇게 외워 봐요'}${card}</p>`;
      } else if (s.kind === 'spell' && s.miss) msg = `<p class="msg hint" role="status">🤔 다시! ${s.placed + 1}번째 글자를 찾아봐요. (${s.miss}/3)</p>`;
      body = `<div class="wcard q">${ask}</div>${opts}${msg}
        ${done ? `<button type="button" class="btn big primary" data-go="wnext">${ses.idx === n - 1 ? '결과 보기' : '다음 →'}</button>` : ''}`;
    }
    sb().show(`<section class="panel words">${top}${body}</section>`);
  }

  function answer(ok) {
    const s = ses.steps[ses.idx];
    s.done = true; s.ok = ok;
    ses.total++; if (ok) ses.right++;
    grade(s, ok);
    render();
    sb().say(s.kind === 'blank' ? exText(s.w) : s.w.en);
  }
  function wpick(v) {
    const s = ses && ses.steps[ses.idx];
    if (!s || s.done) return;
    s.picked = v;
    answer(v === s.answer);
  }
  function wletter(i) {
    const s = ses && ses.steps[ses.idx];
    if (!s || s.done) return;
    s.shake = false;
    if (s.letters[i] === s.letters[s.placed]) {
      s.used.add(i); s.placed++;
      if (s.placed === s.letters.length) { answer(s.miss === 0); return; }
    } else {
      s.miss++; s.shake = true;
      if (s.miss >= 3) { s.placed = s.letters.length; s.order.forEach((k) => s.used.add(k)); answer(false); return; }
    }
    render();
  }
  function next() {
    if (!ses) return;
    ses.idx++;
    if (ses.idx < ses.steps.length) { prep(); return; }
    finish();
  }
  function finish() {
    const { right, total, nw, mode } = ses;
    const s = total === 0 ? 3 : right >= total - 1 ? 3 : right >= Math.ceil(total * 0.6) ? 2 : 1;
    const chips = nw.map((w) => `<span class="wchip">${w.emoji} ${esc(w.en)} <span class="muted">${esc(w.ko)}</span></span>`).join('');
    ses = null;
    sb().show(`<section class="panel finish">
      <div class="trophy" aria-hidden="true">${s === 3 ? '🏆' : '🌟'}</div>
      <h2>${mode === 'hard' ? '연습 끝!' : '오늘의 단어 끝!'}</h2>
      <p class="stars">${'⭐'.repeat(s)}<span class="dim">${'☆'.repeat(3 - s)}</span></p>
      <p class="muted">${total}문제 중 ${right}개 맞았어요</p>
      ${nw.length ? `<p class="small"><b>오늘 새로 만난 단어 ${nw.length}개</b> · 내일 복습에 다시 나와요</p><div class="wchips">${chips}</div>` : ''}
      <div class="col">
        <button type="button" class="btn big primary" data-go="wbook">📒 내 단어장</button>
        <button type="button" class="btn ghost" data-go="home">처음으로</button>
      </div></section>`);
  }

  // ---------- 내 단어장 ----------
  function book() {
    const focus = ws().focus;
    let lastLevel = null;
    const order = { mid: 0, jr: 1, basic: 2 }; // 지금 배우는 실력·도전 먼저, 기초는 맨 아래
    const rows = window.WORD_PACKS.slice().sort((x, y) => order[x.level] - order[y.level]).map((pk) => {
      const lv = window.WORD_LEVELS[pk.level];
      const head = pk.level !== lastLevel ? `<h3 class="lv-head">${lv.emoji} ${esc(lv.name)}${pk.level === 'basic' ? ' <span class="muted small">(새 단어로는 안 나와요. 📌로 고르면 나와요)</span>' : ''}</h3>` : '';
      lastLevel = pk.level;
      const n = { none: 0, learn: 0, hard: 0, done: 0 };
      for (const w of pk.words) n[status(w)]++;
      const all = pk.words.length;
      return `${head}<button type="button" class="pack" data-go="wpack" data-p="${pk.id}">
        <span class="st-emoji" aria-hidden="true">${pk.emoji}</span>
        <span class="pk-main"><b>${esc(pk.title)}</b>${focus === pk.id ? ' <span class="pin">📌 먼저 배우는 중</span>' : ''}
          <span class="pkbar"><i class="g" style="width:${(n.done / all) * 100}%"></i><i class="o" style="width:${((n.learn + n.hard) / all) * 100}%"></i></span>
          <span class="muted small">🟢 ${n.done} · 🟠 ${n.learn + n.hard} · ⚪ ${n.none} / ${all}</span></span>
        <span class="go" aria-hidden="true">›</span></button>`;
    }).join('');
    sb().show(`<section class="panel">
      <button type="button" class="link" data-go="home">← 처음으로</button>
      <h2 class="wb-title">📒 내 단어장</h2>
      <p class="muted small">⚪ 아직 · 🟠 배우는 중 · 😵 자주 틀림 · 🟢 외웠어요 (복습을 4번 넘게 맞히면)</p>
      <div class="packs">${rows}</div></section>`);
  }
  function packView(id) {
    const pk = window.WORD_PACKS.find((p) => p.id === id);
    const focus = ws().focus === id;
    const rows = pk.words.map((w) => {
      const s = status(w);
      return `<li class="wrow"><span class="wr-emoji" aria-hidden="true">${w.emoji}</span>
        <span class="wr-main"><b style="--c:${posColor(w)}">${esc(w.en)}</b> <span class="muted">${esc(w.ko)}</span></span>
        <span class="wr-st" title="${STATUS[s].name}">${STATUS[s].dot}</span>
        <button type="button" class="icon" data-go="wsay" data-t="${esc(w.en)}" aria-label="${esc(w.en)} 듣기">🔊</button></li>`;
    }).join('');
    sb().show(`<section class="panel">
      <button type="button" class="link" data-go="wbook">← 내 단어장</button>
      <h2 class="wb-title">${pk.emoji} ${esc(pk.title)} <span class="muted small">${levelName(pk.words[0])}</span></h2>
      ${focus ? '<p class="pin">📌 새 단어를 이 묶음부터 배우고 있어요</p>'
    : `<button type="button" class="btn" data-go="wfocus" data-p="${pk.id}">📌 이 묶음부터 배우기</button>`}
      <ul class="wlist">${rows}</ul></section>`);
  }

  // ---------- 버튼 ----------
  function go(action, b) {
    switch (action) {
      case 'wtoday': startToday(); return true;
      case 'whard': startHard(); return true;
      case 'wbook': ses = null; book(); return true;
      case 'wpack': packView(b.dataset.p); return true;
      case 'wfocus': ws().focus = b.dataset.p; sb().save(); packView(b.dataset.p); return true;
      case 'wsay': sb().say(b.dataset.t, true); return true;
      case 'wpick': wpick(b.dataset.v); return true;
      case 'wletter': wletter(Number(b.dataset.i)); return true;
      case 'wnext': next(); return true;
      case 'wquit': ses = null; sb().home(); return true;
      default: return false;
    }
  }

  return { homeBox, go };
})();
