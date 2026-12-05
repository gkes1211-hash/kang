// 🎠 놀이동산 섬의 꿈나라 회전목마
// - 판·말·지붕은 마을 장면에 한 번 짓는다 (buildCarousel)
// - 탈 때는 마을 3D 화면을 빌려 쓰고(world.external), 다 타면 돌려준다 (CarouselRide)
//   말 타고 보기(fast): 말 위에서 보는 1인칭, 화면을 끌면 둘러본다 · 밖에서(slow): 멈춰 있는 카메라로 빙글빙글 도는 회전목마를 본다
import { THREE, toon, part, at, cyl, sph, box } from './toon.js';
import { makeSprite } from './world.js';
import { beep } from './audio.js';

export const CAROUSEL = { x: 128.5, z: -82.4 }; // 회전목마 가운데
export const CAROUSEL_STATION = { x: 123.0, z: -82.4 }; // 타러 가는 자리 (서쪽 계단 앞)
export const CAROUSEL_EXIT = { x: 122.0, z: -82.4 };
export const CAROUSEL_GEM_SPOT = '금빛 고리';
const PR = 4.2; // 돌아가는 판 반지름
const OUT = 3.15; const INN = 1.85; // 바깥줄 · 안쪽줄 말이 있는 곳
const SEAT_K = 0.55;
const COLORS = ['#ffffff', '#ffd6e7', '#d9f0ff', '#fff2b3', '#e6dcff', '#d8ffd9', '#ffe0c2', '#ffffff'];
const ACCENT = ['#ff5a5a', '#ff9f43', '#ffd23f', '#5cd65c', '#48b4e8', '#5b6cff', '#b06cf0', '#ff7ac8'];
// 한 번 타기: 0~6초 점점 빨리 · 38초까지 빙글빙글 · 44초까지 천천히 멈춤
const RAMP = 6; const FULL = 38; const STOP = 44; const END = 45.5;
const OMEGA = (Math.PI * 2) / 9; // 한 바퀴 9초
// 바깥줄 8마리 + 안쪽줄 4마리
const ANIMALS = [...Array.from({ length: 8 }, (_, i) => ({ r: OUT, a: (i / 8) * Math.PI * 2 })), ...Array.from({ length: 4 }, (_, i) => ({ r: INN, a: ((i + 0.5) / 4) * Math.PI * 2 }))];

// 말 한 마리 (앞쪽이 +x). 원점은 말이 서 있는 기둥 아래
function makeHorse(body, accent, horn) {
  const g = new THREE.Group();
  const trunk = part(sph(0.5, 16, 12), body); trunk.scale.set(1.35, 0.68, 0.62); at(trunk, 0, 1.15, 0); g.add(trunk);
  const neck = at(part(box(0.3, 0.62, 0.32), body), 0.55, 1.55, 0); neck.rotation.z = -0.55; g.add(neck);
  const head = at(part(box(0.58, 0.3, 0.3), body), 0.86, 1.86, 0); head.rotation.z = -0.35; g.add(head);
  g.add(at(part(box(0.12, 0.24, 0.34), accent), 0.62, 1.85, 0)); // 굴레
  for (const s of [-1, 1]) {
    g.add(at(part(new THREE.ConeGeometry(0.07, 0.2, 6), body), 0.7, 2.1, s * 0.1));
    g.add(at(new THREE.Mesh(sph(0.045, 8, 6), toon('#2b2b3a')), 0.88, 1.92, s * 0.155));
  }
  const mane = at(part(box(0.16, 0.7, 0.12), accent), 0.42, 1.72, 0); mane.rotation.z = -0.55; g.add(mane);
  if (horn) { const h = at(part(new THREE.ConeGeometry(0.06, 0.34, 8), '#ffd23f'), 0.84, 2.13, 0); h.rotation.z = -0.5; g.add(h); }
  // 다리: 앞다리는 앞으로, 뒷다리는 뒤로 (달리는 모양)
  for (const [x, rz] of [[0.42, 0.55], [-0.42, -0.5]]) for (const s of [-1, 1]) { const l = at(part(cyl(0.075, 0.06, 0.62, 8), body), x + Math.sign(rz) * 0.12, 0.82, s * 0.17); l.rotation.z = rz; g.add(l); }
  const tail = at(part(new THREE.ConeGeometry(0.12, 0.55, 8), accent), -0.78, 1.05, 0); tail.rotation.z = -2.5; g.add(tail);
  g.add(at(part(box(0.46, 0.1, 0.68), accent), -0.02, 1.5, 0)); // 안장
  for (const s of [-1, 1]) g.add(at(part(box(0.05, 0.3, 0.05), '#ffd23f'), 0, 1.3, s * 0.36)); // 등자
  return g;
}

