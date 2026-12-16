// 꼬마 탐험대 공원: 첫 화면 → 캐릭터 꾸미기 → 3D 공원(혼자 / 친구들과) 또는 선생님 화면
import { World, AREAS } from './world.js';
import { SUBJECTS, SUBJECT, STAMPS_TO_FLY, puzzlesFor, stagesFor, finalPuzzles, JOBS, JOB, jobPuzzles, raceQuestions, raceBand, raceTopicCount, RACE_TOPICS } from './content.js';
import { Race, RACE_N, RACE_PASS } from './race.js';
import { CoasterRide, COASTER_EXIT, COASTER_STATION, GIFT_SHOP, GEM_SPOT } from './coaster.js';
import { VikingRide, VIKING_EXIT, VIKING_STATION, VIKING_GEM_SPOT } from './viking.js';
import { WheelRide, WHEEL_EXIT, WHEEL_STATION, WHEEL_GEM_SPOT } from './wheel.js';
import { CarouselRide, CAROUSEL_EXIT, CAROUSEL_STATION, CAROUSEL_GEM_SPOT } from './carousel.js';
import { DropRide, DROP_EXIT, DROP_STATION, DROP_GEM_SPOT } from './drop.js';
import { BumperRide, BUMPER_EXIT, BUMPER_STATION, BUMPER_GEM_SPOT, BUMPER_SEATS } from './bumper.js';
import { GIFTS, GIFT, GIFT_CATS, cleanGift } from './gifts.js';
import { ISLANDS, islandAt } from './islands.js';
import { openPuzzle, HEARTS, QUIZ } from './puzzles.js';
import { Host, Client, EMOTES, cleanName } from './net.js';
import { randomLook, cleanLook, CATS, MAX_PETS, loadChars, charsReady, drawChar, charBox, drawThumb, drawPet, SKINS, FACES, HAIRS, TOPS, BOTTOMS, SHOES, ACCS, PART_KINDS, partPrice, partOpen, partName, shopOrder, SHOP, migrateOwned } from './chars.js';
loadChars().catch(() => {});
import { makeStore } from '../../pe/common/sound.js';
import { unlockAudio, sfx, beep, speak, speakNow, hush, sound, setSound, bgm } from './audio.js';

const $ = (id) => document.getElementById(id);
const store = makeStore('kkoma');
function hideToast() { clearTimeout(toast.t); $('toast')?.classList.remove('on'); }
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TOUCH = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
if (TOUCH) document.documentElement.classList.add('touch');
const Q = new URLSearchParams(location.search);

if ('serviceWorker' in navigator && window.isSecureContext && !Q.has('debug')) navigator.serviceWorker.register('sw.js').catch(() => {});

// ---------------- 앱 설치 (이 앱만 따로 여는 아이콘) ----------------
const installed = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone;
let installEvt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; $('install').hidden = false; });
$('install').addEventListener('click', async () => {
  if (!installEvt) return;
  installEvt.prompt();
  try { await installEvt.userChoice; } catch { /* 무시 */ }
  installEvt = null; $('install').hidden = true;
});
window.addEventListener('appinstalled', () => { $('install').hidden = true; });
const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
if (ios && !installed) $('ios-hint').hidden = false;
if (/Windows/.test(navigator.userAgent) && !installed) $('win-shortcut').hidden = false;

// ---------------- 나 ----------------
const me = { name: store.get('name', ''), grade: 0, look: null }; // 학년도 매번 새로 고른다 (0 = 아직 안 고름)
// 한 컴퓨터를 여러 아이가 번갈아 쓰므로 이름 칸은 늘 비워 두고 새로 쓰게 한다 (같은 학년·이름을 쓰면 그 아이 기록이 이어진다)
$('name').value = '';
$('name').addEventListener('input', (e) => e.target.classList.remove('need'));
$('code').value = Q.get('code') || '';
function paintGrades() { document.querySelectorAll('.grades button').forEach((b) => b.setAttribute('aria-checked', String(Number(b.dataset.grade) === me.grade))); }
document.querySelectorAll('.grades button').forEach((b) => b.addEventListener('click', () => { me.grade = Number(b.dataset.grade); document.querySelector('.grades').classList.remove('need'); paintGrades(); sfx.pop(); }));
paintGrades();
function readName() { me.name = cleanName($('name').value); if (!$('name').value.trim()) $('name').value = me.name; store.set('name', me.name); }
function show(id) { document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === id)); window.scrollTo(0, 0); }
function homeError(text) { $('home-msg').textContent = text; $('home-msg').hidden = !text; }

// ---------------- 기록 (이름+학년마다) ----------------
// keys: 모은 열쇠 수(지금까지 모두), spent: 꾸미기에 쓴 열쇠, owned: 산 꾸미기 ['top:11', 'pet:chick' …], stamps: {구역: 깬 횟수}, stars: {구역: 가장 많이 받은 별}, flights: 열기구 탄 횟수
const progKey = () => `prog2.${me.grade}.${me.name}`;
let prog = { keys: 0, spent: 0, owned: [], stamps: {}, stars: {}, flights: 0, right: 0, stage: {}, jobs: {}, pass: '', rides: {}, gems: 0, gemSpent: 0 };
function loadProg() {
  try {
    const p = JSON.parse(store.get(progKey(), '{}'));
    const keys = Math.max(0, p.keys | 0);
    const owned = Array.isArray(p.owned) ? p.owned.filter((x) => typeof x === 'string') : migrateOwned(keys);
    return { keys, spent: Math.min(keys, Math.max(0, p.spent | 0)), owned, stamps: p.stamps && typeof p.stamps === 'object' ? p.stamps : {}, stars: p.stars || {}, flights: p.flights | 0, right: p.right | 0, stage: p.stage && typeof p.stage === 'object' ? p.stage : {}, jobs: p.jobs && typeof p.jobs === 'object' ? p.jobs : {}, pass: typeof p.pass === 'string' ? p.pass : '', rides: p.rides && typeof p.rides === 'object' ? p.rides : {}, gems: Math.max(0, p.gems | 0), gemSpent: Math.max(0, p.gemSpent | 0), lost: Math.max(0, p.lost | 0) };
  } catch { return { keys: 0, spent: 0, owned: [], stamps: {}, stars: {}, flights: 0, right: 0, stage: {}, jobs: {}, pass: '', rides: {}, gems: 0, gemSpent: 0 }; }
}
const saveProg = () => store.set(progKey(), JSON.stringify(prog));
const wallet = () => Math.max(0, prog.keys - (prog.spent | 0)); // 지금 쓸 수 있는 열쇠
const gemWallet = () => Math.max(0, (prog.gems | 0) - (prog.gemSpent | 0)); // 💎 롤러코스터에서 모은 보석 (기념품 가게에서만 쓴다)
const stampList = () => SUBJECTS.filter((s) => prog.stamps[s.id] > 0).map((s) => s.id);
const jobList = () => Object.keys(prog.jobs || {}).filter((k) => prog.jobs[k]);
function loadLook() { try { const l = JSON.parse(store.get(`look.${me.name}`, 'null')); return l ? cleanLook(l, prog.owned, jobList()) : randomLook(prog.owned); } catch { return randomLook(prog.owned); } }
const saveLook = () => store.set(`look.${me.name}`, JSON.stringify(me.look));

// ============================================================
// 캐릭터 꾸미기 화면
// ============================================================
const dresser = { onDone: null, mode: 'start', r: null, view: 0 };
const VIEWS = ['front', 'sideL', 'back'];
// 미리보기: 받침대 위의 큰 캐릭터. 누르면 앞 → 옆 → 뒤로 돌려 본다
function setupPreview() {
  if (dresser.r) return;
  const canvas = $('av-canvas'); const g = canvas.getContext('2d');
  let drag = null; let moved = 0;
  canvas.addEventListener('pointerdown', (e) => { drag = e.clientX; moved = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (drag == null) return; moved += e.clientX - drag; drag = e.clientX; if (Math.abs(moved) > 40) { dresser.view = (dresser.view + (moved > 0 ? 2 : 1)) % 3; moved = 0; sfx.pop(); } });
  canvas.addEventListener('pointerup', () => { if (drag != null && Math.abs(moved) < 6) { dresser.view = (dresser.view + 1) % 3; sfx.pop(); } drag = null; });
  let t = 0; let last = performance.now();
  dresser.r = { canvas, g };
  const loop = (now) => {
    requestAnimationFrame(loop);
    if (!$('screen-avatar').classList.contains('active') || !charsReady()) return;
    t += (now - last) / 1000; last = now;
    const w = canvas.clientWidth; const h = canvas.clientHeight; const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); g.imageSmoothingEnabled = false;
    const view = VIEWS[dresser.view];
    const c = drawChar(me.look, view); if (!c) return;
    const [bx, by, bw, bh] = charBox(me.look, view) || [0, 0, c.width, c.height];
    const sc = Math.min(canvas.width * 0.8 / bw, canvas.height * 0.8 / bh);
    const dw = bw * sc; const dh = bh * sc; const bob = Math.sin(t * 2.4) * 3 * dpr;
    const pets = (me.look.pets || []).filter((id) => id !== 'none'); const hasPet = pets.length > 0;
    const cx = canvas.width / 2 - (pets.length === 1 ? dw * 0.08 : 0); const foot = canvas.height * 0.9;
    // 받침대
    const pr = Math.min(canvas.width * 0.42, dw * 0.75);
    g.fillStyle = '#b7a6e8'; g.beginPath(); g.ellipse(canvas.width / 2, foot + 8 * dpr, pr, pr * 0.24, 0, 0, 7); g.fill();
    g.fillStyle = '#e7e0ff'; g.beginPath(); g.ellipse(canvas.width / 2, foot, pr, pr * 0.24, 0, 0, 7); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 3 * dpr; g.beginPath(); g.ellipse(canvas.width / 2, foot, pr * 0.78, pr * 0.17, 0, 0, 7); g.stroke();
    g.fillStyle = 'rgba(80,60,140,0.22)'; g.beginPath(); g.ellipse(cx, foot, dw * 0.3, dh * 0.03, 0, 0, 7); g.fill();
    g.drawImage(c, bx, by, bw, bh, cx - dw / 2, foot - dh + bob * 0.4, dw, dh);
    // 같이 다니는 친구들: 오른쪽, 왼쪽, 오른쪽 앞 차례로
    g.imageSmoothingEnabled = true;
    pets.forEach((id, i) => {
      const pc = drawPet(id); if (!pc) return;
      const ph = dh * (i === 2 ? 0.3 : 0.34); const pw = ph * pc.width / pc.height;
      const px = canvas.width / 2 + [0.42, -0.5, 0.2][i] * dw; const py = foot + (i === 2 ? 0.05 * dh : 0);
      g.drawImage(pc, px - pw / 2, py - ph + 4 * dpr - Math.abs(Math.sin(t * 3 + i * 1.3)) * 8 * dpr, pw, ph);
    });
  };
  requestAnimationFrame(loop);
}
function refreshPreview() { /* 그림은 매 화면마다 다시 그린다 */ }
// 꾸미기 판: [제목 아이콘, 제목, [[종류, 이름 목록], ...]]
const PANELS = [
  ['🎨', '피부색', [['skin', SKINS]]],
  ['😊', '얼굴 표정', [['face', FACES]]],
  ['💇', '머리 스타일', [['hair', HAIRS]]],
  ['👕', '옷 상의', [['top', TOPS]]],
  ['👖', '옷 하의 & 신발', [['bot', BOTTOMS], ['shoe', SHOES]]],
  ['🧢', '모자 & 소품', [['acc', ACCS.map((a) => a[0])]]],
];
const isOn = (kind, i) => (kind === 'acc' ? me.look[ACCS[i][1]] === i : me.look[kind] === i);
function pickPart(kind, i) {
  if (kind === 'acc') { const slot = ACCS[i][1]; me.look[slot] = me.look[slot] === i ? -1 : i; } else me.look[kind] = i;
  if (kind === 'acc' && me.look[ACCS[i][1]] === i && dresser.view === 2 && ACCS[i][1] === 'eye') dresser.view = 0;
  sfx.pop(); renderDresser();
}
function renderDresser() {
  $('av-name').textContent = me.name;
  const body = $('av-body'); body.innerHTML = '';
  const ready = charsReady();
  for (const [icon, title, groups] of PANELS) {
    const panel = document.createElement('section'); panel.className = 'av-panel';
    panel.innerHTML = `<h3><i>${icon}</i>${esc(title)}</h3>`;
    const grid = document.createElement('div'); grid.className = 'partpick';
    for (const [kind, names] of groups) {
      // 처음부터 고를 수 있는 것 먼저, 그다음 열쇠로 살 것 (싼 것부터)
      (kind === 'skin' ? names.map((_, i) => i) : shopOrder(kind)).forEach((i) => {
        const nm = names[i];
        const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', String(isOn(kind, i))); b.setAttribute('aria-label', nm); b.title = nm;
        const locked = kind !== 'skin' && !partOpen(kind, i, prog.owned); const price = kind !== 'skin' ? partPrice(kind, i) : 0;
        const th = ready ? drawThumb(kind, i, me.look) : null;
        if (th) { const c = document.createElement('canvas'); c.width = th.width; c.height = th.height; c.getContext('2d').drawImage(th, 0, 0); b.append(c); } else b.textContent = nm;
        if (locked) { b.classList.add('locked'); b.dataset.need = `🗝️${price}`; b.title = `열쇠 ${price}개로 살 수 있어요`; } else if (price) b.classList.add('bought');
        b.addEventListener('click', () => {
          if (locked) { askBuy(kind, i, price); return; }
          pickPart(kind, i);
        });
        grid.append(b);
      });
    }
    panel.append(grid); body.append(panel);
  }
  // 같이 다니는 친구 · 직업 배지
  for (const [title, key, list] of [[`🐾 같이 다니는 친구 (${MAX_PETS}마리까지 함께 다녀요)`, 'pet', CATS.pet], ['🏢 직업 배지 (직업 체험관에서 체험하면 열려요)', 'job', CATS.job]]) {
    const panel = document.createElement('section'); panel.className = 'av-panel wide';
    panel.innerHTML = `<h3>${esc(title)}</h3>`;
    const row = document.createElement('div'); row.className = 'chips';
    list.forEach(([id, label, need]) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = label;
      const pc = key === 'pet' && drawPet(id);
      if (pc) { const cv = document.createElement('canvas'); cv.width = pc.width; cv.height = pc.height; cv.getContext('2d').drawImage(pc, 0, 0); cv.className = 'pet-ico'; b.textContent = label.split(' ').slice(1).join(' '); b.prepend(cv); }
      const jobNeed = typeof need === 'string' ? JOB[need.slice(4)] : null;
      const locked = jobNeed ? !prog.jobs?.[jobNeed.id] : !partOpen('pet', id, prog.owned);
      if (jobNeed || need > 0) b.classList.add('special');
      if (locked) { b.classList.add('locked'); b.dataset.need = jobNeed ? '🔒🏢' : `🗝️${need}`; b.title = jobNeed ? `직업 체험관에서 ${jobNeed.name} 체험을 하면 열려요` : `열쇠 ${need}개로 살 수 있어요`; }
      b.setAttribute('aria-pressed', String(key === 'pet' ? (id === 'none' ? !(me.look.pets || []).length : (me.look.pets || []).includes(id)) : me.look[key] === id));
      b.addEventListener('click', () => {
        if (locked && !jobNeed) { askBuy('pet', id, need); return; }
        if (locked) { sfx.fail(); flashKeys(`🔒 생활 섬 🏢 직업 체험관에서 ${jobNeed.emoji} ${jobNeed.name} 미션을 해내면 "${label}"이(가) 열려요!`); return; }
        if (key === 'pet') { togglePet(id); return; }
        me.look[key] = id; sfx.pop(); renderDresser();
      });
      row.append(b);
    });
    panel.append(row); body.append(panel);
  }
  const left = SHOP.filter((x) => !prog.owned.includes(`${x.kind}:${x.id}`)).length;
  $('av-keys').innerHTML = `🗝️ 가진 열쇠 <b>${wallet()}</b>개 <small>(지금까지 모은 열쇠 ${prog.keys}개)</small><br>${left ? '🛍️ 🗝️ 표시가 있는 것을 누르면 열쇠로 살 수 있어요.' : '🎉 꾸미기와 친구를 모두 샀어요!'}`;
}
// 열쇠로 사기: 그림과 값을 보여 주고, 가진 열쇠가 넉넉하면 산다
function askBuy(kind, id, price) {
  const name = partName(kind, id); const have = wallet();
  if (have < price) {
    sfx.fail();
    modal(`<div class="m-emoji">🗝️</div><h2>열쇠가 ${price - have}개 더 필요해요</h2><div class="unlock-list"><span class="unlock-char"><canvas id="buy-pic"></canvas>${esc(name)} · 🗝️ ${price}개</span></div><p>가진 열쇠 <b>${have}</b>개. 건물에서 보물 상자 문제를 풀면 열쇠를 얻어요!</p>`, [['알겠어요', null, 'ok']]);
  } else {
    sfx.pop();
    modal(`<div class="m-emoji">🛍️</div><h2>열쇠 ${price}개로 살까요?</h2><div class="unlock-list"><span class="unlock-char"><canvas id="buy-pic"></canvas>${esc(name)} · 🗝️ ${price}개</span></div><p>가진 열쇠 <b>${have}</b>개 → 산 뒤에는 <b>${have - price}</b>개</p>`,
      [['🗝️ 살래요!', () => {
        if (wallet() < price || prog.owned.includes(`${kind}:${id}`)) return;
        prog.spent = (prog.spent | 0) + price; prog.owned.push(`${kind}:${id}`); saveProg();
        if (kind === 'pet') addPet(id); else if (kind === 'acc') me.look[ACCS[id][1]] = id; else me.look[kind] = id;
        sfx.win(); speak(`${name}을 샀어요!`); if (world) refreshHud(); renderDresser();
      }, 'ok'], ['다음에', null, 'ghost']]);
  }
  const cv = document.getElementById('buy-pic'); const th = kind === 'pet' ? drawPet(id) : drawThumb(kind, id, me.look);
  if (cv && th) { cv.width = th.width; cv.height = th.height; cv.getContext('2d').drawImage(th, 0, 0); }
}
// 같이 다니는 친구: 누르면 데려가고, 다시 누르면 집에 두고 와요 (MAX_PETS 마리까지)
function setPets(list) { me.look.pets = list.slice(0, MAX_PETS); me.look.pet = me.look.pets[0] || 'none'; }
function addPet(id) { const l = (me.look.pets || []).filter((x) => x !== id); if (l.length >= MAX_PETS) l.shift(); setPets([...l, id]); }
function togglePet(id) {
  const l = me.look.pets || [];
  if (id === 'none') setPets([]);
  else if (l.includes(id)) setPets(l.filter((x) => x !== id));
  else if (l.length >= MAX_PETS) { sfx.fail(); flashKeys(`🐾 친구는 ${MAX_PETS}마리까지 데려갈 수 있어요. 데려가는 친구를 한 번 더 누르면 집에 두고 와요.`); return; }
  else setPets([...l, id]);
  sfx.pop(); renderDresser();
}
function flashKeys(text) { const k = $('av-keys'); const old = k.innerHTML; k.innerHTML = text; k.style.background = '#ffe0d9'; setTimeout(() => { k.style.background = ''; renderDresser(); void old; }, 2200); }
$('av-random').addEventListener('click', () => { me.look = { ...randomLook(prog.owned), gift: me.look?.gift }; sfx.good(3); renderDresser(); refreshPreview(); });
$('av-back').addEventListener('click', () => { if (dresser.mode === 'edit') { show('screen-game'); world?.resize(); } else show('screen-home'); });
$('av-go').addEventListener('click', () => { unlockAudio(); me.look = cleanLook(me.look, prog.owned, jobList()); saveLook(); const f = dresser.onDone; dresser.onDone = null; f?.(); });
function openDresser(mode, onDone) {
  dresser.mode = mode; dresser.onDone = onDone;
  $('av-go').textContent = mode === 'edit' ? '✔ 이대로 할래요!' : '✔ 공원으로 출발!';
  $('av-back').textContent = mode === 'edit' ? '◀ 그냥 돌아가기' : '◀ 뒤로';
  if (!me.look) me.look = loadLook();
  show('screen-avatar');
  setupPreview();
  renderDresser();
  if (!charsReady()) loadChars().then(() => { if ($('screen-avatar').classList.contains('active')) renderDresser(); }).catch(() => {});
  refreshPreview();
}

