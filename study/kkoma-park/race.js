// 🏁 퀴즈 레이싱 경주장: 카트를 타고 3차선 도로를 달리며, 정답이 적힌 차선의 문으로 들어간다.
// 마을의 3D 화면(renderer)을 그대로 빌려 쓰고, 경주가 끝나면 돌려준다 (태블릿 그래픽 메모리를 아끼려고 화면을 새로 만들지 않는다).
import { THREE, toon, part, at, cyl, box, sph } from './toon.js';
import { drawChar, lookColor } from './chars.js';
import { makeSprite, setSprite } from './world.js';

const LANES = [-3, 0, 3];
// 학년 묶음별: 빠르기, 문제 하나를 읽고 고를 시간(초), 문 사이 장애물 수
const LEVEL = [{ v: 8.5, T: 9.5, obs: 1 }, { v: 10.5, T: 7.5, obs: 2 }, { v: 12.5, T: 6.5, obs: 2 }];
const N = 8; // 문제 수
const PASS = 5; // 이만큼 맞히면 열쇠
const WAIT = 10; // 함께하기: 출발선에서 친구를 기다리는 시간(초)

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export class Race {
  constructor(world, { questions, band, grade, look, host, sfx, beep, speak, onEnd, together = false }) {
    this.world = world; this.qs = questions; this.lv = LEVEL[band]; this.grade = grade; this.sfx = sfx; this.beep = beep; this.speak = speak; this.onEnd = onEnd;
    this.S = this.lv.v * this.lv.T; // 문 사이 거리
    this.gateZ = Array.from({ length: N }, (_, i) => -(30 + i * this.S));
    this.finishZ = this.gateZ[N - 1] - this.S * 0.45;
    this.z = 0; this.x = 0; this.lane = 1; this.speedK = 1; this.boostT = 0; this.slowT = 0; this.wob = 0;
    this.qi = -1; this.right = 0; this.wrong = 0; this.time = 0; this.state = 'count'; this.countT = 3.5; this.missed = [];
    // 함께하기: 출발선에서 친구를 기다렸다가 같이 출발한다 (순위는 매기지 않는다)
    this.together = together; this.waitT = together ? WAIT : 0; this.ghosts = new Map(); this.mates = new Set(); this.doneMates = new Set();
    if (together) this.state = 'wait';
    this.buildScene(look);
    this.buildHud(host);
    this.nextQuestion();
  }

  // ---------- 3D 장면 ----------
  buildScene(look) {
    const s = this.scene = new THREE.Scene();
    const bg = document.createElement('canvas'); bg.width = 4; bg.height = 256; const g = bg.getContext('2d'); const gd = g.createLinearGradient(0, 0, 0, 256); gd.addColorStop(0, '#6cc0ff'); gd.addColorStop(1, '#e8f8ff'); g.fillStyle = gd; g.fillRect(0, 0, 4, 256);
    const bt = new THREE.CanvasTexture(bg); bt.colorSpace = THREE.SRGBColorSpace; s.background = bt; s.fog = new THREE.Fog('#dff4ff', 45, 120);
    s.add(new THREE.HemisphereLight('#ffffff', '#a3d98a', 1.7));
    const sun = this.sun = new THREE.DirectionalLight('#fff3d6', 1.7); s.add(sun, sun.target);
    const L = -this.finishZ + 80;
    const plane = (w, h, c, x, z, y = 0.02) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon(c)); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); s.add(m); return m; };
    plane(240, L + 120, '#8fd16a', 0, -L / 2 + 20, 0);
    plane(9, L + 60, '#55596b', 0, -L / 2 + 20);
    // 차선 점선·연석: 한꺼번에 (InstancedMesh)
    const mat = new THREE.Matrix4(); const q = new THREE.Quaternion(); const one = new THREE.Vector3(1, 1, 1);
    const dash = new THREE.PlaneGeometry(0.22, 2); dash.rotateX(-Math.PI / 2);
    const nd = Math.ceil((L + 40) / 4); const dm = new THREE.InstancedMesh(dash, toon('#ffffff'), nd * 2);
    for (let i = 0; i < nd; i++) for (const [k, x] of [[0, -1.5], [1, 1.5]]) { mat.compose(new THREE.Vector3(x, 0.03, 20 - i * 4), q, one); dm.setMatrixAt(i * 2 + k, mat); }
    s.add(dm);
    const curb = new THREE.BoxGeometry(0.5, 0.15, 1.2); const nc = Math.ceil((L + 40) / 1.2);
    for (const [c, off] of [['#e8322d', 0], ['#ffffff', 1]]) {
      const cm = new THREE.InstancedMesh(curb, toon(c), Math.ceil(nc / 2) * 2); let n = 0;
      for (let i = off; i < nc; i += 2) for (const sx of [-1, 1]) { mat.compose(new THREE.Vector3(sx * 4.75, 0.07, 20 - i * 1.2), q, one); cm.setMatrixAt(n++, mat); }
      cm.count = n; s.add(cm);
    }
    // 길가 나무
    const nt = Math.ceil((L + 40) / 5); const trunk = new THREE.InstancedMesh(cyl(0.2, 0.25, 1.4, 6).translate(0, 0.7, 0), toon('#8d5a34'), nt); const top = new THREE.InstancedMesh(sph(1.3, 8, 6).translate(0, 2.3, 0), toon('#ffffff'), nt);
    const col = new THREE.Color();
    for (let i = 0; i < nt; i++) { const sx = i % 2 ? 1 : -1; const x = sx * (8 + ((i * 37) % 9)); const sc = 0.8 + ((i * 13) % 5) * 0.1; mat.compose(new THREE.Vector3(x, 0, 18 - i * 5), q, new THREE.Vector3(sc, sc, sc)); trunk.setMatrixAt(i, mat); top.setMatrixAt(i, mat); top.setColorAt(i, col.set(['#58b04a', '#4f9a3e', '#7ccf5f'][i % 3])); }
    s.add(trunk, top);
    // 출발선·결승선 (체크무늬)
    const ck = document.createElement('canvas'); ck.width = 128; ck.height = 16; const cx = ck.getContext('2d'); for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { cx.fillStyle = (i + j) % 2 ? '#1a1a1a' : '#ffffff'; cx.fillRect(i * 8, j * 8, 8, 8); }
    const ct = new THREE.CanvasTexture(ck); ct.colorSpace = THREE.SRGBColorSpace; ct.magFilter = THREE.NearestFilter;
    for (const z of [-7, this.finishZ]) {
      const ln = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.2), new THREE.MeshBasicMaterial({ map: ct })); ln.rotation.x = -Math.PI / 2; ln.position.set(0, 0.04, z); s.add(ln);
      for (const sx of [-1, 1]) s.add(at(part(box(0.4, 4.4, 0.4), '#e8322d'), sx * 5.2, 2.2, z));
      const ban = new THREE.Mesh(new THREE.BoxGeometry(10.8, 1.0, 0.3), [toon('#e8322d'), toon('#e8322d'), toon('#e8322d'), toon('#e8322d'), new THREE.MeshBasicMaterial({ map: ct }), new THREE.MeshBasicMaterial({ map: ct })]); ban.position.set(0, 4.6, z); s.add(ban);
    }
    const fin = makeSprite(['🏁 결승선'], 1.1, { size: 64, bg: '#ffd23f' }); fin.position.set(0, 5.9, this.finishZ); s.add(fin);
    // 퀴즈 문 8개 (보기는 문제가 나올 때 단다)
    const GC = ['#3c8dde', '#1dd1a1', '#ff6b8b'];
    this.gates = this.gateZ.map((z) => {
      const grp = new THREE.Group(); grp.position.z = z; s.add(grp);
      const labels = LANES.map((x, i) => {
        for (const sx of [-1.25, 1.25]) grp.add(at(part(box(0.25, 2.8, 0.25), GC[i]), x + sx, 1.4, 0));
        grp.add(at(part(box(2.8, 0.5, 0.3), GC[i]), x, 2.9, 0));
        const lb = makeSprite([' '], 1.25, { size: 72, bg: '#ffffff', border: GC[i] }); lb.position.set(x, 4.0, 0); lb.visible = false; grp.add(lb); return lb;
      });
      return { grp, labels };
    });
    // 장애물: 문과 문 사이, 한 차선씩
    this.obs = [];
    const kinds = [(x, z) => at(part(new THREE.ConeGeometry(0.4, 0.9, 10), '#ff9f43'), x, 0.45, z), (x, z) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1.1, 18), toon('#6fc7f2')); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.05, z); return m; },
      (x, z) => { const m = at(part(cyl(0.35, 0.35, 2.2, 10), '#a8743e'), x, 0.35, z); m.rotation.z = Math.PI / 2; return m; }];
    for (let i = 0; i < N; i++) {
      const z0 = i === 0 ? 8 : this.gateZ[i - 1]; const z1 = this.gateZ[i];
      for (let k = 0; k < this.lv.obs; k++) {
        const z = z0 + (z1 - z0) * (0.3 + (0.35 * (k + 0.5)) / this.lv.obs); const lane = Math.floor(Math.random() * 3);
        const m = kinds[Math.floor(Math.random() * kinds.length)](LANES[lane], z); s.add(m); this.obs.push({ z, lane, m, hit: false });
      }
    }
    // 내 카트: 윗옷 색 + 내 캐릭터 뒷모습
    const kart = this.kart = new THREE.Group(); s.add(kart);
    const c1 = lookColor(look);
    kart.add(at(part(box(1.5, 0.45, 2.3), c1), 0, 0.45, 0)); kart.add(at(part(box(1.1, 0.6, 0.18), '#ffd23f'), 0, 0.85, 0.95)); kart.add(at(part(box(1.6, 0.12, 0.5), '#2b2b3a'), 0, 0.75, -1.1));
    this.wheels = [[-0.85, 0.8], [0.85, 0.8], [-0.85, -0.8], [0.85, -0.8]].map(([x, z]) => { const w = at(part(cyl(0.34, 0.34, 0.32, 12), '#2b2b3a'), x, 0.34, z); w.rotation.z = Math.PI / 2; kart.add(w); return w; });
    const ch = drawChar(look, 'back');
    if (ch) { const t = new THREE.CanvasTexture(ch); t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, alphaTest: 0.4 })); sp.center.set(0.5, 0.45); sp.scale.set((2.2 * ch.width) / ch.height, 2.2, 1); sp.position.set(0, 1.0, 0.25); kart.add(sp); }
    this.camera = new THREE.PerspectiveCamera(55, 1, 0.3, 220);
  }

  // ---------- 화면 위 글씨·단추 ----------
  buildHud(host) {
    const h = this.hud = document.createElement('div'); h.className = 'race-hud';
    h.innerHTML = `
      <div class="rh-top"><span class="pill">🏁 퀴즈 레이싱 · ${this.grade}학년</span><span class="pill rh-stat"></span><button type="button" class="pill rh-quit">✕ 그만하기</button></div>
      <div class="rh-q"><small></small><b></b><div class="rh-bar"><i></i></div></div>
      <div class="rh-flash" hidden></div>
      <div class="rh-count"></div>
      <div class="rh-wait" hidden><b></b><span></span><button type="button" class="rh-go">🚦 바로 출발</button></div>
      <div class="rh-ans"></div>`;
    host.append(h);
    this.el = { stat: h.querySelector('.rh-stat'), cat: h.querySelector('.rh-q small'), q: h.querySelector('.rh-q b'), bar: h.querySelector('.rh-bar i'), qbox: h.querySelector('.rh-q'), flash: h.querySelector('.rh-flash'), count: h.querySelector('.rh-count'), ans: h.querySelector('.rh-ans') };
    h.querySelector('.rh-quit').addEventListener('click', () => this.finish(true));
    this.el.wait = h.querySelector('.rh-wait');
    h.querySelector('.rh-go').addEventListener('click', () => { this.waitT = 0; });
    this.onKey = (e) => {
      if (this.state === 'done') return;
      const k = e.key;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') { e.preventDefault(); e.stopPropagation(); this.steer(this.lane - 1); }
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') { e.preventDefault(); e.stopPropagation(); this.steer(this.lane + 1); }
      else if (['1', '2', '3'].includes(k)) this.steer(Number(k) - 1);
    };
    window.addEventListener('keydown', this.onKey, true);
    // 화면 왼쪽·오른쪽을 눌러도 차선을 바꾼다
    this.onTap = (e) => { if (e.target !== this.world.canvas) return; const r = this.world.canvas.getBoundingClientRect(); this.steer(this.lane + (e.clientX < r.left + r.width / 2 ? -1 : 1)); };
    this.world.canvas.addEventListener('pointerdown', this.onTap);
    this.stat();
  }
  stat() { this.el.stat.textContent = `${'❤️'.repeat(Math.max(0, 3 - this.wrong))}${'🤍'.repeat(Math.min(3, this.wrong))} · ✅ ${this.right} / ${N} · ⏱ ${Math.floor(this.time / 60)}:${String(Math.floor(this.time % 60)).padStart(2, '0')}`; }
  steer(l) { l = Math.max(0, Math.min(2, l)); if (l === this.lane) return; this.lane = l; this.beep(660, 0.05, 'square', 0.05); this.paintAns(); }
  paintAns() { [...this.el.ans.children].forEach((b, i) => b.classList.toggle('on', i === this.lane)); }

  nextQuestion() {
    this.qi += 1;
    if (this.qi >= N) { this.cur = null; this.el.qbox.classList.add('done'); this.el.cat.textContent = '🏁 마지막!'; this.el.q.textContent = '결승선까지 달려요!'; this.el.ans.innerHTML = ''; return; }
    const q = this.qs[this.qi];
    const opts = [q.a, ...q.w].sort(() => Math.random() - 0.5);
    this.cur = { ...q, opts, right: opts.indexOf(q.a), z0: this.z };
    this.el.cat.textContent = `${q.cat} · ${this.qi + 1}번째 문제`;
    this.el.q.innerHTML = `${q.pic ? `<span class="rh-pic">${q.pic}</span> ` : ''}${esc(q.q).replace(/【(.*?)】/g, '<em>$1</em>')}`;
    this.el.ans.innerHTML = opts.map((o) => `<button type="button" class="${q.big ? 'big' : ''}">${esc(o)}</button>`).join('');
    [...this.el.ans.children].forEach((b, i) => b.addEventListener('click', () => this.steer(i)));
    this.paintAns();
    const gt = this.gates[this.qi]; gt.labels.forEach((lb, i) => { setSprite(lb, [opts[i]]); const k = Math.min(1, 2.6 / lb.scale.x); lb.scale.multiplyScalar(k); lb.visible = true; });
    if (this.grade <= 2) this.speak(q.q.replace(/[【】"]/g, ' '));
  }

  // 문을 지날 때: 정답 차선이면 부스터, 아니면 쿵
  passGate() {
    const c = this.cur; const ok = this.lane === c.right;
    this.gates[this.qi].labels.forEach((lb) => { lb.visible = false; });
    if (ok) {
      this.right += 1; this.boostT = 1.3; this.sfx.good(this.right * 3);
      this.flash(`⭕ 정답! 부스터! 🚀`, 'ok', 1100);
    } else {
      this.wrong += 1; this.slowT = 1.2; this.wob = 1; this.sfx.fail();
      this.missed.push(c);
      this.flash(`❌ 정답은 "${esc(c.a)}"<small>${esc(c.ex || '')}</small>`, 'bad', 2300);
    }
    this.stat();
    // 4개를 틀리면 5개를 맞힐 수 없으니 여기서 끝
    if (this.wrong > N - PASS) { setTimeout(() => this.finish(false), 1400); this.state = 'end'; return; }
    this.nextQuestion();
  }
  flash(html, kind, ms) {
    const f = this.el.flash; f.className = `rh-flash ${kind}`; f.innerHTML = html; f.hidden = false;
    clearTimeout(this.flashT); this.flashT = setTimeout(() => { f.hidden = true; }, ms);
  }

  // 마을 tick 대신 불린다
  frame(dt) {
    const r = this.world.renderer;
    if (this.state === 'wait') {
      // 먼저 기다리던 친구가 있으면 그 친구의 남은 시간에 맞춘다 (누가 "바로 출발"을 누르면 다 같이 출발)
      for (const g of this.friends()) {
        if (g.p === 'rw' && g.tz >= 49.9) this.waitT = Math.min(this.waitT, g.tz - 50);
        if (g.p === 'rc' && g.tz > -1 && g.tz < 1 && this.mates.has(g.name)) this.waitT = Math.min(this.waitT, 0); // 같이 기다리던 친구가 막 출발했으면 나도
      }
      this.waitT -= dt;
      const names = this.friends().filter((g) => g.p === 'rw').map((g) => g.name);
      this.el.wait.hidden = false; this.hud.classList.add('waiting');
      this.el.wait.querySelector('b').textContent = `🚦 친구를 기다려요 · ${Math.max(0, Math.ceil(this.waitT))}초`;
      this.el.wait.querySelector('span').textContent = names.length ? `함께 출발: ${names.join(', ')}` : '경주장에 들어오는 친구와 같이 출발해요';
      if (this.waitT <= -0.4) { this.state = 'count'; this.el.wait.hidden = true; this.hud.classList.remove('waiting'); }
    }
    if (this.state === 'count') {
      const before = Math.ceil(this.countT); this.countT -= dt; const now = Math.ceil(this.countT);
      this.el.count.textContent = this.countT > 0.5 ? (now > 3 ? '' : String(now)) : '출발!';
      if (now !== before && now >= 1 && now <= 3) this.beep(520, 0.15, 'square', 0.1);
      if (this.countT <= 0) { this.state = 'run'; this.beep(1040, 0.3, 'square', 0.12); setTimeout(() => { this.el.count.textContent = ''; }, 500); }
    }
    if (this.state === 'run' || this.state === 'end') {
      this.time += dt;
      this.boostT = Math.max(0, this.boostT - dt); this.slowT = Math.max(0, this.slowT - dt); this.wob = Math.max(0, this.wob - dt * 1.4);
      const k = this.boostT > 0 ? 1.45 : this.slowT > 0 ? 0.45 : 1;
      this.speedK += (k - this.speedK) * Math.min(1, dt * 4);
      this.z -= this.lv.v * this.speedK * dt;
      // 남은 시간 막대
      if (this.cur) { const zg = this.gateZ[this.qi]; const t = Math.max(0, Math.min(1, (this.z - zg) / (this.cur.z0 - zg || 1))); this.el.bar.style.width = `${t * 100}%`; this.el.bar.classList.toggle('hurry', t < 0.3); }
      if (this.state === 'run' && this.cur && this.z <= this.gateZ[this.qi]) this.passGate();
      // 장애물
      for (const o of this.obs) if (!o.hit && Math.abs(o.z - this.z) < 1.1 && Math.abs(LANES[o.lane] - this.x) < 1.4) { o.hit = true; this.slowT = Math.max(this.slowT, 0.7); this.wob = 0.7; this.beep(150, 0.15, 'sawtooth', 0.08); }
      if (this.state === 'run' && this.z <= this.finishZ) { this.state = 'end'; this.finish(false); }
      if (this.time % 1 < dt) this.stat();
    }
    this.updateGhosts(dt);
    // 카트·카메라
    this.x += (LANES[this.lane] - this.x) * Math.min(1, dt * 7);
    this.kart.position.set(this.x, Math.abs(Math.sin(this.time * 18)) * 0.03 * this.speedK, this.z);
    this.kart.rotation.y = (LANES[this.lane] - this.x) * 0.12 + Math.sin(this.time * 30) * 0.12 * this.wob;
    for (const w of this.wheels) w.rotation.x -= dt * this.lv.v * this.speedK * 2.5;
    const cam = this.camera; const W = r.domElement.clientWidth || 1; const H = r.domElement.clientHeight || 1;
    if (cam.aspect !== W / H) { cam.aspect = W / H; cam.updateProjectionMatrix(); }
    const far = cam.aspect < 1 ? 1.35 : 1;
    cam.position.set(this.x * 0.5, 4.6 * far, this.z + 10.5 * far); cam.lookAt(this.x * 0.3, 1.2, this.z - 12);
    this.sun.position.set(this.x + 8, 20, this.z + 10); this.sun.target.position.set(this.x, 0, this.z - 8);
    r.render(this.scene, cam);
  }

  finish(quit) {
    if (this.state === 'done') return;
    this.state = 'done';
    const res = { quit, right: this.right, wrong: this.wrong, total: N, pass: !quit && this.right >= PASS && this.qi >= N, time: Math.round(this.time), missed: this.missed, mates: [...this.mates] };
    setTimeout(() => this.onEnd?.(res), quit ? 0 : 600);
  }
  // ---------- 함께 달리는 친구 ----------
  // 친구들이 보내 주는 자리: a = 'zone:race', p = rw(출발선에서 기다림)·rc(달리는 중)·rf(완주), x = 차선 위치, z = 길 위 자리 (기다릴 때는 50 + 남은 초)
  friends() {
    if (!this.together) return [];
    const out = [];
    for (const [id, r] of this.world.remotes) if (r.seen && r.area === 'zone:race' && /^r[wcf]$/.test(r.pose || '')) out.push({ id, r, name: r.name, p: r.pose, tx: r.tx, tz: r.tz });
    return out;
  }
  netState() {
    const p = this.state === 'wait' ? 'rw' : this.state === 'done' || this.z <= this.finishZ ? 'rf' : 'rc';
    const z = this.state === 'wait' ? 50 + Math.max(0, this.waitT) : this.state === 'count' ? 0 : this.z;
    return { x: Math.round(this.x * 100) / 100, z: Math.round(z * 100) / 100, r: 0, a: 'zone:race', y: 0, p };
  }
  ghostKart(r) {
    const g = new THREE.Group(); let look = {}; try { look = JSON.parse(r.lk || '{}'); } catch { /* 기본 모습 */ }
    const m = (c) => toon(c, { transparent: true, opacity: 0.6, depthWrite: false });
    const P = (geo, c, x, y, z) => { const o = new THREE.Mesh(geo, m(c)); o.position.set(x, y, z); g.add(o); return o; };
    P(new THREE.BoxGeometry(1.5, 0.45, 2.3), lookColor(look), 0, 0.45, 0); P(new THREE.BoxGeometry(1.1, 0.6, 0.18), '#ffd23f', 0, 0.85, 0.95);
    for (const [x, z] of [[-0.85, 0.8], [0.85, 0.8], [-0.85, -0.8], [0.85, -0.8]]) P(cyl(0.34, 0.34, 0.32, 10), '#2b2b3a', x, 0.34, z).rotation.z = Math.PI / 2;
    const ch = drawChar(look, 'back');
    if (ch) { const t = new THREE.CanvasTexture(ch); t.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, alphaTest: 0.3, transparent: true, opacity: 0.75 })); sp.center.set(0.5, 0.45); sp.scale.set((2.2 * ch.width) / ch.height, 2.2, 1); sp.position.set(0, 1.0, 0.25); g.add(sp); }
    const nm = makeSprite([r.name || '친구'], 0.6, { size: 56, bg: '#ffffff' }); nm.position.set(0, 3.1, 0); g.add(nm);
    this.scene.add(g); return g;
  }
  updateGhosts(dt) {
    const seen = new Set(); let k = 0;
    for (const f of this.friends()) {
      seen.add(f.id); this.mates.add(f.name);
      let gh = this.ghosts.get(f.id);
      if (!gh) { gh = { g: this.ghostKart(f.r), x: f.tx, z: 0 }; this.ghosts.set(f.id, gh); }
      // 출발선에서는 내 카트 뒤에 줄지어, 달릴 때는 친구의 실제 자리로
      const lined = f.p === 'rw' || f.tz > -2; const spot = [[-3, 0], [3, 0], [-3, -3.5], [3, -3.5], [0, -3.5]][k % 5]; const wantZ = lined ? spot[1] : f.tz; const wantX = lined ? spot[0] : f.tx; k += 1;
      const a = Math.min(1, dt * 8); gh.x += (wantX - gh.x) * a; gh.z = Math.abs(wantZ - gh.z) > 30 ? wantZ : gh.z + (wantZ - gh.z) * a;
      gh.g.position.set(gh.x, 0, gh.z);
      if (f.p === 'rf' && !this.doneMates.has(f.id)) { this.doneMates.add(f.id); if (this.state !== 'done') this.flash(`🎉 ${esc(f.name)} 완주!`, 'ok', 1400); }
    }
    for (const [id, gh] of this.ghosts) if (!seen.has(id)) { this.scene.remove(gh.g); this.ghosts.delete(id); }
  }
  dispose() {
    window.removeEventListener('keydown', this.onKey, true);
    this.world.canvas.removeEventListener('pointerdown', this.onTap);
    clearTimeout(this.flashT);
    this.hud.remove();
    // 도형과 글씨 그림만 지운다 (색 재질은 마을과 함께 쓰므로 남긴다)
    this.scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.isSprite) { o.material.map?.dispose(); o.material.dispose(); } });
  }
}
export const RACE_N = N; export const RACE_PASS = PASS;
