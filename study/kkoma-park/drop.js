// 🗼 놀이동산 섬의 구름 자이로드롭
// - 탑·의자 고리는 마을 장면에 한 번 짓는다 (buildDrop)
// - 탈 때는 마을 3D 화면을 빌려 쓰고(world.external), 다 타면 돌려준다 (DropRide)
//   꼭대기에서 슝(fast): 의자에서 보는 1인칭, 화면을 끌면 둘러본다 · 중간에서 살살(slow): 밖에서 보는 카메라, 반만 올라가 천천히 떨어진다
import { THREE, toon, part, at, cyl, sph, box } from './toon.js';
import { makeSprite } from './world.js';
import { beep } from './audio.js';
import { windSound } from './coaster.js';

export const DROP = { x: 129, z: -106.3 }; // 탑 가운데 (범퍼카 뒤 잔디밭)
export const DROP_STATION = { x: 125.3, z: -106.3 }; // 타러 가는 자리 (서쪽 계단 앞)
export const DROP_EXIT = { x: 124.3, z: -106.3 };
export const DROP_GEM_SPOT = '구름 위';
const TOWER = 24; // 탑 높이
const SEATS = 8; const SR = 1.62; // 의자 수 · 의자가 있는 반지름
const SEAT_K = 0.55;
const SEAT_COLORS = ['#ff5a5a', '#ff9f43', '#ffd23f', '#5cd65c', '#48b4e8', '#5b6cff', '#b06cf0', '#ff7ac8'];
// 모드마다: 꼭대기 높이 · 떨어지는 힘 · 브레이크를 거는 높이
const PLAN = { fast: { top: 19, g: 9.8, brakeY: 6 }, slow: { top: 11, g: 5.2, brakeY: 4.5 } };
const UP = 14; const HOLD = 18.3; // 올라가기(빙글 한 바퀴) · 꼭대기에서 두근두근
const REST_Y = 1.2;
const smooth = (u) => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c); };

