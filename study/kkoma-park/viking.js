// 🏴‍☠️ 놀이동산 섬의 해적선 바이킹
// - 배·A자 기둥·타는 곳은 마을 장면에 한 번 짓는다 (buildViking)
// - 탈 때는 마을 3D 화면을 빌려 쓰고(world.external), 다 타면 돌려준다 (VikingRide)
//   씽씽 모드: 배 끝자리에서 보는 1인칭 · 살살 모드: 옆에서 보는 카메라 + 낮게 흔들기
import { THREE, toon, part, at, cyl, box, sph } from './toon.js';
import { makeSprite } from './world.js';
import { beep } from './audio.js';
import { windSound } from './coaster.js';

export const VIKING = { x: 96, z: -95 }; // 배가 매달린 축 (땅 위 자리)
export const VIKING_STATION = { x: 96, z: -89.2 }; // 타러 가는 자리 (배 앞 계단)
export const VIKING_EXIT = { x: 96, z: -88.2 };
export const VIKING_GEM_SPOT = '하늘 꼭대기'; // 이 놀이기구에서 보석이 나오는 곳
const PIV_Y = 8.2; const ARM = 5.6; // 축 높이 · 축에서 갑판까지
const DECK = -ARM + 0.25; // 배 안에서 갑판 높이
const ROWS = [-2.5, 2.5, -0.85, 0.85]; // 줄 (끝줄부터 앉는다) · 한 줄에 둘씩
const SEAT_K = 0.65;
// 흔들기: 최대 각도(라디안) · 한 번 왕복 시간 · 크게 흔드는 때 · 줄어드는 때
const PLAN = { fast: { amp: 1.22, P: 4.2 }, slow: { amp: 0.72, P: 4.6 } };
const RAMP = 14; const HOLD = 30; const STOP = 41; const END = 42.6;

