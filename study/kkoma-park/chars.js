// 꼬마 탐험대 공원: 2D 픽셀아트 캐릭터를 부품으로 직접 꾸민다
// chars/parts.webp 한 장에 몸(피부 5)·표정 20·머리(앞·뒤) 15·윗옷 20·아래옷 10·신발 10·소품 24 가 들어 있다.
// chars/parts.json: rects[이름] = [그림 x, y, 너비, 높이, 틀 안 x, 틀 안 y], fw·fh = 캐릭터 틀 크기
// 표정은 "몸 색에 더할 값(+128)"으로 저장돼 있어 어떤 피부에도 맞는다.
// 옷·머리 색은 그림의 밝기를 살려 고른 색으로 바꾼다. 마을에서는 걷는 방향에 따라 앞·뒤·옆(뒤집기) 모습이 된다.
import { cleanGift } from './gifts.js';

export const SKINS = ['아주 밝은 피부', '밝은 피부', '살구빛 피부', '갈색 피부', '진한 갈색 피부'];
export const FACES = ['활짝 웃음', '방긋 미소', '윙크', '반짝 눈', '하트 눈', '깜짝', '심드렁', '메롱', '동글 안경', '부끄부끄',
  '엉엉 울음', '화났어요', '깜짝 놀람', '쿨쿨 졸림', '메롱 윙크', '별 안경', '수줍은 웃음', '깔깔 웃음', '볼 빵빵', '감동 눈물'];
export const HAIRS = ['부스스 머리', '덮은 머리', '삐죽 머리', '바가지 머리', '단발', '양 갈래', '옆 포니테일', '똥 머리', '곱슬 머리', '긴 생머리', '검은 웨이브 단발', '양쪽 똥머리', '금발 땋은 머리', '검은 숏컷', '빨간 긴 웨이브'];
export const TOPS = ['별 티셔츠', '후드티', '셔츠', '세일러 옷', '블라우스', '줄무늬 티', '야구 점퍼', '청재킷', '카디건', '멜빵 원피스',
  '노란 비옷', '공룡 후드티', '빨간 체크 셔츠', '분홍 니트 조끼', '파란 체육복', '주황 맨투맨', '한복 저고리', '별 파자마', '교복 재킷', '민트 블라우스'];
export const BOTTOMS = ['반바지', '긴바지', '주름치마', '미니 스커트', '멜빵 반바지', '빨간 체크 치마', '카고 반바지', '체육복 바지', '노란 멜빵치마', '한복 치마'];
export const SHOES = ['운동화', '하이탑', '구두', '장화', '리본 운동화', '파란 장화', '검은 운동화', '발레 슈즈', '초록 샌들', '털 부츠'];
// 소품: [이름, 자리]. 같은 자리에는 하나만 달 수 있다
export const ACCS = [
  ['야구 모자', 'hat'], ['베레모', 'hat'], ['왕관', 'hat'], ['헤드폰', 'hat'], ['고양이 머리띠', 'hat'], ['분홍 리본', 'pin'],
  ['동그란 안경', 'eye'], ['책가방', 'back'], ['나비 날개', 'back'], ['망토', 'back'], ['요술봉', 'hand'], ['꽃 핀', 'pin'],
  ['밀짚모자', 'hat'], ['방울 털모자', 'hat'], ['해적 모자', 'hat'], ['마법사 모자', 'hat'], ['토끼 머리띠', 'hat'], ['별 핀', 'pin'],
  ['선글라스', 'eye'], ['빨간 목도리', 'neck'], ['곰돌이 가방', 'back'], ['천사 날개', 'back'], ['파란 우산', 'hand'], ['분홍 풍선', 'hand'],
];
export const SLOTS = ['hat', 'pin', 'eye', 'neck', 'back', 'hand'];
const BEHIND = [8, 21]; // 몸 뒤에 그리는 날개
// 부품마다 정해진 색 (null = 그림 원래 색). 색을 따로 고르지 않고, 색이 입혀진 완성 그림을 고른다
const HAIR_COLORS = [null, '#2b211e', '#c0703a', '#3a2620', '#f0c85f', '#f2a7c0', null, '#2b211e', '#8a6fe0', '#c0703a', null, null, null, null, null];
const TOP_COLORS = [null, '#ff9ccf', '#8cc8ff', null, '#ffc9dc', '#6fb6ff', '#5f7fe0', '#7fa8e0', '#ffe07a', '#b79cff', null, null, null, null, null, null, null, null, null, null];
const BOT_COLORS = ['#5f7fe0', '#4a5a8a', '#ff9ccf', '#b79cff', '#7fa8e0', null, null, null, null, null];
const SHOE_COLORS = [null, '#e0565b', '#7a4a36', '#ffd24a', '#ff9ccf', null, null, null, null, null];
const COLORS = { hair: HAIR_COLORS, top: TOP_COLORS, bot: BOT_COLORS, shoe: SHOE_COLORS };
const colorOf = (kind, i) => COLORS[kind][i] ?? null;

// [아이디, 이름, 값(열쇠 수, 0 = 처음부터)]
export const PETS = [['none', '없음', 0], ['chick', '🐥 병아리', 1], ['puppy', '🐶 강아지', 2], ['kitty', '🐱 고양이', 2], ['turtle', '🐢 거북이', 3], ['dragon', '🐉 아기 용', 5],
  ['bunny', '🐰 토끼', 2], ['panda', '🐼 판다', 3], ['penguin', '🐧 펭귄', 2], ['fox', '🦊 아기 여우', 3], ['unicorn', '🦄 유니콘', 5]];