export function buildDrop(W, area) {
  const { x: cx, z: cz } = DROP;
  const root = new THREE.Group(); root.position.set(cx, 0, cz); W.add(root);
  // 받침 + 계단
  root.add(at(part(cyl(2.9, 3.1, 0.35, 28), '#d8d2c4'), 0, 0.17, 0));
  root.add(at(part(box(1.2, 0.18, 1.6), '#c9b48a'), -3.4, 0.09, 0));
  // 줄무늬 탑
  const BAND = 2;
  for (let i = 0; i < TOWER / BAND; i++) root.add(at(part(cyl(0.72, 0.72, BAND, 16), i % 2 ? '#ffffff' : '#5b6cff', { line: i === 0 }), 0, i * BAND + BAND / 2, 0));
  // 꼭대기 왕관 + 전구 + 깃발
  root.add(at(part(cyl(1.35, 0.95, 0.9, 18), '#ffd23f'), 0, TOWER + 0.45, 0));
  root.add(at(part(new THREE.ConeGeometry(1.0, 1.6, 18), '#ff5a5a'), 0, TOWER + 1.7, 0));
  root.add(at(part(cyl(0.04, 0.04, 1.2, 6), '#8a8a99'), 0, TOWER + 3.0, 0));
  root.add(at(part(box(0.7, 0.42, 0.05), '#ffd23f'), 0.36, TOWER + 3.35, 0));
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; root.add(at(new THREE.Mesh(sph(0.13, 8, 6), new THREE.MeshBasicMaterial({ color: SEAT_COLORS[i % 8] })), Math.cos(a) * 1.38, TOWER + 0.1, -Math.sin(a) * 1.38)); }
  // 탑 옆에 걸린 뭉게구름 (보석이 나오는 곳)
  for (const [a, y, s] of [[0.6, 17.5, 1], [2.6, 19.2, 0.8], [4.4, 16.4, 0.9]]) {
    const x = Math.cos(a) * 3.2; const z = -Math.sin(a) * 3.2;
    for (const [dx, dy, r] of [[0, 0, 0.75], [0.7, -0.1, 0.55], [-0.7, -0.1, 0.55], [0.3, 0.35, 0.5]]) root.add(at(part(sph(r * s, 12, 10), '#ffffff', { line: false }), x + dx * s, y + dy * s, z));
  }
  // 오르내리는 의자 고리 (합치지 않는다)
  const car = new THREE.Group(); car.userData.keep = true; root.add(car);
  car.add(at(part(cyl(1.05, 1.05, 1.5, 20), '#ffd23f'), 0, 0.9, 0));
  const deck = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.12, 6, 40), toon('#ff9f43')); deck.rotation.x = Math.PI / 2; deck.position.y = 0.3; car.add(deck);
  for (let k = 0; k < SEATS; k++) {
    const sg = new THREE.Group(); sg.rotation.y = (k / SEATS) * Math.PI * 2; car.add(sg); const c = SEAT_COLORS[k];
    sg.add(at(part(box(0.18, 1.15, 0.72), c), 1.22, 0.95, 0)); // 등받이 (탑 쪽)
    sg.add(at(part(box(0.62, 0.13, 0.72), c), 1.55, 0.45, 0)); // 앉는 판
    sg.add(at(part(box(0.1, 0.1, 0.72), '#5b5b6b'), 1.95, 0.08, 0)); // 발 받침
    // 어깨 안전바 (노란 U자)
    for (const s of [-1, 1]) sg.add(at(part(box(0.36, 0.08, 0.08), '#ffd23f'), 1.46, 1.42, s * 0.3));
    for (const s of [-1, 1]) sg.add(at(part(box(0.07, 0.5, 0.07), '#ffd23f'), 1.64, 1.18, s * 0.3));
    sg.add(at(part(box(0.07, 0.07, 0.66), '#ffd23f'), 1.66, 0.9, 0)); // 배 앞 손잡이 (얼굴은 가리지 않게)
  }
  // 알림판 + 반짝 고리
  const sign = makeSprite(['🗼 구름 자이로드롭', '🗝️ 열쇠 1개'], 1.7, { size: 56, bg: '#5b6cff', fg: '#fff' }); sign.position.set(cx - 3.4, 3.4, cz + 2.4); W.add(sign);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.2, 32), new THREE.MeshBasicMaterial({ color: '#5b6cff', transparent: true, opacity: 0.7, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(DROP_STATION.x, 0.05, DROP_STATION.z); ring.userData = { flat: true, keep: true }; W.add(ring); W.pulsers.push(ring);
  W.addObstacle(area, { x: cx, z: cz, r: 3.2 });
  W.addInteract({ id: 'drop', kind: 'drop', area, x: DROP_STATION.x, z: DROP_STATION.z, r: 1.6, label: '🗼 구름 자이로드롭 타기 (🗝️ 1)', data: {}, mesh: root });
  const gems = [0, 1, 2].map((k) => { const g = new THREE.Mesh(new THREE.OctahedronGeometry(0.45), new THREE.MeshBasicMaterial({ color: ['#38e8ff', '#ff5ad8', '#ffe94a'][k] })); g.visible = false; g.userData.keep = true; W.add(g); return g; });
  const built = { root, car, gems };
  placeCar(built, 0, 0);
  return built;
}
function placeCar(built, y, rot) { built.car.position.y = y; built.car.rotation.y = rot; }

export class DropRide {
  // crew·waitFor·hold·onDepart·leadName 은 롤러코스터(CoasterRide)와 같다
  constructor(world, built, { mode = 'fast', onEnd = () => {}, crew = null, waitFor = 0, hold = false, onDepart = null, leadName = '' } = {}) {
    this.W = world; this.built = built; this.mode = mode; this.onEnd = onEnd;
    this.crew = crew; this.hold = hold; this.onDepart = onDepart; this.waitUntil = waitFor ? performance.now() + waitFor * 1000 : 0; this.leadName = leadName; this.seated = new Set();
    this.t = 0; this.rt = 0; this.phase = 'board'; this.done = false;
    // 떨어지는 시간표 (모드마다 높이와 힘이 다르다)
    const P = this.P = PLAN[mode] || PLAN.fast;
    const fall = P.top - P.brakeY; this.tF = Math.sqrt((2 * fall) / P.g); this.vB = P.g * this.tF;
    this.aB = (this.vB * this.vB) / (2 * (P.brakeY - REST_Y)); this.tB = this.vB / this.aB;
    this.T = { drop: HOLD, brake: HOLD + this.tF, rest: HOLD + this.tF + this.tB }; this.T.low = this.T.rest + 1.2; this.T.end = this.T.low + 2.2;
    this.cam = new THREE.PerspectiveCamera(this.mode === 'fast' ? 75 : 55, 1, 0.1, 700);
    this.gems = 0; this.maxH = 0; this.maxV = 0; this.photo = null; this.yaw = 0; this.pitch = -0.1; this.looked = false; this.tick = 0;
    this.wasVisible = world.player?.visible;
    const ui = this.ui = document.createElement('div'); ui.className = 'cst-ui dr-ui';
    ui.innerHTML = `<div class="cst-top"><span class="cst-title">🗼 구름 자이로드롭 · ${mode === 'fast' ? '⚡ 꼭대기에서 슝!' : '🐢 중간에서 살살'}</span><span class="cst-meter">⬆️ <b class="cst-h">0</b> m</span><span class="cst-gem" hidden>💎 <b>0</b>/3</span><button type="button" class="cst-stop">⏹ 내리기</button></div>
      <div class="cst-cap"></div><div class="cst-gembtns"></div><div class="cst-flash"></div>${mode === 'fast' ? '<div class="wh-hint">👆 화면을 끌면 둘러볼 수 있어요</div>' : ''}
      <div class="cst-wait" hidden><b class="cst-wait-t"></b><span class="cst-wait-n"></span><button type="button" class="cst-go" hidden>🚀 바로 출발</button></div>`;
    world.canvas.parentElement.append(ui);
    ui.querySelector('.cst-stop').addEventListener('click', () => this.finish(true));
    ui.querySelector('.cst-go').addEventListener('click', (e) => { e.stopPropagation(); this.depart(); });
    if (this.waitUntil || hold) { ui.querySelector('.cst-wait').hidden = false; ui.querySelector('.cst-go').hidden = !this.waitUntil; }
    this.capEl = ui.querySelector('.cst-cap'); this.hEl = ui.querySelector('.cst-h');
    // 둘러보기: 화면을 끌거나 화살표 키
    this.drag = null;
    const look = (yaw, pitch) => { this.yaw = Math.max(-2.4, Math.min(2.4, yaw)); this.pitch = Math.max(-1.25, Math.min(0.6, pitch)); this.looked = true; ui.querySelector('.wh-hint')?.remove(); };
    this.onDown = (e) => { this.drag = { x: e.clientX, y: e.clientY, yaw: this.yaw, pitch: this.pitch }; };
    this.onMove = (e) => { if (this.drag) look(this.drag.yaw - (e.clientX - this.drag.x) * 0.006, this.drag.pitch + (e.clientY - this.drag.y) * 0.005); };
    this.onUp = () => { this.drag = null; };
    world.canvas.addEventListener('pointerdown', this.onDown); addEventListener('pointermove', this.onMove); addEventListener('pointerup', this.onUp);
    this.onKey = (e) => {
      if (e.key === ' ' || e.key === 'Enter') { const btn = ui.querySelector('.cst-gembtn'); if (btn) { e.preventDefault(); btn.click(); } }
      if (e.key === 'Escape') this.finish(true);
      const d = { ArrowLeft: [0.15, 0], ArrowRight: [-0.15, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key];
      if (d) { e.preventDefault(); look(this.yaw + d[0], this.pitch + d[1]); }
    };
    addEventListener('keydown', this.onKey);
    this.caption('딸깍! 어깨 안전바를 내려요 🔒', 1.4);
    this.tipT = setTimeout(() => { if (this.phase === 'board') this.caption(`💎 ${DROP_GEM_SPOT}에서 보석이 나타나요!`, 2.6); }, 1500);
    beep(660, 0.08, 'triangle', 0.1); beep(880, 0.1, 'triangle', 0.1, 0.1);
  }
  showWait() {
    const n = this.crew ? this.crew.list().length : 1;
    const left = Math.max(0, Math.ceil((this.waitUntil - performance.now()) / 1000));
    const t = this.hold ? `⏱ ${this.leadName} 자이로드롭이 곧 출발해요!` : `⏱ 친구를 기다려요… ${left}초`;
    if (t !== this.lastWait) { this.lastWait = t; this.ui.querySelector('.cst-wait-t').textContent = t; }
    const ns = n > 1 ? `🧑‍🤝‍🧑 같이 타는 친구 ${n}명` : (this.hold ? '' : '혼자 타고 싶으면 바로 출발을 눌러요');
    if (ns !== this.lastN) { this.lastN = ns; this.ui.querySelector('.cst-wait-n').textContent = ns; if (n > (this.lastCount || 1)) beep(880, 0.08, 'triangle', 0.1); this.lastCount = n; }
  }
  depart() {
    if (this.phase !== 'board' || this.done) return;
    this.phase = 'go'; this.rt = 0; this.ui.querySelector('.cst-wait').hidden = true;
    this.caption(this.crew && this.crew.list().length > 1 ? `출발! 🗼 친구 ${this.crew.list().length}명이 같이 타요` : '출발! 🗼 천천히 올라가요', 1.6);
    [523, 659, 784].forEach((f, k) => beep(f, 0.14, 'triangle', 0.12, k * 0.12));
    // 💎 올라갈 때 두 번, 꼭대기에서 한 번 (내 의자 앞 구름 속에 떠 있다)
    this.gemList = [6, 11, 15.8].map((t, k) => ({ t, g: this.built.gems[k], dx: [-0.9, 0.8, 0][k], dy: [0.2, 0.6, 0.9][k], btn: null, got: false, gone: false }));
    this.onDepart?.();
  }
  myIndex() { if (!this.crew) return 0; const l = this.crew.list(); const k = l.indexOf(this.crew.me); return k < 0 ? l.length : k; }
  riders() { return this.crew ? Math.min(SEATS, Math.max(this.crew.list().length, this.myIndex() + 1)) : 1; }
  // 지금 의자 고리 높이와 빠르기
  yv(rt) {
    const P = this.P; const T = this.T;
    if (this.phase === 'board' || rt <= 0) return [0, 0];
    if (rt < UP) return [P.top * smooth(rt / UP), 0];
    if (rt < T.drop) return [P.top, 0];
    if (rt < T.brake) { const u = rt - T.drop; return [P.top - 0.5 * P.g * u * u, P.g * u]; }
    if (rt < T.rest) { const u = rt - T.brake; return [P.brakeY - (this.vB * u - 0.5 * this.aB * u * u), this.vB - this.aB * u]; }
    if (rt < T.low) return [REST_Y, 0];
    return [REST_Y * (1 - smooth((rt - T.low) / 2)), 0];
  }
  rotAt(rt) { return this.phase === 'board' ? 0 : Math.PI * 2 * smooth(rt / UP); } // 올라가며 빙글 한 바퀴
  seatPos(k) {
    const a = (k / SEATS) * Math.PI * 2 + this.built.car.rotation.y; const y = this.built.car.position.y;
    return { p: new THREE.Vector3(DROP.x + Math.cos(a) * SR, y + 0.52, DROP.z - Math.sin(a) * SR), a };
  }
  caption(text, dur = 1.6, big = false) { this.capEl.textContent = text; this.capEl.className = `cst-cap show${big ? ' big' : ''}`; clearTimeout(this.capT); this.capT = setTimeout(() => { this.capEl.className = 'cst-cap'; }, dur * 1000); }
  frame(dt) {
    if (this.done) return;
    const W = this.W; this.t += dt;
    if (this.phase === 'board') {
      if (this.waitUntil || this.hold) this.showWait();
      if (!this.hold && this.t > 2.4 && performance.now() >= this.waitUntil) this.depart();
    } else {
      this.rt += dt;
      if (this.rt >= this.T.end) { this.finish(false); return; }
    }
    const rt = this.rt; const T = this.T; const [y, v] = this.yv(rt);
    placeCar(this.built, y, this.rotAt(rt));
    const k = this.myIndex(); const me = this.seatPos(k);
    this.maxH = Math.max(this.maxH, y + 0.5); this.maxV = Math.max(this.maxV, v);
    this.hEl.textContent = Math.max(0, Math.round((y + 0.5) * 1.6));
    if (this.phase === 'go') {
      // 올라갈 때 딸깍딸깍 · 꼭대기에서 두근두근 · 떨어질 때 바람
      this.tick -= dt;
      if (rt < UP && this.tick <= 0) { this.tick = 0.42; beep(230, 0.03, 'square', 0.035); }
      if (rt >= UP && rt < T.drop && this.tick <= 0) { this.tick = 0.8; beep(70, 0.09, 'sine', 0.22); beep(62, 0.09, 'sine', 0.18, 0.16); }
      if (rt > 4 && !this.said1) { this.said1 = true; this.caption('빙글~ 돌면서 올라가요 🌀', 2.2); }
      if (rt > 8.5 && !this.said2) { this.said2 = true; this.caption('우와! 놀이동산이 다 보여요 🎡', 2.2); this.ui.querySelector('.cst-gem').hidden = false; }
      if (rt > UP && !this.said3) { this.said3 = true; this.caption('꼭대기! 🌥️ 두근… 두근…', 3.4, true); }
      if (rt > T.drop && !this.said4) { this.said4 = true; this.caption('슝~~~!! 😱', 1.6, true); this.wind = windSound(); [880, 660, 440, 330].forEach((f, j) => beep(f, 0.12, 'sawtooth', 0.06, j * 0.08)); }
      if (rt > T.brake && !this.said5) { this.said5 = true; beep(140, 0.35, 'sawtooth', 0.08); }
      if (rt > T.rest + 0.2 && !this.said6) { this.said6 = true; this.caption('휴~ 멈췄다! 😆', 2); this.wind?.stop(); this.wind = null; }
      this.wind?.set(v * 1.3);
      if (!this.photo && rt > T.drop + 0.18) this.takePhoto();
    }
    this.gemTick(rt, dt, me);
    // 카메라
    const cam = this.cam; const cv = W.canvas; const asp = cv.clientWidth / Math.max(1, cv.clientHeight);
    if (Math.abs(cam.aspect - asp) > 0.001) { cam.aspect = asp; cam.updateProjectionMatrix(); }
    const pl = W.player;
    if (this.mode === 'fast') {
      // 의자에 앉아 바깥을 본다 · 꼭대기에서는 (둘러보지 않았으면) 저절로 땅을 내려다본다
      if (!this.looked) { const want = rt > UP - 1 && rt < T.rest ? -0.75 : -0.1; this.pitch += (want - this.pitch) * Math.min(1, dt * 1.2); }
      const out = new THREE.Vector3(Math.cos(me.a), 0, -Math.sin(me.a));
      const eye = me.p.clone().add(new THREE.Vector3(0, 0.95, 0)).addScaledVector(out, 0.5); // 내 안전바보다 조금 앞 (바가 화면을 가리지 않게)
      const fwd = me.a + this.yaw;
      cam.position.copy(eye); cam.up.set(0, 1, 0);
      cam.lookAt(eye.x + Math.cos(fwd) * Math.cos(this.pitch) * 10, eye.y + Math.sin(this.pitch) * 10, eye.z - Math.sin(fwd) * Math.cos(this.pitch) * 10);
      if (pl) pl.visible = false;
    } else {
      // 밖에서: 놀이동산 쪽에서 의자 고리를 따라 위아래로
      const want = new THREE.Vector3(DROP.x - 9.5, y + 3.2, DROP.z + 11.5);
      if (this.t < 0.1) cam.position.copy(want); else cam.position.lerp(want, Math.min(1, dt * 3));
      cam.up.set(0, 1, 0); cam.lookAt(DROP.x, y + 1.2, DROP.z);
      if (pl) this.seatAv(pl, k, cam.position);
    }
    W.sun.position.set(DROP.x + 14, 40, DROP.z + 16); W.sun.target.position.set(DROP.x, 0, DROP.z);
    this.placeCrew(cam.position);
    W.pos.x = me.p.x; W.pos.z = me.p.z; W.h = Math.max(0, y);
    W.renderer.render(W.scene, cam);
  }
  seatAv(av, k, camPos) {
    const pos = this.seatPos(k).p.add(new THREE.Vector3(0, -0.25, 0)); av.visible = true; av.scale.setScalar(SEAT_K); av.position.copy(pos);
    av.rotation.y = Math.atan2(camPos.x - pos.x, camPos.z - pos.z);
    if (av === this.W.player) this.W.paperView('front'); else this.W.paperViewOf(av, 'front');
    this.seated.add(av);
  }
  placeCrew(camPos) {
    if (!this.crew) return;
    this.crew.list().slice(0, SEATS).forEach((id, k) => {
      if (id === this.crew.me) return;
      const av = this.crew.getAv(id); if (av) this.seatAv(av, k, camPos);
    });
  }
  gemTick(rt, dt, me) {
    if (!this.gemList) return;
    const host = this.ui.querySelector('.cst-gembtns');
    const out = new THREE.Vector3(Math.cos(me.a), 0, -Math.sin(me.a)); const side = new THREE.Vector3(-Math.sin(me.a), 0, -Math.cos(me.a));
    for (const gm of this.gemList) {
      if (gm.got || gm.gone) continue;
      const near = rt > gm.t - 1.8 && rt < gm.t + 1.8;
      gm.g.visible = near;
      if (near) { gm.g.position.copy(me.p).addScaledVector(out, 2.6).addScaledVector(side, gm.dx); gm.g.position.y += 1.0 + gm.dy + Math.sin(this.t * 3) * 0.12; gm.g.rotation.y += dt * 3; }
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
  // 📸 떨어지는 순간 기념사진: 내 의자 앞에서 찍는다
  takePhoto() {
    const W = this.W; const pc = new THREE.PerspectiveCamera(52, 4 / 3, 0.1, 400);
    const k = this.myIndex(); const me = this.seatPos(k); const out = new THREE.Vector3(Math.cos(me.a), 0, -Math.sin(me.a));
    pc.position.copy(me.p).addScaledVector(out, 3.4).add(new THREE.Vector3(0, 0.5, 0)); pc.lookAt(me.p.x, me.p.y + 0.5, me.p.z);
    const pl = W.player; const vis = pl?.visible;
    const gemVis = this.built.gems.map((g) => g.visible); this.built.gems.forEach((g) => { g.visible = false; });
    if (pl) this.seatAv(pl, k, pc.position);
    this.crew?.list().slice(0, SEATS).forEach((id, j) => { if (id !== this.crew.me) { const av = this.crew.getAv(id); if (av) this.seatAv(av, j, pc.position); } });
    const r = W.renderer; const size = r.getSize(new THREE.Vector2()); const old = r.getPixelRatio();
    try { r.setPixelRatio(1); r.setSize(480, 360, false); r.render(W.scene, pc); this.photo = r.domElement.toDataURL('image/jpeg', 0.85); } catch { this.photo = ''; }
    r.setPixelRatio(old); r.setSize(size.x, size.y, false);
    if (pl) pl.visible = vis; this.built.gems.forEach((g, j) => { g.visible = gemVis[j]; });
    const fl = this.ui.querySelector('.cst-flash'); fl.className = 'cst-flash show'; setTimeout(() => { fl.className = 'cst-flash'; }, 350);
    beep(2400, 0.05, 'square', 0.08);
  }
  finish(early) {
    if (this.done) return; this.done = true; this.wind?.stop(); this.wind = null;
    if (!early) { this.caption('도착! 🎉', 1.2); [523, 659, 784, 1047].forEach((f, k) => beep(f, 0.14, 'triangle', 0.14, k * 0.1)); }
    setTimeout(() => this.onEnd({ early, gems: this.gems, photo: this.photo, maxH: Math.round(this.maxH * 1.6), maxV: Math.round(this.maxV * 1.6 * 3.6) }), early ? 0 : 900);
  }
  dispose() {
    this.done = true; this.wind?.stop(); this.wind = null; removeEventListener('keydown', this.onKey); clearTimeout(this.capT); clearTimeout(this.tipT);
    this.W.canvas.removeEventListener('pointerdown', this.onDown); removeEventListener('pointermove', this.onMove); removeEventListener('pointerup', this.onUp);
    this.ui.remove();
    placeCar(this.built, 0, 0);
    for (const g of this.built.gems) g.visible = false;
    if (this.W.player) { this.W.player.visible = this.wasVisible ?? true; this.W.player.scale.setScalar(1); }
    for (const av of this.seated) av.scale.setScalar(1); this.seated.clear();
  }
}
