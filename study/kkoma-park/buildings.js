// 꼬마 탐험대 공원의 건물들: 건물마다 생김새가 다른 집
// 모두 정면(문)이 +z 쪽을 본다. 크기 단위는 공원과 같다 (캐릭터 키 ≈ 2).
import { THREE, toon, part, at, sph, cyl, box, OUTLINE } from './toon.js';

// ---------- 무늬 그림 (지붕 기와·벽돌·돌·널빤지) ----------
const texCache = new Map();
function pattern(kind, color) {
  const key = `${kind}|${color}`;
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const x = c.getContext('2d');
  const base = new THREE.Color(color);
  const shade = (k) => `#${base.clone().multiplyScalar(k).getHexString()}`;
  x.fillStyle = color; x.fillRect(0, 0, 128, 128);
  if (kind === 'tile') {
    for (let r = 0; r < 8; r++) {
      const y = r * 16; const off = r % 2 ? 8 : 0;
      x.fillStyle = shade(0.82); x.fillRect(0, y + 13, 128, 3);
      for (let i = -1; i < 9; i++) { x.strokeStyle = shade(0.75); x.lineWidth = 2; x.beginPath(); x.arc(i * 16 + off + 8, y + 2, 8, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke(); }
      x.fillStyle = shade(1.12); x.fillRect(0, y + 2, 128, 2);
    }
  }
  if (kind === 'brick') {
    for (let r = 0; r < 8; r++) { const off = r % 2 ? 16 : 0; for (let i = -1; i < 5; i++) { x.fillStyle = shade(0.88 + ((r * 7 + i * 3) % 5) * 0.04); x.fillRect(i * 32 + off + 2, r * 16 + 2, 28, 12); } }
  }
  if (kind === 'stone') {
    x.fillStyle = shade(0.8); x.fillRect(0, 0, 128, 128);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { x.fillStyle = shade(0.92 + ((r + i * 2) % 4) * 0.05); x.beginPath(); x.roundRect(i * 32 + (r % 2) * 14 - 6, r * 32 + 3, 29, 27, 8); x.fill(); }
  }
  if (kind === 'plank') {
    for (let i = 0; i < 8; i++) { x.fillStyle = shade(0.9 + (i % 3) * 0.06); x.fillRect(i * 16, 0, 15, 128); x.fillStyle = shade(0.7); x.fillRect(i * 16 + 15, 0, 1, 128); }
  }
  if (kind === 'stripe') { for (let i = 0; i < 8; i += 2) { x.fillStyle = '#ffffff'; x.fillRect(i * 16, 0, 16, 128); } }
  if (kind === 'mow') { for (let i = 0; i < 8; i += 2) { x.fillStyle = shade(1.12); x.fillRect(i * 16, 0, 16, 128); } }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  texCache.set(key, t);
  return t;
}
const matCache = new Map();
export function texMat(kind, color, rx = 1, ry = 1) {
  const key = `${kind}|${color}|${rx}|${ry}`;
  if (matCache.has(key)) return matCache.get(key);
  const t = pattern(kind, color).clone(); t.needsUpdate = true; t.repeat.set(rx, ry);
  const m = toon('#ffffff', { map: t });
  matCache.set(key, m);
  return m;
}

// ---------- 부품 ----------
const P = (g, geo, color, x, y, z, o) => { const p = at(part(geo, color, o), x, y, z); g.add(p); return p; };
const M = (g, geo, mat, x, y, z, o = {}) => { const p = at(part(geo, '#fff', { ...o, mat }), x, y, z); g.add(p); return p; };

// 박공지붕: 두 장의 기와판 + 양쪽 삼각 벽 + 용마루
function gableRoof(g, { w, d, rise, y, color, wall, over = 0.6, z = 0 }) {
  const half = w / 2 + over; const slope = Math.hypot(half, rise); const ang = Math.atan2(rise, half);
  for (const s of [-1, 1]) {
    const plate = M(g, box(slope + 0.1, 0.3, d + over * 2), texMat('tile', color, slope / 2.2, (d + over * 2) / 2.2), s * half / 2, y + rise / 2 + 0.12, z, { t: 0.04 });
    plate.rotation.z = -s * ang;
  }
  const tri = new THREE.Shape(); tri.moveTo(-w / 2, 0); tri.lineTo(0, rise); tri.lineTo(w / 2, 0); tri.closePath();
  const tg = new THREE.ExtrudeGeometry(tri, { depth: d, bevelEnabled: false }); tg.translate(0, 0, -d / 2);
  P(g, tg, wall, 0, y, z, { t: 0.03 });
  const ridge = P(g, cyl(0.2, 0.2, d + over * 2 + 0.1, 8), new THREE.Color(color).multiplyScalar(0.75).getStyle(), 0, y + rise + 0.18, z, { t: 0.02 });
  ridge.rotation.x = Math.PI / 2;
}
// 창문: 테두리·유리·십자 창살·덧창·꽃상자
export function windowAt(g, x, y, z, { w = 1.3, h = 1.4, shutter = '#4f8f4a', flowers = true, round = false } = {}) {
  if (round) {
    const fr = P(g, cyl(w / 2 + 0.12, w / 2 + 0.12, 0.2, 20), '#ffffff', x, y, z + 0.05, { t: 0.02 }); fr.rotation.x = Math.PI / 2;
    const gl = at(new THREE.Mesh(cyl(w / 2, w / 2, 0.22, 20), toon('#8fd3ff')), x, y, z + 0.07); gl.rotation.x = Math.PI / 2; g.add(gl);
    g.add(at(new THREE.Mesh(box(w, 0.08, 0.25), toon('#ffffff')), x, y, z + 0.1)); g.add(at(new THREE.Mesh(box(0.08, w, 0.25), toon('#ffffff')), x, y, z + 0.1));
    return;
  }
  P(g, box(w + 0.25, h + 0.25, 0.18), '#ffffff', x, y, z + 0.04, { t: 0.02 });
  g.add(at(new THREE.Mesh(box(w, h, 0.2), toon('#8fd3ff')), x, y, z + 0.06));
  g.add(at(new THREE.Mesh(box(w * 0.4, h * 0.35, 0.21), toon('#d6f1ff')), x - w * 0.2, y + h * 0.22, z + 0.07));
  g.add(at(new THREE.Mesh(box(w, 0.09, 0.24), toon('#ffffff')), x, y, z + 0.09)); g.add(at(new THREE.Mesh(box(0.09, h, 0.24), toon('#ffffff')), x, y, z + 0.09));
  if (shutter) for (const s of [-1, 1]) P(g, box(w * 0.42, h + 0.1, 0.12), shutter, x + s * (w / 2 + w * 0.26), y, z + 0.06, { t: 0.02 });
  if (flowers) {
    P(g, box(w + 0.3, 0.32, 0.45), '#a8743e', x, y - h / 2 - 0.25, z + 0.25, { t: 0.02 });
    for (let i = 0; i < 5; i++) P(g, sph(0.13, 6, 5), ['#ff6b8b', '#ffd23f', '#ffffff', '#c56cf0', '#ff9f43'][i], x - w / 2 + 0.1 + i * (w / 4.2), y - h / 2 - 0.02, z + 0.3, { line: false });
    for (let i = 0; i < 3; i++) P(g, sph(0.16, 6, 5), '#5cb85c', x - w / 3 + i * w / 3, y - h / 2 - 0.08, z + 0.22, { line: false });
  }
}
// 문: 위가 둥근 나무문·손잡이·디딤돌·작은 차양
export function doorAt(g, x, z, { w = 1.4, h = 2.2, color = '#a8743e', awning = null, steps = true } = {}) {
  P(g, box(w + 0.3, h + 0.15, 0.2), '#ffffff', x, h / 2 + 0.1, z + 0.02, { t: 0.02 });
  M(g, box(w, h - w / 2, 0.24), texMat('plank', color, 0.5, 1), x, (h - w / 2) / 2 + 0.1, z + 0.05, { t: 0.02 });
  const top = M(g, new THREE.CylinderGeometry(w / 2, w / 2, 0.24, 16, 1, false, -Math.PI / 2, Math.PI), texMat('plank', color, 0.5, 0.5), x, h - w / 2 + 0.1, z + 0.05, { t: 0.02 });
  top.rotation.x = Math.PI / 2; top.rotation.y = Math.PI / 2;
  P(g, sph(0.09, 8, 6), '#ffd23f', x + w * 0.3, h * 0.45, z + 0.22, { line: false });
  if (steps) { M(g, box(w + 1.0, 0.25, 0.8), texMat('stone', '#c9c2b4', 1, 0.5), x, 0.12, z + 0.45, { t: 0.02 }); }
  if (awning) {
    const aw = M(g, box(w + 1.2, 0.18, 1.2), texMat('stripe', awning, 1, 1), x, h + 0.55, z + 0.55, { t: 0.02 }); aw.rotation.x = 0.35;
  }
}
function chimney(g, x, y, z, h = 1.8) {
  M(g, box(0.9, h, 0.9), texMat('brick', '#b55a3c', 0.6, h / 1.6), x, y + h / 2, z, { t: 0.03 });
  P(g, box(1.1, 0.25, 1.1), '#8a3e28', x, y + h + 0.1, z, { t: 0.02 });
}
// 벽 (기초 돌 + 회벽 + 나무 뼈대)
function walls(g, { w, d, h, wall, frame = '#7a4a24', kind = null }) {
  M(g, box(w + 0.4, 0.6, d + 0.4), texMat('stone', '#c9c2b4', w / 3, 0.4), 0, 0.3, 0, { t: 0.04 });
  if (kind) M(g, box(w, h, d), texMat(kind, wall, w / 3, h / 3), 0, 0.6 + h / 2, 0, { t: 0.04 });
  else P(g, box(w, h, d), wall, 0, 0.6 + h / 2, 0, { t: 0.04 });
  if (frame) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) P(g, box(0.32, h + 0.05, 0.32), frame, sx * (w / 2 - 0.02), 0.6 + h / 2, sz * (d / 2 - 0.02), { t: 0.02 });
    P(g, box(w + 0.1, 0.28, 0.3), frame, 0, 0.6 + h, d / 2, { t: 0.02 });
    P(g, box(w + 0.1, 0.22, 0.28), frame, 0, 0.7, d / 2, { t: 0.02 });
  }
}
// 간판: 앞에 매다는 나무판 + 그림
function hangingSign(g, x, y, z, emoji, color = '#f6e1b8') {
  P(g, box(0.12, 0.12, 1.2), '#3b3b4f', x, y + 0.75, z + 0.6, { t: 0.01 });
  const b = P(g, box(1.6, 1.1, 0.14), color, x, y, z + 1.1, { t: 0.02 });
  const c = document.createElement('canvas'); c.width = c.height = 128; const cx = c.getContext('2d'); cx.font = '96px sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(emoji, 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
  pl.position.set(x, y, z + 1.18); g.add(pl);
  return b;
}
export function emblem(g, x, y, z, emoji, size = 1.6) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const cx = c.getContext('2d'); cx.font = '100px sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(emoji, 64, 72);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
  pl.position.set(x, y, z); g.add(pl); return pl;
}

