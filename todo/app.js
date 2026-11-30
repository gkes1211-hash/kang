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
  let ui = { showDone: false };
  try { items = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { items = []; }
  try { ui = { ...ui, ...JSON.parse(localStorage.getItem(UI_KEY)) }; } catch (e) { /* 기본값 */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) { toast('저장하지 못했어요 (저장 공간 확인)'); } };
  const saveUi = () => { try { localStorage.setItem(UI_KEY, JSON.stringify(ui)); } catch (e) { /* 괜찮음 */ } };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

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
    items.push({ id: uid(), title, date: date.value || '', time: time.value || '', done: false, doneAt: 0, pushed: 0, created: Date.now() });
    save();
    text.value = '';
    time.value = '';
    paintTimes();
    render();
    text.focus();
  });

  // ── 할 일 다루기 ──
  const find = (id) => items.find((x) => x.id === id);
  const setDate = (it, newDate) => {
    // 원래 날짜보다 뒤로 옮기면 '미룸' 으로 센다.
    if (it.date && newDate && newDate > it.date && !it.done) it.pushed = (it.pushed || 0) + 1;
    it.date = newDate;
  };
  const toggle = (id) => {
    const it = find(id); if (!it) return;
    it.done = !it.done;
    it.doneAt = it.done ? Date.now() : 0;
    save(); render();
    if (it.done) toast('잘했어요! 하나 끝 ✓', () => { it.done = false; it.doneAt = 0; save(); render(); });
  };
  const postpone = (id) => {
    const it = find(id); if (!it) return;
    const before = { date: it.date, pushed: it.pushed };
    const t = today();
    const base = !it.date || it.date < t ? t : it.date;
    setDate(it, addDays(base, 1));
    save(); render();
    toast(`${dayLabel(it.date)}로 미뤘어요`, () => { Object.assign(it, before); save(); render(); });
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
    return `<li class="${it.done ? 'done' : ''}" data-id="${it.id}">
      <button class="check" data-act="toggle" aria-label="${it.done ? '안 한 걸로 되돌리기' : '했어요'}" aria-pressed="${it.done}">${CHECK}</button>
      <button class="body" data-act="edit"><span class="title">${esc(it.title)}</span>${meta.length ? `<span class="meta">${meta.join('')}</span>` : ''}</button>
      ${it.done ? '' : '<button class="later" data-act="later" aria-label="하루 미루기">내일로</button>'}
    </li>`;
  };
  const group = (title, list, cls = '', opts = {}) => list.length
    ? `<section class="${cls}"><h2>${title}<span class="n">${list.length}</span></h2><ul>${list.map((x) => row(x, opts)).join('')}</ul></section>`
    : '';

  function render() {
    const t = today(), tm = addDays(t, 1);
    const d = new Date();
    $('today').textContent = `${d.getMonth() + 1}월 ${d.getDate()}일 ${WD[d.getDay()]}요일`;

    // 오늘이 아닌 날짜를 골랐으면 그날 할 일만 보여 준다.
    const sel = date.value;
    if (sel !== t) { renderDay(sel); return; }

    const open = items.filter((x) => !x.done).sort(byWhen);
    const late = open.filter((x) => x.date && x.date < t);
    const now = open.filter((x) => x.date === t);
    const next = open.filter((x) => x.date === tm);
    const later = open.filter((x) => x.date > tm);
    const someday = open.filter((x) => !x.date);
    const done = items.filter((x) => x.done).sort((a, b) => b.doneAt - a.doneAt);

    // 오늘 진행률: 오늘 날짜인 일 중 끝낸 것
    const todayAll = items.filter((x) => x.date === t);
    const todayDone = todayAll.filter((x) => x.done).length;
    const left = todayAll.length - todayDone;
    let sum = todayAll.length === 0 ? '오늘 정한 할 일이 없어요' : left === 0 ? `오늘 할 일 ${todayAll.length}개 모두 끝! 🎉` : `오늘 ${todayAll.length}개 중 ${todayDone}개 했어요 · ${left}개 남음`;
    if (late.length) sum += ` <span class="late">· 밀린 일 ${late.length}개</span>`;
    $('summary').innerHTML = sum;
    $('bar').style.width = todayAll.length ? `${(todayDone / todayAll.length) * 100}%` : '0';

    let html = '';
    html += group('밀린 일', late, 'late', { showDate: true });
    html += group('오늘', now);
    html += group('내일', next);
    html += group('다가오는 일', later, '', { showDate: true });
    html += group('날짜 없음', someday);
    if (!open.length) html += `<div class="empty">${items.length ? '남은 할 일이 없어요. 수고했어요!' : '위 칸에 첫 할 일을 적어 보세요.'}</div>`;
    if (done.length) {
      html += `<section><button class="fold" data-act="fold" aria-expanded="${ui.showDone}"><span>완료한 일 <span class="n">${done.length}</span><span class="arrow">▸</span></span></button>`;
      if (ui.showDone) html += `<ul>${done.map((x) => row(x, { showDate: true })).join('')}</ul><button class="clear" data-act="clear">완료한 일 모두 지우기</button>`;
      html += '</section>';
    }
    $('list').innerHTML = html;
  }

  function renderDay(sel) {
    const all = items.filter((x) => (x.date || '') === sel);
    const open = all.filter((x) => !x.done).sort(byWhen);
    const done = all.filter((x) => x.done).sort(byWhen);
    const name = sel ? fullDate(sel) : '날짜 없는 일';
    const near = sel === addDays(today(), 1) ? ' · 내일' : sel && sel < today() ? ' · 지난 날' : '';
    $('summary').innerHTML = all.length === 0 ? `${name}${near} · 할 일이 없어요`
      : open.length === 0 ? `${name}${near} · ${all.length}개 모두 끝! 🎉`
      : `${name}${near} · ${all.length}개 중 ${done.length}개 했어요`;
    $('bar').style.width = all.length ? `${(done.length / all.length) * 100}%` : '0';
    let html = `<div class="dayview"><span>📅 ${name} 할 일</span><button type="button" data-act="back">오늘로 돌아가기</button></div>`;
    if (!all.length) html += `<div class="empty">이 날은 아직 할 일이 없어요.<br>위 칸에 적고 추가를 눌러 보세요.</div>`;
    else html += `<section><ul>${open.concat(done).map((x) => row(x)).join('')}</ul></section>`;
    $('list').innerHTML = html;
  }

  $('list').addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const id = b.closest('li')?.dataset.id;
    switch (b.dataset.act) {
      case 'toggle': toggle(id); break;
      case 'edit': openEdit(id); break;
      case 'later': postpone(id); break;
      case 'back': date.value = today(); paintDates(); render(); break;
      case 'fold': ui.showDone = !ui.showDone; saveUi(); render(); break;
      case 'clear': {
        if (!confirm('완료한 일을 모두 지울까요?')) break;
        const kept = items.slice();
        items = items.filter((x) => !x.done);
        save(); render();
        toast('완료한 일을 지웠어요', () => { items = kept; save(); render(); });
        break;
      }
    }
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

  render();
})();
