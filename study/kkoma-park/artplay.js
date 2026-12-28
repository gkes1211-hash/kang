// 🌈 무지개 물감 공방 놀이 문제: 색 똑같이 만들기 · 대칭 그림 완성 · 틀린 그림 찾기 · 색상환 빈칸 채우기
import { beep } from './audio.js';

const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const rnd = (n) => Math.floor(Math.random() * n);
const pick = (a) => a[rnd(a.length)];
const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const btn = (cls, html) => { const b = el('button', cls, html); b.type = 'button'; return b; };
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c % 28 ? a : b; };

// ------------------------------------------------------------
// 🎨 색 똑같이 만들기: 물감을 한 방울씩 떨어뜨려 여우 화가의 색과 똑같이
const DROP_PAINTS = { 빨강: '#e53935', 노랑: '#fdd835', 파랑: '#1e63d6', 하양: '#ffffff', 검정: '#222222' };
const rgbOf = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
// 물감 섞기: 방울 수만큼 무게를 준 곱셈 평균 (노랑+파랑=초록처럼 진짜 물감에 가깝게)
export function mixDrops(counts) {
  const tot = Object.values(counts).reduce((s, n) => s + n, 0);
  if (!tot) return null;
  const out = [0, 1, 2].map((i) => {
    let l = 0;
    for (const [p, n] of Object.entries(counts)) if (n) l += (n / tot) * Math.log(Math.max(0.04, rgbOf(DROP_PAINTS[p])[i]));
    return Math.round(Math.exp(l) * 255);
  });
  return out;
}
const css = (c) => `rgb(${c.join(',')})`;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const lum = (c) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];

export function makeDrops(g) {
  const prim = ['빨강', '노랑', '파랑'];
  let recipe;
  for (let t = 0; t < 50; t++) {
    recipe = {};
    if (g <= 2) {
      const [a, b] = shuffle(prim); recipe[a] = 1 + rnd(2); recipe[b] = recipe[a] === 2 ? 1 : 1 + rnd(2);
    } else if (g <= 4) {
      if (Math.random() < 0.5) { const [a, b] = shuffle(prim); recipe[a] = 1 + rnd(3); recipe[b] = 1 + rnd(4 - recipe[a]); }
      else { const a = pick(prim); recipe[a] = 1 + rnd(2); recipe['하양'] = 1 + rnd(2); if (Math.random() < 0.4) { const b = pick(prim.filter((p) => p !== a)); recipe[b] = 1; } }
    } else {
      const [a, b] = shuffle(prim); recipe[a] = 1 + rnd(2); recipe[b] = 1 + rnd(2);
      recipe[Math.random() < 0.6 ? '하양' : '검정'] = 1;
      if (Math.random() < 0.4) recipe[a] += 1;
    }
    // 같은 비율(2:2 = 1:1)은 줄여서 적어 둔다
    const v = Object.values(recipe); const gcd = (x, y) => (y ? gcd(y, x % y) : x); const d = v.reduce(gcd);
    for (const k of Object.keys(recipe)) recipe[k] /= d;
    if (Object.keys(recipe).length >= 2) break;
  }
  const text = Object.entries(recipe).map(([p, n]) => `${p} ${n}방울`).join(' + ');
  return { type: 'drops', recipe, q: '🦊 여우 화가의 색과 똑같은 색을 만들어요!\n물감을 한 방울씩 떨어뜨려 섞어 봐요.', ex: `${text} = 여우 화가의 색` };
}