export function buildViking(W, area, isLand) {
  const { x: vx, z: vz } = VIKING;
  const root = new THREE.Group(); root.position.set(vx, 0, vz); W.add(root);
  // 바닥판 + 계단
  root.add(at(part(box(10, 0.4, 4.6), '#d8d2c4'), 0, 0.2, 0));
  for (let i = 0; i < 3; i++) root.add(at(part(box(2.6, 0.2 + i * 0.13, 0.6), '#c98a52'), 0, 0.1 + i * 0.065, 2.6 + (2 - i) * 0.6));
  // A자 기둥 두 개 (배 앞뒤) + 가운데 축
  const rod = (a, b, r, c) => { const d = b.clone().sub(a); const m = new THREE.Mesh(cyl(r, r, d.length(), 8), toon(c)); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  for (const s of [-1, 1]) {
    const zz = s * 1.85;
    for (const sx of [-1, 1]) root.add(rod(V(sx * 4.4, 0, zz), V(0, PIV_Y, zz), 0.24, '#ffd23f'));
    root.add(rod(V(-2.3, PIV_Y * 0.48, zz), V(2.3, PIV_Y * 0.48, zz), 0.13, '#ffd23f'));
  }
  root.add(rod(V(0, PIV_Y, -2.1), V(0, PIV_Y, 2.1), 0.3, '#8a8a99'));
  for (const s of [-1, 1]) { const hub = at(part(cyl(0.45, 0.45, 0.3, 14), '#ff4b6e'), 0, PIV_Y, s * 2.15); hub.rotation.x = Math.PI / 2; root.add(hub); }
  // 깃대 + 해적 깃발
  root.add(rod(V(0, PIV_Y, 0), V(0, PIV_Y + 2.6, 0), 0.07, '#5b3a1e'));
  const flag = makeSprite(['🏴‍☠️'], 1.3, { size: 80, bg: '#1d1d2b', fg: '#fff' }); flag.position.set(0.75, PIV_Y + 2.1, 0); root.add(flag);

  // 흔들리는 배 (축이 가운데)
  const pivot = new THREE.Group(); pivot.position.set(0, PIV_Y, 0); pivot.userData.keep = true; root.add(pivot); // 흔들려야 하니 합치지 않는다
  const ship = new THREE.Group(); pivot.add(ship);
  // 배를 매다는 V자 팔
  for (const s of [-1, 1]) for (const sx of [-1, 1]) ship.add(rod(V(0, 0, s * 1.45), V(sx * 2.4, DECK + 0.5, s * 1.45), 0.12, '#c8c8d4'));
  // 배 몸통 (아래가 둥근 큰 상자 + 들린 앞뒤)
  ship.add(at(part(box(6.4, 1.7, 2.7), '#a0522d'), 0, DECK - 0.35, 0));
  ship.add(at(part(box(5.6, 0.5, 2.3), '#8b4422'), 0, DECK - 1.4, 0));
  ship.add(at(part(box(6.5, 0.2, 2.76), '#ffd23f'), 0, DECK + 0.42, 0));
  for (const s of [-1, 1]) {
    const end = at(part(box(1.8, 1.2, 2.5), '#a0522d'), s * 3.75, DECK + 0.15, 0); end.rotation.z = s * 0.45; ship.add(end);
    ship.add(at(part(cyl(0.18, 0.26, 2.6, 8), '#7a3b1c'), s * 4.55, DECK + 0.9, 0));
    ship.add(at(part(sph(0.34, 10, 8), '#ffd23f'), s * 4.55, DECK + 2.25, 0));
    // 방패 (옆구리 동그라미)
    for (let k = 0; k < 4; k++) for (const zs of [-1, 1]) { const sh = at(part(cyl(0.34, 0.34, 0.1, 14), ['#ff4b6e', '#38a6ff', '#ffffff', '#5cd65c'][(k + (s > 0 ? 2 : 0)) % 4]), -2.4 + k * 1.6, DECK - 0.3, zs * 1.4); sh.rotation.x = Math.PI / 2; ship.add(sh); }
  }
  ship.add(at(part(box(6.0, 0.06, 2.3), '#d9a066'), 0, DECK + 0.53, 0));
  // 의자 (줄마다 가운데를 보고 앉는다) + 안전바
  for (const x of ROWS) {
    const s = x < 0 ? -1 : 1;
    ship.add(at(part(box(0.55, 0.3, 2.2), '#2b2b3a'), x, DECK + 0.7, 0));
    ship.add(at(part(box(0.14, 0.55, 2.2), '#2b2b3a'), x + s * 0.3, DECK + 0.95, 0));
    ship.add(at(part(box(0.1, 0.1, 2.0), '#ffd23f'), x - s * 0.42, DECK + 1.12, 0));
  }
  // 알림판 + 반짝 고리 + 울타리
  const sign = makeSprite(['🏴‍☠️ 해적선 바이킹', '🗝️ 열쇠 1개'], 1.7, { size: 56, bg: '#1d1d2b', fg: '#ffd23f' }); sign.position.set(vx - 5.6, 3.4, vz + 3.4); W.add(sign);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.2, 32), new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.7, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(VIKING_STATION.x, 0.05, VIKING_STATION.z); ring.userData = { flat: true, keep: true }; W.add(ring); W.pulsers.push(ring);
  const fx0 = vx - 7.4; const fx1 = vx + 7.4; const fz0 = vz - 3.4; const fz1 = vz + 4.1;
  for (const [x0, z0, x1, z1] of [[fx0, fz0, fx1, fz0], [fx0, fz0, fx0, fz1], [fx1, fz0, fx1, fz1], [fx0, fz1, vx - 1.6, fz1], [vx + 1.6, fz1, fx1, fz1]]) if (isLand(x0, z0) && isLand(x1, z1)) W.vFence(x0, z0, x1, z1, false);
  W.addObstacle(area, { box: [fx0, fz0, fx1, fz1] });
  W.addInteract({ id: 'viking', kind: 'viking', area, x: VIKING_STATION.x, z: VIKING_STATION.z, r: 1.6, label: '🏴‍☠️ 해적선 바이킹 타기 (🗝️ 1)', data: {}, mesh: root });
  // 하늘 꼭대기 보석 (탈 때만 잠깐 나타난다)
  const gems = [0, 1, 2].map((k) => { const g = new THREE.Mesh(new THREE.OctahedronGeometry(0.55), new THREE.MeshBasicMaterial({ color: ['#38e8ff', '#ff5ad8', '#ffe94a'][k] })); g.visible = false; g.userData.keep = true; W.add(g); return g; });
  return { root, pivot, ship, gems };
}

