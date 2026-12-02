// 엄마 앱(planner/)과 아이 앱(planner/kid/)이 함께 쓰는 데이터 규칙.
// 기록은 각 기기 localStorage 에만 있고, 두 기기 사이는 카톡·문자로 보내는 "코드"로 이어진다.
(function () {
'use strict';
const HB = {};
HB.DOW = ['일','월','화','수','목','금','토'];
HB.DOW_ORDER = [1,2,3,4,5,6,0];
HB.COLORS = { // light bg, fg, border | dark bg, fg, border
  green:['#e3f0dc','#3e6b2e','#c5deb8','#213020','#a9d597','#35502f'],
  blue:['#dceaf3','#2d5f80','#b9d3e6','#1d2e3b','#9cc6e6','#2f4a5e'],
  orange:['#fbe7d4','#94531a','#f1cda9','#3a2a1c','#f2bc88','#5a4128'],
  red:['#f6dee0','#9a3340','#ebc0c5','#3a2226','#f0a5af','#5a3339'],
  yellow:['#f8efc8','#7a6410','#eadb98','#35301a','#e8d27a','#524a28'],
  teal:['#d9f0ee','#22675f','#b3deda','#18302e','#8fd8cf','#2a4b48'],
  purple:['#ece4f7','#5d3f8f','#d6c7ee','#2d2540','#c8b2f0','#45395f'],
  pink:['#fbe0ee','#94326a','#f0c0da','#3a2030','#f0a6cf','#5a3349'],
  gray:['#eceef2','#4f5868','#d6dae1','#262c36','#b5bcc8','#3a4250'],
};
(function injectColors() {
  let l = '', d = '', cls = '';
  for (const [n,c] of Object.entries(HB.COLORS)) {
    l += `--${n}-bg:${c[0]};--${n}-fg:${c[1]};--${n}-bd:${c[2]};`;
    d += `--${n}-bg:${c[3]};--${n}-fg:${c[4]};--${n}-bd:${c[5]};`;
    cls += `.c-${n}{--cbg:var(--${n}-bg);--cfg:var(--${n}-fg);--cbd:var(--${n}-bd)}`;
  }
  const s = document.createElement('style');
  s.textContent = `:root{${l}}@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){${d}}}:root[data-theme="dark"]{${d}}${cls}`;
  document.head.appendChild(s);
})();

/* ---------- 날짜 ---------- */
const pad = n => String(n).padStart(2,'0');
HB.pad = pad;
HB.ymd = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
HB.parse = k => { const [y,m,d] = k.split('-').map(Number); return new Date(y, m-1, d); };
HB.today = () => HB.ymd(new Date());
HB.addDays = (k,n) => { const d = HB.parse(k); d.setDate(d.getDate()+n); return HB.ymd(d); };
HB.dowOf = k => HB.parse(k).getDay();
HB.mondayOf = k => HB.addDays(k, -((HB.dowOf(k)+6)%7));
HB.md = k => { const d = HB.parse(k); return `${d.getMonth()+1}월 ${d.getDate()}일`; };
HB.mdw = k => `${HB.md(k)} (${HB.DOW[HB.dowOf(k)]})`;
HB.diffDays = (a,b) => Math.round((HB.parse(b)-HB.parse(a))/86400000);
HB.hm = iso => { const d = new Date(iso); const h = d.getHours(); return `${h<12?'오전':'오후'} ${h%12||12}:${pad(d.getMinutes())}`; };
HB.uid = () => Math.random().toString(36).slice(2,9) + Date.now().toString(36).slice(-3);
HB.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
HB.hash = s => { let h = 5381; for (const ch of 'hb:' + s) h = ((h << 5) + h + ch.charCodeAt(0)) | 0; return (h >>> 0).toString(36); };
HB.CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

/* ---------- 저장 ---------- */
HB.load = key => { try { const s = JSON.parse(localStorage.getItem(key)); if (s && s.v === 1 && s.routine) return s; } catch (e) {} return null; };
HB.save = (key, S) => { try { localStorage.setItem(key, JSON.stringify(S)); } catch (e) {} };

HB.defaultState = function () {
  const uid = HB.uid;
  const subjects = [['math','수학','green'],['eng','영어','blue'],['hanja','한자','orange'],['hist','역사','red'],['soc','사회','yellow'],['sci','과학','teal'],['read','독서','purple'],['etc','기타','gray']]
    .map(([id,name,color]) => ({id,name,color}));
  const x = (subj,title,min,detail='') => ({id:uid(),subj,title,detail,min,src:'x'});
  const t = HB.today();
  const days = {};
  return {
    v:1, noRoutine:true, name:'', subjects, routine:{}, days, stamps:{},
    homework:[{id:uid(),subj:'eng',title:'영어 학원 숙제 (단어 시험 준비)',due:HB.addDays(t,2),memo:'',done:false,doneAt:'',created:t,
      steps:[{id:uid(),t:'단어 20개 외우기',done:false},{id:uid(),t:'예문 5개 쓰기',done:false},{id:uid(),t:'엄마랑 단어 테스트',done:false}]}],
    fun:{since:t, passes:{}, asked:{}, rewards:[
      {id:uid(), kind:'star', n:10, gift:'주말에 놀이터 1시간 더', got:{}, gotAt:''},
      {id:uid(), kind:'week', n:0, gift:'금요일 저녁 메뉴 내가 고르기', got:{}, gotAt:''}]},
    lock:{enabled:false,pin:''}, sampleNote:true,
  };
};
// 예전(요일 루틴) 기록을 날마다 적는 방식으로 옮긴다. 오늘 목록이 갑자기 비지 않게 오늘 것만 루틴에서 채워 둔다.
HB.migrate = S => {
  if (!S.noRoutine) {
    const t = HB.today();
    if (!S.days[t] && (S.routine[HB.dowOf(t)] || []).length) HB.materialize(S, t);
    S.routine = {}; S.noRoutine = true;
  }
  // 처음 열었을 때 넣었던 예시 할 일 4개를 손대지 않았다면 지운다 (이제 할 일은 아이가 적는다)
  const SAMPLE = '수학 문제집 2쪽|영어 숙제|한자 5자 쓰기|역사책 읽기 20분';
  for (const d of Object.values(S.days)) if (d.items.map(i => i.title).join('|') === SAMPLE && !Object.keys(d.done||{}).length && !Object.keys(d.memo||{}).length) d.items = [];
  S.fun ||= {since:HB.today(), passes:{}, asked:{}, rewards:[]};
  S.fun.passes ||= {}; S.fun.asked ||= {}; S.fun.rewards ||= []; S.fun.since ||= HB.today();
  return S;
};

/* ---------- 하루 데이터 ---------- */
HB.subj = (S,id) => S.subjects.find(s => s.id === id) || {id, name:'기타', color:'gray'};
HB.chip = (S,id) => { const s = HB.subj(S,id); return `<span class="chip c-${s.color}">${HB.esc(s.name)}</span>`; };
HB.routineItems = (S,k) => ((S.routine[HB.dowOf(k)]) || []).map(i => ({...i, src:'r'}));
HB.rawItems = (S,k) => { const d = S.days[k]; return d ? d.items : HB.routineItems(S,k); };
HB.itemsFor = (S,k) => { const d = S.days[k]; return HB.rawItems(S,k).filter(i => !(d && d.skip && d.skip[i.id])); };
HB.materialize = (S,k) => {
  if (!S.days[k]) S.days[k] = {items:HB.routineItems(S,k), done:{}, memo:{}, skip:{}, del:{}};
  const d = S.days[k]; d.done ||= {}; d.memo ||= {}; d.skip ||= {}; d.del ||= {};
  return d;
};
HB.isDone = (S,k,id) => !!(S.days[k] && S.days[k].done && S.days[k].done[id]);
HB.dayStats = (S,k) => {
  const items = HB.itemsFor(S,k); let done = 0, left = 0;
  for (const i of items) { if (HB.isDone(S,k,i.id)) done++; else left += (+i.min || 0); }
  return {total:items.length, done, left, pct: items.length ? Math.round(done/items.length*100) : 0};
};
/* ---------- 빨리 적기 ---------- */
const SUBJ_WORDS = [['hanja',/한자/],['hist',/역사/],['soc',/사회/],['sci',/과학/],['eng',/영어|단어|리딩|파닉스|english/i],['math',/수학|연산|문제집|구구단|분수/],['read',/책|독서|읽기|일기/]];
HB.guessSubj = (S,title) => {
  for (const [id,re] of SUBJ_WORDS) if (re.test(title) && S.subjects.some(s => s.id === id)) return id;
  const hit = S.subjects.find(s => s.name && title.includes(s.name));
  return hit ? hit.id : (S.subjects.some(s => s.id === 'etc') ? 'etc' : S.subjects[0].id);
};
// 최근 30일 동안 자주 쓴 할 일 (그날 목록에 이미 있는 건 뺀다)
HB.recentTitles = (S,k,n=8) => {
  const have = new Set(HB.itemsFor(S,k).map(i => i.title)), cnt = new Map();
  for (let i = -30; i <= 7; i++) {
    const day = HB.addDays(k,i); if (day === k) continue;
    for (const it of HB.itemsFor(S,day)) {
      if (have.has(it.title)) continue;
      const c = cnt.get(it.title) || {it, n:0, last:''}; c.n++; if (day > c.last) { c.last = day; c.it = it; } cnt.set(it.title, c);
    }
  }
  return [...cnt.values()].sort((a,b) => b.n - a.n || b.last.localeCompare(a.last)).slice(0,n).map(c => c.it);
};
HB.prevDayWithItems = (S,k) => { for (let i = 1; i <= 14; i++) { const d = HB.addDays(k,-i); if (HB.itemsFor(S,d).length) return d; } return ''; };
HB.newItem = (it, src='x') => ({id:HB.uid(), subj:it.subj, title:it.title, detail:it.detail||'', min:+it.min||0, src});
HB.removeItem = (S,k,id) => { const d = HB.materialize(S,k); d.items = d.items.filter(i => i.id !== id); delete d.done[id]; delete d.memo[id]; d.del[id] = 1; };

/* ---------- 스티커 · 주간 미션 · 보상 ---------- */
HB.ANIMALS = [['🐶','강아지'],['🐱','고양이'],['🐭','생쥐'],['🐹','햄스터'],['🐰','토끼'],['🦊','여우'],['🐻','곰'],['🐼','판다'],['🐨','코알라'],['🐯','호랑이'],
  ['🦁','사자'],['🐮','소'],['🐷','돼지'],['🐸','개구리'],['🐵','원숭이'],['🐔','닭'],['🐧','펭귄'],['🐤','병아리'],['🦆','오리'],['🦉','부엉이'],
  ['🐴','말'],['🦄','유니콘'],['🐝','꿀벌'],['🐢','거북이'],['🐙','문어'],['🐬','돌고래'],['🐳','고래'],['🦒','기린'],['🐘','코끼리'],['🦔','고슴도치']];
HB.BOOKS = ['📕','📗','📘','📙','📓'];
const pick = (arr,k) => { let h = 0; for (const ch of 'st' + k) h = (h * 31 + ch.charCodeAt(0)) | 0; return arr[Math.abs(h) % arr.length]; };
HB.animalOf = k => pick(HB.ANIMALS,k);
HB.isBook = t => /책|독서/.test(t);
HB.dayComplete = (S,k) => { const st = HB.dayStats(S,k); return st.total > 0 && st.done === st.total && !(S.fun && S.fun.passes[k]); };
// 받은 스티커: 기능을 쓰기 시작한 날부터 오늘까지, 할 일을 다 끝낸 날마다 동물 1장, 책 읽기를 끝낸 날마다 책 1장
HB.stickers = S => {
  const t = HB.today(), since = (S.fun && S.fun.since) || t, star = {}, book = {};
  for (const k of Object.keys(S.days)) {
    if (k < since || k > t) continue;
    if (HB.dayComplete(S,k)) star[k] = HB.animalOf(k)[0];
    if (HB.itemsFor(S,k).some(i => HB.isBook(i.title) && HB.isDone(S,k,i.id))) book[k] = pick(HB.BOOKS,k);
  }
  return {star, book, stars:Object.keys(star).length, books:Object.keys(book).length};
};
HB.dayState = (S,k) => {
  const t = HB.today();
  if (S.fun.passes[k]) return 'pass';
  if (HB.dayComplete(S,k)) return 'ok';
  if (k < S.fun.since || (k < t && !HB.itemsFor(S,k).length)) return 'off';
  if (k < t) return 'no';
  return k === t ? 'now' : 'todo';
};
HB.weekResult = (S,mon) => {
  const st = [0,1,2,3,4].map(i => HB.dayState(S, HB.addDays(mon,i)));
  if (st.includes('no')) return {res:'fail', st};
  if (st.every(x => x === 'ok' || x === 'pass' || x === 'off')) return {res: st.includes('ok') ? 'win' : 'none', st};
  return {res:'go', st, left: st.filter(x => x === 'now' || x === 'todo').length};
};
HB.readyWeek = (S,r) => { const m = HB.mondayOf(HB.today()); return [m, HB.addDays(m,-7)].find(w => HB.weekResult(S,w).res === 'win' && !(r.got || {})[w]) || ''; };
HB.rewardInfo = (S,r,st = HB.stickers(S)) => {
  if (r.kind === 'week') {
    const m = HB.mondayOf(HB.today()), w = HB.weekResult(S,m), ready = HB.readyWeek(S,r);
    const okN = w.st.filter(x => x === 'ok').length, need = w.st.filter(x => x !== 'pass' && x !== 'off').length;
    return {icon:'🔥', cond:'주간 미션 성공 · 매주', ready:!!ready, got:false, pct: need ? okN/need : 0,
      st: ready ? '받을 수 있어요!' : (r.got||{})[m] ? '이번 주 받음 ✓' : w.res === 'fail' ? '다음 주에 다시!' : `이번 주 ${okN} / ${need}`};
  }
  const c = r.kind === 'star' ? st.stars : st.books;
  return {icon: r.kind === 'star' ? '⭐' : '📚', cond:`${r.kind === 'star' ? '동물 스티커' : '책 스티커'} ${r.n}장 모으기`,
    ready: !r.gotAt && c >= r.n, got: !!r.gotAt, pct: Math.min(1, c/r.n), st: r.gotAt ? '받음 ✓' : c >= r.n ? '받을 수 있어요!' : `${c} / ${r.n}`};
};
HB.giveReward = (S,r) => { if (r.kind === 'week') { const w = HB.readyWeek(S,r); if (w) (r.got ||= {})[w] = HB.today(); } else r.gotAt = HB.today(); delete S.fun.asked[r.id]; };
HB.MISSION_EMOJI = {pass:'⏸', off:'－', no:'❌', now:'⬜', todo:'⬜'};

HB.hwSteps = h => ({done:h.steps.filter(s => s.done).length, total:h.steps.length});
HB.ddayHtml = (due, base = HB.today()) => {
  const n = HB.diffDays(base, due);
  if (n < 0) return `<span class="dday late">${-n}일 지남</span>`;
  if (n === 0) return `<span class="dday soon">D-day</span>`;
  return `<span class="dday ${n<=1?'soon':''}">D-${n}</span>`;
};

/* ---------- 코드 (카톡으로 보내는 글 속 데이터) ---------- */
const b64u = bytes => { let s = ''; for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); };
const unb64u = str => { const s = atob(str.replace(/-/g,'+').replace(/_/g,'/')); const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };
async function pipe(bytes, stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()); }
HB.encode = async obj => {
  const raw = new TextEncoder().encode(JSON.stringify(obj));
  try { if (typeof CompressionStream === 'function') return 'HB1.' + b64u(await pipe(raw, new CompressionStream('deflate-raw'))); } catch (e) {}
  return 'HB0.' + b64u(raw);
};
// 붙여 넣은 글 어디에 있든 코드를 찾아 푼다. 줄바꿈이 끼어도 된다.
HB.decode = async text => {
  const m = String(text || '').replace(/\s+/g,'').match(/HB([01])\.([A-Za-z0-9_-]{8,})/);
  if (!m) throw new Error('nocode');
  let bytes = unb64u(m[2]);
  if (m[1] === '1') bytes = await pipe(bytes, new DecompressionStream('deflate-raw'));
  return JSON.parse(new TextDecoder().decode(bytes));
};