function dropsPuzzle(pz, api) {
  const target = mixDrops(pz.recipe);
  const counts = Object.fromEntries(Object.keys(DROP_PAINTS).map((p) => [p, 0]));
  const order = [];
  const MAX = 10;
  const top = el('div', 'pz-swatches');
  top.append(el('div', 'sw', `<b style="background:${css(target)}"></b>🦊 여우 화가의 색`));
  const mine = el('div', 'sw', '<b class="empty"></b>내 팔레트'); top.append(mine);
  const meter = el('div', 'ap-meter', '<i></i><span></span>'); meter.hidden = true;
  const drops = el('div', 'pz-drops');
  const pots = el('div', 'pz-pots');
  const draw = () => {
    const c = mixDrops(counts); const b = mine.querySelector('b');
    if (!c) { b.className = 'empty'; b.style.background = ''; } else { b.className = ''; b.style.background = css(c); }
    drops.innerHTML = order.length ? order.map((p) => `<span style="background:${DROP_PAINTS[p]}" title="${p}"></span>`).join('') : '<em>물감을 눌러 한 방울씩 넣어요</em>';
    pots.querySelectorAll('.pot').forEach((b2) => { const n = counts[b2.dataset.p]; b2.querySelector('small').textContent = n ? `${n}방울` : ''; });
  };
  for (const p of Object.keys(DROP_PAINTS)) {
    const b = btn('pot', `<i style="background:${DROP_PAINTS[p]}"></i>${p}<small></small>`); b.dataset.p = p;
    b.addEventListener('click', () => {
      if (order.length >= MAX) { beep(200, 0.08, 'square', 0.05); api.say(`물감은 ${MAX}방울까지만 넣을 수 있어요. 한 방울 빼거나 비워 봐요.`, 'bad'); return; }
      counts[p] += 1; order.push(p); beep(420 + order.length * 60, 0.07, 'sine', 0.12); meter.hidden = true; draw();
    });
    pots.append(b);
  }
  const actions = el('div', 'pz-actions');
  const undo = btn('ghost', '↩️ 한 방울 빼기');
  undo.addEventListener('click', () => { const p = order.pop(); if (p) { counts[p] -= 1; meter.hidden = true; draw(); } });
  const clear = btn('ghost', '🧽 비우기');
  clear.addEventListener('click', () => { order.length = 0; for (const k of Object.keys(counts)) counts[k] = 0; meter.hidden = true; draw(); });
  const check = btn('ok', '🖌️ 이 색이에요!');
  check.addEventListener('click', () => {
    const c = mixDrops(counts); if (!c) return;
    const d = dist(c, target);
    const score = Math.max(0, Math.round(100 - d / 2.2));
    meter.hidden = false; meter.querySelector('i').style.width = `${score}%`; meter.querySelector('span').textContent = `비슷한 정도 ${d < 6 ? 100 : Math.min(99, score)}%`;
    if (d < 6) { api.win(); return; }
    const dl = lum(c) - lum(target);
    api.wrong(Math.abs(dl) > 30 && d < 140 ? (dl > 0 ? '색이 조금 더 진해야 해요.' : '색이 조금 더 밝아야 해요.') : '색깔이 조금 달라요. 어떤 물감이 더 필요할까요?');
  });
  actions.append(undo, clear, check);
  api.body.append(top, meter, drops, pots, actions);
  draw();
  // 힌트 1: 한 방울만 바꾼다면 무엇이 가장 좋을지
  api.onHint1 = () => {
    let best = null;
    for (const p of Object.keys(counts)) {
      for (const dd of [1, -1]) {
        if (counts[p] + dd < 0) continue;
        const t = { ...counts, [p]: counts[p] + dd }; const c = mixDrops(t); if (!c) continue;
        const s = dist(c, target); if (!best || s < best.s) best = { p, dd, s };
      }
    }
    if (!best) return '';
    return best.dd > 0 ? `🦊 "${best.p}"${josa(best.p, '을', '를')} 한 방울 더 넣어 보면 어때?` : `🦊 "${best.p}"${josa(best.p, '이', '가')} 너무 많은 것 같아. 한 방울 빼 볼까?`;
  };
  api.onHint2 = () => { const ps = Object.keys(pz.recipe); api.say(`💡 ${ps.join(', ')} 물감 ${ps.length}가지를 써요.\n가장 많이 넣는 색은 "${ps.sort((a, b) => pz.recipe[b] - pz.recipe[a])[0]}"!`, 'hint'); };
}

