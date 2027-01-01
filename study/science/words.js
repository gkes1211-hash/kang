// 과학 실험실: 🎴 용어 놀이 (용어 카드 전부로, 모으지 않은 카드도 나와요)
// 그림 문제 데이터: data/<학기>/words.js (SCI.semesters[학기].pics)
//
//   🃏 카드 뒤집기     : 카드 8장(4쌍)을 2장씩 뒤집어 '용어'와 '뜻' 짝 찾기
//   🔄 스스로 확인 카드 : 용어를 보고 뜻을 말해 본 뒤 뒤집어 확인 → 😊 알았어 / 🤔 아직
//   ✏️ 미니 테스트     : 10문제 (뜻 → 용어 · 용어 → 뜻 · O·X · 그림 보고 고르기)
//
// '아직 카드'는 기록에 남아서, 놀이를 할 때 먼저 나와요. 확인 카드에서 '알았어'를 누르면 빠져요.
(() => {
  'use strict';
  window.SCI = window.SCI || { semesters: {}, order: [] };

  SCI.wordsInit = (A) => {
    const { esc, shuffle, say, bubble, header, go, $app, SEM, units, addStars, save } = A;
    const W = () => { A.S.words = A.S.words || {}; const x = A.S.words; x.wait = x.wait || {}; x.last = x.last || {}; x.uid = x.uid || ''; return x; };
    const ALL = 'all';
    const C = () => SEM().cards;
    const curUid = () => { const u = W().uid; return u === ALL || units().some((x) => x.id === u) ? u : units()[0].id; };
    const unitOfCard = (id) => units().find((u) => u.id === C()[id].unit);
    const idsOf = (uid) => Object.keys(C()).filter((id) => uid === ALL || C()[id].unit === uid);
    const waitOf = (uid) => idsOf(uid).filter((id) => W().wait[id]);
    const colorOf = (uid) => (uid === ALL ? '#1f3a3a' : units().find((u) => u.id === uid).color);
    const nameOf = (uid) => { if (uid === ALL) return '전체 섞기'; const u = units().find((x) => x.id === uid); return `${u.no} ${u.name}`; };
    // 아직 카드를 먼저, 나머지는 섞어서
    const pickIds = (uid, n) => { const w = shuffle(waitOf(uid)); const rest = shuffle(idsOf(uid).filter((id) => !W().wait[id])); return [...w, ...rest].slice(0, n); };
    const markWait = (id) => { W().wait[id] = 1; save(); };
    const unmarkWait = (id) => { delete W().wait[id]; save(); };
    const roundNo = (id) => { const c = C()[id]; const u = unitOfCard(id); const i = u.plan.findIndex((p) => p[0] === c.round); return i >= 0 ? `${u.no}단원 ${i + 1}번째 실험 '${u.plan[i][1]}'` : ''; };
    // 받침에 따라 은/는
    const eun = (w) => { const ch = w.charCodeAt(w.length - 1); return ch >= 0xac00 && ch <= 0xd7a3 && (ch - 0xac00) % 28 ? '은' : '는'; };

    const views = {};

    // ---------------------------------------------------------------- 고르기
    views.words = (arg) => {
      if (arg) { W().uid = arg; save(); }
      const uid = curUid();
      const w = waitOf(uid).length; const last = W().last[uid];
      $app.innerHTML = `${header('🎴 용어 놀이')}
        ${bubble('단원을 고르고, 하고 싶은 놀이를 골라 봐. 순서는 자유야!')}
        <div class="tabs wd-units">${units().map((u) => `<button class="tab${u.id === uid ? ' on' : ''}" style="--c:${u.color}" data-go="words" data-arg="${u.id}">${u.no} ${esc(u.name)} · ${idsOf(u.id).length}장</button>`).join('')}
          <button class="tab${uid === ALL ? ' on' : ''}" style="--c:#1f3a3a" data-go="words" data-arg="${ALL}">🔀 전체 섞기 · ${idsOf(ALL).length}장</button></div>
        <div class="wd-games">
          <button class="wd-game" data-go="wFlip" data-arg="${uid}"><span class="lv">1 익히기</span><span class="em">🃏</span><b>카드 뒤집기</b><span class="d">카드 8장을 2장씩 뒤집어서<br>'용어'와 '뜻' 짝을 찾아요.</span><span class="foot"><span class="wd-chip">한 판 4쌍 · 3분쯤</span></span></button>
          <button class="wd-game" data-go="wSelf" data-arg="${uid}"><span class="lv">2 떠올리기</span><span class="em">🔄</span><b>스스로 확인 카드</b><span class="d">용어를 보고 뜻을 소리 내어 말한 뒤<br>뒤집어서 맞았는지 확인해요.</span><span class="foot"><span class="wd-chip">${Math.min(idsOf(uid).length, uid === ALL ? 15 : 99)}장</span>${w ? `<span class="wd-chip wait">🤔 아직 카드 ${w}장</span>` : ''}</span></button>
          <button class="wd-game" data-go="wTest" data-arg="${uid}"><span class="lv">3 확인하기</span><span class="em">✏️</span><b>미니 테스트</b><span class="d">10문제, 4가지 종류가 섞여 나와요.<br>틀린 용어는 '아직 카드'로 가요.</span><span class="foot"><span class="wd-chip">10문제 · 5분쯤</span>${last != null ? `<span class="wd-chip">지난번 10문제 중 ${last}</span>` : ''}</span></button>
        </div>
        ${w ? `<div class="row center"><button class="pill" data-go="wSelf" data-arg="${uid}|wait">🤔 아직 카드 ${w}장만 다시 보기</button></div>` : ''}`;
      say('단원을 고르고, 하고 싶은 놀이를 골라 봐. 순서는 자유야!');
    };

    // ---------------------------------------------------------------- 🃏 카드 뒤집기
    views.wFlip = (uid) => {
      const ids = pickIds(uid, 4);
      const deck = shuffle([...ids.map((id) => ({ id, k: 't' })), ...ids.map((id) => ({ id, k: 'm' }))]);
      const uc = colorOf(uid);
      let open = []; let found = 0; let flips = 0; let busy = false;
      const face = (c) => (c.k === 't' ? `<span class="em">${C()[c.id].em}</span><b>${esc(C()[c.id].name)}</b>` : `<small>뜻</small>${esc(C()[c.id].say)}`);
      $app.innerHTML = `${header(`🃏 카드 뒤집기 · ${esc(nameOf(uid))}`, '← 용어 놀이', 'words')}
        ${bubble('카드 2장을 뒤집어서 용어와 뜻 짝을 찾아 봐!')}
        <div class="wd-flip" style="--uc:${uc}">${deck.map((c, i) => `<button type="button" class="fc back" data-i="${i}" aria-label="뒤집힌 카드 ${i + 1}">?</button>`).join('')}</div>
        <div class="wd-tries"><span id="wd-found">찾은 짝 0 / 4</span><span>·</span><span id="wd-flips">뒤집은 횟수 0번</span></div>
        <div id="wd-end"></div>`;
      say('카드 2장을 뒤집어서 용어와 뜻 짝을 찾아 봐!');
      const els = [...$app.querySelectorAll('.wd-flip .fc')];
      const show = (i) => { const el = els[i]; el.className = `fc ${deck[i].k === 't' ? 'fc-t' : 'fc-m'}`; el.innerHTML = face(deck[i]); el.setAttribute('aria-label', deck[i].k === 't' ? C()[deck[i].id].name : C()[deck[i].id].say); };
      const hide = (i) => { const el = els[i]; el.className = 'fc back'; el.textContent = '?'; el.setAttribute('aria-label', `뒤집힌 카드 ${i + 1}`); };
      $app.querySelector('.wd-flip').addEventListener('click', (ev) => {
        const el = ev.target.closest('.fc'); if (!el || busy) return;
        const i = +el.dataset.i; if (!el.classList.contains('back')) return;
        show(i); open.push(i); flips++;
        $app.querySelector('#wd-flips').textContent = `뒤집은 횟수 ${flips}번`;
        if (open.length === 1) {
          const c = deck[i];
          say(c.k === 't' ? `'${C()[c.id].name}'의 뜻은 어디 있을까? 하나 더 뒤집어 봐!` : '이 뜻에 맞는 용어는 어디 있을까?', true);
          return;
        }
        const [a, b] = open; open = [];
        if (deck[a].id === deck[b].id && deck[a].k !== deck[b].k) {
          found++;
          [a, b].forEach((x) => { els[x].classList.add('done'); els[x].disabled = true; els[x].insertAdjacentHTML('beforeend', '<span class="ok">✔ 짝 찾음</span>'); });
          $app.querySelector('#wd-found').textContent = `찾은 짝 ${found} / 4`;
          if (found < 4) { say(`딩동댕! ${C()[deck[a].id].name}!`); return; }
          const g = flips <= 12 ? 3 : 2; addStars(g);
          say(`4쌍 모두 찾았어! 별 ${g}개!`);
          $app.querySelector('#wd-end').innerHTML = `<div class="row center"><button class="main" data-go="wFlip" data-arg="${uid}">한 판 더 ▶</button><button class="pill" data-go="words" data-arg="${uid}">← 용어 놀이</button></div>`;
        } else {
          busy = true;
          say(deck[a].k === deck[b].k ? '둘 다 같은 종류네. 용어 하나, 뜻 하나를 골라 봐!' : '짝이 아니야. 어디 있었는지 기억해 둬!', true);
          setTimeout(() => { hide(a); hide(b); busy = false; }, 1300);
        }
      });
    };

    // ---------------------------------------------------------------- 🔄 스스로 확인 카드
    views.wSelf = (arg) => {
      const [uid, mode] = String(arg).split('|');
      let queue = mode === 'wait' ? shuffle(waitOf(uid)) : pickIds(uid, uid === ALL ? 15 : 99);
      if (!queue.length) { go('words', uid); return; }
      const total = queue.length; const again = new Set(); let know = 0; let still = 0; let n = 0;
      const uc = colorOf(uid);
      const draw = () => {
        if (!queue.length) { end(); return; }
        const id = queue[0]; const c = C()[id]; n++;
        const second = again.has(id);
        $app.innerHTML = `${header(`🔄 스스로 확인 카드 · ${Math.min(n, total)} / ${total}${second ? ' · 한 번 더' : ''}`, '← 용어 놀이', 'words')}
          ${bubble(`'${c.name}'의 뜻을 소리 내어 말해 봐. 그다음 카드를 뒤집어!`)}
          <div class="wd-self">
            <div class="pile"><div class="stack know"><i></i><i></i></div><b>😊 ${know}장</b>알았어</div>
            <div><div class="big" style="--uc:${uc}"><div class="top"><span class="em">${c.em}</span><b>${esc(c.name)}</b><small>먼저 뜻을 말해 보고 → 카드 뒤집기</small></div>
              <div class="ans" id="wd-ans"><button type="button" class="main" id="wd-turn">🔄 카드 뒤집기</button></div></div>
              <div class="judge" id="wd-judge"></div></div>
            <div class="pile"><div class="stack wait"><i></i><i></i></div><b>🤔 ${still}장</b>아직 → 마지막에 한 번 더</div>
          </div>`;
        say(`'${c.name}'의 뜻을 소리 내어 말해 봐. 그다음 카드를 뒤집어!`);
        $app.querySelector('#wd-turn').addEventListener('click', () => {
          const where = roundNo(id);
          $app.querySelector('#wd-ans').innerHTML = `<small>뒷면 · 뜻</small><p>${esc(c.say)}</p>${where ? `<span class="wd-where">🧪 ${esc(where)}에서 배웠어요</span>` : ''}`;
          $app.querySelector('#wd-judge').innerHTML = '<button type="button" class="y" id="wd-y">😊 알았어</button><button type="button" class="n" id="wd-n">🤔 아직</button>';
          say('내가 말한 뜻이랑 비슷했어? 솔직하게 골라 줘. 틀려도 괜찮아!', true);
          A.speak(c.say);
          $app.querySelector('#wd-y').addEventListener('click', () => { queue.shift(); know++; unmarkWait(id); draw(); });
          $app.querySelector('#wd-n').addEventListener('click', () => {
            queue.shift(); markWait(id);
            if (!again.has(id)) { again.add(id); queue.push(id); still++; }
            draw();
          });
        });
      };
      const end = () => {
        const w = waitOf(uid).length; addStars(2);
        $app.innerHTML = `${header('🔄 스스로 확인 카드 끝!', '← 용어 놀이', 'words')}
          ${bubble(w ? `끝까지 했어! 별 2개! 아직 카드 ${w}장은 다음에 먼저 나와.` : '끝까지 했어! 별 2개! 아직 카드가 하나도 없어!')}
          <div class="wd-done"><span class="em">${w ? '💪' : '🎉'}</span><b>${total}장 모두 확인했어요</b><p>😊 알았어 ${total - w}장 · 🤔 아직 ${w}장</p></div>
          <div class="row center">${w ? `<button class="main" data-go="wSelf" data-arg="${uid}|wait">🤔 아직 카드 ${w}장 다시 보기</button>` : ''}<button class="${w ? 'pill' : 'main'}" data-go="wTest" data-arg="${uid}">✏️ 미니 테스트</button><button class="pill" data-go="words" data-arg="${uid}">← 용어 놀이</button></div>`;
        say(w ? `끝까지 했어! 별 2개! 아직 카드 ${w}장은 다음에 먼저 나와.` : '끝까지 했어! 별 2개! 아직 카드가 하나도 없어!');
      };
      draw();
    };

    // ---------------------------------------------------------------- ✏️ 미니 테스트
    // 문제 종류: pic (그림) · t2n (뜻 → 용어) · n2t (용어 → 뜻) · ox (용어와 뜻 짝이 맞나)
    const makeTest = (uid) => {
      const pool = idsOf(uid);
      const others = (id, n, not = []) => {
        const ok = (x) => x !== id && !not.includes(x);
        const same = shuffle(pool.filter((x) => ok(x) && C()[x].unit === C()[id].unit));
        const more = shuffle(Object.keys(C()).filter((x) => ok(x) && C()[x].unit !== C()[id].unit));
        return [...same, ...more].slice(0, n);
      };
      const pics = shuffle((SEM().pics || []).filter((p) => pool.includes(p.card))).slice(0, 2);
      const used = new Set(pics.map((p) => p.card));
      const ids = [...shuffle(waitOf(uid).filter((id) => !used.has(id))), ...shuffle(pool.filter((id) => !W().wait[id] && !used.has(id)))].slice(0, 10 - pics.length);
      const kinds = shuffle(['t2n', 't2n', 't2n', 'n2t', 'n2t', 'n2t', 'ox', 'ox', 't2n', 'n2t']).slice(0, ids.length);
      const qs = ids.map((id, i) => {
        const k = kinds[i];
        if (k === 'ox') { const right = Math.random() < 0.5; return { k, id, right, show: right ? id : others(id, 1)[0] }; }
        return { k, id, opts: shuffle([id, ...others(id, 3)]) };
      });
      pics.forEach((p) => qs.push({ k: 'pic', id: p.card, p, opts: shuffle([p.card, ...others(p.card, 3, p.not || [])]) }));
      // 카드가 10장보다 적은 단원: 같은 용어를 아직 안 낸 다른 종류의 문제로 한 번 더
      for (const id of shuffle(pool)) {
        if (qs.length >= 10) break;
        const had = qs.filter((q) => q.id === id).map((q) => q.k);
        const k = shuffle(['t2n', 'n2t', 'ox'].filter((x) => !had.includes(x)))[0];
        if (!k) continue;
        if (k === 'ox') { const r = Math.random() < 0.5; qs.push({ k, id, right: r, show: r ? id : others(id, 1)[0] }); } else qs.push({ k, id, opts: shuffle([id, ...others(id, 3)]) });
      }
      // 같은 종류가 셋 이어지지 않게, 같은 용어가 바로 이어지지 않게 섞어요
      let out = shuffle(qs);
      const bad = (o) => o.some((q, i) => (i >= 2 && o[i - 1].k === q.k && o[i - 2].k === q.k) || (i >= 1 && o[i - 1].id === q.id));
      for (let t = 0; t < 60 && bad(out); t++) out = shuffle(qs);
      return out;
    };
    const TAG = { pic: '🖼️ 그림 보고 고르기', t2n: '📖 뜻 보고 용어 고르기', n2t: '🏷️ 용어 보고 뜻 고르기', ox: '⭕❌ 짝이 맞을까?' };
    views.wTest = (uid) => {
      const qs = makeTest(uid); const N = qs.length;
      let i = 0; let right = 0; const missed = [];
      const dots = () => `<div class="dots">${qs.map((q, j) => `<i class="${j < i ? 'd' : j === i ? 'c' : ''}"></i>`).join('')}</div>`;
      const ask = () => {
        if (i >= N) { end(); return; }
        const q = qs[i]; const c = C()[q.id];
        let text; let body;
        if (q.k === 'pic') { text = q.p.q; body = `<div class="wd-qbox"><div class="pic"><svg viewBox="${q.p.vb || '0 0 160 100'}" role="img" aria-label="문제 그림">${q.p.svg}</svg></div><div class="wd-opts two">${q.opts.map((o) => `<button type="button" class="opt" data-o="${o}">${esc(C()[o].name)}</button>`).join('')}</div></div>`; }
        else if (q.k === 't2n') { text = `'${c.say}' 이 뜻의 용어는?`; body = `<div class="wd-opts two">${q.opts.map((o) => `<button type="button" class="opt" data-o="${o}">${esc(C()[o].name)}</button>`).join('')}</div>`; }
        else if (q.k === 'n2t') { text = `'${c.name}'의 뜻으로 알맞은 것은?`; body = `<div class="wd-opts one">${q.opts.map((o) => `<button type="button" class="opt long" data-o="${o}">${esc(C()[o].say)}</button>`).join('')}</div>`; }
        else { text = '용어와 뜻이 바르게 짝지어졌을까?'; body = `<div class="wd-ox"><div class="pair"><span class="em">${c.em}</span><b>${esc(c.name)}</b><span class="eq">=</span><p>${esc(C()[q.show].say)}</p></div><div class="wd-opts two"><button type="button" class="opt" data-o="y">⭕ 맞아요</button><button type="button" class="opt" data-o="n">❌ 아니에요</button></div></div>`; }
        $app.innerHTML = `${header(`✏️ 미니 테스트 · ${esc(nameOf(uid))}`, '← 용어 놀이', 'words')}
          ${bubble(text)}
          <div class="wd-qhead"><span class="type">${TAG[q.k]}</span><span class="nth">${i + 1}번째 문제</span>${dots()}</div>
          ${body}<div id="wd-after"></div>`;
        say(text);
        let tries = 0;
        const isRight = (o) => (q.k === 'ox' ? (o === 'y') === q.right : o === q.id);
        const answerText = () => (q.k === 'ox' ? (q.right ? `맞아요! '${c.name}'${eun(c.name)} ${c.say}` : `아니에요. '${c.name}'${eun(c.name)} ${c.say}`) : `정답은 '${c.name}'이야. ${c.say}`);
        $app.querySelector('.wd-opts').addEventListener('click', (ev) => {
          const b = ev.target.closest('.opt'); if (!b || b.disabled) return;
          const o = b.dataset.o; tries++;
          const done = (ok) => {
            $app.querySelectorAll('.wd-opts .opt').forEach((x) => { x.disabled = true; if (isRight(x.dataset.o)) x.classList.add('right'); });
            if (ok && tries === 1) right++;
            if (!ok || tries > 1) { if (!missed.includes(q.id)) missed.push(q.id); markWait(q.id); }
            $app.querySelector('#wd-after').innerHTML = `<div class="row center"><button type="button" class="main" id="wd-next">${i + 1 < N ? '다음 문제 ▶' : '결과 보기 ▶'}</button></div>`;
            $app.querySelector('#wd-next').addEventListener('click', () => { i++; ask(); });
          };
          if (isRight(o)) { b.classList.add('right'); say(tries === 1 ? `딩동댕! ${c.name}!` : `맞았어! ${c.name}! 이건 아직 카드에 넣어 둘게.`); done(true); return; }
          if (q.k !== 'ox' && tries === 1) {
            b.classList.add('gone'); b.disabled = true;
            const wrongLeft = [...$app.querySelectorAll('.wd-opts .opt:not(:disabled)')].filter((x) => x.dataset.o !== q.id);
            if (wrongLeft.length > 1) { wrongLeft[0].classList.add('gone'); wrongLeft[0].disabled = true; }
            const hint = q.k === 'pic' ? q.p.hint : (roundNo(q.id) ? `${roundNo(q.id)}을 떠올려 봐.` : '뜻을 천천히 다시 읽어 봐.');
            $app.querySelector('#wd-after').innerHTML = `<div class="wd-hint">💡 ${esc(hint)} 보기를 하나 지웠어요.</div>`;
            say('앗, 아니야. 힌트를 보고 한 번 더 골라 봐!', true);
            return;
          }
          b.classList.add('gone'); say(answerText()); done(false);
        });
      };
      const end = () => {
        const g = right >= 9 ? 3 : right >= 6 ? 2 : 1; addStars(g);
        const prev = W().last[uid]; W().last[uid] = right; save();
        const more = prev != null && right > prev ? `지난번보다 ${right - prev}문제 더!` : '끝까지 한 것이 제일 멋져!';
        const line = missed.length ? `끝까지 했어! 헷갈린 ${missed.length}장은 '아직 카드'에 넣어 뒀어.` : '끝까지 했어! 헷갈린 용어가 하나도 없어!';
        $app.innerHTML = `${header('✏️ 미니 테스트 끝!', '← 용어 놀이', 'words')}
          ${bubble(line)}
          <div class="wd-res">
            <div class="score"><span class="em">🎉</span><b>${N}문제 중 ${right}문제</b><span class="st">${'⭐ '.repeat(g).trim()}</span><p>${more}</p></div>
            <div class="wait">${missed.length ? `<h3>🤔 아직 카드 ${missed.length}장 · 다시 보면 금방 알 거야</h3>${missed.map((id) => `<div class="w"><span class="em">${C()[id].em}</span><b>${esc(C()[id].name)}</b><span>${esc(C()[id].say)}</span></div>`).join('')}` : '<h3>😊 헷갈린 용어가 없어요</h3><p class="w">카드 뒤집기나 전체 섞기로 다른 단원도 해 봐요.</p>'}
              <div class="row">${missed.length ? `<button class="main" data-go="wSelf" data-arg="${uid}|wait">🔄 아직 카드 다시 보기</button>` : ''}<button class="${missed.length ? 'pill' : 'main'}" data-go="wTest" data-arg="${uid}">한 번 더 테스트</button><button class="pill" data-go="words" data-arg="${uid}">← 용어 놀이</button></div></div>
          </div>`;
        say(line);
      };
      ask();
    };

    return {
      views,
      homeTile: () => {
        const w = Object.keys(W().wait).filter((id) => C()[id]).length;
        return `<button class="tile wd-tile" data-go="words"><span class="em">🎴</span><b>용어 놀이</b><span>카드 뒤집기 · 확인 카드 · 미니 테스트${w ? `<br>🤔 아직 카드 ${w}장` : ''}</span></button>`;
      },
    };
  };
})();
