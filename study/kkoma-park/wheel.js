// 🎡 놀이동산 섬의 무지개 관람차
// - 바퀴·곤돌라·타는 곳은 마을 장면에 한 번 짓는다 (buildWheel)
// - 탈 때는 마을 3D 화면을 빌려 쓰고(world.external), 다 타면 돌려준다 (WheelRide)
//   내 눈으로(fast): 곤돌라 안에서 보는 1인칭, 화면을 끌면 둘러본다 · 밖에서(slow): 곤돌라를 따라가는 카메라
import { THREE, toon, part, at, cyl, sph } from './toon.js';
import { makeSprite } from './world.js';
import { beep } from './audio.js';

export const WHEEL = { x: 106, z: -101.5 }; // 바퀴 가운데 (땅 위 자리)
export const WHEEL_STATION = { x: 106, z: -97.2 }; // 타러 가는 자리 (곤돌라 앞)
export const WHEEL_EXIT = { x: 106, z: -96.2 };
export const WHEEL_GEM_SPOT = '무지개 꼭대기';
const R = 7.5; const HANG = 2.9; const CY = R + HANG + 0.35; // 바퀴 반지름 · 매단 곳에서 곤돌라 바닥까지 · 축 높이
const CARS = 8; const SEAT_K = 0.42;
const RAINBOW = ['#ff5a5a', '#ff9f43', '#ffd23f', '#5cd65c', '#48b4e8', '#5b6cff', '#b06cf0', '#ff7ac8'];
// 한 바퀴: 0~24초 꼭대기까지 · 24~28초 꼭대기에서 멈춤 · 28~52초 내려오기
const UP = 24; const TOP = 28; const DOWN = 52; const END = 53.2;
const smooth = (u) => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c); };

