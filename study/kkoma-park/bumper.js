// 🚗 놀이동산 섬의 범퍼카 (롤러코스터 레일 안쪽 잔디밭)
// - 경기장·차는 마을 장면에 한 번 짓는다 (buildBumper)
// - 탈 때는 마을 3D 화면을 빌려 쓰고(world.external), 1분 동안 직접 운전한다 (BumperRide)
//   뒤에서 운전(fast): 차 뒤를 따라가는 카메라, 조이스틱 위·아래 = 앞·뒤, 왼·오 = 핸들
//   위에서 운전(slow): 경기장을 위에서 내려다보고, 가고 싶은 쪽으로 조이스틱을 민다
//   친구 차는 친구가 보내는 자리(world.remotes)를 따라 움직이고, 빈 차는 컴퓨터 동물 친구가 운전한다
import { THREE, toon, part, at, cyl, box, sph } from './toon.js';
import { makeSprite } from './world.js';
import { beep } from './audio.js';

export const BUMPER = { x: 129, z: -95, w: 18, d: 14 }; // 경기장 가운데 · 가로 · 세로
export const BUMPER_STATION = { x: 118.4, z: -95 }; // 타러 가는 자리 (경기장 서쪽 문 앞)
export const BUMPER_EXIT = { x: 117.4, z: -95 };
export const BUMPER_GEM_SPOT = '경기장 바닥';
const CARS = 6; const CAR_R = 0.95; const SEAT_K = 0.5; // 경기장 차 6대 (너무 붐비지 않게)
export const BUMPER_SEATS = CARS;
const MOVING = 4; // 혼자 타도 4대가 움직이게 빈 차는 동물 친구가 운전
const COLORS = ['#ff4b6e', '#38a6ff', '#ffd23f', '#5cd65c', '#b06cf0', '#ff9f43', '#2ed1c4', '#ff7ac8'];
const BOTS = ['🐻', '🐰', '🐱', '🐶', '🐸', '🐼', '🦊', '🐯'];
const PLAY = 60; // 운전하는 시간 (초)
const X0 = BUMPER.x - BUMPER.w / 2 + CAR_R; const X1 = BUMPER.x + BUMPER.w / 2 - CAR_R;
const Z0 = BUMPER.z - BUMPER.d / 2 + CAR_R; const Z1 = BUMPER.z + BUMPER.d / 2 - CAR_R;
// 처음 세워 두는 자리: 서쪽 4대 · 동쪽 4대 (서로 마주 본다)
const SLOT = Array.from({ length: CARS }, (_, k) => { const w = k % 2 === 0; const row = k >> 1; return { x: BUMPER.x + (w ? -5.5 : 5.5), z: BUMPER.z - 3.5 + row * 3.5, yaw: w ? Math.PI / 2 : -Math.PI / 2 }; });