// ------------------------------------------------------------
// 🦋 대칭 그림 완성: 반쪽 그림을 보고 나머지 반쪽을 거울처럼 칠하기
const SYM_COL = { R: '#e53935', O: '#fb8c00', Y: '#fdd835', G: '#43a047', B: '#1e63d6', P: '#8e24aa', K: '#333333', N: '#f48fb1', W: '#8d5a2b', S: '#81d4fa' };
const SYM_NAME = { R: '빨강', O: '주황', Y: '노랑', G: '초록', B: '파랑', P: '보라', K: '검정', N: '분홍', W: '갈색', S: '하늘색' };
export const SYM_ART = [
  { name: '하트', lv: 1, rows: ['.RR..RR.', 'RRRRRRRR', 'RRRRRRRR', 'RRRRRRRR', '.RRRRRR.', '..RRRR..', '...RR...', '........'] },
  { name: '고양이', lv: 1, rows: ['O......O', 'OO....OO', 'OOOOOOOO', 'OKOOOOKO', 'OOONNOOO', 'OOOOOOOO', '.OOOOOO.', '..OOOO..'] },
  { name: '꽃', lv: 1, rows: ['.N.NN.N.', 'NNNNNNNN', '.NNYYNN.', 'NNNYYNNN', '.NNNNNN.', '...GG...', 'GG.GG.GG', '...GG...'] },
  { name: '트리', lv: 1, rows: ['...YY...', '...GG...', '..GGGG..', '.GRGGRG.', '..GGGG..', '.GGGGGG.', 'GGGGGGGG', '...WW...'] },
  { name: '나비', lv: 2, rows: ['PP....PP', 'PYP..PYP', 'PPPKKPPP', '.PPKKPP.', '.PPKKPP.', 'PYPKKPYP', 'PP.KK.PP', '..K..K..'] },
  { name: '집', lv: 2, rows: ['...RR...', '..RRRR..', '.RRRRRR.', 'RRRRRRRR', '.WWWWWW.', '.WYWWYW.', '.WWBBWW.', '.WWBBWW.'] },
  { name: '로봇', lv: 2, rows: ['...RR...', '.SSSSSS.', '.SKSSKS.', '.SSSSSS.', '.SRRRRS.', '.SSSSSS.', '..S..S..', '.SS..SS.'] },
  { name: '로켓', lv: 3, rows: ['...RR...', '..RSSR..', '..SSSS..', '..SBBS..', '..SSSS..', '.RSSSSR.', 'RR.OO.RR', '...YY...'] },
  { name: '무당벌레', lv: 3, rows: ['...KK...', '..KKKK..', '.RRKKRR.', 'RKRKKRKR', 'RRRKKRRR', 'RKRKKRKR', '.RRKKRR.', '..K..K..'] },
];

export function makeSymm(g) {
  const lv = g <= 2 ? 1 : g <= 4 ? 2 : 3;
  const art = pick(SYM_ART.filter((a) => a.lv <= lv && (lv === 1 || a.lv >= lv - 1)));
  let grid = art.rows.map((r) => r.split(''));
  const horiz = g >= 5 && Math.random() < 0.5; // 고학년은 위아래 대칭도
  if (horiz) grid = grid[0].map((_, c) => grid.map((row) => row[c])); // 돌려서 위아래 대칭으로
  const given = g <= 2 ? 0 : rnd(2); // 0: 왼쪽(위쪽) 반을 주고 1: 오른쪽(아래쪽) 반을 준다
  return { type: 'symm', grid, horiz, given, name: art.name, q: `${horiz ? '위아래' : '양옆'}이 거울처럼 똑같은 "${art.name}" 그림이에요.\n나머지 반쪽을 똑같이 색칠해 완성해요!`, ex: `${horiz ? '가운데 선을 접으면 위아래가' : '가운데 선을 접으면 양쪽이'} 딱 겹쳐요. 이런 모양을 "대칭"이라고 해요.` };
}