// 직업 배지: 직업 체험관에서 체험하면 열리고, 이름표 옆에 달린다
export const JOB_BADGES = [
  ['none', '없음', 0], ['doctor', '👩‍⚕️ 의사', 'job:doctor'], ['chef', '🧑‍🍳 요리사', 'job:chef'], ['vet', '🐶 수의사', 'job:vet'],
  ['police', '👮 경찰관', 'job:police'], ['reporter', '📰 기자', 'job:reporter'], ['architect', '🏗️ 건축가', 'job:architect'],
  ['weather', '🌦️ 기상캐스터', 'job:weather'], ['crew', '✈️ 승무원', 'job:crew'], ['designer', '🎨 디자이너', 'job:designer'],
  ['composer', '🎼 작곡가', 'job:composer'], ['ai', '🤖 AI 개발자', 'job:ai'], ['drone', '🚁 드론 조종사', 'job:drone'],
];
export const jobEmoji = (id) => { const j = JOB_BADGES.find((x) => x[0] === id); return j && id !== 'none' ? j[1].split(' ')[0] : ''; };
export const CATS = { pet: PETS, job: JOB_BADGES };
export const MAX_PETS = 3;

// ---------- 열쇠로 사는 부품 ----------
// 값이 없는 것은 처음부터 고를 수 있고, 값이 있는 것은 모은 열쇠로 산다 (산 것은 prog.owned 에 'top:11' 처럼 적는다)
export const PART_KINDS = { face: FACES, hair: HAIRS, top: TOPS, bot: BOTTOMS, shoe: SHOES, acc: ACCS };
export const KIND_ICON = { face: '😊', hair: '💇', top: '👕', bot: '👖', shoe: '👟', acc: '🎀', pet: '🐾' };
const PRICE = {
  'face:6': 1, 'face:7': 1, 'face:8': 1, 'face:9': 1, 'face:15': 2, 'face:17': 1, 'face:18': 1, 'face:19': 1,
  'hair:6': 2, 'hair:7': 2, 'hair:8': 2, 'hair:9': 2, 'hair:11': 2, 'hair:14': 2,
  'top:6': 2, 'top:7': 2, 'top:8': 2, 'top:9': 2, 'top:11': 3, 'top:13': 2, 'top:16': 3, 'top:17': 2, 'top:18': 3,
  'bot:3': 1, 'bot:4': 1, 'bot:8': 2, 'bot:9': 3, 'shoe:3': 1, 'shoe:4': 1, 'shoe:5': 1, 'shoe:9': 2,
  'acc:11': 1, 'acc:3': 2, 'acc:4': 2, 'acc:7': 2, 'acc:10': 3, 'acc:9': 3, 'acc:8': 4, 'acc:2': 5,
  'acc:14': 3, 'acc:15': 3, 'acc:16': 2, 'acc:21': 4, 'acc:22': 2, 'acc:23': 2,
};
for (const [id, , price] of PETS) if (price) PRICE[`pet:${id}`] = price;
export const partPrice = (kind, i) => PRICE[`${kind}:${i}`] || 0;
// owned: 산 것 목록 (null 이면 친구 모습처럼 모두 믿는다)
export const partOpen = (kind, i, owned) => !partPrice(kind, i) || owned === null || owned.includes(`${kind}:${i}`);
export const partName = (kind, i) => { if (kind === 'pet') return PETS.find((x) => x[0] === i)?.[1] || ''; const n = PART_KINDS[kind][i]; return Array.isArray(n) ? n[0] : n; };
// 꾸미기 판에 보일 차례: 처음부터 고를 수 있는 것 먼저(원래 차례), 그다음 살 것(싼 것부터)
export const shopOrder = (kind) => PART_KINDS[kind].map((_, i) => i).sort((a, b) => partPrice(kind, a) - partPrice(kind, b) || a - b);
export const SHOP = Object.keys(PRICE).map((k) => { const [kind, id] = k.split(':'); return { kind, id: kind === 'pet' ? id : Number(id), price: PRICE[k] }; });
// 예전(열쇠를 모으면 저절로 열리던 때)에 이미 열린 것은 산 것으로 쳐 준다
const OLD_ORDER = [
  ['hair', 6], ['top', 6], ['acc', 4], ['face', 6], ['shoe', 3], ['acc', 3], ['hair', 7], ['top', 7], ['bot', 3], ['acc', 11],
  ['face', 7], ['acc', 7], ['hair', 8], ['top', 8], ['shoe', 4], ['face', 8], ['acc', 10], ['bot', 4], ['hair', 9], ['top', 9],
  ['face', 9], ['acc', 9], ['acc', 8], ['acc', 2], ['top', 11], ['top', 16], ['top', 13], ['top', 17], ['top', 18],
];
export function migrateOwned(keys) {
  const out = OLD_ORDER.filter((_, k) => k + 1 <= keys).map(([a, b]) => `${a}:${b}`);
  for (const [id, need] of [['chick', 1], ['puppy', 4], ['kitty', 7], ['turtle', 12], ['dragon', 18]]) if (need <= keys) out.push(`pet:${id}`);
  return out;
}