export function buildCarousel(W, area) {
  const { x: cx, z: cz } = CAROUSEL;
  const root = new THREE.Group(); root.position.set(cx, 0, cz); W.add(root);
  // 움직이지 않는 받침 + 계단
  root.add(at(part(cyl(PR + 0.45, PR + 0.6, 0.3, 32), '#e8d9b5'), 0, 0.15, 0));
  root.add(at(part(box(1.2, 0.16, 1.6), '#d9c49a'), -PR - 0.9, 0.08, 0));
  // 돌아가는 부분 (합치지 않는다)
  const spin = new THREE.Group(); spin.userData.keep = true; root.add(spin);
  spin.add(at(part(cyl(PR, PR, 0.24, 36), '#ffe7a3'), 0, 0.42, 0));
  const edge = new THREE.Mesh(new THREE.TorusGeometry(PR, 0.08, 6, 48), toon('#ffb020')); edge.rotation.x = Math.PI / 2; edge.position.y = 0.54; spin.add(edge);
  // 가운데 기둥: 거울 판이 붙은 기둥
  spin.add(at(part(cyl(0.75, 0.85, 4.3, 16), '#ff9fc4'), 0, 2.65, 0));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const m = at(new THREE.Mesh(box(0.42, 1.3, 0.06), new THREE.MeshBasicMaterial({ color: i % 2 ? '#bfe9ff' : '#fff6c2' })), Math.cos(a) * 0.82, 2.7, -Math.sin(a) * 0.82); m.rotation.y = a + Math.PI / 2; spin.add(m); }
  // 줄무늬 지붕 + 천장 + 테두리
  const TOPY = 4.8;
  spin.add(at(part(cyl(PR + 0.65, PR + 0.65, 0.14, 36), '#fff3c4'), 0, TOPY, 0));
  for (let i = 0; i < 16; i++) {
    const seg = new THREE.CylinderGeometry(0, PR + 0.75, 1.7, 2, 1, false, (i / 16) * Math.PI * 2, Math.PI / 8);
    spin.add(at(part(seg, i % 2 ? '#ffffff' : '#ff6b8b', { line: false }), 0, TOPY + 0.92, 0));
  }
  spin.add(at(part(new THREE.CylinderGeometry(PR + 0.75, PR + 0.75, 0.5, 36, 1, true), '#ffd23f', { line: false }), 0, TOPY - 0.1, 0));
  for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2; spin.add(at(new THREE.Mesh(sph(0.13, 8, 6), new THREE.MeshBasicMaterial({ color: ACCENT[i % 8] })), Math.cos(a) * (PR + 0.8), TOPY - 0.32, -Math.sin(a) * (PR + 0.8))); }
  spin.add(at(part(sph(0.32, 12, 10), '#ffd23f'), 0, TOPY + 1.95, 0));
  spin.add(at(part(cyl(0.04, 0.04, 0.8, 6), '#8a8a99'), 0, TOPY + 2.4, 0));
  spin.add(at(part(box(0.5, 0.3, 0.04), '#ff5a5a'), 0.26, TOPY + 2.65, 0));
  // 말과 금빛 기둥
  const horses = ANIMALS.map((an, i) => {
    const x = Math.cos(an.a) * an.r; const z = -Math.sin(an.a) * an.r;
    spin.add(at(part(cyl(0.055, 0.055, TOPY - 0.5, 8), '#ffc93c', { line: false }), x, (TOPY + 0.5) / 2, z));
    const h = makeHorse(COLORS[i % 8], ACCENT[(i * 3) % 8], i % 4 === 1);
    h.position.set(x, 0.2, z); h.rotation.y = an.a + Math.PI / 2; h.userData.keep = true; spin.add(h);
    return h;
  });
  // 알림판 + 반짝 고리
  const sign = makeSprite(['🎠 꿈나라 회전목마', '🗝️ 열쇠 1개'], 1.7, { size: 56, bg: '#ff9f43', fg: '#fff' }); sign.position.set(cx - PR - 1.6, 3.0, cz + 2.6); W.add(sign);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.2, 32), new THREE.MeshBasicMaterial({ color: '#ff9f43', transparent: true, opacity: 0.7, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(CAROUSEL_STATION.x, 0.05, CAROUSEL_STATION.z); ring.userData = { flat: true, keep: true }; W.add(ring); W.pulsers.push(ring);
  W.addObstacle(area, { x: cx, z: cz, r: PR + 0.7 });
  W.addInteract({ id: 'carousel', kind: 'carousel', area, x: CAROUSEL_STATION.x, z: CAROUSEL_STATION.z, r: 1.6, label: '🎠 꿈나라 회전목마 타기 (🗝️ 1)', data: {}, mesh: root });
  const gems = [0, 1, 2].map((k) => {
    const g = new THREE.Group(); g.visible = false; g.userData.keep = true; W.add(g);
    g.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.4), new THREE.MeshBasicMaterial({ color: ['#38e8ff', '#ff5ad8', '#ffe94a'][k] })));
    g.add(new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.09, 8, 28), new THREE.MeshBasicMaterial({ color: '#ffc93c' })));
    return g;
  });
  const built = { root, spin, horses, gems };
  place(built, 0, 0, 0);
  return built;
}
// 판을 th 만큼 돌리고, 말들을 오르락내리락
function place(built, th, t, amp) {
  built.spin.rotation.y = th;
  built.horses.forEach((h, i) => { h.position.y = 0.2 + amp * (0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.7)); });
}
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// 오르골 왈츠 (음, 박자)
const TUNE = [[784, 1], [659, 0.5], [659, 0.5], [698, 1], [587, 0.5], [587, 0.5], [523, 0.5], [587, 0.5], [659, 0.5], [698, 0.5], [784, 1], [784, 1],
  [784, 1], [659, 0.5], [659, 0.5], [698, 1], [587, 0.5], [587, 0.5], [523, 0.5], [659, 0.5], [784, 0.5], [784, 0.5], [523, 2]];