function symmPuzzle(pz, api) {
  const { grid, horiz, given } = pz;
  const N = grid.length; const M = grid[0].length;
  const half = horiz ? N / 2 : M / 2;
  const isGiven = (r, c) => { const k = horiz ? r : c; return given === 0 ? k < half : k >= half; };
  const mine = grid.map((row, r) => row.map((ch, c) => (isGiven(r, c) ? ch : '.')));
  const colors = [...new Set(grid.flat().filter((ch) => ch !== '.'))];
  let brush = colors[0];
  const board = el('div', `ap-symm${horiz ? ' horiz' : ''}`); board.style.setProperty('--n', M);
  const cells = [];
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < M; c++) {
      const d = el('div', `cell${isGiven(r, c) ? ' given' : ''}`); d.dataset.r = r; d.dataset.c = c;
      if (!horiz && c === half) d.classList.add('ax'); if (horiz && r === half) d.classList.add('ax');
      cells.push(d); board.append(d);
    }
  }
  const paint = () => cells.forEach((d) => { const ch = mine[d.dataset.r][d.dataset.c]; d.style.background = ch === '.' ? '' : SYM_COL[ch]; d.classList.toggle('on', ch !== '.'); });
  let dragging = null;
  const hit = (e) => { const t = document.elementFromPoint(e.clientX, e.clientY); return t && t.parentNode === board && !t.classList.contains('given') ? t : null; };
  const apply = (d) => { const r = +d.dataset.r; const c = +d.dataset.c; const v = dragging; if (mine[r][c] === v) return; mine[r][c] = v; d.classList.remove('bad'); paint(); beep(v === '.' ? 300 : 620, 0.04, 'sine', 0.06); };
  board.addEventListener('pointerdown', (e) => {
    const d = hit(e); if (!d) return; e.preventDefault();
    const cur = mine[d.dataset.r][d.dataset.c];
    dragging = brush === 'erase' || cur === brush ? '.' : brush; // 같은 색을 다시 누르면 지워진다
    apply(d);
  });
  board.addEventListener('pointermove', (e) => { if (dragging == null) return; const d = hit(e); if (d) apply(d); });
  const stop = () => { dragging = null; };
  window.addEventListener('pointerup', stop); window.addEventListener('pointercancel', stop);
  api.setCleanup(() => { window.removeEventListener('pointerup', stop); window.removeEventListener('pointercancel', stop); });
  const pal = el('div', 'ap-pal');
  const choose = (b, v) => { brush = v; pal.querySelectorAll('button').forEach((x) => x.classList.toggle('sel', x === b)); };
  colors.forEach((ch, i) => { const b = btn(`ap-paint${i === 0 ? ' sel' : ''}`, `<i style="background:${SYM_COL[ch]}"></i>${SYM_NAME[ch]}`); b.addEventListener('click', () => choose(b, ch)); pal.append(b); });
  const er = btn('ap-paint', '<i class="erase">🧽</i>지우개'); er.addEventListener('click', () => choose(er, 'erase')); pal.append(er);
  const actions = el('div', 'pz-actions');
  const check = btn('ok', '🪞 다 칠했어요!');
  check.addEventListener('click', () => {
    const bad = cells.filter((d) => !d.classList.contains('given') && mine[d.dataset.r][d.dataset.c] !== grid[d.dataset.r][d.dataset.c]);
    if (!bad.length) { board.classList.add('done'); api.win(); return; }
    api.wrong(`${bad.length}칸이 달라요. 가운데 선에서 같은 거리에 있는 칸끼리 비교해 봐요!`);
  });
  actions.append(check);
  api.body.append(pal, board, actions);
  paint();
  api.onHint1 = () => { board.classList.add('showax'); return `🪞 반짝이는 가운데 선에 거울을 세웠다고 생각해요. 선 바로 옆 칸부터 하나씩 맞춰 봐요.`; };
  api.onHint2 = () => {
    const bad = cells.filter((d) => !d.classList.contains('given') && mine[d.dataset.r][d.dataset.c] !== grid[d.dataset.r][d.dataset.c]);
    bad.forEach((d) => { d.classList.remove('bad'); void d.offsetWidth; d.classList.add('bad'); });
    api.say(`💡 깜빡이는 ${bad.length}칸을 고쳐 봐요!`, 'hint');
  };
}

// ------------------------------------------------------------
// 🔍 틀린 그림 찾기: 매번 새로 만드는 두 그림에서 다른 곳 찾기
const SKY = ['☁️', '☀️', '🐦', '🎈', '🦋', '🌈', '🪁', '🌙'];
const LAND = ['🌳', '🌷', '🌻', '🏠', '🐶', '🐱', '🐰', '🍄', '🐞', '🍎', '🚗', '⚽', '🐢', '🌲', '🐥', '🎁', '🧸', '🐿️'];
const HUE_OK = new Set(['🎈', '🌷', '🌻', '🏠', '🍄', '🍎', '🚗', '🎁', '🌳', '🌲', '🪁', '🐞', '🦋', '🐢', '🐥']);