// ============================================================
// 구역별 건물
// ============================================================
export function buildBuilding(id) {
  const g = new THREE.Group();
  const B = BUILDERS[id] || BUILDERS.kor;
  const info = B(g);
  g.userData = { door: info.door, w: info.w, d: info.d, spinners: info.spinners || [], obs: info.obs || [], front: info.front || 0, sign: info.sign || null };
  g.traverse((o) => { if (o.isMesh && !o.userData.outline) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

const BUILDERS = {
  // 📚 이야기 숲 도서관: 2층 나무 뼈대 집, 동그란 창, 펼친 책 간판, 벽에 덩굴
  kor(g) {
    const w = 8; const d = 6; const h = 5;
    walls(g, { w, d, h, wall: '#f8ecd2', frame: '#6b4226' });
    P(g, box(w + 0.1, 0.24, 0.3), '#6b4226', 0, 0.6 + h / 2, d / 2, { t: 0.02 });
    for (const sx of [-1, 1]) { const br = P(g, box(0.22, h / 2 * 1.15, 0.26), '#6b4226', sx * w * 0.3, 0.6 + h * 0.75, d / 2 + 0.02, { t: 0.01 }); br.rotation.z = sx * 0.7; }
    gableRoof(g, { w, d, rise: 3, y: 0.6 + h, color: '#4f8f4a', wall: '#f8ecd2' });
    windowAt(g, -2.6, 2.1, d / 2, { shutter: '#4f8f4a' }); windowAt(g, 2.6, 2.1, d / 2, { shutter: '#4f8f4a' });
    windowAt(g, -2.4, 4.4, d / 2, { w: 1.1, h: 1.1, shutter: null, flowers: false }); windowAt(g, 2.4, 4.4, d / 2, { w: 1.1, h: 1.1, shutter: null, flowers: false });
    windowAt(g, 0, 7.0, d / 2 + 0.02, { w: 1.2, round: true });
    doorAt(g, 0, d / 2, { awning: null });
    // 펼친 책 간판
    const bk = new THREE.Group(); for (const s of [-1, 1]) { const pg = at(part(box(1.3, 0.12, 1.6), '#ffffff'), s * 0.62, 0, 0); pg.rotation.z = s * 0.28; bk.add(pg); } bk.add(at(part(box(2.8, 0.14, 1.7), '#e8574d'), 0, -0.12, 0)); bk.position.set(0, 3.95, d / 2 + 0.35); bk.rotation.x = Math.PI / 2 - 0.2; g.add(bk);
    chimney(g, 2.6, 6.8, -1, 1.6);
    // 덩굴
    for (let i = 0; i < 14; i++) P(g, sph(0.25, 6, 5), i % 4 ? '#4caf50' : '#ff8fb1', -w / 2 - 0.1 + (i % 3) * 0.3, 0.8 + i * 0.32, d / 2 - 0.2 - (i % 2) * 0.4, { line: false });
    // 책 수레
    P(g, box(1.6, 0.8, 0.9), '#a8743e', 3.8, 0.4, d / 2 + 1.6); ['#e8574d', '#3c8dde', '#f2a516', '#2bab6b'].forEach((c, i) => P(g, box(0.28, 0.6, 0.7), c, 3.3 + i * 0.32, 1.1, d / 2 + 1.6, { t: 0.01 }));
    return { w, d, door: [0, d / 2 + 1.6] };
  },

  // 🔤 ABC 놀이터: 알록달록 유치원 집 + 미끄럼틀·그네·글자 블록
  eng(g) {
    const w = 7; const d = 5.5; const h = 3.8;
    walls(g, { w, d, h, wall: '#fff0f5', frame: '#5aa9f0' });
    gableRoof(g, { w, d, rise: 2.4, y: 0.6 + h, color: '#5aa9f0', wall: '#fff0f5' });
    windowAt(g, -2.1, 2.3, d / 2, { shutter: '#ffd23f' }); windowAt(g, 2.1, 2.3, d / 2, { shutter: '#ff6b8b' });
    doorAt(g, 0, d / 2, { color: '#ffd23f', awning: '#ff6b8b' });
    // 지붕 위 ABC 블록
    [['#ff6b8b', -1.1], ['#ffd23f', 0], ['#1dd1a1', 1.1]].forEach(([c, x]) => P(g, box(0.9, 0.9, 0.9), c, x, 0.6 + h + 2.4 + 0.2 - Math.abs(x) * 0.6, d / 2 + 0.4));
    emblem(g, -1.1, 0.6 + h + 1.95, d / 2 + 0.87, 'A', 0.7); emblem(g, 0, 0.6 + h + 2.6, d / 2 + 0.87, 'B', 0.7); emblem(g, 1.1, 0.6 + h + 1.95, d / 2 + 0.87, 'C', 0.7);
    // 미끄럼틀
    P(g, box(0.15, 2.4, 0.15), '#ff9f43', 5.0, 1.2, -0.6); P(g, box(0.15, 2.4, 0.15), '#ff9f43', 6.1, 1.2, -0.6);
    P(g, box(1.4, 0.15, 1.4), '#ff9f43', 5.55, 2.4, -0.6); const sl = P(g, box(1.0, 0.12, 3.9), '#ffd23f', 5.55, 1.3, 1.0); sl.rotation.x = 0.6;
    for (let i = 0; i < 4; i++) P(g, box(1.0, 0.08, 0.08), '#ffffff', 5.55, 0.5 + i * 0.5, -1.35, { t: 0.01 });
    // 그네
    for (const s of [-1, 1]) { const leg = P(g, box(0.15, 2.8, 0.15), '#3c8dde', -5.2 + s * 1.2, 1.4, 0.8); leg.rotation.z = s * 0.15; }
    P(g, box(2.8, 0.15, 0.15), '#3c8dde', -5.2, 2.8, 0.8); P(g, box(0.7, 0.1, 0.4), '#ff6b8b', -5.2, 0.7, 0.8);
    for (const s of [-1, 1]) g.add(at(new THREE.Mesh(cyl(0.02, 0.02, 2.1, 4), toon(OUTLINE)), -5.2 + s * 0.3, 1.75, 0.8));
    return { w: w + 6, d, door: [0, d / 2 + 1.6] };
  },

  // 🏰 숫자 성: 성벽·둥근 탑 둘·뾰족 지붕·깃발·아치 성문
  math(g) {
    const w = 8; const d = 5; const h = 4.2;
    M(g, box(w, h, d), texMat('stone', '#f2d58a', w / 2.5, h / 2.5), 0, h / 2, 0, { t: 0.05 });
    for (let i = -3; i <= 3; i++) M(g, box(0.8, 0.8, d * 0.3), texMat('stone', '#f2d58a', 0.3, 0.3), i * 1.15, h + 0.4, d / 2 - d * 0.15, { t: 0.03 });
    for (const s of [-1, 1]) {
      M(g, cyl(1.5, 1.6, 7, 16), texMat('stone', '#f6e2a6', 3, 2.5), s * (w / 2 + 0.6), 3.5, 0.2, { t: 0.05 });
      P(g, new THREE.ConeGeometry(1.9, 2.6, 16), '#ff6b8b', s * (w / 2 + 0.6), 8.3, 0.2, { t: 0.05 });
      P(g, cyl(0.05, 0.05, 1.4, 6), '#5b3a1e', s * (w / 2 + 0.6), 10.2, 0.2, { t: 0.01 });
      const fl = P(g, box(0.9, 0.55, 0.06), s < 0 ? '#3c8dde' : '#ffd23f', s * (w / 2 + 0.6) + 0.45, 10.6, 0.2, { t: 0.01 }); void fl;
      windowAt(g, s * (w / 2 + 0.6), 5.2, 1.65, { w: 0.6, h: 1.0, shutter: null, flowers: false });
    }
    // 아치 성문
    const gate = M(g, new THREE.CylinderGeometry(1.4, 1.4, 0.3, 16, 1, false, -Math.PI / 2, Math.PI), texMat('plank', '#8a5a34', 1, 0.5), 0, 2.2, d / 2 + 0.02, { t: 0.02 }); gate.rotation.x = Math.PI / 2; gate.rotation.y = Math.PI / 2;
    M(g, box(2.8, 2.2, 0.3), texMat('plank', '#8a5a34', 1, 1), 0, 1.1, d / 2 + 0.02, { t: 0.02 });
    for (let i = -1; i <= 1; i++) g.add(at(new THREE.Mesh(box(0.08, 3.4, 0.34), toon('#5b3a1e')), i * 0.7, 1.7, d / 2 + 0.06));
    // 숫자 깃발
    [['1', '#48b4e8', -2.6], ['+', '#1dd1a1', 2.6]].forEach(([t, c, x]) => { P(g, box(1.1, 1.6, 0.1), c, x, 2.6, d / 2 + 0.06, { t: 0.01 }); emblem(g, x, 2.6, d / 2 + 0.13, t, 0.9); });
    M(g, box(4, 0.25, 1.2), texMat('stone', '#c9c2b4', 1.5, 0.5), 0, 0.12, d / 2 + 0.8, { t: 0.02 });
    return { w: w + 3, d, door: [0, d / 2 + 1.6] };
  },

  // 🔭 반짝 별 관측소: 둥근 돌탑 + 열린 돔 + 망원경 + 별 간판, 옆에 작은 연구실
  sci(g) {
    M(g, cyl(3.2, 3.4, 4.6, 24), texMat('stone', '#e8e4f2', 6, 2), 0, 2.3, 0, { t: 0.05 });
    P(g, cyl(3.5, 3.5, 0.4, 24), '#7f6cf0', 0, 4.7, 0, { t: 0.03 });
    P(g, new THREE.SphereGeometry(3.3, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), '#5b6cff', 0, 4.8, 0, { t: 0.05 });
    P(g, box(1.2, 3.2, 3.4), '#2b2b4a', 0, 6.6, 1.3, { t: 0.02 });
    const tel = P(g, cyl(0.45, 0.6, 3.2, 14), '#d6d6e6', 0, 7.2, 1.9, { t: 0.03 }); tel.rotation.x = -0.75;
    P(g, cyl(0.5, 0.5, 0.3, 14), '#3b3b4f', 0, 8.3, 3.0, { t: 0.02 }).rotation.x = -0.75;
    windowAt(g, -2.0, 3.1, 2.3, { w: 0.9, h: 1.1, shutter: null, flowers: false }); windowAt(g, 2.0, 3.1, 2.3, { w: 0.9, h: 1.1, shutter: null, flowers: false });
    doorAt(g, 0, 3.05, { color: '#5b6cff' });
    emblem(g, 0, 4.0, 3.35, '⭐', 1.2);
    // 작은 연구실
    const lab = new THREE.Group(); lab.position.set(5.2, 0, 0.6); g.add(lab);
    walls(lab, { w: 3.6, d: 3.6, h: 2.8, wall: '#dff7ff', frame: '#5b6cff' });
    gableRoof(lab, { w: 3.6, d: 3.6, rise: 1.6, y: 3.4, color: '#7f6cf0', wall: '#dff7ff', over: 0.4 });
    windowAt(lab, 0, 2.0, 1.8, { w: 1.0, h: 1.0, shutter: '#7f6cf0' });
    // 실험 도구
    P(g, box(1.6, 0.8, 0.8), '#a8743e', -4.6, 0.4, 2.2); P(g, cyl(0.15, 0.3, 0.5, 10), '#7fe0c4', -4.9, 1.05, 2.2, { t: 0.01 }); P(g, cyl(0.12, 0.12, 0.6, 10), '#ff9ec7', -4.3, 1.1, 2.2, { t: 0.01 });
    return { w: 12, d: 7, door: [0, 4.7] };
  },

  // 🤖 삐뽀 로봇 공장: 톱니 지붕 벽돌 공장, 큰 셔터 문, 굴뚝 둘, 돌아가는 톱니, 로봇 동상
  code(g) {
    const w = 11; const d = 7; const h = 4.6;
    M(g, box(w + 0.4, 0.6, d + 0.4), texMat('stone', '#b8b4c4', 4, 0.4), 0, 0.3, 0, { t: 0.04 });
    M(g, box(w, h, d), texMat('brick', '#8f8ad6', w / 2.5, h / 2), 0, 0.6 + h / 2, 0, { t: 0.05 });
    // 톱니 지붕
    for (let i = 0; i < 3; i++) {
      const x = -w / 2 + w / 6 + (i * w) / 3;
      const tri = new THREE.Shape(); tri.moveTo(-w / 6, 0); tri.lineTo(w / 6, 0); tri.lineTo(w / 6, 1.8); tri.closePath();
      const tg = new THREE.ExtrudeGeometry(tri, { depth: d + 0.6, bevelEnabled: false }); tg.translate(0, 0, -(d + 0.6) / 2); tg.rotateY(Math.PI / 2);
      const r = at(part(tg, '#3c5bd6', { t: 0.04 }), x, 0.6 + h, 0); r.rotation.y = Math.PI / 2; g.add(r);
      g.add(at(new THREE.Mesh(box(w / 3 - 0.3, 1.5, 0.1), toon('#9fdcff')), x, 0.6 + h + 0.85, -0.1));
    }
    for (const [x, hh] of [[3.6, 3.2], [1.8, 2.4]]) { M(g, cyl(0.45, 0.55, hh, 12), texMat('brick', '#b55a3c', 1, hh / 1.5), x, 0.6 + h + hh / 2, -2.2, { t: 0.03 }); P(g, cyl(0.6, 0.6, 0.2, 12), '#5b3a1e', x, 0.6 + h + hh, -2.2, { t: 0.02 }); }
    // 셔터 문
    P(g, box(3.6, 3.2, 0.2), '#3b3b4f', -2.2, 2.2, d / 2 + 0.02, { t: 0.02 });
    for (let i = 0; i < 7; i++) g.add(at(new THREE.Mesh(box(3.3, 0.32, 0.24), toon(i % 2 ? '#c9c9d6' : '#e6e6ee')), -2.2, 0.85 + i * 0.4, d / 2 + 0.05));
    P(g, box(4.0, 0.3, 0.3), '#ffd23f', -2.2, 3.95, d / 2 + 0.05, { t: 0.02 });
    windowAt(g, 2.3, 2.6, d / 2, { w: 1.4, h: 1.2, shutter: null, flowers: false }); windowAt(g, 4.3, 2.6, d / 2, { w: 1.4, h: 1.2, shutter: null, flowers: false });
    doorAt(g, 3.3, d / 2, { w: 1.2, h: 2.0, color: '#7b6cf0', steps: true });
    // 톱니바퀴
    const spinners = [];
    for (const [x, y, r, sp] of [[-2.2, 4.9, 0.9, 0.8], [-0.7, 5.3, 0.55, -1.3]]) {
      const gear = new THREE.Group(); gear.position.set(x, y, d / 2 + 0.25); g.add(gear);
      gear.add(part(cyl(r, r, 0.3, 18), '#ffd23f', { t: 0.02 })); gear.children[0].rotation.x = Math.PI / 2;
      for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; const t = at(part(box(0.3, 0.35, 0.3), '#ffd23f', { t: 0.015 }), Math.cos(a) * (r + 0.12), Math.sin(a) * (r + 0.12), 0); t.rotation.z = a; gear.add(t); }
      spinners.push({ obj: gear, sp });
    }
    // 로봇 동상
    const rb = new THREE.Group(); rb.position.set(-6.8, 0, 2.6); g.add(rb);
    rb.add(at(part(box(1.4, 0.4, 1.4), '#c9c2b4'), 0, 0.2, 0)); rb.add(at(part(box(1.0, 1.1, 0.7), '#c9c9d6'), 0, 0.95, 0)); rb.add(at(part(box(0.9, 0.75, 0.75), '#e6e6ee'), 0, 1.9, 0));
    for (const s of [-1, 1]) { rb.add(at(new THREE.Mesh(sph(0.11, 8, 6), toon('#5fd38d')), s * 0.2, 1.95, 0.38)); rb.add(at(part(box(0.25, 0.8, 0.25), '#c9c9d6'), s * 0.65, 1.0, 0)); }
    rb.add(at(part(cyl(0.03, 0.03, 0.45, 6), OUTLINE), 0, 2.5, 0)); rb.add(at(part(sph(0.12, 8, 6), '#ff6b8b'), 0, 2.75, 0));
    // 상자 더미
    P(g, box(1, 1, 1), '#c98a52', 6.4, 0.5, 2.2); P(g, box(0.8, 0.8, 0.8), '#c98a52', 6.5, 1.4, 2.0); P(g, cyl(0.45, 0.45, 1.0, 12), '#3c8dde', 6.6, 0.5, 0.8);
    return { w: w + 3, d, door: [3.3, d / 2 + 1.6], spinners };
  },

  // 🎤 딩동 음악 무대: 팔각 정자 무대, 뾰족 지붕, 커튼, 피아노·북, 음표 장식
  music(g) {
    const R = 3.8; const n = 8;
    M(g, cyl(R + 0.3, R + 0.5, 0.9, n), texMat('stone', '#e6d8c0', 4, 0.5), 0, 0.45, 0, { t: 0.05 });
    M(g, cyl(R, R, 0.15, n), texMat('plank', '#c98a52', 4, 4), 0, 0.97, 0, { t: 0.02 });
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + Math.PI / n; P(g, cyl(0.15, 0.15, 3.6, 8), '#ffffff', Math.sin(a) * (R - 0.3), 2.8, Math.cos(a) * (R - 0.3), { t: 0.02 }); }
    P(g, cyl(R + 0.4, R + 0.4, 0.35, n), '#f06aa8', 0, 4.75, 0, { t: 0.04 });
    P(g, new THREE.ConeGeometry(R + 0.6, 2.6, n), '#f06aa8', 0, 6.2, 0, { t: 0.05 });
    P(g, sph(0.35, 10, 8), '#ffd23f', 0, 7.6, 0);
    // 뒤쪽 커튼
    for (let i = -2; i <= 2; i++) P(g, cyl(0.32, 0.32, 3.3, 10), '#d63a6e', i * 0.6, 2.7, -R + 0.8, { t: 0.02 });
    // 피아노·북
    P(g, box(1.8, 0.9, 0.9), '#1f1f1f', -1.2, 1.5, -1.0); g.add(at(new THREE.Mesh(box(1.7, 0.05, 0.3), toon('#ffffff')), -1.2, 1.97, -0.6));
    P(g, cyl(0.55, 0.55, 0.6, 16), '#ff9f43', 1.4, 1.35, -0.8); P(g, cyl(0.4, 0.4, 0.5, 16), '#48b4e8', 2.1, 1.3, 0.1);
    P(g, box(1.4, 0.4, 0.9), '#c9c2b4', 0, 0.2, R + 0.6, { t: 0.02 }); // 계단
    // 음표
    [[-2.4, 6.0], [2.6, 5.6]].forEach(([x, y]) => emblem(g, x, y, 1.8, '🎵', 1.1));
    // 꽃 화분
    for (const s of [-1, 1]) { P(g, cyl(0.5, 0.4, 0.7, 12), '#c0603d', s * 4.8, 0.35, 2.4); for (let i = 0; i < 4; i++) P(g, sph(0.18, 6, 5), ['#ff6b8b', '#ffd23f', '#ffffff', '#c56cf0'][i], s * 4.8 + (i - 1.5) * 0.18, 0.85, 2.4, { line: false }); }
    return { w: 10, d: 9, door: [0, R + 1.8] };
  },

  // 🌈 무지개 물감 공방: 오두막 + 무지개 차양 + 큰 팔레트 간판 + 바깥 이젤 그림들
  art(g) {
    const w = 8; const d = 6; const h = 4;
    walls(g, { w, d, h, wall: '#fff3e0', frame: '#a8743e', kind: 'plank' });
    gableRoof(g, { w, d, rise: 2.6, y: 0.6 + h, color: '#ff9346', wall: '#fff3e0' });
    windowAt(g, -2.4, 2.4, d / 2, { w: 1.6, h: 1.5, shutter: '#ff6b8b' }); windowAt(g, 2.5, 2.4, d / 2, { w: 1.6, h: 1.5, shutter: '#48b4e8' });
    doorAt(g, 0, d / 2, { color: '#48b4e8' });
    // 무지개 차양
    ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa'].forEach((c, i) => { const s = P(g, box(w + 0.4, 0.12, 0.3), c, 0, 0.6 + h - 0.15 - i * 0.07, d / 2 + 0.2 + i * 0.28, { t: 0.01 }); s.rotation.x = 0.3; });
    // 팔레트 간판
    const pal = P(g, cyl(1.1, 1.1, 0.15, 20), '#f6e1b8', 0, 0.6 + h + 1.2, d / 2 + 0.25, { t: 0.02 }); pal.rotation.x = Math.PI / 2; pal.scale.z = 0.75;
    ['#e53935', '#fdd835', '#1e88e5', '#43a047', '#8e24aa'].forEach((c, i) => { const a = (i / 5) * Math.PI * 1.6 + 0.4; g.add(at(new THREE.Mesh(sph(0.18, 8, 6), toon(c)), Math.cos(a) * 0.65, 0.6 + h + 1.2 + Math.sin(a) * 0.45, d / 2 + 0.36)); });
    chimney(g, -2.4, 0.6 + h + 0.8, -1, 1.5);
    // 이젤과 그림
    [[5.2, 2.2, '#fdd835', 0.4], [6.6, 0.4, '#81d4fa', -0.3]].forEach(([x, z, c, ry]) => {
      const e = new THREE.Group(); e.position.set(x, 0, z); e.rotation.y = ry; g.add(e);
      for (const s of [-1, 1]) { const l = at(part(box(0.1, 2.2, 0.1), '#8d5a34'), s * 0.45, 1.1, 0); l.rotation.z = s * 0.12; e.add(l); }
      e.add(at(part(box(1.3, 1.0, 0.08), c), 0, 1.6, 0.08));
      e.add(at(new THREE.Mesh(sph(0.25, 8, 6), toon('#ff6b8b')), -0.2, 1.7, 0.15)); e.add(at(new THREE.Mesh(sph(0.2, 8, 6), toon('#43a047')), 0.3, 1.45, 0.15));
    });
    // 물감 통
    ['#e53935', '#1e88e5', '#fdd835'].forEach((c, i) => P(g, cyl(0.3, 0.3, 0.5, 12), c, -5.0 + i * 0.7, 0.25, 2.6, { t: 0.02 }));
    return { w: w + 4, d, door: [0, d / 2 + 1.6] };
  },

  // 🚂 세계 여행 기차역: 시계탑 역사 + 플랫폼 지붕 + 기찻길과 작은 기차 + 지구본 간판
  soc(g) {
    const w = 8; const d = 5.5; const h = 4;
    walls(g, { w, d, h, wall: '#e6f4e6', frame: '#2f7d55' });
    gableRoof(g, { w, d, rise: 2.2, y: 0.6 + h, color: '#3fbf7f', wall: '#e6f4e6' });
    windowAt(g, -2.4, 2.3, d / 2, { shutter: '#2f7d55' }); windowAt(g, 2.4, 2.3, d / 2, { shutter: '#2f7d55' });
    doorAt(g, 0, d / 2, { color: '#2f7d55', awning: '#3fbf7f' });
    // 시계탑
    M(g, box(2, 3.2, 2), texMat('brick', '#d9a066', 1, 1.5), 0, 0.6 + h + 1.6 + 1.2, -0.5, { t: 0.04 });
    const clk = P(g, cyl(0.75, 0.75, 0.15, 20), '#ffffff', 0, 0.6 + h + 3.4, 0.55, { t: 0.02 }); clk.rotation.x = Math.PI / 2;
    for (const [len, ang] of [[0.45, 0.4], [0.6, 2.2]]) { const hd = at(new THREE.Mesh(box(0.06, len, 0.05), toon(OUTLINE)), Math.sin(ang) * len / 2, 0.6 + h + 3.4 + Math.cos(ang) * len / 2, 0.65); hd.rotation.z = -ang; g.add(hd); }
    P(g, new THREE.ConeGeometry(1.6, 1.6, 4), '#2f7d55', 0, 0.6 + h + 5.6, -0.5, { t: 0.04 }).rotation.y = Math.PI / 4;
    // 플랫폼과 지붕
    M(g, box(14, 0.5, 2.2), texMat('stone', '#d8d2c4', 6, 1), 5.0, 0.25, -d / 2 - 1.8, { t: 0.03 });
    for (const x of [1.0, 5.0, 9.0]) P(g, cyl(0.12, 0.12, 3, 8), '#2f7d55', x, 1.8, -d / 2 - 1.4, { t: 0.02 });
    const can = M(g, box(10, 0.2, 2.8), texMat('stripe', '#3fbf7f', 6, 1), 5.0, 3.3, -d / 2 - 1.6, { t: 0.02 }); can.rotation.x = -0.12;
    // 기찻길과 기차
    for (let i = -6; i <= 16; i++) P(g, box(0.4, 0.1, 1.8), '#8d5a34', i * 0.9, 0.05, -d / 2 - 4.1, { t: 0.01 });
    for (const s of [-1, 1]) P(g, box(21, 0.12, 0.12), '#9e9e9e', 4.5, 0.15, -d / 2 - 4.1 + s * 0.6, { line: false });
    const tr = new THREE.Group(); tr.position.set(9, 0, -d / 2 - 4.1); g.add(tr);
    tr.add(at(part(box(2.6, 1.6, 1.5), '#ef5b5b'), 0, 1.2, 0)); tr.add(at(part(cyl(0.6, 0.6, 2.0, 14), '#3b4a6b'), 2.1, 1.0, 0)); tr.children[1].rotation.z = Math.PI / 2;
    tr.add(at(part(cyl(0.22, 0.3, 0.8, 10), '#3b4a6b'), 2.6, 2.1, 0)); tr.add(at(part(box(2.4, 1.3, 1.5), '#ffd23f'), -2.8, 1.0, 0));
    for (const x of [-3.4, -2.2, -0.7, 0.7, 2.4]) for (const s of [-1, 1]) { const wh = at(part(cyl(0.35, 0.35, 0.15, 14), '#3b3b4f', { t: 0.01 }), x, 0.4, s * 0.8); wh.rotation.x = Math.PI / 2; tr.add(wh); }
    // 지구본 간판
    const gl = new THREE.Group(); gl.position.set(-5.4, 0, 1.8); g.add(gl);
    gl.add(at(part(cyl(0.12, 0.2, 1.6, 8), '#8d5a34'), 0, 0.8, 0)); gl.add(at(part(sph(0.85, 18, 14), '#48b4e8'), 0, 2.3, 0));
    gl.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.87, 18, 14, 0.4, 1.6, 0.5, 1.3), toon('#5cbf3c')), 0, 2.3, 0));
    // 짐가방
    P(g, box(0.9, 0.7, 0.4), '#a8743e', 4.8, 0.35, 2.4); P(g, box(0.7, 0.55, 0.35), '#ff6b8b', 5.6, 0.3, 2.6);
    return { w: w + 4, d: d + 8, door: [0, d / 2 + 1.6] };
  },

  // ⚽ 튼튼 운동장: 울타리 친 잔디 구장 + 작은 클럽하우스 + 점수판 + 관중석
  pe(g) {
    const fld = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), texMat('mow', '#5fae3e', 3, 1)); fld.rotation.x = -Math.PI / 2; fld.position.y = 0.03; fld.receiveShadow = true; g.add(fld);
    const ln = new THREE.Mesh(new THREE.RingGeometry(1.4, 1.55, 30), toon('#ffffff')); ln.rotation.x = -Math.PI / 2; ln.position.y = 0.05; g.add(ln);
    g.add(at(new THREE.Mesh(box(0.12, 0.02, 8), toon('#ffffff')), 0, 0.05, 0));
    for (const sx of [-1, 1]) { P(g, box(0.15, 1.6, 0.15), '#ffffff', sx * 5.6, 0.8, -1.4); P(g, box(0.15, 1.6, 0.15), '#ffffff', sx * 5.6, 0.8, 1.4); P(g, box(0.15, 0.15, 2.95), '#ffffff', sx * 5.6, 1.6, 0); }
    P(g, sph(0.35, 14, 10), '#ffffff', 1.6, 0.35, 0.8);
    // 클럽하우스
    const cb = new THREE.Group(); cb.position.set(0, 0, -6.2); g.add(cb);
    walls(cb, { w: 6, d: 3.4, h: 2.8, wall: '#e8f7dd', frame: '#5cbf3c' });
    gableRoof(cb, { w: 6, d: 3.4, rise: 1.6, y: 3.4, color: '#5cbf3c', wall: '#e8f7dd', over: 0.4 });
    windowAt(cb, -1.6, 2.0, 1.7, { w: 1.1, h: 1.0, shutter: '#ff9f43' }); doorAt(cb, 1.3, 1.7, { w: 1.1, h: 1.9, color: '#ff9f43' });
    // 점수판
    P(g, box(0.15, 3.0, 0.15), '#3b3b4f', 6.8, 1.5, -3.8); P(g, box(2.4, 1.4, 0.25), '#2b2b3a', 6.8, 3.2, -3.8, { t: 0.02 });
    emblem(g, 6.8, 3.2, -3.66, '⚽', 1.0);
    // 관중석
    for (let i = 0; i < 3; i++) P(g, box(5, 0.35, 0.8), ['#ff6b8b', '#ffd23f', '#48b4e8'][i], -7.4, 0.3 + i * 0.4, -1 - i * 0.8, { t: 0.02 }).rotation.y = Math.PI / 2;
    return { w: 14, d: 14, door: [0, 4.8] };
  },
};
// ============================================================
// 늘어난 건물: 소방서 · 시장 · 마음 우체국 (앞으로도 건물은 여기에 더한다)
// ============================================================
const heartGeo = (s = 1, depth = 0.3) => {
  const h = new THREE.Shape();
  h.moveTo(0, -0.9 * s);
  h.bezierCurveTo(-0.15 * s, -0.7 * s, -1.0 * s, -0.2 * s, -1.0 * s, 0.25 * s);
  h.bezierCurveTo(-1.0 * s, 0.75 * s, -0.4 * s, 0.95 * s, 0, 0.55 * s);
  h.bezierCurveTo(0.4 * s, 0.95 * s, 1.0 * s, 0.75 * s, 1.0 * s, 0.25 * s);
  h.bezierCurveTo(1.0 * s, -0.2 * s, 0.15 * s, -0.7 * s, 0, -0.9 * s);
  const geo = new THREE.ExtrudeGeometry(h, { depth, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2, curveSegments: 16 });
  geo.translate(0, 0, -depth / 2); return geo;
};
const wheel = (g, x, y, z, r = 0.5) => { const wh = P(g, cyl(r, r, 0.35, 16), '#2b2b3a', x, y, z, { t: 0.02 }); wh.rotation.z = Math.PI / 2; const hub = P(g, cyl(r * 0.45, r * 0.45, 0.38, 12), '#d8d8e0', x, y, z, { line: false }); hub.rotation.z = Math.PI / 2; };