/* 엄마 → 아이: 이름, 과목, 지난 7일과 앞날의 할 일, 숙제, 확인 도장, 보상·패스 */
HB.momPacket = S => {
  const t = HB.today(), from = HB.addDays(t,-7);
  const days = {};
  for (const [k,d] of Object.entries(S.days)) if (k >= from) days[k] = {items:d.items, skip:d.skip||{}, del:Object.keys(d.del||{}), done:Object.keys(d.done||{}).filter(id => d.done[id])};
  const stamps = {};
  for (const k of Object.keys(S.stamps)) if (S.stamps[k] && k >= HB.addDays(t,-35)) stamps[k] = 1;
  const hwFrom = HB.addDays(t,-14);
  return {k:'mom', v:2, at:new Date().toISOString(), name:S.name, subjects:S.subjects, days, stamps,
    homework:S.homework.filter(h => !h.done || (h.doneAt||'') >= hwFrom),
    fun:{since:S.fun.since, passes:S.fun.passes, rewards:S.fun.rewards}};
};
// 아이 기기에 아직 안 보낸 변경이 있는지 볼 지문 (체크 상태와 아이가 적은 할 일은 빼고 계획만)
HB.planPrint = S => {
  const t = HB.today(), days = {};
  for (const [k,d] of Object.entries(S.days)) {
    if (k < t) continue;
    const items = d.items.filter(i => i.src !== 'k').map(i => [i.id,i.title,i.subj,i.detail,i.min].join('|'));
    const del = Object.keys(d.del||{}), skip = Object.keys(d.skip||{}).filter(id => d.skip[id]);
    if (items.length || del.length || skip.length) days[k] = [items, del, skip];
  }
  return HB.hash(JSON.stringify([S.name, S.subjects, days, Object.keys(S.stamps).filter(k => S.stamps[k]).sort(),
    S.homework.map(h => [h.id,h.subj,h.title,h.due,h.memo,h.steps.map(s => s.id+s.t)]),
    S.fun.passes, S.fun.rewards.map(r => [r.id,r.kind,r.n,r.gift,r.gotAt,r.got])]));
};
HB.applyMomPacket = (K, p) => {
  K.name = p.name || K.name || ''; K.subjects = (p.subjects && p.subjects.length) ? p.subjects : K.subjects; K.routine = {}; K.noRoutine = true;
  for (const [k,pd] of Object.entries(p.days || {})) {
    const old = K.days[k], del = new Set(pd.del || []);
    const momIds = new Set(pd.items.map(i => i.id));
    const mine = old ? old.items.filter(i => i.src === 'k' && !momIds.has(i.id) && !del.has(i.id)) : [];
    const done = {...(old && old.done)}; for (const id of pd.done || []) done[id] = true;
    K.days[k] = {items:[...pd.items.filter(i => !del.has(i.id)), ...mine], skip:pd.skip || {}, done, memo:(old && old.memo) || {}, del:(old && old.del) || {}};
  }
  const mine = new Map((K.homework || []).map(h => [h.id,h]));
  K.homework = (p.homework || []).map(h => {
    const o = mine.get(h.id); if (!o) return h;
    const stepDone = new Set(o.steps.filter(s => s.done).map(s => s.id));
    return {...h, done:h.done || o.done, doneAt:h.doneAt || o.doneAt, steps:h.steps.map(s => ({...s, done:s.done || stepDone.has(s.id)}))};
  });
  K.stamps = {...p.stamps};
  const asked = (K.fun && K.fun.asked) || {};
  K.fun = p.fun ? {since:p.fun.since, passes:p.fun.passes || {}, rewards:p.fun.rewards || [], asked} : {since:HB.today(), passes:{}, rewards:[], asked};
  for (const r of K.fun.rewards) if (!HB.rewardInfo(K,r).ready) delete asked[r.id];
  K.momAt = p.at; K.linked = true;
};

