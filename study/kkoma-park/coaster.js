// 🎢 놀이동산 섬의 번개 롤러코스터
// - 레일·기둥·타는 곳·보석 동굴은 마을 장면에 한 번 짓는다 (buildCoaster)
// - 탈 때는 마을 3D 화면을 빌려 쓰고(world.external), 다 타면 돌려준다 (CoasterRide)
//   씽씽 모드: 내 눈으로 보는 1인칭 · 살살 모드: 뒤에서 따라가는 카메라 + 느리게 (어지럼증 있는 친구용)
import { THREE, toon, part, at, cyl, box, sph } from './toon.js';
import { makeSprite } from './world.js';
import { unlockAudio, sound, beep } from './audio.js';

// 레일이 지나는 점 (x, 높이, z). 이 차례로 달린다. 처음 점이 타는 곳.
const LOOP = { x: 138, y: 8.2, r: 6, z0: -112.4, z1: -116.4 };
const loopPts = Array.from({ length: 9 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 4; return [LOOP.x + Math.cos(a) * LOOP.r, LOOP.y + Math.sin(a) * LOOP.r, LOOP.z0 + ((LOOP.z1 - LOOP.z0) * i) / 8]; });
// 🌀 나선 회오리: 가운데 (80,-126), 반지름 9, 2바퀴 돌며 9.3 → 2.3 으로 내려간다 (위에서 보면 시계 방향)
const HELIX = { x: 80, z: -126, r: 9, y0: 9.3, y1: 2.3, turns: 2 };
const helixPts = Array.from({ length: 25 }, (_, i) => { const u = i / 24; const a = -Math.PI / 2 - u * HELIX.turns * Math.PI * 2; return [HELIX.x + Math.cos(a) * HELIX.r, HELIX.y0 + (HELIX.y1 - HELIX.y0) * u, HELIX.z + Math.sin(a) * HELIX.r]; });
// 구간 표시 점 (이 점에서 가장 가까운 레일 자리를 찾아 쓴다)
const M = {
  lift: [115.3, 3.6, -84], crest: [117.3, 20, -107.3],
  camel: [[129, 7.5, -136.5], [117, 6.8, -136.5], [105, 6, -136.5]],
  sea: [60, 3.4, -138.2], tun0: [94, 1.6, -118], tun1: [149.5, 1.5, -121],
  cave0: [146, 1.7, -91], cave1: [142.5, 1.6, -86.5], splash: [138.6, -0.1, -73.2],
};
const PTS = [
  [127, 1.3, -76], [121, 1.3, -76], [117, 1.7, -78.5], M.lift, // 타는 곳 → 오르막 시작
  [115, 8.5, -91], [115, 13.5, -97.5], [115.6, 18.2, -103.5], M.crest, // 딸깍딸깍 오르막 → 꼭대기
  [120.4, 19, -109.6], [124.5, 12, -111], [128.6, 4.2, -111.6], [132, 2.2, -112], // 뚝! 떨어지기
  ...loopPts.slice(1, 8), // 360° 회전
  [138.6, 2.2, -116.4], [143.5, 4.6, -118], [147, 7.5, -122.5], [146, 5, -129], [141, 3, -134], [134, 2.8, -136], // 별 터널 위를 넘어 남쪽 바다로
  M.camel[0], [125, 3.2, -136.5], [121, 2.6, -136.5], M.camel[1], [113, 3, -136.5], [109, 2.5, -136.5], M.camel[2], [101, 3.4, -136.3], [96, 5, -135.6], [90, 8, -135.2], // 🐫 낙타 언덕 3개 → 회오리로 오르기
  ...helixPts, // 🌀 나선 회오리
  [71, 2.4, -136.6], M.sea, [48, 2.6, -137], [38, 2.4, -132], [33, 3, -122], [36, 3.6, -111], [46, 2.6, -104], [58, 2.5, -103], [68, 2.8, -105.5], [78, 2.4, -110], [87, 2, -114.5], // 🌊 서쪽 바다 한 바퀴
  M.tun0, [101, 1.4, -120.6], [106, 1.4, -121.5], [118, 1.4, -122.5], [130, 1.4, -122.5], [141, 1.4, -122.5], M.tun1, // 🌙 바닷속 별 터널
  [152.5, 3.4, -112], [152, 4.6, -103.5], [149.5, 3.2, -96.5], // 바다 위로 크게 돌기
  M.cave0, M.cave1, [139.5, 1.6, -82], // 보석 동굴
  M.splash, [135, 0.9, -71.6], [131, 1.3, -74.2], // 첨벙! 물보라 → 돌아오기
];
export const COASTER_STATION = { x: 121.5, z: -72.6 }; // 타러 가는 자리 (타는 곳 앞)
export const COASTER_EXIT = { x: 119, z: -71.6 };
export const TICKET_BOOTH = { x: 102, z: -87.5 };
export const GEM_SPOT = '보석 동굴'; // 이 놀이기구에서 보석이 나오는 곳
export const GIFT_SHOP = { x: 109, z: -87 }; // 기념품 가게 (문 앞은 z+3)
const N = 5600;
const TUN_V = 9; const HELIX_V = 11; // 살살 모드: 별 터널·회오리에서 가장 빠른 속도 (구경할 수 있게)
const FAST_MIN = 14;
const SEAT_K = 0.65; // 열차에 앉으면 캐릭터를 이만큼 작게 (한 줄에 둘씩 앉게) // 씽씽 모드: 떨어진 뒤 가장 느린 속도