// ============================================================
// 3D 공원
// ============================================================
let world = null;
let mode = 'solo'; // solo | online | teacher
let client = null;
let host = null;
const zones = {}; // subj -> {puzzles, solved[], wrong, hints, taken}
let final = null; // 열기구: {puzzles, solved[], digits[], code, done}

function ensureWorld() {
  if (!world) world = new World($('world'), { onInteract: interact, onPrompt: prompt, onArea: areaChanged, onGfxLost: () => modal(`
    <div class="m-emoji">🖥️</div><h2>3D 화면을 그릴 힘이 모자라요</h2>
    <p>이 기기의 그래픽 메모리가 부족해서 마을이 보이지 않아요.<br>① 다른 탭(특히 꼬마 탐험대가 두 개 열려 있으면 하나)과 다른 앱을 닫고<br>② 아래 버튼을 눌러 주세요. 모은 열쇠와 도장은 그대로 있어요.</p>`, [['🔄 다시 불러오기', () => { try { sessionStorage.removeItem('kkoma.lost'); } catch { /* 무시 */ } location.reload(); }, 'ok']]) });
  world.onZoom = (z) => store.set('zoom', z.toFixed(2));
  let cardsT = 0;
  world.onOverview = (on, v) => {
    const b = $('overview'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
    $('stamps').hidden = on;
    // 섬 전체 → "돌아가기"(내 캐릭터 쪽으로), 섬 하나 → "전체"(섬 전체로)
    const toAll = v !== 'all';
    b.querySelector('small').textContent = toAll ? '전체' : '돌아가기'; b.title = toAll ? '섬 전체 보기' : '내 캐릭터 쪽으로 돌아가기';
    // 섬 전체: 처음 한 번만 안내 글을 먼저 보여 주고, 글이 사라지면 건물 이름 카드를 띄운다 (다음부터는 바로)
    clearTimeout(cardsT); showIsleCards(false);
    if (guideState) return; // 토리 대장 안내가 화면을 움직이는 중에는 카드·안내 글을 띄우지 않는다
    if (v === 'all') {
      const tipKey = `ovtip.${me.name}`;
      if (store.get(tipKey, '')) showIsleCards(true);
      else {
        store.set(tipKey, '1');
        toast('🗺️ 가고 싶은 건물 이름을 누르면 바로 가요! 섬 이름을 누르면 그 섬을 크게 볼 수 있어요.', 2800);
        cardsT = setTimeout(() => { if (world.view === 'all') showIsleCards(true); }, 3000);
      }
    }
    else if (on) toast('🏠 가고 싶은 건물을 누르면 그 건물 앞으로 바로 가요. 🗺️ 전체를 누르면 다른 섬도 볼 수 있어요.', 4200);
  };
  // 놀이기구·점프 소리
  world.onRideBeat = (k) => {
    if (k === 'jump') beep(520, 0.12, 'sine', 0.12), beep(780, 0.1, 'sine', 0.1, 0.06);
    else if (k === 'tramp') beep(330, 0.1, 'sine', 0.12), beep(660, 0.14, 'sine', 0.1, 0.05);
    else if (k === 'top') [523, 659, 784].forEach((f, i) => beep(f, 0.12, 'triangle', 0.12, i * 0.09));
    else if (k === 'dig') beep(180 + Math.random() * 60, 0.08, 'triangle', 0.1);
    else if (k === 'splash') { beep(1400 + Math.random() * 500, 0.05, 'sine', 0.05); beep(900 + Math.random() * 300, 0.06, 'sine', 0.05, 0.05); }
    else if (k === 'slide') [880, 784, 698, 622, 554, 494].forEach((f, i) => beep(f, 0.09, 'triangle', 0.1, i * 0.07));
  };
  world.onQuick = (subj) => { const s2 = SUBJECT[subj]; toast(s2 ? `✨ ${s2.emoji} ${s2.name} 앞에 왔어요! 문으로 들어가 봐요.` : '✨ 열기구 언덕에 왔어요!', 3000); sfx.pop?.(); };
  if (!world.minimap) {
    const mm = $('minimap'); world.minimap = mm;
    mm.addEventListener('pointerdown', (e) => { e.stopPropagation(); const r = mm.getBoundingClientRect(); world.mapTap((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
  }
  return world;
}
function areaName(a) {
  if (a === 'plaza') return '🏡 마을';
  if (a === 'balloon') return '🎈 열기구 탈출장';
  const s = SUBJECT[AREAS[a]?.subj];
  return s ? `${s.emoji} ${s.name}` : a;
}
// ---------------- 섬 전체 보기: 섬마다 건물 이름 카드 ----------------
// 3D 이름표는 멀리서 작아지거나 겹치니, 화면 위·아래·왼쪽·오른쪽에 섬 방향대로 늘 같은 크기로 읽히는 카드를 놓는다.
function showIsleCards(on) {
  const host = $('isle-cards');
  if (!on) { host.hidden = true; host.innerHTML = ''; return; }
  host.innerHTML = '';
  for (const isl of ISLANDS) {
    const card = document.createElement('div'); card.className = `isle-card isle-${isl.id}`; card.style.setProperty('--c', isl.color || '#c98a52'); card.dataset.isl = isl.id;
    const t = document.createElement('button'); t.type = 'button'; t.className = 'isle-title';
    t.textContent = isl.id === 'hub' ? '⛲ 분수 광장' : `${isl.emoji} ${isl.name}`;
    if (isl.id !== 'hub') { t.title = `${isl.name} 크게 보기`; t.addEventListener('click', () => { sfx.pop(); world.setView(isl.id); }); }
    else t.addEventListener('click', () => { sfx.pop(); world.setView('normal'); });
    const list = document.createElement('div'); list.className = 'isle-blds';
    const items = isl.id === 'hub' ? [{ id: 'balloon', emoji: '🎈', name: '열기구 탈출장' }] : isl.id === 'fun' ? Object.entries(RIDES).map(([id, r]) => ({ id, emoji: r.emoji, name: r.name })) : SUBJECTS.filter((s) => s.island === isl.id);
    for (const s of items) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'isle-bld';
      const done = prog.stamps[s.id] > 0;
      b.innerHTML = `<i>${s.emoji}</i><span>${esc(s.name)}</span>${done ? '<em>✅</em>' : ''}`;
      b.title = `${s.name} 앞으로 바로 가기`;
      b.addEventListener('click', () => { sfx.pop(); if (RIDES[s.id]) { const r = RIDES[s.id]; world.goTo('plaza', r.exit); toast(`${r.emoji} ${r.name} 타는 곳에 왔어요!`, 2600); } else world.quickTravel(s.id); });
      list.append(b);
    }
    card.append(t, list); host.append(card);
  }
  host.hidden = false;
}
function areaChanged(a) { $('where').textContent = `${areaName(a)} · ${me.grade}학년`; $('minimap').hidden = a !== 'plaza'; $('overview').hidden = a !== 'plaza'; sendState(true); }
$('jump').addEventListener('pointerdown', (e) => { e.preventDefault(); unlockAudio(); if (!world) return; if (world.riding) world.stopRide(true); else world.jump(); });
function prompt(it) {
  const b = $('act');
  if (!it || world.paused) { b.hidden = true; return; }
  b.hidden = false; b.textContent = it.label; b.onclick = () => interact(it);
}
// 친구 소식: 문제를 푸는 중이든 꾸미는 중이든 어느 화면에서나 맨 위에 차곡차곡 보인다 (덮어쓰지 않는다)
function cheer(html, ms = 4200) {
  const box = $('cheers'); const el = document.createElement('div'); el.className = 'cheer'; el.innerHTML = html;
  box.append(el); while (box.children.length > 3) box.firstChild.remove();
  requestAnimationFrame(() => el.classList.add('on'));
  setTimeout(() => { el.classList.remove('on'); setTimeout(() => el.remove(), 400); }, ms);
  beep(988, 0.08, 'triangle', 0.08); beep(1319, 0.12, 'triangle', 0.08, 0.08);
}
function toast(text, ms = 2800) {
  const t = $('toast'); t.textContent = text; t.classList.add('on');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), ms);
}
function refreshHud() {
  const n = stampList().length;
  $('keys').textContent = `🗝️ ${wallet()}`;
  $('gems').textContent = `💎 ${gemWallet()}`; $('gems').hidden = !(prog.gems > 0);
  $('stamps').innerHTML = SUBJECTS.map((s) => `<span class="${prog.stamps[s.id] ? 'got' : ''}" title="${s.name}">${s.emoji}</span>`).join('');
  SUBJECTS.forEach((s) => world.setGateStamp(s.id, prog.stamps[s.id] > 0, prog.stamps[s.id] | 0));
  world.setBalloonOpen(n >= STAMPS_TO_FLY, n);
  world.setPlayerKeys(prog.keys, prog.flights);
}

function startGame(how) {
  mode = how;
  ensureWorld();
  world.spectate(null);
  $('world-wrap').append($('world'));
  for (const k of Object.keys(zones)) delete zones[k];
  final = null;
  SUBJECTS.forEach((s) => resetZoneView(s.id));
  for (let i = 0; i < 4; i++) world.setStation('balloon', i, { solved: false });
  world.landBalloon();
  world.setPlayer(me.name, me.look, prog.keys, prog.flights);
  world.goTo('plaza');
  refreshHud();
  show('screen-game');
  world.resize();
  $('net').hidden = how !== 'online';
  if (TOUCH) $('help').textContent = '👆 꾹 누르고 있으면 손가락 쪽으로 걸어가요. 쓱 밀면 지도를 둘러봐요. 톡 누르면 그곳으로 가거나 문·상자를 열어요. 왼쪽 아래 조이스틱도 돼요. ⤴️ 버튼으로 점프!';
  $('help').classList.remove('gone');
  setTimeout(() => $('help').classList.add('gone'), 9000);
  world.addGuide(GUIDE_LOOK, '🧭 토리 대장');
  world.setZoom(Number(store.get('zoom', '1')) || 1);
  bgm.wanted = true;
  if (sound.music) bgm.start();
  paintSettings();
  if (store.get(`guided.${me.name}`, '') !== 'yes') setTimeout(() => runGuide(true), 600);
  else {
    speak(`${me.name}, 꼬마 탐험대 공원에 온 걸 환영해요! 가고 싶은 건물을 골라 봐요.`);
    // 처음 화면은 섬 전체 보기: 섬마다 건물 이름을 한눈에 보고 고른다
    setTimeout(() => world.setView('all'), 300);
  }
}

// ---------------- 안내하는 탐험대장 토리 ----------------
const GUIDE_LOOK = { v: 4, skin: 1, face: 0, hair: 0, top: 0, bot: 0, shoe: 0, hat: 0, pin: -1, eye: -1, neck: -1, back: 7, hand: -1, pet: 'none', job: 'none' }; // 야구모자 탐험대장
// 장마다: [토리 얼굴, 토리가 하는 말, 뒤 화면(섬 보기), 카드 내용 HTML]
// go 가 있으면 누를 수 있는 칸: 누르면 안내를 닫고 그곳으로 바로 간다
const gbB = (emoji, name, sub, c, go = '') => go
  ? `<button type="button" class="gb-b go" data-go="${go}" style="--bc:${c}"><i>${emoji}</i><div><b>${esc(name)}</b><small>${sub}</small></div><em>👉</em></button>`
  : `<div class="gb-b" style="--bc:${c}"><i>${emoji}</i><div><b>${esc(name)}</b><small>${sub}</small></div></div>`;
const gbIsle = (id, where) => { const isl = ISLANDS.find((i) => i.id === id); return `<div class="gb-h" style="--c:${isl.color || '#c98a52'}"><b>${isl.emoji} ${isl.name}</b><span>${where} · 👆 칸을 누르면 바로 가요</span></div>`; };
const gbSubs = (id) => `<div class="gb-grid">${SUBJECTS.filter((s) => s.island === id).map((s) => gbB(s.emoji, s.name, `${s.short} · ${s.host} ${s.hostName}`, s.color, s.id)).join('')}</div>`;
function guidePages() {
  const n = (id) => SUBJECTS.filter((s) => s.island === id).length;
  const move = TOUCH ? '꾹 누르고 있으면 손가락 쪽으로 걸어가요 · 쓱 밀면 지도를 둘러봐요' : '방향키로 움직이거나 마우스를 꾹 누르고 있으면 그쪽으로 걸어가요 · 쓱 끌면 지도를 둘러봐요';
  const isles = ISLANDS.filter((i) => i.id !== 'hub');
  return [
    ['👋', `안녕, ${me.name}! 나는 꼬마 탐험대의 대장 토리야. 섬마을을 한 바퀴 같이 둘러볼까? 다 아는 친구는 건너뛰고 시작을 눌러도 돼!`, 'all',
      `<div class="gb-h" style="--c:#e09b3d"><b>🏝️ 꼬마 탐험대 섬마을</b><span>섬 ${ISLANDS.length}개 · 건물 ${SUBJECTS.length}개 · 놀이기구 ${Object.keys(RIDES).length}개</span></div>
      <div class="gb-grid">${isles.map((i) => gbB(i.emoji, i.name, i.id === 'fun' ? '열쇠로 놀이기구 타기' : SUBJECTS.filter((s) => s.island === i.id).map((s) => s.short).join('·'), i.color, `page:${i.id}`)).join('')}${gbB('⛲', '분수 광장', '한가운데 · 🎈 열기구 언덕', '#a0724a', 'balloon')}</div>
      <div class="gb-steps">👆 섬을 누르면 그 섬 안내로 넘어가요 · 이렇게 놀아요: <em>🏠 건물에 들어가기</em>→<em>🎁 보물 상자 퀴즈 3개</em>→<em>🗝️ 열쇠 받기</em>→<em>📒 도장 쾅!</em></div>`],
    ['🗺️', '여기는 섬마을 한가운데 분수 광장이야. 나무다리를 건너면 다른 섬으로 갈 수 있어. 길을 모르겠으면 오른쪽 아래 전체 단추를 눌러 봐!', 'normal',
      `<div class="gb-h" style="--c:#a0724a"><b>⛲ 분수 광장</b><span>모든 다리가 여기서 시작해요</span></div>
      <div class="gb-grid">${gbB('🚶', '걸어가기', move, '#7bd65b')}${gbB('⤴️', '점프', TOUCH ? '⤴️ 점프 단추' : '스페이스바 또는 ⤴️ 점프 단추', '#48b4e8')}${gbB('🗺️', '전체 보기', '건물 이름을 누르면 바로 가요', '#ffd23f')}${gbB('🧭', '토리 대장', '광장에서 나를 누르면 이 안내를 다시 봐요', '#e09b3d')}${gbB('📒', '탐험 수첩', '모은 도장을 볼 수 있어요', '#ff8a7a')}${gbB('👕', '꾸미기', '옷과 모습을 바꿔요', '#b06cf0')}</div>`],
    ['📚', `공부 섬에는 교과 건물이 ${n('study')}개 있어. 건물마다 동물 선생님이 기다리고 있어. 보물 상자 퀴즈 3개를 풀면 열쇠를 받아! 대충 막 누르면 하트가 깨지니까 천천히 읽어 봐!`, 'study',
      `${gbIsle('study', '분수 광장에서 위쪽 다리를 건너요')}${gbSubs('study')}
      <div class="gb-steps">💡 건물에 다시 들어가면 <em>새 문제</em>가 나와요. ${me.grade ? `${me.grade}학년 문제로 준비했어요!` : '내 학년 문제로 준비했어요!'}</div>
      <div class="gb-steps">🧡 퀴즈에는 <em>조심 하트 ${HEARTS}개</em>! 막 누르다 틀리면 하나씩 깨지고, 다 깨지면 <em>🗝️ 열쇠 1개</em>가 날아가요 · 모르면 <em>💡 힌트</em>를 보면 하트가 안 깨져요</div>`],
    ['🎨', `놀이 섬에서는 노래하고, 색칠하고, 몸을 움직이며 놀아! 놀이터에서 그네와 미끄럼틀도 탈 수 있어.`, 'play',
      `${gbIsle('play', '분수 광장에서 왼쪽 다리를 건너요')}${gbSubs('play')}
      <div class="gb-steps">🛝 <em>놀이터</em>에서 그네·미끄럼틀·시소를 눌러 타 봐요 · 🏟️ 꼬마 체육관은 <em>카메라</em> 앞에서 몸으로 놀아요</div>`],
    ['🏘️', '생활 섬에서는 안전, 돈 쓰기, 마음, 직업을 배워. 두근두근 직업 체험관에서는 되고 싶은 직업 옷도 입어 볼 수 있어!', 'life',
      `${gbIsle('life', '분수 광장에서 오른쪽 다리를 건너요')}${gbSubs('life')}`],
    ['💻', '코딩 섬에서는 명령 블록으로 로봇과 거북이를 움직여. 내가 만든 순서대로 척척 움직이는 걸 볼 수 있어!', 'coding',
      `${gbIsle('coding', '분수 광장에서 아래쪽 다리를 건너요')}${gbSubs('coding')}
      <div class="gb-steps">🧱 <em>순서</em> · <em>반복</em> · <em>조건</em>을 블록으로 익혀요 · 새 건물도 곧 생겨요!</div>`],
    ['🎡', '놀이동산 섬은 모은 열쇠 1개로 놀이기구를 하나 탈 수 있어. 타는 동안 반짝이는 보석을 눌러 모아 봐!', 'fun',
      `${gbIsle('fun', '생활 섬 위쪽 무지개다리를 건너요')}
      <div class="gb-grid">${Object.entries(RIDES).map(([id, r]) => gbB(r.emoji, r.name, `💎 ${r.spot}`, '#ff7ac8', id)).join('')}${gbB('🛍️', '기념품 가게', '보석으로 꾸미기 사기', '#9b6cf0', 'shop')}</div>
      <div class="gb-steps">🎟️ 매표소에서 <em>자유이용권 (열쇠 ${PASS_PRICE}개)</em>을 사면 그날 하루 마음껏 타요${gameMode() === 'online' ? ' · 🧑‍🤝‍🧑 친구랑 같이 타기도 돼요' : ''}</div>`],
    ['🎈', `도장을 ${STAMPS_TO_FLY}개 모으면 분수 광장 옆 언덕의 열기구를 타고 하늘로 날아갈 수 있어. 자, 이제 출발하자!`, 'normal',
      `<div class="gb-h" style="--c:#ff6b8b"><b>🎈 마지막 모험</b><span>열쇠와 도장을 모아 봐요</span></div>
      <div class="gb-grid">${gbB('🗝️', '열쇠', '놀이기구 타기 · 꾸미기 열기', '#ffd23f')}${gbB('📒', '도장', `${STAMPS_TO_FLY}개 모으면 열기구 출발`, '#ff8a7a')}${gbB('🎈', '열기구 탈출장', '분수 광장 옆 언덕', '#ff6b8b', 'balloon')}${gbB('👕', '특별한 꾸미기', '날개·왕관이 열쇠로 열려요', '#b06cf0')}${gbB('💎', '보석', '기념품 가게에서 써요', '#38a6ff')}${gbB('🧭', '모르겠으면?', '언제든 토리 대장에게 와요', '#e09b3d')}</div>`],
  ];
}
let guideState = null;
function runGuide(first = false, start = 0) {
  if (!world || guideState) return;
  if (world.external || coaster) return; // 놀이기구를 타는 중에는 열지 않는다
  const pages = guidePages();
  guideState = { i: Math.max(0, Math.min(pages.length - 1, start)), pages, first, view0: world.view };
  world.paused = true; prompt(null); world.keysDown.clear();
  world.guideTalk(true);
  $('settings').hidden = true; $('emotes').hidden = true; hideToast();
  $('guide').hidden = false;
  document.querySelector('.zoom').hidden = true;
  showGuideLine();
}
function showGuideLine() {
  const g = guideState; if (!g) return;
  const [face, text, view, body] = g.pages[g.i];
  $('guide').querySelector('.g-face span').textContent = face;
  $('g-body').innerHTML = body;
  $('g-step').textContent = `${g.i + 1} / ${g.pages.length}`;
  $('g-dots').innerHTML = g.pages.map((pg, k) => `<button type="button" class="${k === g.i ? 'on' : ''}" data-k="${k}" aria-label="${k + 1}장" title="${pg[0]}"></button>`).join('');
  $('g-prev').hidden = g.i === 0;
  $('g-next').textContent = g.i === g.pages.length - 1 ? '출발! 🚀' : '다음 ▶';
  if (world.view !== view) world.setView(view); // 뒤 화면이 그 섬으로 날아간다
  // 자막: 한 글자씩
  // 말풍선 크기는 처음부터 다 쓴 크기로 잡아 둔다 (글자가 나오면서 카드가 들썩이지 않게)
  const p = $('g-text'); p.style.minHeight = ''; p.textContent = text; p.style.minHeight = `${p.offsetHeight}px`; p.textContent = '';
  clearInterval(g.typer);
  let k = 0;
  g.typer = setInterval(() => { k += 2; p.textContent = text.slice(0, k); if (k >= text.length) clearInterval(g.typer); }, 30);
  speak(text);
  sfx.pop();
}
function endGuide(going = false) {
  const g = guideState; if (!g) return;
  clearInterval(g.typer);
  guideState = null;
  hush();
  $('guide').hidden = true;
  document.querySelector('.zoom').hidden = false;
  world.guideTalk(false);
  world.paused = false; prompt(world.near);
  store.set(`guided.${me.name}`, 'yes');
  store.set(`ovtip.${me.name}`, '1'); // 섬 전체 보기 안내도 들은 셈
  // 처음: 섬 전체 보기에서 가고 싶은 건물 고르기 · 다시 보기: 원래 보던 화면으로
  world.setView(going ? 'normal' : g.first ? 'all' : g.view0 === 'all' ? 'all' : 'normal');
}
const guideGo = (d) => { const g = guideState; if (!g) return; if (g.i + d < 0) return; if (g.i + d >= g.pages.length) { endGuide(); return; } g.i += d; showGuideLine(); };
$('g-next').addEventListener('click', () => guideGo(1));
$('g-prev').addEventListener('click', () => guideGo(-1));
$('g-dots').addEventListener('click', (e) => { const k = e.target.closest('[data-k]')?.dataset.k; const g = guideState; if (g && k != null) { g.i = +k; showGuideLine(); } });
// 칸 누르기: 섬 → 그 섬 안내 장으로 · 건물·놀이기구 → 안내를 닫고 그곳으로 바로
$('g-body').addEventListener('click', (e) => {
  const go = e.target.closest('[data-go]')?.dataset.go; const g = guideState; if (!go || !g) return;
  if (go.startsWith('page:')) { const k = g.pages.findIndex((pg) => pg[2] === go.slice(5)); if (k >= 0) { g.i = k; showGuideLine(); } return; }
  endGuide(true); sfx.pop();
  if (go === 'shop') goShop();
  else if (RIDES[go]) { const r = RIDES[go]; world.goTo('plaza', r.exit); toast(`${r.emoji} ${r.name} 타는 곳에 왔어요!`, 2600); }
  else world.quickTravel(go);
});
// 🧭 언제든 열기: 지금 있는 섬의 장부터 보여 준다
$('guide-btn').addEventListener('click', () => {
  if (!world || world.area !== 'plaza') { runGuide(false); return; }
  const isl = islandAt(world.pos.x, world.pos.z, 0.1)?.id;
  const k = isl && isl !== 'hub' ? guidePages().findIndex((pg) => pg[2] === isl) : 0;
  runGuide(false, Math.max(0, k));
});
$('g-skip').addEventListener('click', endGuide);
$('g-voice').addEventListener('click', () => { const g = guideState; if (g) speakNow(g.pages[g.i][1]); });
addEventListener('keydown', (e) => {
  if (!guideState) return;
  const d = { ArrowRight: 1, Enter: 1, ' ': 1, ArrowLeft: -1 }[e.key];
  if (d) { e.preventDefault(); e.stopPropagation(); guideGo(d); } else if (e.key === 'Escape') { e.preventDefault(); endGuide(); }
}, true);
$('guide-again').addEventListener('click', () => { $('settings').hidden = true; runGuide(false); });

// ---------------- 소리·화면 크기 설정 ----------------
function paintSettings() {
  document.querySelectorAll('#settings [data-sound]').forEach((b) => b.classList.toggle('on', !!sound[b.dataset.sound]));
  $('set-btn').textContent = sound.music || sound.sfx || sound.voice ? '⚙️' : '🔇';
}
document.querySelectorAll('#settings [data-sound]').forEach((b) => b.addEventListener('click', () => {
  unlockAudio();
  const k = b.dataset.sound;
  setSound(k, !sound[k]);
  paintSettings();
  if (k === 'sfx' && sound.sfx) sfx.good(3);
  if (k === 'voice' && sound.voice) speak('목소리 안내를 켰어요.');
}));
$('set-btn').addEventListener('click', () => { $('settings').hidden = !$('settings').hidden; $('emotes').hidden = true; paintSettings(); });
const zoomBy = (f) => { if (!world) return; world.setZoom(world.zoom * f); sfx.pop(); };
// 🗺️ 마을 전체 보기 (한 번 더 누르면 내 캐릭터 쪽으로 돌아와요)
$('overview').addEventListener('click', () => { if (!world) return; world.setView(world.view === 'all' ? 'normal' : 'all'); sfx.pop(); });
$('zoom-in').addEventListener('click', () => zoomBy(1 / 1.2));
$('zoom-out').addEventListener('click', () => zoomBy(1.2));
document.querySelectorAll('[data-zoom]').forEach((b) => b.addEventListener('click', () => zoomBy(b.dataset.zoom === 'in' ? 1 / 1.2 : 1.2)));
function resetZoneView(subj) {
  const area = `zone:${subj}`;
  for (let i = 0; i < 3; i++) world.setStation(area, i, { solved: false });
  world.setKeyVisible(area, false);
}

// ⛲ 분수 동전: 소원 쪽지 하나
const WISHES = ['오늘은 문제를 술술 풀 거예요! ✨', '친구에게 좋은 일이 생길 거예요! 🤝', '열쇠를 쏙쏙 찾을 거예요! 🗝️', '오늘 웃을 일이 가득할 거예요! 😄', '용기 있게 도전하면 다 잘 될 거예요! 💪', '꿈이 무럭무럭 자랄 거예요! 🌱', '오늘의 행운 색은 노랑이에요! 💛', '맛있는 간식이 기다리고 있을지도! 🍪'];
function tossCoin() {
  world.tossCoin(); beep(1320, 0.08, 'triangle', 0.1); beep(1760, 0.1, 'triangle', 0.1, 0.08);
  setTimeout(() => { beep(300, 0.15, 'sine', 0.12); toast(`🪙 퐁당! ${WISHES[Math.floor(Math.random() * WISHES.length)]}`, 3200); }, 850);
}
// ---------------- 🏁 퀴즈 레이싱 경주장 ----------------
let race = null;
function startRace() {
  if (race || !world) return;
  world.goTo('zone:race');
  world.paused = true; prompt(null);
  $('screen-game').classList.add('racing');
  // 지난번에 고른 탈 것·퀴즈를 기억해 둔다
  const topics = RACE_TOPICS.map((t) => ({ ...t, name: t.id === 'idiom' && me.grade <= 2 ? '속담' : t.name, n: raceTopicCount(me.grade, t.id) }));
  race = new Race(world, {
    getQuestions: (topic) => raceQuestions(me.grade, topic), topics, band: raceBand(me.grade), grade: me.grade, look: me.look, host: $('screen-game'), sfx, beep, speak, onEnd: endRace, together: mode === 'online',
    kart: store.get(`race.kart.${me.name}`, 'kart'), topic: store.get(`race.topic.${me.name}`, 'all'),
    onPick: (k, t) => { store.set(`race.kart.${me.name}`, k); store.set(`race.topic.${me.name}`, t); },
    hello: `${SUBJECT.race.host} ${SUBJECT.race.hostName}: "${SUBJECT.race.hello}"`, // 고르기 창 위에 보여 준다 (떠 있는 말풍선은 창과 겹친다)
  });
  world.external = race;
  speak(SUBJECT.race.hello);
}
// 경주 화면을 정리한다. toPlaza 이면 마을(경주장 문 앞)으로 나간다
function leaveRace(toPlaza = true) {
  if (race) { world.external = null; race.dispose(); race = null; }
  $('screen-game').classList.remove('racing');
  world.paused = false;
  if (toPlaza) world.goTo('plaza', world.plazaSpotFor('race'));
}
const raceAgain = () => { leaveRace(false); startRace(); };
// 경주가 끝나도 경주장에 그대로 있고, 결과·열쇠를 본 뒤 "한 판 더" 또는 "마을로"를 고른다
const RACE_NEXT = [['🏁 한 판 더 달리기', raceAgain, 'ok'], ['🏡 마을로 나가기', () => leaveRace(true), 'ghost']];
function endRace(res) {
  if (!race) return;
  if (res.quit) { leaveRace(true); toast('🏁 경주를 그만뒀어요. 언제든 다시 도전해 봐요!'); return; }
  for (let i = 0; i < res.right; i++) sendEv({ kind: 'solve' });
  for (let i = 0; i < res.wrong; i++) sendEv({ kind: 'wrong' });
  const learned = res.missed.length ? `<h3 class="book-h">📒 오늘 새로 배운 것</h3><ul class="race-learn">${res.missed.map((q) => `<li><b>${esc(q.a)}</b>${q.ex ? ` · ${esc(q.ex)}` : ''}</li>`).join('')}</ul>` : '<p>🎯 하나도 안 틀렸어요! 퍼펙트!</p>';
  const head = `<p class="m-stars">✅ ${res.right} / ${RACE_N} · ⏱ ${Math.floor(res.time / 60)}분 ${res.time % 60}초</p>${res.mates.length ? `<p>🏎️ 함께 달린 친구: <b>${res.mates.map(esc).join(', ')}</b></p>` : ''}`;
  if (res.pass) {
    // 8개 모두 = 별 3, 6~7개 = 별 2, 5개 = 별 1 (takeKey 의 별 셈법에 맞춘다)
    zones.race = { taken: false, solved: [true, true, true], wrong: res.right === RACE_N ? 0 : 3, hints: res.right <= RACE_PASS ? 2 : 0 };
    sfx.win();
    modal(`<div class="m-emoji">🏁</div><h2>완주! ${res.right}문제를 맞혔어요!</h2>${head}${learned}`, [['🗝️ 열쇠 받기!', () => takeKey('race', RACE_NEXT), 'ok']]);
  } else {
    sfx.fail();
    const why = res.right + (RACE_N - res.right - res.wrong) < RACE_PASS ? `${RACE_PASS}문제를 맞히면 열쇠를 받아요.` : '';
    modal(`<div class="m-emoji">💪</div><h2>아쉬워요! 다시 달려 볼까요?</h2>${head}<p>${why}</p>${learned}`, [['🔄 다시 달리기', raceAgain, 'ok'], ['🏡 마을로 나가기', () => leaveRace(true), 'ghost']]);
  }
}
function interact(it) {
  if (!world || world.paused || world.frozen || world.flying) return;
  unlockAudio();
  switch (it.kind) {
    case 'door': return it.data.subj === 'race' ? startRace() : enterZone(it.data.subj);
    case 'exit': { const subj = AREAS[world.area]?.subj; return world.goTo('plaza', subj ? world.plazaSpotFor(subj) : { x: -6, z: -33 }); }
    case 'station': return openStation(it.data.area, it.data.index);
    case 'key': return takeKey(AREAS[it.data.area].subj);
    case 'roofdoor': return enterBalloon();
    case 'gate': return openGate();
    case 'guide': return runGuide(false);
    case 'ride': sfx.pop?.(); return world.ride(it.data);
    case 'unride': return world.stopRide();
    case 'coin': return tossCoin();
    case 'coaster': return askRide('coaster');
    case 'viking': return askRide('viking');
    case 'wheel': return askRide('wheel');
    case 'bumper': return askRide('bumper');
    case 'carousel': return askRide('carousel');
    case 'drop': return askRide('drop');
    case 'ticket': return openTicket();
    case 'giftshop': return openShop();
    default: return null;
  }
}

// ---------------- 🎡 놀이동산: 놀이기구는 탈 때마다 열쇠 1개, 자유이용권(열쇠 20개)이면 오늘 하루 무료 ----------------
const PASS_PRICE = 20;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const hasPass = () => prog.pass === today();
let coaster = null; // 지금 타고 있는 놀이기구 (롤러코스터·바이킹)
let rideKind = 'coaster';
// 🎡 놀이기구 표 (새 놀이기구가 생기면 여기에 더한다)
const RIDES = {
  coaster: {
    emoji: '🎢', name: '번개 롤러코스터', unit: '열차', spot: GEM_SPOT, Cls: CoasterRide, built: () => world.coasterBuilt, station: COASTER_STATION, exit: COASTER_EXIT,
    desc: '딸깍딸깍 오르막 → 뚝 떨어지기 → 360° 돌기 → 🐫 낙타 언덕 → 🌀 회오리 → 🌊 바다 한 바퀴 → 🌙 별 터널 → 💎 보석 동굴 → 첨벙! (씽씽 약 50초 · 살살 약 1분 10초)',
    gemHow: '동굴에서 반짝이는 보석을 눌러 모아요.', slow: '뒤에서 따라가며 천천히 보여 줘요.',
    stat: (r) => `🚀 가장 빠를 때 <b>${r.maxV}km/h</b> · ⬆️ 가장 높이 <b>${r.maxH}m</b>`,
  },
  viking: {
    emoji: '🏴‍☠️', name: '해적선 바이킹', unit: '해적선', spot: VIKING_GEM_SPOT, Cls: VikingRide, built: () => world.vikingBuilt, station: VIKING_STATION, exit: VIKING_EXIT,
    desc: '출렁~ 출렁~ 점점 높이! 해적선이 하늘 꼭대기까지 왔다 갔다 해요. (약 45초)',
    gemHow: '배 끝이 하늘 꼭대기로 올라갈 때 나타나는 보석을 눌러 모아요.', slow: '옆에서 보며 조금만 흔들어요.',
    stat: (r) => `↕️ 가장 크게 <b>${r.maxA}°</b> · ⬆️ 가장 높이 <b>${r.maxH}m</b>`,
  },
  wheel: {
    emoji: '🎡', name: '무지개 관람차', unit: '관람차', spot: WHEEL_GEM_SPOT, Cls: WheelRide, built: () => world.wheelBuilt, station: WHEEL_STATION, exit: WHEEL_EXIT,
    desc: '천천히 빙~ 한 바퀴! 꼭대기에서 잠깐 멈춰 놀이동산과 섬들을 내려다봐요. (약 55초)',
    gemHow: '올라갈 때·꼭대기·내려갈 때 곤돌라 앞에 떠오르는 보석을 눌러 모아요.',
    modes: { fast: '🔭 내 눈으로 보기', slow: '🎥 밖에서 보기' },
    note: '🔭 내 눈으로 보기는 곤돌라 안에서 화면을 끌어 둘러봐요. 🎥 밖에서 보기는 곤돌라를 따라가며 보여 줘요.',
    stat: (r) => `⬆️ 가장 높이 <b>${r.maxH}m</b> · 🎡 한 바퀴`,
  },
  bumper: {
    emoji: '🚗', name: '범퍼카', unit: '범퍼카', seats: BUMPER_SEATS, spot: BUMPER_GEM_SPOT, Cls: BumperRide, built: () => world.bumperBuilt, station: BUMPER_STATION, exit: BUMPER_EXIT,
    desc: '부릉부릉! 범퍼카를 직접 운전해서 친구 차·동물 친구 차와 쿵! 부딪혀요. (1분)',
    gemHow: '바닥에 반짝 나타나는 보석 위로 차를 몰고 달려가서 주워요.',
    modes: { fast: '🎮 뒤에서 운전', slow: '🗺️ 위에서 운전' },
    note: '🎮 뒤에서 운전: 조이스틱 ⬆️ 앞으로 · ⬇️ 뒤로 · ⬅️➡️ 핸들. 🗺️ 위에서 운전: 가고 싶은 쪽으로 조이스틱을 밀면 돼서 더 쉬워요.',
    stat: (r) => `💥 쿵! <b>${r.bumps}번</b> · 🚀 가장 빠를 때 <b>${r.maxV}km/h</b>`,
  },
  carousel: {
    emoji: '🎠', name: '꿈나라 회전목마', unit: '회전목마', spot: CAROUSEL_GEM_SPOT, Cls: CarouselRide, built: () => world.carouselBuilt, station: CAROUSEL_STATION, exit: CAROUSEL_EXIT,
    desc: '오르골 노래에 맞춰 빙글빙글~ 말이 오르락내리락하며 달려요. 무섭지 않아서 누구나 탈 수 있어요! (약 45초)',
    gemHow: '말을 타고 돌다가 앞에 나타나는 금빛 고리 속 보석을 지나갈 때 눌러 모아요.',
    modes: { fast: '🐴 말 타고 보기', slow: '🎥 밖에서 보기' },
    note: '🐴 말 타고 보기는 말 위에서 화면을 끌어 둘러봐요. 🎥 밖에서 보기는 빙글빙글 도는 회전목마를 밖에서 봐서 어지럽지 않아요.',
    stat: (r) => `🔄 <b>${r.laps}바퀴</b> 돌았어요 · 🐴 히힝!`,
  },
  drop: {
    emoji: '🗼', name: '구름 자이로드롭', unit: '자이로드롭', spot: DROP_GEM_SPOT, Cls: DropRide, built: () => world.dropBuilt, station: DROP_STATION, exit: DROP_EXIT,
    desc: '빙글빙글 돌면서 구름 위 꼭대기까지 올라가요. 두근두근… 그리고 슝~ 떨어져요! (약 30초)',
    gemHow: '올라갈 때와 꼭대기에서 의자 앞 구름 속에 나타나는 보석을 눌러 모아요.',
    modes: { fast: '⚡ 꼭대기에서 슝!', slow: '🐢 중간에서 살살' },
    note: '⚡ 꼭대기에서 슝!은 가장 높이 올라가서 의자에 앉아 내 눈으로 봐요. 🐢 중간에서 살살은 반만 올라가 천천히 떨어지고, 밖에서 보여 줘서 덜 무서워요.',
    stat: (r) => `⬆️ 가장 높이 <b>${r.maxH}m</b> · ⬇️ 가장 빠를 때 <b>${r.maxV}km/h</b>`,
  },
};
const MODES = { fast: '⚡ 씽씽 모드', slow: '🐢 살살 모드' };
const modeName = (R, m) => (R.modes || MODES)[m] || m;
const rideOf = (k) => RIDES[k] || RIDES.coaster;
function openTicket() {
  sfx.pop?.();
  if (hasPass()) { modal('<div class="m-emoji">🎟️</div><h2>오늘은 자유이용권이 있어요!</h2><p>오늘 하루 놀이기구를 열쇠 없이 마음껏 탈 수 있어요.</p>', [['신난다!', null, 'ok']]); return; }
  const w = wallet();
  modal(`<div class="m-emoji">🎟️</div><h2>놀이동산 매표소</h2>
    <p>놀이기구는 한 번 탈 때마다 <b>🗝️ 열쇠 1개</b>예요.</p>
    <p><b>자유이용권</b>은 🗝️ 열쇠 ${PASS_PRICE}개! 오늘 하루 모든 놀이기구를 열쇠 없이 마음껏 타요.</p>
    <p>🗝️ 가진 열쇠: <b>${w}</b>개</p>`,
  w >= PASS_PRICE ? [[`🎟️ 자유이용권 사기 (🗝️ ${PASS_PRICE})`, () => { prog.spent = (prog.spent | 0) + PASS_PRICE; prog.pass = today(); saveProg(); refreshHud(); sfx.win?.(); toast('🎟️ 자유이용권을 샀어요! 오늘 하루 마음껏 타요!', 3200); }, 'ok'], ['다음에 살래요', null, 'ghost']]
    : [[`열쇠가 ${PASS_PRICE - w}개 더 있어야 해요`, null, 'ok']]);
}
function askRide(kind) {
  if (coaster || world.external) return;
  const R = rideOf(kind);
  sfx.pop?.();
  const free = hasPass(); const w = wallet();
  if (!free && w < 1) { modal('<div class="m-emoji">🗝️</div><h2>열쇠가 없어요!</h2><p>건물에 들어가 보물 상자 문제를 풀고 열쇠를 모아 오면 탈 수 있어요.</p>', [['열쇠 모으러 갈래요', null, 'ok']]); return; }
  const cost = free ? '🎟️ 자유이용권' : '🗝️ 1';
  const g = openTrain(kind);
  const joinBtn = g ? [[`🧑‍🤝‍🧑 ${g.name} ${R.unit}에 같이 타기 (${modeName(R, g.mode)} · ${cost})`, () => joinTrain(g.lead), 'ok']] : [];
  modal(`<div class="m-emoji">${R.emoji}</div><h2>${R.name}</h2>${g ? `<p class="gem-bonus">🧑‍🤝‍🧑 ${esc(g.name)} 친구가 ${R.unit}에서 기다리고 있어요! (${g.riders.length}/${seatsOf(kind)}명)</p>` : ''}
    <p>${R.desc}</p>
    <p class="gem-tip">💎 <b>${R.spot}</b>에 보석이 있어요! ${R.gemHow} (3개 다 잡으면 +1)</p>
    <p>${free ? '오늘은 자유이용권으로 <b>무료</b>!' : `한 번 타는 데 <b>🗝️ 열쇠 1개</b> (가진 열쇠 ${w}개)`}</p>
    <p class="m-small">${R.note || `어지러운 게 무섭다면 🐢 살살 모드로 타요. ${R.slow}`}</p>`,
  [...joinBtn, [`${modeName(R, 'fast')} (${cost})`, () => startRide(kind, 'fast'), g ? 'ghost' : 'ok'], [`${modeName(R, 'slow')} (${cost})`, () => startRide(kind, 'slow'), g ? 'ghost' : 'ok'], ['다음에 탈래요', null, 'ghost']]);
}

// ---------------- 💎 놀이동산 섬에 처음 오면 보석 모으기를 한 번 알려 준다 ----------------
let funTipShown = false;
setInterval(() => {
  if (funTipShown || !world || world.external || world.paused || world.area !== 'plaza' || !$('screen-game').classList.contains('active')) return;
  if (!$('modal').hidden || !$('puzzle').hidden) return;
  if (islandAt(world.pos.x, world.pos.z, 0.08)?.id !== 'fun') return;
  funTipShown = true; sfx.win?.();
  modal(`<div class="m-emoji">🎡</div><h2>놀이동산 섬에 왔어요!</h2>
    <p>놀이기구를 타는 동안 <b>💎 반짝이는 보석</b>이 나타나요. 놓치지 말고 <b>눌러서</b> 모아요!</p>
    <ul class="gem-list">${Object.values(RIDES).map((r) => `<li>${r.emoji} <b>${r.name}</b> → 💎 <b>${r.spot}</b>에 보석 3개 (다 잡으면 +1)</li>`).join('')}</ul>
    <p>모은 보석으로 <b>💎 기념품 가게</b>에서 특별한 꾸미기를 살 수 있어요.</p>`, [['알겠어요! 💎', null, 'ok']]);
  speak('놀이동산 섬에 왔어요! 놀이기구를 타는 동안 반짝이는 보석을 눌러서 모아요!');
}, 600);

// ---------------- 🧑‍🤝‍🧑 같이 타기 (같이 놀기에서만): 먼저 탄 친구가 10초 기다리는 동안 근처 친구가 함께 탄다 ----------------
const TRAIN_SEATS = 8; const TRAIN_WAIT = 10;
const seatsOf = (kind) => rideOf(kind).seats || TRAIN_SEATS; // 놀이기구마다 같이 탈 수 있는 사람 수
const trains = new Map(); // 먼저 탄 친구 아이디 → { lead, name, ride, mode, riders: [아이디…], until(ms), gone }
const crewOf = (lead) => ({ list: () => trains.get(lead)?.riders || [lead], me: myId, getAv: (id) => world.remotes.get(id)?.av || null });
function openTrain(kind) {
  const now = performance.now();
  for (const g of trains.values()) if (!g.gone && g.ride === kind && g.until > now && g.lead !== myId && g.riders.length < seatsOf(kind)) return g;
  return null;
}
function payRide() {
  if (hasPass()) return true;
  if (wallet() < 1) return false;
  prog.spent = (prog.spent | 0) + 1; return true;
}
function joinTrain(lead) {
  const g = trains.get(lead); const R = rideOf(g?.ride);
  if (coaster || !g || !R.built() || g.gone || g.riders.length >= seatsOf(g.ride)) { toast(`${R.emoji} ${R.unit}이 벌써 출발했어요. 다음에 같이 타요!`, 2600); return; }
  if (!payRide()) { toast('🗝️ 열쇠가 있어야 탈 수 있어요.', 2400); return; }
  hideInvite();
  client?.send({ t: 'cst', op: 'join', lead });
  beginRide(g.ride, g.mode, { crew: crewOf(lead), hold: true, leadName: g.name });
}
function beginRide(kind, mode, extra = {}) {
  const R = rideOf(kind); rideKind = kind;
  prog.rides[kind] = (prog.rides[kind] | 0) + 1; saveProg(); refreshHud();
  world.paused = true; prompt(null);
  $('screen-game').classList.add('racing');
  bgm.duck?.(0.25);
  coaster = new R.Cls(world, R.built(), { mode, onEnd: endRide, ...extra });
  world.external = coaster;
}
// 친구 알림: 그 놀이기구 근처에서 놀고 있는 친구에게만
function nearStation(kind) { const st = rideOf(kind).station; return world && world.area === 'plaza' && !world.external && Math.hypot(world.pos.x - st.x, world.pos.z - st.z) < 32; }
function showInvite(g) {
  const el = $('cst-invite'); const R = rideOf(g.ride);
  if (!el || !nearStation(g.ride) || !$('modal').hidden || !$('puzzle').hidden) return;
  el.dataset.lead = g.lead; el.hidden = false; sfx.pop?.();
  const tick = () => {
    const left = Math.ceil((g.until - performance.now()) / 1000);
    if (g.gone || left <= 0 || el.dataset.lead !== g.lead || coaster) { if (el.dataset.lead === g.lead) hideInvite(); return; }
    el.querySelector('.ci-t').textContent = `${R.emoji} ${g.name} 친구가 ${R.name} 출발 ${left}초 전! (${g.riders.length}/${seatsOf(g.ride)}명)`;
    clearTimeout(showInvite.t); showInvite.t = setTimeout(tick, 250);
  };
  tick();
}
function hideInvite() { const el = $('cst-invite'); if (el) { el.hidden = true; el.dataset.lead = ''; } clearTimeout(showInvite.t); }
$('cst-invite')?.querySelector('.ci-join').addEventListener('click', () => { const lead = $('cst-invite').dataset.lead; if (lead) joinTrain(lead); });
$('cst-invite')?.querySelector('.ci-no').addEventListener('click', hideInvite);
function onTrainMsg(m) {
  const now = performance.now();
  if (m.op === 'open') {
    trains.set(m.id, { lead: m.id, name: m.name, ride: RIDES[m.ride] ? m.ride : 'coaster', mode: m.mode, riders: [m.id], until: now + m.left * 1000, gone: false });
    if (m.id !== myId) showInvite(trains.get(m.id));
  } else if (m.op === 'join') {
    const g = trains.get(m.lead); if (g && !g.riders.includes(m.id) && g.riders.length < seatsOf(g.ride)) g.riders.push(m.id);
    if (g && m.lead === myId && m.id !== myId) toast(`🧑‍🤝‍🧑 ${m.name} 친구가 같이 타요!`, 1800);
  } else if (m.op === 'go' || m.op === 'leave') {
    const g = trains.get(m.id); if (g) g.gone = true;
    if (coaster && coaster.hold && coaster.crew && trains.get(m.id) && coaster.crew.list()[0] === m.id) coaster.depart(); // 먼저 탄 친구가 출발(또는 내림) → 나도 출발
    if ($('cst-invite')?.dataset.lead === m.id) hideInvite();
    setTimeout(() => { if (trains.get(m.id) === g) trains.delete(m.id); }, 120000);
  }
}
function startRide(kind, mode) {
  if (coaster || !rideOf(kind).built()) return;
  if (!payRide()) return;
  // 같이 놀기: 10초 동안 친구를 기다린다 (바로 출발 단추로 혼자 출발할 수도 있다)
  if (gameMode() === 'online' && myId) {
    trains.set(myId, { lead: myId, name: me.name, ride: kind, mode, riders: [myId], until: performance.now() + TRAIN_WAIT * 1000, gone: false });
    client?.send({ t: 'cst', op: 'open', ride: kind, mode, left: TRAIN_WAIT });
    beginRide(kind, mode, { crew: crewOf(myId), waitFor: TRAIN_WAIT, onDepart: () => { const g = trains.get(myId); if (g) g.gone = true; client?.send({ t: 'cst', op: 'go' }); } });
    return;
  }
  beginRide(kind, mode);
}
function gameMode() { return mode; }
function leaveRide() {
  if (coaster?.phase === 'board' && coaster.onDepart) { const g = trains.get(myId); if (g) g.gone = true; client?.send({ t: 'cst', op: 'leave' }); }
  if (coaster) { world.external = null; coaster.dispose(); coaster = null; }
  $('screen-game').classList.remove('racing');
  bgm.duck?.(1);
  world.paused = false;
  world.goTo('plaza', rideOf(rideKind).exit);
}
function endRide(res) {
  const mode = coaster?.mode || 'fast'; const kind = rideKind; const R = rideOf(kind);
  leaveRide();
  const bonus = !res.early && res.gems === 3 ? 1 : 0; const got = (res.gems | 0) + bonus;
  if (got) { prog.gems = (prog.gems | 0) + got; saveProg(); refreshHud(); }
  if (res.early) { toast(got ? `${R.emoji} ${R.name}에서 내렸어요. 💎 보석 ${got}개는 챙겼어요!` : `${R.emoji} ${R.name}에서 내렸어요.`, 2600); return; }
  const again = hasPass() ? '🔄 한 번 더 (🎟️ 무료)' : `🔄 한 번 더 (🗝️ 1 · 가진 열쇠 ${wallet()})`;
  const photo = res.photo ? `<img class="cst-photo" src="${res.photo}" alt="${R.name} 기념사진">` : '';
  modal(`<div class="m-emoji">${R.emoji}</div><h2>${R.name} 완주!</h2>${photo}
    <p>${R.stat(res)} · 💎 보석 <b>${res.gems}/3</b></p>
    ${bonus ? '<p class="gem-bonus">💎 3/3 완벽해요! 보너스 +1 → 보석 4개 받았어요!</p>' : got ? `<p>💎 보석 ${got}개를 받았어요!</p>` : ''}
    <p class="m-small">💎 가진 보석 ${gemWallet()}개 · 놀이동산 기념품 가게에서 꾸미기를 살 수 있어요.</p>
    <p class="m-small">지금까지 ${prog.rides[kind]}번 탔어요.</p>`,
  [...(res.photo ? [['📸 사진 저장', () => { const a = document.createElement('a'); a.href = res.photo; a.download = `${R.name.replace(/ /g, '')}-${me.name}.jpg`; a.click(); }, 'ghost']] : []),
    ...(hasPass() || wallet() >= 1 ? [[again, () => startRide(kind, mode), 'ok']] : []), ['🛍️ 기념품 가게 가기', goShop, 'ghost'], ['🚶 내리기', null, 'ghost']]);
}

// ---------------- 💎 기념품 가게: 보석으로만 사는 꾸미기. 칸(머리 위·발자국…)마다 하나씩 켠다 ----------------
let shopCat = 'head';
function goShop() { world.goTo('plaza', { x: GIFT_SHOP.x, z: GIFT_SHOP.z + 3.6 }); openShop(); }
function setGift(cat, id) {
  const g = { ...(me.look.gift || {}) };
  if (id) g[cat] = id; else delete g[cat];
  me.look.gift = cleanGift(g, prog.owned);
  saveLook();
  world.setPlayer(me.name, me.look, prog.keys, prog.flights);
  sendEv({ kind: 'look', look: me.look });
}
function openShop(cat = shopCat) {
  shopCat = cat; sfx.pop?.();
  const w = gemWallet(); const on = me.look.gift || {};
  const tabs = GIFT_CATS.map((c) => `<button type="button" class="gs-tab" data-cat="${c.id}" aria-pressed="${c.id === cat}">${c.emoji} ${c.name}</button>`).join('');
  const cards = GIFTS.filter((g) => g.cat === cat).map((g) => {
    const own = prog.owned.includes(`gift:${g.id}`); const isOn = on[g.cat] === g.id;
    const btn = !own ? (w >= g.price ? `<button type="button" class="ok" data-buy="${g.id}">💎 ${g.price} 사기</button>` : `<button type="button" class="ghost" disabled>💎 ${g.price - w}개 더 모아요</button>`)
      : isOn ? `<button type="button" class="ghost" data-off="${g.id}">✅ 쓰는 중 · 끄기</button>` : `<button type="button" class="ok" data-on="${g.id}">켜기</button>`;
    return `<div class="gs-card${isOn ? ' on' : ''}"><div class="gs-ic">${g.emoji}</div><b>${g.name}</b><p>${g.desc}</p><span class="gs-price">💎 ${g.price}</span>${btn}</div>`;
  }).join('');
  modal(`<div class="m-emoji">💎</div><h2>놀이동산 기념품 가게</h2>
    <p>놀이기구에서 모은 보석으로 사요. 칸마다 하나씩 켤 수 있고, 친구 화면에도 보여요!</p>
    <p class="gs-have">💎 가진 보석 <b>${w}</b>개</p>
    <div class="gs-tabs">${tabs}</div><div class="gs-grid">${cards}</div>
    <p class="m-small">보석은 🎢 롤러코스터 💎 ${GEM_SPOT}, 🏴‍☠️ 바이킹 💎 ${VIKING_GEM_SPOT}, 🎡 관람차 💎 ${WHEEL_GEM_SPOT}, 🚗 범퍼카 💎 ${BUMPER_GEM_SPOT}, 🎠 회전목마 💎 ${CAROUSEL_GEM_SPOT}, 🗼 자이로드롭 💎 ${DROP_GEM_SPOT}에서 모아요. 3개를 다 잡으면 보너스 +1!</p>`, [['닫기', null, 'ghost']]);
  const m = $('modal');
  m.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => openShop(b.dataset.cat)));
  m.querySelectorAll('[data-buy]').forEach((b) => b.addEventListener('click', () => {
    const g = GIFT[b.dataset.buy]; if (!g || gemWallet() < g.price || prog.owned.includes(`gift:${g.id}`)) return;
    prog.gemSpent = (prog.gemSpent | 0) + g.price; prog.owned.push(`gift:${g.id}`); saveProg(); refreshHud();
    setGift(g.cat, g.id); sfx.win?.(); speak(`${g.name}을 샀어요!`); toast(`${g.emoji} ${g.name}을(를) 샀어요! 바로 켜 두었어요.`, 2800);
    openShop(g.cat);
  }));
  m.querySelectorAll('[data-on]').forEach((b) => b.addEventListener('click', () => { const g = GIFT[b.dataset.on]; setGift(g.cat, g.id); openShop(g.cat); }));
  m.querySelectorAll('[data-off]').forEach((b) => b.addEventListener('click', () => { const g = GIFT[b.dataset.off]; setGift(g.cat, null); openShop(g.cat); }));
}