const openIdx = (kind, owned) => PART_KINDS[kind].map((_, i) => i).filter((i) => partOpen(kind, i, owned));
export function randomLook(owned = [], rnd = Math.random) {
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const pets = PETS.filter((x) => partOpen('pet', x[0], owned)).map((x) => x[0]);
  const L = {
    v: 4, skin: Math.floor(rnd() * SKINS.length), face: pick(openIdx('face', owned)), hair: pick(openIdx('hair', owned)),
    top: pick(openIdx('top', owned)), bot: pick(openIdx('bot', owned)), shoe: pick(openIdx('shoe', owned)),
    hat: -1, pin: -1, eye: -1, neck: -1, back: -1, hand: -1,
    pet: rnd() < 0.5 ? 'none' : pick(pets), job: 'none',
  };
  if (rnd() < 0.5) { const a = pick(openIdx('acc', owned)); L[ACCS[a][1]] = a; }
  L.pets = L.pet && L.pet !== 'none' ? [L.pet] : [];
  return L;
}
// 받은 look 을 믿을 수 있는 값으로만. 예전(완성 캐릭터) 모습이면 새로 만든다 (같이 다니는 친구·배지는 남긴다)
// owned: 산 것 목록, jobs: 체험한 직업 목록 (null 이면 친구 모습처럼 모두 믿는다)
export function cleanLook(l = {}, owned = null, jobs = null) {
  l = l || {};
  const job = JOB_BADGES.some((x) => x[0] === l.job && (x[0] === 'none' || jobs === null || jobs.includes(x[0]))) ? l.job : 'none';
  // 같이 다니는 친구는 MAX_PETS 마리까지 (예전 모습은 pet 하나)
  const pets = [...new Set(Array.isArray(l.pets) ? l.pets : [l.pet])].filter((id) => id !== 'none' && PETS.some((x) => x[0] === id) && partOpen('pet', id, owned)).slice(0, MAX_PETS);
  const pet = pets[0] || 'none';
  // 예전 모습이면 그 번호로 늘 같은 새 모습을 만든다 (그릴 때마다 바뀌지 않게)
  let seed = (Number(l.char) || 0) * 9301 + 49297;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const base = l.v === 4 ? l : randomLook([], rnd);
  const int = (v, n, d) => (Number.isInteger(v) && v >= -1 && v < n ? v : d);
  const part = (kind, v) => { const i = int(v, PART_KINDS[kind].length, 0); return i >= 0 && partOpen(kind, i, owned) ? i : 0; };
  const L = {
    v: 4, skin: Math.max(0, int(base.skin, SKINS.length, 0)), face: part('face', base.face), hair: part('hair', base.hair),
    top: part('top', base.top), bot: part('bot', base.bot), shoe: part('shoe', base.shoe), pet, pets, job,
  };
  for (const s of SLOTS) { const a = int(base[s], ACCS.length, -1); L[s] = a >= 0 && ACCS[a][1] === s && partOpen('acc', a, owned) ? a : -1; }
  const gift = cleanGift(l.gift, owned); if (Object.keys(gift).length) L.gift = gift;
  return L;
}
export const lookColor = (L) => (L && colorOf('top', L.top)) || '#8cc8ff';

// ---------- 그림 불러오기 ----------
let META = null; let ATLAS = null; let ready = null; let PET_META = null; let PET_IMG = null;
const base = new URL('./chars/', import.meta.url);
export function loadChars() {
  if (ready) return ready;
  ready = Promise.all([
    fetch(new URL('parts.json', base)).then((r) => r.json()),
    new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = new URL('parts.webp', base).href; }),
    fetch(new URL('pets.json', base)).then((r) => r.json()),
    new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = new URL('pets.webp', base).href; }),
  ]).then(([m, im, pm, pim]) => { PET_META = pm; PET_IMG = pim; META = m; ATLAS = im; });
  return ready;
}
export const charsReady = () => !!META;
export const CW = 241; export const CH = 357; // 캐릭터 틀 (parts.json 의 fw·fh, 발이 틀 바닥에 닿는다)