export function buildWheel(W, area) {
  const { x: cx, z: cz } = WHEEL;
  const root = new THREE.Group(); root.position.set(cx, 0, cz); W.add(root);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const rod = (a, b, r, c) => { const d = b.clone().sub(a); const m = new THREE.Mesh(cyl(r, r, d.length(), 8), toon(c)); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; };
  // 바닥판 + 계단 + 두 쌍의 A자 다리 + 축
  root.add(at(part(cyl(3.2, 3.4, 0.3, 24), '#d8d2c4'), 0, 0.15, 1.2));
  for (const s of [-1, 1]) { const zz = s * 2.05; for (const sx of [-1, 1]) root.add(rod(V(sx * 4.6, 0, zz), V(0, CY, zz), 0.26, '#ffffff')); root.add(rod(V(-2.4, CY * 0.48, zz), V(2.4, CY * 0.48, zz), 0.14, '#ffffff')); }
  root.add(rod(V(0, CY, -2.35), V(0, CY, 2.35), 0.35, '#8a8a99'));
  // 돌아가는 바퀴 (합치지 않는다)
  const wheel = new THREE.Group(); wheel.position.set(0, CY, 0); wheel.userData.keep = true; root.add(wheel);
  for (const zz of [-1.45, 1.45]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.16, 8, 72), toon('#ff4f7b')); rim.position.z = zz; wheel.add(rim);
    const rim2 = new THREE.Mesh(new THREE.TorusGeometry(R * 0.55, 0.1, 6, 48), toon('#ffd23f')); rim2.position.z = zz; wheel.add(rim2);
    // 살은 곤돌라 사이로 (창밖을 가리지 않게)
    for (let i = 0; i < 16; i++) { const a = ((i + 0.5) / 16) * Math.PI * 2; wheel.add(rod(V(0, 0, zz), V(Math.cos(a) * R, Math.sin(a) * R, zz), 0.07, '#ffffff')); }
  }
  wheel.add(at(part(cyl(0.9, 0.9, 3.1, 20), '#ffd23f'), 0, 0, 0)).children.at(-1).rotation.x = Math.PI / 2;
  for (let i = 0; i < CARS; i++) { const a = (i / CARS) * Math.PI * 2; wheel.add(rod(V(Math.cos(a) * R, Math.sin(a) * R, -1.5), V(Math.cos(a) * R, Math.sin(a) * R, 1.5), 0.1, '#8a8a99')); }
  // 무지개 전구
  for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; for (const zz of [-1.62, 1.62]) wheel.add(at(new THREE.Mesh(sph(0.16, 8, 6), new THREE.MeshBasicMaterial({ color: RAINBOW[i % 8] })), Math.cos(a) * R, Math.sin(a) * R, zz)); }
  // 곤돌라 (늘 똑바로 매달려 있다)
  const cars = [];
  for (let i = 0; i < CARS; i++) {
    const g = new THREE.Group(); g.userData.keep = true; root.add(g); const c = RAINBOW[i];
    g.add(rod(V(0, 0, 0), V(0, -0.6, 0), 0.06, '#8a8a99'));
    const roof = at(part(new THREE.ConeGeometry(1.35, 0.6, 16), c), 0, -0.75, 0); g.add(roof);
    g.add(at(part(sph(0.18, 8, 6), '#ffffff'), 0, -0.4, 0));
    for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + (k * Math.PI) / 2; g.add(at(part(cyl(0.06, 0.06, 1.15, 6), '#ffffff'), Math.cos(a) * 1.0, -1.62, Math.sin(a) * 1.0)); }
    g.add(at(part(cyl(1.15, 1.0, 0.75, 18), c), 0, -2.55, 0));
    g.add(at(part(cyl(1.18, 1.18, 0.1, 18), '#ffffff'), 0, -2.16, 0));
    cars.push(g);
  }
  // 알림판 + 반짝 고리
  const sign = makeSprite(['🎡 무지개 관람차', '🗝️ 열쇠 1개'], 1.7, { size: 56, bg: '#ff7ac8', fg: '#fff' }); sign.position.set(cx + 4.6, 3.2, cz + 3.6); W.add(sign);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.2, 32), new THREE.MeshBasicMaterial({ color: '#ff7ac8', transparent: true, opacity: 0.7, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(WHEEL_STATION.x, 0.05, WHEEL_STATION.z); ring.userData = { flat: true, keep: true }; W.add(ring); W.pulsers.push(ring);
  W.addObstacle(area, { box: [cx - 5.2, cz - 2.6, cx + 5.2, cz + 2.6] });
  W.addInteract({ id: 'wheel', kind: 'wheel', area, x: WHEEL_STATION.x, z: WHEEL_STATION.z, r: 1.6, label: '🎡 무지개 관람차 타기 (🗝️ 1)', data: {}, mesh: root });
  const gems = [0, 1, 2].map((k) => { const g = new THREE.Mesh(new THREE.OctahedronGeometry(0.45), new THREE.MeshBasicMaterial({ color: ['#38e8ff', '#ff5ad8', '#ffe94a'][k] })); g.visible = false; g.userData.keep = true; W.add(g); return g; });
  const built = { root, wheel, cars, gems };
  placeCars(built, 0);
  return built;
}
// 바퀴를 phi 만큼 돌린다 (0: 0번 곤돌라가 맨 아래 · 시계 반대로 돈다)
function placeCars(built, phi) {
  built.wheel.rotation.z = phi;
  built.cars.forEach((g, i) => { const a = -Math.PI / 2 + phi - (i * Math.PI * 2) / CARS; g.position.set(Math.cos(a) * R, CY + Math.sin(a) * R, 0); });
}

export class WheelRide {
  // crew·waitFor·hold·onDepart·leadName 은 롤러코스터(CoasterRide)와 같다
  constructor(world, built, { mode = 'fast', onEnd = () => {}, crew = null, waitFor = 0, hold = false, onDepart = null, leadName = '' } = {}) {
    this.W = world; this.built = built; this.mode = mode; this.onEnd = onEnd;
    this.crew = crew; this.hold = hold; this.onDepart = onDepart; this.waitUntil = waitFor ? performance.now() + waitFor * 1000 : 0; this.leadName = leadName; this.seated = new Set();
    this.t = 0; this.rt = 0; this.phi = 0; this.phase = 'board'; this.done = false;
    this.cam = new THREE.PerspectiveCamera(this.mode === 'fast' ? 75 : 55, 1, 0.1, 700);
    this.gems = 0; this.maxH = 0; this.photo = null; this.yaw = 0; this.pitch = -0.12;
    this.wasVisible = world.player?.visible;
    const ui = this.ui = document.createElement('div'); ui.className = 'cst-ui wh-ui';
    ui.innerHTML = `<div class="cst-top"><span class="cst-title">🎡 무지개 관람차 · ${mode === 'fast' ? '🔭 내 눈으로' : '🎥 밖에서'}</span><span class="cst-meter">⬆️ <b class="cst-h">0</b> m</span><span class="cst-gem" hidden>💎 <b>0</b>/3</span><button type="button" class="cst-stop">⏹ 내리기</button></div>
      <div class="cst-cap"></div><div class="cst-gembtns"></div><div class="cst-flash"></div>${mode === 'fast' ? '<div class="wh-hint">👆 화면을 끌면 둘러볼 수 있어요</div>' : ''}
      <div class="cst-wait" hidden><b class="cst-wait-t"></b><span class="cst-wait-n"></span><button type="button" class="cst-go" hidden>🚀 바로 출발</button></div>`;
    world.canvas.parentElement.append(ui);
    ui.querySelector('.cst-stop').addEventListener('click', () => this.finish(true));
    ui.querySelector('.cst-go').addEventListener('click', (e) => { e.stopPropagation(); this.depart(); });
    if (this.waitUntil || hold) { ui.querySelector('.cst-wait').hidden = false; ui.querySelector('.cst-go').hidden = !this.waitUntil; }
    this.capEl = ui.querySelector('.cst-cap'); this.hEl = ui.querySelector('.cst-h');
    // 둘러보기: 화면을 끌거나 화살표 키
    this.drag = null;
    this.onDown = (e) => { this.drag = { x: e.clientX, y: e.clientY, yaw: this.yaw, pitch: this.pitch }; };
    this.onMove = (e) => { if (!this.drag) return; this.yaw = Math.max(-2.4, Math.min(2.4, this.drag.yaw - (e.clientX - this.drag.x) * 0.006)); this.pitch = Math.max(-1.0, Math.min(0.6, this.drag.pitch + (e.clientY - this.drag.y) * 0.005)); ui.querySelector('.wh-hint')?.remove(); };
    this.onUp = () => { this.drag = null; };
    world.canvas.addEventListener('pointerdown', this.onDown); addEventListener('pointermove', this.onMove); addEventListener('pointerup', this.onUp);
    this.onKey = (e) => {
      if (e.key === ' ' || e.key === 'Enter') { const btn = ui.querySelector('.cst-gembtn'); if (btn) { e.preventDefault(); btn.click(); } }
      if (e.key === 'Escape') this.finish(true);
      const d = { ArrowLeft: [0.15, 0], ArrowRight: [-0.15, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key];
      if (d) { e.preventDefault(); this.yaw = Math.max(-2.4, Math.min(2.4, this.yaw + d[0])); this.pitch = Math.max(-1.0, Math.min(0.6, this.pitch + d[1])); }
    };
    addEventListener('keydown', this.onKey);
    this.caption('딸깍! 곤돌라 문을 닫아요 🚪', 1.3);
    this.tipT = setTimeout(() => { if (this.phase === 'board') this.caption(`💎 ${WHEEL_GEM_SPOT} 가까이에서 보석이 나타나요!`, 2.6); }, 1400);
    beep(660, 0.08, 'triangle', 0.1); beep(880, 0.1, 'triangle', 0.1, 0.1);
  }
  showWait() {
    const n = this.crew ? this.crew.list().length : 1;
    const left = Math.max(0, Math.ceil((this.waitUntil - performance.now()) / 1000));
    const t = this.hold ? `⏱ ${this.leadName} 관람차가 곧 출발해요!` : `⏱ 친구를 기다려요… ${left}초`;
    if (t !== this.lastWait) { this.lastWait = t; this.ui.querySelector('.cst-wait-t').textContent = t; }
    const ns = n > 1 ? `🧑‍🤝‍🧑 같이 타는 친구 ${n}명` : (this.hold ? '' : '혼자 타고 싶으면 바로 출발을 눌러요');
    if (ns !== this.lastN) { this.lastN = ns; this.ui.querySelector('.cst-wait-n').textContent = ns; if (n > (this.lastCount || 1)) beep(880, 0.08, 'triangle', 0.1); this.lastCount = n; }
  }
  depart() {
    if (this.phase !== 'board' || this.done) return;
    this.phase = 'go'; this.rt = 0; this.ui.querySelector('.cst-wait').hidden = true;
    this.caption(this.crew && this.crew.list().length > 1 ? `출발! 🎡 친구 ${this.crew.list().length}명이 같이 타요` : '출발! 🎡', 1.4); [523, 659, 784].forEach((f, k) => beep(f, 0.14, 'triangle', 0.12, k * 0.12));
    this.setupGems();
    this.onDepart?.();
  }
  myIndex() { if (!this.crew) return 0; const l = this.crew.list(); const k = l.indexOf(this.crew.me); return k < 0 ? l.length : k; }
  riders() { return this.crew ? Math.min(8, Math.max(this.crew.list().length, this.myIndex() + 1)) : 1; }
  // 자리 k: 0~3 은 0번 곤돌라, 4~7 은 바로 뒤 곤돌라 (한 곤돌라에 넷: 앞줄 둘·뒷줄 둘)
  carOf(k) { return k < 4 ? 0 : CARS - 1; }
  seatPos(k, n) {
    const car = this.built.cars[this.carOf(k)]; const j = k & 3; const inCar = Math.min(4, n - (k & 4));
    const back = inCar > 2 && (j & 2); // 뒷줄은 조금 높게 (앞 친구에게 가리지 않게)
    const x = inCar === 1 || (inCar === 3 && j === 2) ? 0 : (j & 1 ? 0.45 : -0.45); const z = inCar <= 2 ? 0.1 : (back ? -0.4 : 0.4);
    return new THREE.Vector3(WHEEL.x + car.position.x + x, car.position.y - 2.55 + (back ? 0.3 : 0), WHEEL.z + z);
  }
  phiAt(rt) {
    if (this.phase === 'board' || rt <= 0) return 0;
    if (rt < UP) return Math.PI * smooth(rt / UP);
    if (rt < TOP) return Math.PI;
    return Math.PI + Math.PI * smooth((rt - TOP) / (DOWN - TOP));
  }
  // 💎 올라갈 때 · 꼭대기 · 내려갈 때 한 번씩 (곤돌라 앞에 떠 있다)
  setupGems() { this.gemList = [13.5, 26, 38.5].map((t, k) => ({ t, g: this.built.gems[k], dx: [-1.6, 1.4, -0.6][k], dy: [0.6, 1.4, 0.2][k], btn: null, got: false, gone: false })); }
  caption(text, dur = 1.6, big = false) { this.capEl.textContent = text; this.capEl.className = `cst-cap show${big ? ' big' : ''}`; clearTimeout(this.capT); this.capT = setTimeout(() => { this.capEl.className = 'cst-cap'; }, dur * 1000); }
  frame(dt) {
    if (this.done) return;
    const W = this.W; this.t += dt;
    if (this.phase === 'board') {
      if (this.waitUntil || this.hold) this.showWait();
      if (!this.hold && this.t > 2.4 && performance.now() >= this.waitUntil) this.depart();
    } else {
      this.rt += dt;
      if (this.rt >= END) { this.finish(false); return; }
    }
    const rt = this.rt; this.phi = this.phiAt(rt);
    placeCars(this.built, this.phi);
    // 곤돌라가 살짝 흔들흔들
    const sway = this.phase === 'go' ? Math.sin(this.t * 1.7) * 0.025 : 0; this.built.cars.forEach((g) => { g.rotation.z = sway; });
    const k = this.myIndex(); const n = this.riders();
    const me = this.seatPos(k, n);
    this.maxH = Math.max(this.maxH, me.y); this.hEl.textContent = Math.max(0, Math.round(me.y * 1.6));
    if (this.phase === 'go') {
      if (rt > 1.5 && !this.said1) { this.said1 = true; this.caption('천천히 올라가요 🎡', 2); }
      if (rt > 9 && !this.said2) { this.said2 = true; this.caption('우와! 우리 섬이 다 보여요 🏝️', 2.4); this.ui.querySelector('.cst-gem').hidden = false; }
      if (rt > UP - 0.4 && !this.said3) { this.said3 = true; this.caption('🌈 꼭대기! 잠깐 멈춰요', 2.6, true); [784, 988, 1175, 1568].forEach((f, j) => beep(f, 0.16, 'triangle', 0.1, j * 0.12)); }
      if (rt > TOP + 0.5 && !this.said4) { this.said4 = true; this.caption('이제 천천히 내려가요~ 👋', 2.2); }
      if (!this.photo && rt > UP + 0.6) this.takePhoto();
    }
    this.gemTick(rt, dt, me);
    // 카메라
    const cam = this.cam; const cv = W.canvas; const asp = cv.clientWidth / Math.max(1, cv.clientHeight);
    if (Math.abs(cam.aspect - asp) > 0.001) { cam.aspect = asp; cam.updateProjectionMatrix(); }
    const pl = W.player;
    if (this.mode === 'fast') {
      // 곤돌라 안에서 남쪽(섬 쪽)을 본다 · 끌어서 둘러보기
      const eye = me.clone().add(new THREE.Vector3(0, 1.0, -0.25));
      cam.position.copy(eye); cam.up.set(0, 1, 0);
      cam.lookAt(eye.x + Math.sin(this.yaw) * Math.cos(this.pitch) * 10, eye.y + Math.sin(this.pitch) * 10, eye.z + Math.cos(this.yaw) * Math.cos(this.pitch) * 10);
      if (pl) pl.visible = false;
    } else {
      // 밖에서: 곤돌라를 따라가는 카메라 (바퀴 앞쪽 비스듬히)
      const want = new THREE.Vector3(me.x - 5, me.y + 2.5, WHEEL.z + 13);
      if (this.t < 0.1) cam.position.copy(want); else cam.position.lerp(want, Math.min(1, dt * 2));
      cam.up.set(0, 1, 0); cam.lookAt(me.x, me.y + 0.6, me.z);
      if (pl) this.seatAv(pl, k, n, cam.position);
    }
    W.sun.position.set(WHEEL.x + 14, 32, WHEEL.z + 16); W.sun.target.position.set(WHEEL.x, 0, WHEEL.z);
    this.placeCrew(cam.position);
    W.pos.x = me.x; W.pos.z = me.z; W.h = Math.max(0, me.y);
    W.renderer.render(W.scene, cam);
  }
  seatAv(av, k, n, camPos, view = 'front') {
    const pos = this.seatPos(k, n); av.visible = true; av.scale.setScalar(SEAT_K); av.position.copy(pos);
    av.rotation.y = Math.atan2(camPos.x - pos.x, camPos.z - pos.z) + (view === 'back' ? Math.PI : 0);
    if (av === this.W.player) this.W.paperView(view); else this.W.paperViewOf(av, view);
    this.seated.add(av);
  }
  placeCrew(camPos) {
    if (!this.crew) return;
    const n = this.riders();
    this.crew.list().slice(0, 8).forEach((id, k) => {
      if (id === this.crew.me) return;
      const av = this.crew.getAv(id); if (!av) return;
      // 1인칭: 같은 곤돌라 앞줄 친구는 뒷모습
      const p = this.seatPos(k, n); const v = this.mode === 'fast' && p.z > camPos.z ? 'back' : 'front';
      this.seatAv(av, k, n, camPos, v);
    });
  }
  gemTick(rt, dt, me) {
    if (!this.gemList) return;
    const host = this.ui.querySelector('.cst-gembtns');
    for (const gm of this.gemList) {
      if (gm.got || gm.gone) continue;
      const near = rt > gm.t - 1.8 && rt < gm.t + 1.8;
      gm.g.visible = near;
      if (near) { gm.g.position.set(me.x + gm.dx, me.y + 1.1 + gm.dy + Math.sin(this.t * 3) * 0.12, WHEEL.z + 3.4); gm.g.rotation.y += dt * 3; }
      if (near && !gm.btn) {
        const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'cst-gembtn'; btn.textContent = '💎';
        btn.style.left = `${15 + Math.random() * 60}%`; btn.style.top = `${20 + Math.random() * 30}%`;
        btn.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (gm.got) return; gm.got = true; this.gems += 1; gm.g.visible = false; btn.remove(); gm.btn = null; this.ui.querySelector('.cst-gem b').textContent = this.gems; [1320, 1760, 2100].forEach((f, j) => beep(f, 0.08, 'triangle', 0.12, j * 0.06)); this.caption(this.gems === 3 ? '💎💎💎 보석을 다 찾았어요!' : '💎 찾았다!', 1.2); });
        btn.addEventListener('click', () => btn.dispatchEvent(new Event('pointerdown')));
        host.append(btn); gm.btn = btn;
      }
      if (rt >= gm.t + 1.8) { gm.gone = true; gm.g.visible = false; gm.btn?.remove(); gm.btn = null; }
    }
  }
  // 📸 꼭대기 기념사진: 곤돌라 앞에서 찍는다 (뒤로 섬이 보이게)
  takePhoto() {
    const W = this.W; const pc = new THREE.PerspectiveCamera(48, 4 / 3, 0.1, 400);
    const k = this.myIndex(); const n = this.riders(); const me = this.seatPos(k, n);
    const two = n > 4; const mid = two ? this.seatPos(4, n).add(me).multiplyScalar(0.5) : me;
    pc.position.set(mid.x + 1.2, mid.y + 1.6, WHEEL.z + (two ? 8.5 : 5.5)); pc.lookAt(mid.x, mid.y + 0.4, WHEEL.z);
    const pl = W.player; const vis = pl?.visible;
    const gemVis = this.built.gems.map((g) => g.visible); this.built.gems.forEach((g) => { g.visible = false; });
    if (pl) this.seatAv(pl, k, n, pc.position);
    this.crew?.list().slice(0, 8).forEach((id, j) => { if (id !== this.crew.me) { const av = this.crew.getAv(id); if (av) this.seatAv(av, j, n, pc.position); } });
    const r = W.renderer; const size = r.getSize(new THREE.Vector2()); const old = r.getPixelRatio();
    try { r.setPixelRatio(1); r.setSize(480, 360, false); r.render(W.scene, pc); this.photo = r.domElement.toDataURL('image/jpeg', 0.85); } catch { this.photo = ''; }
    r.setPixelRatio(old); r.setSize(size.x, size.y, false);
    if (pl) pl.visible = vis; this.built.gems.forEach((g, j) => { g.visible = gemVis[j]; });
    const fl = this.ui.querySelector('.cst-flash'); fl.className = 'cst-flash show'; setTimeout(() => { fl.className = 'cst-flash'; }, 350);
    beep(2400, 0.05, 'square', 0.08);
  }
  finish(early) {
    if (this.done) return; this.done = true;
    if (!early) { this.caption('도착! 🎉', 1.2); [523, 659, 784, 1047].forEach((f, k) => beep(f, 0.14, 'triangle', 0.14, k * 0.1)); }
    setTimeout(() => this.onEnd({ early, gems: this.gems, photo: this.photo, maxH: Math.round(this.maxH * 1.6) }), early ? 0 : 900);
  }
  dispose() {
    this.done = true; removeEventListener('keydown', this.onKey); clearTimeout(this.capT); clearTimeout(this.tipT);
    this.W.canvas.removeEventListener('pointerdown', this.onDown); removeEventListener('pointermove', this.onMove); removeEventListener('pointerup', this.onUp);
    this.ui.remove();
    placeCars(this.built, 0); this.built.cars.forEach((g) => { g.rotation.z = 0; });
    for (const g of this.built.gems) g.visible = false;
    if (this.W.player) { this.W.player.visible = this.wasVisible ?? true; this.W.player.scale.setScalar(1); }
    for (const av of this.seated) av.scale.setScalar(1); this.seated.clear();
  }
}