// 🏢 직업 체험관: 문 앞에서 직업 카드를 고른다
function pickJob(onPick) {
  sfx.pop?.();
  modal(`
    <div class="m-emoji">🃏</div>
    <h2>오늘은 어떤 직업을 해 볼까?</h2>
    <p>카드를 고르면 그 직업 미션 3개가 나와요. 해내면 그 직업 배지가 열려요!</p>
    <div class="job-grid">${JOBS.map((j) => `<button type="button" class="job-card${prog.jobs?.[j.id] ? ' done' : ''}" data-job="${j.id}" style="--c:${j.color}"><i>${j.emoji}</i>${esc(j.name)}${prog.jobs?.[j.id] ? '<small>✅ 배지 열림</small>' : ''}</button>`).join('')}</div>
  `, [['나중에 할래요', null, 'ghost']]);
  $('modal').querySelectorAll('.job-card').forEach((b) => b.addEventListener('click', () => { $('modal').hidden = true; $('modal').innerHTML = ''; if (world) world.paused = false; onPick(b.dataset.job); }));
}
// 🧩 단계 고르기 판: 깬 단계 + 다음 단계까지 열려 있다 (엔트리 미션처럼)
function pickStage(subj, onPick) {
  const names = stagesFor(subj, me.grade);
  const done = prog.stage[subj] | 0; const all = done >= names.length;
  sfx.pop?.();
  modal(`
    <div class="m-emoji">${SUBJECT[subj].emoji}</div>
    <h2>몇 단계를 해 볼까?</h2>
    <p>단계를 깨면 다음 단계가 열려요. 깬 단계는 언제든 다시 할 수 있어요!</p>
    <div class="stage-grid${names.length === 3 ? ' three' : ''}" style="--c:${SUBJECT[subj].color}">${names.map((n, i) => {
      const open = all || i <= done; const clear = all || i < done; const next = !all && i === done;
      const [num, ...rest] = n.split(' ');
      return `<button type="button" class="stage-card${clear ? ' done' : ''}${next ? ' next' : ''}" data-stage="${i}"${open ? '' : ' disabled'}><b>${esc(num)}</b>${esc(rest.join(' '))}<small>${clear ? '✅ 깼어요' : next ? '⭐ 도전!' : '🔒 잠겨 있어요'}</small></button>`;
    }).join('')}</div>
  `, [['나중에 할래요', null, 'ghost']]);
  $('modal').querySelectorAll('.stage-card:not([disabled])').forEach((b) => b.addEventListener('click', () => { $('modal').hidden = true; $('modal').innerHTML = ''; if (world) world.paused = false; onPick(Number(b.dataset.stage)); }));
}
function enterZone(subj, jobId = null, stagePick = null) {
  const area = `zone:${subj}`;
  let z = zones[subj];
  if (subj === 'job' && (!z || z.taken) && !jobId) { pickJob((j) => enterZone('job', j)); return; }
  // 단계가 있는 블록놀이터는 새로 시작할 때(아직 상자를 하나도 안 열었을 때) 단계를 고른다
  if (stagePick == null && stagesFor(subj, me.grade) && (!z || z.taken || !z.solved.some(Boolean))) { pickStage(subj, (st) => enterZone(subj, null, st)); return; }
  // 다 풀고 열쇠까지 받은 구역은 다시 들어오면 새 문제
  if (!z || z.taken || stagePick != null) {
    const stage = stagePick ?? (prog.stage[subj] | 0);
    const puzzles = subj === 'job' ? jobPuzzles(jobId, me.grade) : puzzlesFor(subj, me.grade, stage);
    // 🧡 조심 하트는 새 문제를 시작할 때만 5개로 채운다 (들락날락해도 그대로)
    z = zones[subj] = { puzzles, solved: [false, false, false], wrong: 0, hints: 0, taken: false, stage, job: jobId, hearts: HEARTS, fresh: true };
    resetZoneView(subj);
  }
  world.goTo(area);
  const heartsOn = z.puzzles.some((p) => QUIZ.has(p.type || 'choice')); // 하트가 붙는 퀴즈가 있는 방만
  if (heartsOn && z.fresh) {
    // 방에 들어오면 먼저 하트 규칙을 알려 주고, 그다음 선생님 인사
    z.fresh = false;
    const say = `조심 하트 ${HEARTS}개를 줄게요! 대충 막 누르다 틀리면 하트가 하나씩 깨지고, 다 깨지면 열쇠 1개가 날아가요. 문제를 천천히 읽고 열심히 풀어 봐요!`;
    modal(`<div class="m-emoji">${'🧡'.repeat(HEARTS)}</div><h2>조심 하트 ${HEARTS}개!</h2>
      <p>대충 막 누르다 <b>틀리면 하트가 하나씩 깨져요.</b><br>하트가 <b>다 깨지면 🗝️ 열쇠 1개</b>가 날아가요!</p>
      <p>📖 문제를 천천히 읽고 열심히 풀어 봐요.<br>💡 정말 모르겠으면 힌트를 봐요. 힌트를 본 뒤에는 틀려도 하트가 안 깨져요.</p>`,
    [['알겠어요! 열심히 풀게요 💪', () => greetZone(subj, z, true), 'ok']]);
    speak(say);
    return;
  }
  z.fresh = false;
  greetZone(subj, z, heartsOn);
}