export function makeSpot(g) {
  const nDiff = g <= 2 ? 3 : g <= 4 ? 4 : 5;
  const cols = 4; const rows = g <= 2 ? 3 : 4;
  const items = [];
  const sky = shuffle(SKY); const land = shuffle(LAND);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (g <= 2 && Math.random() < 0.15) continue;
      const e = r === 0 ? sky.pop() : land.pop();
      items.push({ e, x: (c + 0.5) / cols * 100 + (Math.random() - 0.5) * 12, y: r === 0 ? 14 + Math.random() * 6 : 30 + (r - 1 + 0.5) / (rows - 1) * 64 + (Math.random() - 0.5) * 6, s: 0.9 + Math.random() * 0.35 });
    }
  }
  const kinds = ['gone', 'swap', 'hue', 'big', 'move'];
  const diffs = [];
  for (const i of shuffle(items.map((_, k) => k))) {
    if (diffs.length >= nDiff) break;
    const it = items[i];
    const ks = shuffle(kinds).filter((k) => (k !== 'hue' || HUE_OK.has(it.e)) && (k !== 'move' || g >= 3));
    const k = ks[0];
    const d = { i, k, x: it.x, y: it.y };
    if (k === 'swap') { const pool = it.y < 26 ? SKY : LAND; d.e = pick(pool.filter((p) => p !== it.e && !items.some((o) => o.e === p))); }
    if (k === 'move') { const dx = it.x < 50 ? 13 : -13; d.x2 = it.x + dx; }
    diffs.push(d);
  }
  return { type: 'spot', items, diffs, q: `두 그림에서 다른 곳 ${nDiff}개를 찾아 눌러요! 🔍` };
}

function spotPuzzle(pz, api) {
  const wrap = el('div', 'ap-spot');
  const left = el('div', 'ap-pic'); const right = el('div', 'ap-pic');
  const dmap = new Map(pz.diffs.map((d) => [d.i, d]));
  pz.items.forEach((it, i) => {
    const mk = (side) => {
      const d = dmap.get(i);
      if (side && d?.k === 'gone') return null;
      const s = el('span', 'obj', side && d?.k === 'swap' ? d.e : it.e);
      let x = it.x; let sc = it.s; let f = '';
      if (side && d?.k === 'move') x = d.x2;
      if (side && d?.k === 'big') sc *= 1.6;
      if (side && d?.k === 'hue') f = 'hue-rotate(150deg) saturate(1.4)';
      s.style.left = `${x}%`; s.style.top = `${it.y}%`; s.style.fontSize = `calc(var(--u) * ${sc})`; if (f) s.style.filter = f;
      return s;
    };
    const a = mk(false); const b = mk(true); if (a) left.append(a); if (b) right.append(b);
  });
  const found = new Set();
  const status = el('div', 'ap-found');
  const paintStatus = () => { status.innerHTML = pz.diffs.map((_, k) => (k < found.size ? '⭕' : '⚪')).join(' '); };
  const mark = (d, cls = 'ring') => {
    for (const pic of [left, right]) {
      const pts = d.k === 'move' ? [d.x, d.x2] : [d.x];
      for (const x of pts) { const m = el('i', cls); m.style.left = `${x}%`; m.style.top = `${d.y}%`; pic.append(m); if (cls === 'flash') setTimeout(() => m.remove(), 1800); }
    }
  };
  let miss = 0;
  const onTap = (pic) => (e) => {
    const r = pic.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100; const y = ((e.clientY - r.top) / r.height) * 100;
    const near = (dx, dy) => Math.hypot(dx, (dy * r.height) / r.width) < 11;
    const d = pz.diffs.find((q) => !found.has(q) && (near(x - q.x, y - q.y) || (q.k === 'move' && near(x - q.x2, y - q.y))));
    if (d) {
      found.add(d); mark(d); paintStatus(); miss = 0;
      beep(660 + found.size * 90, 0.1, 'sine', 0.14);
      if (found.size === pz.diffs.length) api.win(); else api.say(`👀 찾았어요! 이제 ${pz.diffs.length - found.size}개 남았어요.`, 'ok');
      return;
    }
    const m = el('i', 'miss', '✖'); m.style.left = `${x}%`; m.style.top = `${y}%`; pic.append(m); setTimeout(() => m.remove(), 700);
    miss += 1;
    if (miss >= 3) { miss = 0; api.wrong('거기는 두 그림이 같아요. 하나씩 천천히 비교해 봐요!'); } else beep(220, 0.06, 'square', 0.04);
  };
  left.addEventListener('pointerdown', onTap(left)); right.addEventListener('pointerdown', onTap(right));
  wrap.append(left, right);
  api.body.append(status, wrap);
  paintStatus();
  const where = (d) => `${d.y < 40 ? '위쪽' : d.y < 70 ? '가운데' : '아래쪽'} ${d.x < 35 ? '왼쪽' : d.x < 65 ? '가운데' : '오른쪽'}`.replace('가운데 가운데', '한가운데');
  api.onHint1 = () => { const d = pz.diffs.find((q) => !found.has(q)); return d ? `🔍 그림의 ${where(d)}을 잘 봐요!` : ''; };
  api.onHint2 = () => { const d = pz.diffs.find((q) => !found.has(q)); if (d) { mark(d, 'flash'); api.say('💡 반짝이는 곳을 눌러 봐요!', 'hint'); } };
}