/* 아이 → 엄마: 오늘 포함 최근 14일 체크·메모·아이가 적은 할 일, 숙제 상태, 보상 받기 요청, 한마디 */
HB.kidPacket = (K, date, note) => {
  const t = HB.today(), days = {};
  for (let i = 0; i < 14; i++) {
    const k = HB.addDays(t,-i), d = K.days[k]; if (!d) continue;
    days[k] = {ids:d.items.map(x => x.id), done:Object.keys(d.done||{}).filter(id => d.done[id]), memo:d.memo || {},
      add:d.items.filter(x => x.src === 'k'), del:Object.keys(d.del || {})};
  }
  const st = HB.dayStats(K, date);
  return {k:'kid', v:2, at:new Date().toISOString(), date, note:note || '', total:st.total, doneN:st.done, days,
    asked:(K.fun && K.fun.asked) || {},
    hw:K.homework.map(h => ({id:h.id, done:!!h.done, doneAt:h.doneAt || '', steps:h.steps.filter(s => s.done).map(s => s.id)}))};
};
HB.applyKidPacket = (S, p) => {
  for (const [k,kd] of Object.entries(p.days || {})) {
    const d = HB.materialize(S,k);
    for (const it of kd.add || []) if (!d.del[it.id] && !d.items.some(x => x.id === it.id)) d.items.push({...it, src:'k'});
    for (const id of kd.del || []) if (d.items.some(x => x.id === id && x.src === 'k')) HB.removeItem(S,k,id);
    const known = new Set(kd.ids || []), done = new Set(kd.done || []);
    for (const it of d.items) if (known.has(it.id)) { if (done.has(it.id)) d.done[it.id] = true; else delete d.done[it.id]; }
    for (const [id,m] of Object.entries(kd.memo || {})) if (m) d.memo[id] = m;
  }
  for (const kh of p.hw || []) {
    const h = S.homework.find(x => x.id === kh.id); if (!h) continue;
    h.done = kh.done; h.doneAt = kh.doneAt;
    const sd = new Set(kh.steps); h.steps.forEach(s => { s.done = sd.has(s.id); });
  }
  for (const [id,at] of Object.entries(p.asked || {})) { const r = S.fun.rewards.find(x => x.id === id); if (r && HB.rewardInfo(S,r).ready) S.fun.asked[id] = at; }
  S.kidInbox = [{at:p.at, date:p.date, note:p.note, total:p.total, done:p.doneN}, ...(S.kidInbox || []).filter(x => x.at !== p.at)].slice(0,20);
};

/* 앱 주소 (설치 안내 글에 넣는다) */
HB.PAGES = 'https://gkes1211-hash.github.io/kang/study/planner/';
HB.base = () => /github\.io$|localhost|127\.0\.0\.1/.test(location.hostname) ? new URL('.', location.href.replace(/\/kid\/[^/]*$/, '/')).href : HB.PAGES;

window.HB = HB;
})();