export class CarouselRide {
  // crew·waitFor·hold·onDepart·leadName 은 롤러코스터(CoasterRide)와 같다
  constructor(world, built, { mode = 'fast', onEnd = () => {}, crew = null, waitFor = 0, hold = false, onDepart = null, leadName = '' } = {}) {
    this.W = world; this.built = built; this.mode = mode; this.onEnd = onEnd;
    this.crew = crew; this.hold = hold; this.onDepart = onDepart; this.waitUntil = waitFor ? performance.now() + waitFor * 1000 : 0; this.leadName = leadName; this.seated = new Set();
    this.t = 0; this.rt = 0; this.th = 0; this.amp = 0; this.phase = 'board'; this.done = false;
    this.cam = new THREE.PerspectiveCamera(this.mode === 'fast' ? 72 : 50, 1, 0.1, 700);
    this.gems = 0; this.photo = null; this.yaw = 0; this.pitch = -0.16; this.note = 0; this.noteT = 0;
    this.wasVisible = world.player?.visible;
    const ui = this.ui = document.createElement('div'); ui.className = 'cst-ui cr-ui';
    ui.innerHTML = `<div class="cst-top"><span class="cst-title">🎠 꿈나라 회전목마 · ${mode === 'fast' ? '🐴 말 타고 보기' : '🎥 밖에서 보기'}</span><span class="cst-meter">🔄 <b class="cst-h">0</b> 바퀴</span><span class="cst-gem" hidden>💎 <b>0</b>/3</span><button type="button" class="cst-stop">⏹ 내리기</button></div>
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
    this.onMove = (e) => { if (!this.drag) return; this.yaw = Math.max(-2.6, Math.min(2.6, this.drag.yaw - (e.clientX - this.drag.x) * 0.006)); this.pitch = Math.max(-0.9, Math.min(0.6, this.drag.pitch + (e.clientY - this.drag.y) * 0.005)); ui.querySelector('.wh-hint')?.remove(); };
    this.onUp = () => { this.drag = null; };
    world.canvas.addEventListener('pointerdown', this.onDown); addEventListener('pointermove', this.onMove); addEventListener('pointerup', this.onUp);
    this.onKey = (e) => {
      if (e.key === ' ' || e.key === 'Enter') { const btn = ui.querySelector('.cst-gembtn'); if (btn) { e.preventDefault(); btn.click(); } }
      if (e.key === 'Escape') this.finish(true);
      const d = { ArrowLeft: [0.15, 0], ArrowRight: [-0.15, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key];
      if (d) { e.preventDefault(); this.yaw = Math.max(-2.6, Math.min(2.6, this.yaw + d[0])); this.pitch = Math.max(-0.9, Math.min(0.6, this.pitch + d[1])); }
    };
    addEventListener('keydown', this.onKey);
    this.caption('영차! 말 등에 올라탔어요 🐴', 1.3);
    this.tipT = setTimeout(() => { if (this.phase === 'board') this.caption(`💎 ${CAROUSEL_GEM_SPOT} 안에 보석이 나타나요! 지나갈 때 눌러요`, 2.8); }, 1400);
    beep(660, 0.08, 'triangle', 0.1); beep(880, 0.1, 'triangle', 0.1, 0.1);
  }
  showWait() {
    const n = this.crew ? this.crew.list().length : 1;
    const left = Math.max(0, Math.ceil((this.waitUntil - performance.now()) / 1000));
    const t = this.hold ? `⏱ ${this.leadName} 회전목마가 곧 출발해요!` : `⏱ 친구를 기다려요… ${left}초`;
    if (t !== this.lastWait) { this.lastWait = t; this.ui.querySelector('.cst-wait-t').textContent = t; }
    const ns = n > 1 ? `🧑‍🤝‍🧑 같이 타는 친구 ${n}명` : (this.hold ? '' : '혼자 타고 싶으면 바로 출발을 눌러요');
    if (ns !== this.lastN) { this.lastN = ns; this.ui.querySelector('.cst-wait-n').textContent = ns; if (n > (this.lastCount || 1)) beep(880, 0.08, 'triangle', 0.1); this.lastCount = n; }
  }
  depart() {
    if (this.phase !== 'board' || this.done) return;
    this.phase = 'go'; this.rt = 0; this.ui.querySelector('.cst-wait').hidden = true;
    this.caption(this.crew && this.crew.list().length > 1 ? `출발! 🎠 친구 ${this.crew.list().length}명이 같이 타요` : '출발! 🎠', 1.4);
    this.gemList = [11, 21, 31].map((t, k) => ({ t, g: this.built.gems[k], a: null, btn: null, got: false, gone: false }));
    this.onDepart?.();
  }
  myIndex() { if (!this.crew) return 0; const l = this.crew.list(); const k = l.indexOf(this.crew.me); return k < 0 ? l.length : k; }
  riders() { return this.crew ? Math.min(8, Math.max(this.crew.list().length, this.myIndex() + 1)) : 1; }
  // k번째로 탄 사람은 바깥줄 k번 말 (여럿이면 서로 떨어지게 한 칸씩 건너서)
  horseOf(k, n) { return n <= 4 ? (k * 2) % 8 : k % 8; }
  speed(rt) {
    if (this.phase === 'board' || rt <= 0) return 0;
    if (rt < RAMP) return rt / RAMP;
    if (rt < FULL) return 1;
    return Math.max(0, 1 - (rt - FULL) / (STOP - FULL));
  }
  // 말 i 의 지금 자리 (세계 좌표) · 각도 · 달리는 방향
  horseWorld(i) {
    const an = ANIMALS[i]; const A = an.a + this.th; const h = this.built.horses[i];
    return { p: new THREE.Vector3(CAROUSEL.x + Math.cos(A) * an.r, h.position.y, CAROUSEL.z - Math.sin(A) * an.r), A, head: A + Math.PI / 2 };
  }
  caption(text, dur = 1.6, big = false) { this.capEl.textContent = text; this.capEl.className = `cst-cap show${big ? ' big' : ''}`; clearTimeout(this.capT); this.capT = setTimeout(() => { this.capEl.className = 'cst-cap'; }, dur * 1000); }
  music(dt, sp) {
    if (sp <= 0.05) return;
    this.noteT -= dt * (0.6 + 0.4 * sp);
    if (this.noteT > 0) return;
    const [f, len] = TUNE[this.note % TUNE.length]; this.note += 1;
    beep(f, 0.22, 'triangle', 0.05); if (len >= 1) beep(f / 2, 0.3, 'sine', 0.035);
    this.noteT += len * 0.36;
  }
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
    const rt = this.rt; const sp = this.speed(rt);
    this.th += OMEGA * sp * dt; this.amp += ((sp > 0.3 ? 0.42 : 0) - this.amp) * Math.min(1, dt * 1.5);
    place(this.built, this.th, this.t, this.amp);
    this.hEl.textContent = Math.floor(this.th / (Math.PI * 2));
    this.music(dt, sp);
    if (this.phase === 'go') {
      if (rt > 2 && !this.said1) { this.said1 = true; this.caption('빙글빙글~ 돌아가요 🎶', 2); }
      if (rt > 7 && !this.said2) { this.said2 = true; this.caption('🐴 말이 오르락내리락!', 2.2); this.ui.querySelector('.cst-gem').hidden = false; }
      if (rt > FULL && !this.said3) { this.said3 = true; this.caption('이제 천천히 멈춰요~ 👋', 2.2); }
    }
    const n = this.riders(); const k = this.myIndex(); const me = this.horseWorld(this.horseOf(k, n));
    // 📸 내 말이 범퍼카 쪽(남쪽)을 지날 때 찍는다 (뒤가 탁 트여 있다)
    if (this.phase === 'go' && !this.photo && rt > 15 && rt < FULL && Math.abs(wrap(me.A - Math.PI / 2)) < 0.35) this.takePhoto();
    this.gemTick(rt, dt, me);
    // 카메라
    const cam = this.cam; const cv = W.canvas; const asp = cv.clientWidth / Math.max(1, cv.clientHeight);
    if (Math.abs(cam.aspect - asp) > 0.001) { cam.aspect = asp; cam.updateProjectionMatrix(); }
    const pl = W.player;
    if (this.mode === 'fast') {
      // 말 위에서 달리는 쪽을 본다 · 끌어서 둘러보기 (기둥이 한가운데를 가리지 않게 눈은 조금 바깥쪽)
      const eye = me.p.clone().add(new THREE.Vector3(-Math.cos(me.head) * 0.45 + Math.cos(me.A) * 0.3, 2.55, Math.sin(me.head) * 0.45 - Math.sin(me.A) * 0.3)); const fwd = me.head + this.yaw;
      cam.position.copy(eye); cam.up.set(0, 1, 0);
      cam.lookAt(eye.x + Math.cos(fwd) * Math.cos(this.pitch) * 10, eye.y + Math.sin(this.pitch) * 10, eye.z - Math.sin(fwd) * Math.cos(this.pitch) * 10);
      if (pl) pl.visible = false;
    } else {
      // 밖에서: 범퍼카 쪽에서 비스듬히 내려다본다 (카메라는 움직이지 않는다)
      cam.position.set(CAROUSEL.x - 3, 6.2, CAROUSEL.z - 11); cam.up.set(0, 1, 0); cam.lookAt(CAROUSEL.x, 1.8, CAROUSEL.z);
      if (pl) this.seatAv(pl, k, n, cam.position);
    }
    W.sun.position.set(CAROUSEL.x + 14, 32, CAROUSEL.z + 16); W.sun.target.position.set(CAROUSEL.x, 0, CAROUSEL.z);
    this.placeCrew(cam.position);
    W.pos.x = me.p.x; W.pos.z = me.p.z; W.h = 0;
    W.renderer.render(W.scene, cam);
  }
  seatAv(av, k, n, camPos, view = 'front') {
    const pos = this.horseWorld(this.horseOf(k, n)).p.add(new THREE.Vector3(0, 1.08, 0)); av.visible = true; av.scale.setScalar(SEAT_K); av.position.copy(pos);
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
      // 1인칭: 내 앞에서 같은 쪽으로 달리는 친구는 뒷모습
      let v = 'front';
      if (this.mode === 'fast') { const me = this.horseWorld(this.horseOf(this.myIndex(), n)); const o = this.horseWorld(this.horseOf(k, n)); if (wrap(o.A - me.A) > 0 && wrap(o.A - me.A) < 1.6) v = 'back'; }
      this.seatAv(av, k, n, camPos, v);
    });
  }
  // 💎 금빛 고리: 내 말보다 조금 앞, 판 바깥쪽에 떠 있다. 지나갈 때 누르면 쏙!
  gemTick(rt, dt, me) {
    if (!this.gemList) return;
    const host = this.ui.querySelector('.cst-gembtns');
    for (const gm of this.gemList) {
      if (gm.got || gm.gone || rt < gm.t) continue;
      if (gm.a === null) gm.a = me.A + 1.15;
      const d = wrap(gm.a - me.A);
      gm.g.visible = true; gm.g.position.set(CAROUSEL.x + Math.cos(gm.a) * (PR - 0.2), 2.9 + Math.sin(this.t * 3) * 0.1, CAROUSEL.z - Math.sin(gm.a) * (PR - 0.2));
      gm.g.rotation.y = gm.a + Math.PI / 2; gm.g.children[0].rotation.y += dt * 3;
      if (!gm.btn) {
        const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'cst-gembtn'; btn.textContent = '💎';
        btn.style.left = `${15 + Math.random() * 60}%`; btn.style.top = `${20 + Math.random() * 30}%`;
        btn.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (gm.got) return; gm.got = true; this.gems += 1; gm.g.visible = false; btn.remove(); gm.btn = null; this.ui.querySelector('.cst-gem b').textContent = this.gems; [1320, 1760, 2100].forEach((f, j) => beep(f, 0.08, 'triangle', 0.12, j * 0.06)); this.caption(this.gems === 3 ? '💎💎💎 보석을 다 찾았어요!' : '💎 금빛 고리 통과!', 1.2); });
        btn.addEventListener('click', () => btn.dispatchEvent(new Event('pointerdown')));
        host.append(btn); gm.btn = btn;
      }
      if (d < -0.45) { gm.gone = true; gm.g.visible = false; gm.btn?.remove(); gm.btn = null; }
    }
  }
  // 📸 기념사진: 판 바깥에서 내 말을 찍는다
  takePhoto() {
    const W = this.W; const pc = new THREE.PerspectiveCamera(50, 4 / 3, 0.1, 400);
    const k = this.myIndex(); const n = this.riders(); const me = this.horseWorld(this.horseOf(k, n));
    const out = new THREE.Vector3(Math.cos(me.A), 0, -Math.sin(me.A));
    pc.position.copy(me.p).addScaledVector(out, 4.2).add(new THREE.Vector3(0, 2.3, 0)); pc.lookAt(me.p.x, me.p.y + 1.5, me.p.z);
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
    setTimeout(() => this.onEnd({ early, gems: this.gems, photo: this.photo, laps: Math.floor(this.th / (Math.PI * 2)) }), early ? 0 : 900);
  }
  dispose() {
    this.done = true; removeEventListener('keydown', this.onKey); clearTimeout(this.capT); clearTimeout(this.tipT);
    this.W.canvas.removeEventListener('pointerdown', this.onDown); removeEventListener('pointermove', this.onMove); removeEventListener('pointerup', this.onUp);
    this.ui.remove();
    place(this.built, 0, 0, 0);
    for (const g of this.built.gems) g.visible = false;
    if (this.W.player) { this.W.player.visible = this.wasVisible ?? true; this.W.player.scale.setScalar(1); }
    for (const av of this.seated) av.scale.setScalar(1); this.seated.clear();
  }
}