function makeCar(color) {
  const g = new THREE.Group(); g.userData.keep = true;
  const bump = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.17, 8, 26), toon('#2b2b3a')); bump.rotation.x = Math.PI / 2; bump.position.y = 0.3; bump.scale.set(1, 1.18, 1); g.add(bump);
  const body = at(part(cyl(0.86, 0.9, 0.5, 22), color), 0, 0.42, 0); body.scale.z = 1.18; g.add(body);
  g.add(at(part(box(1.2, 0.7, 0.22), color), 0, 0.95, -0.62));
  g.add(at(part(box(1.05, 0.12, 0.7), '#2b2b3a'), 0, 0.72, -0.18));
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 6, 14), toon('#2b2b3a')); wheel.position.set(0, 0.98, 0.42); wheel.rotation.x = -0.6; g.add(wheel);
  for (const sx of [-0.4, 0.4]) g.add(at(new THREE.Mesh(sph(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff6c8' })), sx, 0.5, 1.02));
  g.add(at(part(cyl(0.04, 0.04, 2.3, 6), '#c8c8d4'), 0, 2.05, -0.75));
  const spark = new THREE.Mesh(sph(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff27a' })); spark.position.set(0, 3.2, -0.75); g.add(spark); g.userData.spark = spark;
  return g;
}

export function buildBumper(W, area) {
  const { x: cx, z: cz, w, d } = BUMPER;
  // 바닥 (반들반들 검은 판 + 무지개 줄)
  W.add(at(part(box(w + 1, 0.2, d + 1), '#3b3f5c'), cx, 0.1, cz));
  for (let i = 0; i < 6; i++) { const st = at(new THREE.Mesh(box(w - 1, 0.02, 0.12), new THREE.MeshBasicMaterial({ color: COLORS[i] })), cx, 0.21, cz - d / 2 + 1.5 + i * 2.2); st.userData.flat = true; W.add(st); }
  // 둘레 쿠션 벽 (노랑·검정) · 서쪽에 들어가는 문
  const seg = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0); const n = Math.max(1, Math.round(len / 2));
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; const m = at(part(box(len / n, 0.6, 0.35), i % 2 ? '#2b2b3a' : '#ffd23f'), x0 + (x1 - x0) * t, 0.5, z0 + (z1 - z0) * t); m.rotation.y = Math.atan2(x1 - x0, z1 - z0) + Math.PI / 2; W.add(m); }
  };
  const xa = cx - w / 2 - 0.2; const xb = cx + w / 2 + 0.2; const za = cz - d / 2 - 0.2; const zb = cz + d / 2 + 0.2;
  seg(xa, za, xb, za); seg(xa, zb, xb, zb); seg(xb, za, xb, zb); seg(xa, za, xa, cz - 1.2); seg(xa, cz + 1.2, xa, zb);
  // 네 귀퉁이 기둥 + 꼬마 전구 줄
  const corners = [[xa, za], [xb, za], [xb, zb], [xa, zb]];
  for (const [x, z] of corners) { W.add(at(part(cyl(0.18, 0.2, 5.2, 10), '#ffffff'), x, 2.6, z)); W.add(at(part(sph(0.34, 10, 8), '#ff4b6e'), x, 5.3, z)); }
  for (let c = 0; c < 4; c++) {
    const [x0, z0] = corners[c]; const [x1, z1] = corners[(c + 1) % 4]; const len = Math.hypot(x1 - x0, z1 - z0); const n = Math.round(len / 1.1);
    for (let i = 1; i < n; i++) { const t = i / n; const sag = Math.sin(t * Math.PI) * 0.6; W.add(at(new THREE.Mesh(sph(0.12, 6, 5), new THREE.MeshBasicMaterial({ color: COLORS[i % COLORS.length] })), x0 + (x1 - x0) * t, 5.0 - sag, z0 + (z1 - z0) * t)); }
  }
  // 문 아치 + 알림판
  for (const s of [-1, 1]) W.add(at(part(box(0.3, 3.2, 0.3), '#ff4b6e'), xa - 0.3, 1.6, cz + s * 1.3));
  W.add(at(part(box(0.4, 0.5, 3.0), '#ffd23f'), xa - 0.3, 3.3, cz));
  const sign = makeSprite(['🚗 범퍼카', '🗝️ 열쇠 1개'], 1.6, { size: 56, bg: '#38a6ff', fg: '#fff' }); sign.position.set(xa - 0.3, 4.8, cz); W.add(sign);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.2, 32), new THREE.MeshBasicMaterial({ color: '#38a6ff', transparent: true, opacity: 0.7, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(BUMPER_STATION.x, 0.05, BUMPER_STATION.z); ring.userData = { flat: true, keep: true }; W.add(ring); W.pulsers.push(ring);
  W.addObstacle(area, { box: [xa - 0.2, za - 0.2, xb + 0.2, zb + 0.2] });
  const hit = new THREE.Group(); hit.position.set(xa - 0.3, 0, cz); W.add(hit); hit.add(at(part(box(0.6, 3, 2.6), '#ff4b6e'), 0, 1.5, 0)); hit.children[0].visible = false;
  W.addInteract({ id: 'bumper', kind: 'bumper', area, x: BUMPER_STATION.x, z: BUMPER_STATION.z, r: 1.6, label: '🚗 범퍼카 타기 (🗝️ 1)', data: {}, mesh: hit });
  // 차 8대 (늘 세워 둔 자리)
  const cars = COLORS.slice(0, CARS).map((c) => { const g = makeCar(c); W.add(g); return g; });
  // 컴퓨터 동물 운전사 (탈 때만 보인다)
  const bots = BOTS.slice(0, CARS).map((e) => { const s = makeSprite([e], 0.8, { size: 72, bg: '#ffffff' }); s.visible = false; W.add(s); return s; });
  const gems = [0, 1, 2].map((k) => {
    const g = new THREE.Group(); g.visible = false; g.userData.keep = true;
    g.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.5), new THREE.MeshBasicMaterial({ color: ['#38e8ff', '#ff5ad8', '#ffe94a'][k] })));
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 6, 12, 1, true), new THREE.MeshBasicMaterial({ color: ['#38e8ff', '#ff5ad8', '#ffe94a'][k], transparent: true, opacity: 0.28, depthWrite: false })); beam.position.y = 2.6; g.add(beam);
    W.add(g); return g;
  });
  const built = { cars, bots, gems };
  parkCars(built);
  return built;
}
function parkCars(built) { built.cars.forEach((g, k) => { g.position.set(SLOT[k].x, 0.2, SLOT[k].z); g.rotation.set(0, SLOT[k].yaw, 0); }); built.bots.forEach((b) => { b.visible = false; }); }
const clampX = (x) => Math.max(X0, Math.min(X1, x)); const clampZ = (z) => Math.max(Z0, Math.min(Z1, z));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export class BumperRide {
  // crew·waitFor·hold·onDepart·leadName 은 롤러코스터(CoasterRide)와 같다
  constructor(world, built, { mode = 'fast', onEnd = () => {}, crew = null, waitFor = 0, hold = false, onDepart = null, leadName = '' } = {}) {
    this.W = world; this.built = built; this.mode = mode; this.onEnd = onEnd;
    this.crew = crew; this.hold = hold; this.onDepart = onDepart; this.waitUntil = waitFor ? performance.now() + waitFor * 1000 : 0; this.leadName = leadName; this.seated = new Set();
    this.t = 0; this.rt = -3; this.phase = 'board'; this.done = false;
    this.cam = new THREE.PerspectiveCamera(this.mode === 'fast' ? 70 : 50, 1, 0.1, 700);
    this.gems = 0; this.bumps = 0; this.maxV = 0; this.photo = null; this.ix = 0; this.iy = 0; this.keys = new Set();
    this.wasVisible = world.player?.visible;
    // 차 상태: 내 차 · 친구 차 · 컴퓨터 차
    const me = this.myIndex(); const n = this.riders();
    this.cars = built.cars.map((g, k) => ({ k, g, x: SLOT[k].x, z: SLOT[k].z, yaw: SLOT[k].yaw, v: 0, kx: 0, kz: 0, spin: 0, kind: k === me ? 'me' : k < n ? 'friend' : 'off', aiT: 0, tx: BUMPER.x, tz: BUMPER.z, hitT: 0 }));
    this.me = this.cars[me];
    // 같이 탄 사람이 4명보다 적으면 남는 자리는 컴퓨터 동물 친구가 운전
    let bots = 0; for (const c of this.cars) if (c.kind === 'off' && n + bots < MOVING) { c.kind = 'bot'; c.bot = built.bots[c.k]; bots += 1; }
    const ui = this.ui = document.createElement('div'); ui.className = 'cst-ui bp-ui';
    ui.innerHTML = `<div class="cst-top"><span class="cst-title">🚗 범퍼카 · ${mode === 'fast' ? '🎮 뒤에서' : '🗺️ 위에서'}</span><span class="cst-meter">⏱ <b class="bp-time">${PLAY}</b>초 · 💥 <b class="bp-bump">0</b></span><span class="cst-gem">💎 <b>0</b>/3</span><button type="button" class="cst-stop">⏹ 내리기</button></div>
      <div class="cst-cap"></div><div class="cst-flash"></div>
      <div class="bp-stick"><i></i></div><div class="bp-help">${mode === 'fast' ? '조이스틱 ⬆️ 앞으로 · ⬇️ 뒤로 · ⬅️➡️ 핸들' : '가고 싶은 쪽으로 조이스틱을 밀어요'}<br><small>키보드: 화살표 키</small></div>
      <div class="cst-wait" hidden><b class="cst-wait-t"></b><span class="cst-wait-n"></span><button type="button" class="cst-go" hidden>🚀 바로 출발</button></div>`;
    world.canvas.parentElement.append(ui);
    ui.querySelector('.cst-stop').addEventListener('click', () => this.finish(true));
    ui.querySelector('.cst-go').addEventListener('click', (e) => { e.stopPropagation(); this.depart(); });
    if (this.waitUntil || hold) { ui.querySelector('.cst-wait').hidden = false; ui.querySelector('.cst-go').hidden = !this.waitUntil; }
    this.capEl = ui.querySelector('.cst-cap'); this.timeEl = ui.querySelector('.bp-time'); this.bumpEl = ui.querySelector('.bp-bump');
    // 조이스틱
    const stick = ui.querySelector('.bp-stick'); const knob = stick.querySelector('i'); let pid = null; let ox = 0; let oy = 0; const RR = 46;
    const mv = (e) => { if (e.pointerId !== pid) return; let dx = e.clientX - ox; let dy = e.clientY - oy; const dd = Math.hypot(dx, dy); if (dd > RR) { dx = (dx / dd) * RR; dy = (dy / dd) * RR; } knob.style.transform = `translate(${dx}px, ${dy}px)`; this.ix = dx / RR; this.iy = dy / RR; };
    stick.addEventListener('pointerdown', (e) => { e.stopPropagation(); pid = e.pointerId; stick.setPointerCapture(pid); const r = stick.getBoundingClientRect(); ox = r.left + r.width / 2; oy = r.top + r.height / 2; mv(e); });
    stick.addEventListener('pointermove', mv);
    const end = (e) => { if (e.pointerId !== pid) return; pid = null; knob.style.transform = ''; this.ix = 0; this.iy = 0; };
    stick.addEventListener('pointerup', end); stick.addEventListener('pointercancel', end);
    this.onKey = (e) => {
      const k = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', w: 'u', s: 'd', a: 'l', d: 'r' }[e.key];
      if (k) { e.preventDefault(); if (e.type === 'keydown') this.keys.add(k); else this.keys.delete(k); }
      if (e.type === 'keydown' && e.key === 'Escape') this.finish(true);
    };
    addEventListener('keydown', this.onKey); addEventListener('keyup', this.onKey);
    this.caption('딸깍! 안전벨트 매요 ✔️', 1.3);
    this.tipT = setTimeout(() => { if (this.phase === 'board') this.caption(`💎 ${BUMPER_GEM_SPOT}에 나타나는 보석 위로 달려가요!`, 2.6); }, 1400);
    beep(330, 0.08, 'square', 0.1); beep(440, 0.1, 'square', 0.1, 0.12);
  }
  showWait() {
    const n = this.crew ? this.crew.list().length : 1;
    const left = Math.max(0, Math.ceil((this.waitUntil - performance.now()) / 1000));
    const t = this.hold ? `⏱ ${this.leadName} 범퍼카가 곧 출발해요!` : `⏱ 친구를 기다려요… ${left}초`;
    if (t !== this.lastWait) { this.lastWait = t; this.ui.querySelector('.cst-wait-t').textContent = t; }
    const ns = n > 1 ? `🧑‍🤝‍🧑 같이 타는 친구 ${n}명` : (this.hold ? '' : '혼자 타고 싶으면 바로 출발을 눌러요');
    if (ns !== this.lastN) { this.lastN = ns; this.ui.querySelector('.cst-wait-n').textContent = ns; if (n > (this.lastCount || 1)) beep(880, 0.08, 'triangle', 0.1); this.lastCount = n; }
  }
  depart() {
    if (this.phase !== 'board' || this.done) return;
    this.phase = 'go'; this.rt = -3; this.ui.querySelector('.cst-wait').hidden = true;
    // 늦게 탄 친구 자리를 다시 나눈다
    const n = this.riders(); for (const c of this.cars) if (c.kind === 'off' && c.k < n) c.kind = 'friend';
    this.gemList = [8, 24, 40].map((t, k) => ({ t, g: this.built.gems[k], x: 0, z: 0, on: false, got: false, gone: false }));
    this.onDepart?.();
  }
  myIndex() { if (!this.crew) return 0; const l = this.crew.list(); const k = l.indexOf(this.crew.me); return Math.min(CARS - 1, k < 0 ? l.length : k); }
  riders() { return this.crew ? Math.min(CARS, Math.max(this.crew.list().length, this.myIndex() + 1)) : 1; }
  caption(text, dur = 1.6, big = false) { this.capEl.textContent = text; this.capEl.className = `cst-cap show${big ? ' big' : ''}`; clearTimeout(this.capT); this.capT = setTimeout(() => { this.capEl.className = 'cst-cap'; }, dur * 1000); }
  // 조작: 조이스틱 + 화살표 키
  input() {
    let ix = this.ix; let iy = this.iy;
    if (this.keys.has('l')) ix -= 1; if (this.keys.has('r')) ix += 1; if (this.keys.has('u')) iy -= 1; if (this.keys.has('d')) iy += 1;
    return { ix: Math.max(-1, Math.min(1, ix)), iy: Math.max(-1, Math.min(1, iy)) };
  }
  drive(c, dt, throttle, steer) {
    const maxF = 6.2; const maxB = 3;
    c.v += throttle * 9 * dt; c.v *= Math.exp(-(throttle ? 0.6 : 2.2) * dt); c.v = Math.max(-maxB, Math.min(maxF, c.v));
    c.yaw = wrap(c.yaw + steer * 2.4 * dt * (Math.abs(c.v) > 0.3 ? Math.sign(c.v) : 0.6) + c.spin * dt);
    c.spin *= Math.exp(-3 * dt);
  }
  frame(dt) {
    if (this.done) return;
    const W = this.W; dt = Math.min(dt, 0.25); this.t += dt;
    if (this.phase === 'board') {
      if (this.waitUntil || this.hold) this.showWait();
      if (!this.hold && this.t > 2.4 && performance.now() >= this.waitUntil) this.depart();
    } else {
      const prev = this.rt; this.rt += dt;
      // 3·2·1 출발!
      for (const s of [-3, -2, -1]) if (prev < s + 0.01 && this.rt >= s + 0.01) { this.caption(String(-s), 0.8, true); beep(520, 0.12, 'square', 0.1); }
      if (prev < 0 && this.rt >= 0) { this.caption('부릉부릉 출발! 🚗💨', 1.4, true); beep(880, 0.3, 'square', 0.12); }
      if (prev < PLAY - 10 && this.rt >= PLAY - 10) this.caption('10초 남았어요! ⏱', 1.6);
      if (prev < 30 && this.rt >= 30 && !this.photo) this.takePhoto();
      if (this.rt >= PLAY && !this.ended) { this.ended = true; this.caption('끝! 🏁', 1.6, true); [523, 659, 784, 1047].forEach((f, k) => beep(f, 0.14, 'triangle', 0.14, k * 0.1)); setTimeout(() => this.finish(false), 1300); }
      this.timeEl.textContent = Math.max(0, Math.ceil(PLAY - Math.max(0, this.rt)));
    }
    const live = this.phase === 'go' && this.rt >= 0 && this.rt < PLAY;
    // 느린 기기에서도 시간이 똑같이 가도록 잘게 나눠 움직인다
    const steps = Math.max(1, Math.ceil(dt / 0.04)); for (let i = 0; i < steps; i++) this.step(dt / steps, live);
    this.draw(dt, live);
  }
  step(dt, live) {
    // 1) 내 차 운전
    const me = this.me; const { ix, iy } = this.input();
    if (live) {
      if (this.mode === 'fast') this.drive(me, dt, -iy, -ix);
      else {
        // 위에서: 민 쪽으로 차를 돌리고 달린다 (화면 위 = 북쪽)
        const m = Math.min(1, Math.hypot(ix, iy));
        if (m > 0.2) { const want = Math.atan2(ix, iy); const diff = wrap(want - me.yaw); me.yaw = wrap(me.yaw + Math.sign(diff) * Math.min(Math.abs(diff), 4.5 * dt)); this.drive(me, dt, m * Math.max(0.2, Math.cos(diff)), 0); } else this.drive(me, dt, 0, 0);
      }
    }
    // 2) 컴퓨터 친구 운전: 아무 데나 가다가 가끔 내 차를 노린다
    for (const c of this.cars) {
      if (c.kind !== 'bot') continue;
      if (!live) { c.v *= Math.exp(-3 * dt); continue; }
      c.aiT -= dt;
      if (c.aiT <= 0 || Math.hypot(c.tx - c.x, c.tz - c.z) < 1.5) {
        c.aiT = 2 + Math.random() * 3;
        if (Math.random() < 0.35) { c.tx = me.x; c.tz = me.z; } else { c.tx = X0 + Math.random() * (X1 - X0); c.tz = Z0 + Math.random() * (Z1 - Z0); }
      }
      const want = Math.atan2(c.tx - c.x, c.tz - c.z); const diff = wrap(want - c.yaw);
      this.drive(c, dt, Math.abs(diff) > 2.2 ? -0.5 : 0.75, Math.max(-1, Math.min(1, diff * 2)));
    }
    // 3) 친구 차: 친구가 보낸 자리를 따라간다
    for (const c of this.cars) {
      if (c.kind !== 'friend') continue;
      const id = this.crew?.list()[c.k]; const r = id && this.W.remotes.get(id);
      if (r && r.seen && Math.abs(r.tx - BUMPER.x) < BUMPER.w / 2 + 1 && Math.abs(r.tz - BUMPER.z) < BUMPER.d / 2 + 1) {
        const k2 = Math.min(1, dt * 10); const nx = c.x + (r.tx - c.x) * k2; const nz = c.z + (r.tz - c.z) * k2;
        c.v = Math.hypot(nx - c.x, nz - c.z) / Math.max(dt, 0.001); c.x = nx; c.z = nz; c.yaw = wrap(c.yaw + wrap(r.tr - c.yaw) * k2);
      }
    }
    // 4) 움직이기 + 벽 · 서로 부딪히기
    for (const c of this.cars) {
      if (c.kind === 'friend') continue;
      c.x += (Math.sin(c.yaw) * c.v + c.kx) * dt; c.z += (Math.cos(c.yaw) * c.v + c.kz) * dt;
      const k = Math.exp(-3.2 * dt); c.kx *= k; c.kz *= k;
      if (c.x < X0 || c.x > X1) { c.x = clampX(c.x); c.kx = -c.kx * 0.6 + (c.x < BUMPER.x ? 1 : -1) * Math.abs(c.v) * 0.7; c.v *= -0.35; if (c === me && live) this.bonk(0.5); }
      if (c.z < Z0 || c.z > Z1) { c.z = clampZ(c.z); c.kz = -c.kz * 0.6 + (c.z < BUMPER.z ? 1 : -1) * Math.abs(c.v) * 0.7; c.v *= -0.35; if (c === me && live) this.bonk(0.5); }
      c.hitT -= dt;
    }
    for (let a = 0; a < CARS; a++) for (let b = a + 1; b < CARS; b++) {
      const A = this.cars[a]; const B = this.cars[b];
      if (A.kind === 'off' && B.kind === 'off') continue;
      const dx = B.x - A.x; const dz = B.z - A.z; const d = Math.hypot(dx, dz); if (d >= CAR_R * 2 || d < 0.001) continue;
      const nx = dx / d; const nz = dz / d; const push = CAR_R * 2 - d;
      const aF = A.kind === 'friend' ? 0 : 1; const bF = B.kind === 'friend' ? 0 : 1; const sum = Math.max(1, aF + bF);
      A.x -= nx * push * (aF / sum); A.z -= nz * push * (aF / sum); B.x += nx * push * (bF / sum); B.z += nz * push * (bF / sum);
      // 서로 밀어내기: 빠를수록 세게
      const rel = (Math.sin(A.yaw) * A.v - Math.sin(B.yaw) * B.v) * nx + (Math.cos(A.yaw) * A.v - Math.cos(B.yaw) * B.v) * nz;
      const J = 2.5 + Math.max(0, rel) * 1.1;
      if (aF) { A.kx -= nx * J; A.kz -= nz * J; A.v *= 0.3; A.spin += (Math.random() - 0.5) * 6; }
      if (bF) { B.kx += nx * J; B.kz += nz * J; B.v *= 0.3; B.spin += (Math.random() - 0.5) * 6; }
      if ((A === me || B === me) && live && (A.hitT <= 0 || B.hitT <= 0)) { this.bumps += 1; this.bumpEl.textContent = this.bumps; this.bonk(1); }
      else if (live && A.hitT <= 0 && B.hitT <= 0 && Math.hypot(A.x - me.x, A.z - me.z) < 9) beep(90, 0.08, 'square', 0.04);
      A.hitT = 0.5; B.hitT = 0.5;
    }
    this.maxV = Math.max(this.maxV, Math.abs(me.v));
    // 5) 보석: 바닥에 나타나면 그 위로 달려간다
    if (this.gemList && live) for (const gm of this.gemList) {
      if (gm.got || gm.gone) continue;
      if (!gm.on && this.rt >= gm.t) {
        gm.on = true; let tries = 0;
        do { gm.x = X0 + 1 + Math.random() * (X1 - X0 - 2); gm.z = Z0 + 1 + Math.random() * (Z1 - Z0 - 2); tries += 1; } while (tries < 20 && Math.hypot(gm.x - me.x, gm.z - me.z) < 5);
        gm.g.position.set(gm.x, 0.9, gm.z); gm.g.visible = true; this.caption('💎 보석이 나타났어요! 달려가요!', 1.8); beep(1320, 0.1, 'triangle', 0.1);
      }
      if (gm.on) {
        if (Math.hypot(gm.x - me.x, gm.z - me.z) < 1.3) { gm.got = true; gm.g.visible = false; this.gems += 1; this.ui.querySelector('.cst-gem b').textContent = this.gems; [1320, 1760, 2100].forEach((f, j) => beep(f, 0.08, 'triangle', 0.12, j * 0.06)); this.caption(this.gems === 3 ? '💎💎💎 보석을 다 찾았어요!' : '💎 찾았다!', 1.2); }
        else if (this.rt > gm.t + 14) { gm.gone = true; gm.g.visible = false; }
      }
    }
  }
  draw(dt, live) {
    const W = this.W; const me = this.me;
    if (this.gemList) for (const gm of this.gemList) if (gm.on && !gm.got && !gm.gone) { gm.g.children[0].rotation.y += dt * 3; gm.g.children[0].position.y = Math.sin(this.t * 4) * 0.15; }
    // 6) 차·운전사 그리기
    const t = this.t; void live;
    for (const c of this.cars) {
      c.g.position.set(c.x, 0.2, c.z); c.g.rotation.y = c.yaw;
      const sp = c.g.userData.spark; if (sp) sp.visible = c.kind !== 'off' && Math.sin(t * 23 + c.k * 5) > 0.2;
      if (c.bot) { c.bot.visible = this.phase === 'go'; c.bot.position.set(c.x - Math.sin(c.yaw) * 0.2, 0.95, c.z - Math.cos(c.yaw) * 0.2); }
    }
    // 7) 카메라
    const cam = this.cam; const cv = W.canvas; const asp = cv.clientWidth / Math.max(1, cv.clientHeight);
    if (Math.abs(cam.aspect - asp) > 0.001) { cam.aspect = asp; cam.updateProjectionMatrix(); }
    if (this.mode === 'fast') {
      const fx = Math.sin(me.yaw); const fz = Math.cos(me.yaw);
      // 카메라는 경기장 벽 안쪽에 (문 기둥을 뚫지 않게)
      const want = new THREE.Vector3(Math.max(X0 - 0.4, Math.min(X1 + 0.4, me.x - fx * 5.2)), 3.3, Math.max(Z0 - 0.4, Math.min(Z1 + 0.4, me.z - fz * 5.2)));
      if (this.t < 0.1) cam.position.copy(want); else cam.position.lerp(want, Math.min(1, dt * 4));
      cam.up.set(0, 1, 0); cam.lookAt(me.x + fx * 3, 0.6, me.z + fz * 3);
    } else {
      cam.position.set(BUMPER.x, 23, BUMPER.z + 9.5); cam.up.set(0, 1, 0); cam.lookAt(BUMPER.x, 0, BUMPER.z - 0.6);
    }
    // 8) 캐릭터를 차에 앉히기 (나 · 친구)
    const pl = W.player; if (pl) this.seatAv(pl, me, this.mode === 'fast' ? 'back' : 'front', cam.position);
    if (this.crew) this.crew.list().slice(0, CARS).forEach((id, k) => { if (id === this.crew.me) return; const av = this.crew.getAv(id); if (av) this.seatAv(av, this.cars[k], 'front', cam.position); });
    W.sun.position.set(BUMPER.x + 14, 32, BUMPER.z + 16); W.sun.target.position.set(BUMPER.x, 0, BUMPER.z);
    W.pos.x = me.x; W.pos.z = me.z; W.rot = me.yaw; W.h = 0;
    W.renderer.render(W.scene, cam);
  }
  bonk(power) {
    if (this.bonkT && this.t - this.bonkT < 0.25) return; this.bonkT = this.t;
    beep(110, 0.16, 'square', 0.1 * power); beep(70, 0.2, 'sine', 0.14 * power, 0.02);
    if (power >= 1) this.caption(['쿵! 💥', '콩! 💫', '쾅! 💥', '부웅~ 쿵! 😆'][this.bumps % 4], 0.7, true);
  }
  seatAv(av, c, view, camPos) {
    av.visible = true; av.scale.setScalar(SEAT_K);
    av.position.set(c.x - Math.sin(c.yaw) * 0.2, 0.75, c.z - Math.cos(c.yaw) * 0.2);
    av.rotation.y = view === 'back' ? c.yaw : Math.atan2(camPos.x - av.position.x, camPos.z - av.position.z);
    if (av === this.W.player) this.W.paperView(view); else this.W.paperViewOf(av, view);
    this.seated.add(av);
  }
  // 📸 한창 신날 때 기념사진: 경기장 귀퉁이 위에서 내 차를 찍는다
  takePhoto() {
    const W = this.W; const me = this.me; const pc = new THREE.PerspectiveCamera(50, 4 / 3, 0.1, 400);
    const sx = me.x < BUMPER.x ? 1 : -1; pc.position.set(me.x + sx * 4.5, 4.2, me.z + 6.5); pc.lookAt(me.x, 0.8, me.z);
    const pl = W.player; if (pl) this.seatAv(pl, me, 'front', pc.position);
    if (this.crew) this.crew.list().slice(0, CARS).forEach((id, k) => { if (id === this.crew.me) return; const av = this.crew.getAv(id); if (av) this.seatAv(av, this.cars[k], 'front', pc.position); });
    const r = W.renderer; const size = r.getSize(new THREE.Vector2()); const old = r.getPixelRatio();
    try { r.setPixelRatio(1); r.setSize(480, 360, false); r.render(W.scene, pc); this.photo = r.domElement.toDataURL('image/jpeg', 0.85); } catch { this.photo = ''; }
    r.setPixelRatio(old); r.setSize(size.x, size.y, false);
    const fl = this.ui.querySelector('.cst-flash'); fl.className = 'cst-flash show'; setTimeout(() => { fl.className = 'cst-flash'; }, 350);
    beep(2400, 0.05, 'square', 0.08);
  }
  finish(early) {
    if (this.done) return; this.done = true;
    setTimeout(() => this.onEnd({ early, gems: this.gems, photo: this.photo, bumps: this.bumps, maxV: Math.round(this.maxV * 3.6 * 1.6) }), early ? 0 : 300);
  }
  dispose() {
    this.done = true; removeEventListener('keydown', this.onKey); removeEventListener('keyup', this.onKey); clearTimeout(this.capT); clearTimeout(this.tipT);
    this.ui.remove();
    parkCars(this.built); for (const g of this.built.gems) g.visible = false;
    if (this.W.player) { this.W.player.visible = this.wasVisible ?? true; this.W.player.scale.setScalar(1); }
    for (const av of this.seated) av.scale.setScalar(1); this.seated.clear();
  }
}