// ------------------------------------------------------------
// 🎡 색상환 빈칸 채우기 (+ 고학년은 보색 찾기)
const WHEEL10 = [['빨강', '#e53935'], ['주황', '#fb8c00'], ['노랑', '#fdd835'], ['연두', '#9ccc3c'], ['초록', '#43a047'], ['청록', '#00a59a'], ['파랑', '#1e63d6'], ['남색', '#283593'], ['보라', '#8e24aa'], ['자주', '#c2185b']];
const WHEEL6 = [['빨강', '#e53935'], ['주황', '#fb8c00'], ['노랑', '#fdd835'], ['초록', '#43a047'], ['파랑', '#1e63d6'], ['보라', '#8e24aa']];
const EXTRA = [['갈색', '#795548'], ['회색', '#9e9e9e'], ['분홍', '#f48fb1'], ['하늘색', '#81d4fa']];

export function makeWheel(g) {
  const wheel = g <= 2 ? WHEEL6 : WHEEL10;
  const nBlank = g <= 2 ? 2 : g <= 4 ? 3 : 4;
  const blanks = shuffle(wheel.map((_, i) => i)).slice(0, nBlank);
  const extra = shuffle(EXTRA).slice(0, g <= 2 ? 0 : g <= 4 ? 1 : 2);
  const comp = g >= 4 ? rnd(wheel.length) : -1;
  return { type: 'wheel', wheel, blanks, extra, comp, q: `${g <= 2 ? '무지개 색 동그라미' : '색상환'}의 빈칸(?)에 알맞은 색을 넣어요.\n아래 물감을 누른 다음, 넣을 칸을 눌러요.`, ex: g >= 4 ? '색상환에서 서로 마주 보는 색을 "보색"이라고 해요. 보색끼리 두면 서로 더 또렷해 보여요.' : '이웃한 두 색을 섞으면 그 사이 색이 돼요.' };
}

