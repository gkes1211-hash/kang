// 할 일 앱. 기록은 이 폰(localStorage)에만 저장된다.
(() => {
  const KEY = 'kang-todo-v1';
  const UI_KEY = 'kang-todo-ui';
  const $ = (id) => document.getElementById(id);

  // ── 날짜 도우미 (날짜는 'YYYY-MM-DD' 글자로 다룬다) ──
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => ymd(new Date());
  const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)); };
  const WD = ['일', '월', '화', '수', '목', '금', '토'];
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const dayLabel = (s) => {
    const t = today();
    if (s === t) return '오늘';
    if (s === addDays(t, 1)) return '내일';
    if (s === addDays(t, -1)) return '어제';
    const d = parse(s);
    const yr = d.getFullYear() !== new Date().getFullYear() ? `${d.getFullYear()}년 ` : '';
    return `${yr}${d.getMonth() + 1}월 ${d.getDate()}일 (${WD[d.getDay()]})`;
  };
  const timeLabel = (t) => {
    if (!t) return '';
    const [h, m] = t.split(':').map(Number);
    return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${pad(m)}`;
  };
  const nowHM = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };

  // ── 저장 ──
  let items = [];
  let ui = {};
  try { items = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { items = []; }
  try { ui = { ...ui, ...JSON.parse(localStorage.getItem(UI_KEY)) }; } catch (e) { /* 기본값 */ }
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) { toast('저장하지 못했어요 (저장 공간 확인)'); }
    if (fun.on) { const got = syncStickers(); if (got.length) setTimeout(() => showSticker(got[0]), 250); }
  };
  const saveUi = () => { try { localStorage.setItem(UI_KEY, JSON.stringify(ui)); } catch (e) { /* 괜찮음 */ } };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  // ── 스티커·보상 상태 (이 폰에만 저장) ──
  // 처음 설치한 폰(할 일 기록이 없는 폰)은 켜진 채로, 이미 쓰던 폰은 꺼진 채로 시작한다.
  const FUN_KEY = 'kang-todo-fun';
  const ANIMALS = [['🐶', '강아지'], ['🐱', '고양이'], ['🐭', '생쥐'], ['🐹', '햄스터'], ['🐰', '토끼'], ['🦊', '여우'], ['🐻', '곰'], ['🐼', '판다'], ['🐨', '코알라'], ['🐯', '호랑이'],
    ['🦁', '사자'], ['🐮', '소'], ['🐷', '돼지'], ['🐸', '개구리'], ['🐵', '원숭이'], ['🐔', '닭'], ['🐧', '펭귄'], ['🐤', '병아리'], ['🦆', '오리'], ['🦉', '부엉이'],
    ['🐴', '말'], ['🦄', '유니콘'], ['🐝', '꿀벌'], ['🐢', '거북이'], ['🐙', '문어'], ['🐬', '돌고래'], ['🐳', '고래'], ['🦒', '기린'], ['🐘', '코끼리'], ['🦔', '고슴도치']];
  const BOOKS = ['📕', '📗', '📘', '📙', '📓'];
  let fun = null;
  try { fun = JSON.parse(localStorage.getItem(FUN_KEY)); } catch (e) { fun = null; }
  if (!fun) fun = { on: items.length === 0 };
  fun = { stickers: {}, bstick: {}, passes: {}, rewards: [], books: [], planSkip: {}, bank: [], ...fun };
  if (!fun.since) fun.since = ymd(new Date()); // 이 기능을 쓰기 시작한 날 (그 전 날은 미션에서 뺌)
  const saveFun = () => { try { localStorage.setItem(FUN_KEY, JSON.stringify(fun)); } catch (e) { /* 괜찮음 */ } };
  saveFun();

  // ── 입력 카드 ──
  const text = $('text'), date = $('date'), time = $('time');
  date.value = today();

  // ── 날짜 고르기: 달력 ──
  const cal = $('cal');
  let calTarget = null, calY = 0, calM = 0;
  const fullDate = (s) => { const d = parse(s); return `${d.getMonth() + 1}월 ${d.getDate()}일 (${WD[d.getDay()]})`; };
  function paintDates() {
    const t = today();
    document.querySelectorAll('[data-date-for]').forEach((b) => {
      const v = $(b.dataset.dateFor).value;
      const near = v === t ? '오늘' : v === addDays(t, 1) ? '내일' : '';
      const icon = b.classList.contains('dbtn') ? '📅 ' : '';
      b.innerHTML = v ? `${icon}${fullDate(v)}${near ? `<span class="soon">${near}</span>` : ''}` : `${icon}날짜 없음`;
      b.classList.toggle('blank', !v);
    });
  }
  function renderCal() {
    const t = today(), sel = calTarget.value;
    const busy = new Set(items.filter((x) => !x.done && x.date).map((x) => x.date));
    $('calTitle').textContent = `${calY}년 ${calM + 1}월`;
    const first = new Date(calY, calM, 1).getDay();
    const days = new Date(calY, calM + 1, 0).getDate();
    let h = WD.map((w, i) => `<div class="wd ${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}">${w}</div>`).join('');
    h += '<div></div>'.repeat(first);
    for (let d = 1; d <= days; d++) {
      const k = `${calY}-${pad(calM + 1)}-${pad(d)}`;
      const wd = (first + d - 1) % 7;
      const cls = ['day', wd === 0 ? 'sun' : wd === 6 ? 'sat' : '', k < t ? 'past' : '', k === t ? 'today' : '', k === sel ? 'sel' : '', busy.has(k) ? 'has' : ''].join(' ');
      h += `<button type="button" class="${cls}" data-d="${k}" aria-label="${calM + 1}월 ${d}일${busy.has(k) ? ', 할 일 있음' : ''}">${d}</button>`;
    }
    $('calGrid').innerHTML = h;
  }
  const openCal = (inputId) => {
    calTarget = $(inputId);
    const base = parse(calTarget.value || today());
    calY = base.getFullYear(); calM = base.getMonth();
    renderCal();
    if (cal.showModal) cal.showModal(); else cal.setAttribute('open', '');
  };
  const closeCal = () => { if (cal.close) cal.close(); else cal.removeAttribute('open'); };
  const pickDate = (v) => {
    calTarget.value = v; paintDates(); closeCal();
    if (calTarget === date) { render(); window.scrollTo({ top: 0 }); }
    if (calTarget === date) text.focus();
  };
  const moveMonth = (n) => { const d = new Date(calY, calM + n, 1); calY = d.getFullYear(); calM = d.getMonth(); renderCal(); };
  $('calPrev').addEventListener('click', () => moveMonth(-1));
  $('calNext').addEventListener('click', () => moveMonth(1));
  $('calGrid').addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (b) pickDate(b.dataset.d); });
  $('calToday').addEventListener('click', () => pickDate(today()));
  $('calNone').addEventListener('click', () => pickDate(''));
  cal.addEventListener('click', (e) => { if (e.target === cal) closeCal(); });
  document.querySelectorAll('[data-date-for]').forEach((b) => b.addEventListener('click', () => openCal(b.dataset.dateFor)));
  paintDates();

  $('timeX').addEventListener('click', () => { time.value = ''; paintTimes(); });

  // ── 시간 고르기: 오전/오후 · 시 · 분 휠 ──
  const ITEM = 44;
  const tp = $('tp');
  const wAp = $('wAp'), wH = $('wH'), wM = $('wM');
  const fill = (el, labels) => { el.innerHTML = `<div class="pad"></div>${labels.map((l, i) => `<div class="opt" data-i="${i}">${l}</div>`).join('')}<div class="pad"></div>`; };
  fill(wAp, ['오전', '오후']);
  fill(wH, Array.from({ length: 12 }, (_, i) => String(i + 1)));
  fill(wM, Array.from({ length: 60 }, (_, i) => pad(i)));
  const idx = (el) => Math.max(0, Math.min(el.querySelectorAll('.opt').length - 1, Math.round(el.scrollTop / ITEM)));
  const mark = (el) => { const k = idx(el); el.querySelectorAll('.opt').forEach((o, i) => o.classList.toggle('on', i === k)); };
  const go = (el, i, smooth) => { el.scrollTo({ top: i * ITEM, behavior: smooth ? 'smooth' : 'auto' }); mark(el); };
  [wAp, wH, wM].forEach((el) => {
    let raf = 0;
    el.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => mark(el)); });
    el.addEventListener('click', (e) => { const o = e.target.closest('.opt'); if (o) go(el, +o.dataset.i, true); });
  });
  let tpTarget = null;
  const openTime = (inputId) => {
    tpTarget = $(inputId);
    let v = tpTarget.value;
    if (!v) { const d = new Date(Date.now() + 30 * 60000); v = `${pad(d.getHours())}:${pad(Math.floor(d.getMinutes() / 10) * 10)}`; }
    const [h, m] = v.split(':').map(Number);
    if (tp.showModal) tp.showModal(); else tp.setAttribute('open', '');
    go(wAp, h < 12 ? 0 : 1); go(wH, (h % 12 || 12) - 1); go(wM, m);
  };
  const closeTime = () => { if (tp.close) tp.close(); else tp.removeAttribute('open'); };
  $('tpOk').addEventListener('click', () => {
    const h = (idx(wAp) ? 12 : 0) + ((idx(wH) + 1) % 12);
    tpTarget.value = `${pad(h)}:${pad(idx(wM))}`;
    paintTimes(); closeTime();
  });
  $('tpNone').addEventListener('click', () => { tpTarget.value = ''; paintTimes(); closeTime(); });
  tp.addEventListener('click', (e) => { if (e.target === tp) closeTime(); });
  document.querySelectorAll('[data-for]').forEach((b) => b.addEventListener('click', () => openTime(b.dataset.for)));
  function paintTimes() {
    document.querySelectorAll('[data-for]').forEach((b) => {
      const v = $(b.dataset.for).value;
      const blank = b.classList.contains('tbtn') ? '🕒 시간 (선택)' : '시간 없음';
      b.textContent = v ? timeLabel(v) : blank;
      b.classList.toggle('blank', !v);
    });
    $('timeX').hidden = !time.value;
  }
  paintTimes();

  $('add').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = text.value.trim();
    if (!title) { text.focus(); return; }
    addItem(title, fun.on && isBookText(title));
    text.value = '';
    time.value = '';
    paintTimes();
    render();
    text.focus();
  });

  function addItem(title, book) {
    items.push({ id: uid(), title, date: date.value || '', time: time.value || '', done: false, doneAt: 0, pushed: 0, created: Date.now(), book: !!book });
    save();
  }
  $('bookAdd').addEventListener('click', () => { addItem('책 읽기', true); time.value = ''; paintTimes(); render(); });

  // ── 할 일 다루기 ──
  const find = (id) => items.find((x) => x.id === id);
  const setDate = (it, newDate) => {
    // 원래 날짜보다 뒤로 옮기면 '미룸' 으로 센다.
    if (it.date && newDate && newDate > it.date && !it.done) it.pushed = (it.pushed || 0) + 1;
    it.date = newDate;
  };
  const toggle = (id) => {
    const it = find(id); if (!it) return;
    if (fun.on && it.book && !it.done) {
      // 책 읽기는 제목을 적어야 끝난다.
      askBook((title) => {
        it.done = true; it.doneAt = Date.now();
        fun.books.push({ id: uid(), date: it.date || today(), title, src: it.id });
        save(); render();
        toast(`${fun.bstick[it.date] || '📚'} 책 스티커를 받았어요!`);
      });
      return;
    }
    it.done = !it.done;
    it.doneAt = it.done ? Date.now() : 0;
    if (!it.done && it.book) fun.books = fun.books.filter((b) => b.src !== it.id);
    save(); render();
    if (it.done) toast('잘했어요! 하나 끝 ✓', () => { it.done = false; it.doneAt = 0; save(); render(); });
  };
  const remove = (id) => {
    const i = items.findIndex((x) => x.id === id); if (i < 0) return;
    const [gone] = items.splice(i, 1);
    save(); render();
    toast('지웠어요', () => { items.splice(Math.min(i, items.length), 0, gone); save(); render(); });
  };

  // ── 고치기 창 ──
  const dlg = $('edit');
  let editing = null;
  const openEdit = (id) => {
    const it = find(id); if (!it) return;
    editing = id;
    $('eText').value = it.title; $('eDate').value = it.date; $('eTime').value = it.time; paintTimes(); paintDates();
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  };
  const closeEdit = () => { editing = null; if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); };
  $('editForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const it = find(editing);
    if (it) {
      const title = $('eText').value.trim();
      if (title) it.title = title;
      setDate(it, $('eDate').value || '');
      it.time = $('eTime').value || '';
      save(); render();
    }
    closeEdit();
  });
  $('eCancel').addEventListener('click', closeEdit);
  $('eDel').addEventListener('click', () => { const id = editing; closeEdit(); remove(id); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) closeEdit(); });

  // ── 알림 띠 (되돌리기) ──
  let toastTimer = 0, undoFn = null;
  function toast(msg, undo) {
    $('toastMsg').textContent = msg;
    undoFn = undo || null;
    $('toastUndo').hidden = !undo;
    $('toast').classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $('toast').classList.remove('show'); undoFn = null; }, 4000);
  }
  $('toastUndo').addEventListener('click', () => { if (undoFn) undoFn(); undoFn = null; $('toast').classList.remove('show'); });

  // ── 화면 그리기 ──
  const byWhen = (a, b) => (a.date || '9999').localeCompare(b.date || '9999') || (a.time || '99').localeCompare(b.time || '99') || a.created - b.created;
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TRASH = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 6h12M8 6V4.5h4V6M6 6l.8 10h6.4L14 6M8.7 9v4.5M11.3 9v4.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const CHECK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const row = (it, opts = {}) => {
    const t = today();
    const meta = [];
    if (opts.showDate && it.date) meta.push(`<span class="${!it.done && it.date < t ? 'over' : ''}">${dayLabel(it.date)}</span>`);
    if (it.time) {
      const over = !it.done && (it.date < t || (it.date === t && it.time < nowHM()));
      meta.push(`<span class="${over ? 'over' : ''}">${timeLabel(it.time)}</span>`);
    }
    if (it.pushed && !it.done) meta.push(`<span class="push">🔁 ${it.pushed}번 미룸</span>`);
    const bk = fun.on && it.book;
    const read = bk && it.done ? fun.books.find((b) => b.src === it.id) : null;
    const name = bk ? `<b>📖 ${esc(it.title)}</b>${read ? `<span class="bt">「${esc(read.title)}」</span>` : ''}` : esc(it.title);
    return `<li class="${it.done ? 'done' : ''}${bk ? ' book' : ''}" data-id="${it.id}">
      <button class="check" data-act="toggle" aria-label="${it.done ? '안 한 걸로 되돌리기' : '했어요'}" aria-pressed="${it.done}">${CHECK}</button>
      <button class="body" data-act="edit"><span class="title">${name}</span>${meta.length ? `<span class="meta">${meta.join('')}</span>` : ''}</button>
      <button class="del-btn" data-act="del" aria-label="지우기">${TRASH}</button>
    </li>`;
  };
  const group = (title, list, cls = '', opts = {}) => list.length
    ? `<section class="${cls}"><h2>${title}<span class="n">${list.length}</span></h2><ul>${list.map((x) => row(x, opts)).join('')}</ul></section>`
    : '';

  function render() {
    const t = today();
    const d = new Date();
    $('today').textContent = `${d.getMonth() + 1}월 ${d.getDate()}일 ${WD[d.getDay()]}요일`;
    const sel = date.value;
    const isToday = sel === t;

    // 그날 할 일만 보여 준다. 오늘 화면에서만 지난 날짜에 못 한 일(밀린 일)을 위에 함께 보여 준다.
    const all = items.filter((x) => (x.date || '') === sel);
    const open = all.filter((x) => !x.done).sort(byWhen);
    const done = all.filter((x) => x.done).sort(byWhen);
    const late = isToday ? items.filter((x) => !x.done && x.date && x.date < t).sort(byWhen) : [];

    const name = isToday ? '오늘' : sel ? fullDate(sel) : '날짜 없는 일';
    const near = !isToday && sel === addDays(t, 1) ? ' · 내일' : !isToday && sel && sel < t ? ' · 지난 날' : '';
    let sum = all.length === 0 ? `${name}${near} · 할 일이 없어요`
      : open.length === 0 ? `${name}${near} · ${all.length}개 모두 끝! 🎉`
      : `${name}${near} · ${all.length}개 중 ${done.length}개 했어요`;
    if (late.length) sum += ` <span class="late">· 밀린 일 ${late.length}개</span>`;
    $('summary').innerHTML = sum;
    $('bar').style.width = all.length ? `${(done.length / all.length) * 100}%` : '0';

    // 주말에는 '책 읽기' 칸이 자동으로 생긴다 (할 일 개수에는 안 들어감).
    let bookRow = '';
    if (fun.on && isWeekend(sel)) {
      const e = fun.books.find((b) => b.src === 'weekend' && b.date === sel);
      bookRow = `<li class="book${e ? ' done' : ''}" data-w="${sel}"><button class="check" data-act="wbook" aria-label="책 읽기" aria-pressed="${!!e}">${CHECK}</button><span class="body"><span class="title"><b>📖 책 읽기</b><span class="bt">${e ? `「${esc(e.title)}」 ${fun.bstick[sel] || ''}` : '읽으면 📚 책 스티커 1장 더!'}</span></span></span></li>`;
    }

    let html = '';
    if (!isToday) html += `<div class="dayview"><span>📅 ${name} 할 일</span><button type="button" data-act="back">오늘로 돌아가기</button></div>`;
    html += group('밀린 일', late, 'late', { showDate: true });
    if (all.length || bookRow) html += `<section>${late.length ? `<h2>${name}<span class="n">${all.length}</span></h2>` : ''}<ul>${bookRow}${open.concat(done).map((x) => row(x)).join('')}</ul></section>`;
    if (!all.length) html += `<div class="empty">${isToday ? '오늘 할 일이 없어요.' : '이 날은 아직 할 일이 없어요.'}<br>위 칸에 적고 추가를 눌러 보세요.</div>`;
    $('list').innerHTML = html;

    $('bankChips').innerHTML = chipsHtml(sel);
    renderMission(sel);
    renderNotices(isToday);
    renderPass(sel);
    const dot = fun.on && fun.rewards.some(isReady);
    const rt = document.querySelector('#tabs [data-tab="Reward"]');
    if (rt) rt.innerHTML = `<b>🎁</b>보상${dot ? '<span class="dot"></span>' : ''}`;
    if (tab !== 'Todo') renderView();
  }

  $('list').addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const id = b.closest('li')?.dataset.id;
    switch (b.dataset.act) {
      case 'toggle': toggle(id); break;
      case 'edit': openEdit(id); break;
      case 'del': remove(id); break;
      case 'back': date.value = today(); paintDates(); render(); break;
      case 'wbook': weekendBook(b.closest('li').dataset.w); break;
    }
  });

  // ════════ 스티커 · 주간 미션 · 책 읽기 · 보상 ════════
  const openDlg = (d) => { if (d.showModal) { if (!d.open) d.showModal(); } else d.setAttribute('open', ''); };
  const closeDlg = (d) => { if (d.close) d.close(); else d.removeAttribute('open'); };
  ['passSheet', 'bookSheet', 'rwSheet', 'planSheet', 'settings', 'claim', 'pop'].forEach((id) => $(id).addEventListener('click', (e) => { if (e.target === $(id)) closeDlg($(id)); }));

  const dow = (s) => parse(s).getDay();
  const isWeekend = (s) => !!s && (dow(s) === 0 || dow(s) === 6);
  const monday = (s) => addDays(s, -((dow(s) + 6) % 7));
  const isBookText = (t) => /책\s*읽|독서/.test(t);
  const rand = (a) => a[Math.floor(Math.random() * a.length)];
  const animalName = (e) => (ANIMALS.find((a) => a[0] === e) || [e, '스티커'])[1];
  const starCount = () => Object.keys(fun.stickers).length;
  const bookCount = () => Object.keys(fun.bstick).length;

  // 그날 할 일을 그날 안에 모두 끝냈는지 (패스한 날은 아님)
  // 늦게 체크해도 바로 다음 날 밤 12시 전까지는 인정한다.
  const lateEnd = (d) => parse(addDays(d, 2)).getTime();
  function dayComplete(d) {
    if (fun.passes[d]) return false;
    const its = items.filter((x) => x.date === d);
    return its.length > 0 && its.every((x) => x.done && x.doneAt < lateEnd(d)); // 다음 날까지 체크하면 인정
  }
  function pickAnimal() {
    const have = new Set(Object.values(fun.stickers));
    const fresh = ANIMALS.filter((a) => !have.has(a[0]));
    return (fresh.length && Math.random() < 0.6 ? rand(fresh) : rand(ANIMALS))[0];
  }
  // 오늘과 앞날만 다시 계산한다. 지난 날 스티커는 빼지 않는다 (받은 건 안 사라짐).
  // 지난 날도 다음 날까지 다 체크했으면 스티커를 채워 준다.
  function syncStickers() {
    const t = today(), earned = [];
    new Set(items.map((x) => x.date).filter((d) => d && d < t && d >= fun.since)).forEach((d) => {
      if (!fun.stickers[d] && dayComplete(d)) { fun.stickers[d] = pickAnimal(); earned.push(d); }
    });
    fun.books.forEach((b) => { if (b.date && b.date < t && b.date >= addDays(t, -1) && !fun.bstick[b.date]) fun.bstick[b.date] = rand(BOOKS); });
    new Set([...items.map((x) => x.date), ...Object.keys(fun.stickers)].filter((d) => d && d >= t)).forEach((d) => {
      const c = dayComplete(d);
      if (c && !fun.stickers[d]) { fun.stickers[d] = pickAnimal(); earned.push(d); }
      if (!c && fun.stickers[d]) delete fun.stickers[d];
    });
    new Set([...fun.books.map((b) => b.date), ...Object.keys(fun.bstick)].filter((d) => d && d >= t)).forEach((d) => {
      const has = fun.books.some((b) => b.date === d);
      if (has && !fun.bstick[d]) fun.bstick[d] = rand(BOOKS);
      if (!has && fun.bstick[d]) delete fun.bstick[d];
    });
    saveFun();
    return earned;
  }

  // 주간 미션: 월~금. ✅ 스티커 받은 날 · ⏸ 패스 · ❌ 못 끝낸 지난 날
  function dayState(d) {
    if (fun.passes[d]) return 'pass';
    if (fun.stickers[d]) return 'ok';
    if (d < fun.since) return 'off';
    const t = today();
    if (d < t) return 'no';
    return d === t ? 'now' : 'todo';
  }
  function weekResult(mon) {
    const st = [0, 1, 2, 3, 4].map((i) => dayState(addDays(mon, i)));
    if (st.includes('no')) return { res: 'fail', st };
    if (st.every((x) => x === 'ok' || x === 'pass' || x === 'off')) return { res: st.includes('ok') ? 'win' : 'none', st };
    return { res: 'go', st, left: st.filter((x) => x === 'now' || x === 'todo').length };
  }
  const weekReward = () => fun.rewards.find((r) => r.kind === 'week');
  // 주간 보상은 이번 주나 지난주에 성공했고 아직 안 받았으면 받을 수 있다.
  const readyWeek = (r) => { const m = monday(today()); return [m, addDays(m, -7)].find((w) => weekResult(w).res === 'win' && !(r.got || {})[w]); };
  const isReady = (r) => (r.kind === 'week' ? !!readyWeek(r) : !r.gotAt && (r.kind === 'star' ? starCount() : bookCount()) >= r.n);

  function renderMission(sel) {
    if (!fun.on) { $('mission').innerHTML = ''; return; }
    const t = today(), base = sel || t, mon = monday(base), m = parse(mon);
    const w = weekResult(mon), r = weekReward(), thisWeek = mon === monday(t);
    let right;
    if (w.res === 'win') right = `<span class="win">성공! 🎉${r ? ` ${esc(r.gift)}` : ''}</span>`;
    else if (w.res === 'fail') right = `<span class="lose">${thisWeek ? '다음 주에 다시 도전 💪' : '아쉽게 실패'}</span>`;
    else if (w.res === 'none') right = '<span class="lose">모두 패스한 주</span>';
    else right = `<span>${r ? `🎁 ${esc(r.gift)}까지 ` : ''}${w.left}일 남았어요!</span>`;
    const L = { ok: '✅', pass: '⏸', off: '－', no: '❌', now: '⬜', todo: '⬜' };
    const chips = [`<span>⭐ 스티커 ${starCount()}장</span>`, `<span>📚 책 스티커 ${bookCount()}장</span>`];
    if (isWeekend(base)) chips.push('<span class="gold">📖 주말엔 책 읽고 책 스티커 받기!</span>');
    $('mission').innerHTML = `<div class="mission"><div class="top">🔥 ${thisWeek ? '이번 주' : `${m.getMonth() + 1}월 ${m.getDate()}일 주`} 미션 ${right}</div>
      <div class="days">${w.st.map((s, i) => `<div class="${s}">${WD[i + 1]}<b>${L[s]}</b></div>`).join('')}</div>
      <div class="chips">${chips.join('')}</div>
      <div class="mrow"><button type="button" class="planbtn" data-act="plan">🗓 ${dow(t) === 0 ? '다음 주' : '이번 주'} 계획</button></div></div>`;
  }
  $('mission').addEventListener('click', (e) => { if (e.target.closest('[data-act=plan]')) openPlan(); });

  // 오늘 화면 위쪽 알림: 받을 보상, 일요일엔 다음 주 계획
  const planMonday = () => (dow(today()) === 0 ? addDays(today(), 1) : monday(today()));
  function renderNotices(isToday) {
    let h = '';
    if (fun.on && isToday) {
      if (fun.rewards.some(isReady)) h += '<div class="notice gold"><span class="tx">🎁 받을 수 있는 보상이 있어요!</span><button type="button" data-act="goReward">보러 가기</button></div>';
      if (dow(today()) === 0) {
        const nm = planMonday();
        const filled = [0, 1, 2, 3, 4].every((i) => items.some((x) => x.date === addDays(nm, i)));
        if (filled) h += '<div class="notice"><span class="tx">✅ 다음 주 계획 완료!<small>월~금 할 일을 모두 적었어요</small></span><button type="button" data-act="plan">다시 보기</button></div>';
        else if (!fun.planSkip[nm]) h += '<div class="notice"><span class="tx">🗓 다음 주 계획을 세워 볼까요?<small>월~금 할 일을 미리 적어 봐요</small></span><button type="button" data-act="planLater">다음에</button><button type="button" class="pri" data-act="plan">계획 세우기</button></div>';
      }
    }
    $('notices').innerHTML = h;
  }
  $('notices').addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    if (b.dataset.act === 'goReward') showTab('Reward');
    if (b.dataset.act === 'plan') openPlan();
    if (b.dataset.act === 'planLater') { fun.planSkip[planMonday()] = true; saveFun(); render(); }
  });

  // ⏸ 패스 (평일, 오늘이나 앞날만)
  function renderPass(sel) {
    let h = '';
    if (fun.on && sel && fun.passes[sel]) {
      h = `<div class="passed"><span>⏸ 패스한 날이에요 · ${esc(fun.passes[sel])}</span>${sel >= today() ? '<button type="button" data-act="unpass">패스 취소</button>' : ''}</div>`;
    } else if (fun.on && sel && !isWeekend(sel) && sel >= today()) {
      h = '<button type="button" class="passbtn" data-act="pass">⏸ 이날은 패스 (공휴일·아픈 날)</button>';
    } else if (fun.on && sel && dayState(sel) === 'no' && !isWeekend(sel)) {
      // 지난 날 ❌ 이유를 알려 준다.
      const its = items.filter((x) => x.date === sel);
      const left = its.filter((x) => !x.done).length;
      const late = its.filter((x) => x.done && x.doneAt >= lateEnd(sel)).length;
      const can = sel === addDays(today(), -1);
      const why = !its.length ? '이날은 적힌 할 일이 없었어요'
        : [left ? `안 끝낸 일이 ${left}개 있어요` : '', late ? `다음 날이 지나서 체크한 일이 ${late}개 있어요` : '', can ? '오늘 안에 다 체크하면 받아요' : ''].filter(Boolean).join(' · ');
      h = `<div class="passed nogo"><span>❌ 스티커를 못 받은 날 · ${why}</span></div>`;
    }
    $('passArea').innerHTML = h;
  }
  $('passArea').addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    if (b.dataset.act === 'pass') openDlg($('passSheet'));
    if (b.dataset.act === 'unpass') { delete fun.passes[date.value]; saveFun(); save(); render(); }
  });
  $('passNo').addEventListener('click', () => closeDlg($('passSheet')));
  $('passYes').addEventListener('click', () => {
    fun.passes[date.value] = document.querySelector('input[name=why]:checked').value;
    saveFun(); save(); closeDlg($('passSheet')); render();
    toast('⏸ 패스했어요. 푹 쉬어요!');
  });

  // 📖 책 제목 적기 (꼭 적어야 함)
  let bookCb = null;
  function askBook(cb) {
    bookCb = cb; $('bookTitle').value = ''; $('bookYes').disabled = true;
    openDlg($('bookSheet')); setTimeout(() => $('bookTitle').focus(), 60);
  }
  $('bookTitle').addEventListener('input', () => { $('bookYes').disabled = !$('bookTitle').value.trim(); });
  $('bookTitle').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); $('bookYes').click(); } });
  $('bookYes').addEventListener('click', () => {
    const t = $('bookTitle').value.trim(); if (!t) return;
    closeDlg($('bookSheet')); const cb = bookCb; bookCb = null; if (cb) cb(t);
  });
  $('bookNo').addEventListener('click', () => { bookCb = null; closeDlg($('bookSheet')); });
  function weekendBook(d) {
    const e = fun.books.find((b) => b.src === 'weekend' && b.date === d);
    if (e) { if (!confirm('책 읽기 체크를 지울까요?')) return; fun.books = fun.books.filter((b) => b !== e); save(); render(); return; }
    if (d !== today()) { toast('책 읽기는 그날에만 체크할 수 있어요'); return; }
    askBook((title) => {
      fun.books.push({ id: uid(), date: d, title, src: 'weekend' });
      save(); render();
      toast(`${fun.bstick[d] || '📚'} 책 스티커를 받았어요!`);
    });
  }

  // 🎉 스티커 받는 창
  function confetti(el) {
    el.innerHTML = Array.from({ length: 18 }, () => `<span style="left:${Math.random() * 92}%;animation-delay:${(Math.random() * 0.6).toFixed(2)}s">${rand(['🎉', '✨', '🎊', '⭐', '🌟', '💛'])}</span>`).join('');
  }
  function showSticker(d) {
    const e = fun.stickers[d]; if (!e) return;
    $('popBig').textContent = e;
    $('popTitle').textContent = `${d === today() ? '오늘의' : fullDate(d)} 스티커: ${animalName(e)}!`;
    $('popText').innerHTML = `할 일을 모두 끝냈어요.<br>스티커가 ${starCount()}장이 됐어요 ⭐`;
    const w = isWeekend(d) ? null : weekResult(monday(d));
    $('popWin').hidden = !(w && w.res === 'win');
    if (w && w.res === 'win') { const r = weekReward(); $('popWin').textContent = `🔥 이번 주 미션 성공!${r ? ` 🎁 ${r.gift}` : ''}`; }
    confetti($('confetti'));
    openDlg($('pop'));
  }
  $('popOk').addEventListener('click', () => closeDlg($('pop')));

  // ── 아래 탭 ──
  let tab = 'Todo';
  function showTab(name) {
    tab = fun.on ? name : 'Todo';
    ['Todo', 'Cal', 'Reward', 'Dex', 'Books'].forEach((v) => { $('v' + v).hidden = v !== tab; });
    document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    if (tab === 'Todo') render(); else renderView();
    window.scrollTo({ top: 0 });
  }
  function renderView() {
    if (tab === 'Cal') renderMonth();
    else if (tab === 'Reward') renderRewards();
    else if (tab === 'Dex') renderDex();
    else if (tab === 'Books') renderBooks();
  }
  $('tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) showTab(b.dataset.tab); });
  function applyFun() {
    document.body.classList.toggle('fun', fun.on);
    $('tabs').hidden = !fun.on;
    $('bookAdd').hidden = !fun.on;
    if (!fun.on && tab !== 'Todo') showTab('Todo');
  }

  // 📅 달력 탭
  let mY, mM;
  function renderMonth() {
    if (mY === undefined) { const d = new Date(); mY = d.getFullYear(); mM = d.getMonth(); }
    const t = today(), first = new Date(mY, mM, 1).getDay(), days = new Date(mY, mM + 1, 0).getDate();
    let h = WD.map((w, i) => `<div class="wd ${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}">${w}</div>`).join('') + '<div></div>'.repeat(first);
    let ms = 0, mb = 0;
    for (let d = 1; d <= days; d++) {
      const k = `${mY}-${pad(mM + 1)}-${pad(d)}`, a = fun.stickers[k], bk = fun.bstick[k];
      if (a) ms++; if (bk) mb++;
      let s = '';
      if (fun.passes[k]) s = '<span class="s">⏸</span>';
      else if (a || bk) s = `<span class="s${a && bk ? ' two' : ''}">${a || ''}${bk || ''}</span>`;
      else if (k < t && items.some((x) => x.date === k)) s = '<span class="s miss">·</span>';
      h += `<button type="button" data-d="${k}" class="${k === t ? 'today' : ''}" aria-label="${mM + 1}월 ${d}일">${d}${s}</button>`;
    }
    $('vCal').innerHTML = `<h1>📅 달력</h1><div class="sub">날짜를 누르면 그날 할 일로 가요</div>
      <div class="mcal-head"><button type="button" data-m="-1" aria-label="이전 달">‹</button><b>${mY}년 ${mM + 1}월</b><button type="button" data-m="1" aria-label="다음 달">›</button></div>
      <div class="mcal">${h}</div>
      <div class="legend"><span>🐶 다 끝낸 날</span><span>📗 책 읽은 날</span><span>⏸ 패스</span><span>· 못 끝낸 날</span></div>
      <div class="chips"><span>${mM + 1}월 ⭐ ${ms}장</span><span>📚 ${mb}장</span></div>`;
  }
  $('vCal').addEventListener('click', (e) => {
    const m = e.target.closest('[data-m]');
    if (m) { const d = new Date(mY, mM + Number(m.dataset.m), 1); mY = d.getFullYear(); mM = d.getMonth(); renderMonth(); return; }
    const b = e.target.closest('[data-d]');
    if (b) { date.value = b.dataset.d; paintDates(); showTab('Todo'); }
  });

  // 🎁 보상판 (비밀번호 없이 아이가 직접 적음)
  const KIND = { week: '🔥', star: '⭐', book: '📚' };
  function rewardInfo(r) {
    if (r.kind === 'week') {
      const m = monday(today()), w = weekResult(m), ready = readyWeek(r);
      const okN = w.st.filter((s) => s === 'ok').length, need = w.st.filter((s) => s !== 'pass' && s !== 'off').length;
      const st = ready ? '받을 수 있어요!' : (r.got || {})[m] ? '이번 주 받음 ✓' : w.res === 'fail' ? '다음 주에 다시!' : `이번 주 ${okN} / ${need}`;
      return { cond: '주간 미션 성공 · 매주', st, pct: need ? okN / need : 0, ready: !!ready, got: false };
    }
    const c = r.kind === 'star' ? starCount() : bookCount();
    return {
      cond: `${r.kind === 'star' ? '동물 스티커' : '책 스티커'} ${r.n}장 모으기`,
      st: r.gotAt ? '받음 ✓' : c >= r.n ? '받을 수 있어요!' : `${c} / ${r.n}`,
      pct: Math.min(1, c / r.n), ready: !r.gotAt && c >= r.n, got: !!r.gotAt,
    };
  }
  function renderRewards() {
    const list = fun.rewards.map((r) => {
      const i = rewardInfo(r);
      return `<button type="button" class="rw${i.ready ? ' ready' : ''}${i.got ? ' got' : ''}" data-rw="${r.id}"><span class="top"><span class="ic">${KIND[r.kind]}</span><span class="tx"><b>${esc(r.gift)}</b><small>${i.cond}</small></span><span class="st">${i.st}</span></span>${i.got ? '' : `<span class="bar"><i style="width:${Math.round(i.pct * 100)}%"></i></span>`}</button>`;
    }).join('');
    $('vReward').innerHTML = `<h1>🎁 보상판</h1><div class="sub">⭐ ${starCount()}장 · 📚 ${bookCount()}장 모았어요</div>
      ${list || '<div class="bigempty"><div class="big">🎁</div><b>아직 정한 보상이 없어요</b>갖고 싶은 보상을 부모님과 상의해서 적어 보세요!</div>'}
      <button type="button" class="addrw" data-act="newrw">➕ 보상 정하기</button>`;
  }
  $('vReward').addEventListener('click', (e) => {
    if (e.target.closest('[data-act=newrw]')) { openRw(null); return; }
    const b = e.target.closest('[data-rw]'); if (!b) return;
    const r = fun.rewards.find((x) => x.id === b.dataset.rw); if (!r) return;
    if (isReady(r)) openClaim(r); else openRw(r);
  });
  let rwEdit = null;
  const rwKind = () => document.querySelector('input[name=rwkind]:checked').value;
  const syncRwKind = () => { $('rwNumRow').hidden = rwKind() === 'week'; };
  document.querySelectorAll('input[name=rwkind]').forEach((x) => x.addEventListener('change', syncRwKind));
  function openRw(r) {
    rwEdit = r;
    $('rwHead').textContent = r ? '보상 고치기' : '보상 정하기';
    document.querySelector(`input[name=rwkind][value="${r ? r.kind : 'week'}"]`).checked = true;
    $('rwN').value = r && r.n ? r.n : 10;
    $('rwGift').value = r ? r.gift : '';
    $('rwDel').hidden = !r;
    syncRwKind(); openDlg($('rwSheet'));
  }
  $('rwYes').addEventListener('click', () => {
    const gift = $('rwGift').value.trim();
    if (!gift) { $('rwGift').focus(); return; }
    const kind = rwKind(), n = parseInt($('rwN').value, 10);
    if (kind !== 'week' && !(n >= 1)) { $('rwN').focus(); return; }
    const data = { kind, n: kind === 'week' ? 0 : Math.min(999, n), gift };
    if (rwEdit) Object.assign(rwEdit, data);
    else fun.rewards.push({ id: uid(), ...data, got: {}, gotAt: 0 });
    saveFun(); closeDlg($('rwSheet')); render(); renderRewards();
  });
  $('rwNo').addEventListener('click', () => closeDlg($('rwSheet')));
  $('rwDel').addEventListener('click', () => {
    if (!rwEdit || !confirm('이 보상을 지울까요?')) return;
    fun.rewards = fun.rewards.filter((x) => x !== rwEdit);
    saveFun(); closeDlg($('rwSheet')); render(); renderRewards();
  });
  let claiming = null;
  function openClaim(r) {
    claiming = r;
    $('claimTitle').textContent = r.kind === 'week'
      ? (readyWeek(r) === monday(today()) ? '이번 주 미션 성공!' : '지난주 미션 성공!')
      : `${r.kind === 'star' ? '동물 스티커' : '책 스티커'} ${r.n}장 모았어요!`;
    $('claimText').innerHTML = `🎁 <b>${esc(r.gift)}</b><br>받을 수 있어요! 부모님께 보여 주세요 😊`;
    confetti($('claimConf')); openDlg($('claim'));
  }
  $('claimNo').addEventListener('click', () => closeDlg($('claim')));
  $('claimYes').addEventListener('click', () => {
    const r = claiming;
    if (r) {
      if (r.kind === 'week') { const w = readyWeek(r); if (w) { r.got = r.got || {}; r.got[w] = true; } } else r.gotAt = Date.now();
      saveFun();
    }
    closeDlg($('claim')); render(); renderRewards();
    toast('선물 받은 걸 축하해요! 🎉');
  });

  // 🐾 도감
  function renderDex() {
    const cnt = {}, bc = {};
    Object.values(fun.stickers).forEach((e) => { cnt[e] = (cnt[e] || 0) + 1; });
    Object.values(fun.bstick).forEach((e) => { bc[e] = (bc[e] || 0) + 1; });
    const kinds = ANIMALS.filter((a) => cnt[a[0]]).length;
    const cell = (e, n, nm) => (n ? `<div title="${nm}" aria-label="${nm} ${n}장">${e}<i>${n}</i></div>` : '<div class="lk" aria-label="아직 못 받음">❓</div>');
    $('vDex').innerHTML = `<h1>🐾 스티커 도감</h1><div class="sub">동물 ${ANIMALS.length}종 중 ${kinds}종 모았어요 · 모두 ${starCount()}장</div>
      <div class="dex">${ANIMALS.map((a) => cell(a[0], cnt[a[0]], a[1])).join('')}</div>
      <div class="dexsec">📚 책 스티커 ${bookCount()}장</div>
      <div class="dex">${BOOKS.map((e) => cell(e, bc[e], '책 스티커')).join('')}</div>`;
  }

  // 📚 읽은 책
  function renderBooks() {
    const list = fun.books.slice().sort((a, b) => b.date.localeCompare(a.date));
    $('vBooks').innerHTML = `<h1>📚 읽은 책</h1><div class="sub">${list.length ? `지금까지 ${list.length}번 읽었어요` : '아직 읽은 책이 없어요'}</div>`
      + (list.length
        ? `<ul class="booklist" style="margin-top:14px">${list.map((b) => `<li><span class="bi">${fun.bstick[b.date] || '📘'}</span><span class="body"><span class="title">${esc(b.title)}</span><span class="meta">${fullDate(b.date)}</span></span></li>`).join('')}</ul>`
        : '<div class="bigempty"><div class="big">📖</div><b>책을 읽고 제목을 적어 보세요</b>주말에는 책 읽기 칸이 생기고,<br>평일에는 📖 책 읽기를 할 일에 넣으면 돼요.</div>');
  }

  // 🗓 다음 주 계획 (월~금)
  let planMon = null, planDay = 0;
  function openPlan() {
    planMon = planMonday();
    planDay = planMon === monday(today()) ? Math.min(4, (dow(today()) + 6) % 7) : 0;
    renderPlan(); openDlg($('planSheet'));
  }
  function renderPlan() {
    const m = parse(planMon), f = parse(addDays(planMon, 4));
    $('planHead').textContent = `🗓 ${planMon === monday(today()) ? '이번 주' : '다음 주'} 계획 (${m.getMonth() + 1}/${m.getDate()} ~ ${f.getMonth() + 1}/${f.getDate()})`;
    $('planTabs').innerHTML = [0, 1, 2, 3, 4].map((i) => {
      const n = items.filter((x) => x.date === addDays(planMon, i)).length;
      return `<button type="button" data-pi="${i}" class="${i === planDay ? 'on' : ''}${n ? ' has' : ''}">${WD[i + 1]}<small>${n ? `${n}개` : '-'}</small></button>`;
    }).join('');
    const d = addDays(planMon, planDay), its = items.filter((x) => x.date === d).sort(byWhen);
    $('planList').innerHTML = its.length
      ? its.map((x) => `<li data-id="${x.id}"><span class="body"><span class="title">${x.book ? '📖 ' : ''}${esc(x.title)}</span></span><button type="button" class="del-btn" data-act="pdel" aria-label="지우기">${TRASH}</button></li>`).join('')
      : `<li class="none">${fullDate(d)} 할 일을 적어 보세요</li>`;
    $('planText').placeholder = `${WD[planDay + 1]}요일 할 일 직접 적기`;
    $('planChips').innerHTML = chipsHtml(d);
  }
  $('planTabs').addEventListener('click', (e) => { const b = e.target.closest('[data-pi]'); if (b) { planDay = Number(b.dataset.pi); renderPlan(); } });
  const planAdd = (title, book) => {
    items.push({ id: uid(), title, date: addDays(planMon, planDay), time: '', done: false, doneAt: 0, pushed: 0, created: Date.now(), book: !!book });
    save(); renderPlan(); render();
  };
  $('planAdd').addEventListener('click', () => {
    const v = $('planText').value.trim();
    if (!v) { $('planText').focus(); return; }
    planAdd(v, isBookText(v)); $('planText').value = ''; $('planText').focus();
  });
  $('planText').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); $('planAdd').click(); } });
  $('planBook').addEventListener('click', () => planAdd('책 읽기', true));
  $('planList').addEventListener('click', (e) => {
    const b = e.target.closest('[data-act=pdel]'); if (!b) return;
    const id = b.closest('li').dataset.id;
    items = items.filter((x) => x.id !== id); save(); renderPlan(); render();
  });
  $('planDone').addEventListener('click', () => {
    closeDlg($('planSheet')); render();
    const n = [0, 1, 2, 3, 4].filter((i) => items.some((x) => x.date === addDays(planMon, i))).length;
    toast(n === 5 ? '다음 주 계획 끝! 이번 주도 화이팅 💪' : `${n}일 계획을 적었어요. 나머지는 그날 적어도 돼요`);
  });

  // 📝 할 일 목록 (자주 하는 일 모음). 버튼을 누르면 그날 할 일에 넣고, 다시 누르면 뺀다.
  function chipsHtml(d) {
    if (!fun.bank.length) return '';
    return '<span class="lbl">📝 목록에서 골라 넣기</span>' + fun.bank.map((b) => {
      const on = items.some((x) => (x.date || '') === d && x.title === b.title);
      return `<button type="button" class="bchip${on ? ' on' : ''}" data-bank="${b.id}" aria-pressed="${on}">${on ? '✓ ' : ''}${isBookText(b.title) ? '📖 ' : ''}${esc(b.title)}</button>`;
    }).join('');
  }
  function toggleBank(d, id) {
    const b = fun.bank.find((x) => x.id === id); if (!b) return;
    const ex = items.find((x) => (x.date || '') === d && x.title === b.title);
    if (ex) {
      if (ex.done) { toast('이미 끝낸 일이라 뺄 수 없어요'); return; }
      items = items.filter((x) => x !== ex);
    } else {
      items.push({ id: uid(), title: b.title, date: d, time: '', done: false, doneAt: 0, pushed: 0, created: Date.now(), book: fun.on && isBookText(b.title) });
    }
    save(); render();
    if ($('planSheet').open) renderPlan();
  }
  $('bankChips').addEventListener('click', (e) => { const b = e.target.closest('[data-bank]'); if (b) toggleBank(date.value, b.dataset.bank); });
  $('planChips').addEventListener('click', (e) => { const b = e.target.closest('[data-bank]'); if (b) toggleBank(addDays(planMon, planDay), b.dataset.bank); });

  function renderBank() {
    $('bankList').innerHTML = fun.bank.length
      ? fun.bank.map((b) => `<li data-id="${b.id}"><button type="button" class="bname" data-act="bren">${isBookText(b.title) ? '📖 ' : ''}${esc(b.title)}</button><button type="button" class="del-btn" data-act="bdel" aria-label="${esc(b.title)} 빼기">${TRASH}</button></li>`).join('')
      : '<li class="none">아직 적은 일이 없어요.<br>아래에 수학 문제집 풀기, 영어 숙제 하기처럼 적어 보세요.</li>';
  }
  const bankAdd = () => {
    const v = $('bankText').value.trim();
    if (!v) { $('bankText').focus(); return; }
    if (fun.bank.some((b) => b.title === v)) { toast('이미 목록에 있어요'); return; }
    fun.bank.push({ id: uid(), title: v });
    saveFun(); renderBank(); render();
    $('bankText').value = ''; $('bankText').focus();
  };
  $('bankAdd').addEventListener('click', bankAdd);
  $('bankText').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); bankAdd(); } });
  $('bankList').addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const it = fun.bank.find((x) => x.id === b.closest('li').dataset.id); if (!it) return;
    if (b.dataset.act === 'bdel') {
      if (!confirm(`"${it.title}"을(를) 목록에서 뺄까요?\n이미 넣어 둔 할 일은 그대로 있어요.`)) return;
      fun.bank = fun.bank.filter((x) => x !== it);
    } else {
      const v = (prompt('이름 고치기', it.title) || '').trim();
      if (!v || v === it.title) return;
      it.title = v;
    }
    saveFun(); renderBank(); render();
  });
  $('bankOpen').addEventListener('click', () => { closeDlg($('settings')); renderBank(); openDlg($('bankSheet')); });
  $('bankDone').addEventListener('click', () => closeDlg($('bankSheet')));
  $('bankSheet').addEventListener('click', (e) => { if (e.target === $('bankSheet')) closeDlg($('bankSheet')); });

  // ⚙️ 설정
  $('gear').addEventListener('click', () => { $('funOn').checked = fun.on; openDlg($('settings')); });
  $('setOk').addEventListener('click', () => closeDlg($('settings')));
  $('funOn').addEventListener('change', () => {
    fun.on = $('funOn').checked;
    if (fun.on) syncStickers();
    saveFun(); applyFun(); render();
  });

  // 앱을 다시 열거나 날짜가 바뀌면 새로 그린다 (어제의 '오늘' 이 '밀린 일' 로).
  let lastDay = today();
  const refresh = () => {
    if (today() !== lastDay) { if (date.value === lastDay) date.value = today(); lastDay = today(); }
    paintDates();
    render();
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  setInterval(refresh, 60000);

  // 오래 쓰는 기록이 브라우저 정리로 지워지지 않게 부탁해 둔다.
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

  if (fun.on) syncStickers();
  applyFun();
  render();
})();
