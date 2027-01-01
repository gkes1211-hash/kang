// 영어 말하기 15분: 듣고 → 따라 말하고 → 내 말로 바꿔 말하는 하루 15분.
// 세 층: 🧱 기본 틀(FRAMES) · 🙋 오늘의 대화(TALKS)와 나의 이야기(STORIES) · 🎬 상황(SITUATIONS), 그리고 🔤 단어(WORDS)와 🔎 사전(DICT).
// 소리·음성 인식은 speech.js(Speech, Grade). 기록은 이 기기(localStorage)에만 남는다.
'use strict';

(() => {
  const FRAMES = window.FRAMES, STORIES = window.STORIES, SITS = window.SITUATIONS, TALKS = window.TALKS;
  const KEY = 'kang-speak-v1';
  const NEW_PER_DAY = 10, MAX_REVIEW = 15, STUCK = 4;
  const INT = { 1: 1, 2: 3, 3: 7, 4: 14, 5: 30, 6: 60 };
  const RATES = [['🐢 느리게', 0.6], ['🚶 보통', 0.85], ['🏃 실제 속도', 1.05]];
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const today = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); };

  // ---------- 단어 목록 ----------
  const WORDS = window.WORDS.map((s) => { const [en, ko, ex, exKo, src] = s.split('|'); return { en, ko, ex, exKo, src }; });
  const WMAP = new Map(WORDS.map((w) => [w.en, w]));

  // ---------- 기록 ----------
  function load() {
    const base = { w: {}, known: {}, mine: [], fr: {}, story: {}, sit: {}, talk: {}, said: 0, wrote: 0, days: [], rate: 1, plan: null };
    try { return { ...base, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return base; }
  }
  const store = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* 저장 못 해도 계속 */ } }
  function active() {
    const t = today();
    if (!store.days.includes(t)) { store.days.push(t); store.days = store.days.slice(-400); }
    save();
  }
  function streak() {
    const set = new Set(store.days);
    let t = today();
    if (!set.has(t)) t -= 1;
    let n = 0;
    while (set.has(t)) { n++; t--; }
    return n;
  }
  const word = (en) => WMAP.get(en) || store.mine.find((m) => m.en === en) || null;
  const stuckCount = () => Object.values(store.w).filter((x) => x.b > STUCK).length;
  const framesDone = () => FRAMES.filter((f) => store.fr[f.id]).length;
  const talksDone = () => TALKS.filter((x) => store.talk[x.id]).length;
  const todayTalk = () => TALKS[today() % TALKS.length];
  const sitsDone = () => SITS.filter((s) => store.sit[s.id]).length;

  // ---------- 소리 ----------
  const rate = () => RATES[store.rate]?.[1] ?? 0.85;
  const say = (t, r) => Speech.say(t, { rate: r ?? rate() });
  const synth = window.speechSynthesis || null;
  function sayKo(text) {
    if (!synth) return Promise.resolve();
    return new Promise((res) => {
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const v = synth.getVoices().find((x) => /^ko/i.test(x.lang));
      if (v) u.voice = v;
      u.lang = 'ko-KR'; u.rate = 1;
      u.onend = res; u.onerror = res;
      setTimeout(() => synth.speak(u), 40);
      setTimeout(res, 1500 + text.length * 180);
    });
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---------- 화면 ----------
  const view = $('#view');
  let cleanup = null;
  function show(html) {
    if (cleanup) { cleanup(); cleanup = null; }
    Speech.stop(); Speech.stopListening();
    view.innerHTML = html;
    window.scrollTo(0, 0);
    view.focus({ preventScroll: true });
  }
  function toast(msg) {
    document.querySelectorAll('.toast').forEach((t) => t.remove());
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = msg; t.setAttribute('role', 'status');
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2200);
  }
  const top = (label, i, n, back = 'home') => `<div class="top"><button class="x" data-act="${back}" aria-label="그만하기">✕</button>
    <div class="bar"><i style="width:${Math.round((i / Math.max(n, 1)) * 100)}%"></i></div><span>${esc(label)}</span></div>`;
  const speedRow = () => `<div class="speed" role="group" aria-label="말 빠르기">${RATES.map(([l], i) => `<button data-act="rate" data-i="${i}" aria-pressed="${store.rate === i}">${l}</button>`).join('')}</div>`;
  const micNote = () => (Speech.canListen ? '' : '<p class="note">이 브라우저는 말 알아듣기가 안 돼요. 소리 내어 말한 뒤 정답을 확인해요. (안드로이드는 크롬에서 돼요)</p>');

  // 낱말마다 맞았는지 색으로
  const markHtml = (target, said) => Grade.marks(target, said).map((m) => `<span class="${m.ok ? 'ok' : 'miss'}">${esc(m.w)}</span>`).join(' ');

  // 마이크 한 번: 듣고 → 정답 후보와 비교 → cb(결과)
  let listening = false;
  async function mic(btn, answers, cb) {
    if (listening) { Speech.stopListening(); return; }
    listening = true;
    btn.classList.add('on');
    btn.setAttribute('aria-label', '듣는 중');
    const st = btn.parentElement.querySelector('.mic-state');
    if (st) st.textContent = '듣고 있어요… 말이 끝나면 저절로 멈춰요';
    let heard = null;
    try { heard = await Speech.listen(); } catch (e) { heard = e; }
    listening = false;
    btn.classList.remove('on');
    btn.setAttribute('aria-label', '말하기');
    if (st) st.textContent = '';
    if (Array.isArray(heard)) { cb({ ok: true, ...Grade.best(answers, heard) }); return; }
    {
      const e = heard;
      const m = String(e.message || e);
      const msg = /not-allowed|service-not-allowed/.test(m) ? '마이크를 쓰게 허락해 주세요 (주소창 옆 🔒 → 마이크 허용)'
        : /network/.test(m) ? '말 알아듣기는 인터넷이 있어야 해요'
          : '소리가 잘 안 들렸어요. 🎙를 다시 눌러 말해 보세요';
      cb({ ok: false, msg });
    }
  }

  // ---------- 오늘의 계획 ----------
  const STEPS = [
    { k: 'words', name: '단어' }, { k: 'shadow', name: '따라 말하기' }, { k: 'swap', name: '바꿔 말하기' },
    { k: 'scene', name: '상황극·오늘의 대화' }, { k: 'review', name: '복습' },
  ];
  function plan() {
    const t = today();
    if (store.plan && store.plan.t === t) {
      const sc = store.plan.scene; // 없어진 주제(예: 자기소개)가 계획에 남아 있으면 오늘의 대화로
      if (sc.type === 'story' && !STORIES.some((x) => x.id === sc.id)) { store.plan.scene = { type: 'talk', id: todayTalk().id }; save(); }
      return store.plan;
    }
    const fr = FRAMES.find((f) => !store.fr[f.id]) || FRAMES.slice().sort((a, b) => (store.fr[a.id] || 0) - (store.fr[b.id] || 0))[0];
    const nextSit = SITS.find((s) => !store.sit[s.id]) || SITS[t % SITS.length];
    const scene = t % 2 === 0 ? { type: 'sit', id: nextSit.id } : { type: 'talk', id: todayTalk().id };
    store.plan = { t, frame: fr.id, scene, step: 0 };
    save();
    return store.plan;
  }

  // ---------- 첫 화면 ----------
  function home() {
    const p = plan();
    const doneAll = p.step >= STEPS.length;
    const fr = FRAMES.find((f) => f.id === p.frame);
    const stepTxt = doneAll ? '오늘 15분 끝! 더 하고 싶으면 아래에서 골라요' : `${p.step ? '이어서: ' : ''}${STEPS.map((s) => s.name).join(' → ')}`;
    show(`
      <h1>오늘의 15분</h1><p class="sub">듣고, 따라 하고, 내 말로 바꿔 말해요</p>
      <button class="start" data-act="${doneAll ? 'frames' : 'today'}">
        <span class="mic" aria-hidden="true" style="margin:0">🎙</span>
        <div style="flex:1"><b>${doneAll ? '✅ 오늘 끝!' : p.step ? '이어서 하기' : '시작하기'}</b>
          <span>${esc(stepTxt)}</span><span>오늘의 틀: <span class="en">${esc(fr.f)}</span></span>
          <div class="steps">${STEPS.map((s, i) => `<i class="${i < p.step ? 'on' : ''}"></i>`).join('')}</div></div>
      </button>
      <button class="search-bar" data-act="search">🔎 영어로 뭐지? <span class="small">한국어로 찾아보기</span></button>
      <button class="layer base" data-act="frames"><div><b>🧱 기본 틀</b><small>I want to ~ · Can I ~? · I used to ~</small></div><span class="meter">${framesDone()} / ${FRAMES.length}</span></button>
      <button class="layer me" data-act="stories"><div><b>🙋 오늘의 대화</b><small>오늘 주제: ${todayTalk().emoji} ${esc(todayTalk().title)} · 나의 이야기</small></div><span class="meter">${talksDone()} / ${TALKS.length}</span></button>
      <button class="layer sit" data-act="sits"><div><b>🎬 상황</b><small>카페 · 식당 · 길 묻기 · 공항 · 호텔</small></div><span class="meter">${sitsDone()} / ${SITS.length}</span></button>
      <div class="stat"><div><b>${store.said}</b><span>지금까지 말한 문장</span></div><div><b>${streak()}일</b><span>연속</span></div><div><b>${stuckCount()}</b><span>입에 붙은 단어</span></div></div>
      <div class="tools">
        <button class="tool" data-act="book">📒 내 단어장</button>
        <button class="tool" data-act="listen">🎧 화면 없이 듣기</button>
      </div>
      <p class="center"><button class="link" data-act="settings">⚙️ 설정</button></p>`);
  }

  // ---------- 카드 묶음 진행 ----------
  // run: 카드들을 차례로 보여 주고 끝나면 onDone
  let sess = null;
  function run(title, cards, onDone, back = 'home') {
    sess = { title, cards, i: 0, onDone, back };
    if (!cards.length) { onDone(); return; }
    card();
  }
  function next() {
    if (!sess) return;
    sess.i++;
    if (sess.i >= sess.cards.length) { const d = sess.onDone; sess = null; d(); } else card();
  }
  function card() {
    const c = sess.cards[sess.i];
    const head = top(`${sess.title} ${sess.i + 1} / ${sess.cards.length}`, sess.i, sess.cards.length, sess.back);
    ({ wnew: wordNew, wrev: wordReview, shadow, swap, scene: sceneCard, story: storyCard, talk: talkCard })[c.type](c, head);
  }

  // ---------- 오늘의 15분 ----------
  function today15() {
    const p = plan();
    if (p.step >= STEPS.length) { home(); return; }
    const k = STEPS[p.step].k;
    const fr = FRAMES.find((f) => f.id === p.frame);
    const after = () => {
      if (k === 'swap') store.fr[fr.id] = (store.fr[fr.id] || 0) + 1;
      p.step++; save(); active();
      between();
    };
    let cards = [];
    if (k === 'words') cards = wordCards();
    else if (k === 'shadow') cards = fr.items.slice(0, 3).map((it) => ({ type: 'shadow', it, fr }));
    else if (k === 'swap') cards = fr.items.slice(3).map((it) => ({ type: 'swap', it, fr }));
    else if (k === 'scene') cards = [{ type: { sit: 'scene', story: 'story', talk: 'talk' }[p.scene.type], id: p.scene.id }];
    else if (k === 'review') cards = reviewCards(fr);
    if (!cards.length) { p.step++; save(); today15(); return; }
    run(STEPS[p.step].name, cards, after);
  }
  function between() {
    const p = plan();
    if (p.step >= STEPS.length) {
      show(`<div class="done-card"><div class="em">🎉</div><h1>오늘 15분 끝!</h1>
        <p class="muted">오늘 말한 문장이 쌓였어요. 내일 또 만나요.</p>
        <p class="muted small">더 하고 싶으면 🎬 상황이나 🙋 나의 이야기를 골라서 해도 좋아요.</p>
        <button class="btn pri wide" data-act="home">처음으로</button></div>`);
      return;
    }
    show(`<div class="done-card"><div class="em">✅</div><h1>${esc(STEPS[p.step - 1].name)} 끝!</h1>
      <p class="muted">다음은 <b>${esc(STEPS[p.step].name)}</b>예요.</p>
      <div class="steps" style="margin:14px 0">${STEPS.map((s, i) => `<i class="${i < p.step ? 'on' : ''}" style="background:${i < p.step ? 'var(--me)' : 'var(--line)'}"></i>`).join('')}</div>
      <button class="btn pri wide" data-act="today">계속하기</button>
      <p><button class="link" data-act="home">나중에 이어서 할게요</button></p></div>`);
  }
  function reviewCards(todayFr) {
    const pool = FRAMES.filter((f) => store.fr[f.id] && f.id !== todayFr.id).flatMap((f) => f.items.map((it) => ({ it, fr: f })));
    const pick = pool.length >= 3 ? shuffle(pool).slice(0, 3) : todayFr.items.slice(0, 3).map((it) => ({ it, fr: todayFr }));
    return pick.map((x) => ({ type: 'swap', ...x, review: true }));
  }

  // ---------- 🔤 단어 ----------
  function wordCards() {
    const t = today();
    const due = Object.entries(store.w).filter(([en, x]) => x.b >= 1 && x.d <= t && word(en))
      .map(([en, x]) => ({ en, x })).sort((a, b) => a.x.d - b.x.d).slice(0, MAX_REVIEW);
    const introduced = Object.values(store.w).filter((x) => x.n === t).length;
    const quota = Math.max(0, NEW_PER_DAY - introduced);
    const fresh = [...store.mine.map((m) => m.en), ...WORDS.map((w) => w.en)]
      .filter((en, i, a) => a.indexOf(en) === i && !store.w[en] && !store.known[en]).slice(0, quota);
    return [...due.map((o) => ({ type: 'wrev', en: o.en })), ...fresh.map((en) => ({ type: 'wnew', en }))];
  }
  const srcName = { s: '상황', m: '내 얘기', b: '틀', e: '생활', my: '내 단어' };
  const boldChunk = (w) => {
    const words = w.en.split(' ');
    if (words.length === 1) return `<b>${esc(w.en)}</b>`;
    // 덩어리에서 가장 긴 낱말을 굵게
    const long = words.reduce((a, b) => (b.length > a.length ? b : a));
    return words.map((x) => (x === long ? `<b>${esc(x)}</b>` : esc(x))).join(' ');
  };
  // b: 상자(1~). 처음 익힐 때는 1, 말해서 맞힐 때마다 +1, 틀리면 1로. days: 다음에 만날 날(없으면 상자대로)
  function setWord(en, b, days, miss = false) {
    const t = today();
    const old = store.w[en] || { n: t };
    store.w[en] = { ...old, b, d: t + (days ?? (INT[Math.min(b, 6)] || 1)), miss };
    save(); active();
  }
  function wordNew(c, head) {
    const w = word(c.en);
    const src = w.src || 'my';
    show(`${head}<span class="tag ${src === 's' ? 'sit' : src === 'b' ? 'base' : 'me'}">🔤 새 단어 · ${esc(srcName[src])}</span>
      <div class="say" id="wbox">
        <button class="play" data-act="wplay" aria-label="다시 듣기">▶</button>
        <p class="note">듣고 뜻을 떠올려 보세요 (글자는 아직 안 보여요)</p>
        ${speedRow()}
        <button class="cover" data-act="wreveal">👀 눌러서 글자와 뜻 보기</button>
      </div>`);
    say(w.en);
    actions.wplay = () => say(w.en);
    actions.wreveal = () => {
      $('#wbox').innerHTML = `<p class="chunk en">${boldChunk(w)}</p><p class="ko">${esc(w.ko)}</p>
        ${w.ex ? `<div class="hr"></div><p class="en" style="font-size:18px;margin:0">${esc(w.ex)}</p><p class="ko" style="margin:2px 0 0">${esc(w.exKo)}</p>` : ''}
        <div class="row2"><button class="btn" data-act="wplay">▶ 단어</button>${w.ex ? '<button class="btn" data-act="wex">▶ 문장</button>' : ''}</div>`;
      $('#wbox').insertAdjacentHTML('afterend', `
        <p class="note">${w.ex ? '문장째 소리 내어 따라 말해요.' : '소리 내어 따라 말해요.'} 처음에 뜻을 알았나요?</p>
        <div class="rate"><button data-act="wr" data-d="3">🙂 알았어요</button><button data-act="wr" data-d="1">🤔 긴가민가</button><button data-act="wr" data-d="1">😵 몰랐어요</button></div>`);
      say(w.ex || w.en);
    };
    actions.wex = () => say(w.ex);
    actions.wr = (el) => { setWord(w.en, 1, +el.dataset.d); next(); };
  }
  function wordReview(c, head) {
    const w = word(c.en);
    const x = store.w[c.en];
    const ago = today() - (x.n ?? today());
    const first = w.en.split(' ').map((p, i) => (i === 0 ? p.slice(0, 1) + '…' : '')).join('');
    show(`${head}
      <div class="say"><p class="from">${ago ? `${ago}일 전에 익힌 말` : '오늘 익힌 말'}</p><p class="kobig">${esc(w.ko)}</p>
        ${w.exKo ? `<p class="ko">(${esc(w.exKo)})</p>` : ''}
        <div class="chips" id="hint" hidden><span>💡 첫 글자: ${esc(first)}</span></div></div>
      <div class="center"><button class="mic" data-act="wmic" aria-label="말하기" ${Speech.canListen ? '' : 'hidden'}>🎙</button><p class="note mic-state"></p></div>
      ${micNote()}
      <div id="res"></div>
      <div class="row2" id="btns"><button class="btn" data-act="whint">💡 힌트</button><button class="btn" data-act="wshow">정답 보기</button></div>`);
    let tries = 0;
    const answerBox = (good, heard) => {
      $('#res').innerHTML = `<div class="heard ${good ? 'good' : ''}">${heard ? `<small>들린 말</small><p class="en">${esc(heard)}</p>` : ''}
        <p class="en" style="font-size:21px;margin:4px 0">${esc(w.en)}</p>${w.ex ? `<p class="small muted en" style="margin:0">${esc(w.ex)}</p>` : ''}
        ${good ? `<b class="goodmsg">✅ 입에 붙고 있어요! 다음엔 ${INT[Math.min((x.b || 0) + 1, 6)]}일 뒤에 만나요 (● ${Math.min(x.b || 0, STUCK)}/${STUCK})</b>` : ''}</div>`;
      say(w.en);
    };
    const finish = (good) => {
      setWord(w.en, good ? (x.b || 0) + 1 : 1, undefined, !good);
      $('#btns').innerHTML = '<button class="btn pri wide" data-act="next">다음</button>';
    };
    actions.whint = () => { $('#hint').hidden = false; };
    actions.wshow = () => {
      answerBox(false, '');
      if (Speech.canListen) { finish(false); return; }
      $('#btns').innerHTML = '<button class="btn" data-act="wself" data-ok="1">🙂 맞게 말했어요</button><button class="btn" data-act="wself" data-ok="0">😵 못 했어요</button>';
    };
    actions.wself = (el) => { const ok = el.dataset.ok === '1'; if (ok) { store.said++; } setWord(w.en, ok ? (x.b || 0) + 1 : 1, undefined, !ok); next(); };
    actions.wmic = (el) => mic(el, [w.en], (r) => {
      if (!r.ok) { toast(r.msg); return; }
      tries++;
      if (r.score >= 0.75) { store.said++; answerBox(true, r.heard); finish(true); } else if (tries >= 2) { answerBox(false, r.heard); finish(false); } else {
        $('#res').innerHTML = `<div class="heard"><small>들린 말</small><p class="en">${esc(r.heard)}</p><p class="small">조금 달라요. 💡 힌트를 보고 한 번 더!</p></div>`;
      }
    });
  }

  // ---------- 🗣 따라 말하기 ----------
  let rec = null, recUrl = null;
  function shadow(c, head) {
    const { it, fr } = c;
    show(`${head}<span class="tag base">🧱 ${esc(fr.f)}</span>
      <div class="say"><p class="big en">${esc(it.en)}</p><p class="ko">${esc(it.ko)}</p></div>
      ${speedRow()}
      <div class="center"><button class="mic" data-act="smic" aria-label="말하기" ${Speech.canListen ? '' : 'hidden'}>🎙</button>
        <p class="note mic-state"></p><p class="note">듣고 바로 따라 말해요. 여러 번 해도 좋아요</p></div>
      ${micNote()}
      <div id="res"></div>
      <div class="row2"><button class="btn" data-act="splay">▶ 원어민</button><button class="btn" data-act="srec" id="recbtn">🔴 내 목소리 녹음</button></div>
      <p class="note">💡 ${esc(fr.tip)}</p>
      <button class="btn pri wide" data-act="snext" style="margin-top:8px">다음</button>`);
    recUrl = null;
    say(it.en);
    let counted = false;
    actions.splay = () => say(it.en);
    actions.srec = toggleRec;
    actions.smic = (el) => mic(el, [it.en], (r) => {
      if (!r.ok) { toast(r.msg); return; }
      if (!counted) { store.said++; counted = true; save(); }
      const good = r.score >= 0.7;
      $('#res').innerHTML = `<div class="heard ${good ? 'good' : ''}"><small>들린 말</small><p class="en">${markHtml(it.en, r.heard)}</p>
        <b class="${good ? 'goodmsg' : ''}">${good ? '✅ 잘 들려요!' : '빨간 낱말만 다시 들어 보고 한 번 더 해 봐요'}</b></div>`;
    });
    actions.snext = () => { if (!counted && !Speech.canListen) store.said++; active(); next(); };
    cleanup = stopRec;
  }
  async function toggleRec() {
    const b = $('#recbtn');
    if (rec && rec.state === 'recording') { rec.stop(); return; }
    if (recUrl) { new Audio(recUrl).play().catch(() => {}); return; }
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { toast('이 브라우저는 녹음이 안 돼요'); return; }
    try {
      Speech.stop();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = [];
      rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        recUrl = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }));
        if (b) b.textContent = '▶ 내 목소리';
      };
      rec.start();
      b.textContent = '⏹ 그만 (녹음 중)';
      setTimeout(() => { if (rec && rec.state === 'recording') rec.stop(); }, 8000);
    } catch { toast('마이크를 쓰게 허락해 주세요'); }
  }
  function stopRec() { if (rec && rec.state === 'recording') rec.stop(); rec = null; }

  // ---------- 🔁 바꿔 말하기 ----------
  function swap(c, head) {
    const { it, fr } = c;
    const rest = it.en.slice(fr.stem.length).replace(/[.?!,]/g, ' ').split(/\s+/).filter(Boolean);
    const chips = shuffle(rest);
    const frameHtml = esc(fr.f).replace('~', '<u></u>');
    show(`${head}<span class="tag base">${c.review ? '♻️ 복습' : '🧱'} ${esc(fr.f)}</span>
      <div class="say"><p class="frame en">${frameHtml}</p><p class="kobig">${esc(it.ko)}</p>
        <div class="chips" id="hint" hidden>${chips.map((w) => `<span class="en">${esc(w)}</span>`).join('')}</div></div>
      <div class="center"><button class="mic sm" data-act="wmic" aria-label="말하기" ${Speech.canListen ? '' : 'hidden'}>🎙</button><p class="note mic-state"></p>
        <p class="note">한국어를 보고 영어로 말해요</p></div>
      ${micNote()}
      <div id="res"></div>
      <div class="row2" id="btns"><button class="btn" data-act="whint">💡 힌트</button><button class="btn" data-act="wshow">정답 듣기</button></div>`);
    let tries = 0, done = false;
    const answer = (good, heard) => {
      done = true;
      $('#res').innerHTML = `<div class="heard ${good ? 'good' : ''}">${heard ? `<small>들린 말</small><p class="en">${markHtml(it.en, heard)}</p>` : ''}
        ${good ? '<b class="goodmsg">✅ 맞아요!</b>' : `<small>이렇게 말해요</small><p class="en" style="font-size:20px">${esc(it.en)}</p><p class="small muted">듣고 한 번 따라 말해 보세요</p>`}</div>`;
      say(it.en);
      $('#btns').innerHTML = `<button class="btn" data-act="splay">▶ 다시 듣기</button><button class="btn pri" data-act="next">다음</button>`;
    };
    actions.splay = () => say(it.en);
    actions.whint = () => { $('#hint').hidden = false; };
    actions.wshow = () => { if (!Speech.canListen) store.said++; answer(false, ''); active(); };
    actions.wmic = (el) => { if (done) { mic(el, [it.en], (r) => { if (r.ok) $('#res').querySelector('.heard').insertAdjacentHTML('beforeend', `<p class="en">${markHtml(it.en, r.heard)}</p>`); }); return; }
      mic(el, [it.en], (r) => {
        if (!r.ok) { toast(r.msg); return; }
        tries++;
        if (r.score >= 0.8) { store.said++; active(); answer(true, r.heard); } else if (tries >= 2) { answer(false, r.heard); } else {
          $('#res').innerHTML = `<div class="heard"><small>들린 말</small><p class="en">${markHtml(it.en, r.heard)}</p><p class="small">거의 다 왔어요! 💡 힌트를 보고 한 번 더</p></div>`;
          $('#hint').hidden = false;
        }
      }); };
  }

  // ---------- 🎬 상황극 ----------
  const waveHtml = () => `<div class="wave" aria-hidden="true">${Array.from({ length: 9 }, () => `<i style="height:${8 + Math.floor(Math.random() * 17)}px"></i>`).join('')}</div>`;
  function sceneCard(c, head) {
    const s = SITS.find((x) => x.id === c.id);
    show(`${head.replace(/<span>[^<]*<\/span><\/div>$/, `<span>${s.emoji} ${esc(s.title)}</span></div>`)}
      <div class="chat" id="chat"></div><div id="turn"></div>`);
    let i = 0, tries = 0;
    const chat = $('#chat');
    const step = async () => {
      if (i >= s.lines.length) { end(); return; }
      const ln = s.lines[i];
      if (ln[0] === 'T') {
        const n = i;
        chat.insertAdjacentHTML('beforeend', `<div class="bub them" id="b${n}">${waveHtml()}<div class="reveal" hidden><p class="en" style="margin:2px 0">${esc(ln[1])}</p><p class="small muted" style="margin:0">${esc(ln[2])}</p></div>
          <div class="acts"><button data-act="tplay" data-n="${n}">🔊 다시 듣기</button><button data-act="tshow" data-n="${n}">글자 보기</button></div></div>`);
        $('#turn').innerHTML = '';
        await say(ln[1]);
        if (!view.contains(chat)) return;
        i++;
        if (i < s.lines.length && s.lines[i][0] === 'T') { $('#turn').innerHTML = '<button class="btn wide" data-act="tgo">다음 말 듣기</button>'; return; }
        step();
      } else {
        tries = 0;
        $('#turn').innerHTML = `<div class="turn"><small class="muted">내 차례: 영어로 말해요</small><p class="kobig">${esc(ln[1])}</p>
          <div class="hintbox" id="thint" hidden>💡 이 틀을 써 보세요: <b class="en">${esc(ln[3])}</b></div>
          <div class="center"><button class="mic sm teal" data-act="tmic" aria-label="말하기" ${Speech.canListen ? '' : 'hidden'}>🎙</button><p class="note mic-state"></p></div>
          <div id="tres"></div>
          <div class="row2"><button class="btn" data-act="thelp">💡 힌트</button><button class="btn" data-act="tans">${Speech.canListen ? '모르겠어요' : '말했어요 · 정답 보기'}</button></div></div>
          ${micNote()}`;
        $('#turn').scrollIntoView({ block: 'nearest' });
      }
    };
    const mine = (text, help) => {
      chat.insertAdjacentHTML('beforeend', `<div class="bub mine${help ? ' help' : ''}">${help ? '<small>이렇게 말해요</small><br>' : ''}<span class="en">${esc(text)}</span></div>`);
    };
    actions.tplay = (el) => say(s.lines[+el.dataset.n][1]);
    actions.tshow = (el) => { $(`#b${el.dataset.n} .reveal`).hidden = false; el.remove(); };
    actions.tgo = () => step();
    actions.thelp = () => { $('#thint').hidden = false; };
    actions.tans = async () => {
      const ln = s.lines[i];
      if (!Speech.canListen) store.said++;
      mine(ln[2][0], true);
      $('#turn').innerHTML = '';
      await say(ln[2][0]);
      i++; step();
    };
    actions.tmic = (el) => mic(el, s.lines[i][2], async (r) => {
      if (!r.ok) { toast(r.msg); return; }
      const ln = s.lines[i];
      tries++;
      if (r.score >= 0.7) {
        store.said++; active();
        mine((r.heard.charAt(0).toUpperCase() + r.heard.slice(1)).replace(/\bi\b/g, 'I').replace(/\bi'/g, "I'"));
        $('#turn').innerHTML = '';
        i++; await wait(400); step();
      } else if (tries >= 2) {
        mine(ln[2][0], true);
        $('#turn').innerHTML = '';
        await say(ln[2][0]);
        i++; step();
      } else {
        $('#tres').innerHTML = `<div class="heard"><small>들린 말</small><p class="en">${esc(r.heard)}</p><p class="small">조금 달라요. 💡 힌트를 보고 한 번 더!</p></div>`;
        $('#thint').hidden = false;
      }
    });
    const end = () => {
      store.sit[s.id] = (store.sit[s.id] || 0) + 1; save(); active();
      $('#turn').innerHTML = `<div class="done-card" style="margin-top:12px"><div class="em">${s.emoji}</div><h1>${esc(s.title)} 끝!</h1>
        <p class="muted small">더 해 보고 싶으면 Claude에게 <b>"${esc(s.claude)}"</b>라고 말하고 영어로 자유롭게 연습해 보세요</p>
        <button class="btn pri wide" data-act="next">다음</button>
        <p><button class="link" data-act="again">한 번 더 하기</button></p></div>`;
      actions.again = () => sceneCard(c, head);
    };
    step();
  }

  // ---------- 🙋 나의 이야기 ----------
  // 한글 이름 → 영어 글자 (국어의 로마자 표기법 기본 규칙, 흔한 성씨는 익숙한 표기로)
  const RR_I = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
  const RR_V = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i'];
  const RR_F = ['', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'k', 'm', 'l', 'l', 'l', 'p', 'l', 'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't'];
  const RR_FV = ['', 'g', 'kk', 'ks', 'n', 'nj', 'n', 'd', 'r', 'lg', 'lm', 'lb', 'ls', 'lt', 'lp', 'r', 'm', 'b', 'ps', 's', 'ss', 'ng', 'j', 'ch', 'k', 't', 'p', ''];
  const SURNAME = { 김: 'Kim', 이: 'Lee', 박: 'Park', 최: 'Choi', 정: 'Jung', 강: 'Kang', 조: 'Cho', 윤: 'Yoon', 장: 'Jang', 임: 'Lim', 한: 'Han', 오: 'Oh', 서: 'Seo', 신: 'Shin', 권: 'Kwon', 황: 'Hwang', 안: 'Ahn', 송: 'Song', 류: 'Ryu', 유: 'Yoo', 홍: 'Hong', 전: 'Jeon', 고: 'Ko', 문: 'Moon', 손: 'Son', 양: 'Yang', 배: 'Bae', 백: 'Baek', 허: 'Heo', 남: 'Nam', 노: 'Noh', 하: 'Ha', 곽: 'Kwak', 성: 'Sung', 차: 'Cha', 주: 'Joo', 우: 'Woo', 구: 'Koo', 민: 'Min', 진: 'Jin', 나: 'Na', 지: 'Ji', 엄: 'Eom', 채: 'Chae', 원: 'Won', 천: 'Cheon', 방: 'Bang', 공: 'Kong', 현: 'Hyun', 변: 'Byun', 염: 'Yeom', 여: 'Yeo', 추: 'Choo', 도: 'Do', 소: 'So', 석: 'Seok', 선: 'Sun', 설: 'Seol', 마: 'Ma', 길: 'Gil', 연: 'Yeon', 위: 'Wi', 표: 'Pyo', 명: 'Myung', 기: 'Ki', 반: 'Ban', 왕: 'Wang', 금: 'Keum', 옥: 'Ok', 육: 'Yuk', 인: 'In', 맹: 'Maeng', 제: 'Je', 모: 'Mo', 탁: 'Tak', 국: 'Kook' };
  const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
  function romanize(word) {
    const cs = [...word].map((ch) => { const c = ch.charCodeAt(0) - 0xac00; return c >= 0 && c < 11172 ? [Math.floor(c / 588), Math.floor((c % 588) / 28), c % 28] : null; });
    if (cs.some((x) => !x)) return word;
    return cs.map(([i, v, f], k) => {
      const nextVowel = cs[k + 1] && cs[k + 1][0] === 11;
      return (k > 0 && cs[k - 1][2] && i === 11 ? '' : RR_I[i]) + RR_V[v] + (nextVowel ? RR_FV[f] : RR_F[f]);
    }).join('');
  }
  function nameToEn(ko) {
    const t = ko.trim();
    if (!t) return '';
    if (!/[가-힣]/.test(t)) return t.split(/\s+/).map(cap).join(' ');
    const parts = t.split(/\s+/);
    if (parts.length === 1 && t.length === 3 && SURNAME[t[0]]) return `${cap(romanize(t.slice(1)))} ${SURNAME[t[0]]}`;
    return parts.map((p) => cap(romanize(p))).join(' ');
  }
  // 한국어 문장: 받침 있으면 "이에요", 없으면 "예요"
  const copula = (name) => { const c = name.charCodeAt(name.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 ? `${name}이에요` : `${name}예요`; };
  const freeOk = (q, v) => !q.free || (v && typeof v === 'object' && v.en);
  function storySentences(s, choice) {
    return s.qs.map((q, i) => {
      const o = q.free ? { en: choice[i].en, ko: copula(choice[i].ko || choice[i].en) } : q.opts[choice[i]];
      let ko = q.ko.replace('{}', o.ko);
      if (!/[.?!]$/.test(ko)) ko += '.';
      const alt = q.free ? q.en.replace(' {}', '').replace('{}', '') : null; // 이름은 인식기가 잘 못 알아들어서, 이름 빼고 말해도 맞게
      return { en: q.en.replace('{}', o.en), enHtml: esc(q.en).replace('{}', `<mark>${esc(o.en)}</mark>`), ko, alt };
    });
  }
  function storyCard(c, head) {
    const s = STORIES.find((x) => x.id === c.id);
    const saved = store.story[s.id];
    const valid = saved?.c && s.qs.every((q, i) => (q.free ? freeOk(q, saved.c[i]) : typeof saved.c[i] === 'number'));
    if (valid && !c.rechoose) { storySpeak(c, head, s, saved.c); return; }
    const choice = saved?.c ? s.qs.map((q, i) => (q.free ? (freeOk(q, saved.c[i]) ? { ...saved.c[i] } : null) : saved.c[i] ?? null)) : [];
    show(`${head}<span class="tag me">${s.emoji} ${esc(s.title)}</span>
      <p class="sub" style="margin-top:8px">내 답을 고르면 나만의 영어 이야기가 생겨요</p>
      ${s.qs.map((q, qi) => (q.free ? `<div class="ask"><b>${esc(q.q)}</b>
          <input class="field" id="nameKo" data-q="${qi}" placeholder="예: 수연, 김수연 (한글로 써도 돼요)" value="${esc(choice[qi]?.ko || '')}" autocomplete="off" aria-label="이름">
          <p class="small muted" style="margin:8px 0 0">영어로는 이렇게 말해요 (고쳐도 돼요)</p>
          <input class="field en" id="nameEn" placeholder="Suyeon" value="${esc(choice[qi]?.en || '')}" autocomplete="off" aria-label="영어 이름"></div>`
        : `<div class="ask"><b>${esc(q.q)}</b><div class="opts">${q.opts.map((o, oi) => `<button class="opt" data-act="pick" data-q="${qi}" data-o="${oi}" aria-pressed="${choice[qi] === oi}">${esc(o.ko)}</button>`).join('')}</div></div>`)).join('')}
      <div id="preview"></div>
      <button class="btn pri wide" data-act="sgo" style="margin-top:14px" id="sgo" disabled>내 이야기 말해 보기</button>`);
    const preview = () => {
      const ready = s.qs.every((q, i) => (q.free ? freeOk(q, choice[i]) : choice[i] != null));
      $('#sgo').disabled = !ready;
      if (!ready) { $('#preview').innerHTML = ''; return; }
      const ss = storySentences(s, choice);
      $('#preview').innerHTML = `<div class="story"><span class="tag me">내 이야기</span><p class="en">${ss.map((x) => x.enHtml).join(' ')}</p><p class="small muted">${esc(ss.map((x) => x.ko).join(' '))}</p></div>`;
    };
    const nk = $('#nameKo'), ne = $('#nameEn');
    if (nk) {
      const qi = +nk.dataset.q;
      let enTouched = !!(choice[qi] && choice[qi].en && choice[qi].en !== nameToEn(choice[qi].ko || ''));
      const sync = () => {
        if (!enTouched) ne.value = nameToEn(nk.value);
        const ko = nk.value.trim(), en = ne.value.trim();
        choice[qi] = en ? { ko: ko || en, en } : null;
        preview();
      };
      nk.addEventListener('input', sync);
      ne.addEventListener('input', () => { enTouched = ne.value.trim() !== ''; sync(); });
      ne.addEventListener('change', () => { if (ne.value.trim()) say(s.qs[qi].en.replace('{}', ne.value.trim())); });
    }
    preview();
    actions.pick = (el) => {
      const q = +el.dataset.q, o = +el.dataset.o;
      choice[q] = o;
      el.parentElement.querySelectorAll('.opt').forEach((b) => b.setAttribute('aria-pressed', String(b === el)));
      if (s.qs[q].opts[o]) say(s.qs[q].en.replace('{}', s.qs[q].opts[o].en));
      preview();
    };
    actions.sgo = () => {
      store.story[s.id] = { ...(store.story[s.id] || {}), c: choice.slice() }; save();
      storySpeak({ ...c, rechoose: false }, head, s, choice);
    };
  }
  function storySpeak(c, head, s, choice) {
    const ss = storySentences(s, choice);
    const blind = (store.story[s.id]?.n || 0) >= 1; // 두 번째부터는 한국어만 보고
    let k = 0;
    const draw = () => {
      const x = ss[k];
      show(`${head}<span class="tag me">${s.emoji} ${esc(s.title)} · ${k + 1} / ${ss.length}</span>
        <div class="story"><p class="en">${ss.map((y, j) => (j < k ? esc(y.en) : j === k ? (blind ? '<mark>…</mark>' : y.enHtml) : '')).join(' ')}</p></div>
        <div class="say">${blind ? `<p class="kobig">${esc(x.ko)}</p><p class="ko">한국어만 보고 영어로 말해요</p>` : `<p class="big en">${esc(x.en)}</p><p class="ko">${esc(x.ko)}</p>`}</div>
        ${blind ? '' : speedRow()}
        <div class="center"><button class="mic sm" data-act="ymic" aria-label="말하기" ${Speech.canListen ? '' : 'hidden'}>🎙</button><p class="note mic-state"></p></div>
        ${micNote()}
        <div id="res"></div>
        <div class="row2"><button class="btn" data-act="yplay">▶ ${blind ? '정답 듣기' : '듣기'}</button><button class="btn pri" data-act="ynext">${k + 1 < ss.length ? '다음 문장' : '다 말했어요'}</button></div>
        <p class="center"><button class="link" data-act="rechoose">답 다시 고르기</button></p>`);
      if (!blind) say(x.en);
      let counted = false;
      actions.yplay = () => { if (blind) $('#res').innerHTML = `<div class="heard"><p class="en">${esc(x.en)}</p></div>`; say(x.en); };
      actions.ymic = (el) => mic(el, x.alt ? [x.en, x.alt] : [x.en], (r) => {
        if (!r.ok) { toast(r.msg); return; }
        if (!counted) { store.said++; counted = true; save(); }
        const good = r.score >= 0.75;
        $('#res').innerHTML = `<div class="heard ${good ? 'good' : ''}"><small>${good ? '맞아요' : '들린 말'}</small><p class="en">${good ? `<span class="ok">${esc(x.en)}</span>` : markHtml(x.en, r.heard)}</p>${good ? '<b class="goodmsg">✅ 좋아요!</b>' : ''}</div>`;
        if (!good && blind) say(x.en);
      });
      actions.ynext = () => {
        if (!counted && !Speech.canListen) store.said++;
        k++;
        if (k < ss.length) { draw(); return; }
        store.story[s.id] = { c: choice.slice(), n: (store.story[s.id]?.n || 0) + 1 }; save(); active();
        show(`<div class="done-card"><div class="em">${s.emoji}</div><h1>내 이야기 완성!</h1>
          <div class="story" style="text-align:left"><p class="en">${ss.map((y) => y.enHtml).join(' ')}</p><p class="small muted">${esc(ss.map((y) => y.ko).join(' '))}</p></div>
          <p class="muted small">${blind ? '한국어만 보고 말했어요. 대단해요!' : '다음에 하면 한국어만 보고 말하기로 바뀌어요.'}</p>
          <button class="btn pri wide" data-act="next">다음</button>
          <p><button class="link" data-act="splayall">▶ 내 이야기 전체 듣기</button></p></div>`);
        actions.splayall = () => say(ss.map((y) => y.en).join(' '));
      };
      actions.rechoose = () => storyCard({ ...c, rechoose: true }, head);
    };
    draw();
  }

  // ---------- 층 목록 ----------
  function framesList() {
    show(`<div class="top"><button class="x" data-act="home" aria-label="처음으로">←</button><b style="color:var(--ink)">🧱 기본 틀</b></div>
      <p class="sub">말할 때 계속 쓰는 틀이에요. 틀 하나 = 따라 말하기 3 + 바꿔 말하기 3</p><div style="margin-top:10px">
      ${FRAMES.map((f, i) => `<button class="list-item" data-act="frame" data-id="${f.id}"><span class="muted small" style="width:22px">${i + 1}</span><div><span class="en">${esc(f.f)}</span><small>${esc(f.ko)}</small></div><span class="right">${store.fr[f.id] ? '✓'.repeat(Math.min(store.fr[f.id], 3)) : ''}</span></button>`).join('')}</div>`);
  }
  function framePractice(id) {
    const fr = FRAMES.find((f) => f.id === id);
    const cards = [...fr.items.slice(0, 3).map((it) => ({ type: 'shadow', it, fr })), ...fr.items.slice(3).map((it) => ({ type: 'swap', it, fr }))];
    run('🧱', cards, () => { store.fr[fr.id] = (store.fr[fr.id] || 0) + 1; save(); active(); framesList(); toast(`✅ ${fr.f} 끝!`); }, 'frames');
  }
  function storiesList() {
    const tt = todayTalk();
    show(`<div class="top"><button class="x" data-act="home" aria-label="처음으로">←</button><b style="color:var(--ink)">🙋 오늘의 대화</b></div>
      <p class="sub">상대가 영어로 물어보면, 오늘 내 답을 골라 영어로 대답해요</p>
      <button class="list-item" data-act="talk" data-id="${tt.id}" style="margin-top:10px;border:2px solid var(--me)"><span class="em">${tt.emoji}</span><div><small>오늘의 주제</small><b>${esc(tt.title)}</b></div><span class="right">${store.talk[tt.id] ? '✓' : ''}</span></button>
      <h2>다른 주제</h2>
      ${TALKS.filter((x) => x !== tt).map((x) => `<button class="list-item" data-act="talk" data-id="${x.id}"><span class="em">${x.emoji}</span><div><b>${esc(x.title)}</b><small>질문 ${x.qs.length}개</small></div><span class="right">${store.talk[x.id] ? '✓'.repeat(Math.min(store.talk[x.id], 3)) : ''}</span></button>`).join('')}
      <h2>🙋 나의 이야기</h2><p class="sub">내 생활을 영어 문단으로 만들어 말해요</p><div style="margin-top:8px">
      ${STORIES.map((x) => `<button class="list-item" data-act="story" data-id="${x.id}"><span class="em">${x.emoji}</span><div><b>${esc(x.title)}</b><small>${x.qs.length}문장</small></div><span class="right">${store.story[x.id]?.n ? '✓ 완성' : store.story[x.id]?.c ? '고름' : ''}</span></button>`).join('')}</div>`);
  }

  // ---------- 💬 오늘의 대화 ----------
  // 1번째: 질문 듣고 → 오늘 내 답 고르기 → 영어 보고 말하기 / 2번째: 영어 안 보고 한국어만 보고 대답하기
  function talkCard(c, head) {
    const tk = TALKS.find((x) => x.id === c.id);
    const picks = [], mine = []; // mine[i]: 직접 쓴 영어 대답
    let writing = null, draft = '', fixes = null, fixOnline = true, fixWhy = '', ticket = 0;
    const ans = (i) => {
      if (mine[i]) return { en: mine[i], enHtml: esc(mine[i]), ko: '', mine: true };
      const q = tk.qs[i], o = q.opts[picks[i]]; let ko = q.ko.replace('{}', o.ko); if (!/[.?!]$/.test(ko)) ko += '.'; return { en: q.en.replace('{}', o.en), enHtml: esc(q.en).replace('{}', `<mark>${esc(o.en)}</mark>`), ko }; };
    const them = (q) => `<div class="bub them">${waveHtml()}<div class="reveal" hidden><p class="en" style="margin:2px 0">${esc(q.ask)}</p><p class="small muted" style="margin:0">${esc(q.askKo)}</p></div>
      <div class="acts"><button data-act="kplay">🔊 다시 듣기</button><button data-act="kshow">글자 보기</button></div></div>`;
    let k = 0, round = 1;
    const label = () => `${tk.emoji} ${round === 1 ? '' : '다시 · '}${k + 1} / ${tk.qs.length}`;
    const draw = () => {
      const q = tk.qs[k];
      const h = head.replace(/<span>[^<]*<\/span><\/div>$/, `<span>${esc(label())}</span></div>`);
      if (round === 1 && writing === k) {
        const eg = q.en.replace('{}', q.opts[0].en);
        show(`${h}<span class="tag me">💬 ${esc(tk.title)} · 직접 쓰기</span>${them(q)}
          <div class="ask"><b>✍️ 내 대답을 영어로 써요</b>
            <p class="small muted" style="margin:0 0 8px">예: <span class="en">${esc(eg)}</span></p>
            <textarea id="kt" class="field write" rows="3" maxlength="300" autocapitalize="sentences" autocomplete="off" spellcheck="false" placeholder="영어로 써 보세요" aria-label="영어 대답 쓰기">${esc(draft)}</textarea>
            <div id="kko"></div>
            <div class="row2" style="margin-top:10px"><button class="btn" data-act="kback">← 고르기로</button><button class="btn pri" data-act="kcheck">✏️ 고치기</button></div>
            <div id="kfix"></div></div>
          <p class="note">✏️ 고치기를 누르면 쓴 문장이 무료 문법 검사(LanguageTool) 서버로 가요. 이름·전화번호 같은 건 쓰지 마세요.</p>`);
        const ta = $('#kt');
        ta.addEventListener('input', () => { draft = ta.value; fixes = null; ticket++; $('#kfix').innerHTML = ''; $('#kko').innerHTML = ''; });
        if (fixes) drawFix();
        return;
      }
      if (round === 1 && picks[k] == null && !mine[k]) {
        show(`${h}<span class="tag me">💬 ${esc(tk.title)}</span>${them(q)}
          <div class="ask"><b>오늘 내 답은?</b><div class="opts">${q.opts.map((o, oi) => `<button class="opt" data-act="kpick" data-o="${oi}">${esc(o.ko)}</button>`).join('')}</div>
          <button class="opt write-btn" data-act="kwrite">✍️ 고를 게 없으면 직접 쓰기</button></div>`);
        say(q.ask);
      } else {
        const a = ans(k);
        show(`${h}<span class="tag me">💬 ${esc(tk.title)}${round === 2 ? ' · 영어 안 보고' : ''}</span>${them(q)}
          <div class="turn"><small class="muted">내 대답: 영어로 말해요</small>
            ${round === 1 ? `<p class="en" style="font-size:21px;margin:4px 0">${a.enHtml}</p>${a.mine ? '<p class="small muted" style="margin:0">✍️ 내가 쓴 문장</p>' : `<p class="small muted" style="margin:0">${esc(a.ko)}</p>`}`
              : `<p class="kobig">${a.mine ? `✍️ 내가 쓴 대답을 떠올려 말해요<br><small class="muted">첫 낱말: <span class="en">${esc(a.en.split(/\s+/)[0])}</span> …</small>` : esc(a.ko)}</p><p class="en" id="kans" hidden style="font-size:19px;margin:4px 0">${esc(a.en)}</p>`}
            <div class="center"><button class="mic sm" data-act="kmic" aria-label="말하기" ${Speech.canListen ? '' : 'hidden'}>🎙</button><p class="note mic-state"></p></div>
            <div id="res"></div></div>
          ${micNote()}
          <div class="row2"><button class="btn" data-act="kans">${round === 1 ? '▶ 내 대답 듣기' : '💡 영어 보기'}</button><button class="btn pri" data-act="knext">${k + 1 < tk.qs.length ? '다음 질문' : round === 1 ? '한 번 더 (영어 안 보고)' : '다 했어요'}</button></div>
          ${round === 1 ? '<p class="center"><button class="link" data-act="kre">다른 답 고르기 · 직접 쓰기</button></p>' : ''}`);
        if (round === 2 || picks[k] != null) say(q.ask);
      }
    };
    // ✍️ 고치기 결과 그리기
    function drawFix() {
      const box = $('#kfix');
      if (!box) return;
      const note = fixOnline ? '' : `<p class="note">${fixWhy === 'busy' ? '문법 검사가 잠깐 바빠요. 폰에서 간단한 것만 봤어요 (잠시 뒤 다시 ✏️)' : '인터넷 검사가 안 돼서 폰에서 간단한 것만 봤어요'}</p>`;
      if (!fixes.length) {
        box.innerHTML = `<div class="heard good"><small>${fixOnline ? '검사에서 찾은 틀린 곳이 없어요' : '간단 검사에서 찾은 곳이 없어요'}</small><p class="en">${esc(draft.trim())}</p><b class="goodmsg">✅ 좋아요!</b></div>${note}<p class="note">무료 검사라 시제(어제 → 과거형)처럼 못 찾는 것도 있어요</p>
          <button class="btn pri wide" data-act="kuse" style="margin-top:10px">🎙 이 문장으로 말하기</button>`;
        return;
      }
      let html = '', at = 0;
      fixes.forEach((m, i) => {
        if (m.offset < at) return;
        html += esc(draft.slice(at, m.offset)) + `<mark class="err" data-n="${i + 1}">${m.length ? esc(draft.slice(m.offset, m.offset + m.length)) : '&nbsp;'}</mark>`;
        at = m.offset + m.length;
      });
      html += esc(draft.slice(at));
      box.innerHTML = `<div class="heard"><small>고칠 곳 ${fixes.length}개</small><p class="en">${html}</p></div>
        <ol class="fixes">${fixes.map((m, i) => `<li><b>${esc(m.hint)}</b>${m.message ? `<small class="muted en">${esc(m.message)}</small>` : ''}
          <div class="opts">${m.replacements.length ? m.replacements.map((r, ri) => `<button class="opt" data-act="kfix" data-i="${i}" data-r="${ri}">${r.trim() ? esc(r) : '(지우기)'}</button>`).join('') : '<small class="muted">직접 고쳐 써 보세요</small>'}</div></li>`).join('')}</ol>
        ${note}
        <div class="row2"><button class="btn" data-act="kuse">그냥 이대로 말하기</button><button class="btn pri" data-act="kfixall">모두 고치기</button></div>`;
    }
    const setDraft = (t) => { draft = t; const ta = $('#kt'); if (ta) ta.value = t; };
    actions.kwrite = () => { writing = k; draft = draft || ''; fixes = null; draw(); };
    actions.kback = () => { writing = null; fixes = null; ticket++; draw(); };
    actions.kre = () => { if (mine[k]) { draft = mine[k]; writing = k; } picks[k] = null; mine[k] = null; fixes = null; draw(); };
    actions.kcheck = async (el) => {
      const t = ($('#kt').value || '').trim();
      draft = $('#kt').value;
      if (!t) { toast('영어로 먼저 써 주세요'); return; }
      if (FIX.hasKo(t)) {
        $('#kfix').innerHTML = '';
        $('#kko').innerHTML = `<p class="note">한국어가 있어요. 영어로 바꿔서 써 주세요.</p><a class="papago" href="https://papago.naver.com/?sk=ko&tk=en&st=${encodeURIComponent(t)}" target="_blank" rel="noopener noreferrer">파파고에서 영어로 보기 ↗</a>`;
        return;
      }
      if (!/[A-Za-z]/.test(t)) { toast('영어로 써 주세요'); return; }
      const my = ++ticket;
      el.disabled = true; el.textContent = '보는 중…';
      const r = await FIX.check(draft);
      if (my !== ticket || writing !== k || !$('#kfix')) return;
      el.disabled = false; el.textContent = '✏️ 고치기';
      fixes = r.matches; fixOnline = r.online; fixWhy = r.why || '';
      drawFix();
    };
    actions.kfix = (el) => {
      const i = +el.dataset.i, m = fixes[i];
      const r = FIX.apply(draft, fixes, i, m.replacements[+el.dataset.r]);
      setDraft(r.text); fixes = r.matches; drawFix();
    };
    actions.kfixall = () => { setDraft(FIX.applyAll(draft, fixes)); fixes = null; actions.kcheck($('[data-act="kcheck"]')); }; // 고친 뒤 한 번 더 확인
    actions.kuse = () => {
      let t = draft.trim().replace(/\s+/g, ' ');
      if (!t || FIX.hasKo(t) || !/[A-Za-z]/.test(t)) { toast('영어 문장을 써 주세요'); return; }
      if (!/[.?!]$/.test(t)) t += '.';
      mine[k] = t; picks[k] = null; writing = null; fixes = null; draft = ''; counted = false;
      store.wrote = (store.wrote || 0) + 1; save();
      draw(); say(t);
    };
    let counted = false;
    actions.kplay = () => say(tk.qs[k].ask);
    actions.kshow = (el) => { const r = el.closest('.bub').querySelector('.reveal'); r.hidden = false; el.remove(); };
    actions.kpick = (el) => { picks[k] = +el.dataset.o; counted = false; draw(); say(ans(k).en); };
    actions.kans = () => { const a = ans(k); if (round === 2) $('#kans').hidden = false; say(a.en); };
    actions.kmic = (el) => mic(el, [ans(k).en], (r) => {
      if (!r.ok) { toast(r.msg); return; }
      const a = ans(k);
      if (!counted) { store.said++; counted = true; save(); }
      const good = r.score >= 0.75;
      $('#res').innerHTML = `<div class="heard ${good ? 'good' : ''}"><small>${good ? '맞아요' : '들린 말'}</small><p class="en">${good ? `<span class="ok">${esc(a.en)}</span>` : markHtml(a.en, r.heard)}</p>${good ? '<b class="goodmsg">✅ 좋아요!</b>' : '<small>빨간 낱말을 다시 들어 보고 한 번 더</small>'}</div>`;
      if (!good) { if (round === 2) $('#kans').hidden = false; say(a.en); }
    });
    actions.knext = () => {
      if (!counted && !Speech.canListen) store.said++;
      counted = false;
      k++;
      if (k < tk.qs.length) { draw(); return; }
      if (round === 1) { round = 2; k = 0; draw(); return; }
      store.talk[tk.id] = (store.talk[tk.id] || 0) + 1; save(); active();
      show(`<div class="done-card"><div class="em">${tk.emoji}</div><h1>오늘의 대화 끝!</h1>
        <div class="story" style="text-align:left">${tk.qs.map((q, i) => `<p class="small muted en" style="margin:6px 0 0">— ${esc(q.ask)}</p><p class="en" style="margin:0 0 4px">${ans(i).enHtml}</p>`).join('')}</div>
        <p class="muted small">더 해 보고 싶으면 Claude에게 <b>"${esc(tk.claude)}"</b>라고 말해 보세요</p>
        <button class="btn pri wide" data-act="next">다음</button>
        <p><button class="link" data-act="kall">▶ 대화 전체 듣기</button></p></div>`);
      actions.kall = async () => { for (let i = 0; i < tk.qs.length; i++) { await say(tk.qs[i].ask); await wait(300); await say(ans(i).en); await wait(500); } };
    };
    draw();
  }

  function sitsList() {
    show(`<div class="top"><button class="x" data-act="home" aria-label="처음으로">←</button><b style="color:var(--ink)">🎬 상황</b></div>
      <p class="sub">상대 말은 소리로만 들려요. 못 알아들으면 "글자 보기"</p><div style="margin-top:10px">
      ${SITS.map((s) => `<button class="list-item" data-act="sit" data-id="${s.id}"><span class="em">${s.emoji}</span><div><b>${esc(s.title)}</b><small>내 차례 ${s.lines.filter((l) => l[0] === 'M').length}번</small></div><span class="right">${store.sit[s.id] ? '✓'.repeat(Math.min(store.sit[s.id], 3)) : ''}</span></button>`).join('')}</div>`);
  }

  // ---------- 📒 단어장 ----------
  let bookTab = 'all';
  function book() {
    const seen = Object.entries(store.w).map(([en, x]) => ({ en, x, w: word(en) })).filter((o) => o.w).sort((a, b) => (b.x.n ?? 0) - (a.x.n ?? 0));
    const shaky = seen.filter((o) => o.x.miss);
    const list = bookTab === 'all' ? seen : bookTab === 'shaky' ? shaky : store.mine.map((m) => ({ en: m.en, x: store.w[m.en] || { b: 0 }, w: m }));
    const upcoming = WORDS.filter((w) => !store.w[w.en]).slice(0, 24);
    show(`<div class="top"><button class="x" data-act="home" aria-label="처음으로">←</button><b style="color:var(--ink)">📒 내 단어장</b><span style="margin-left:auto">${stuckCount()}개 입에 붙음</span></div>
      <button class="search-bar" data-act="search">🔎 영어로 뭐지? <span class="small">한국어로 찾아서 단어장에 넣기</span></button>
      <div class="tabs" role="group" aria-label="보기">
        <button data-act="tab" data-t="all" aria-pressed="${bookTab === 'all'}">전체 ${seen.length}</button>
        <button data-act="tab" data-t="shaky" aria-pressed="${bookTab === 'shaky'}">헷갈림 ${shaky.length}</button>
        <button data-act="tab" data-t="mine" aria-pressed="${bookTab === 'mine'}">✍️ 내 단어 ${store.mine.length}</button></div>
      ${list.length ? list.map((o) => {
        const src = o.w.src || 'my';
        const dots = Math.min(Math.max((o.x.b || 0) - 1, 0), STUCK);
        return `<button class="list-item" data-act="wsay" data-en="${esc(o.en)}"><span class="src ${src}">${esc(srcName[src])}</span><div><span class="en">${esc(o.en)}</span><small>${esc(o.w.ko)}</small></div>
          <span class="dots" aria-label="${dots} / ${STUCK}">${Array.from({ length: STUCK }, (_, i) => `<i class="${i < dots ? 'on' : ''}"></i>`).join('')}</span></button>`;
      }).join('') : `<div class="empty">${bookTab === 'mine' ? '🔎 영어로 뭐지?에서 찾은 말을 넣으면 여기 모여요' : '오늘의 15분에서 단어를 익히면 여기 모여요'}</div>`}
      <p class="note">● 4개를 채우면 "입에 붙은 단어"예요 (한국어를 보고 영어로 말해서 맞힐 때마다 하나씩)</p>
      ${upcoming.length ? `<h2>아는 단어 미리 빼기</h2><p class="sub">앞으로 나올 단어 중 이미 아는 걸 누르면 건너뛰어요</p>
      <div class="skip">${upcoming.map((w) => `<button data-act="known" data-en="${esc(w.en)}" aria-pressed="${!!store.known[w.en]}" class="en">${store.known[w.en] ? '✓ ' : ''}${esc(w.en)}</button>`).join('')}</div>` : ''}`);
  }

  // ---------- 🔎 영어로 뭐지? ----------
  let INDEX = null;
  function buildIndex() {
    const out = [];
    const add = (ko, en, from) => out.push({ ko, en, from, k: ko.replace(/[\s.?!,~()]/g, '') });
    window.DICT.join(';').split(';').forEach((p) => {
      const at = p.indexOf('=');
      if (at < 0) return;
      const en = p.slice(at + 1).trim();
      p.slice(0, at).split(',').forEach((ko) => add(ko.trim(), en, '사전'));
    });
    WORDS.forEach((w) => { add(w.ko, w.en, '단어'); });
    FRAMES.forEach((f) => f.items.forEach((it) => add(it.ko, it.en, '문장')));
    TALKS.forEach((t) => t.qs.forEach((q) => { add(q.askKo, q.ask, '문장'); q.opts.forEach((o) => { let ko = q.ko.replace('{}', o.ko); add(ko, q.en.replace('{}', o.en), '문장'); }); }));
    SITS.forEach((s) => s.lines.forEach((l) => { if (l[0] === 'M') add(l[1], l[2][0], '문장'); else add(l[2], l[1], '문장'); }));
    return out;
  }
  function search(q = '') {
    show(`<div class="top"><button class="x" data-act="home" aria-label="처음으로">←</button><b style="color:var(--ink)">🔎 영어로 뭐지?</b></div>
      <p class="sub">궁금한 말을 한국어로 써 보세요</p>
      <form class="searchbox" id="sform"><input id="q" type="search" enterkeyhint="search" placeholder="예: 야근하다, 계산서, 길을 잃었어요" value="${esc(q)}" autocomplete="off"><button class="btn pri" data-act="find">찾기</button></form>
      <div id="results"></div>`);
    const input = $('#q');
    $('#sform').addEventListener('submit', (e) => { e.preventDefault(); find(input.value); input.blur(); });
    input.addEventListener('input', () => find(input.value));
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); find(input.value); input.blur(); } });
    if (q) find(q); else input.focus();
    actions.find = () => find(input.value);
  }
  function find(raw) {
    const q = raw.trim();
    const box = $('#results');
    if (!box) return;
    if (!q) { box.innerHTML = ''; return; }
    INDEX = INDEX || buildIndex();
    const k = q.replace(/[\s.?!,~()]/g, '');
    const isEn = /^[a-z\s'-]+$/i.test(q);
    const seen = new Set();
    const hits = INDEX.map((x) => {
      let s = 0;
      if (isEn) { const e = x.en.toLowerCase(); const l = q.toLowerCase(); s = e === l ? 3 : e.startsWith(l) ? 2 : e.includes(l) ? 1 : 0; } else s = x.k === k ? 4 : x.k.startsWith(k) ? 3 : x.k.includes(k) ? (x.from === '문장' ? 1 : 2) : 0;
      return { ...x, s };
    }).filter((x) => x.s > 0 && !seen.has(x.en + x.ko) && seen.add(x.en + x.ko)).sort((a, b) => b.s - a.s || a.k.length - b.k.length).slice(0, 10);
    const papago = `https://papago.naver.com/?sk=ko&tk=en&st=${encodeURIComponent(q)}`;
    box.innerHTML = `${hits.length ? hits.map((h, i) => `<div class="res"><div><span class="en">${esc(h.en)}</span><small>${esc(h.ko)} · ${h.from}</small></div>
        <div class="acts"><button data-act="rsay" data-i="${i}" aria-label="듣기">🔊</button><button data-act="radd" data-i="${i}">${store.w[h.en] || store.mine.some((m) => m.en === h.en) ? '✓ 있음' : '＋ 단어장'}</button></div></div>`).join('')
      : `<div class="empty">앱 사전에는 "${esc(q)}"가 없어요. 아래 파파고에서 찾아보세요</div>`}
      <a class="papago" href="${papago}" target="_blank" rel="noopener noreferrer">${hits.length ? '원하는 말이 없어요? ' : ''}파파고에서 "${esc(q)}" 보기 ↗</a>
      <details style="margin-top:12px"><summary class="small muted">파파고에서 찾은 영어를 내 단어장에 넣기</summary>
        <input class="field" id="addKo" value="${esc(q)}" aria-label="한국어"><input class="field en" id="addEn" placeholder="찾은 영어를 붙여 넣기" aria-label="영어" autocomplete="off">
        <button class="btn soft wide" data-act="addmine" style="margin-top:8px">내 단어장에 넣기</button></details>`;
    actions.rsay = (el) => say(hits[+el.dataset.i].en);
    actions.radd = (el) => { const h = hits[+el.dataset.i]; addMine(h.ko, h.en); el.textContent = '✓ 있음'; };
    actions.addmine = () => {
      const ko = $('#addKo').value.trim(), en = $('#addEn').value.trim();
      if (!ko || !en) { toast('한국어와 영어를 모두 써 주세요'); return; }
      addMine(ko, en); $('#addEn').value = '';
    };
  }
  function addMine(ko, en) {
    if (store.w[en] || store.mine.some((m) => m.en === en)) { toast('이미 단어장에 있어요'); return; }
    const w = WMAP.get(en);
    if (w) { store.mine.unshift({ en, ko: w.ko, ex: w.ex, exKo: w.exKo, src: 'my' }); } else store.mine.unshift({ en, ko, ex: '', exKo: '', src: 'my' });
    delete store.known[en];
    save();
    toast('📒 단어장에 넣었어요. 오늘의 단어에 먼저 나와요');
  }

  // ---------- 🎧 화면 없이 듣기 ----------
  let listenOn = false;
  function listenMode() {
    const fr = FRAMES.find((f) => f.id === plan().frame);
    const learned = Object.keys(store.w).map(word).filter((w) => w && w.ex).slice(-10).map((w) => ({ en: w.ex, ko: w.exKo }));
    const done = shuffle(FRAMES.filter((f) => store.fr[f.id]).flatMap((f) => f.items)).slice(0, 12);
    const list = [...fr.items, ...learned, ...done];
    show(`<div class="top"><button class="x" data-act="home" aria-label="그만 듣기">✕</button><b style="color:var(--ink)">🎧 화면 없이 듣기</b></div>
      <p class="sub">영어 → 한국어 → 영어 순서로 ${list.length}문장을 이어서 들려줘요. 들으면서 따라 말해 보세요</p>
      ${speedRow()}
      <div class="listen-now"><p class="small muted" id="lnum">준비</p><p class="en" id="len"></p><p class="muted" id="lko"></p></div>
      <div class="row2"><button class="btn pri" data-act="lgo" id="lgo">▶ 듣기 시작</button></div>
      <p class="note">휴대폰 화면이 꺼지면 소리가 멈출 수 있어요. 화면은 켜 둔 채로 주머니에 넣어 주세요</p>`);
    listenOn = false;
    cleanup = () => { listenOn = false; };
    actions.lgo = async () => {
      if (listenOn) { listenOn = false; Speech.stop(); $('#lgo').textContent = '▶ 다시 시작'; return; }
      listenOn = true; $('#lgo').textContent = '⏸ 멈추기';
      for (let i = 0; i < list.length && listenOn; i++) {
        const x = list[i];
        $('#lnum').textContent = `${i + 1} / ${list.length}`; $('#len').textContent = x.en; $('#lko').textContent = x.ko;
        await say(x.en); if (!listenOn) break; await wait(900);
        await sayKo(x.ko); if (!listenOn) break; await wait(700);
        await say(x.en); if (!listenOn) break; await wait(2200);
      }
      if (listenOn && $('#lgo')) { listenOn = false; $('#lgo').textContent = '▶ 처음부터 다시'; $('#lnum').textContent = '다 들었어요 👏'; active(); }
    };
  }

  // ---------- ⚙️ 설정 ----------
  function settings() {
    show(`<div class="top"><button class="x" data-act="home" aria-label="처음으로">←</button><b style="color:var(--ink)">⚙️ 설정</b></div>
      <h2>원어민 소리 빠르기</h2>${speedRow()}
      <h2>도움말</h2>
      <p class="small muted">🎙 말 알아듣기는 안드로이드 크롬에서 돼요. 처음에 "마이크 허용"을 눌러 주세요. 말 알아듣기는 인터넷이 있어야 해요.</p>
      <p class="small muted">기록은 이 휴대폰에만 저장돼요. 다른 기기와 이어지지 않아요.</p>
      <h2>기록 지우기</h2><button class="btn wide" data-act="reset">모든 기록 지우기</button>`);
  }

  // ---------- 누르기 ----------
  const actions = {};
  const fixed = {
    home, today: today15, frames: framesList, stories: storiesList, sits: sitsList, book, search: () => search(), listen: listenMode, settings,
    next,
    frame: (el) => framePractice(el.dataset.id),
    story: (el) => run('🙋', [{ type: 'story', id: el.dataset.id }], storiesList, 'stories'),
    talk: (el) => run('💬', [{ type: 'talk', id: el.dataset.id }], storiesList, 'stories'),
    sit: (el) => run('🎬', [{ type: 'scene', id: el.dataset.id }], sitsList, 'sits'),
    rate: (el) => { store.rate = +el.dataset.i; save(); document.querySelectorAll('[data-act="rate"]').forEach((b) => b.setAttribute('aria-pressed', String(b === el))); },
    tab: (el) => { bookTab = el.dataset.t; book(); },
    wsay: (el) => { const w = word(el.dataset.en); say(w.ex || w.en); },
    known: (el) => { const en = el.dataset.en; if (store.known[en]) delete store.known[en]; else store.known[en] = 1; save(); el.setAttribute('aria-pressed', String(!!store.known[en])); el.textContent = (store.known[en] ? '✓ ' : '') + en; },
    reset: () => {
      if (!confirm('정말 모든 기록을 지울까요? 되돌릴 수 없어요.')) return;
      try { localStorage.removeItem(KEY); } catch { /* 무시 */ }
      location.reload();
    },
  };
  view.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const a = el.dataset.act;
    if (fixed[a]) {
      if (['home', 'frames', 'stories', 'sits'].includes(a)) sess = null;
      fixed[a](el);
    } else if (actions[a]) actions[a](el);
  });

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  window.SPEAK = { store, plan, wordCards };
  home();
})();