function greetZone(subj, z, heartsOn) {
  const area = `zone:${subj}`;
  const s = SUBJECT[subj];
  const times = prog.stamps[subj] | 0;
  if (subj === 'job') {
    const j = JOB[z.job];
    world.setBoardText(area, `오늘의 직업: ${j.emoji} ${j.name} · 미션 3개를 해내면 직업 배지! · ${me.grade}학년`);
    toast(`${s.host} ${s.hostName}: "${j.say} 미션 상자 3개를 열어 봐!"`, 5200); speak(`${j.say}`);
    return;
  }
  const sn = stagesFor(subj, me.grade);
  if (sn) world.setBoardText(area, `${sn[(z.stage | 0) % sn.length].length > 16 ? sn[(z.stage | 0) % sn.length].split(' ')[0] : sn[(z.stage | 0) % sn.length]} · 상자 3개를 열면 다음 단계! · ${me.grade}학년`);
  else if (s.stages) world.setBoardText(area, `스테이지 ${(z.stage | 0) + 1} · 상자 3개를 열면 다음 스테이지! · ${me.grade}학년`);
  else world.setBoardText(area, times ? `도장 ✅ · 또 깨면 열쇠 하나 더! · ${me.grade}학년` : `보물 상자 3개를 열면 열쇠! · ${me.grade}학년`);
  toast(`${s.host} ${s.hostName}: "${s.hello}"${heartsOn ? ` · 🧡 하트 ${z.hearts}개 남았어요` : ''}`, 5200);
  speak(s.hello);
}

