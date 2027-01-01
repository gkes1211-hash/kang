// 과학 실험실: 📝 단원평가 준비
// 데이터: data/<학기>/exam-u○.js (SCI.semesters[학기].exam[단원] = { notes: [...], qs: [...] })
//
// 단원마다
//   📄 핵심 정리  : 교과서 말투의 꼭 알아야 할 문장, 빈칸을 낱말 카드로 채워요 → 한 장으로 보기
//   ✏️ 기본 연습  : tier 1 문제 (용어, O·X, 고르기, 빈칸 하나) 10개
//   💪 실력 연습  : tier 2 문제 (순서, 조건 모두 고르기, 그래프·표, 서술형 문장 완성) 10개
//   🏁 실전 연습  : 단원평가처럼 15문제, 푸는 동안 맞고 틀림을 보여 주지 않아요. 끝나면 맞힌 수 + 해설
//   📒 오답 노트  : 틀린 문제는 자동으로 모여요. 다음 날, 그다음 3일 뒤에 다시 나오고 두 번 맞히면 빠져요
//
// 문제 모양 (q.t)
//   choice : { q, choices: [정답, 오답…], hint, why, fig? }   ← 정답은 첫 번째 (화면에서 섞어요)
//   ox     : { q, a: true|false, hint, why, fig? }
//   order  : { q, items: [첫째, 둘째, …], hint, why }         ← 바른 순서대로 적어요
//   multi  : { q, options: [...], n: 정답 개수, hint, why }     ← 정답 n개가 앞쪽에
//   fill   : { s: '…[빈칸]…[빈칸]…', d: [헷갈리는 낱말…], hint, why }
//   공통   : id, tier (1 기본 · 2 실력), round (다시 볼 실험 판 id)
//   fig    : { fig: 'lines', y, x, ymax, series: [{ name, color, pts: [[x, y]…] }] } 또는 { fig: 'table', head: [...], rows: [[...]], mark?: [행, 열] }
(() => {
  'use strict';
  window.SCI = window.SCI || { semesters: {}, order: [] };

  SCI.examInit = (A) => {
    const { esc, fmt, shuffle, say, speak, canSpeak, bubble, header, go, $app, SEM, units, addStars, save } = A;
    const E = () => { A.S.exam = A.S.exam || {}; const x = A.S.exam; x.notes = x.notes || {}; x.wrong = x.wrong || {}; x.test = x.test || {}; x.best = x.best || {}; return x; };
    const bank = (uid) => (SEM().exam || {})[uid];
    const hasExam = () => units().some((u) => bank(u.id));
    const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);
    const allQs = () => units().flatMap((u) => (bank(u.id) ? bank(u.id).qs.map((q) => ({ ...q, uid: u.id })) : []));
    const qById = (id) => allQs().find((q) => q.id === id);
    const wrongList = (uid) => Object.entries(E().wrong).filter(([id]) => { const q = qById(id); return q && (!uid || q.uid === uid); });
    const dueList = (uid) => wrongList(uid).filter(([, w]) => w.due <= today());
    const roundTitle = (rid) => (SEM().rounds[rid] ? SEM().rounds[rid].title : '');

    // 오답 노트: 틀리면 내일 다시, 맞히면 3일 뒤 한 번 더, 두 번 맞히면 빠져요
    const markWrong = (q) => { E().wrong[q.id] = { box: 0, due: today() + 1 }; save(); };
    const markReview = (q, ok) => {
      const w = E().wrong[q.id]; if (!w) return;
      if (!ok) { w.box = 0; w.due = today() + 1; } else if (w.box >= 1) delete E().wrong[q.id]; else { w.box = 1; w.due = today() + 3; }
      save();
    };

    // ---------------------------------------------------------------- 그림 (그래프, 표)
    const figHtml = (f) => {
      if (!f) return '';
      if (f.fig === 'table') {
        return `<table class="ex-tab"><thead><tr>${f.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${f.rows.map((r) => `<tr>${r.map((c, j) => (j ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`)).join('')}</tr>`).join('')}</tbody></table>`;
      }
      if (f.fig === 'lines') {
        const Wd = 420; const Ht = 210; const L = 44; const B = 30; const T = 12; const R = 12;
        const xs = f.series.flatMap((s) => s.pts.map((p) => p[0])); const xmax = f.xmax || Math.max(...xs);
        const X = (x) => L + (x / xmax) * (Wd - L - R); const Y = (y) => T + (1 - y / f.ymax) * (Ht - T - B);
        const step = f.ystep || (f.ymax <= 50 ? 10 : 20);
        let g = '';
        for (let v = 0; v <= f.ymax; v += step) g += `<line x1="${L}" y1="${Y(v)}" x2="${Wd - R}" y2="${Y(v)}" class="gl"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
        g += `<line x1="${L}" y1="${T}" x2="${L}" y2="${Ht - B}" class="ax"/><line x1="${L}" y1="${Ht - B}" x2="${Wd - R}" y2="${Ht - B}" class="ax"/>`;
        g += `<text x="${L}" y="${T - 1}" class="lab">${esc(f.y)}</text><text x="${Wd - R}" y="${Ht - 6}" text-anchor="end" class="lab">${esc(f.x)}</text>`;
        f.series.forEach((s) => { g += `<polyline points="${s.pts.map((p) => `${X(p[0])},${Y(p[1])}`).join(' ')}" fill="none" stroke="${s.color}" stroke-width="4" stroke-linejoin="round"/>`; });
        return `<div class="ex-fig"><svg viewBox="0 0 ${Wd} ${Ht}" role="img" aria-label="그래프">${g}</svg><div class="ex-leg">${f.series.map((s) => `<span><i style="background:${s.color}"></i>${esc(s.name)}</span>`).join('')}</div></div>`;
      }
      return '';
    };

    // ---------------------------------------------------------------- 문제 하나 (모든 모양)
    // mode 'practice': 틀리면 힌트 → (보기 줄이기) → 정답과 풀이  /  'test': 한 번 내고 바로 다음 (맞고 틀림 안 보여 줌)
    // done({ ok, first })
    const qText = (q) => (q.t === 'fill' ? '빈칸에 알맞은 낱말을 골라 문장을 완성해요.' : q.q);
    // inRound: 실험 판 안에서 낼 때 ("🧪 실험 다시 보기" 버튼을 숨겨요)
    const renderQ = (host, q, mode, done, nextLabel = '다음 ▶', inRound = false) => {
      let tries = 0; let over = false;
      const practice = mode === 'practice';
      say(q.t === 'fill' ? `${qText(q)}` : q.q);
      const finish = (ok) => {
        over = true;
        if (!practice) { done({ ok, first: ok }); return; }
        host.querySelectorAll('button.opt, button.chip').forEach((b) => { b.disabled = true; });
        reveal();
        say(`${ok && tries === 0 ? '딩동댕! ' : ok ? '맞았어! ' : '정답을 같이 봐요. '}${q.why}`);
        const gain = ok && tries === 0 ? 2 : 1; addStars(gain);
        const af = host.querySelector('.after');
        af.innerHTML = `${q.round && !inRound ? `<button type="button" class="pill" data-go="round" data-arg="${q.round}">🧪 실험 다시 보기</button>` : ''}<button type="button" class="main">${nextLabel}</button>`;
        af.querySelector('.main').onclick = () => done({ ok, first: ok && tries === 0 });
      };
      const miss = (hintMsg) => { tries++; if (practice) say(hintMsg); };
      let reveal = () => {};
      const shell = (inner, extra = '') => { host.innerHTML = `${q.t === 'fill' ? '' : figHtml(q.fig)}${inner}<div class="ex-tools">${extra}</div><div class="after"></div>`; };

      if (q.t === 'choice' || q.t === 'ox') {
        const opts = q.t === 'ox' ? [['⭕ 맞아요', true], ['❌ 틀려요', false]] : shuffle(q.choices).map((c) => [c, c === q.choices[0]]);
        shell(`<div class="ex-opts ${q.t === 'ox' ? 'ox' : ''}">${opts.map(([t, ok], i) => `<button type="button" class="opt" data-i="${i}">${esc(t)}</button>`).join('')}</div>`);
        const isOk = (i) => (q.t === 'ox' ? opts[i][1] === q.a : opts[i][1]);
        reveal = () => host.querySelectorAll('.opt').forEach((b, i) => { if (isOk(i)) b.classList.add('right'); });
        host.querySelector('.ex-opts').addEventListener('click', (ev) => {
          const b = ev.target.closest('.opt'); if (!b || over || b.disabled) return;
          const i = +b.dataset.i;
          if (isOk(i)) { finish(true); return; }
          if (!practice) { finish(false); return; }
          b.disabled = true; b.classList.add('no'); miss(`앗, 아니야. 힌트! ${q.hint}`);
          const left = [...host.querySelectorAll('.opt:not(:disabled)')].filter((x) => !isOk(+x.dataset.i));
          if (!left.length || tries >= 3) { finish(false); return; }
          if (tries === 2) { left[0].disabled = true; left[0].classList.add('gone'); say('보기를 하나 줄여 줄게. 다시 골라 봐!'); }
        });
        return;
      }

      if (q.t === 'order') {
        const pool = shuffle(q.items.map((t, i) => [t, i]));
        let picked = [];
        shell(`<div class="ex-slots">${q.items.map((_, i) => `<div class="slot" data-k="${i}"><b>${i + 1}</b><span></span></div>`).join('')}</div>
          <div class="ex-opts col">${pool.map(([t, i]) => `<button type="button" class="opt chip" data-i="${i}">${esc(t)}</button>`).join('')}</div>`,
        '<button type="button" class="pill ex-reset">↩ 처음부터</button>');
        const paint = () => {
          host.querySelectorAll('.slot').forEach((s, k) => { s.querySelector('span').textContent = picked[k] !== undefined ? q.items[picked[k]] : ''; s.classList.toggle('filled', picked[k] !== undefined); });
          host.querySelectorAll('.chip').forEach((b) => { b.classList.toggle('used', picked.includes(+b.dataset.i)); });
        };
        reveal = () => { picked = q.items.map((_, i) => i); paint(); host.querySelectorAll('.slot').forEach((s) => s.classList.add('right')); };
        host.querySelector('.ex-reset').onclick = () => { if (!over) { picked = []; paint(); } };
        host.querySelector('.ex-opts').addEventListener('click', (ev) => {
          const b = ev.target.closest('.chip'); if (!b || over || b.classList.contains('used')) return;
          picked.push(+b.dataset.i); paint();
          if (picked.length < q.items.length) return;
          const ok = picked.every((v, k) => v === k);
          if (ok) { finish(true); return; }
          if (!practice) { finish(false); return; }
          miss(tries === 0 ? `순서가 조금 달라. 힌트! ${q.hint}` : ''); if (tries >= 2) { finish(false); return; }
          setTimeout(() => { if (!over) { picked = []; paint(); } }, 900);
        });
        return;
      }

      if (q.t === 'multi') {
        const pool = shuffle(q.options.map((t, i) => [t, i < q.n]));
        const on = new Set();
        shell(`<p class="ex-sub">알맞은 것을 모두 골라요 (여러 개)</p><div class="ex-opts multi">${pool.map(([t], i) => `<button type="button" class="opt" data-i="${i}">${esc(t)}</button>`).join('')}</div>`,
          '<button type="button" class="main ex-ok">다 골랐어요 ✓</button>');
        reveal = () => host.querySelectorAll('.opt').forEach((b, i) => { b.classList.toggle('right', pool[i][1]); b.classList.remove('on'); });
        host.querySelector('.ex-opts').addEventListener('click', (ev) => { const b = ev.target.closest('.opt'); if (!b || over) return; const i = +b.dataset.i; if (on.has(i)) on.delete(i); else on.add(i); b.classList.toggle('on', on.has(i)); });
        host.querySelector('.ex-ok').onclick = () => {
          if (over) return;
          if (!on.size) { say('하나 이상 골라 줘!'); return; }
          const ok = pool.every(([, r], i) => r === on.has(i));
          if (ok) { finish(true); return; }
          if (!practice) { finish(false); return; }
          miss(`아직 아니야. 맞는 것은 ${q.n}개예요. 힌트! ${q.hint}`);
          if (tries >= 2) finish(false);
        };
        return;
      }

      if (q.t === 'fill') {
        const parts = q.s.split(/\[(.+?)\]/); // 짝수: 글, 홀수: 빈칸
        const blanks = parts.filter((_, i) => i % 2);
        const chips = shuffle([...new Set([...blanks, ...q.d])]);
        const got = blanks.map(() => null);
        shell(`<p class="ex-sent">${parts.map((p, i) => (i % 2 ? `<button type="button" class="blank" data-b="${(i - 1) / 2}">&nbsp;</button>` : esc(p))).join('')}</p>
          <div class="ex-opts chips">${chips.map((c) => `<button type="button" class="opt chip" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>`,
        practice ? '' : '<button type="button" class="main ex-ok">다 채웠어요 ✓</button>');
        const paint = () => host.querySelectorAll('.blank').forEach((b, k) => { b.textContent = got[k] || ' '; b.classList.toggle('filled', !!got[k]); });
        reveal = () => { blanks.forEach((w, k) => { got[k] = w; }); paint(); host.querySelectorAll('.blank').forEach((b) => b.classList.add('right')); };
        const check = () => {
          const ok = got.every((g, k) => g === blanks[k]);
          if (ok) { finish(true); return; }
          if (!practice) { finish(false); return; }
          if (tries === 0) { miss(`조금 달라. 힌트! ${q.hint}`); got.forEach((g, k) => { if (g !== blanks[k]) got[k] = null; }); paint(); return; }
          tries++; finish(false);
        };
        host.querySelector('.ex-sent').addEventListener('click', (ev) => { const b = ev.target.closest('.blank'); if (!b || over) return; got[+b.dataset.b] = null; paint(); });
        host.querySelector('.ex-opts').addEventListener('click', (ev) => {
          const b = ev.target.closest('.chip'); if (!b || over) return;
          const k = got.indexOf(null); if (k < 0) return;
          got[k] = b.dataset.c; paint();
          if (practice && got.every((g) => g)) check();
        });
        const okb = host.querySelector('.ex-ok'); if (okb) okb.onclick = () => { if (!over) { if (got.some((g) => !g)) { say('빈칸을 모두 채워 줘!'); return; } check(); } };
      }
    };

    // ---------------------------------------------------------------- 문제 여러 개 이어서 풀기
    const pickTier = (uid, tier, n) => shuffle(bank(uid).qs.filter((q) => q.tier === tier)).slice(0, n);
    const runSet = ({ title, back, qs, mode, intro, end }) => {
      let k = 0; const res = [];
      $app.innerHTML = `${header(title, '✕ 그만하기', back)}<div class="qnum"></div>${bubble(intro)}<div class="ex-host"></div>`;
      const host = $app.querySelector('.ex-host');
      const next = () => {
        if (k >= qs.length) { end(res); return; }
        const q = qs[k++];
        $app.querySelector('.qnum').innerHTML = `문제 ${k} / ${qs.length}${q.t === 'fill' ? ' · ✍️ 문장 완성' : q.t === 'order' ? ' · 🔢 순서대로' : q.t === 'multi' ? ' · ☑️ 모두 고르기' : q.t === 'ox' ? ' · ⭕❌' : ''}`;
        renderQ(host, q, mode, (r) => { res.push({ q, ...r }); next(); }, k === qs.length ? '결과 보기 ▶' : '다음 ▶');
        host.dataset.qid = q.id;
      };
      next();
    };

    // ---------------------------------------------------------------- 실험 판 안에서 쓰는 문제 (app.js: 🧠 떠올리기 · 💪 다지기 · ✍️ 한 문장)
    const uidOf = (rid) => String(rid).split('-')[0];
    const qTag = (q) => (q.t === 'fill' ? '✍️ 문장 완성' : q.t === 'order' ? '🔢 순서대로' : q.t === 'multi' ? '☑️ 모두 고르기' : q.t === 'ox' ? '⭕❌' : '');
    // 그 판 문제 n개: 기본 먼저, 실력도 섞어서 (skip: 이미 낸 문제 id)
    const roundQs = (rid, n, skip = []) => {
      const b = bank(uidOf(rid)); if (!b) return [];
      const all = b.qs.filter((q) => q.round === rid && !skip.includes(q.id)).map((q) => ({ ...q, uid: uidOf(rid) }));
      const t1 = shuffle(all.filter((q) => q.tier === 1)); const t2 = shuffle(all.filter((q) => q.tier === 2));
      const half = Math.ceil(n / 2);
      const pick = [...t1.slice(0, half), ...t2.slice(0, n - half)];
      const rest = [...t1.slice(half), ...t2.slice(n - half)];
      while (pick.length < n && rest.length) pick.push(rest.shift());
      return pick.sort((a, c) => a.tier - c.tier);
    };
    // 그 판의 핵심 정리 문장 (빈칸 채우기) 최대 n개
    const roundNotes = (rid, n = 2) => {
      const uid = uidOf(rid); const b = bank(uid); if (!b) return [];
      const pool = [...new Set(b.notes.flatMap((x) => (x.s.match(/\[(.+?)\]/g) || []).map((y) => y.slice(1, -1))))];
      return b.notes.map((x, i) => ({ x, i })).filter(({ x }) => x.round === rid).slice(0, n).map(({ x, i }) => {
        const blanks = (x.s.match(/\[(.+?)\]/g) || []).map((y) => y.slice(1, -1));
        return { id: `${uid}-note${i}`, t: 'fill', s: x.s, d: x.d || shuffle(pool.filter((w) => !blanks.includes(w))).slice(0, 2), hint: x.hint || '오늘 실험에서 배운 말을 떠올려 봐.', why: x.s.replace(/[[\]]/g, '') };
      });
    };

    // ---------------------------------------------------------------- 화면들
    const views = {};

    // 단원 고르기
    views.exam = () => {
      const due = dueList().length; const all = wrongList().length;
      $app.innerHTML = `${header('📝 단원평가 준비')}
        ${bubble('시험 보듯이 연습해 볼까? 단원을 골라 봐.')}
        <button class="ex-wrongbar ${due ? 'due' : ''}" data-go="examWrong"><span class="em">📒</span><span><b>오답 노트</b><i>${all ? `모아 둔 문제 ${all}개 · 오늘 다시 볼 문제 ${due}개` : '틀린 문제가 생기면 여기 모여요'}</i></span><span class="go">›</span></button>
        <div class="ex-units">${units().map((u) => {
          const b = bank(u.id); if (!b) return `<div class="ex-unit off" style="--c:${u.color}"><span class="em">${u.em}</span><b>${u.no}단원 ${esc(u.name)}</b><i>준비 중</i></div>`;
          const t = E().test[u.id];
          return `<button class="ex-unit" data-go="examUnit" data-arg="${u.id}" style="--c:${u.color}"><span class="em">${u.em}</span><b>${u.no}단원 ${esc(u.name)}</b><i>핵심 정리 ${b.notes.length}개 · 문제 ${b.qs.length}개${t ? ` · 지난 실전 ${t.n}/${t.total}` : ''}</i></button>`;
        }).join('')}</div>`;
      say('시험 보듯이 연습해 볼까? 단원을 골라 봐.');
    };

    // 한 단원: 네 가지 활동
    views.examUnit = (uid) => {
      const u = units().find((x) => x.id === uid); const b = bank(uid); if (!u || !b) { go('exam'); return; }
      const nd = (E().notes[uid] || []).length; const t = E().test[uid]; const w = wrongList(uid).length;
      const cnt = (tier) => b.qs.filter((q) => q.tier === tier).length;
      $app.innerHTML = `${header(`📝 ${u.no}단원 ${esc(u.name)}`, '← 단원 고르기', 'exam')}
        ${bubble('정리 → 기본 → 실력 → 실전 순서로 하면 좋아요.')}
        <div class="ex-acts" style="--c:${u.color}">
          <button class="ex-act" data-go="examNotes" data-arg="${uid}"><span class="em">📄</span><b>핵심 정리</b><i>꼭 알아야 할 문장 ${b.notes.length}개를 빈칸 채우기로${nd ? ` · ${nd}/${b.notes.length} 완료` : ''}</i></button>
          <button class="ex-act" data-go="examPractice" data-arg="${uid}|1"><span class="em">✏️</span><b>기본 연습</b><i>용어, O·X, 고르기 (${cnt(1)}문제 중 10개씩)</i></button>
          <button class="ex-act" data-go="examPractice" data-arg="${uid}|2"><span class="em">💪</span><b>실력 연습</b><i>순서, 조건, 그래프·표, 문장 완성 (${cnt(2)}문제 중 10개씩)</i></button>
          <button class="ex-act" data-go="examTest" data-arg="${uid}"><span class="em">🏁</span><b>실전 연습</b><i>단원평가처럼 15문제${t ? ` · 지난번 ${t.n}/${t.total}` : ''}</i></button>
        </div>
        ${w ? `<button class="ex-wrongbar" data-go="examWrong" data-arg="${uid}"><span class="em">📒</span><span><b>${u.no}단원 오답 노트</b><i>모아 둔 문제 ${w}개</i></span><span class="go">›</span></button>` : ''}
        <div class="row center"><button class="pill" data-go="examSheet" data-arg="${uid}">📄 정리 한 장으로 보기</button></div>`;
      say('정리 → 기본 → 실력 → 실전 순서로 하면 좋아요.');
    };

    // 핵심 정리: 빈칸 채우기 하나씩 → 한 장 보기
    views.examNotes = (uid) => {
      const b = bank(uid);
      const pool = [...new Set(b.notes.flatMap((n) => (n.s.match(/\[(.+?)\]/g) || []).map((x) => x.slice(1, -1))))];
      const qs = b.notes.map((n, i) => {
        const blanks = (n.s.match(/\[(.+?)\]/g) || []).map((x) => x.slice(1, -1));
        const d = (n.d || shuffle(pool.filter((w) => !blanks.includes(w))).slice(0, 2));
        return { id: `${uid}-note${i}`, t: 'fill', s: n.s, d, hint: n.hint || '실험에서 배운 말을 떠올려 봐.', why: n.s.replace(/[[\]]/g, ''), round: n.round };
      });
      runSet({
        title: '📄 핵심 정리', back: 'exam', qs, mode: 'practice', intro: '빈칸에 알맞은 낱말을 골라 문장을 완성해요.',
        end: () => { E().notes[uid] = qs.map((q) => q.id); save(); go('examSheet', uid); },
      });
    };

    views.examSheet = (uid) => {
      const u = units().find((x) => x.id === uid); const b = bank(uid);
      $app.innerHTML = `${header(`📄 ${u.no}단원 핵심 정리`, '← 단원으로', 'examUnit')}
        ${bubble('문장을 누르면 읽어 줘요. 시험 전에 한 번씩 소리 내어 읽어 봐요.')}
        <ol class="ex-sheet" style="--c:${u.color}">${b.notes.map((n) => `<li><button type="button" class="ex-line" data-say="${esc(n.s.replace(/[[\]]/g, ''))}">${esc(n.s).replace(/\[(.+?)\]/g, '<b>$1</b>')}</button>${n.round ? `<button type="button" class="pill mini" data-go="round" data-arg="${n.round}" title="${esc(roundTitle(n.round))}">🧪</button>` : ''}</li>`).join('')}</ol>
        <div class="row center"><button class="main" data-go="examPractice" data-arg="${uid}|1">✏️ 기본 연습 하러 가기 ▶</button></div>`;
      $app.querySelector('.bar [data-go="examUnit"]').dataset.arg = uid;
      $app.querySelector('.ex-sheet').addEventListener('click', (ev) => { const l = ev.target.closest('.ex-line'); if (l) say(l.dataset.say); });
      say('문장을 누르면 읽어 줘요. 시험 전에 한 번씩 소리 내어 읽어 봐요.');
    };

    // 기본·실력 연습: 10문제, 바로바로 힌트와 풀이
    views.examPractice = (arg) => {
      const [uid, t] = String(arg).split('|'); const tier = +t;
      const qs = pickTier(uid, tier, 10);
      runSet({
        title: tier === 1 ? '✏️ 기본 연습' : '💪 실력 연습', back: 'exam', qs, mode: 'practice', intro: '잘 읽고 골라 봐. 틀려도 괜찮아!',
        end: (res) => {
          res.filter((r) => !r.first).forEach((r) => markWrong(r.q));
          const first = res.filter((r) => r.first).length;
          E().best[`${uid}-${tier}`] = Math.max(E().best[`${uid}-${tier}`] || 0, first); save();
          resultPage({ uid, res, title: tier === 1 ? '✏️ 기본 연습 끝!' : '💪 실력 연습 끝!', line: `${res.length}문제 중 ${first}문제를 한 번에 맞혔어요`, again: `examPractice|${uid}|${tier}`, tierNext: tier === 1 ? `${uid}|2` : null });
        },
      });
    };

    // 실전 연습: 15문제, 끝날 때까지 맞고 틀림을 보여 주지 않아요
    views.examTest = (uid) => {
      const qs = shuffle([...pickTier(uid, 1, 6), ...pickTier(uid, 2, 9)]);
      runSet({
        title: '🏁 실전 연습', back: 'exam', qs, mode: 'test', intro: '시험처럼 풀어 봐요. 끝나고 같이 확인해요!',
        end: (res) => {
          res.filter((r) => !r.ok).forEach((r) => markWrong(r.q));
          const n = res.filter((r) => r.ok).length;
          E().test[uid] = { n, total: res.length, day: today() }; save();
          addStars(Math.max(2, Math.round(n / 3)));
          resultPage({ uid, res, title: '🏁 실전 연습 끝!', line: `${res.length}문제 중 ${n}문제를 맞혔어요`, again: `examTest|${uid}`, test: true });
        },
      });
    };

    // 결과: 맞힌 수는 작게, 다시 볼 것은 크게
    const resultPage = ({ uid, res, title, line, again, tierNext, test }) => {
      const wrong = res.filter((r) => (test ? !r.ok : !r.first));
      const [view, ...args] = again.split('|');
      $app.innerHTML = `${header(title, '← 단원으로', 'examUnit')}
        <section class="finish ex-res">
          <div class="big">${wrong.length === 0 ? '🏆' : wrong.length <= 3 ? '🌟' : '💪'}</div>
          <p class="gain">${line}</p>
          <p>${wrong.length === 0 ? '모두 맞혔어요! 정말 잘했어요.' : '아래 문제만 다시 보면 돼요. 오답 노트에 모아 두었어요.'}</p>
          ${wrong.length ? `<div class="ex-review">${wrong.map((r) => `<div class="ex-rv"><b>${esc(r.q.t === 'fill' ? r.q.s.replace(/\[(.+?)\]/g, '(   )') : r.q.q)}</b>
              <span class="ans">정답: ${esc(answerText(r.q))}</span><span class="why">${esc(r.q.why)}</span>
              ${r.q.round ? `<button type="button" class="pill mini" data-go="round" data-arg="${r.q.round}">🧪 ${esc(roundTitle(r.q.round))}</button>` : ''}</div>`).join('')}</div>` : ''}
          <div class="row center">
            <button class="main" data-go="${view}" data-arg="${args.join('|')}">한 번 더 ▶</button>
            ${tierNext ? `<button class="pill" data-go="examPractice" data-arg="${tierNext}">💪 실력 연습</button>` : ''}
            <button class="pill" data-go="examUnit" data-arg="${uid}">단원으로</button>
          </div>
        </section>`;
      $app.querySelector('.bar [data-go="examUnit"]').dataset.arg = uid;
      say(`${line}. ${wrong.length ? '틀린 문제는 오답 노트에 모아 뒀어.' : '모두 맞혔어!'}`);
    };
    const answerText = (q) => {
      if (q.t === 'choice') return q.choices[0];
      if (q.t === 'ox') return q.a ? '⭕ 맞아요' : '❌ 틀려요';
      if (q.t === 'order') return q.items.map((x, i) => `${i + 1}. ${x}`).join('  ');
      if (q.t === 'multi') return q.options.slice(0, q.n).join(', ');
      return q.s.replace(/\[(.+?)\]/g, '$1');
    };

    // 오답 노트
    views.examWrong = (uid) => {
      uid = uid || '';
      const all = wrongList(uid); const due = dueList(uid);
      $app.innerHTML = `${header('📒 오답 노트', '← 단원 고르기', 'exam')}
        ${bubble(all.length ? `오늘 다시 볼 문제가 ${due.length}개 있어. 두 번 맞히면 노트에서 빠져!` : '오답 노트가 비어 있어요. 멋져요!')}
        ${all.length ? `<div class="row center">${due.length ? `<button class="main" data-go="examReview" data-arg="due|${uid}">오늘 문제 ${due.length}개 풀기 ▶</button>` : ''}<button class="pill" data-go="examReview" data-arg="all|${uid}">모아 둔 ${all.length}개 모두 풀기</button></div>
          <div class="ex-review">${all.map(([id, w]) => { const q = qById(id); const u = units().find((x) => x.id === q.uid); return `<div class="ex-rv"><small>${u.no}단원 · ${w.due <= today() ? '오늘' : `${w.due - today()}일 뒤`} · ${w.box ? '한 번 맞힘 ✓' : '아직'}</small><b>${esc(q.t === 'fill' ? q.s.replace(/\[(.+?)\]/g, '(   )') : q.q)}</b></div>`; }).join('')}</div>` : ''}`;
      say(all.length ? `오늘 다시 볼 문제가 ${due.length}개 있어. 두 번 맞히면 노트에서 빠져!` : '오답 노트가 비어 있어요. 멋져요!');
    };
    views.examReview = (arg) => {
      const [which, uid] = String(arg).split('|');
      const list = (which === 'due' ? dueList(uid) : wrongList(uid)).map(([id]) => qById(id)).filter(Boolean);
      if (!list.length) { go('examWrong', uid); return; }
      runSet({
        title: '📒 오답 다시 풀기', back: 'examWrong', qs: shuffle(list), mode: 'practice', intro: '전에 틀렸던 문제야. 이번엔 할 수 있어!',
        end: (res) => {
          res.forEach((r) => markReview(r.q, r.first));
          const gone = res.filter((r) => !E().wrong[r.q.id]).length;
          $app.innerHTML = `${header('📒 오답 다시 풀기 끝!', '← 오답 노트', 'examWrong')}<section class="finish"><div class="big">📒</div>
            <p class="gain">${res.length}문제 중 ${res.filter((r) => r.first).length}문제를 한 번에 맞혔어요</p>
            <p>${gone ? `${gone}문제는 두 번 맞혀서 노트에서 빠졌어요!` : '한 번 맞힌 문제는 3일 뒤에 한 번 더 나와요.'}</p>
            <div class="row center"><button class="main" data-go="examWrong">오답 노트 보기</button><button class="pill" data-go="exam">단원 고르기</button></div></section>`;
          say('오답 다시 풀기 끝! 잘했어.');
        },
      });
    };

    return {
      views, renderQ, markWrong, roundQs, roundNotes, qTag,
      homeTile: () => {
        if (!hasExam()) return '';
        const due = dueList().length;
        return `<button class="tile" data-go="exam"><span class="em">📝</span><b>단원평가 준비</b><span>${due ? `<em class="due">📒 오늘 다시 볼 문제 ${due}개</em>` : '핵심 정리 · 연습 · 실전'}<br>시험 보듯이 연습해요</span></button>`;
      },
      mapButton: (u) => (bank(u.id) ? `<button class="fin open exam" data-go="examUnit" data-arg="${u.id}">📝 단원평가 준비</button>` : ''),
    };
  };
})();