// 레일 모양 계산 (한 번만): 점·앞쪽·위쪽·옆쪽, 그리고 구간 표시
let TRACK = null;
export function track() {
  if (TRACK) return TRACK;
  const curve = new THREE.CatmullRomCurve3(PTS.map(([x, y, z]) => new THREE.Vector3(x, y, z)), true, 'centripetal');
  const p = curve.getSpacedPoints(N); p.pop(); // 닫힌 길: 마지막 점 = 처음 점
  const L = curve.getLength(); const ds = L / N;
  const t = p.map((q, i) => p[(i + 1) % N].clone().sub(p[(i - 1 + N) % N]).normalize());
  const near = (x, y, z) => { let b = 0; let bd = Infinity; p.forEach((q, i) => { const d = (q.x - x) ** 2 + (q.y - y) ** 2 + (q.z - z) ** 2; if (d < bd) { bd = d; b = i; } }); return b; };
  const iLift = near(...M.lift); const iCrest = near(...M.crest); const iLoop0 = near(...loopPts[0]); const iLoop1 = near(...loopPts[8]);
  const iCave0 = near(...M.cave0); const iCave1 = near(...M.cave1); const iSplash = near(...M.splash);
  const iCamel = M.camel.map((q) => near(...q)); const iHelix0 = near(...helixPts[0]); const iHelix1 = near(...helixPts[24]); const iSea = near(...M.sea); const iTun0 = near(...M.tun0); const iTun1 = near(...M.tun1);
  // 위쪽(바닥에서 머리 방향): 처음엔 하늘, 그다음엔 레일을 따라 돌려 나간다 (돌기 구간에서 거꾸로!)
  const up = new THREE.Vector3(0, 1, 0); const n = []; let prev = up.clone();
  for (let i = 0; i < N; i++) {
    const v = prev.clone().sub(t[i].clone().multiplyScalar(t[i].dot(prev)));
    if (!(i > iLoop0 - 20 && i < iLoop1 + 20)) { const w = up.clone().sub(t[i].clone().multiplyScalar(t[i].y)); if (w.lengthSq() > 0.01) v.lerp(w.normalize(), 0.08); }
    v.sub(t[i].clone().multiplyScalar(t[i].dot(v))).normalize(); n.push(v); prev = v;
  }
  const b = t.map((tt, i) => tt.clone().cross(n[i]).normalize());
  TRACK = { curve, p, t, n, b, L, ds, iLift, iCrest, iLoop0, iLoop1, iCave0, iCave1, iSplash, iCamel, iHelix0, iHelix1, iTun0, iTun1, iSea };
  return TRACK;
}
// 나무를 심지 않을 곳 (레일 가까이)
export function nearTrack(x, z, pad = 3) { const { p } = track(); for (let i = 0; i < N; i += 6) if (Math.abs(p[i].x - x) < pad && Math.abs(p[i].z - z) < pad) return true; return false; }