// 🧡 조심 하트: 막 눌러서 맞히는 걸 막는다. 힌트 없이 틀리면 하나씩 깨지고, 다 깨지면 열쇠 1개가 날아간다
function heartWrong(z, { counted }) {
  sendEv({ kind: 'wrong' });
  if (!z || !counted) return { hearts: z ? z.hearts : HEARTS, note: z && !counted ? '💡 힌트를 봤으니 하트는 괜찮아요!' : '' };
  z.hearts -= 1;
  if (z.hearts > 0) return { hearts: z.hearts, note: z.hearts <= 2 ? `⚠️ 조심! 하트가 ${z.hearts}개 남았어요. 다 깨지면 열쇠가 날아가요!` : '' };
  z.hearts = HEARTS;
  if (wallet() > 0) {
    prog.spent = (prog.spent | 0) + 1; prog.lost = (prog.lost | 0) + 1;
    saveProg(); refreshHud(); sendEv({ kind: 'lost' });
    return { hearts: HEARTS, lost: true, note: '💔 하트가 다 깨져서 🗝️ 열쇠 1개가 날아갔어요! 하트는 다시 5개. 이번엔 천천히 읽어 봐요.' };
  }
  return { hearts: HEARTS, lost: true, noKey: true, note: '💔 하트가 다 깨졌어요! 열쇠가 없어서 이번엔 봐줄게요. 하트는 다시 5개. 천천히 읽어 봐요.' };
}