function wheelPuzzle(pz, api) {
  const { wheel, blanks, comp } = pz;
  const n = wheel.length;
  const filled = new Set(wheel.map((_, i) => i).filter((i) => !blanks.includes(i)));
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 300 300'); svg.setAttribute('class', 'ap-wheel');
  const C = 150; const R1 = 142; const R0 = 58;
  const pt = (r, a) => [C + r * Math.sin(a), C - r * Math.cos(a)];
  const segs = [];
  for (let i = 0; i < n; i++) {
    const a0 = ((i - 0.5) / n) * Math.PI * 2; const a1 = ((i + 0.5) / n) * Math.PI * 2;
    const [x0, y0] = pt(R1, a0); const [x1, y1] = pt(R1, a1); const [x2, y2] = pt(R0, a1); const [x3, y3] = pt(R0, a0);
    const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'seg');
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', `M${x0},${y0} A${R1},${R1} 0 0 1 ${x1},${y1} L${x2},${y2} A${R0},${R0} 0 0 0 ${x3},${y3} Z`);
    const [tx, ty] = pt((R0 + R1) / 2, (i / n) * Math.PI * 2);
    const t = document.createElementNS(NS, 'text'); t.setAttribute('x', tx); t.setAttribute('y', ty + 6);
    g.append(p, t); svg.append(g); segs.push({ g, p, t });
  }
  const star = document.createElementNS(NS, 'text'); star.setAttribute('class', 'star'); svg.append(star);
  const paint = () => segs.forEach((s, i) => {
    const on = filled.has(i);
    s.p.setAttribute('fill', on ? wheel[i][1] : '#fffaf0'); s.g.classList.toggle('blank', !on);
    s.t.textContent = on ? wheel[i][0] : '?'; s.t.setAttribute('fill', on && ['노랑', '연두'].includes(wheel[i][0]) ? '#5b3a1e' : on ? '#fff' : '#b08a5a');
  });
  const tray = el('div', 'ap-tray');
  let sel = null;
  const chips = shuffle([...blanks.map((i) => wheel[i]), ...pz.extra]);
  chips.forEach(([name, col]) => {
    const b = btn('ap-chip', `<i style="background:${col}"></i>${name}`);
    b.addEventListener('click', () => { if (b.disabled) return; sel = sel === b ? null : b; tray.querySelectorAll('.ap-chip').forEach((x) => x.classList.toggle('sel', x === sel)); if (sel) api.say(`"${name}"${josa(name, '을', '를')} 넣을 빈칸(?)을 눌러요.`); });
    b.dataset.name = name; tray.append(b);
  });
  let phase = 1;
  const startComp = () => {
    phase = 2;
    const [sx, sy] = pt(R0 - 22, (comp / n) * Math.PI * 2);
    star.setAttribute('x', sx); star.setAttribute('y', sy + 8); star.textContent = '⭐';
    segs[comp].g.classList.add('starred');
    tray.hidden = true;
    api.say(`👏 색상환 완성! 마지막 문제:\n⭐ 표시한 "${wheel[comp][0]}"의 보색(마주 보는 색)을 눌러요.`, 'ok');
  };
  segs.forEach((s, i) => s.g.addEventListener('click', () => {
    if (phase === 2) {
      if (i === comp) return;
      if (i === (comp + n / 2) % n) { s.g.classList.add('picked'); api.win(); } else api.wrong('보색은 색상환에서 정반대쪽, 딱 마주 보는 자리에 있어요.');
      return;
    }
    if (filled.has(i)) return;
    if (!sel) { api.say('먼저 아래에서 넣을 물감을 눌러요.', 'hint'); return; }
    if (sel.dataset.name === wheel[i][0]) {
      filled.add(i); sel.disabled = true; sel.classList.remove('sel'); sel = null; paint(); beep(700, 0.1, 'sine', 0.14);
      if (filled.size === n) { if (comp >= 0) startComp(); else api.win(); } else api.say('딩동! 다음 빈칸도 채워 봐요.', 'ok');
    } else {
      sel.classList.remove('sel'); sel = null; tray.querySelectorAll('.ap-chip').forEach((x) => x.classList.remove('sel'));
      api.wrong('그 자리에는 다른 색이 와요. 양옆 두 색을 섞으면 어떤 색이 될까요?');
    }
  }));
  api.body.append(svg, tray);
  paint();
  api.onHint1 = () => {
    if (phase === 2) return '🎯 ⭐에서 가운데 구멍을 지나 곧게 선을 그어 봐요. 선이 닿는 반대편 색이에요!';
    const i = blanks.find((b) => !filled.has(b));
    return `🌈 색상환은 무지개 차례로 돌아가요. "${wheel[(i + n - 1) % n][0]}"${josa(wheel[(i + n - 1) % n][0], '과', '와')} "${wheel[(i + 1) % n][0]}" 사이에는 두 색을 섞은 색이 와요.`;
  };
  api.onHint2 = () => {
    if (phase === 2) { segs[(comp + n / 2) % n].g.classList.add('flash'); api.say('💡 반짝이는 칸이에요!', 'hint'); return; }
    const i = blanks.find((b) => !filled.has(b)); api.say(`💡 빈칸 하나는 "${wheel[i][0]}"이에요!`, 'hint');
  };
}

export const ART_RENDER = { drops: dropsPuzzle, symm: symmPuzzle, spot: spotPuzzle, wheel: wheelPuzzle };
export function artPuzzles(g) {
  const makers = shuffle([makeDrops, makeSymm, makeSpot, makeWheel]).slice(0, 3);
  return makers.map((f) => f(g));
}