// ---------- 짓기 ----------
export function buildCoaster(W, area, isLand) {
  const T = track(); const { p, t, n, b } = T;
  // 레일 두 줄 + 가운데 등뼈
  const rail = (off, r, c, dn = 0) => { const pts = []; for (let i = 0; i <= N; i += 2) { const k = i % N; pts.push(p[k].clone().addScaledVector(b[k], off).addScaledVector(n[k], -dn)); } const cv = new THREE.CatmullRomCurve3(pts, true); W.add(new THREE.Mesh(new THREE.TubeGeometry(cv, N, r, 6, true), toon(c))); };
  rail(0.5, 0.09, '#ff3b5c'); rail(-0.5, 0.09, '#ff3b5c'); rail(0, 0.14, '#ff3b5c', 0.32);
  // 침목 (한 번에 그리는 여러 개 상자)
  const ties = new THREE.InstancedMesh(box(1.2, 0.08, 0.22), toon('#ffd23f'), Math.ceil(N / 5)); const m4 = new THREE.Matrix4(); let ti = 0;
  for (let i = 0; i < N; i += 5) { const z = t[i].clone().negate(); m4.makeBasis(b[i], n[i], z).setPosition(p[i].clone().addScaledVector(n[i], -0.12)); ties.setMatrixAt(ti++, m4); }
  ties.count = ti; ties.userData.keep = true; W.add(ties);
  // 기둥: 땅(또는 바닷속)에서 레일 밑까지
  const legs = []; let last = -99;
  const hTop = T.iHelix0 + Math.round((T.iHelix1 - T.iHelix0) * ((HELIX.turns - 1) / HELIX.turns + 0.03));
  const tunPts = []; for (let i = T.iTun0 - 30; i < T.iTun1 + 30; i += 10) tunPts.push(p[i]);
  const overTunnel = (q) => tunPts.some((o) => Math.hypot(o.x - q.x, o.z - q.z) < 3.2);
  for (let i = 0; i < N; i++) {
    if (i - last < 16 || n[i].y < 0.5 || p[i].y < 2.2) continue;
    if (i > T.iLoop0 && i < T.iLoop1) continue;
    if (i > T.iHelix0 - 10 && i < hTop) continue; // 회오리 윗바퀴는 가운데 기둥에 매단다
    if ((i < T.iTun0 - 30 || i > T.iTun1 + 30) && overTunnel(p[i])) continue; // 별 터널을 뚫지 않게
    if (Math.abs(p[i].x - 115) < 1.6 && p[i].z < -93 && p[i].z > -97.5) continue; // 🚗 범퍼카 가는 길: 오르막 밑으로 지나갈 틈
    last = i;
    const land = isLand(p[i].x, p[i].z); const y0 = land ? 0 : -0.8; const h = p[i].y - 0.35 - y0;
    legs.push([p[i].x, y0 + h / 2, p[i].z, h]);
    if (land) W.addObstacle(area, { x: p[i].x, z: p[i].z, r: 0.45 });
  }
  // 돌기(루프) 기둥: 양쪽으로 큰 A자
  for (const s of [-1, 1]) legs.push([LOOP.x + s * (LOOP.r + 0.6), (LOOP.y + 1) / 2 - 0.4, (LOOP.z0 + LOOP.z1) / 2, LOOP.y + 1.8]);
  // 🌀 회오리 가운데 기둥 + 윗바퀴를 잡는 팔
  legs.push([HELIX.x, (HELIX.y0 + 1.5 - 0.8) / 2, HELIX.z, HELIX.y0 + 1.5 + 0.8]);
  const spokes = [];
  for (let i = T.iHelix0; i < hTop; i += 40) { const q = p[i]; const dx = q.x - HELIX.x; const dz = q.z - HELIX.z; const L = Math.hypot(dx, dz); const sp = new THREE.Mesh(cyl(0.14, 0.14, L, 6), toon('#f4f4f4')); sp.position.set(HELIX.x + dx / 2, q.y - 0.4, HELIX.z + dz / 2); sp.rotation.order = 'YXZ'; sp.rotation.set(Math.PI / 2, Math.atan2(dx, dz), 0); spokes.push(sp); }
  spokes.forEach((m) => W.add(m));
  const legM = new THREE.InstancedMesh(cyl(0.22, 0.26, 1, 8), toon('#f4f4f4'), legs.length);
  legs.forEach(([x, y, z, h], k) => { m4.makeScale(1, h, 1).setPosition(x, y, z); legM.setMatrixAt(k, m4); });
  legM.userData.keep = true; W.add(legM);
  // 낮은 레일은 걸어서 지나갈 수 없다
  for (let i = 0; i < N; i += 8) if (p[i].y < 3.4 && isLand(p[i].x, p[i].z)) W.addObstacle(area, { x: p[i].x, z: p[i].z, r: 1.15 });

  // 보석 동굴: 보라색 굴 (안쪽은 깜깜)
  const caveCurve = new THREE.CatmullRomCurve3(p.slice(T.iCave0 - 30, T.iCave1 + 30).map((q, k, arr) => { const i = T.iCave0 - 30 + k; return q.clone().addScaledVector(n[i], 0.9); void arr; }));
  const outer = new THREE.Mesh(new THREE.TubeGeometry(caveCurve, 60, 2.5, 14, false), toon('#7b4fd6')); W.add(outer);
  const inner = new THREE.Mesh(new THREE.TubeGeometry(caveCurve, 60, 2.35, 14, false), new THREE.MeshBasicMaterial({ color: '#160c2c', side: THREE.BackSide })); W.add(inner);
  for (const e of [0, 1]) { const q = caveCurve.getPoint(e); const ring = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.3, 8, 24), toon('#ffd23f')); ring.position.copy(q); ring.lookAt(q.clone().add(caveCurve.getTangent(e))); W.add(ring); }
  const cq = caveCurve.getPoint(0); const cs = makeSprite(['💎 보석 동굴'], 1.1, { size: 52, bg: '#7b4fd6', fg: '#fff' }); cs.position.set(cq.x, cq.y + 3.4, cq.z); W.add(cs);
  // 동굴 벽의 작은 수정 (어둠 속에서 반짝)
  const crystals = new THREE.Group(); crystals.userData.keep = true;
  for (let k = 0; k < 40; k++) { const u = Math.random(); const q = caveCurve.getPoint(u); const a = Math.random() * Math.PI * 2; const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.12 + Math.random() * 0.14), new THREE.MeshBasicMaterial({ color: ['#7fe7ff', '#ff8af0', '#fff27a', '#9dff8a'][k % 4] })); c.position.set(q.x + Math.cos(a) * 2.2, q.y + Math.sin(a) * 2.0, q.z + Math.sin(a * 1.7) * 0.5); crystals.add(c); }
  W.add(crystals);
  // 🌙 바닷속 별 터널: 깜깜한 굴 안에 별이 반짝
  const tunCurve = new THREE.CatmullRomCurve3(p.slice(T.iTun0 - 20, T.iTun1 + 10).filter((_, k) => k % 4 === 0).map((q, k) => q.clone().addScaledVector(n[T.iTun0 - 20 + k * 4], 0.9)));
  W.add(new THREE.Mesh(new THREE.TubeGeometry(tunCurve, 120, 2.6, 14, false), toon('#24307a')));
  W.add(new THREE.Mesh(new THREE.TubeGeometry(tunCurve, 120, 2.45, 14, false), new THREE.MeshBasicMaterial({ color: '#05071c', side: THREE.BackSide })));
  for (const e of [0, 1]) { const q = tunCurve.getPoint(e); const ring = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.3, 8, 24), toon('#fff27a')); ring.position.copy(q); ring.lookAt(q.clone().add(tunCurve.getTangent(e))); W.add(ring); }
  const tq = tunCurve.getPoint(0); const tsn = makeSprite(['🌙 별 터널'], 1.1, { size: 52, bg: '#24307a', fg: '#fff' }); tsn.position.set(tq.x, tq.y + 3.6, tq.z); W.add(tsn);
  const starMats = [0, 1].map((k) => new THREE.MeshBasicMaterial({ color: k ? '#fff6a8' : '#ffffff', transparent: true }));
  const starGeo = new THREE.OctahedronGeometry(0.09);
  const tunStars = new THREE.Group(); tunStars.userData.keep = true;
  for (let k = 0; k < 220; k++) { const u = Math.random(); const q = tunCurve.getPointAt(u); const tg = tunCurve.getTangentAt(u); const side = new THREE.Vector3(0, 1, 0).cross(tg).normalize(); const up = tg.clone().cross(side).normalize(); const a = Math.random() * Math.PI * 2; const r = 2.0 + Math.random() * 0.35; const st = new THREE.Mesh(starGeo, starMats[k % 2]); st.position.copy(q).addScaledVector(side, Math.cos(a) * r).addScaledVector(up, Math.sin(a) * r); st.scale.setScalar(0.6 + Math.random() * 1.4); tunStars.add(st); }
  W.add(tunStars);
  // 🐫 낙타 언덕 · 🌀 회오리 알림판
  const hq = p[T.iHelix0]; const hs = makeSprite(['🌀 회오리'], 1.1, { size: 52, bg: '#38a6ff', fg: '#fff' }); hs.position.set(HELIX.x, HELIX.y0 + 3.2, HELIX.z); W.add(hs); void hq;
  const cq2 = p[T.iCamel[1]]; const cms = makeSprite(['🐫 낙타 언덕'], 1.1, { size: 52, bg: '#ffb800', fg: '#fff' }); cms.position.set(cq2.x, cq2.y + 4, cq2.z - 2); W.add(cms);
  // 잡을 큰 보석 3개 (동굴 안, 레일 옆 눈높이)
  const gems = [0.3, 0.55, 0.8].map((u, k) => { const i = Math.round(T.iCave0 + (T.iCave1 - T.iCave0) * u); const g = new THREE.Mesh(new THREE.OctahedronGeometry(0.42), new THREE.MeshBasicMaterial({ color: ['#38e8ff', '#ff5ad8', '#ffe94a'][k] })); g.position.copy(p[i]).addScaledVector(n[i], 1.6).addScaledVector(b[i], k === 1 ? -1.3 : 1.3); g.userData = { keep: true, i }; W.add(g); return g; });

  // 타는 곳: 빨간 지붕 승강장
  const st = new THREE.Group(); st.position.set(122.5, 0, -74.6); W.add(st);
  st.add(at(part(box(11, 0.5, 2.4), '#d8d2c4'), 0, 0.25, 0.6));
  for (const sx of [-5, 0, 5]) st.add(at(part(box(0.3, 3.6, 0.3), '#ffffff'), sx, 2.1, 1.6));
  for (let i = 0; i < 6; i++) st.add(at(part(box(2.0, 0.25, 4.6), i % 2 ? '#ffffff' : '#ff3b5c'), -5 + i * 2, 4.0, -0.6));
  const sign = makeSprite(['🎢 번개 롤러코스터', '🗝️ 열쇠 1개'], 1.7, { size: 56, bg: '#ff3b5c', fg: '#fff' }); sign.position.set(122.5, 5.4, -73.6); W.add(sign);
  W.addObstacle(area, { box: [117, -77.2, 128.5, -74.4] });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.2, 32), new THREE.MeshBasicMaterial({ color: '#ff3b5c', transparent: true, opacity: 0.6, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(COASTER_STATION.x, 0.05, COASTER_STATION.z); ring.userData = { flat: true, keep: true }; W.add(ring); W.pulsers.push(ring);
  W.addInteract({ id: 'coaster', kind: 'coaster', area, x: COASTER_STATION.x, z: COASTER_STATION.z, r: 1.6, label: '🎢 번개 롤러코스터 타기 (🗝️ 1)', data: {}, mesh: st });

  // 기다리는 열차
  const train = makeTrain(); train.userData.keep = true; W.add(train);
  placeTrain(train, 0);

  // 매표소 (자유이용권)
  const bx = TICKET_BOOTH.x; const bz = TICKET_BOOTH.z; const tb = new THREE.Group(); tb.position.set(bx, 0, bz); W.add(tb);
  tb.add(at(part(box(3.6, 2.6, 2.4), '#ff8fb1'), 0, 1.3, 0)); tb.add(at(part(box(2.2, 1.0, 0.1), '#bde7ff'), 0, 1.7, 1.22));
  const roof = at(part(new THREE.ConeGeometry(3.0, 1.6, 4), '#ffd23f'), 0, 3.4, 0); roof.rotation.y = Math.PI / 4; tb.add(roof);
  tb.add(at(part(box(3.0, 0.15, 0.6), '#c98a52'), 0, 1.1, 1.4));
  const ts = makeSprite(['🎟️ 매표소', '자유이용권'], 1.3, { size: 52, bg: '#ffffff' }); ts.position.set(bx, 5.0, bz); W.add(ts);
  W.addObstacle(area, { box: [bx - 2, bz - 1.4, bx + 2, bz + 1.5] });
  W.addInteract({ id: 'ticket', kind: 'ticket', area, x: bx, z: bz + 2.6, r: 1.5, label: '🎟️ 매표소 (자유이용권 🗝️10)', data: {}, mesh: tb });

  // 💎 기념품 가게 (보석으로 사는 꾸미기)
  const gx = GIFT_SHOP.x; const gz = GIFT_SHOP.z; const gs = new THREE.Group(); gs.position.set(gx, 0, gz); W.add(gs);
  gs.add(at(part(box(4.6, 2.4, 3.0), '#ffe9c8'), 0, 1.2, 0));
  gs.add(at(part(box(3.4, 1.0, 0.1), '#ffffff'), 0, 1.75, 1.52));
  gs.add(at(part(box(4.2, 0.2, 0.7), '#c98a52'), 0, 1.05, 1.75));
  for (let i = 0; i < 6; i++) { const st = at(part(box(0.82, 0.22, 3.8), i % 2 ? '#ffffff' : '#7a5cff'), -2.05 + i * 0.82, 2.75, 0.35); st.rotation.x = -0.18; gs.add(st); }
  ['#ff4b6e', '#ffd23f', '#38a6ff'].forEach((c, i) => { const b = at(part(new THREE.SphereGeometry(0.32, 14, 10), c), -1.2 + i * 1.2, 1.75, 1.62); gs.add(b); });
  const gsign = makeSprite(['💎 기념품 가게', '보석으로 사요'], 1.35, { size: 52, bg: '#7a5cff', fg: '#fff' }); gsign.position.set(gx, 4.6, gz); W.add(gsign);
  W.addObstacle(area, { box: [gx - 2.5, gz - 1.7, gx + 2.5, gz + 2.0] });
  const gring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.2, 32), new THREE.MeshBasicMaterial({ color: '#7a5cff', transparent: true, opacity: 0.6, depthWrite: false }));
  gring.rotation.x = -Math.PI / 2; gring.position.set(gx, 0.05, gz + 3.0); gring.userData = { flat: true, keep: true }; W.add(gring); W.pulsers.push(gring);
  W.addInteract({ id: 'giftshop', kind: 'giftshop', area, x: gx, z: gz + 3.0, r: 1.6, label: '💎 기념품 가게 (보석으로 사요)', data: {}, mesh: gs });

  return { train, gems, starMats };
}