function openPz(pz, { title, color, onSolved, zone = null }) {
  world.paused = true;
  prompt(null);
  world.keysDown.clear();
  bgm.duck(['melody', 'listen'].includes(pz.type) || (pz.type === 'match' && pz.speakLeft) ? 0.05 : 0.35);
  openPuzzle($('puzzle'), pz, {
    title, color, grade: me.grade, voice: sound.voice, look: me.look,
    onSolved: (st) => { bgm.duck(1); world.paused = false; prompt(world.near); onSolved(st); },
    onWrong: (info) => heartWrong(zone, info || {}),
    hearts: zone ? zone.hearts : null,
    onClose: () => { bgm.duck(1); world.paused = false; prompt(world.near); },
  });
  $('puzzle').querySelector('.pz-icon[aria-label="힌트 보기"]')?.addEventListener('click', () => sendEv({ kind: 'hint' }));
}

function openStation(area, i) {
  if (area === 'balloon') return openFinalStation(i);
  const subj = AREAS[area].subj;
  const z = zones[subj];
  if (!z) return null;
  if (z.solved[i]) { toast('✅ 이미 연 상자예요. 다른 상자를 열어 봐요!'); return null; }
  const s = SUBJECT[subj];
  return openPz(z.puzzles[i], {
    title: `${s.emoji} ${s.name} · ${i + 1}번 보물 상자`, color: s.color, zone: z,
    onSolved: (st) => {
      z.solved[i] = true; z.wrong += st.wrong; z.hints += st.hints;
      prog.right += 1; saveProg();
      world.setStation(area, i, { solved: true });
      const p = world.stationPos(area, i); if (p) world.celebrate(p.x, p.z);
      sendEv({ kind: 'solve', subj });
      const left = z.solved.filter((x) => !x).length;
      if (left) toast(`🎁 상자가 열렸어요! 남은 상자 ${left}개`);
      else { world.setKeyVisible(area, true); sfx.win(); toast('✨ 열쇠가 나타났어요! 가운데로 가서 받아요!', 3500); speak('열쇠가 나타났어요!'); }
    },
  });
}