const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
// 부품 하나를 (색을 바꿔) 캔버스로. 반환: { c, x, y } (틀 안 위치)
const partCache = new Map();
function part(name, mode = '', color = null) {
  const key = `${name}|${mode}|${color}`;
  if (partCache.has(key)) return partCache.get(key);
  const r = META.rects[name]; if (!r) return null;
  const [ax, ay, w, h, x, y] = r;
  const c = mk(w, h); const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(ATLAS, ax, ay, w, h, 0, 0, w, h);
  if (color) {
    const im = g.getImageData(0, 0, w, h); const d = im.data; const t = hex(color);
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue;
      const R = d[i]; const G = d[i + 1]; const B = d[i + 2];
      if (mode === 'hair') {
        if (R - B <= 15) continue; // 머리카락 색(따뜻한 갈색)만
        const f = (0.3 * R + 0.59 * G + 0.11 * B) / 112;
        for (let k = 0; k < 3; k++) d[i + k] = Math.min(255, f < 1 ? t[k] * f : t[k] + (255 - t[k]) * (f - 1) * 0.8);
      } else {
        const mx = Math.max(R, G, B); const mn = Math.min(R, G, B);
        if (mx - mn >= 30 || mx <= 140) continue; // 흰 천만 물들인다 (무늬·테두리는 그대로)
        for (let k = 0; k < 3; k++) d[i + k] = Math.min(255, t[k] * (mx / 255) * 1.02);
      }
    }
    g.putImageData(im, 0, 0);
  }
  const p = { c, x, y }; partCache.set(key, p); return p;
}
// 몸 + 표정 (표정은 몸 색에 값을 더한다)
function bodyWithFace(skin, face) {
  const key = `bf|${skin}|${face}`;
  if (partCache.has(key)) return partCache.get(key);
  const b = part(`body${skin}`); const f = META.rects[`face${face}`];
  const c = mk(b.c.width, b.c.height); const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(b.c, 0, 0);
  if (f && face >= 0) {
    const [ax, ay, w, h, x, y] = f; const fx = x - b.x; const fy = y - b.y;
    const fc = mk(w, h); const fg = fc.getContext('2d', { willReadFrequently: true }); fg.drawImage(ATLAS, ax, ay, w, h, 0, 0, w, h);
    const fd = fg.getImageData(0, 0, w, h).data; const im = g.getImageData(fx, fy, w, h); const d = im.data;
    for (let i = 0; i < d.length; i += 4) {
      if (!fd[i + 3] || !d[i + 3]) continue;
      for (let k = 0; k < 3; k++) d[i + k] = Math.max(0, Math.min(255, d[i + k] + fd[i + k] - 128));
    }
    g.putImageData(im, fx, fy);
  }
  const p = { c, x: b.x, y: b.y }; partCache.set(key, p); return p;
}
// 뒷모습 옷: 앞모습 그림에서 앞쪽 무늬(리본·단추·옷깃·그림)만 지우고, 주름·명암·큰 무늬(체크·줄무늬)·소매 선은 살린다.
// 많이 쓰인 색(팔레트)과 비슷한 점은 그대로 두고, 동떨어진 색(작은 무늬)만 가장 가까운 팔레트 색으로 바꾼다.
// 단추·옷깃이 있는 가운데 줄은 안쪽 검은 선도 지운다.
function backCloth(p, key) {
  if (!p) return p;
  const k = `bk|${key}`; if (partCache.has(k)) return partCache.get(k);
  const w = p.c.width; const h = p.c.height;
  const c = mk(w, h); const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(p.c, 0, 0);
  const im = g.getImageData(0, 0, w, h); const d = im.data;
  const A = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[(y * w + x) * 4 + 3]);
  const edge = (x, y) => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= 2 && A(x + dx, y + dy) < 128) return true; return false; };
  const q = (i) => ((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4);
  // 앞이 열린 옷(재킷·카디건)은 가운데 구멍으로 속옷이 보인다 → 등에는 구멍이 없으니 메운다 (색은 아래에서 등 색으로)
  { let bx0 = w; let bx1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] >= 128) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; }
    const m0 = bx0 + (bx1 - bx0) * 0.3; const m1 = bx0 + (bx1 - bx0) * 0.7;
    for (let y = Math.round(h * 0.15); y < h; y++) {
      let l0 = -1; let r0 = -1; for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] >= 128) { if (l0 < 0) l0 = x; r0 = x; }
      if (l0 < 0) continue;
      for (let x = Math.max(l0, Math.ceil(m0)); x <= Math.min(r0, m1); x++) { const i = (y * w + x) * 4; if (d[i + 3] < 128) { d[i] = d[i + 1] = d[i + 2] = 0; d[i + 3] = 255; } }
    } }
  // 테두리 선으로 볼 어두운 정도: 옷 자체가 어두우면(남색 재킷 등) 더 낮춘다
  const lums = []; for (let i = 0; i < d.length; i += 16) if (d[i + 3] >= 128) lums.push(0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]);
  lums.sort((x, y) => x - y); const LT = Math.min(60, (lums[lums.length >> 1] || 120) * 0.5);
  const count = new Map(); const sum = new Map(); let total = 0; const inner = [];
  // 옷이 실제로 있는 가로 범위 (가운데 줄을 찾으려고)
  let x0 = w; let x1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; if (d[i + 3] < 128) continue;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (edge(x, y)) continue;
    inner.push([i, x, y]);
    const l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
    if (l < LT) continue; // 검은 선은 팔레트에 넣지 않는다
    const key2 = q(i); count.set(key2, (count.get(key2) || 0) + 1); total += 1;
    const sm = sum.get(key2) || [0, 0, 0]; sm[0] += d[i]; sm[1] += d[i + 1]; sm[2] += d[i + 2]; sum.set(key2, sm);
  }
  if (!total) { const r = { c, x: p.x, y: p.y }; partCache.set(k, r); return r; }
  const sorted = [...count.entries()].sort((a, b) => b[1] - a[1]);
  const pal = sorted.filter(([, n], j) => j === 0 || n / total >= 0.12).slice(0, 4).map(([key2, n]) => sum.get(key2).map((v) => v / n));
  const cx0 = x0 + (x1 - x0) * 0.3; const cx1 = x0 + (x1 - x0) * 0.7; // 단추·옷깃·가슴 그림이 있는 가운데
  const dist = (col, i) => (col[0] - d[i]) ** 2 + (col[1] - d[i + 1]) ** 2 + (col[2] - d[i + 2]) ** 2;
  const nearest = (cols, i) => { let best = cols[0]; let bd = Infinity; for (const col of cols) { const dd = dist(col, i); if (dd < bd) { bd = dd; best = col; } } return [best, bd]; };
  // 양옆(소매·옆구리)에도 있는 색만 등에 남긴다: 가운데에만 있는 색(셔츠 앞섶·단추·그림)은 앞쪽 무늬
  const side = pal.map(() => 0); let sideN = 0;
  for (const [i, x] of inner) { if (x >= cx0 && x <= cx1) continue; if (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2] < LT) continue; side[pal.indexOf(nearest(pal, i)[0])] += 1; sideN += 1; }
  let back = pal.filter((_, j) => sideN && side[j] / sideN >= 0.2); if (!back.length) back = [pal[0]];
  const near = 70 ** 2; // 이만큼 가까우면 주름·명암으로 보고 그대로 둔다
  for (const [i, x] of inner) {
    if (x < cx0 || x > cx1) continue; // 양옆(소매의 색동·줄무늬 등)은 그대로
    const [best, bd] = nearest(back, i);
    const l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
    if (bd <= near && l >= LT) continue;
    d[i] = best[0]; d[i + 1] = best[1]; d[i + 2] = best[2];
  }
  g.putImageData(im, 0, 0);
  const r = { c, x: p.x, y: p.y }; partCache.set(k, r); return r;
}
// 뒷모습 신발: 앞 그림에서 색(몸통·밑창·테두리·윗단)만 뽑아 와서, 뒤꿈치 모양을 새로 그린다
// 종류: 운동화(뒤축 고리) · 하이탑 · 구두 · 장화(광택) · 리본 운동화 · 발레 슈즈 · 샌들(뒤끈) · 털 부츠(털 윗단)
const SHOE_BACK = ['sneaker', 'hightop', 'loafer', 'boot', 'ribbon', 'boot', 'sneaker', 'flat', 'sandal', 'fur'];
function backShoe(p, key, idx) {
  if (!p) return p;
  const k = `bs|${key}`; if (partCache.has(k)) return partCache.get(k);
  const w = p.c.width; const h = p.c.height;
  const d = p.c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
  const A = (x, y) => d[(y * w + x) * 4 + 3] >= 128;
  const lum = (i) => 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
  // 두 짝 찾기: 빈 세로줄로 나뉜 덩어리
  const colOn = []; for (let x = 0; x < w; x++) { let on = false; for (let y = 0; y < h && !on; y++) on = A(x, y); colOn.push(on); }
  let runs = []; for (let x = 0; x < w;) { if (!colOn[x]) { x++; continue; } let e = x; while (e < w && colOn[e]) e++; runs.push([x, e - 1]); x = e; }
  runs = runs.filter(([x0, x1]) => x1 - x0 > 6);
  if (runs.length === 1) { const [x0, x1] = runs[0]; const m = (x0 + x1) >> 1; runs = [[x0, m - 1], [m + 1, x1]]; }
  // 색 뽑기 (가장 많이 쓰인 색, 흰 끈·앞코는 반만 센다)
  const domIn = (x0, x1, ya, yb, skipDark = true) => {
    const cnt = new Map(); const sum = new Map();
    for (let y = Math.max(0, Math.floor(ya)); y < Math.min(h, Math.ceil(yb)); y++) for (let x = x0; x <= x1; x++) {
      const i = (y * w + x) * 4; if (d[i + 3] < 128) continue; const l = lum(i); if (skipDark && l < 45) continue;
      const mx = Math.max(d[i], d[i + 1], d[i + 2]); const mn = Math.min(d[i], d[i + 1], d[i + 2]);
      const wg = mx - mn < 25 && mx > 200 ? 0.5 : 1;
      const q = ((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4);
      cnt.set(q, (cnt.get(q) || 0) + wg); const sm = sum.get(q) || [0, 0, 0, 0]; sm[0] += d[i]; sm[1] += d[i + 1]; sm[2] += d[i + 2]; sm[3]++; sum.set(q, sm);
    }
    if (!cnt.size) return null; const top = [...cnt.entries()].sort((x, y) => y[1] - x[1])[0][0]; const sm = sum.get(top);
    return [sm[0] / sm[3], sm[1] / sm[3], sm[2] / sm[3]];
  };
  let y0 = h; let y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (A(x, y)) { if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const H0 = y1 - y0 + 1;
  const [rx0, rx1] = runs[0];
  const type = SHOE_BACK[idx] || 'sneaker';
  const body = domIn(rx0, rx1, y0 + H0 * (type === 'fur' ? 0.35 : 0.1), y1 - H0 * 0.25) || [200, 200, 200];
  const sole = domIn(rx0, rx1, y1 - H0 * 0.18, y1 + 1) || body;
  const cuff = domIn(rx0, rx1, y0, y0 + H0 * 0.3) || body;
  let dk = [0, 0, 0, 0]; for (let i = 0; i < d.length; i += 4) if (d[i + 3] >= 128 && lum(i) < 70) { dk[0] += d[i]; dk[1] += d[i + 1]; dk[2] += d[i + 2]; dk[3]++; }
  const line = dk[3] ? `rgb(${dk[0] / dk[3]},${dk[1] / dk[3]},${dk[2] / dk[3]})` : '#3b2a2a';
  const rgb = (c, f = 1) => `rgb(${Math.min(255, c[0] * f)},${Math.min(255, c[1] * f)},${Math.min(255, c[2] * f)})`;
  const soleC = (Math.abs((0.3 * sole[0] + 0.59 * sole[1] + 0.11 * sole[2]) - (0.3 * body[0] + 0.59 * body[1] + 0.11 * body[2])) < 18) ? body.map((v) => v * 0.72) : sole; // 밑창이 몸통과 같으면 조금 어둡게
  const c = mk(w, h); const g = c.getContext('2d'); g.lineJoin = 'round'; g.lineCap = 'round';
  const lw = Math.max(1.6, H0 / 22);
  const rr = (x, y, ww, hh, r) => { g.beginPath(); g.roundRect(x, y, ww, hh, r); };
  for (const [bx0, bx1] of runs) {
    // 발목이 들어가는 자리(위쪽 줄들의 가운데)를 신발 가운데로
    let sx = 0; let sn = 0; for (let y = y0; y < y0 + H0 * 0.35; y++) for (let x = bx0; x <= bx1; x++) if (A(x, y)) { sx += x; sn++; }
    const cx = sn ? sx / sn : (bx0 + bx1) / 2;
    const W = (bx1 - bx0 + 1) * (type === 'boot' || type === 'fur' ? 0.86 : 0.8);
    const bottom = y1 + 1;
    const hF = { sneaker: 0.82, ribbon: 0.82, hightop: 1, loafer: 0.62, flat: 0.6, sandal: 0.7, boot: 1, fur: 1 }[type];
    const top = bottom - H0 * hF;
    const soleH = Math.max(3, H0 * (type === 'flat' || type === 'loafer' ? 0.16 : 0.2));
    const x = cx - W / 2;
    // 몸통(뒤축): 아래가 조금 넓고 위가 좁은 둥근 모양
    if (type !== 'sandal') {
      const tw = W * (type === 'boot' || type === 'fur' ? 0.9 : 0.84); const tx = cx - tw / 2; const r = Math.min(tw * 0.32, (bottom - top) * 0.4);
      const P = new Path2D();
      P.moveTo(x, bottom - soleH * 0.5);
      P.lineTo(tx, top + r); P.quadraticCurveTo(tx, top, tx + r, top);
      P.quadraticCurveTo(cx, top + (type === 'flat' || type === 'loafer' ? 3 : 2), tx + tw - r, top); // 발목 쪽이 살짝 파였다
      P.quadraticCurveTo(tx + tw, top, tx + tw, top + r);
      P.lineTo(x + W, bottom - soleH * 0.5); P.closePath();
      g.fillStyle = rgb(body); g.fill(P);
      // 명암: 가장자리는 어둡게, 가운데 세로로 밝게
      g.save(); g.clip(P);
      const gr = g.createLinearGradient(x, 0, x + W, 0);
      gr.addColorStop(0, 'rgba(0,0,0,0.22)'); gr.addColorStop(0.25, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.16)'); gr.addColorStop(0.75, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.25)');
      g.fillStyle = gr; g.fillRect(x - 2, top - 2, W + 4, bottom - top + 4);
      if (type === 'boot') { g.fillStyle = 'rgba(255,255,255,0.55)'; rr(tx + tw * 0.18, top + (bottom - top) * 0.18, tw * 0.1, (bottom - top) * 0.45, tw * 0.05); g.fill(); } // 장화 광택
      if (type === 'fur') { // 털 윗단 (몽글몽글한 아랫선)
        const fy = top + (bottom - top) * 0.34; g.fillStyle = rgb(cuff); g.fillRect(tx - 2, top - 2, tw + 4, fy - top + 2);
        g.beginPath(); for (let i = 0; i <= 4; i++) { g.moveTo(tx + tw * i / 4 + tw / 9, fy); g.arc(tx + tw * i / 4, fy, tw / 9, 0, Math.PI * 2); } g.fill();
        g.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 6; i++) g.fillRect(tx + tw * (0.1 + i * 0.15), top + 3, 1.5, (fy - top) * 0.6);
      }
      if (type === 'sneaker' || type === 'ribbon' || type === 'hightop') { // 뒤꿈치 덧댐
        g.fillStyle = rgb(soleC); g.globalAlpha = 0.9; rr(cx - W * 0.28, bottom - soleH - (bottom - top) * 0.22, W * 0.56, (bottom - top) * 0.3, 4); g.fill(); g.globalAlpha = 1;
      }
      g.restore();
      g.strokeStyle = line; g.lineWidth = lw; g.stroke(P);
      // 발목 쪽 안감 선
      g.beginPath(); g.moveTo(tx + tw * 0.2, top + 1.5); g.quadraticCurveTo(cx, top + 5, tx + tw * 0.8, top + 1.5); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = lw * 0.7; g.stroke();
      // 뒤축 고리 (운동화·하이탑)
      if (type === 'sneaker' || type === 'hightop' || type === 'ribbon') {
        const tH = (bottom - top) * (type === 'hightop' ? 0.36 : 0.42); const tW2 = W * 0.2;
        rr(cx - tW2 / 2, top - tH * 0.28, tW2, tH, tW2 * 0.35); g.fillStyle = type === 'ribbon' ? rgb(body, 0.8) : rgb(soleC); g.fill(); g.strokeStyle = line; g.lineWidth = lw * 0.8; g.stroke();
      }
      if (type === 'hightop') { // 옆 동그라미 장식 대신 가로 띠
        g.fillStyle = rgb(soleC); g.fillRect(tx + 1, top + (bottom - top) * 0.45, tw - 2, Math.max(2, (bottom - top) * 0.08));
      }
      if (type === 'ribbon') { // 뒤꿈치 작은 리본
        const by = top + (bottom - top) * 0.25; const bs = W * 0.14; g.fillStyle = rgb(body, 0.75);
        g.beginPath(); g.moveTo(cx, by); g.lineTo(cx - bs, by - bs * 0.7); g.lineTo(cx - bs, by + bs * 0.7); g.closePath(); g.moveTo(cx, by); g.lineTo(cx + bs, by - bs * 0.7); g.lineTo(cx + bs, by + bs * 0.7); g.closePath(); g.fill();
        g.strokeStyle = line; g.lineWidth = lw * 0.6; g.stroke(); g.beginPath(); g.arc(cx, by, bs * 0.28, 0, Math.PI * 2); g.fill(); g.stroke();
      }
      if (type === 'loafer') { g.fillStyle = rgb(body, 0.7); g.fillRect(cx - W * 0.32, bottom - soleH - (bottom - top) * 0.15, W * 0.64, Math.max(1.5, lw * 0.8)); }
    } else {
      // 샌들: 뒤끈 하나 + 옆끈
      const sy = bottom - soleH - (bottom - top) * 0.55;
      rr(x + W * 0.06, sy, W * 0.88, Math.max(4, (bottom - top) * 0.26), 4); g.fillStyle = rgb(body); g.fill(); g.strokeStyle = line; g.lineWidth = lw * 0.8; g.stroke();
      rr(cx - W * 0.09, sy, W * 0.18, bottom - soleH - sy, 2); g.fill(); g.stroke();
    }
    // 밑창 (뒤에서 보면 두툼한 띠)
    rr(x - 1, bottom - soleH, W + 2, soleH, Math.min(soleH * 0.6, 6)); g.fillStyle = rgb(soleC); g.fill(); g.strokeStyle = line; g.lineWidth = lw; g.stroke();
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x + 1, bottom - soleH * 0.4, W - 2, soleH * 0.3);
  }
  const r = { c, x: p.x, y: p.y }; partCache.set(k, r); return r;
}
// 뒷모습 몸: 앞을 향한 발(발가락)이 신발 옆으로 비치지 않게, 발목 아래는 다리 폭만 남긴다
function backBody(skin) {
  const key = `bb|${skin}`; if (partCache.has(key)) return partCache.get(key);
  const b = part(`body${skin}`); const w = b.c.width; const h = b.c.height;
  const c = mk(w, h); const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(b.c, 0, 0);
  const im = g.getImageData(0, 0, w, h); const d = im.data;
  const ay = Math.min(h - 1, Math.max(0, 292 - b.y)); // 발목 높이 (틀 기준 y=292, 신발들이 이 아래에 있다)
  const spans = []; for (let x = 0; x < w;) { if (d[(ay * w + x) * 4 + 3] < 128) { x++; continue; } let e = x; while (e < w && d[(ay * w + e) * 4 + 3] >= 128) e++; spans.push([x, e - 1]); x = e; }
  if (spans.length) for (let y = ay + 1; y < h; y++) for (let x = 0; x < w; x++) if (!spans.some(([a, z]) => x >= a && x <= z)) d[(y * w + x) * 4 + 3] = 0;
  g.putImageData(im, 0, 0);
  const p = { c, x: b.x, y: b.y }; partCache.set(key, p); return p;
}
// 뒷모습 머리: 머리 모양(목 위)을 머리카락 색으로 칠한다 (뒷머리 그림이 덮지 못한 틈 메우기)
function backHead(skin, hairColor, hb = null) {
  const key = `bh|${skin}|${hairColor}|${hb ? hb.c.width + 'x' + hb.y : ''}`;
  if (partCache.has(key)) return partCache.get(key);
  const b = part(`body${skin}`); const w = b.c.width; const h = b.c.height;
  const src = b.c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
  // 목: 위쪽 절반에서 가장 넓은 줄의 절반보다 좁아지는 첫 줄
  const rowW = []; for (let y = 0; y < h; y++) { let n = 0; for (let x = 0; x < w; x++) if (src[(y * w + x) * 4 + 3] > 0) n++; rowW.push(n); }
  const hw = Math.max(...rowW.slice(0, h >> 1)); let neck = h >> 2; while (neck < h && rowW[neck] >= hw * 0.5) neck++;
  const c = mk(w, neck); const g = c.getContext('2d'); const im = g.createImageData(w, neck); const d = im.data; const t = hex(hairColor);
  // 뒷머리 그림이 있는 줄에서는 그 그림의 가로 범위 안만 칠한다 (밖으로 나온 귀는 살색 그대로)
  const span = new Map();
  if (hb) {
    const hd = hb.c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, hb.c.width, hb.c.height).data;
    for (let yy = 0; yy < hb.c.height; yy++) { let l0 = -1; let r0 = -1; for (let xx = 0; xx < hb.c.width; xx++) if (hd[(yy * hb.c.width + xx) * 4 + 3] > 40) { if (l0 < 0) l0 = xx; r0 = xx; } if (l0 >= 0) span.set(hb.y + yy - b.y, [hb.x + l0 - b.x, hb.x + r0 - b.x]); }
  }
  for (let i = 0; i < w * neck * 4; i += 4) {
    if (!src[i + 3]) continue;
    const px = (i >> 2) % w; const py = (i >> 2) / w | 0; const sp = span.get(py);
    if (sp && (px < sp[0] - 2 || px > sp[1] + 2)) continue;
    const l = (0.3 * src[i] + 0.59 * src[i + 1] + 0.11 * src[i + 2]) / 255;
    const f = l < 0.45 ? 0.45 : 0.78 + (l - 0.8) * 0.6; // 테두리는 어둡게, 안쪽은 머리색
    for (let k = 0; k < 3; k++) d[i + k] = Math.max(0, Math.min(255, t[k] * f));
    d[i + 3] = src[i + 3];
  }
  g.putImageData(im, 0, 0);
  const p = { c, x: b.x, y: b.y }; partCache.set(key, p); return p;
}