Object.assign(BUILDERS, {
  // 🚒 삐뽀 소방서: 빨간 벽돌 + 큰 차고 + 호스 말리는 탑 + 소방차 + 소화전
  fire(g) {
    const w = 9; const d = 6; const h = 5;
    walls(g, { w, d, h, wall: '#d9574f', frame: '#7d2a24', kind: 'brick' });
    // 평평한 지붕 + 흰 난간 + 경광등
    P(g, box(w + 0.6, 0.55, d + 0.6), '#f6f1e7', 0, 0.6 + h + 0.27, 0, { t: 0.03 });
    // 지붕 앞 119 간판 + 노란 띠
    P(g, box(w + 0.62, 0.22, 0.1), '#ffd23f', 0, 0.6 + h + 0.12, d / 2 + 0.31, { line: false });
    P(g, box(3.2, 1.3, 0.3), '#ffffff', 1.6, 0.6 + h + 1.1, d / 2 + 0.05, { t: 0.03 });
    ['1', '1', '9'].forEach((n, i) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.font = 'bold 120px sans-serif'; x.fillStyle = '#e8322d'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, 64, 70); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshBasicMaterial({ map: t, transparent: true })); pl.position.set(0.85 + i * 0.75, 0.6 + h + 1.1, d / 2 + 0.21); g.add(pl); });
    P(g, box(0.9, 0.4, 0.9), '#3b3b4f', 0, 0.6 + h + 0.75, 0.6, { t: 0.02 });
    const siren = P(g, sph(0.45, 14, 10), '#ff3b3b', 0, 0.6 + h + 1.05, 0.6); siren.scale.y = 0.8;
    // 큰 차고 문 (말아 올리는 문)
    P(g, box(3.8, 3.7, 0.22), '#ffffff', -1.8, 0.6 + 1.85, d / 2 + 0.02, { t: 0.02 });
    P(g, box(3.4, 3.4, 0.26), '#eef1f5', -1.8, 0.6 + 1.7, d / 2 + 0.04, { t: 0.02 });
    for (let i = 0; i < 6; i++) g.add(at(new THREE.Mesh(box(3.3, 0.06, 0.3), toon('#b9c2cf')), -1.8, 0.95 + i * 0.55, d / 2 + 0.06));
    // 차고 위 동그란 간판
    const disk = P(g, cyl(0.95, 0.95, 0.2, 28), '#ffffff', -1.8, 4.85, d / 2 + 0.12, { t: 0.03 }); disk.rotation.x = Math.PI / 2;
    emblem(g, -1.8, 4.85, d / 2 + 0.24, '🚒', 1.45);
    // 사람 드나드는 문 + 위 창문
    doorAt(g, 2.7, d / 2, { w: 1.3, h: 2.2, color: '#7d2a24', awning: '#ff3b3b' });
    windowAt(g, 2.7, 4.5, d / 2, { w: 1.4, h: 1.1, shutter: null, flowers: false });
    // 호스 말리는 탑 (옆)
    const tw = new THREE.Group(); tw.position.set(w / 2 + 1.0, 0, -1.2); g.add(tw);
    M(tw, box(2.2, 9, 2.2), texMat('brick', '#d9574f', 1, 3), 0, 4.5, 0, { t: 0.03 });
    P(tw, box(2.6, 0.3, 2.6), '#f6f1e7', 0, 9.1, 0, { t: 0.02 });
    for (const sx of [-0.9, 0.9]) P(tw, box(0.18, 1.6, 0.18), '#f6f1e7', sx, 10.0, 0.9);
    const tr = P(tw, new THREE.ConeGeometry(1.9, 1.3, 4), '#7d2a24', 0, 11.4, 0, { t: 0.04 }); tr.rotation.y = Math.PI / 4;
    const bell = P(tw, new THREE.CylinderGeometry(0.2, 0.42, 0.6, 14), '#ffd23f', 0, 10.15, 0); void bell;
    windowAt(tw, 0, 6.5, 1.1, { w: 0.8, h: 1.0, shutter: null, flowers: false });
    // 소방차 (차고에서 막 나온 모습)
    const tk = new THREE.Group(); tk.position.set(-1.8, 0, d / 2 + 3.1); g.add(tk);
    P(tk, box(2.4, 1.35, 3.6), '#e8322d', 0, 1.15, -0.5, { t: 0.04 });
    P(tk, box(2.4, 1.9, 1.5), '#e8322d', 0, 1.45, 1.95, { t: 0.04 });
    g.add(at(new THREE.Mesh(box(2.0, 0.8, 0.1), toon('#8fd3ff')), -1.8, 1.95, d / 2 + 3.1 + 2.72));
    P(tk, box(2.45, 0.22, 5.1), '#ffffff', 0, 0.95, 0.25, { line: false });
    for (const [x, z] of [[-1.15, -1.6], [1.15, -1.6], [-1.15, 1.9], [1.15, 1.9]]) wheel(tk, x, 0.5, z, 0.5);
    for (const sx of [-0.6, 0.6]) P(tk, sph(0.22, 10, 8), sx < 0 ? '#ff3b3b' : '#3c8dde', sx, 2.55, 1.95);
    // 사다리
    for (const sx of [-0.55, 0.55]) P(tk, box(0.14, 0.14, 4.2), '#f0f0f5', sx, 2.0, -0.4, { t: 0.015 });
    for (let i = 0; i < 8; i++) g.add(at(new THREE.Mesh(box(1.1, 0.08, 0.08), toon('#f0f0f5')), -1.8, 2.0, d / 2 + 3.1 - 2.3 + i * 0.55));
    // 감은 호스
    const hose = P(tk, new THREE.TorusGeometry(0.45, 0.16, 8, 20), '#ffd23f', 1.3, 1.25, -1.0, { t: 0.015 }); hose.rotation.y = Math.PI / 2;
    // 소화전
    P(g, cyl(0.3, 0.36, 0.95, 12), '#ff3b3b', -4.6, 0.48, d / 2 + 1.5); P(g, sph(0.32, 12, 8), '#ffd23f', -4.6, 1.0, d / 2 + 1.5);
    for (const sx of [-1, 1]) { const n = P(g, cyl(0.12, 0.12, 0.3, 8), '#ffd23f', -4.6 + sx * 0.38, 0.6, d / 2 + 1.5); n.rotation.z = Math.PI / 2; }
    // 꼬깔콘
    for (const [x, z] of [[0.6, d / 2 + 5.6], [-4.3, d / 2 + 5.4]]) { P(g, new THREE.ConeGeometry(0.3, 0.8, 12), '#ff9f43', x, 0.45, z, { t: 0.015 }); g.add(at(new THREE.Mesh(cyl(0.21, 0.24, 0.12, 12), toon('#ffffff')), x, 0.45, z)); }
    // obs: 문 앞에 놓인 물건도 부딪히게 (건물 기준 [x0, z0, x1, z1]), front: 앞으로 가장 멀리 나온 곳
    return { w: w + 3, d: d + 6, door: [2.7, d / 2 + 1.6], front: d / 2 + 8.8, obs: [[-3.1, d / 2 + 0.2, -0.5, d / 2 + 8.8], [-5.0, d / 2 + 1.1, -4.2, d / 2 + 1.9]] };
  },

  // 🏪 알뜰 꼬마 시장: 줄무늬 차양 가게 + 과일 노점 + 돼지 저금통
  market(g) {
    const w = 7.5; const d = 5; const h = 3.8;
    walls(g, { w, d, h, wall: '#fff1c2', frame: '#c0603d', kind: 'plank' });
    gableRoof(g, { w, d, rise: 2.2, y: 0.6 + h, color: '#e8574d', wall: '#fff1c2' });
    for (const sx of [-1, 1]) windowAt(g, sx * 2.4, 2.4, d / 2, { w: 1.9, h: 1.6, shutter: null, flowers: false });
    // 진열창 속 물건
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) P(g, sph(0.22, 10, 8), ['#ff6b6b', '#ffd23f', '#5cbf3c'][i], sx * 2.4 - 0.55 + i * 0.55, 1.95, d / 2 + 0.25, { line: false });
    doorAt(g, 0, d / 2, { w: 1.3, color: '#c0603d' });
    // 앞 전체 줄무늬 차양
    const aw = M(g, box(w + 0.8, 0.18, 1.8), texMat('stripe', '#ff6b8b', 4, 1), 0, 0.6 + h - 0.1, d / 2 + 0.85, { t: 0.02 }); aw.rotation.x = 0.32;
    for (let i = 0; i < 9; i++) { const sc = P(g, new THREE.CylinderGeometry(0.24, 0.24, 0.12, 12, 1, false, 0, Math.PI), i % 2 ? '#ffffff' : '#ff6b8b', -w / 2 - 0.1 + i * (w + 0.2) / 8, 0.6 + h - 0.42, d / 2 + 1.72, { t: 0.01 }); sc.rotation.x = Math.PI / 2; sc.rotation.y = Math.PI; }
    // 지붕 위 큰 간판
    P(g, box(3.6, 1.2, 0.25), '#ffd23f', 0, 0.6 + h + 1.25, d / 2 + 0.55, { t: 0.03 });
    emblem(g, -1.1, 0.6 + h + 1.25, d / 2 + 0.7, '🛒', 1.0); emblem(g, 0, 0.6 + h + 1.25, d / 2 + 0.7, '💰', 1.0); emblem(g, 1.1, 0.6 + h + 1.25, d / 2 + 0.7, '🍎', 1.0);
    // 노점 (양옆)
    const stall = (x, z, color, fruit) => {
      const s = new THREE.Group(); s.position.set(x, 0, z); g.add(s);
      P(s, box(2.6, 0.9, 1.4), '#a8743e', 0, 0.45, 0, { t: 0.03 });
      for (const [px, pz] of [[-1.2, -0.6], [1.2, -0.6], [-1.2, 0.6], [1.2, 0.6]]) P(s, box(0.14, 2.6, 0.14), '#8d5a34', px, 1.3, pz, { t: 0.015 });
      const roof = P(s, new THREE.ConeGeometry(2.1, 1.0, 4), color, 0, 3.05, 0, { t: 0.03 }); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.75;
      for (let i = 0; i < 4; i++) { const sc = P(s, new THREE.CylinderGeometry(0.2, 0.2, 0.1, 10, 1, false, 0, Math.PI), i % 2 ? '#ffffff' : color, -1.05 + i * 0.7, 2.5, 0.78, { t: 0.01 }); sc.rotation.x = Math.PI / 2; sc.rotation.y = Math.PI; }
      // 과일 상자
      for (let c = 0; c < 3; c++) {
        P(s, box(0.75, 0.3, 0.6), '#d9a066', -0.85 + c * 0.85, 1.05, 0.15, { t: 0.015 });
        for (let k = 0; k < 4; k++) P(s, sph(0.15, 8, 6), fruit[c], -1.0 + c * 0.85 + (k % 2) * 0.28, 1.28, 0.02 + Math.floor(k / 2) * 0.28, { line: false });
      }
      // 가격표
      P(s, box(0.6, 0.4, 0.06), '#ffffff', 0.9, 1.55, 0.72, { t: 0.01 }); emblem(s, 0.9, 1.55, 0.76, '💲', 0.35);
    };
    stall(-w / 2 - 2.1, d / 2 + 2.0, '#48b4e8', ['#ff5c5c', '#ffa63f', '#ffe14a']);
    stall(w / 2 + 2.1, d / 2 + 2.0, '#5cbf3c', ['#7a3fb0', '#5cbf3c', '#ff5c5c']);
    // 돼지 저금통
    const pig = new THREE.Group(); pig.position.set(-2.6, 0, d / 2 + 5.4); pig.rotation.y = 0.5; g.add(pig);
    const body = P(pig, sph(0.85, 18, 14), '#ffb3c7', 0, 0.95, 0); body.scale.set(1, 0.9, 1.15);
    const snout = P(pig, cyl(0.3, 0.3, 0.25, 16), '#ff8fab', 0, 1.0, 0.98, { t: 0.015 }); snout.rotation.x = Math.PI / 2;
    for (const sx of [-0.1, 0.1]) P(pig, sph(0.05, 6, 5), '#c2506d', sx, 1.0, 1.12, { line: false });
    for (const sx of [-0.35, 0.35]) { P(pig, sph(0.08, 8, 6), '#2b1a10', sx, 1.35, 0.78, { line: false }); const ear = P(pig, new THREE.ConeGeometry(0.2, 0.32, 4), '#ff8fab', sx * 1.1, 1.75, 0.3, { t: 0.015 }); ear.rotation.z = -sx; }
    for (const [x, z] of [[-0.45, 0.45], [0.45, 0.45], [-0.45, -0.45], [0.45, -0.45]]) P(pig, cyl(0.15, 0.15, 0.4, 10), '#ff8fab', x, 0.2, z, { t: 0.015 });
    P(pig, box(0.5, 0.06, 0.12), '#7a3346', 0, 1.72, -0.1, { line: false });
    const coin = P(pig, cyl(0.28, 0.28, 0.08, 18), '#ffd23f', 0, 2.25, -0.1, { t: 0.015 }); coin.rotation.x = Math.PI / 2;
    // 손수레
    P(g, box(1.4, 0.7, 1.0), '#5aa9f0', -5.6, 0.75, d / 2 + 4.6, { t: 0.02 }); wheel(g, -5.6, 0.32, d / 2 + 4.6, 0.32);
    for (let i = 0; i < 3; i++) P(g, box(0.38, 0.38, 0.38), ['#ffd23f', '#ff6b6b', '#ffffff'][i], -6.0 + i * 0.4, 1.3, d / 2 + 4.6, { t: 0.015 });
    const sx = w / 2 + 2.1;
    return { w: w + 8, d: d + 6, door: [0, d / 2 + 1.6], front: d / 2 + 6.6, sign: [2.6, d / 2 + 4.0], obs: [[-sx - 1.4, d / 2 + 1.2, -sx + 1.4, d / 2 + 2.8], [sx - 1.4, d / 2 + 1.2, sx + 1.4, d / 2 + 2.8], [-3.5, d / 2 + 4.5, -1.7, d / 2 + 6.4], [-6.4, d / 2 + 4.0, -4.8, d / 2 + 5.2]] };
  },

  // 💌 마음 우체국: 분홍 벽 + 하늘 지붕 + 큰 하트 + 빨간 우체통 + 편지 빨랫줄 + 비둘기
  post(g) {
    const w = 7.6; const d = 5.6; const h = 4.4;
    walls(g, { w, d, h, wall: '#ffe1ea', frame: '#e8577a' });
    gableRoof(g, { w, d, rise: 2.6, y: 0.6 + h, color: '#5aa9f0', wall: '#ffe1ea' });
    for (const sx of [-1, 1]) windowAt(g, sx * 2.5, 2.3, d / 2, { shutter: '#5aa9f0' });
    windowAt(g, 0, 4.25, d / 2, { w: 1.1, h: 0.9, shutter: null, flowers: false });
    doorAt(g, 0, d / 2, { color: '#e8577a', awning: '#5aa9f0' });
    // 박공의 큰 하트
    P(g, heartGeo(0.7, 0.3), '#ff4d6d', 0, 0.6 + h + 1.05, d / 2 + 0.22, { t: 0.03 });
    // 처마 아래 편지 간판
    const env = new THREE.Group(); env.position.set(0, 0.6 + h - 0.05, d / 2 + 0.5); g.add(env);
    P(env, box(2.6, 1.0, 0.16), '#ffffff', 0, 0, 0, { t: 0.02 });
    for (const s of [-1, 1]) { const fl = P(env, box(1.45, 0.07, 0.05), '#e8577a', s * 0.62, 0.16, 0.1, { line: false }); fl.rotation.z = s * 0.4; }
    P(env, heartGeo(0.16, 0.08), '#ff4d6d', 0, -0.05, 0.12, { line: false });
    // 빨간 우체통
    const mb = new THREE.Group(); mb.position.set(3.7, 0, d / 2 + 1.8); g.add(mb);
    P(mb, cyl(0.12, 0.12, 0.6, 8), '#3b3b4f', 0, 0.3, 0);
    P(mb, cyl(0.55, 0.55, 1.4, 20), '#e8322d', 0, 1.3, 0, { t: 0.03 });
    P(mb, new THREE.SphereGeometry(0.55, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#e8322d', 0, 2.0, 0, { t: 0.03 });
    g.add(at(new THREE.Mesh(box(0.6, 0.08, 0.1), toon('#3b1414')), 3.7, 1.75 + 0, d / 2 + 1.8 + 0.53));
    P(mb, heartGeo(0.14, 0.06), '#ffffff', 0, 1.3, 0.56, { line: false });
    // 소포 더미
    [[0, 0, 1.0, '#c98a52'], [0.15, 0.62, 0.75, '#e0a868'], [-0.05, 1.1, 0.5, '#ffd23f']].forEach(([dx, y, s, c]) => { const b = P(g, box(s, s * 0.8, s), c, -3.8 + dx, 0.4 * s + y, d / 2 + 1.8, { t: 0.02 }); b.rotation.y = dx * 2; g.add(at(new THREE.Mesh(box(s + 0.02, 0.08, s * 0.2), toon('#ff6b8b')), -3.8 + dx, s * 0.8 + y + 0.01, d / 2 + 1.8)); });
    // 편지 빨랫줄 (두 기둥 사이)
    for (const sx of [-1, 1]) P(g, cyl(0.1, 0.12, 2.6, 8), '#8d5a34', sx * 2.8, 1.3, d / 2 + 4.4);
    const line = P(g, cyl(0.025, 0.025, 5.6, 4), '#5b3a1e', 0, 2.4, d / 2 + 4.4, { line: false }); line.rotation.z = Math.PI / 2;
    ['#ffffff', '#ffd6e0', '#d6ecff', '#fff3b0', '#ffffff', '#e2ffd6'].forEach((c, i) => { const x = -2.2 + i * 0.88; const e2 = P(g, box(0.62, 0.44, 0.04), c, x, 2.1 - Math.sin((i / 5) * Math.PI) * 0.12, d / 2 + 4.4, { t: 0.012 }); e2.rotation.z = (i % 2 ? 0.12 : -0.1); P(g, heartGeo(0.07, 0.03), '#ff4d6d', x, 2.08 - Math.sin((i / 5) * Math.PI) * 0.12, d / 2 + 4.44, { line: false }); });
    // 지붕 위 비둘기 두 마리
    for (const [x, ry] of [[-1.2, 0.4], [1.0, -0.5]]) {
      const b = new THREE.Group(); b.position.set(x, 0.6 + h + 2.6 + 0.32, 0); b.rotation.y = ry; g.add(b);
      const bd = P(b, sph(0.3, 12, 10), '#ffffff', 0, 0, 0, { t: 0.015 }); bd.scale.set(0.85, 0.8, 1.15);
      P(b, sph(0.18, 10, 8), '#ffffff', 0, 0.26, 0.26, { t: 0.015 });
      const bk = P(b, new THREE.ConeGeometry(0.06, 0.16, 6), '#ff9f43', 0, 0.24, 0.48, { line: false }); bk.rotation.x = Math.PI / 2;
      for (const s of [-0.07, 0.07]) P(b, sph(0.03, 6, 5), '#2b1a10', s, 0.31, 0.4, { line: false });
      const lt = P(b, box(0.26, 0.18, 0.02), '#ffd6e0', 0, 0.12, 0.62, { t: 0.008 }); void lt;
    }
    chimney(g, -2.4, 0.6 + h + 0.9, -1.2, 1.5);
    // 꽃 화분
    for (const sx of [-1, 1]) { P(g, cyl(0.42, 0.34, 0.6, 12), '#c0603d', sx * 1.55, 0.3, d / 2 + 1.0); for (let i = 0; i < 4; i++) P(g, sph(0.16, 6, 5), ['#ff6b8b', '#ffd23f', '#ffffff', '#c56cf0'][i], sx * 1.55 + (i - 1.5) * 0.17, 0.75, d / 2 + 1.0, { line: false }); }
    return { w: w + 2, d: d + 6, door: [0, d / 2 + 1.6], front: d / 2 + 4.6, sign: [3.6, d / 2 + 3.4], obs: [[3.1, d / 2 + 1.2, 4.3, d / 2 + 2.4], [-4.5, d / 2 + 1.2, -3.1, d / 2 + 2.4], [-3.1, d / 2 + 4.1, -2.5, d / 2 + 4.7], [2.5, d / 2 + 4.1, 3.1, d / 2 + 4.7], [-2.0, d / 2 + 0.6, -1.1, d / 2 + 1.4], [1.1, d / 2 + 0.6, 2.0, d / 2 + 1.4]] };
  },
});