function takeKey(subj, buttons = null) {
  const z = zones[subj];
  if (!z || z.taken || z.solved.some((x) => !x)) return;
  z.taken = true;
  const area = `zone:${subj}`;
  world.setKeyVisible(area, false);
  const stars = Math.max(1, 3 - (z.wrong >= 3 ? 1 : 0) - (z.hints >= 2 ? 1 : 0));
  const first = !(prog.stamps[subj] > 0);
  prog.keys += 1;
  prog.stamps[subj] = (prog.stamps[subj] | 0) + 1;
  prog.stars[subj] = Math.max(prog.stars[subj] || 0, stars);
  if (SUBJECT[subj].stages) prog.stage[subj] = Math.max(prog.stage[subj] | 0, (z.stage | 0) + 1); // 깬 단계를 다시 해도 진도는 줄지 않는다
  const newJob = subj === 'job' && z.job && !prog.jobs[z.job] ? JOB[z.job] : null;
  if (subj === 'job' && z.job) prog.jobs[z.job] = true;
  saveProg();
  refreshHud();
  sendEv({ kind: 'key', subj, keys: prog.keys, stamps: stampList() });
  world.celebrate(world.pos.x, world.pos.z, true);
  sfx.win();
  const s = SUBJECT[subj];
  const n = stampList().length;
  const next = n >= STAMPS_TO_FLY ? `🎈 도장 ${STAMPS_TO_FLY}개를 모았어요! 분수 광장 옆 열기구 언덕으로 가 봐요!` : `열기구까지 도장 ${STAMPS_TO_FLY - n}개 더!`;
  speak(first ? `${s.name} 도장 쾅! 열쇠를 얻었어요!` : '열쇠를 하나 더 얻었어요!');
  const after = () => { if (newJob) showJobUnlock(newJob, null); };
  const cheap = SHOP.filter((x) => !prog.owned.includes(`${x.kind}:${x.id}`) && x.price <= wallet()).length;
  modal(`
    <div class="m-emoji">🗝️</div>
    <h2>${first ? `${esc(s.name)} 도장 쾅! 📒` : '열쇠를 하나 더 얻었어요!'}</h2>
    <p class="m-stars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</p>
    <p>🗝️ 가진 열쇠 <b>${wallet()}</b>개 · 📒 도장 <b>${n}</b>/${STAMPS_TO_FLY}<br>${first ? next : subj === 'race' ? '한 판 더 달리면 새 문제가 나와요.' : '이 건물에 다시 들어오면 새 문제가 나와요.'}</p>
    ${cheap ? `<p class="book-next">🛍️ 지금 열쇠로 살 수 있는 꾸미기가 <b>${cheap}</b>개 있어요! 👕 꾸미기에서 사 보세요.</p>` : ''}
  `, buttons || [['🏡 마을로 나가기', () => { world.goTo('plaza', world.plazaSpotFor(subj)); after(); }, 'ok'], ['여기 더 있기', after, 'ghost']]);
}

function showJobUnlock(j, then) {
  sfx.win();
  speak(`${j.name} 배지가 열렸어요!`);
  modal(`
    <div class="m-emoji">${j.emoji}</div>
    <h2>${esc(j.name)} 배지가 열렸어요!</h2>
    <p>꾸미기 → 🏢 <b>직업 배지</b>에서 달면 이름표 옆에 ${JOB[j.id]?.emoji || ''}가 보여요.<br>📒 직업 도감: <b>${jobList().length}</b> / ${JOBS.length}</p>
  `, [['🏅 지금 달기', () => { me.look.job = j.id; saveLook(); openDresser('edit', afterDress); }, 'ok'], ['계속 탐험하기', then, 'ghost']]);
}
function afterDress() {
  world.setPlayer(me.name, me.look, prog.keys, prog.flights);
  show('screen-game'); world.resize();
  sendEv({ kind: 'look', look: me.look });
  toast('✨ 멋져요!');
}

// ---------------- 열기구 탈출장 ----------------
function enterBalloon() {
  const n = stampList().length;
  if (n < STAMPS_TO_FLY) {
    const miss = SUBJECTS.filter((s) => !(prog.stamps[s.id] > 0)).map((s) => s.emoji).join(' ');
    toast(`🔒 도장 ${STAMPS_TO_FLY - n}개가 더 필요해요! 아직 안 간 곳: ${miss}`, 4000); sfx.fail(); return;
  }
  if (!final || final.done) {
    const puzzles = finalPuzzles(me.grade);
    const digits = puzzles.map(() => Math.floor(Math.random() * 10));
    final = { puzzles, solved: puzzles.map(() => false), digits, code: digits.join(''), done: false };
    puzzles.forEach((_, i) => world.setStation('balloon', i, { solved: false }));
  }
  world.goTo('balloon');
  toast('🎈 열기구 탈출장! 상자 4개에서 비밀번호 숫자를 찾아 열기구를 깨워요!', 5000);
  speak('상자 네 개에서 숫자를 찾아요!');
}
function openFinalStation(i) {
  if (final.solved[i]) { toast(`${i + 1}번 상자의 숫자는 ${final.digits[i]}이에요.`); return; }
  const pz = final.puzzles[i];
  const s = SUBJECT[pz.subj] || SUBJECT.kor;
  openPz(pz, {
    title: `🎈 ${i + 1}번 상자 · ${s.short}`, color: s.color,
    onSolved: () => {
      final.solved[i] = true;
      world.setStation('balloon', i, { solved: true, text: `${i + 1}번 숫자: ${final.digits[i]}` });
      const p = world.stationPos('balloon', i); if (p) world.celebrate(p.x, p.z);
      sendEv({ kind: 'solve', subj: 'balloon' });
      toast(`🔢 ${i + 1}번 숫자는 ${final.digits[i]}! 잘 기억해요.`, 3500);
      speak(`${i + 1}번 숫자는 ${final.digits[i]}`);
    },
  });
}
function openGate() {
  if (!final) return;
  const found = final.digits.map((d, i) => (final.solved[i] ? d : '?')).join(' ');
  if (final.solved.some((x) => !x)) { toast(`🔒 아직 못 연 상자가 있어요. 찾은 숫자: ${found}`); return; }
  openPz({ type: 'number', q: `상자에서 찾은 숫자 4개를\n1번 상자부터 차례대로 넣어요.\n찾은 숫자: ${found}`, a: final.code, hint: '1번 → 2번 → 3번 → 4번 상자 순서예요.' }, {
    title: '🎈 열기구 비밀번호', color: '#ff6b8b',
    onSolved: () => {
      final.done = true;
      prog.flights += 1; saveProg(); refreshHud();
      sendEv({ kind: 'escape' });
      sfx.win();
      speak('열기구가 날아올라요! 탐험 성공!');
      world.paused = true; prompt(null);
      world.flyAway(() => {
        world.paused = false;
        const stars = Object.values(prog.stars).reduce((a, b) => a + b, 0);
        modal(`
          <div class="m-emoji">🎈</div>
          <h2>탐험 성공!</h2>
          <p><b>${esc(me.name)}</b> 탐험대원, 열기구를 타고 날아올랐어요!</p>
          <p class="m-stars">🗝️ ${prog.keys} · ⭐ ${stars} · 🎈 ${prog.flights}번째 비행</p>
          <p>건물 놀이방을 다시 깨면 열쇠가 더 모이고, 특별 꾸미기가 계속 열려요!</p>
        `, [['🗺️ 공원으로 돌아가기', () => { world.landBalloon(); world.goTo('plaza'); }, 'ok']]);
      });
    },
  });
}

// ---------------- 탐험 수첩 ----------------
function openBook() {
  const n = stampList().length;
  const left = SHOP.filter((x) => !prog.owned.includes(`${x.kind}:${x.id}`));
  const cheapest = left.reduce((m, x) => Math.min(m, x.price), 99);
  modal(`
    <div class="m-emoji">📒</div>
    <h2>${esc(me.name)}의 탐험 수첩</h2>
    <p>🗝️ 가진 열쇠 <b>${wallet()}</b>개 (모은 열쇠 ${prog.keys}개) · 📒 도장 <b>${n}</b>/${STAMPS_TO_FLY} · 🎈 비행 <b>${prog.flights}</b>번</p>
    <div class="book-grid">${SUBJECTS.map((s) => `<div class="${prog.stamps[s.id] ? 'got' : ''}"><b>${s.emoji}</b>${esc(s.name)}<br>${prog.stamps[s.id] ? `✅ ${prog.stamps[s.id]}번 · ${'⭐'.repeat(prog.stars[s.id] || 0)}` : '아직이에요'}</div>`).join('')}</div>
    <p class="book-next">${n >= STAMPS_TO_FLY ? '🎈 열기구를 탈 수 있어요!' : `🎈 열기구까지 도장 ${STAMPS_TO_FLY - n}개`}<br>${!left.length ? '🎉 꾸미기와 친구를 모두 샀어요!' : wallet() >= cheapest ? '🛍️ 👕 꾸미기에서 열쇠로 새 꾸미기를 살 수 있어요!' : `🛍️ 열쇠 ${cheapest - wallet()}개 더 모으면 새 꾸미기를 살 수 있어요!`}</p>
    <p>👕 꾸미기 부품 <b>${Object.entries(PART_KINDS).reduce((n, [k, l]) => n + l.filter((_, i) => partOpen(k, i, prog.owned)).length, 0)}</b> / ${Object.values(PART_KINDS).reduce((n, l) => n + l.length, 0)}개 고를 수 있어요${prog.owned.some((x) => x.startsWith('pet:')) ? ` · 같이 다니는 친구: ${prog.owned.filter((x) => x.startsWith('pet:')).map((x) => esc(partName('pet', x.slice(4)))).join(' · ')}` : ''}</p>
    <h3 class="book-h">🏢 직업 도감 ${jobList().length} / ${JOBS.length}</h3>
    <div class="job-book">${JOBS.map((j) => `<span class="${prog.jobs?.[j.id] ? 'got' : ''}" title="${esc(j.name)}">${j.emoji}</span>`).join('')}</div>
  `, [['👕 꾸미기', () => openDresser('edit', afterDress), 'ok'], ['닫기', null, 'ghost']]);
}
$('book-btn').addEventListener('click', openBook);
$('keys').addEventListener('click', openBook);
$('gems').addEventListener('click', () => toast(`💎 보석 ${gemWallet()}개! 놀이동산 💎 기념품 가게에서 특별한 꾸미기를 살 수 있어요.`, 3200));
$('dress-btn').addEventListener('click', () => openDresser('edit', afterDress));

// ---------------- 알림 창 ----------------
function modal(html, buttons = [['확인', null, 'ok']]) {
  const m = $('modal');
  if (world) world.paused = true;
  if (world) prompt(null);
  m.innerHTML = `<div class="m-card">${html}<div class="m-btns"></div></div>`;
  const row = m.querySelector('.m-btns');
  buttons.forEach(([label, fn, cls]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = cls || ''; b.textContent = label;
    b.addEventListener('click', () => { m.hidden = true; m.innerHTML = ''; if (world) world.paused = false; fn?.(); if (world) prompt(world.near); });
    row.append(b);
  });
  m.hidden = false;
  row.querySelector('button')?.focus();
}
function banner(text, ms = 6000) {
  const b = $('banner'); b.textContent = text; b.hidden = false;
  clearTimeout(banner.t); banner.t = setTimeout(() => { b.hidden = true; }, ms);
}