// look → 캔버스(CW×CH). view: 'front' | 'sideL'(왼쪽 보기 = 뒤집기) | 'back' | 'backL'
const cache = new Map();
export function drawChar(look, view = 'front') {
  if (!META) return null;
  const L = cleanLook(look);
  const flip = view === 'sideL' || view === 'backL'; const back = view === 'back' || view === 'backL';
  const key = `${JSON.stringify([L.skin, L.face, L.hair, L.top, L.bot, L.shoe, L.hat, L.pin, L.eye, L.neck, L.back, L.hand])}|${flip}|${back}`;
  if (cache.has(key)) return cache.get(key);
  const c = mk(META.fw, META.fh); const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  if (flip) { g.translate(META.fw, 0); g.scale(-1, 1); }
  const put = (p) => { if (p) g.drawImage(p.c, p.x, p.y); };
  const hc = colorOf('hair', L.hair);
  const hair = (n) => part(n, 'hair', hc);
  const cloth = () => {
    put(part(`bot${L.bot}`, 'cloth', colorOf('bot', L.bot)));
    put(part(`shoe${L.shoe}`, 'cloth', colorOf('shoe', L.shoe))); // 신발은 바짓단 위에
    put(part(`top${L.top}`, 'cloth', colorOf('top', L.top)));
  };
  const acc = (s) => { if (L[s] >= 0) put(part(`acc${L[s]}`)); };
  if (!back) {
    if (BEHIND.includes(L.back)) acc('back'); // 날개는 몸 뒤
    if (L.hair < 10) put(hair(`hb${L.hair}`)); // 처음 머리 10가지는 뒷머리를 몸 뒤에 (새 머리는 앞 그림에 다 들어 있다)
    put(bodyWithFace(L.skin, L.face));
    cloth();
    acc('neck');
    if (L.back >= 0 && !BEHIND.includes(L.back)) acc('back');
    put(hair(`hf${L.hair}`));
    acc('eye'); acc('hat'); acc('pin'); acc('hand');
  } else {
    put(backBody(L.skin));
    // 옷은 뒷모습용으로 (앞 무늬를 지운 그림)
    put(part(`bot${L.bot}`, 'cloth', colorOf('bot', L.bot)));
    put(backShoe(part(`shoe${L.shoe}`, 'cloth', colorOf('shoe', L.shoe)), `shoe${L.shoe}|${colorOf('shoe', L.shoe)}`, L.shoe)); // 뒤꿈치 모습을 새로 그린다
    put(backCloth(part(`top${L.top}`, 'cloth', colorOf('top', L.top)), `top${L.top}|${colorOf('top', L.top)}`));
    acc('neck');
    acc('back');
    put(backHead(L.skin, hc || '#7a4a36', hair(`hb${L.hair}`)));
    put(hair(`hb${L.hair}`)); // 아랫줄 머리 그림 = 뒷모습
    acc('hat'); acc('pin'); acc('hand');
  }
  if (cache.size > 300) cache.clear();
  cache.set(key, c);
  return c;
}