// 두 칸짜리 빨간 열차 (앞칸 앞자리에 내가 앉는다)
function makeTrain() {
  const g = new THREE.Group();
  for (let c = 0; c < 2; c++) {
    const car = new THREE.Group(); car.position.z = c * 2.3;
    car.add(at(part(box(1.5, 0.55, 2.0), '#ff3b5c'), 0, 0.35, 0));
    car.add(at(part(box(1.5, 0.7, 0.2), '#ff3b5c'), 0, 0.75, -0.95));
    for (const z of [-0.3, 0.55]) { car.add(at(part(box(1.3, 0.12, 0.6), '#2b2b3a'), 0, 0.68, z)); car.add(at(part(box(1.3, 0.55, 0.12), '#2b2b3a'), 0, 0.95, z + 0.3)); }
    car.add(at(part(box(1.4, 0.1, 0.1), '#ffd23f'), 0, 1.15, -0.55));
    for (const sx of [-0.6, 0.6]) for (const z of [-0.6, 0.6]) { const w = at(part(cyl(0.16, 0.16, 0.14, 10), '#555'), sx, 0.05, z); w.rotation.z = Math.PI / 2; car.add(w); }
    if (c === 0) { const nose = at(part(box(1.5, 0.45, 0.5), '#ffd23f'), 0, 0.3, -1.2); car.add(nose); car.add(at(new THREE.Mesh(sph(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff6c8' })), -0.45, 0.4, -1.47)); car.add(at(new THREE.Mesh(sph(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff6c8' })), 0.45, 0.4, -1.47)); }
    g.add(car);
  }
  return g;
}
const _m = new THREE.Matrix4();
// 레일 위 s(앞에서부터 거리) 자리의 점·방향을 두 칸 사이에서 매끄럽게 섞어 구한다 (칸에 딱딱 맞추면 화면이 떨린다)
export function frameAt(s) {
  const T = track(); const f = (((s / T.ds) % N) + N) % N; const i = Math.floor(f); const j = (i + 1) % N; const a = f - i;
  const p = T.p[i].clone().lerp(T.p[j], a); const t = T.t[i].clone().lerp(T.t[j], a).normalize();
  const n = T.n[i].clone().lerp(T.n[j], a); n.sub(t.clone().multiplyScalar(t.dot(n))).normalize();
  const b = t.clone().cross(n).normalize();
  return { p, t, n, b, m: new THREE.Matrix4().makeBasis(b, n, t.clone().negate()).setPosition(p) };
}
// 열차를 레일 위 s 자리에 놓는다
function placeTrain(train, s) {
  train.children.forEach((car, c) => {
    const f = frameAt(c === 0 ? s : s - 2.3); car.position.set(0, 0, 0);
    _m.copy(f.m).setPosition(f.p.addScaledVector(f.n, 0.05));
    car.matrixAutoUpdate = false; car.matrix.copy(_m);
  });
  train.position.set(0, 0, 0);
}