// ---------------- 기분 표현·움직이기 막대·나가기 ----------------
$('emote-btn').addEventListener('click', () => { $('emotes').hidden = !$('emotes').hidden; $('settings').hidden = true; });
EMOTES.forEach((em) => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = em; b.setAttribute('aria-label', `기분 ${em}`);
  b.addEventListener('click', () => { $('emotes').hidden = true; if (mode === 'online' && client) client.send({ t: 'emo', e: em }); else world.emote(em); });
  $('emotes').append(b);
});
(function joystick() {
  const stick = $('stick'); const knob = stick.querySelector('i');
  let id = null; let cx = 0; let cy = 0; const R = 46;
  const move = (e) => {
    if (e.pointerId !== id) return;
    let dx = e.clientX - cx; let dy = e.clientY - cy; const d = Math.hypot(dx, dy);
    if (d > R) { dx = (dx / d) * R; dy = (dy / d) * R; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    world?.setJoystick(dx / R, dy / R);
  };
  stick.addEventListener('pointerdown', (e) => { id = e.pointerId; stick.setPointerCapture(id); const r = stick.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; move(e); });
  stick.addEventListener('pointermove', move);
  const end = (e) => { if (e.pointerId !== id) return; id = null; knob.style.transform = ''; world?.setJoystick(0, 0); };
  stick.addEventListener('pointerup', end); stick.addEventListener('pointercancel', end);
}());
$('quit').addEventListener('click', () => {
  modal('<div class="m-emoji">🚪</div><h2>공원에서 나갈까요?</h2><p>모은 열쇠와 도장은 이 기기에 저장돼요.</p>', [['나가기', leaveGame, 'ok'], ['계속 탐험하기', null, 'ghost']]);
});
function leaveGame() {
  bgm.wanted = false; bgm.stop();
  if (guideState) endGuide();
  client?.leave(); client = null;
  for (const id of [...world.remotes.keys()]) world.removeRemote(id);
  $('puzzle').hidden = true; $('frozen').hidden = true;
  world.paused = false; world.frozen = false;
  show('screen-home');
}

// ---------------- 친구들과 (학생) ----------------
let lastSent = '';
function sendState(force = false) {
  if (mode !== 'online' || !client || !world) return;
  const s = race ? race.netState() : world.getState();
  const k = `${s.x},${s.z},${s.r},${s.a},${s.y},${s.p}`;
  if (!force && k === lastSent) return;
  lastSent = k;
  client.send({ t: 'st', ...s });
}
function sendEv(ev) { if (mode === 'online') client?.send({ t: 'ev', ...ev }); }
const hello = () => ({ name: me.name, grade: me.grade, look: me.look, keys: prog.keys, flights: prog.flights, stamps: stampList() });
let myId = null;
function onNet(m) {
  if (!m || !world) return;
  switch (m.t) {
    case 'welcome': myId = m.id; setFrozen(!!m.frozen); break;
    case 'ros': {
      const ids = new Set();
      for (const p of m.list || []) { if (p.id === myId) continue; ids.add(p.id); world.upsertRemote(p.id, p.n, p.l, p.k, p.f | 0); }
      for (const id of [...world.remotes.keys()]) if (!ids.has(id)) world.removeRemote(id);
      break;
    }
    case 'snap': for (const [id, x, z, r, a, y, p] of m.p || []) if (id !== myId) world.moveRemote(id, x, z, r, a, y, p); break;
    case 'bye': world.removeRemote(m.id); break;
    case 'emo': if (m.id === myId) world.emote(m.e); else world.emoteRemote(m.id, m.e); break;
    case 'cst': onTrainMsg(m); break;
    case 'notice': banner(`📢 선생님: ${m.text}`, 9000); speak(m.text); sfx.go(); break;
    case 'freeze': setFrozen(m.on); break;
    case 'call':
      $('puzzle').hidden = true; $('puzzle').innerHTML = ''; world.paused = false;
      if ($('screen-avatar').classList.contains('active')) { show('screen-game'); world.resize(); }
      world.landBalloon(); world.goTo('plaza'); banner('🏠 선생님이 모두 분수 광장으로 불렀어요!'); speak('모두 분수 광장으로 모여요!');
      break;
    case 'cheer':
      if (m.id !== myId) { cheer(m.kind === 'escape' ? `🎈 ${esc(m.name)} 대원이 열기구를 탔어요!` : `🗝️ ${esc(m.name)} 대원이 ${esc(SUBJECT[m.subj]?.name || '')}에서 열쇠를 찾았어요!`); world.celebrateRemote(m.id); }
      break;
    case 'rank':
      modal(`<div class="m-emoji">🏆</div><h2>지금 순위</h2><ol class="m-rank">${(m.list || []).map((p) => `<li><b>${esc(p.n)}</b> 📒${p.st} 🗝️${p.k}${p.e ? ' 🎈' : ''}</li>`).join('')}</ol>`);
      break;
    case 'kick': case 'end':
      client?.leave(); client = null;
      leaveGame();
      homeError(m.t === 'end' ? '선생님이 수업을 끝냈어요. 수고했어요! 👏' : '선생님이 수업에서 내보냈어요.');
      break;
    default: break;
  }
}
function setFrozen(on) { $('frozen').hidden = !on; if (world) { world.frozen = on; if (on) world.keysDown.clear(); } }
function netStatus(s) {
  const n = $('net');
  n.hidden = mode !== 'online';
  if (s === 'online') { n.textContent = '🟢 함께하는 중'; n.className = 'pill'; client?.hello(hello()); sendState(true); }
  else if (s === 'reconnecting') { n.textContent = '🟡 다시 연결 중…'; n.className = 'pill warn'; }
  else if (s === 'lost') { n.textContent = '🔴 연결 끊김'; n.className = 'pill bad'; banner('선생님 기기와 연결이 끊겼어요. 나갔다가 다시 들어와 주세요.', 10000); }
}

// ---------------- 첫 화면 단추 ----------------
function beginWith(after) {
  if (!$('name').value.trim()) { const n = $('name'); homeError('✏️ 내 별명(이름)을 먼저 써 주세요.'); n.placeholder = '✏️ 이름을 먼저 써 주세요!'; n.classList.remove('need'); void n.offsetWidth; n.classList.add('need'); n.scrollIntoView({ block: 'center', behavior: 'smooth' }); n.focus(); return; }
  if (!me.grade) { const g = document.querySelector('.grades'); homeError('🎒 몇 학년인지 눌러 주세요.'); g.classList.remove('need'); void g.offsetWidth; g.classList.add('need'); g.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
  readName(); homeError('');
  prog = loadProg();
  me.look = loadLook();
  openDresser('start', after);
}
$('solo').addEventListener('click', () => { unlockAudio(); beginWith(() => startGame('solo')); });
$('code').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); });
$('code').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('join').click(); });
let sendTimer = null;
$('join').addEventListener('click', () => {
  unlockAudio();
  const code = $('code').value.trim();
  if (!/^\d{4}$/.test(code)) { homeError('선생님이 알려 준 숫자 4개를 넣어 주세요.'); $('code').focus(); return; }
  beginWith(async () => {
    const go = $('av-go');
    go.disabled = true; go.textContent = '⏳ 친구들에게 가는 중…';
    client = new Client({ onMessage: onNet, onStatus: netStatus });
    mode = 'online';
    try {
      await client.join(code, hello());
      startGame('online');
      netStatus('online');
      clearInterval(sendTimer);
      sendTimer = setInterval(() => sendState(), 125);
    } catch (err) {
      client?.leave(); client = null; mode = 'solo';
      show('screen-home');
      homeError(err.message || '연결하지 못했어요.');
    } finally { go.disabled = false; go.textContent = '공원으로 출발! 🌳'; }
  });
});

// ---------------- 선생님 ----------------
$('host').addEventListener('click', async () => {
  unlockAudio();
  const btn = $('host');
  btn.disabled = true; btn.querySelector('b').textContent = '⏳ 공원을 여는 중…';
  homeError('');
  host = new Host({ onRoster: () => drawTeacher(), onEvent: teacherEvent, onStatus: teacherStatus });
  try {
    const code = await host.open();
    mode = 'teacher';
    startTeacher(code);
  } catch (err) {
    host = null;
    homeError(err.message || '공원을 열지 못했어요.');
  } finally { btn.disabled = false; btn.querySelector('b').textContent = '선생님: 공원 열기'; }
});
let viewArea = 'plaza';
let wakeLock = null;
function startTeacher(code) {
  ensureWorld();
  if (world.player) { world.scene.remove(world.player); world.eachPet(world.player, (p) => world.scene.remove(p)); world.player = null; }
  $('t-world-slot').append($('world'));
  world.spectate(viewArea);
  $('t-code').textContent = code;
  const url = new URL(location.href); url.search = ''; url.hash = '';
  $('t-url').textContent = `주소: ${url.href.replace(/index\.html$/, '')}`;
  show('screen-teacher');
  world.resize();
  drawAreas(); drawTeacher();
  setInterval(syncTeacherWorld, 125);
  setInterval(drawTeacher, 2000);
  navigator.wakeLock?.request('screen').then((l) => { wakeLock = l; }).catch(() => {});
  window.addEventListener('beforeunload', (e) => { if (mode === 'teacher') { e.preventDefault(); e.returnValue = ''; } });
}
function drawAreas() {
  const counts = {};
  if (host) for (const s of host.students.values()) if (s.online) counts[s.a] = (counts[s.a] || 0) + 1;
  const box = $('t-areas');
  if (!box.children.length) {
    const list = [['plaza', '🏡 마을'], ...SUBJECTS.filter((s) => !s.noZone).map((s) => [`zone:${s.id}`, `${s.emoji} ${s.short}`]), ['balloon', '🎈 열기구']];
    for (const [a, label] of list) {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.area = a;
      b.innerHTML = `${label} <b hidden></b>`;
      b.addEventListener('click', () => { viewArea = a; world.spectate(a); drawAreas(); });
      box.append(b);
    }
  }
  for (const b of box.children) {
    b.classList.toggle('on', b.dataset.area === viewArea);
    const n = counts[b.dataset.area] || 0; const tag = b.querySelector('b');
    tag.hidden = !n; tag.textContent = n;
  }
}
function syncTeacherWorld() {
  if (!host || !world) return;
  const seen = new Set();
  for (const s of host.students.values()) {
    if (!s.online) continue;
    seen.add(s.pid);
    world.upsertRemote(s.pid, s.name, s.look, s.keys, s.flights | 0);
    world.moveRemote(s.pid, s.x, s.z, s.r, s.a, s.y, s.p);
  }
  for (const id of [...world.remotes.keys()]) if (!seen.has(id)) world.removeRemote(id);
}
function teacherEvent(s, ev) {
  if (ev.kind === 'emo') { world?.emoteRemote(s.pid, ev.e); return; }
  const text = {
    join: `👋 ${s.name}(${s.grade}학년) 들어왔어요`,
    key: `🗝️ ${s.name} — ${SUBJECT[ev.subj]?.name || ''} 열쇠! (도장 ${s.stamps.length}개)`,
    escape: `🎈 ${s.name} 열기구 탈출 성공!`,
  }[ev.kind];
  if (text) logTeacher(text);
  if (ev.kind === 'key' || ev.kind === 'escape') { sfx.good(4); world?.celebrateRemote(s.pid); }
}
function logTeacher(text) {
  const li = document.createElement('li');
  li.textContent = `${new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })} ${text}`;
  $('t-log').prepend(li);
  while ($('t-log').children.length > 30) $('t-log').lastChild.remove();
}
function teacherStatus(s, text) {
  const el = $('t-status');
  if (s === 'open') el.textContent = '🟢 연결됨';
  else if (s === 'reconnecting') el.textContent = '🟡 다시 연결 중';
  else if (s === 'error') el.textContent = `🔴 ${text}`;
}
let drawQueued = false;
function drawTeacher() {
  if (drawQueued) return;
  drawQueued = true;
  requestAnimationFrame(() => {
    drawQueued = false;
    if (!host) return;
    const list = [...host.students.values()].sort((a, b) => (b.online - a.online) || (b.stamps.length - a.stamps.length) || (b.keys - a.keys) || (b.right - a.right) || a.name.localeCompare(b.name));
    $('t-num').textContent = list.filter((s) => s.online).length;
    $('t-rows').innerHTML = list.length ? list.map((s) => `
      <tr class="${s.online ? '' : 'off'}">
        <td><i class="dot" style="background:${esc(s.color)}"></i>${esc(s.name)}${s.flights ? ` 🎈${s.flights > 1 ? s.flights : ''}` : ''}</td>
        <td>${s.grade}</td>
        <td>${s.online ? areaName(s.a) : '⚪ 나감'}</td>
        <td class="st">${SUBJECTS.map((x) => (s.stamps.includes(x.id) ? x.emoji : '·')).join('')} <small>${s.stamps.length}/${SUBJECTS.length}</small></td>
        <td>${s.keys}</td><td class="${s.lost ? 'lost' : ''}">${s.lost | 0}</td><td>${s.right}</td><td>${s.wrong}</td><td>${s.hints}</td>
        <td><button type="button" class="kick" data-id="${esc(s.pid)}" title="내보내기" aria-label="${esc(s.name)} 내보내기">✕</button></td>
      </tr>`).join('') : '<tr><td colspan="10" class="empty">아직 아무도 안 들어왔어요. 수업 코드를 알려 주세요!</td></tr>';
    drawAreas();
  });
}
$('t-rows').addEventListener('click', (e) => {
  const b = e.target.closest('.kick'); if (!b) return;
  const s = host.students.get(b.dataset.id);
  if (s && confirm(`${s.name}을(를) 수업에서 내보낼까요?`)) host.kick(s.pid);
});
$('t-notice').addEventListener('click', () => {
  const text = window.prompt('아이들 화면에 보낼 알림을 써 주세요 (예: 5분 남았어요!)');
  if (text?.trim()) { host.notice(text.trim()); logTeacher(`📢 알림: ${text.trim()}`); }
});
$('t-freeze').addEventListener('click', () => {
  const on = !host.frozen; host.freeze(on);
  $('t-freeze').textContent = on ? '▶️ 다시 움직여요' : '⏸️ 모두 멈춰!';
  $('t-freeze').classList.toggle('on', on);
});
$('t-call').addEventListener('click', () => host.callLobby());
$('t-rank').addEventListener('click', () => {
  const list = host.ranking();
  modal(`<div class="m-emoji">🏆</div><h2>지금 순위</h2><ol class="m-rank">${list.map((p) => `<li><b>${esc(p.n)}</b> 📒${p.st} 🗝️${p.k}${p.e ? ' 🎈' : ''}</li>`).join('') || '<li>아직 아무도 없어요</li>'}</ol>`);
});
$('t-end').addEventListener('click', () => {
  if (!confirm('수업을 끝낼까요? 아이들 화면도 모두 첫 화면으로 돌아가요.')) return;
  host.close(); host = null; mode = 'solo';
  wakeLock?.release?.(); wakeLock = null;
  location.reload();
});

// 시험용 손잡이 (?debug)
if (Q.has('debug')) {
  window.__ys = {
    fakeOnline: (id) => { mode = 'online'; myId = id; window.__sent = []; client = { send: (m) => window.__sent.push(m), hello() {}, leave() {} }; }, net: (m) => onNet(m), get coaster() { return coaster; },
    get world() { return world; }, interact, zones, dress: (g) => { for (const [c, id] of Object.entries(g)) setGift(c, id); }, get final() { return final; }, get prog() { return prog; }, set prog(p) { prog = p; },
    get host() { return host; }, me, refreshHud, saveProg,
  };
}