// 캐릭터 그림에서 실제로 그려진 부분(투명하지 않은 곳)의 네모 [x, y, w, h]
const boxCache = new WeakMap();
export function charBox(look, view = 'front') {
  const c = drawChar(look, view); if (!c) return null;
  if (boxCache.has(c)) return boxCache.get(c);
  const b = alphaBox(c); boxCache.set(c, b); return b;
}
function alphaBox(c) {
  const d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width; let y0 = c.height; let x1 = 0; let y1 = 0;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 >= x0 ? [x0, y0, x1 - x0 + 1, y1 - y0 + 1] : [0, 0, c.width, c.height];
}

// 꾸미기 화면의 작은 그림. kind: skin | face | hair | top | bot | shoe | acc
export function drawThumb(kind, i, look) {
  if (!META) return null;
  const L = cleanLook(look);
  let src;
  if (kind === 'face' || kind === 'hair' || kind === 'skin') {
    // 머리 부분만: 몸+표정(+머리)을 그려 목 위를 자른다
    const b = bodyWithFace(kind === 'skin' ? i : L.skin, kind === 'face' ? i : kind === 'skin' ? L.face : 0);
    const c = mk(META.fw, META.fh); const g = c.getContext('2d');
    if (kind === 'hair' && i < 10) { const hb = part(`hb${i}`, 'hair', colorOf('hair', i)); g.drawImage(hb.c, hb.x, hb.y); }
    g.drawImage(b.c, b.x, b.y);
    if (kind === 'hair') { const hf = part(`hf${i}`, 'hair', colorOf('hair', i)); g.drawImage(hf.c, hf.x, hf.y); }
    const headH = Math.round(b.c.height * 0.44);
    const top = kind === 'hair' ? Math.max(0, b.y - 30) : b.y;
    const out = mk(b.c.width + 30, b.y + headH - top); out.getContext('2d').drawImage(c, b.x - 15, top, out.width, out.height, 0, 0, out.width, out.height);
    return out;
  } else {
    const col = kind === 'acc' ? null : colorOf(kind, i);
    src = part(`${kind}${i}`, kind === 'acc' ? '' : 'cloth', col);
  }
  if (!src) return null;
  const [x, y, w, h] = alphaBox(src.c);
  const out = mk(w, h); out.getContext('2d').drawImage(src.c, x, y, w, h, 0, 0, w, h);
  return out;
}

// ---------- 같이 다니는 친구 ----------
// chars/pets.webp 한 줄에 동물 10마리 (pets.json: 아이디 → [x, y, 너비, 높이]). 그림이 아직 없으면 null
const petCache = new Map();
export function drawPet(id) {
  if (!PET_META || !PET_META[id]) return null;
  if (petCache.has(id)) return petCache.get(id);
  const [x, y, w, h] = PET_META[id];
  const c = mk(w, h); c.getContext('2d').drawImage(PET_IMG, x, y, w, h, 0, 0, w, h);
  petCache.set(id, c); return c;
}
