// 🧭 오늘의 여정 (🧠 떠올리기 2문제 → 모험 2편 → 여정 끝 확인 7문제 → 도장) 을 5회 하면 6회째는 📝 탐험 시험 (10문제 → 탐험 보고서)
// 요일이 아니라 "회"로 세요. 매일 못 해도 괜찮아요: 끝내지 못한 회는 다음에 그대로 이어서 해요.
// app.js 가 H.makeJourney(api) 를 불러 화면들과 처음 화면 카드를 받아 가요.
// 기록: S.journey = { day, no, ids, done, checked, test, prev(지난 회 모험), warm(떠올리기 끝) } · S.cycle = { n, advs, marks } · S.redo = [다시 볼 모험 id]
window.H = window.H || {};
H.makeJourney = (api) => {
  'use strict';
  const { S, save, addStars, esc, gloss, header, go, $app, personById, ADV } = api;
  const { dayStr, byId, short } = ADV;
  const views = {};
  const ROUNDS = 5; // 여정 5회 → 6회째 시험
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------------------------------------------------------------- 한 바퀴(1~5회 + 시험) 기록
  const cycle = () => {
    if (!S.cycle) { S.cycle = { n: 0, advs: [], marks: [] }; save(); }
    return S.cycle;
  };
  const cycleList = () => cycle().advs.map((id) => byId[id]).filter(Boolean);

  // ---------------------------------------------------------------- 이번 회 만들기
  // 끝낸 회가 아니면 날이 바뀌어도 그 회를 이어서 해요. 끝냈으면 다음 날 새 회.
  const today = () => {
    const d = dayStr(); const j = S.journey;
    if (j && (!j.checked || j.day === d)) return j;
    const c = cycle();
    if (c.n >= ROUNDS && cycleList().length >= 2) {
      S.journey = { day: d, no: ROUNDS + 1, test: true, ids: [], done: [], checked: false };
      save();
      return S.journey;
    }
    const redo = (S.redo || []).filter((id) => byId[id]);
    let ids = ADV.upcoming(2).map((a) => a.id);
    // 시험에서 헷갈린 모험이 있으면 둘째 칸은 🔁 복습
    if (redo.length && ids[0] !== redo[0]) ids = [ids[0] || redo[1], redo[0]].filter(Boolean);
    if (ids.length < 2) { // 모든 모험을 다 했으면 별이 적은 모험으로
      const low = H.adventures.filter((a) => !ids.includes(a.id)).sort((a, b) => ((S.adv[a.id] || {}).stars || 0) - ((S.adv[b.id] || {}).stars || 0));
      while (ids.length < 2 && low.length) ids.push(low.shift().id);
    }
    const prev = j && !j.test ? j.ids.filter((id) => S.adv[id] && !ids.includes(id)) : [];
    S.journey = { day: d, no: Math.min(c.n, ROUNDS - 1) + 1, ids, done: [], checked: false, prev };
    save();
    return S.journey;
  };
  // 🧠 떠올리기: 지난 회 모험 2편에서 1문제씩. 지난 회 기록이 없으면 이미 끝낸 다른 모험에서.
  const warmList = (j) => {
    if (j.test || j.warm || j.done.length) return [];
    let ids = (j.prev || []).filter((id) => byId[id] && S.adv[id]);
    if (ids.length < 2) ids = ids.concat(shuffle(Object.keys(S.adv).filter((id) => byId[id] && !j.ids.includes(id) && !ids.includes(id))));
    return ids.slice(0, 2).map((id) => byId[id]);
  };
  const inToday = (A) => S.journey && !S.journey.test && !S.journey.checked && S.journey.ids.includes(A.id);
  const isRedo = (id) => (S.redo || []).includes(id);

  // 모험을 끝낼 때마다 (adventure.js 의 finish 에서 불러요). 이번 바퀴에 한 모험은 모두 시험 범위.
  const onAdvDone = (A) => {
    const c = cycle();
    if (!c.advs.includes(A.id)) c.advs.push(A.id);
    if (inToday(A) && !S.journey.done.includes(A.id)) {
      S.journey.done.push(A.id);
      if (isRedo(A.id)) S.redo = S.redo.filter((x) => x !== A.id);
    }
    save();
  };

  // ---------------------------------------------------------------- 처음 화면 카드
  const stepState = (j) => {
    if (j.checked) return { kind: 'fin' };
    if (j.test) return { kind: 'test' };
    const left = j.ids.filter((id) => !j.done.includes(id));
    if (left.length) return { kind: 'adv', A: byId[left[0]], n: j.done.length };
    return { kind: 'check' };
  };
  // 도장 칸 6개: 1~5회 여정 + 6회 시험
  const stampStrip = () => {
    const c = cycle(); const j = S.journey;
    const nowNo = j && !j.checked ? j.no : c.n + 1;
    const cells = Array.from({ length: ROUNDS + 1 }, (_, i) => {
      const no = i + 1; const isTest = no === ROUNDS + 1;
      const got = !isTest && no <= c.n;
      return `<span class="wk-d${got ? ' got' : ''}${no === nowNo ? ' wk-now' : ''}${isTest ? ' we' : ''}"><i>${got ? '완' : isTest ? '📝' : no}</i>${isTest ? '시험' : `${no}회`}</span>`;
    }).join('');
    const left = ROUNDS - c.n;
    const msg = c.n >= ROUNDS ? '📝 다음은 탐험 시험! 1~5회에 한 모험에서 나와요' : `📝 ${left}회 더 하면 탐험 시험 · 지금까지 모험 ${c.advs.length}편`;
    return `<div class="wk"><div class="wk-row">${cells}</div><small>${msg}</small></div>`;
  };
  const homeCard = () => {
    const j = today();
    const st = stepState(j);
    if (j.test) {
      const list = cycleList();
      return `<section class="jr jr-test"><div class="jr-top"><b>📝 ${j.no}회째 · 탐험 시험</b><span>약 5분</span></div>
        <p class="jr-tx">${j.checked ? '시험 끝! 보고서를 받았어요. 다음에는 새 1회 여정이 시작돼요 👋' : `1~${ROUNDS}회에 다녀온 모험 ${list.length}편에서 10문제가 나와요`}</p>
        ${j.checked ? '<div class="jr-fin">시험 끝! 더 하고 싶으면 아래 시대별 모험에서 골라요 👇</div>' : '<button class="jr-go" data-go="weekTest">시험 보기 ▶</button>'}${stampStrip()}</section>`;
    }
    const row = (id, i) => {
      const A = byId[id]; const done = j.done.includes(id);
      const now = st.kind === 'adv' && st.A.id === id;
      return `<li class="${done ? 'j-done' : now ? 'j-now' : ''}"><span class="e">${A.emoji}</span><span class="t">${isRedo(id) && !done ? '<em>🔁 복습</em> ' : ''}${esc(short(A))}</span><span class="m">${done ? `${'⭐'.repeat(S.adv[id].stars)}` : `${i + 1}편`}</span></li>`;
    };
    const checkRow = `<li class="${j.checked ? 'j-done' : st.kind === 'check' ? 'j-now' : ''}"><span class="e">✅</span><span class="t">여정 끝 확인</span><span class="m">${j.checked ? '완' : '7문제'}</span></li>`;
    const warm = st.kind === 'adv' ? warmList(j) : [];
    const warmRow = j.warm || warm.length ? `<li class="${j.warm ? 'j-done' : 'j-now'}"><span class="e">🧠</span><span class="t">지난 여정 떠올리기</span><span class="m">${j.warm ? '완' : '2문제'}</span></li>` : '';
    const btn = warm.length ? '<button class="jr-go" data-go="jWarm">여정 출발 ▶</button>'
      : st.kind === 'adv' ? `<button class="jr-go" data-go="adv" data-arg="${st.A.id}">${st.n ? '다음 모험 ▶' : '여정 출발 ▶'}</button>`
      : st.kind === 'check' ? '<button class="jr-go" data-go="jCheck">여정 끝 확인 ▶</button>'
        : `<div class="jr-fin">${j.no}회 여정 끝! 🎉<br><small>더 하고 싶으면 아래 시대별 모험에서 골라요 👇</small></div>`;
    return `<section class="jr"><div class="jr-top"><b>🧭 ${j.no}회 여정</b><span>약 12분</span></div>
      <ol>${warmRow}${j.ids.map(row).join('')}${checkRow}</ol>${btn}${stampStrip()}</section>`;
  };

  // 한 판이 끝난 화면(flowDone)에 넣을 "다음" 버튼
  const flowNext = (A) => {
    if (!inToday(A)) return null;
    const j = S.journey; const st = stepState(j);
    const pos = `<div class="jr-pos">🧭 ${j.no}회 여정 ${j.done.length} / ${j.ids.length}</div>`;
    if (st.kind === 'adv') return { pos, btn: `<button class="main wide" data-go="adv" data-arg="${st.A.id}">다음 모험: ${st.A.emoji} ${esc(short(st.A))} ▶</button>` };
    if (st.kind === 'check') return { pos, btn: '<button class="main wide" data-go="jCheck">✅ 여정 끝 확인 (7문제) ▶</button>' };
    return null;
  };

  // ---------------------------------------------------------------- 문제 놀이 (여정 끝 확인과 주간 시험이 같이 써요)
  // q = { q, choices, answer, why, tag(어느 모험 문제인지), hint(위에 작게) }
  function quizRun(title, qs, onEnd) {
    let k = 0; const firstRight = [];
    const draw = () => {
      const q = qs[k];
      $app.innerHTML = `${header(title)}
        <div class="qdots">${qs.map((_, i) => `<i class="${i < k ? 'd' : i === k ? 'n' : ''}"></i>`).join('')}</div>
        <section class="quiz big">
          <div class="muted">${q.hint ? esc(q.hint) : ''} · ${k + 1} / ${qs.length}</div>
          ${q.lead ? `<div class="qlead">${q.lead}</div>` : ''}
          <p>${esc(q.q)}</p>
          <div class="choices">${q.choices.map((c, i) => `<button class="choice" data-i="${i}">${esc(c)}</button>`).join('')}</div>
          <div class="why" hidden></div>
        </section>`;
      let first = true;
      $app.querySelectorAll('.choice').forEach((b) => {
        b.onclick = () => {
          const i = Number(b.dataset.i);
          if (i === q.answer) {
            firstRight[k] = first;
            b.classList.add('ok');
            $app.querySelectorAll('.choice').forEach((x) => { x.disabled = true; });
            const w = $app.querySelector('.why'); w.hidden = false;
            w.innerHTML = `${first ? '🎯 한 번에 맞혔어요! ' : '👍 맞아요! '}${q.why ? `<br>💡 ${gloss(q.why)}` : ''}`;
            $app.querySelector('.quiz').insertAdjacentHTML('beforeend', `<button class="main wide" id="nx">${k + 1 < qs.length ? '다음 ▶' : '끝!'}</button>`);
            document.getElementById('nx').onclick = () => { k++; if (k < qs.length) { draw(); window.scrollTo(0, 0); } else onEnd(firstRight); };
          } else { first = false; b.classList.add('no'); b.disabled = true; }
        };
      });
    };
    draw();
  }
  const fromReview = (A, r) => {
    const order = shuffle(r.choices.map((c, i) => i));
    return { q: r.q, choices: order.map((i) => r.choices[i]), answer: order.indexOf(r.answer), why: r.why, tag: A.id, hint: `${A.emoji} ${short(A)}` };
  };
  const eventOf = (A) => H.events.find((v) => v.id === A.event);
  const whenOf = (A) => { const v = eventOf(A); return v ? v.when : A.card.when; };
  // 순서 문제: 둘 이상의 모험 중 가장 먼저 일어난 일
  const orderQ = (list) => {
    const pick = shuffle(list).slice(0, 3);
    const first = pick.slice().sort((a, b) => a.year - b.year)[0];
    return { q: '이 중에서 가장 먼저 일어난 일은?', choices: pick.map((a) => `${a.emoji} ${a.card.title}`), answer: pick.indexOf(first),
      why: pick.slice().sort((a, b) => a.year - b.year).map((a) => `${a.card.title}(${whenOf(a)})`).join(' → '), hint: '📅 순서 맞히기' };
  };
  // 인물 문제: 쉬운 힌트 2개로 "나는 누구일까요?"
  const personQ = (A) => {
    const p = personById[A.person]; if (!p) return null;
    const others = shuffle(H.people.filter((q) => q.id !== p.id && q.era === p.era)).concat(shuffle(H.people.filter((q) => q.era !== p.era)));
    const opts = shuffle([p, others[0], others[1]]);
    return { q: '나는 누구일까요?', lead: `<ul class="qhints">${p.hints.slice(1, 3).map((h) => `<li>${gloss(h)}</li>`).join('')}</ul>`,
      choices: opts.map((x) => `${x.emoji} ${x.name}`), answer: opts.indexOf(p), why: p.about, tag: A.id, hint: '🧑 인물 맞히기' };
  };
  // 낱말 문제: 역사 카드 열쇠말 중 사전에 있는 것
  const wordQ = (list) => {
    const W = H.words || {};
    const pool = []; list.forEach((A) => A.card.words.forEach((w) => { if (W[w]) pool.push([A, w]); }));
    if (!pool.length) return null;
    const [A, w] = pool[Math.floor(Math.random() * pool.length)];
    const wrong = shuffle(Object.keys(W).filter((x) => x !== w && W[x] !== W[w])).slice(0, 2);
    const opts = shuffle([w, ...wrong]);
    return { q: `"${w}"의 뜻은?`, choices: opts.map((x) => W[x]), answer: opts.indexOf(w), why: '', tag: A.id, hint: '🔑 낱말 뜻' };
  };

  // O·X 문제: 사건 카드의 "누가/상대"를 맞게 또는 다른 모험 것으로 바꿔서
  const toks = (t) => String(t).replace(/[()·,]/g, ' ').split(/\s+/).filter((w) => w.length >= 2);
  const oxQ = (A) => {
    const c = A.card; const field = c.vs && Math.random() < 0.5 ? 'vs' : 'who';
    const mine = new Set(toks(c[field]));
    const other = shuffle(H.adventures.filter((x) => x.id !== A.id && x.card && x.card[field] && x.card[field].length <= 28 && !toks(x.card[field]).some((w) => mine.has(w))))[0];
    const truth = !other || Math.random() < 0.5;
    const v = truth ? c[field] : other.card[field];
    return { q: field === 'vs' ? `"${c.title}"에서 맞선 상대는 "${v}"이다.` : `"${c.title}"의 주인공은 "${v}"이다.`, choices: ['⭕ 맞아요', '❌ 틀려요'], answer: truth ? 0 : 1,
      why: field === 'vs' ? `맞선 상대는 ${c.vs}예요.` : `주인공은 ${c.who}예요.`, tag: A.id, hint: '⭕❌ 맞으면 O, 틀리면 X' };
  };
  // 빈칸 문제: 사건 카드 "어떻게" 첫 문장의 열쇠말 하나
  const blankQ = (A) => {
    const c = A.card; const sents = c.how.match(/[^.!?]+[.!?]/g) || [c.how];
    for (const t of shuffle(sents)) {
      const w = shuffle(c.words.filter((x) => t.includes(x) && !c.who.includes(x)))[0];
      if (!w) continue;
      const wrong = shuffle(H.adventures.filter((x) => x.id !== A.id).flatMap((x) => x.card.words)).filter((x) => !c.words.includes(x) && !t.includes(x) && x.length <= 10 && /[0-9]/.test(x) === /[0-9]/.test(w));
      const opts = shuffle([w, ...[...new Set(wrong)].slice(0, 2)]);
      return { q: t.trim().replace(w, '＿＿＿'), choices: opts, answer: opts.indexOf(w), why: t.trim(), tag: A.id, hint: `✍️ 빈칸 채우기 · ${A.emoji} ${short(A)}` };
    }
    return null;
  };
  // 언제 문제
  const whenQ = (A) => {
    const mine = whenOf(A); const y = A.year;
    const wrong = shuffle(H.adventures.filter((x) => Math.abs(x.year - y) >= 30)).map(whenOf).filter((v) => v !== mine);
    const opts = shuffle([mine, ...[...new Set(wrong)].slice(0, 2)]);
    return { q: `"${A.card.title}"은(는) 언제 일어난 일일까?`, choices: opts, answer: opts.indexOf(mine), why: `${A.card.title}: ${mine}`, tag: A.id, hint: '📅 언제?' };
  };

  // ---------------------------------------------------------------- 🧠 지난 여정 떠올리기 (2문제) → 첫 모험
  views.jWarm = () => {
    const j = today(); const list = warmList(j);
    const st = stepState(j);
    if (!list.length || st.kind !== 'adv') { if (st.kind === 'adv') go('adv', st.A.id); else go('home'); return; }
    const qs = list.map((A) => fromReview(A, shuffle(A.review)[0])).map((q, i) => Object.assign(q, { hint: `🧠 지난 여정 · ${list[i].emoji} ${short(list[i])}` }));
    quizRun('🧠 지난 여정 떠올리기', qs, (right) => {
      j.warm = true; addStars(right.filter(Boolean).length); save();
      $app.innerHTML = `${header('🧠 지난 여정 떠올리기')}
        <section class="result"><div class="big-em">🧠</div><h1>${right.every(Boolean) ? '지난 여정, 잘 기억했어요!' : '떠올려 봤으니 머리에 더 남아요!'}</h1>
          <p class="muted">이제 ${j.no}회 여정을 떠나요. 첫 모험은 ${st.A.emoji} ${esc(short(st.A))}</p>
          <button class="main wide" data-go="adv" data-arg="${st.A.id}">첫 모험 출발 ▶</button></section>`;
    });
  };

  // ---------------------------------------------------------------- ✅ 여정 끝 확인 (7문제) → 🎖 도장
  views.jCheck = () => {
    const j = today();
    const list = j.ids.map((id) => byId[id]).filter((A) => S.adv[A.id]);
    if (j.test || !list.length) { go('home'); return; }
    // 모양을 섞어 7문제: 모험마다 고르기 1 + (O·X · 빈칸 · 언제 중) 1, 그리고 인물 · 낱말 · 순서
    let qs = [];
    const kinds = shuffle([oxQ, blankQ, whenQ]);
    list.forEach((A, i) => {
      qs.push(fromReview(A, shuffle(A.review)[0]));
      const extra = kinds[i % 3](A) || oxQ(A); qs.push(extra);
      if (list.length === 1) { qs.push(fromReview(A, shuffle(A.review)[1] || A.review[0])); qs.push(kinds[1](A) || whenQ(A)); }
    });
    const ppl = list.filter((A) => A.person);
    const more = [ppl.length ? personQ(shuffle(ppl)[0]) : null, wordQ(list)];
    // 순서: 오늘 모험 + 내 연표에 있는 다른 모험 하나 (3개 중 가장 먼저)
    const known = shuffle(H.adventures.filter((x) => S.adv[x.id] && !list.includes(x) && list.every((A) => Math.abs(x.year - A.year) >= 5)))[0];
    const olist = list.concat(known ? [known] : []);
    if (olist.length >= 2) more.push(orderQ(olist));
    qs = shuffle(qs).concat(more.filter(Boolean));
    // 인물(보물 카드 모험)이나 낱말이 없어서 모자라면 남은 모양으로 채워요
    for (let k = 0; qs.length < 7 && k < 6; k++) { const A = list[k % list.length]; const q = [oxQ, blankQ, whenQ][k % 3](A); if (q && !qs.some((x) => x.q === q.q)) qs.splice(qs.length - 1, 0, q); }
    qs = qs.slice(0, 7);
    quizRun('✅ 여정 끝 확인', qs, (right) => {
      const n = right.filter(Boolean).length;
      const first = !j.checked;
      j.checked = true;
      if (first) { const c = cycle(); c.n = Math.min(ROUNDS, c.n + 1); c.marks.push(dayStr()); addStars(2 + n); }
      save();
      $app.innerHTML = `${header('🧭 여정 완료')}
        <section class="result stamp-page">
          <div class="stamp" aria-hidden="true"><span>${j.no}회<br>완료</span><small>${esc(dayStr().slice(5).replace('-', '.'))}</small></div>
          <h1>${esc((S.explorer || { name: '탐험' }).name)} 대원, ${j.no}회 여정 완료!</h1>
          <p class="muted">${first ? `도장 ⭐ 2개 + 한 번에 맞힌 문제 ⭐ ${n}개` : '이번 회 도장은 벌써 받았어요'}</p>
          <div class="sum">${list.map((A) => `<div><span class="em">${A.emoji}</span><b>${esc(short(A))}</b><small>${'⭐'.repeat(S.adv[A.id].stars)}</small></div>`).join('')}</div>
        </section>
        <section class="card jr-week">${stampStrip()}</section>
        <p class="muted center">${cycle().n >= ROUNDS ? '📝 다음 회는 탐험 시험이에요. 1~5회 모험을 떠올려 봐요!' : '🧠 3일 뒤에 기억 퀴즈가 찾아와요'}</p>
        <div class="nav2"><button class="ghost" data-go="book">🗂️ 인물 도감</button><button class="main" data-go="home">처음으로</button></div>`;
    });
  };

  // ---------------------------------------------------------------- 📝 6회째 탐험 시험 (10문제) → 탐험 보고서
  views.weekTest = () => {
    const j = today();
    const list = cycleList();
    if (!j.test || j.checked || list.length < 2) { go('home'); return; }
    const used = shuffle(list).slice(0, 7);
    let qs = [];
    const bank = Object.fromEntries(used.map((A) => [A.id, shuffle(A.review)]));
    for (let k = 0; qs.length < 7 && k < 3; k++) used.forEach((A) => { if (qs.length < 7 && bank[A.id][k]) qs.push(fromReview(A, bank[A.id][k])); });
    const ppl = shuffle(list.filter((A) => A.person));
    const extra = [ppl.length ? personQ(ppl[0]) : null, wordQ(list), orderQ(list)].filter(Boolean);
    qs = shuffle(qs).concat(extra);
    $app.innerHTML = `${header('📝 탐험 시험')}
      <section class="result"><div class="big-em">📝</div><h1>1~${ROUNDS}회에 다녀온 곳, 기억나요?</h1>
        <p class="muted">모험 ${list.length}편에서 ${qs.length}문제. 틀려도 괜찮아요. 헷갈린 모험은 다음 여정에 🔁 복습으로 한 번 더 나와요.</p>
        <div class="wt-list">${list.map((A) => `<span>${A.emoji} ${esc(short(A))}</span>`).join('')}</div>
        <button class="main wide" id="wt-go">시험 시작 ▶</button></section>`;
    document.getElementById('wt-go').onclick = () => quizRun('📝 탐험 시험', qs, (right) => report(list, qs, right));
  };
  function report(list, qs, right) {
    const per = {};
    qs.forEach((q, i) => { if (!q.tag) return; per[q.tag] = per[q.tag] || { n: 0, ok: 0 }; per[q.tag].n++; if (right[i]) per[q.tag].ok++; });
    const good = []; const again = [];
    list.forEach((A) => { const p = per[A.id]; if (!p) return; (p.ok === p.n ? good : again).push(A); });
    const n = right.filter(Boolean).length;
    S.redo = Array.from(new Set((S.redo || []).concat(again.map((A) => A.id))));
    addStars(3 + n);
    S.journey.checked = true;
    S.cycle = { n: 0, advs: [], marks: [] };
    S.reports = (S.reports || []).concat([{ day: dayStr(), good: good.map((A) => A.id), again: again.map((A) => A.id) }]).slice(-12);
    save();
    const row = (A, ok) => `<li class="${ok ? 'ok' : 'again'}"><span class="e">${A.emoji}</span><span class="t"><b>${esc(short(A))}</b><small>${esc(H.eras.find((e) => e.id === A.era).name)}</small></span><span class="m">${ok ? '⭐ 기억 쏙' : '🔁 다시 보기'}</span></li>`;
    $app.innerHTML = `${header('🗒️ 탐험 보고서')}
      <section class="report">
        <div class="rp-top"><span>시간 여행 탐험대</span><b>1~${ROUNDS}회 탐험 보고서</b><small>${esc(dayStr().replace(/-/g, '.'))} · ${esc((S.explorer || { name: '탐험' }).name)} 대원</small></div>
        <ul class="rp-list">${good.map((A) => row(A, true)).join('')}${again.map((A) => row(A, false)).join('')}</ul>
        <p class="rp-note">${again.length ? `🔁 ${again.length}편은 다음 여정에 복습으로 한 번 더 나와요.` : '🎉 1~5회 모험을 모두 기억했어요!'}<br>⭐ ${3 + n}개 받았어요</p>
      </section>
      <div class="nav2"><button class="main" data-go="home">처음으로</button></div>`;
  }

  // 오늘 할 회를 끝냈는지 (끝내면 처음 화면의 시대별 모험이 열려요)
  const doneToday = () => !!today().checked;
  return { views, homeCard, flowNext, onAdvDone, today, inToday, doneToday };
};