// ---------- 타기 ----------
// 바람 소리 (빠를수록 크게)
export function windSound() {
  const ac = unlockAudio(); if (!ac || !sound.sfx) return null;
  const len = ac.sampleRate * 2; const buf = ac.createBuffer(1, len, ac.sampleRate); const d = buf.getChannelData(0);
  let last = 0; for (let i = 0; i < len; i++) { last = last * 0.97 + (Math.random() * 2 - 1) * 0.03; d[i] = last * 6; }
  const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 600;
  const g = ac.createGain(); g.gain.value = 0.0001;
  src.connect(f); f.connect(g); g.connect(ac.destination); src.start();
  return { set(v) { const t = ac.currentTime; g.gain.setTargetAtTime(Math.min(0.5, (v / 20) ** 2 * 0.5) + 0.0001, t, 0.1); f.frequency.setTargetAtTime(400 + v * 60, t, 0.1); }, stop() { try { g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.1); setTimeout(() => src.stop(), 400); } catch { /* 이미 멈춤 */ } } };
}

export class CoasterRide {
  // crew: 같이 타는 친구 { list(): [아이디…] (앞자리부터), me: 내 아이디, getAv(아이디): 친구 캐릭터 }
  // waitFor: 출발 전에 친구를 기다릴 초 (먼저 탄 사람) · hold: 먼저 탄 친구가 출발할 때까지 기다린다 (같이 타는 사람)
  constructor(world, built, { mode = 'fast', onEnd = () => {}, crew = null, waitFor = 0, hold = false, onDepart = null, leadName = '' } = {}) {
    this.W = world; this.built = built; this.mode = mode; this.onEnd = onEnd;
    this.crew = crew; this.hold = hold; this.onDepart = onDepart; this.waitUntil = waitFor ? performance.now() + waitFor * 1000 : 0; this.leadName = leadName; this.seated = new Set();
    this.T = track(); this.s = 0; this.v = 0; this.t = 0; this.phase = 'board'; this.done = false;
    this.cam = new THREE.PerspectiveCamera(72, 1, 0.1, 700); this.cam.position.copy(this.T.p[0]); this.cam.up.set(0, 1, 0);
    this.gems = 0; this.maxV = 0; this.maxH = 0; this.photo = null; this.spray = [];
    this.gemsLeft = built.gems.map((g) => { g.visible = true; return g; });
    this.wasVisible = world.player?.visible;
    // 화면 위 글자·단추
    const ui = this.ui = document.createElement('div'); ui.className = 'cst-ui';
    ui.innerHTML = `<div class="cst-top"><span class="cst-title">🎢 번개 롤러코스터 · ${mode === 'fast' ? '⚡ 씽씽' : '🐢 살살'}</span><span class="cst-meter">🚀 <b class="cst-v">0</b> km/h · ⬆️ <b class="cst-h">0</b> m</span><span class="cst-gem" hidden>💎 <b>0</b>/3</span><button type="button" class="cst-stop">⏹ 내리기</button></div>
      <div class="cst-lines"></div><div class="cst-cap"></div><div class="cst-gembtns"></div><div class="cst-flash"></div><div class="cst-drops"></div>
      <div class="cst-wait" hidden><b class="cst-wait-t"></b><span class="cst-wait-n"></span><button type="button" class="cst-go" hidden>🚀 바로 출발</button></div>`;
    world.canvas.parentElement.append(ui);
    ui.querySelector('.cst-stop').addEventListener('click', () => this.finish(true));
    ui.querySelector('.cst-go').addEventListener('click', (e) => { e.stopPropagation(); this.depart(); });
    if (this.waitUntil || hold) { const w = ui.querySelector('.cst-wait'); w.hidden = false; ui.querySelector('.cst-go').hidden = !this.waitUntil; }
    this.capEl = ui.querySelector('.cst-cap'); this.vEl = ui.querySelector('.cst-v'); this.hEl = ui.querySelector('.cst-h');
    this.onKey = (e) => { if (e.key === ' ' || e.key === 'Enter') { const btn = ui.querySelector('.cst-gembtn'); if (btn) { e.preventDefault(); btn.click(); } } if (e.key === 'Escape') this.finish(true); };
    addEventListener('keydown', this.onKey);
    this.caption('딸깍! 안전바 내려요 ✔️', 1.3);
    this.tipT = setTimeout(() => { if (this.phase === 'board') this.caption(`💎 ${GEM_SPOT}에서 반짝이는 보석을 눌러 모아요!`, 2.6); }, 1400);
    beep(320, 0.08, 'square', 0.12); beep(240, 0.1, 'square', 0.12, 0.12);
    this.wind = windSound();
    this.clackT = 0;
  }
  // 친구 기다리기 (남은 초 · 같이 타는 친구)
  showWait() {
    const n = this.crew ? this.crew.list().length : 1;
    const left = Math.max(0, Math.ceil((this.waitUntil - performance.now()) / 1000));
    const t = this.hold ? `⏱ ${this.leadName} 열차가 곧 출발해요!` : `⏱ 친구를 기다려요… ${left}초`;
    if (t !== this.lastWait) { this.lastWait = t; this.ui.querySelector('.cst-wait-t').textContent = t; }
    const ns = n > 1 ? `🧑‍🤝‍🧑 같이 타는 친구 ${n}명` : (this.hold ? '' : '혼자 타고 싶으면 바로 출발을 눌러요');
    if (ns !== this.lastN) { this.lastN = ns; this.ui.querySelector('.cst-wait-n').textContent = ns; if (n > (this.lastCount || 1)) beep(880, 0.08, 'triangle', 0.1); this.lastCount = n; }
  }
  depart() {
    if (this.phase !== 'board' || this.done) return;
    this.phase = 'go'; this.ui.querySelector('.cst-wait').hidden = true;
    this.caption(this.crew && this.crew.list().length > 1 ? `출발! 🚀 친구 ${this.crew.list().length}명이 같이 타요` : '출발! 🚀', 1.4); beep(523, 0.12, 'triangle', 0.15); beep(784, 0.18, 'triangle', 0.15, 0.12);
    this.onDepart?.();
  }
  // 자리: 앞칸 앞줄부터 한 줄에 둘씩 (k = 0…7). 짝이 없으면 가운데
  seat(k, n, s = this.s) {
    const c = k >> 2; const row = (k >> 1) & 1;
    const f = frameAt(s - c * 2.3 + (row ? -0.55 : 0.3));
    const x = (k ^ 1) < n ? (k & 1 ? 0.36 : -0.36) : 0;
    return { f, pos: f.p.clone().addScaledVector(f.n, 0.45).addScaledVector(f.b, x), x };
  }
  myIndex() { if (!this.crew) return 0; const l = this.crew.list(); const k = l.indexOf(this.crew.me); return k < 0 ? l.length : k; }
  riders() { return this.crew ? Math.min(8, Math.max(this.crew.list().length, this.myIndex() + 1)) : 1; }
  // 같이 타는 친구들을 자리에 (작게 앉힌다)
  placeCrew(view = 'back', faceTo = null) {
    if (!this.crew) return;
    const n = this.riders();
    this.crew.list().slice(0, 8).forEach((id, k) => {
      if (id === this.crew.me) return;
      const av = this.crew.getAv(id); if (!av) return;
      const { f, pos } = this.seat(k, n);
      av.visible = true; av.scale.setScalar(SEAT_K); av.position.copy(pos);
      av.rotation.y = faceTo ? Math.atan2(faceTo.x - pos.x, faceTo.z - pos.z) : Math.atan2(-f.t.x, -f.t.z);
      this.W.paperViewOf(av, view); this.seated.add(av);
    });
  }
  caption(text, dur = 1.6, big = false) { this.capEl.textContent = text; this.capEl.className = `cst-cap show${big ? ' big' : ''}`; clearTimeout(this.capT); this.capT = setTimeout(() => { this.capEl.className = 'cst-cap'; }, dur * 1000); }
  speedAt(i) {
    const T = this.T; const slow = this.mode === 'fast' ? 1 : 0.9;
    if (i < T.iLift) return 5.5 * slow;
    if (i < T.iCrest - 6) return (this.mode === 'fast' ? 4.8 : 3.4);
    if (i < T.iCrest + 4) return 1.2; // 꼭대기에서 두근두근
    const yc = T.p[T.iCrest].y - 0.018 * (i - T.iCrest) * T.ds;
    let v = Math.sqrt(Math.max(0, 1.5 ** 2 + 2 * 9.8 * (yc - T.p[i].y)));
    const fast = this.mode === 'fast';
    if (fast && i < T.iSplash) v = Math.max(v, FAST_MIN); // 씽씽: 떨어진 뒤로는 끝까지 빠르게
    if (i > T.iCave0 - 40 && i < T.iCave1 + 5) v = Math.min(v, fast ? 4.8 : 4.2); // 동굴에선 조금 천천히 (보석 잡기)
    if (!fast) {
      if (i > T.iTun0 - 20 && i < T.iTun1) v = Math.min(v, TUN_V); // 별 터널: 별을 볼 수 있게 조금 천천히
      if (i > T.iHelix0 && i < T.iHelix1) v = Math.min(v, HELIX_V);
      if (i > T.iCamel[0] - 60 && i < T.iHelix0) v = Math.min(v, 11);
    }
    if (i > T.iSplash + 30) v = Math.max(1.4, Math.min(v, 2 + (N - i) * 0.05));
    return Math.max(1.4, v) * slow;
  }
  frame(dt) {
    if (this.done) return;
    const W = this.W; const T = this.T; this.t += dt;
    // 1) 움직이기
    if (this.phase === 'board') {
      if (this.waitUntil || this.hold) this.showWait();
      if (this.hold) { /* 먼저 탄 친구가 출발하면 depart() */ } else if (this.t > 2.4 && performance.now() >= this.waitUntil) this.depart();
    }
    else {
      const i0 = Math.min(N - 1, Math.floor(this.s / T.ds));
      const want = this.speedAt(i0); this.v += (want - this.v) * Math.min(1, dt * (i0 > T.iCrest ? 6 : 2.5));
      this.s += this.v * dt;
      if (this.s >= T.L - 0.3) { this.s = T.L - 0.3; this.finish(false); return; }
    }
    const i = Math.min(N - 1, Math.floor(this.s / T.ds));
    const p = T.p[i]; const t = T.t[i]; const n = T.n[i];
    placeTrain(this.built.train, this.s);
    this.maxV = Math.max(this.maxV, this.v); this.maxH = Math.max(this.maxH, p.y);
    this.vEl.textContent = Math.round(this.v * 3.6 * (this.mode === 'fast' ? 1.6 : 1.3)); this.hEl.textContent = Math.max(0, Math.round(p.y * 1.6));
    this.wind?.set(this.v);
    if (this.mode === 'fast') { const o = Math.max(0, Math.min(0.6, (this.v - 8) / 18)); if (Math.abs(o - (this.lineO || 0)) > 0.02) { this.lineO = o; this.ui.querySelector('.cst-lines').style.opacity = o; } }
    // 2) 구간마다 소리·글자
    if (i >= T.iLift && i < T.iCrest - 6) { this.clackT -= dt; if (this.clackT <= 0) { this.clackT = 0.22; beep(170, 0.03, 'square', 0.07); } if (!this.saidLift) { this.saidLift = true; this.caption('딸깍… 딸깍… 올라가요 ⬆️', 2.5); } }
    if (i >= T.iCrest - 6 && !this.saidTop) { this.saidTop = true; this.caption('두근두근… 😳', 1.4); }
    if (i >= T.iCrest + 6 && !this.saidDrop) { this.saidDrop = true; this.caption('꺄아아아아!', 2.2, true); [880, 660, 440, 330].forEach((f, k) => beep(f, 0.18, 'sawtooth', 0.06, k * 0.12)); }
    if (i >= T.iCrest + 40 && !this.photo) this.takePhoto();
    if (n.y < -0.2 && !this.saidLoop) { this.saidLoop = true; this.caption('하늘이 아래에! 🙃', 1.8, true); }
    for (let k = 0; k < 3; k++) if (i >= T.iCamel[k] - 12 && !this.camelSaid?.[k]) { (this.camelSaid ||= [])[k] = true; this.caption(['붕~! 🐫', '또 붕~! 🐫🐫', '마지막 붕~! 🐫🐫🐫'][k], 1.1, true); beep(660 + k * 110, 0.12, 'triangle', 0.1); }
    if (i >= T.iSea - 30 && !this.saidSea) { this.saidSea = true; this.caption('🌊 바다 위를 쌩쌩!', 2); }
    if (i >= T.iHelix0 - 10 && !this.saidHelix) { this.saidHelix = true; this.caption('빙글빙글 회오리! 🌀', 2.2); }
    if (i >= T.iTun0 - 25 && !this.saidTun) { this.saidTun = true; this.caption('🌙 깜깜한 바닷속 별 터널… 반짝반짝 ✨', 3); }
    if (this.built.starMats && i > T.iTun0 - 40 && i < T.iTun1 + 20) this.built.starMats.forEach((m, k) => { m.opacity = 0.55 + 0.45 * Math.sin(this.t * (k ? 5 : 3.4) + k); });
    if (i >= T.iCave0 - 30 && !this.saidCave) { this.saidCave = true; this.caption('💎 보석 동굴! 반짝이는 보석을 눌러요', 2.6); this.ui.querySelector('.cst-gem').hidden = false; }
    this.gemButtons(i);
    if (i >= T.iSplash - 4 && !this.splashed) { this.splashed = true; this.splash(p); }
    this.updateSpray(dt);
    // 3) 카메라
    const cam = this.cam; const cv = W.canvas; const asp = cv.clientWidth / Math.max(1, cv.clientHeight);
    if (Math.abs(cam.aspect - asp) > 0.001) { cam.aspect = asp; cam.updateProjectionMatrix(); }
    const pl = W.player;
    if (this.mode === 'fast') {
      // 내 눈은 앞칸에 딱 붙어 있다 → 열차 앞모습이 화면에서 흔들리지 않는다
      const k = this.myIndex(); const st = this.seat(k, this.riders()); const f = st.f;
      cam.position.copy(f.p).addScaledVector(f.n, k < 2 ? 1.6 : 2.3).addScaledVector(f.t, 0.35).addScaledVector(f.b, st.x * 0.8);
      cam.quaternion.setFromRotationMatrix(f.m); cam.rotateX(-0.06); cam.up.copy(f.n);
      const fov = 72 + Math.min(8, this.v * 0.4); if (Math.abs(cam.fov - fov) > 0.3) { cam.fov += (fov - cam.fov) * Math.min(1, dt * 1.5); cam.updateProjectionMatrix(); }
      if (pl) pl.visible = false;
    } else {
      // 살살: 뒤에서 따라가는 카메라 (늘 하늘이 위)
      const f = frameAt(this.s);
      const flat = new THREE.Vector3(f.t.x, 0, f.t.z); if (flat.lengthSq() < 0.05) flat.copy(this.lastFlat || new THREE.Vector3(0, 0, -1)); flat.normalize(); this.lastFlat = flat;
      this.flat = this.flat ? this.flat.lerp(flat, Math.min(1, dt * 2)).normalize() : flat.clone();
      // 굴(별 터널·보석 동굴) 안에서는 카메라도 굴 안으로 낮게 들어간다
      const T2 = this.T; const inTube = i < T2.iLift + 20 || (i > T2.iTun0 - 90 && i < T2.iTun1 + 15) || (i > T2.iHelix0 && i < T2.iHelix1 + 20) || (i > T2.iCave0 - 50 && i < T2.iCave1 + 25);
      this.tube = (this.tube ?? 0) + ((inTube ? 1 : 0) - (this.tube ?? 0)) * Math.min(1, dt * 3);
      const want = f.p.clone().addScaledVector(this.flat, -8 + 4.5 * this.tube).add(new THREE.Vector3(0, 4.5 - 3 * this.tube, 0));
      cam.position.lerp(want, this.t < 0.1 ? 1 : Math.min(1, dt * 3)); cam.up.set(0, 1, 0); cam.lookAt(f.p.clone().add(new THREE.Vector3(0, 1, 0)));
      if (pl) this.seatPlayer(pl, i, f);
    }
    W.sun.position.set(p.x + 14, p.y + 32, p.z + 16); W.sun.target.position.set(p.x, 0, p.z);
    // 친구 화면에도 내가 레일 위로 보이게
    this.placeCrew();
    { const sp = this.seat(this.myIndex(), this.riders()).pos; W.pos.x = sp.x; W.pos.z = sp.z; W.h = Math.max(0, sp.y + 0.05); }
    for (const g of this.gemsLeft) if (g.visible) g.rotation.y += dt * 2.5;
    W.renderer.render(W.scene, cam);
  }
  seatPlayer(pl) { const st = this.seat(this.myIndex(), this.riders()); pl.visible = true; pl.scale.setScalar(SEAT_K); if (!this.viewSet) { this.viewSet = true; this.W.paperView('back'); } pl.position.copy(st.pos); pl.rotation.y = Math.atan2(-st.f.t.x, -st.f.t.z); }
  // 동굴 안: 보석이 가까워지면 화면에 누를 수 있는 보석 단추
  gemButtons(i) {
    const host = this.ui.querySelector('.cst-gembtns');
    for (const g of this.gemsLeft) {
      if (!g.visible || g.userData.btn || g.userData.missed) continue;
      if (i > g.userData.i - 110 && i < g.userData.i) {
        const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'cst-gembtn'; btn.textContent = '💎';
        btn.style.left = `${15 + Math.random() * 60}%`; btn.style.top = `${25 + Math.random() * 35}%`;
        btn.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.gems += 1; g.visible = false; btn.remove(); g.userData.btn = null; g.userData.missed = true; this.ui.querySelector('.cst-gem b').textContent = this.gems; [1320, 1760, 2100].forEach((f, k) => beep(f, 0.08, 'triangle', 0.12, k * 0.06)); this.caption(this.gems === 3 ? '💎💎💎 보석을 다 찾았어요!' : '💎 찾았다!', 1.2); });
        btn.addEventListener('click', () => btn.dispatchEvent(new Event('pointerdown')));
        host.append(btn); g.userData.btn = btn;
      }
    }
    for (const g of this.gemsLeft) if (g.userData.btn && i > g.userData.i + 12) { g.userData.btn.remove(); g.userData.btn = null; g.userData.missed = true; }
  }
  splash(p) {
    this.caption('첨벙! 💦', 1.6, true);
    for (let k = 0; k < 6; k++) beep(1200 + Math.random() * 900, 0.06, 'sine', 0.06, k * 0.04);
    for (let k = 0; k < 46; k++) { const m = new THREE.Mesh(sph(0.12 + Math.random() * 0.12, 6, 5), new THREE.MeshBasicMaterial({ color: k % 3 ? '#e8f8ff' : '#8fd8ff' })); m.position.copy(p).add(new THREE.Vector3(0, 0.3, 0)); m.userData.v = new THREE.Vector3((Math.random() - 0.5) * 7, 4 + Math.random() * 6, (Math.random() - 0.5) * 7); this.W.scene.add(m); this.spray.push(m); }
    const drops = this.ui.querySelector('.cst-drops'); drops.innerHTML = Array.from({ length: 14 }, () => `<i style="left:${Math.random() * 95}%;top:${Math.random() * 85}%;width:${30 + Math.random() * 60}px"></i>`).join(''); drops.className = 'cst-drops show'; setTimeout(() => { drops.className = 'cst-drops'; }, 1800);
  }
  updateSpray(dt) {
    for (let k = this.spray.length - 1; k >= 0; k--) { const m = this.spray[k]; m.userData.v.y -= 12 * dt; m.position.addScaledVector(m.userData.v, dt); if (m.position.y < -0.8) { this.W.scene.remove(m); m.geometry.dispose(); this.spray.splice(k, 1); } }
  }
  // 📸 떨어지는 순간 기념사진: 레일 옆 사진기에서 찍는다
  takePhoto() {
    const W = this.W; const T = this.T; const i = Math.min(N - 1, Math.floor(this.s / T.ds));
    const pc = new THREE.PerspectiveCamera(40, 4 / 3, 0.1, 400); const p = T.p[i];
    const big = this.riders() > 2;
    // 친구가 많으면 옆에서 비스듬히 찍어 모두 나오게
    const mid = frameAt(this.s - 1.5);
    if (big) pc.position.copy(mid.p).addScaledVector(mid.b, -5).addScaledVector(mid.t, 4.5).addScaledVector(mid.n, 4.2);
    else pc.position.copy(p).addScaledVector(T.t[i], 5.5).addScaledVector(T.b[i], -3.2).add(new THREE.Vector3(0, 0.4, 0));
    const aim = big ? mid.p : p; pc.lookAt(aim.clone().add(new THREE.Vector3(0, 1.0, 0)));
    const pl = W.player; const vis = pl?.visible; if (pl) { this.seatPlayer(pl); pl.rotation.y = Math.atan2(pc.position.x - pl.position.x, pc.position.z - pl.position.z); W.paperView('front'); }
    this.placeCrew('front', pc.position);
    const r = W.renderer; const size = r.getSize(new THREE.Vector2()); const old = r.getPixelRatio();
    try {
      r.setPixelRatio(1); r.setSize(480, 360, false); r.render(W.scene, pc);
      this.photo = r.domElement.toDataURL('image/jpeg', 0.85);
    } catch { this.photo = ''; }
    r.setPixelRatio(old); r.setSize(size.x, size.y, false);
    if (pl) { pl.visible = vis; W.paperView('back'); }
    const fl = this.ui.querySelector('.cst-flash'); fl.className = 'cst-flash show'; setTimeout(() => { fl.className = 'cst-flash'; }, 350);
    beep(2400, 0.05, 'square', 0.08);
  }
  finish(early) {
    if (this.done) return; this.done = true;
    this.wind?.stop();
    if (!early) { this.caption('도착! 🎉', 1.2); [523, 659, 784, 1047].forEach((f, k) => beep(f, 0.14, 'triangle', 0.14, k * 0.1)); }
    setTimeout(() => this.onEnd({ early, gems: this.gems, photo: this.photo, maxV: Math.round(this.maxV * 3.6 * (this.mode === 'fast' ? 1.6 : 1.3)), maxH: Math.round(this.maxH * 1.6) }), early ? 0 : 900);
  }
  dispose() {
    this.done = true; this.wind?.stop(); removeEventListener('keydown', this.onKey); clearTimeout(this.capT); clearTimeout(this.tipT);
    this.ui.remove(); for (const m of this.spray) this.W.scene.remove(m); this.spray = [];
    placeTrain(this.built.train, 0);
    for (const g of this.built.gems) { g.visible = true; g.userData.btn = null; g.userData.missed = false; }
    if (this.W.player) { this.W.player.visible = this.wasVisible ?? true; this.W.player.scale.setScalar(1); }
    for (const av of this.seated) av.scale.setScalar(1); this.seated.clear();
  }
}
