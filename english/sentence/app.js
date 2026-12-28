// 영어 문장 블록: 한국어 순서를 영어 순서로 바꾸는 연습.
// 한 문장 = ① 영어 순서로 한국어 덩어리 놓기 → ② 같은 자리에 영어 카드 놓기 → ③ 한국어·영어 순서 비교 + 듣기.
// 기록은 이 기기(localStorage)에만 남는다.
'use strict';

(() => {
  const ROLES = window.ROLES;
  const STAGES = window.STAGES;
  const ROUND = 5; // 한 판에 푸는 문장 수
  const KEY = 'kang-sentence-v1';
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------- 기록 ----------
  function load() {
    try { return { done: {}, ch: {}, sound: true, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { done: {}, ch: {}, sound: true }; }
  }
  const store = load();
  store.gram = store.gram || {};
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* 저장 못 해도 계속 */ } }
  const doneCount = (st) => st.items.filter((it) => store.done[it.key]).length;
  const stars = (st, box) => st.items.reduce((n, it) => n + (box[it.key] || 0), 0);

  // ---------- 소리 ----------
  const synth = window.speechSynthesis || null;
  function voice() {
    const vs = synth ? synth.getVoices().filter((v) => /^en[-_]/i.test(v.lang)) : [];
    const us = vs.filter((v) => /en[-_]US/i.test(v.lang));
    const pool = us.length ? us : vs;
    return pool.find((v) => /(Samantha|Google US English|Aria|Jenny|Ava|Allison|Natural|Premium|Enhanced)/i.test(v.name)) || pool[0] || null;
  }
  function say(text) {
    if (!synth || !store.sound) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = voice();
    if (v) u.voice = v;
    u.lang = v ? v.lang : 'en-US';
    u.rate = 0.8;
    setTimeout(() => synth.speak(u), 40);
  }
  if (synth) synth.getVoices();

  // ---------- 작은 도우미 ----------
  const pill = (role, extra = '') => role === '…'
    ? '<span class="pill more">…</span>'
    : `<span class="pill${extra}" style="--c:${ROLES[role].color}">${esc(ROLES[role].name)}</span>`;
  const ruleBar = (st) => st.rule.map(([r, opt]) => pill(r, opt && r !== '…' ? ' opt' : '')).join('<i class="arr">→</i>');
  const sentence = (it) => {
    const words = it.en.map((c) => c.text).join(' ');
    return words.charAt(0).toUpperCase() + words.slice(1) + it.end;
  };
  // marks: 동사 꼬리(s·es·ies)를 색으로 보여 줄지
  const tailOf = (c) => `${esc(c.tail.pre)}<b class="tailmark">${esc(c.tail.tail)}</b>${esc(c.tail.post)}`;
  const enColored = (it, marks = false) => it.en.map((c, i) => {
    let h;
    if (marks && c.tail) h = tailOf(c);
    else h = esc(i === 0 ? c.text.charAt(0).toUpperCase() + c.text.slice(1) : c.text);
    if (i === it.en.length - 1) h += esc(it.end);
    return `<span class="chunk" style="--c:${ROLES[c.role].color}">${h}</span>`;
  }).join(' ');
  const koColored = (it) => it.ko.map((c, i) => `<span class="chunk" style="--c:${ROLES[c.role].color}">${esc(c.text)}${i === it.ko.length - 1 ? (it.end === '?' ? '?' : '.') : ''}</span>`).join(' ');
  const orderRow = (chunks) => chunks.map((c) => pill(c.role)).join('<i class="arr">→</i>');
  function shuffle(a) {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    return b;
  }

  // ---------- 화면 전환 ----------
  const view = $('#view');
  let play = null; // 지금 푸는 판

  function show(html) {
    view.innerHTML = html;
    window.scrollTo(0, 0);
  }

  // ---------- 첫 화면 ----------
  function nextStage() {
    return STAGES.find((st) => doneCount(st) < st.items.length) || null;
  }
  function home() {
    play = null;
    const nx = nextStage();
    const cards = STAGES.map((st) => {
      const d = doneCount(st);
      const all = d === st.items.length;
      return `<article class="stage${all ? ' clear' : ''}">
        <div class="st-head"><span class="st-emoji" aria-hidden="true">${st.emoji}</span>
          <div><b>${st.id}단계 · ${esc(st.title)}</b>
          <div class="rule">${ruleBar(st)}</div></div></div>
        <div class="bar" aria-label="${d}/${st.items.length} 문장 완료"><i style="width:${(d / st.items.length) * 100}%"></i></div>
        <div class="st-foot"><span class="muted">${all ? '✅ ' : ''}${d} / ${st.items.length} 문장 · ⭐ ${stars(st, store.done)}</span>
          <span class="st-btns">
            <button type="button" class="btn" data-go="intro" data-st="${st.id}">연습</button>
            ${all ? `<button type="button" class="btn gold" data-go="challenge" data-st="${st.id}">🏆 도전</button>` : ''}
          </span></div>
      </article>`;
    }).join('');
    show(`
      <section class="hero">
        <p class="lead">한국어는 <b class="k" style="--c:${ROLES.S.color}">누가</b> → <b class="k" style="--c:${ROLES.O.color}">무엇을</b> → <b class="k" style="--c:${ROLES.V.color}">한다</b>,<br>
        영어는 <b class="k" style="--c:${ROLES.S.color}">누가</b> → <b class="k" style="--c:${ROLES.V.color}">한다</b> → <b class="k" style="--c:${ROLES.O.color}">무엇을</b>!</p>
        <p class="muted small">순서가 다른 두 말을 색깔 블록으로 바꿔 보며 영어 문장 만드는 힘을 길러요.</p>
        ${nx ? `<button type="button" class="btn big primary" data-go="intro" data-st="${nx.id}">▶ 이어서 하기 · ${nx.id}단계 ${esc(nx.title)}</button>`
    : '<p class="allclear">🎉 모든 단계를 끝냈어요! 단계마다 🏆 도전에 도전해 보세요.</p>'}
      </section>
      ${window.WordsUI ? window.WordsUI.homeBox() : ''}
      <section class="gram-box">
        <h2>🔧 문법 연습장</h2>
        <div class="gram-cards">
          <button type="button" class="gcard" data-go="gram" data-k="tail"><span class="ge" aria-hidden="true">🐾</span><b>동사 꼬리</b>
            <span class="muted small">He play? He plays?<br>s를 붙일까 말까</span><span class="best">${store.gram.tail ? '최고 ' + '⭐'.repeat(store.gram.tail) : '처음 해 봐요'}</span></button>
          <button type="button" class="gcard" data-go="gram" data-k="basket"><span class="ge" aria-hidden="true">🧺</span><b>s · es · ies 바구니</b>
            <span class="muted small">watches? studies?<br>꼬리를 어떻게 붙일까</span><span class="best">${store.gram.basket ? '최고 ' + '⭐'.repeat(store.gram.basket) : '처음 해 봐요'}</span></button>
        </div>
      </section>
      ${cards}
      <section class="opts">
        <button type="button" class="btn ghost" data-go="sound">${store.sound ? '🔊 소리 켜짐' : '🔇 소리 꺼짐'}</button>
        <button type="button" class="btn ghost" data-go="reset">기록 지우기</button>
      </section>`);
  }

  // ---------- 단계 소개 ----------
  function intro(st) {
    const it = st.items[0];
    show(`
      <section class="panel intro">
        <button type="button" class="link" data-go="home">← 단계 목록</button>
        <h2><span aria-hidden="true">${st.emoji}</span> ${st.id}단계 · ${esc(st.title)}</h2>
        <div class="rule big">${ruleBar(st)}</div>
        ${st.ruleText ? `<p class="muted small">${esc(st.ruleText)}</p>` : ''}
        <p class="tip">💡 ${esc(st.tip)}</p>
        <div class="compare">
          <div class="cmp-row"><span class="tag">한국어</span><div><p class="sent">${koColored(it)}</p><div class="order">${orderRow(it.ko)}</div></div></div>
          <div class="cmp-arrow" aria-hidden="true">⬇ 순서를 바꾸면</div>
          <div class="cmp-row"><span class="tag en">영어</span><div><p class="sent">${enColored(it)}</p><div class="order">${orderRow(it.en)}</div></div></div>
        </div>
        <ol class="how">
          <li><b>①</b> 한국어 덩어리를 <b>영어 순서</b>로 놓아요.</li>
          <li><b>②</b> 같은 자리에 <b>영어 카드</b>를 놓아 문장을 완성해요.</li>
          <li><b>③</b> 두 말의 순서를 비교하고 소리로 들어요.</li>
        </ol>
        <button type="button" class="btn big primary" data-go="start" data-st="${st.id}">시작하기 (${ROUND}문장)</button>
      </section>`);
  }

  // ---------- 한 판 ----------
  function startRound(st, mode) {
    let pool;
    if (mode === 'challenge') pool = shuffle(st.items).slice(0, ROUND);
    else {
      const todo = st.items.filter((it) => !store.done[it.key]);
      const rest = shuffle(st.items.filter((it) => store.done[it.key]));
      pool = todo.slice(0, ROUND);
      if (pool.length < ROUND) pool = pool.concat(rest.slice(0, ROUND - pool.length));
    }
    play = { st, mode, queue: pool, idx: 0, results: [] };
    beginItem();
  }

  function beginItem() {
    const it = play.queue[play.idx];
    play.item = it;
    play.mistakes = 0;
    beginStep(play.mode === 'challenge' ? 'B' : 'A');
  }

  function beginStep(step) {
    const it = play.item;
    play.step = step;
    play.stepMistakes = 0;
    play.msg = null;
    play.shake = -1;
    play.answer = it.en.map((c) => c.id);
    const cards = it.en.map((c) => ({ ...c }));
    if (step === 'B' && it.trap) cards.push({ ...it.trap });
    let order;
    do { order = shuffle(cards.map((c) => c.id)); } while (order.length > 1 && it.en.every((c, i) => order[i] === c.id));
    play.cards = Object.fromEntries(cards.map((c) => [c.id, c]));
    play.tray = order;
    play.slots = it.en.map(() => null);
    play.locked = 0; // 앞에서부터 맞은 칸 수
    renderPlay();
  }

  const inSlots = (id) => play.slots.includes(id);

  function cardHtml(c, where, i) {
    const showColor = play.step === 'A';
    const label = play.step === 'A' ? c.gloss : c.text;
    const style = showColor ? ` style="--c:${ROLES[c.role].color}"` : '';
    const attrs = where === 'slot' ? `data-card="${c.id}" data-from="slot" data-i="${i}"` : `data-card="${c.id}" data-from="tray"`;
    const lock = where === 'slot' && i < play.locked;
    return `<button type="button" class="card${showColor ? ' colored' : ''}${lock ? ' ok' : ''}"${style} ${attrs}${lock ? ' disabled' : ''}>${esc(label)}</button>`;
  }

  function renderPlay() {
    const { st, item: it, step, mode } = play;
    const n = play.queue.length;
    const dots = play.queue.map((_, i) => `<i class="${i < play.idx ? 'd' : i === play.idx ? 'c' : ''}"></i>`).join('');
    const challenge = mode === 'challenge';
    const head = step === 'A'
      ? '① 한국어 덩어리를 <b>영어 순서</b>로 놓아 보세요'
      : challenge ? '🏆 영어 카드만으로 문장을 만들어 보세요' : '② 같은 자리에 <b>영어 카드</b>를 놓아 보세요';
    const slots = play.slots.map((id, i) => {
      const want = it.en[i];
      const cap = step === 'B' && !challenge
        ? `<span class="cap" style="--c:${ROLES[want.role].color}">${esc(want.gloss)}</span>` : '';
      const body = id ? cardHtml(play.cards[id], 'slot', i) : `<span class="hole">${i + 1}</span>`;
      return `<div class="slot${play.shake === i ? ' shake' : ''}${id ? ' filled' : ''}" data-slot="${i}">${cap}${body}</div>`;
    }).join('');
    const tray = play.tray.filter((id) => !inSlots(id)).map((id) => cardHtml(play.cards[id], 'tray')).join('');
    const msg = play.msg ? `<p class="msg ${play.msg.kind}" role="status">${play.msg.html}</p>` : '<p class="msg empty" aria-hidden="true"></p>';

    show(`
      <section class="panel play">
        <div class="play-top">
          <button type="button" class="link" data-go="quit">✕ 그만</button>
          <span class="dots" aria-label="${play.idx + 1} / ${n} 문장">${dots}</span>
          <span class="muted small">${st.id}단계${challenge ? ' · 🏆 도전' : ''}</span>
        </div>
        ${challenge ? '' : `<div class="rule">${st.ruleText ? orderRow(it.en) : ruleBar(st)}</div>`}
        <div class="ko-box">
          <span class="tag">한국어</span>
          <p class="sent">${challenge ? esc(it.ko.map((c) => c.text).join(' ')) + (it.end === '?' ? '?' : '.') : koColored(it)}</p>
        </div>
        <h3 class="step">${head}</h3>
        <div class="slots${step === 'B' && !challenge ? ' capped' : ''}" id="slots">${slots}</div>
        ${msg}
        <div class="tray" id="tray" data-tray>${tray || '<span class="muted small">카드를 모두 놓았어요</span>'}</div>
        <div class="play-btns">
          <button type="button" class="btn ghost" data-go="clear">비우기</button>
          <button type="button" class="btn hint" data-go="hint">💡 힌트</button>
        </div>
        <p class="muted small help">카드를 누르면 빈칸에 차례로 들어가요. 끌어서 원하는 칸에 놓아도 돼요. 놓은 카드를 누르면 다시 빠져요.</p>
      </section>`);
  }

  // 틀린 까닭을 순서 규칙으로 알려 준다
  const TAIL_RULE = '<span class="rulecard">🧍 한 명·하나 (나·너 빼고) → 동사에 꼬리(s) 붙임<br>👥 나·너·여럿 → 그대로</span>';
  function why(i, placed, drill) {
    const it = play.item;
    const want = it.en[i];
    if (placed.trap) {
      if (placed.kind !== 's') return `🤔 ${esc(placed.why)}`;
      return `🤔 ${esc(placed.why)}${TAIL_RULE}${drill ? '<button type="button" class="btn mini" data-go="drill">🐾 꼬리 규칙 3문제 바로 연습</button>' : ''}`;
    }
    const name = (r) => `<b class="k" style="--c:${ROLES[r].color}">${esc(ROLES[r].name)}</b>`;
    if (placed.role === want.role) return `🤔 이 칸은 '${esc(want.gloss)}' 자리예요. 뜻을 다시 보세요.`;
    const prev = i > 0 ? it.en[i - 1].role : null;
    switch (want.role) {
      case 'S': return `🤔 영어 문장은 ${name('S')}부터 시작해요.`;
      case 'X': return i === 0
        ? '🤔 물어볼 때는 Do·Does·Can 같은 말이 <b>맨 앞</b>에 와요!'
        : `🤔 ${name('X')}(can·will·don't)은 ${name('V')} <b>바로 앞</b>에 와요. 한국어처럼 끝에 두지 않아요.`;
      case 'V': return prev === 'X'
        ? `🤔 ${name('X')} 바로 뒤에 ${name('V')}가 와요.`
        : `🤔 한국어는 ${name('V')}가 맨 끝이지만, 영어는 ${name('S')} 바로 뒤에 와요!`;
      case 'O': return `🤔 ${name('O')}은 ${name('V')} 바로 뒤에 와요.`;
      case 'C': return `🤔 am·is·are 뒤에 ${name('C')}이 와요.`;
      case 'M': return `🤔 ${name('M')}는 한국어와 달리 ${name('V')} 뒤쪽에 와요.`;
      case 'P': return placed.role === 'T'
        ? `🤔 ${name('P')}가 먼저, ${name('T')}는 맨 끝이에요!`
        : `🤔 ${name('P')}는 ${name('V')}${it.en.some((c) => c.role === 'O') ? `·${name('O')}` : ''} 뒤에 와요.`;
      case 'T': return `🤔 ${name('T')}는 영어 문장 <b>맨 끝</b>에 와요.`;
      case 'A': return `🤔 영어는 ${name('A')}이 꾸밈 받는 말 <b>뒤에</b> 붙어요. (책상 위의 책 → the book on the desk)`;
      default: return `🤔 이 칸은 '${esc(want.gloss)}' 자리예요.`;
    }
  }

  function check() {
    const i = play.slots.findIndex((id, k) => id !== play.answer[k]);
    if (i === -1) return success();
    const placed = play.cards[play.slots[i]];
    play.mistakes++;
    play.stepMistakes++;
    play.locked = i;
    play.msg = { kind: 'bad', html: why(i, placed, play.stepMistakes < 3) };
    for (let k = i; k < play.slots.length; k++) play.slots[k] = null;
    play.shake = i;
    if (play.stepMistakes >= 3) {
      play.slots = play.answer.slice();
      play.locked = play.slots.length;
      play.msg = { kind: 'show', html: `${play.msg.html}<br>👉 정답을 보여 줄게요. 순서를 잘 봐 두세요!` };
      renderPlay();
      play.busy = true;
      setTimeout(() => { play.busy = false; afterStep(); }, 2600);
      return;
    }
    renderPlay();
  }

  function success() {
    play.locked = play.slots.length;
    play.msg = { kind: 'good', html: play.step === 'A' ? '👍 영어 순서 맞아요! 이제 영어 카드로 바꿔 봐요.' : '🎉 문장 완성!' };
    renderPlay();
    play.busy = true;
    setTimeout(() => { play.busy = false; afterStep(); }, play.step === 'A' ? 1100 : 700);
  }

  function afterStep() {
    if (!play) return;
    if (play.step === 'A') beginStep('B');
    else reveal();
  }

  // 정답 화면: 동사 꼬리가 왜 붙었는지
  function tailNote(it) {
    const v = it.en.find((c) => c.tail);
    const sub = it.en.find((c) => c.role === 'S');
    if (!v || !sub) return '';
    const who = sub.text.charAt(0).toUpperCase() + sub.text.slice(1);
    return `<p class="tailnote">🐾 <b>${esc(who)}</b>: 한 명(하나)이고 나·너가 아니라서 동사에 꼬리 → <b>${tailOf(v)}</b></p>`;
  }

  function reveal() {
    const it = play.item;
    const s = play.mistakes === 0 ? 3 : play.mistakes <= 2 ? 2 : 1;
    play.results.push(s);
    const box = play.mode === 'challenge' ? store.ch : store.done;
    box[it.key] = Math.max(box[it.key] || 0, s);
    save();
    const last = play.idx === play.queue.length - 1;
    show(`
      <section class="panel reveal">
        <div class="stars" aria-label="별 ${s}개">${'⭐'.repeat(s)}<span class="dim">${'☆'.repeat(3 - s)}</span></div>
        <p class="big-en">${enColored(it, true)}</p>
        ${tailNote(it)}
        <button type="button" class="btn ghost" data-go="speak">🔊 다시 듣기</button>
        <div class="compare">
          <div class="cmp-row"><span class="tag">한국어</span><div><p class="sent">${koColored(it)}</p><div class="order">${orderRow(it.ko)}</div></div></div>
          <div class="cmp-row"><span class="tag en">영어</span><div><p class="sent">${enColored(it)}</p><div class="order">${orderRow(it.en)}</div></div></div>
        </div>
        <button type="button" class="btn big primary" data-go="next">${last ? '결과 보기' : '다음 문장 →'}</button>
      </section>`);
    say(sentence(it));
  }

  function finish() {
    const { st, results, mode } = play;
    const got = results.reduce((a, b) => a + b, 0);
    const d = doneCount(st);
    const all = d === st.items.length;
    const nx = STAGES.find((x) => x.id === st.id + 1);
    show(`
      <section class="panel finish">
        <div class="trophy" aria-hidden="true">${got >= results.length * 3 - 1 ? '🏆' : '🌟'}</div>
        <h2>${mode === 'challenge' ? '도전 끝!' : '잘했어요!'}</h2>
        <p class="stars">${results.map((r) => '⭐'.repeat(r)).join(' · ')}</p>
        <p class="muted">${st.id}단계 ${d} / ${st.items.length} 문장 완료</p>
        ${all && mode !== 'challenge' ? '<p class="tip">🎉 이 단계 문장을 모두 만났어요! 이제 🏆 도전(색·힌트 없이 영어만)도 열렸어요.</p>' : ''}
        <div class="col">
          <button type="button" class="btn big primary" data-go="${mode === 'challenge' ? 'challenge' : 'start'}" data-st="${st.id}">한 판 더</button>
          ${all && nx ? `<button type="button" class="btn big" data-go="intro" data-st="${nx.id}">다음 단계 →</button>` : ''}
          <button type="button" class="btn ghost" data-go="home">단계 목록</button>
        </div>
      </section>`);
  }

  // ---------- 🔧 문법 연습장: 🐾 동사 꼬리 · 🧺 바구니 ----------
  const BINS = [
    { k: 's', label: '+s', sub: '대부분' },
    { k: 'es', label: '+es', sub: 's·x·sh·ch·o 끝' },
    { k: 'ies', label: 'y → ies', sub: '자음 + y 끝' },
    { k: 'special', label: '⭐ 특별', sub: '외워 두기' },
  ];
  let gram = null;
  const tailHtml = (base, third) => {
    if (base === 'have') return `<b class="tailmark">${esc(third)}</b>`;
    let k = 0;
    while (k < base.length && base[k] === third[k]) k++;
    return `${esc(third.slice(0, k))}<b class="tailmark">${esc(third.slice(k))}</b>`;
  };
  function spellWhy(base, third) {
    const kind = window.gramKind(base, third);
    if (kind === 'special') return 'have는 특별해요. haves가 아니라 <b>has</b>로 바뀌어요.';
    if (kind === 'ies') return `${esc(base)}는 자음 + y(…${esc(base.slice(-2))})로 끝나서 y를 i로 바꾸고 es를 붙여요.`;
    if (kind === 'es') return `${esc(base)}는 '${esc(base.match(/(sh|ch|s|x|z|o)$/)[0])}'로 끝나서 es를 붙여요.`;
    if (/[aeiou]y$/.test(base)) return `${esc(base)}는 y 앞이 모음(${esc(base.slice(-2, -1))})이라 그냥 s만 붙여요.`;
    return '대부분의 동사는 s만 붙여요.';
  }
  function agreeWhy(q) {
    const { sub } = q;
    if (sub.one) return `${sub.icon} <b>${esc(sub.who)}</b>: 한 명(하나)이고 나·너가 아니라서 꼬리를 붙여요 → <b>${tailHtml(q.base, q.third)}</b>`;
    if (sub.en === 'I' || sub.en === 'You') return `${sub.icon} <b>${esc(sub.who)}</b>에는 꼬리를 붙이지 않아요 → <b>${esc(q.base)}</b>`;
    return `${sub.icon} <b>${esc(sub.who)}</b>: 여럿이라 꼬리를 붙이지 않아요 → <b>${esc(q.base)}</b>`;
  }
  function tailQs(n) {
    const ones = window.GRAM_SUBJECTS.filter((x) => x.one);
    const many = window.GRAM_SUBJECTS.filter((x) => !x.one);
    const verbs = shuffle(window.GRAM_TAIL);
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    // 꼬리 붙임/안 붙임이 반씩 섞이게
    const kinds = shuffle(Array.from({ length: n }, (_, i) => i % 2 === 0));
    return kinds.map((one, i) => {
      const [base, third, tail, ko] = verbs[i % verbs.length];
      const sub = pick(one ? ones : many);
      return { sub, base, third, tail, ko, answer: one ? third : base, opts: shuffle([base, third]) };
    });
  }
  function basketQs() {
    const by = { s: [], es: [], ies: [], special: [] };
    for (const v of window.GRAM_BASKET) by[window.gramKind(v[0], v[1])].push(v);
    const vowelY = shuffle(by.s.filter((v) => /y$/.test(v[0])));
    const plainS = shuffle(by.s.filter((v) => !/y$/.test(v[0])));
    const list = [...plainS.slice(0, 3), vowelY[0], ...shuffle(by.es).slice(0, 4), ...shuffle(by.ies).slice(0, 3), by.special[0]];
    return shuffle(list).map(([base, third, ko]) => ({ base, third, ko, answer: window.gramKind(base, third) }));
  }
  function startGram(kind, n, back) {
    gram = { kind, qs: kind === 'tail' ? tailQs(n) : basketQs(), idx: 0, right: 0, picked: null, back };
    renderGram();
  }
  function renderGram() {
    const g = gram;
    const q = g.qs[g.idx];
    const dots = g.qs.map((_, i) => `<i class="${i < g.idx ? 'd' : i === g.idx ? 'c' : ''}"></i>`).join('');
    const done = g.picked !== null;
    const ok = done && g.picked === q.answer;
    let body;
    if (g.kind === 'tail') {
      const blank = done ? `<b class="filled">${q.answer === q.base ? esc(q.base) : tailHtml(q.base, q.third)}</b>` : '<span class="blank">?</span>';
      body = `
        <div class="gq">
          <div class="sub-icon" aria-hidden="true">${q.sub.icon}</div>
          <p class="gsent"><span class="chunk" style="--c:${ROLES.S.color}">${esc(q.sub.en)}</span> ${blank} ${esc(q.tail)}.</p>
          <p class="muted">${esc(q.sub.ko)} ${esc(q.ko)}.</p>
        </div>
        <p class="rulecard">🧍 한 명·하나 (나·너 빼고) → 꼬리 붙임 &nbsp;·&nbsp; 👥 나·너·여럿 → 그대로</p>
        <div class="choices">${q.opts.map((o) => `<button type="button" class="choice${done && o === q.answer ? ' right' : ''}${done && o === g.picked && !ok ? ' wrong' : ''}" data-go="gpick" data-v="${esc(o)}"${done ? ' disabled' : ''}>${esc(o)}</button>`).join('')}</div>`;
    } else {
      body = `
        <div class="gq">
          <p class="gverb">${done ? `${esc(q.base)} → ${tailHtml(q.base, q.third)}` : esc(q.base)}</p>
          <p class="muted">${esc(q.ko)} · He, She 와 쓸 때 꼬리를 어떻게 붙일까요?</p>
        </div>
        <div class="bins">${BINS.map((b) => `<button type="button" class="choice bin${done && b.k === q.answer ? ' right' : ''}${done && b.k === g.picked && !ok ? ' wrong' : ''}" data-go="gpick" data-v="${b.k}"${done ? ' disabled' : ''}><b>${esc(b.label)}</b><span>${esc(b.sub)}</span></button>`).join('')}</div>`;
    }
    let msg = '<p class="msg empty" aria-hidden="true"></p>';
    if (done) {
      const reason = g.kind === 'tail'
        ? agreeWhy(q) + (q.answer === q.third && window.gramKind(q.base, q.third) !== 's' ? `<br>✏️ ${spellWhy(q.base, q.third)}` : '')
        : spellWhy(q.base, q.third);
      msg = `<p class="msg ${ok ? 'good' : 'bad'}" role="status">${ok ? '👍 맞아요! ' : '🤔 '}${reason}</p>`;
    }
    show(`
      <section class="panel gram">
        <div class="play-top">
          <button type="button" class="link" data-go="gquit">${g.back ? '← 문장으로' : '✕ 그만'}</button>
          <span class="dots" aria-label="${g.idx + 1} / ${g.qs.length}">${dots}</span>
          <span class="muted small">${g.kind === 'tail' ? '🐾 동사 꼬리' : '🧺 바구니'}</span>
        </div>
        ${body}
        ${msg}
        ${done ? `<button type="button" class="btn big primary" data-go="gnext">${g.idx === g.qs.length - 1 ? '결과 보기' : '다음 →'}</button>` : ''}
      </section>`);
  }
  function gpick(v) {
    const g = gram;
    if (!g || g.picked !== null) return;
    g.picked = v;
    const q = g.qs[g.idx];
    if (v === q.answer) g.right++;
    renderGram();
    if (g.kind === 'tail') say(`${q.sub.en} ${q.answer} ${q.tail}.`);
    else say(`${q.base}, ${q.third}`);
  }
  function gnext() {
    const g = gram;
    if (!g) return;
    g.idx++;
    g.picked = null;
    if (g.idx < g.qs.length) { renderGram(); return; }
    const n = g.qs.length;
    if (g.back) {
      show(`<section class="panel finish"><div class="trophy" aria-hidden="true">🐾</div>
        <h2>${g.right} / ${n} 맞았어요!</h2>
        <p class="rulecard">🧍 한 명·하나 (나·너 빼고) → 꼬리 붙임<br>👥 나·너·여럿 → 그대로</p>
        <button type="button" class="btn big primary" data-go="gquit">문장으로 돌아가기 →</button></section>`);
      return;
    }
    const s = g.right >= n - 1 ? 3 : g.right >= Math.ceil(n * 0.6) ? 2 : 1;
    store.gram[g.kind] = Math.max(store.gram[g.kind] || 0, s);
    save();
    show(`<section class="panel finish"><div class="trophy" aria-hidden="true">${s === 3 ? '🏆' : '🌟'}</div>
      <h2>${g.right} / ${n} 맞았어요!</h2>
      <p class="stars">${'⭐'.repeat(s)}<span class="dim">${'☆'.repeat(3 - s)}</span></p>
      <div class="col">
        <button type="button" class="btn big primary" data-go="gram" data-k="${g.kind}">한 판 더</button>
        <button type="button" class="btn ghost" data-go="home">처음으로</button>
      </div></section>`);
  }
  function gquit() {
    const g = gram;
    gram = null;
    if (g && g.back) g.back();
    else home();
  }

  // ---------- 카드 옮기기 ----------
  function place(id, slotIndex) {
    if (!play || play.busy) return;
    const from = play.slots.indexOf(id);
    if (slotIndex == null) {
      slotIndex = play.slots.findIndex((x, k) => x === null && k >= play.locked);
      if (slotIndex === -1) return;
    }
    if (slotIndex < play.locked) return;
    const occupant = play.slots[slotIndex];
    if (from !== -1) play.slots[from] = occupant && from >= play.locked ? occupant : null;
    play.slots[slotIndex] = id;
    afterMove();
  }
  function unplace(id) {
    if (!play || play.busy) return;
    const k = play.slots.indexOf(id);
    if (k >= play.locked) play.slots[k] = null;
    afterMove();
  }
  function afterMove() {
    play.shake = -1;
    if (play.msg && play.msg.kind !== 'bad') play.msg = null;
    if (play.slots.every(Boolean)) { renderPlay(); setTimeout(check, 250); return; }
    renderPlay();
  }
  function hint() {
    if (!play || play.busy || !play.slots) return;
    let i = play.slots.findIndex((id, k) => id !== play.answer[k]);
    if (i === -1) return;
    for (let k = i; k < play.slots.length; k++) play.slots[k] = null;
    play.slots[i] = play.answer[i];
    play.locked = i + 1;
    play.mistakes++;
    const c = play.cards[play.answer[i]];
    afterMove();
    if (play.slots.every(Boolean)) return;
    play.msg = { kind: 'hint', html: `💡 ${i + 1}번째 자리는 <b class="k" style="--c:${ROLES[c.role].color}">${esc(ROLES[c.role].name)}</b> 차례예요.` };
    renderPlay();
  }

  // 누르기 / 끌기
  let drag = null;
  view.addEventListener('pointerdown', (e) => {
    const card = e.target.closest('.card[data-card]');
    if (!card || card.disabled || !play || play.busy) return;
    drag = { id: card.dataset.card, from: card.dataset.from, x: e.clientX, y: e.clientY, el: card, ghost: null, pid: e.pointerId };
  });
  view.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.pid) return;
    const dx = e.clientX - drag.x; const dy = e.clientY - drag.y;
    if (!drag.ghost && Math.hypot(dx, dy) > 8) {
      const r = drag.el.getBoundingClientRect();
      const g = drag.el.cloneNode(true);
      g.classList.add('ghost');
      Object.assign(g.style, { width: `${r.width}px`, left: `${r.left}px`, top: `${r.top}px` });
      document.body.appendChild(g);
      drag.ghost = g; drag.ox = r.left; drag.oy = r.top;
      drag.el.classList.add('lifting');
      try { drag.el.setPointerCapture(e.pointerId); } catch { /* 괜찮음 */ }
    }
    if (drag.ghost) {
      e.preventDefault();
      drag.ghost.style.transform = `translate(${dx}px, ${dy}px)`;
      document.querySelectorAll('.slot.over').forEach((s) => s.classList.remove('over'));
      const under = document.elementFromPoint(e.clientX, e.clientY);
      under?.closest('[data-slot]')?.classList.add('over');
    }
  });
  function endDrag(e, cancel) {
    if (!drag || e.pointerId !== drag.pid) return;
    const d = drag; drag = null;
    if (!d.ghost) return; // 그냥 누른 것: click 이 처리
    d.ghost.remove();
    d.el.classList.remove('lifting');
    // 끌기가 끝난 직후에 따라오는 click 하나만 무시한다
    suppressClick = true;
    setTimeout(() => { suppressClick = false; }, 0);
    if (cancel) { renderPlay(); return; }
    const under = document.elementFromPoint(e.clientX, e.clientY);
    const slot = under?.closest('[data-slot]');
    if (slot) place(d.id, Number(slot.dataset.slot));
    else if (under?.closest('[data-tray]') && d.from === 'slot') unplace(d.id);
    else renderPlay();
  }
  let suppressClick = false;
  view.addEventListener('pointerup', (e) => endDrag(e, false));
  view.addEventListener('pointercancel', (e) => endDrag(e, true));

  view.addEventListener('click', (e) => {
    if (suppressClick) { suppressClick = false; return; }
    const card = e.target.closest('.card[data-card]');
    if (card && play && play.slots) {
      if (card.dataset.from === 'tray') place(card.dataset.card);
      else unplace(card.dataset.card);
      return;
    }
    const b = e.target.closest('[data-go]');
    if (!b) return;
    const st = STAGES.find((x) => x.id === Number(b.dataset.st));
    switch (b.dataset.go) {
      case 'home': gram = null; home(); break;
      case 'gram': startGram(b.dataset.k, 10, null); break;
      case 'gpick': gpick(b.dataset.v); break;
      case 'gnext': gnext(); break;
      case 'gquit': gquit(); break;
      case 'drill': if (play && !play.busy) startGram('tail', 3, () => renderPlay()); break;
      case 'intro': intro(st); break;
      case 'start': startRound(st, 'practice'); break;
      case 'challenge': startRound(st, 'challenge'); break;
      case 'quit': if (confirm('그만하고 단계 목록으로 갈까요?')) home(); break;
      case 'clear':
        if (play && !play.busy) { play.slots = play.slots.map((id, k) => (k < play.locked ? id : null)); afterMove(); }
        break;
      case 'hint': hint(); break;
      case 'speak': say(sentence(play.item)); break;
      case 'next':
        play.idx++;
        if (play.idx >= play.queue.length) finish(); else beginItem();
        break;
      case 'sound': store.sound = !store.sound; save(); if (!store.sound) synth?.cancel(); home(); break;
      case 'reset':
        if (confirm('모든 별과 기록을 지울까요?')) { store.done = {}; store.ch = {}; save(); home(); }
        break;
      default: window.WordsUI?.go(b.dataset.go, b); break;
    }
  });

  // 📚 단어 공부(words-app.js)가 같이 쓰는 도우미
  window.SB = { esc, say, show, shuffle, store, save, home, ROLES, canSpeak: () => !!synth && store.sound };

  home();

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