const smooth = (u) => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c); };

export class VikingRide {
  // crew·waitFor·hold·onDepart·leadName 은 롤러코스터(CoasterRide)와 같다
  constructor(world, built, { mode = 'fast', onEnd = () => {}, crew = null, waitFor = 0, hold = false, onDepart = null, leadName = '' } = {}) {
    this.W = world; this.built = built; this.mode = mode; this.onEnd = onEnd; this.plan = PLAN[mode] || PLAN.fast;
    this.crew = crew; this.hold = hold; this.onDepart = onDepart; this.waitUntil = waitFor ? performance.now() + waitFor * 1000 : 0; this.leadName = leadName; this.seated = new Set();
    this.t = 0; this.rt = 0; this.th = 0; this.phase = 'board'; this.done = false;
    this.cam = new THREE.PerspectiveCamera(this.mode === 'fast' ? 80 : 60, 1, 0.1, 700);
    this.gems = 0; this.maxV = 0; this.maxH = 0; this.maxA = 0; this.photo = null;
    this.wasVisible = world.player?.visible;
    this.gemList = [];
    const ui = this.ui = document.createElement('div'); ui.className = 'cst-ui vk-ui';
    ui.innerHTML = `<div class="cst-top"><span class="cst-title">🏴‍☠️ 해적선 바이킹 · ${mode === 'fast' ? '⚡ 씽씽' : '🐢 살살'}</span><span class="cst-meter">↕️ <b class="cst-v">0</b>° · ⬆️ <b class="cst-h">0</b> m</span><span class="cst-gem" hidden>💎 <b>0</b>/3</span><button type="button" class="cst-stop">⏹ 내리기</button></div>
      <div class="cst-cap"></div><div class="cst-gembtns"></div><div class="cst-flash"></div>
      <div class="cst-wait" hidden><b class="cst-wait-t"></b><span class="cst-wait-n"></span><button type="button" class="cst-go" hidden>🚀 바로 출발</button></div>`;
    world.canvas.parentElement.append(ui);
    ui.querySelector('.cst-stop').addEventListener('click', () => this.finish(true));
    ui.querySelector('.cst-go').addEventListener('click', (e) => { e.stopPropagation(); this.depart(); });
    if (this.waitUntil || hold) { ui.querySelector('.cst-wait').hidden = false; ui.querySelector('.cst-go').hidden = !this.waitUntil; }
    this.capEl = ui.querySelector('.cst-cap'); this.vEl = ui.querySelector('.cst-v'); this.hEl = ui.querySelector('.cst-h');
    this.onKey = (e) => { if (e.key === ' ' || e.key === 'Enter') { const btn = ui.querySelector('.cst-gembtn'); if (btn) { e.preventDefault(); btn.click(); } } if (e.key === 'Escape') this.finish(true); };
    addEventListener('keydown', this.onKey);
    this.caption('딸깍! 안전바 내려요 ✔️', 1.3);
    this.tipT = setTimeout(() => { if (this.phase === 'board') this.caption(`💎 배가 ${VIKING_GEM_SPOT}까지 올라가면 보석을 눌러 모아요!`, 2.6); }, 1400);
    beep(320, 0.08, 'square', 0.12); beep(240, 0.1, 'square', 0.12, 0.12);
    this.wind = windSound();
  }
  showWait() {
    const n = this.crew ? this.crew.list().length : 1;
    const left = Math.max(0, Math.ceil((this.waitUntil - performance.now()) / 1000));
    const t = this.hold ? `⏱ ${this.leadName} 해적선이 곧 출발해요!` : `⏱ 친구를 기다려요… ${left}초`;
    if (t !== this.lastWait) { this.lastWait = t; this.ui.querySelector('.cst-wait-t').textContent = t; }
    const ns = n > 1 ? `🧑‍🤝‍🧑 같이 타는 친구 ${n}명` : (this.hold ? '' : '혼자 타고 싶으면 바로 출발을 눌러요');
    if (ns !== this.lastN) { this.lastN = ns; this.ui.querySelector('.cst-wait-n').textContent = ns; if (n > (this.lastCount || 1)) beep(880, 0.08, 'triangle', 0.1); this.lastCount = n; }
  }
  depart() {
    if (this.phase !== 'board' || this.done) return;
    this.phase = 'go'; this.rt = 0; this.ui.querySelector('.cst-wait').hidden = true;
    this.caption(this.crew && this.crew.list().length > 1 ? `출항! ⚓ 친구 ${this.crew.list().length}명이 같이 타요` : '출항! ⚓', 1.4); beep(392, 0.2, 'triangle', 0.15); beep(523, 0.25, 'triangle', 0.15, 0.18);
    this.setupGems();
    this.onDepart?.();
  }
  myIndex() { if (!this.crew) return 0; const l = this.crew.list(); const k = l.indexOf(this.crew.me); return k < 0 ? l.length : k; }
  riders() { return this.crew ? Math.min(8, Math.max(this.crew.list().length, this.myIndex() + 1)) : 1; }
  // 자리 k (0…7): 끝줄부터 한 줄에 둘. 배 안에서의 자리
  seatLocal(k, n) { const x = ROWS[k >> 1]; const z = (k ^ 1) < n ? (k & 1 ? 0.5 : -0.5) : 0; return new THREE.Vector3(x, DECK + 0.75, z); }
  seatWorld(k, n) { this.built.ship.updateWorldMatrix(true, false); return this.seatLocal(k, n).applyMatrix4(this.built.ship.matrixWorld); }
  // 배 각도 (출발 뒤 rt 초)
  angle(rt) {
    if (this.phase === 'board' || rt <= 0 || rt >= STOP) return 0;
    const { amp, P } = this.plan;
    const a = rt < RAMP ? amp * (0.12 + 0.88 * smooth(rt / RAMP)) * Math.min(1, rt / 2) : rt < HOLD ? amp : amp * (1 - smooth((rt - HOLD) / (STOP - HOLD)));
    return a * Math.sin((2 * Math.PI * rt) / P);
  }
  // 💎 보석: 내 반대쪽 끝이 하늘 꼭대기에 올라가는 순간 3번
  setupGems() {
    const { amp, P } = this.plan; const side = Math.sign(ROWS[this.myIndex() >> 1] || -1); // 내가 서쪽(-)이면 동쪽 끝이 올라갈 때 (+각도)
    const first = side < 0 ? P / 4 : (3 * P) / 4; const times = [];
    for (let t = first; times.length < 3 && t < HOLD + 0.5; t += P) if (t > RAMP + 0.8) times.push(t);
    const far = -side; const local = new THREE.Vector3(far * 4.9, DECK + 2.6, 0);
    this.gemList = times.map((t, k) => {
      const th = far * amp; const c = Math.cos(th); const s = Math.sin(th);
      const p = new THREE.Vector3(VIKING.x + local.x * c - local.y * s, PIV_Y + local.x * s + local.y * c, VIKING.z + local.z);
      const g = this.built.gems[k]; g.position.copy(p); g.visible = false;
      return { t, g, btn: null, got: false, gone: false };
    });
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
      if (this.rt >= END) { this.finish(false); return; }
    }
    const rt = this.rt; const th = this.angle(rt); const om = (this.angle(rt + 0.02) - th) / 0.02;
    this.built.pivot.rotation.z = th; this.th = th;
    const k = this.myIndex(); const n = this.riders();
    const me = this.seatWorld(k, n);
    const v = Math.abs(om) * Math.hypot(ROWS[k >> 1], ARM);
    this.maxV = Math.max(this.maxV, v); this.maxH = Math.max(this.maxH, me.y); this.maxA = Math.max(this.maxA, Math.abs(th));
    this.vEl.textContent = Math.round(Math.abs(th) * 57.3); this.hEl.textContent = Math.max(0, Math.round(me.y * 1.6));
    this.wind?.set(v * 1.6);
    // 끝에 다다를 때 끼익 소리 · 구간마다 글자
    if (this.phase === 'go') {
      const sgn = Math.sign(om); if (this.lastSgn && sgn !== this.lastSgn && Math.abs(th) > 0.25) beep(140 + Math.abs(th) * 60, 0.12, 'sawtooth', 0.035); this.lastSgn = sgn;
      if (rt > 1 && !this.said1) { this.said1 = true; this.caption('출렁~ 출렁~ 🌊', 2); }
      if (rt > 8 && !this.said2) { this.said2 = true; this.caption('점점 높이 올라가요! ⬆️', 2); }
      if (rt > RAMP - 1 && !this.said3) { this.said3 = true; this.caption(this.mode === 'fast' ? '꺄아아아! 하늘 꼭대기까지! 😱' : '와아! 높다! 😆', 2.2, true); [880, 660, 440].forEach((f, j) => beep(f, 0.18, 'sawtooth', 0.05, j * 0.12)); }
      if (rt > RAMP && !this.saidGem) { this.saidGem = true; this.ui.querySelector('.cst-gem').hidden = false; }
      if (rt > HOLD && !this.said4) { this.said4 = true; this.caption('천천히… 천천히… 배가 멈춰요 ⚓', 2.4); }
      if (!this.photo && rt > HOLD - 0.1 && Math.abs(om) < 0.15 && Math.abs(th) > 0.3) this.takePhoto();
    }
    this.gemTick(rt, dt);
    // 카메라
    const cam = this.cam; const cv = W.canvas; const asp = cv.clientWidth / Math.max(1, cv.clientHeight);
    if (Math.abs(cam.aspect - asp) > 0.001) { cam.aspect = asp; cam.updateProjectionMatrix(); }
    const pl = W.player; const ship = this.built.ship;
    if (this.mode === 'fast') {
      // 내 자리에 딱 붙은 눈: 배 가운데를 본다 (배가 흔들리면 하늘·땅이 휙휙)
      const loc = this.seatLocal(k, n); const s = Math.sign(loc.x) || -1;
      const eye = loc.clone().add(new THREE.Vector3(s * 0.15, 1.05, 0)).applyMatrix4(ship.matrixWorld);
      const look = new THREE.Vector3(-s * 6, DECK + 0.4, loc.z * 0.5).applyMatrix4(ship.matrixWorld);
      const up = new THREE.Vector3(0, 1, 0).applyQuaternion(ship.getWorldQuaternion(new THREE.Quaternion()));
      cam.position.copy(eye); cam.up.copy(up); cam.lookAt(look);
      if (pl) pl.visible = false;
    } else {
      // 살살: 옆에서 보는 카메라 (조금 따라 움직인다)
      const want = new THREE.Vector3(VIKING.x + Math.sin(th) * 2.5, PIV_Y - 1.4, VIKING.z + 14.5);
      if (this.t < 0.1) cam.position.copy(want); else cam.position.lerp(want, Math.min(1, dt * 2));
      cam.up.set(0, 1, 0); cam.lookAt(VIKING.x + Math.sin(th) * 3, PIV_Y - ARM + 1, VIKING.z);
      if (pl) this.seatAv(pl, k, n, 'front', cam.position, true);
    }
    W.sun.position.set(VIKING.x + 14, 32, VIKING.z + 16); W.sun.target.position.set(VIKING.x, 0, VIKING.z);
    this.placeCrew(this.mode === 'fast' ? null : 'front', cam.position);
    W.pos.x = me.x; W.pos.z = me.z; W.h = Math.max(0, me.y - 0.4);
    W.renderer.render(W.scene, cam);
  }
  // 캐릭터를 자리에: 그림은 늘 서 있으니, 옆에서 볼 때는 배 기울기만큼 그림을 돌린다
  seatAv(av, k, n, view, camPos, tilt) {
    const pos = this.seatWorld(k, n); av.visible = true; av.scale.setScalar(SEAT_K); av.position.copy(pos);
    av.rotation.y = Math.atan2(camPos.x - pos.x, camPos.z - pos.z) + (view === 'back' ? Math.PI : 0);
    if (av === this.W.player) this.W.paperView(view); else this.W.paperViewOf(av, view);
    const sp = av.userData.body?.userData?.sprite; if (sp) sp.material.rotation = tilt ? this.th : 0;
    this.seated.add(av);
  }
  placeCrew(view, camPos) {
    if (!this.crew) return;
    const n = this.riders(); const mine = Math.sign(ROWS[this.myIndex() >> 1]);
    this.crew.list().slice(0, 8).forEach((id, k) => {
      if (id === this.crew.me) return;
      const av = this.crew.getAv(id); if (!av) return;
      // 1인칭: 맞은편 친구는 얼굴, 내 쪽 친구는 뒷모습
      const v = view || (Math.sign(ROWS[k >> 1]) === mine ? 'back' : 'front');
      this.seatAv(av, k, n, v, camPos, !!view);
    });
  }
  gemTick(rt, dt) {
    const host = this.ui.querySelector('.cst-gembtns');
    for (const gm of this.gemList) {
      if (gm.got || gm.gone) continue;
      const near = rt > gm.t - 1.9 && rt < gm.t + 0.8;
      gm.g.visible = near; if (near) gm.g.rotation.y += dt * 3;
      if (near && !gm.btn) {
        const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'cst-gembtn'; btn.textContent = '💎';
        btn.style.left = `${15 + Math.random() * 60}%`; btn.style.top = `${18 + Math.random() * 30}%`;
        btn.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (gm.got) return; gm.got = true; this.gems += 1; gm.g.visible = false; btn.remove(); gm.btn = null; this.ui.querySelector('.cst-gem b').textContent = this.gems; [1320, 1760, 2100].forEach((f, j) => beep(f, 0.08, 'triangle', 0.12, j * 0.06)); this.caption(this.gems === 3 ? '💎💎💎 보석을 다 찾았어요!' : '💎 찾았다!', 1.2); });
        btn.addEventListener('click', () => btn.dispatchEvent(new Event('pointerdown')));
        host.append(btn); gm.btn = btn;
        if (!this.saidSky) { this.saidSky = true; this.caption(`💎 ${VIKING_GEM_SPOT}! 보석을 눌러요`, 1.6); }
      }
      if (rt >= gm.t + 0.8) { gm.gone = true; gm.g.visible = false; gm.btn?.remove(); gm.btn = null; }
    }
  }
  // 📸 꼭대기에서 기념사진: 배 앞(남쪽)에서 찍는다
  takePhoto() {
    const W = this.W; const pc = new THREE.PerspectiveCamera(50, 4 / 3, 0.1, 400);
    const c = new THREE.Vector3(0, DECK + 0.6, 0).applyMatrix4(this.built.ship.matrixWorld);
    pc.position.set(c.x + 2.5, c.y + 2.2, VIKING.z + 12.5); pc.lookAt(c.x, c.y + 0.8, VIKING.z);
    const pl = W.player; const vis = pl?.visible; const k = this.myIndex(); const n = this.riders();
    if (pl) this.seatAv(pl, k, n, 'front', pc.position, true);
    this.placeCrew('front', pc.position);
    const r = W.renderer; const size = r.getSize(new THREE.Vector2()); const old = r.getPixelRatio();
    try { r.setPixelRatio(1); r.setSize(480, 360, false); r.render(W.scene, pc); this.photo = r.domElement.toDataURL('image/jpeg', 0.85); } catch { this.photo = ''; }
    r.setPixelRatio(old); r.setSize(size.x, size.y, false);
    if (pl) pl.visible = vis;
    const fl = this.ui.querySelector('.cst-flash'); fl.className = 'cst-flash show'; setTimeout(() => { fl.className = 'cst-flash'; }, 350);
    beep(2400, 0.05, 'square', 0.08);
  }
  finish(early) {
    if (this.done) return; this.done = true;
    this.wind?.stop();
    if (!early) { this.caption('도착! 🎉', 1.2); [523, 659, 784, 1047].forEach((f, k) => beep(f, 0.14, 'triangle', 0.14, k * 0.1)); }
    setTimeout(() => this.onEnd({ early, gems: this.gems, photo: this.photo, maxA: Math.round(this.maxA * 57.3), maxH: Math.round(this.maxH * 1.6) }), early ? 0 : 900);
  }
  dispose() {
    this.done = true; this.wind?.stop(); removeEventListener('keydown', this.onKey); clearTimeout(this.capT); clearTimeout(this.tipT);
    this.ui.remove();
    this.built.pivot.rotation.z = 0;
    for (const g of this.built.gems) g.visible = false;
    const reset = (av) => { av.scale.setScalar(1); const sp = av.userData.body?.userData?.sprite; if (sp) sp.material.rotation = 0; };
    if (this.W.player) { this.W.player.visible = this.wasVisible ?? true; reset(this.W.player); }
    for (const av of this.seated) reset(av); this.seated.clear();
  }
}