// 코딩 섬 건물: 거북이 그림 공방 · 버그 탐정 사무소
Object.assign(BUILDERS, {
  // 🐢 거북이 그림 공방: 거북이 등딱지 지붕 + 고개 내민 거북이 + 그림판 + 연필 굴뚝
  turtle(g) {
    const w = 8; const d = 6.4; const h = 3.4;
    walls(g, { w, d, h, wall: '#dff7e8', frame: '#2f8f5a' });
    const shell = P(g, new THREE.SphereGeometry(5.2, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), '#3f9b5a', 0, 0.6 + h - 0.2, 0, { t: 0.05 }); shell.scale.set(1, 0.62, 0.86);
    for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; const r = i === 0 ? 0 : 2.8; const p = P(g, sph(1.15, 14, 8), '#7ccf8a', Math.cos(a) * r, 0.6 + h + (i === 0 ? 3.0 : 1.95), Math.sin(a) * r * 0.86, { line: false }); p.scale.y = 0.35; }
    // 거북이 머리
    const head = P(g, sph(1.05, 18, 14), '#9be3a9', 0, 0.6 + h + 1.2, d / 2 + 1.2, { t: 0.04 }); head.scale.set(1, 0.9, 1.1);
    for (const s of [-1, 1]) { P(g, sph(0.24, 10, 8), '#ffffff', s * 0.42, 0.6 + h + 1.55, d / 2 + 2.0, { t: 0.01 }); P(g, sph(0.12, 8, 6), '#2b1a10', s * 0.42, 0.6 + h + 1.55, d / 2 + 2.2, { line: false }); }
    P(g, sph(0.12, 8, 6), '#ff8fa8', -0.55, 0.6 + h + 1.2, d / 2 + 2.15, { line: false }); P(g, sph(0.12, 8, 6), '#ff8fa8', 0.55, 0.6 + h + 1.2, d / 2 + 2.15, { line: false });
    windowAt(g, -2.4, 2.2, d / 2, { shutter: '#ffd23f' }); windowAt(g, 2.4, 2.2, d / 2, { shutter: '#ffd23f' });
    doorAt(g, 0, d / 2, { color: '#2f8f5a', awning: '#48b4e8' });
    // 연필 굴뚝
    P(g, cyl(0.45, 0.45, 2.4, 6), '#ffd23f', 2.6, 0.6 + h + 2.4, -1.4, { t: 0.03 }); P(g, new THREE.ConeGeometry(0.45, 0.8, 6), '#f6d7a7', 2.6, 0.6 + h + 4.0, -1.4, { t: 0.02 }); P(g, new THREE.ConeGeometry(0.16, 0.3, 6), '#3b2414', 2.6, 0.6 + h + 4.32, -1.4, { line: false });
    // 그림판 (거북이가 그린 별)
    const ez = new THREE.Group(); ez.position.set(-4.6, 0, d / 2 + 1.4); ez.rotation.y = 0.35; g.add(ez);
    for (const s of [-1, 1]) { const l = at(part(box(0.12, 2.6, 0.12), '#8d5a34'), s * 0.6, 1.3, 0); l.rotation.z = s * 0.12; ez.add(l); }
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#2f8f5a'; x.lineWidth = 6; x.beginPath();
    for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 0.8; const px = 64 + Math.cos(a) * 46; const py = 68 + Math.sin(a) * 46; if (i) x.lineTo(px, py); else x.moveTo(px, py); } x.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    ez.add(at(part(box(1.5, 1.5, 0.08), '#ffffff'), 0, 1.9, 0.05)); const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.36), new THREE.MeshBasicMaterial({ map: t })); pl.position.set(0, 1.9, 0.1); ez.add(pl);
    return { w: w + 3, d: d + 3, door: [0, d / 2 + 1.6], obs: [[-5.4, d / 2 + 0.8, -3.8, d / 2 + 2.0]] };
  },

  // 🐞 버그 탐정 사무소: 탐정 사무소 + 커다란 돋보기 간판 + 무당벌레 + 물음표 등불
  bug(g) {
    const w = 8.4; const d = 6; const h = 4.4;
    walls(g, { w, d, h, wall: '#efe2cc', frame: '#5b4636', kind: 'plank' });
    gableRoof(g, { w, d, rise: 2.4, y: 0.6 + h, color: '#4f5d75', wall: '#efe2cc' });
    windowAt(g, -2.6, 2.3, d / 2, { shutter: '#2f4858', flowers: false }); windowAt(g, 2.6, 2.3, d / 2, { shutter: '#2f4858', flowers: false });
    doorAt(g, 0, d / 2, { color: '#5b4636', awning: '#2f6e4f' });
    // 돋보기 간판 (지붕 앞)
    const mg = new THREE.Group(); mg.position.set(0, 0.6 + h + 1.3, d / 2 + 0.5); mg.rotation.z = -0.5; g.add(mg);
    mg.add(at(part(new THREE.TorusGeometry(0.95, 0.18, 10, 28), '#ffd23f', { t: 0.02 }), 0, 0, 0));
    mg.add(at(new THREE.Mesh(cyl(0.88, 0.88, 0.06, 24), new THREE.MeshBasicMaterial({ color: '#cfefff', transparent: true, opacity: 0.6 })), 0, 0, 0).rotateX(Math.PI / 2));
    mg.add(at(part(cyl(0.16, 0.2, 1.4, 10), '#7a4a24', { t: 0.02 }), 0, -1.7, 0));
    emblem(mg, 0, 0, 0.12, '🐞', 1.2);
    // 물음표 등불
    for (const s of [-1, 1]) { P(g, box(0.12, 0.7, 0.12), '#3b3b4f', s * 3.6, 0.6 + h - 0.6, d / 2 + 0.45); P(g, box(0.6, 0.7, 0.6), '#ffe98a', s * 3.6, 0.6 + h - 1.2, d / 2 + 0.6, { t: 0.02 }); emblem(g, s * 3.6, 0.6 + h - 1.2, d / 2 + 0.92, '❓', 0.5); }
    // 큰 무당벌레 조각상
    const lb = new THREE.Group(); lb.position.set(3.8, 0, d / 2 + 2.0); lb.rotation.y = -0.5; g.add(lb);
    const bd = at(part(new THREE.SphereGeometry(0.8, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#e53935'), 0, 0.2, 0); bd.scale.z = 1.2; lb.add(bd);
    lb.add(at(part(sph(0.4, 12, 10), '#2b2b3a'), 0, 0.35, 0.95));
    for (const [x, z] of [[-0.35, -0.3], [0.35, -0.3], [-0.3, 0.3], [0.3, 0.3], [0, -0.7]]) lb.add(at(new THREE.Mesh(sph(0.14, 8, 6), toon('#2b2b3a')), x, 0.78 - Math.abs(z) * 0.25, z));
    lb.add(at(new THREE.Mesh(box(0.04, 0.02, 1.9), toon('#2b2b3a')), 0, 1.0, -0.05));
    // 발자국 단서
    for (let i = 0; i < 5; i++) g.add(at(new THREE.Mesh(new THREE.CircleGeometry(0.16, 10), new THREE.MeshBasicMaterial({ color: '#8d6e63' })), -2.6 + i * 0.5 + (i % 2) * 0.1, 0.05, d / 2 + 2.6 + (i % 2) * 0.3).rotateX(-Math.PI / 2));
    return { w: w + 2, d: d + 3, door: [0, d / 2 + 1.6], obs: [[3.0, d / 2 + 1.0, 4.6, d / 2 + 3.0]] };
  },
});

// 생활 섬: 두근두근 직업 체험관
Object.assign(BUILDERS, {
  job(g) {
    const w = 11; const d = 6.4; const h = 4.6;
    walls(g, { w, d, h, wall: '#fff6e0', frame: '#6a5ae0' });
    // 지붕 난간 (알록달록 줄무늬)
    const cols = ['#ff6b8b', '#ffd23f', '#48b4e8', '#5cbf3c', '#c56cf0', '#ff9f43'];
    for (let i = 0; i < 11; i++) P(g, box(1.0, 0.7, 0.4), cols[i % 6], -w / 2 + 0.5 + i * 1.0, 0.6 + h + 0.35, d / 2 - 0.1, { t: 0.02 });
    P(g, box(w + 0.3, 0.3, d + 0.3), '#e8dcc0', 0, 0.6 + h + 0.05, 0, { t: 0.03 });
    // 가운데 탑 + 별
    P(g, cyl(1.8, 2.0, 2.2, 20), '#6a5ae0', 0, 0.6 + h + 1.2, -0.6, { t: 0.04 });
    P(g, new THREE.SphereGeometry(1.9, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), '#ffd23f', 0, 0.6 + h + 2.3, -0.6, { t: 0.04 });
    const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5; const r = i % 2 ? 0.32 : 0.75; const x = Math.cos(a) * r; const y = -Math.sin(a) * r; if (i) star.lineTo(x, y); else star.moveTo(x, y); }
    P(g, new THREE.ExtrudeGeometry(star, { depth: 0.25, bevelEnabled: false }), '#ff6b8b', 0, 0.6 + h + 4.9, -0.7, { t: 0.03 });
    P(g, cyl(0.08, 0.08, 1.2, 8), '#7a4a24', 0, 0.6 + h + 4.0, -0.6);
    // 이름 간판 (탑 앞)
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
    const paintSign = () => { x.clearRect(0, 0, 512, 128); x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(4, 4, 504, 120, 40); x.fill(); x.lineWidth = 8; x.strokeStyle = '#6a5ae0'; x.stroke(); x.fillStyle = '#5b3a1e'; x.font = '68px Jua, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('직업 체험관', 256, 70); };
    paintSign();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    document.fonts?.load('68px Jua', '직업 체험관').then(() => { paintSign(); t.needsUpdate = true; }).catch(() => {});
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.9), new THREE.MeshBasicMaterial({ map: t, transparent: true })); pl.position.set(0, 0.6 + h + 1.25, 1.75); g.add(pl);
    // 앞면 동그란 창 4개: 직업 그림
    [['🩺', -4.1, '#ff8a7a'], ['🧑‍🍳', -2.2, '#ffd23f'], ['🚓', 2.2, '#48b4e8'], ['✈️', 4.1, '#5cbf3c']].forEach(([e, xx, cc]) => {
      const fr = P(g, cyl(0.85, 0.85, 0.2, 24), cc, xx, 3.0, d / 2 + 0.05, { t: 0.02 }); fr.rotation.x = Math.PI / 2;
      const gl = at(new THREE.Mesh(cyl(0.68, 0.68, 0.22, 24), toon('#ffffff')), xx, 3.0, d / 2 + 0.08); gl.rotation.x = Math.PI / 2; g.add(gl);
      emblem(g, xx, 3.0, d / 2 + 0.22, e, 1.05);
    });
    windowAt(g, -3.2, 1.5, d / 2, { w: 1.6, h: 0.9, shutter: null }); windowAt(g, 3.2, 1.5, d / 2, { w: 1.6, h: 0.9, shutter: null });
    doorAt(g, 0, d / 2, { w: 1.6, h: 2.5, color: '#6a5ae0', awning: '#ff6b8b' });
    // 문 앞 마네킹: 의사 · 요리사 · 경찰 · 소방관 모자
    const doll = (xx, zz, shirt, hat) => {
      const m = new THREE.Group(); m.position.set(xx, 0, zz); g.add(m);
      m.add(at(part(cyl(0.35, 0.45, 0.9, 14), shirt), 0, 0.45, 0)); m.add(at(part(sph(0.34, 14, 10), '#f6c9a0'), 0, 1.2, 0));
      for (const s of [-0.12, 0.12]) m.add(at(new THREE.Mesh(sph(0.05, 6, 5), toon('#2b1a10')), s, 1.25, 0.3));
      hat(m);
      m.add(at(part(cyl(0.5, 0.55, 0.12, 16), '#d8d2c4'), 0, 0.03, 0));
    };
    doll(-4.6, d / 2 + 1.6, '#ffffff', (m) => { m.add(at(part(cyl(0.36, 0.36, 0.12, 14), '#ffffff'), 0, 1.52, 0)); m.add(at(new THREE.Mesh(box(0.16, 0.04, 0.02), toon('#e53935')), 0, 1.52, 0.37)); m.add(at(new THREE.Mesh(box(0.04, 0.16, 0.02), toon('#e53935')), 0, 1.52, 0.38)); });
    doll(-3.3, d / 2 + 2.4, '#fff3c4', (m) => { m.add(at(part(cyl(0.3, 0.26, 0.35, 14), '#ffffff'), 0, 1.6, 0)); m.add(at(part(sph(0.38, 14, 10), '#ffffff'), 0, 1.85, 0)); });
    doll(3.3, d / 2 + 2.4, '#2b4f8f', (m) => { m.add(at(part(cyl(0.38, 0.36, 0.22, 16), '#1f3b73'), 0, 1.55, 0)); m.add(at(part(box(0.5, 0.04, 0.3), '#1f3b73'), 0, 1.45, 0.3)); m.add(at(new THREE.Mesh(sph(0.07, 8, 6), toon('#ffd23f')), 0, 1.6, 0.37)); });
    doll(4.6, d / 2 + 1.6, '#e8322d', (m) => { m.add(at(part(new THREE.SphereGeometry(0.42, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#ffd23f'), 0, 1.45, 0)); m.add(at(part(cyl(0.55, 0.55, 0.05, 16), '#ffd23f'), 0, 1.45, 0)); });
    // 깃발들
    for (const s of [-1, 1]) { P(g, cyl(0.07, 0.07, 3, 8), '#7a4a24', s * (w / 2 + 0.6), 1.5, d / 2 - 0.4); const f = P(g, box(0.9, 0.55, 0.04), s < 0 ? '#ff6b8b' : '#48b4e8', s * (w / 2 + 0.6) + s * 0.45, 2.7, d / 2 - 0.4, { t: 0.01 }); void f; }
    return { w: w + 2, d: d + 3, door: [0, d / 2 + 1.6], front: d / 2 + 3, obs: [[-5.2, d / 2 + 1.0, -2.7, d / 2 + 3.0], [2.7, d / 2 + 1.0, 5.2, d / 2 + 3.0]] };
  },
});

Object.assign(BUILDERS, {
  // 🏟️ 꼬마 체육관: 둥근 지붕(반원 아치)의 실내 체육관 + 큰 유리문 + 몸놀이 게임 4가지 표시 + 농구대·콘
  gym(g) {
    const w = 9.5; const d = 7; const h = 3.2;
    walls(g, { w, d, h, wall: '#fff6e0', frame: '#3c8dde' });
    // 반원 아치 지붕 (앞에서 보면 무지개처럼 둥글다)
    const R = w / 2 + 0.25;
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(R, R, d + 0.8, 28, 1, true, -Math.PI / 2, Math.PI), texMat('stripe', '#3c8dde', 6, 1));
    roof.material = roof.material.clone(); roof.material.side = THREE.DoubleSide;
    roof.rotation.x = -Math.PI / 2; roof.scale.set(1, 1, 0.62); roof.position.set(0, 0.6 + h, 0); g.add(roof);
    const ol = at(part(new THREE.CylinderGeometry(R + 0.05, R + 0.05, d + 0.85, 28, 1, true, -Math.PI / 2, Math.PI), OUTLINE, { line: false }), 0, 0.6 + h, 0); ol.rotation.x = -Math.PI / 2; ol.scale.set(1, 1, 0.62); ol.children[0].material = new THREE.MeshBasicMaterial({ color: OUTLINE, side: THREE.BackSide }); g.add(ol);
    // 앞·뒤 반원 벽
    const half = new THREE.Shape(); half.absarc(0, 0, R - 0.05, 0, Math.PI, false); half.lineTo(R - 0.05, 0);
    for (const sz of [-1, 1]) { const hw = at(part(new THREE.ExtrudeGeometry(half, { depth: 0.2, bevelEnabled: false, curveSegments: 24 }), '#fff6e0', { t: 0.03 }), 0, 0.6 + h, sz * (d / 2) - 0.1); hw.scale.y = 0.62; g.add(hw); }
    // 앞 반원 창: 부채꼴 유리
    const fan = new THREE.Shape(); fan.absarc(0, 0, 2.3, 0, Math.PI, false); fan.lineTo(2.3, 0);
    const fg = at(new THREE.Mesh(new THREE.ExtrudeGeometry(fan, { depth: 0.1, bevelEnabled: false, curveSegments: 20 }), toon('#8fd3ff')), 0, 0.6 + h + 0.05, d / 2 + 0.12); fg.scale.y = 0.62; g.add(fg);
    for (const sx of [-1.15, 0, 1.15]) g.add(at(new THREE.Mesh(box(0.1, 1.4, 0.14), toon('#ffffff')), sx, 0.6 + h + 0.7 - Math.abs(sx) * 0.25, d / 2 + 0.2));
    g.add(at(new THREE.Mesh(box(4.4, 0.1, 0.14), toon('#ffffff')), 0, 0.6 + h + 0.55, d / 2 + 0.2));
    // 큰 유리 미닫이문 + 차양
    P(g, box(3.4, 2.6, 0.2), '#ffffff', 0, 1.9, d / 2 + 0.02, { t: 0.02 });
    for (const sx of [-0.8, 0.8]) { g.add(at(new THREE.Mesh(box(1.5, 2.3, 0.22), toon('#9fdcff')), sx, 1.85, d / 2 + 0.05)); g.add(at(new THREE.Mesh(box(0.08, 0.6, 0.26), toon('#ffd23f')), sx * 0.15, 1.8, d / 2 + 0.1)); }
    const aw = M(g, box(4.4, 0.18, 1.3), texMat('stripe', '#ff6b8b', 2, 1), 0, 3.45, d / 2 + 0.6, { t: 0.02 }); aw.rotation.x = 0.3;
    M(g, box(4.6, 0.25, 1.0), texMat('stone', '#c9c2b4', 1.5, 0.4), 0, 0.12, d / 2 + 0.55, { t: 0.02 });
    // 몸놀이 게임 4가지 동그란 표시: 무궁화·풍선·벽 통과·제기
    [['🌸', '#ff8fb1'], ['🎈', '#ff6b6b'], ['🧱', '#ffb347'], ['🪶', '#7ed957']].forEach(([e, c], i) => {
      const x = [-3.7, -2.55, 2.55, 3.7][i];
      const disk = P(g, cyl(0.5, 0.5, 0.14, 20), c, x, 2.9, d / 2 + 0.1, { t: 0.02 }); disk.rotation.x = Math.PI / 2;
      emblem(g, x, 2.9, d / 2 + 0.19, e, 0.72);
    });
    windowAt(g, -3.1, 1.75, d / 2, { w: 1.3, h: 1.1, shutter: null, flowers: false }); windowAt(g, 3.1, 1.75, d / 2, { w: 1.3, h: 1.1, shutter: null, flowers: false });
    // 지붕 위 금메달 간판
    const md = P(g, cyl(0.75, 0.75, 0.2, 24), '#ffd23f', 0, 0.6 + h + R * 0.62 + 0.55, d / 2 - 1.2, { t: 0.03 }); md.rotation.x = Math.PI / 2;
    for (const s2 of [-1, 1]) { const rb = P(g, box(0.3, 1.0, 0.1), s2 < 0 ? '#e8574d' : '#3c8dde', s2 * 0.3, 0.6 + h + R * 0.62 + 1.3, d / 2 - 1.25, { t: 0.01 }); rb.rotation.z = s2 * 0.35; }
    emblem(g, 0, 0.6 + h + R * 0.62 + 0.55, d / 2 - 1.08, '🏅', 1.1);
    // 옆 농구대·콘
    P(g, cyl(0.1, 0.1, 3.2, 8), '#5b5b6b', w / 2 + 1.4, 1.6, 1.2, { t: 0.015 });
    P(g, box(1.2, 0.85, 0.1), '#ffffff', w / 2 + 1.4, 3.2, 0.95, { t: 0.015 });
    const ring = at(part(new THREE.TorusGeometry(0.28, 0.04, 6, 16), '#ff6b2c', { t: 0.01 }), w / 2 + 1.4, 2.85, 1.3); ring.rotation.x = Math.PI / 2; g.add(ring);
    P(g, sph(0.24, 12, 10), '#ff8a3c', w / 2 + 0.9, 0.25, 2.4);
    for (const [cx2, cz2] of [[-w / 2 - 0.9, 2.6], [-w / 2 - 0.9, 0.8], [-w / 2 - 0.9, -1.0]]) P(g, new THREE.ConeGeometry(0.25, 0.6, 10), '#ff9f43', cx2, 0.3, cz2, { t: 0.015 });
    return { w: w + 3, d, door: [0, d / 2 + 1.4] };
  },
});

Object.assign(BUILDERS, {
  // 🏁 퀴즈 레이싱 경주장: 체크무늬 출발 아치 + 차고(정비소) + 관중석 + 타이어 더미 + 세워 둔 카트
  race(g) {
    const w = 8; const d = 5.5; const h = 3.2;
    walls(g, { w, d, h, wall: '#f4f4f8', frame: '#e8322d' });
    // 평평한 지붕 + 체크무늬 띠
    P(g, box(w + 0.6, 0.35, d + 0.6), '#2b2b3a', 0, 0.6 + h + 0.17, 0, { t: 0.03 });
    const ck = document.createElement('canvas'); ck.width = 256; ck.height = 32; const cx = ck.getContext('2d');
    for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { cx.fillStyle = (i + j) % 2 ? '#1a1a1a' : '#ffffff'; cx.fillRect(i * 16, j * 16, 16, 16); }
    const ct = new THREE.CanvasTexture(ck); ct.colorSpace = THREE.SRGBColorSpace;
    const band = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.6, 0.6), new THREE.MeshBasicMaterial({ map: ct })); band.position.set(0, 0.6 + h - 0.15, d / 2 + 0.17); g.add(band);
    // 차고 셔터 문 둘 + 가운데 문
    for (const sx of [-2.6, 2.6]) { P(g, box(2.2, 2.3, 0.15), '#ffffff', sx, 1.8, d / 2 + 0.02, { t: 0.02 }); for (let k = 0; k < 6; k++) g.add(at(new THREE.Mesh(box(2.0, 0.06, 0.2), toon('#c9c9d6')), sx, 0.95 + k * 0.33, d / 2 + 0.08)); }
    doorAt(g, 0, d / 2, { color: '#e8322d', w: 1.3, h: 2.2 });
    // 지붕 위 큰 간판
    P(g, box(0.15, 1.2, 0.15), '#3b3b4f', -1.6, 0.6 + h + 0.9, 0); P(g, box(0.15, 1.2, 0.15), '#3b3b4f', 1.6, 0.6 + h + 0.9, 0);
    P(g, box(4.4, 1.2, 0.25), '#ffd23f', 0, 0.6 + h + 1.7, 0, { t: 0.03 });
    emblem(g, -1.5, 0.6 + h + 1.7, 0.14, '🏁', 1.0); emblem(g, 0, 0.6 + h + 1.7, 0.14, '❓', 0.9); emblem(g, 1.5, 0.6 + h + 1.7, 0.14, '🏎️', 1.0);
    // 출발 아치 (건물 앞 길 위)
    const ax = 0; const az = d / 2 + 4.6;
    for (const sx of [-1, 1]) P(g, box(0.4, 3.6, 0.4), '#e8322d', ax + sx * 2.4, 1.8, az, { t: 0.03 });
    const ab = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.8, 0.3), [toon('#e8322d'), toon('#e8322d'), toon('#e8322d'), toon('#e8322d'), new THREE.MeshBasicMaterial({ map: ct }), new THREE.MeshBasicMaterial({ map: ct })]); ab.position.set(ax, 3.7, az); g.add(ab);
    // 관중석 (오른쪽)
    for (let i = 0; i < 3; i++) P(g, box(1.0, 0.4 + i * 0.5, 4.2), ['#3c8dde', '#ffd23f', '#ff6b8b'][i], w / 2 + 1.2 + i * 0.9, 0.2 + i * 0.25, -0.2, { t: 0.02 });
    for (let i = 0; i < 4; i++) P(g, sph(0.16, 8, 6), ['#ff6b8b', '#48b4e8', '#ffd23f', '#1dd1a1'][i], w / 2 + 3.0, 1.8, -1.6 + i * 0.9);
    // 타이어 더미 (왼쪽)
    for (let i = 0; i < 3; i++) { const t2 = P(g, new THREE.TorusGeometry(0.38, 0.17, 8, 16), '#2b2b3a', -w / 2 - 1.1, 0.17 + i * 0.32, 1.6, { t: 0.01 }); t2.rotation.x = Math.PI / 2; }
    // 세워 둔 꼬마 카트
    const kart = new THREE.Group(); kart.position.set(-w / 2 - 1.2, 0, -0.8); kart.rotation.y = 0.5; g.add(kart);
    kart.add(at(part(box(1.0, 0.35, 1.6), '#e8322d'), 0, 0.35, 0)); kart.add(at(part(box(0.8, 0.5, 0.15), '#ffd23f'), 0, 0.65, -0.65));
    for (const [x, z] of [[-0.55, 0.55], [0.55, 0.55], [-0.55, -0.55], [0.55, -0.55]]) { const wh = at(part(cyl(0.22, 0.22, 0.2, 12), '#2b2b3a'), x, 0.22, z); wh.rotation.z = Math.PI / 2; kart.add(wh); }
    // 깃발 줄
    for (let i = 0; i < 5; i++) { const fx = -w / 2 + 1 + i * 1.5; P(g, cyl(0.04, 0.04, 1.2, 6), '#3b3b4f', fx, 0.6 + h + 0.95, -d / 2 + 0.3); const fl = P(g, box(0.5, 0.32, 0.03), ['#e8322d', '#ffd23f', '#3c8dde', '#1dd1a1', '#ff6b8b'][i], fx + 0.27, 0.6 + h + 1.4, -d / 2 + 0.3, { t: 0.008 }); void fl; }
    return { w: w + 6, d, door: [0, d / 2 + 1.4] };
  },
});
