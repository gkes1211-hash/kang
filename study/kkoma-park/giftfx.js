// 💎 기념품 가게 물건을 3D 세상에 그린다: 캐릭터에 붙는 것(왕관·풍선·망토…)과 잠깐 나왔다 사라지는 것(발자국·하트·불꽃…)
import { THREE, part, at, box, cyl } from './toon.js';

// ---------- 작은 그림(캔버스) ----------
const TEX = new Map();
function tex(key, w, h, draw) {
  if (TEX.has(key)) return TEX.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  TEX.set(key, t); return t;
}
function starPath(x, cx, cy, R, r, n = 5, rot = -Math.PI / 2) {
  x.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = rot + (i * Math.PI) / n; const rr = i % 2 ? r : R; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  x.closePath();
}
function heartPath(x, cx, cy, s) {
  x.beginPath(); x.moveTo(cx, cy + s * 0.9);
  x.bezierCurveTo(cx - s * 1.3, cy + s * 0.1, cx - s * 0.9, cy - s * 0.9, cx, cy - s * 0.35);
  x.bezierCurveTo(cx + s * 0.9, cy - s * 0.9, cx + s * 1.3, cy + s * 0.1, cx, cy + s * 0.9);
  x.closePath();
}
const LINE = '#5a3a22';
const T = {
  star: (c = '#ffd23f') => tex(`star${c}`, 64, 64, (x) => { starPath(x, 32, 34, 28, 12); x.fillStyle = c; x.fill(); x.lineWidth = 4; x.strokeStyle = LINE; x.stroke(); }),
  sparkle: () => tex('sparkle', 64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,220,1)'); g.addColorStop(0.35, 'rgba(255,230,90,0.8)'); g.addColorStop(1, 'rgba(255,220,80,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); starPath(x, 32, 32, 30, 5, 4, 0); x.fillStyle = '#fffbe0'; x.fill(); }),
  note: (c) => tex(`note${c}`, 64, 64, (x) => { x.fillStyle = c; x.strokeStyle = LINE; x.lineWidth = 3; x.beginPath(); x.ellipse(22, 48, 12, 9, -0.4, 0, 7); x.fill(); x.stroke(); x.fillRect(31, 8, 5, 40); x.strokeRect(31, 8, 5, 40); x.beginPath(); x.moveTo(36, 8); x.quadraticCurveTo(56, 16, 50, 32); x.quadraticCurveTo(50, 20, 36, 20); x.closePath(); x.fill(); x.stroke(); }),
  heart: (c = '#ff5d8f') => tex(`heart${c}`, 64, 64, (x) => { heartPath(x, 32, 30, 24); x.fillStyle = c; x.fill(); x.lineWidth = 4; x.strokeStyle = '#fff'; x.stroke(); }),
  bubble: () => tex('bubble', 64, 64, (x) => { const g = x.createRadialGradient(26, 24, 2, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.25, 'rgba(200,240,255,0.25)'); g.addColorStop(0.85, 'rgba(180,200,255,0.25)'); g.addColorStop(1, 'rgba(255,180,255,0.9)'); x.fillStyle = g; x.beginPath(); x.arc(32, 32, 29, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,255,0.9)'; x.lineWidth = 2; x.stroke(); }),
  spark: () => tex('spark', 32, 32, (x) => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.4, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); }),
  crown: () => tex('crown', 96, 72, (x) => {
    x.beginPath(); x.moveTo(8, 62); x.lineTo(4, 16); x.lineTo(26, 36); x.lineTo(48, 6); x.lineTo(70, 36); x.lineTo(92, 16); x.lineTo(88, 62); x.closePath();
    const g = x.createLinearGradient(0, 0, 96, 72); g.addColorStop(0, '#fff3a0'); g.addColorStop(0.5, '#ffc83d'); g.addColorStop(1, '#ffa62b'); x.fillStyle = g; x.fill(); x.lineWidth = 4; x.strokeStyle = LINE; x.stroke();
    [['#38e8ff', 24, 50], ['#ff5ad8', 48, 46], ['#7a5cff', 72, 50]].forEach(([c, cx, cy]) => { x.beginPath(); x.moveTo(cx, cy - 9); x.lineTo(cx + 7, cy); x.lineTo(cx, cy + 9); x.lineTo(cx - 7, cy); x.closePath(); x.fillStyle = c; x.fill(); x.lineWidth = 2; x.stroke(); });
    [[4, 16], [48, 6], [92, 16]].forEach(([cx, cy]) => { x.beginPath(); x.arc(cx, cy, 5, 0, 7); x.fillStyle = '#fff'; x.fill(); x.stroke(); });
  }),
  cotton: () => tex('cotton', 64, 128, (x) => {
    x.fillStyle = '#f3e2c4'; x.strokeStyle = LINE; x.lineWidth = 3; x.fillRect(29, 56, 6, 68); x.strokeRect(29, 56, 6, 68);
    x.fillStyle = '#ffa8d2'; x.beginPath(); [[32, 34, 22], [16, 40, 14], [48, 40, 14], [22, 20, 14], [42, 20, 14], [32, 52, 14]].forEach(([cx, cy, r]) => { x.moveTo(cx + r, cy); x.arc(cx, cy, r, 0, 7); }); x.fill(); x.stroke();
    x.fillStyle = '#ffd4ea'; x.beginPath(); x.arc(24, 24, 7, 0, 7); x.arc(40, 34, 5, 0, 7); x.fill();
  }),
  cape: () => tex('cape', 96, 128, (x) => {
    x.beginPath(); x.moveTo(28, 4); x.lineTo(68, 4); x.quadraticCurveTo(92, 70, 92, 120); x.quadraticCurveTo(48, 108, 4, 120); x.quadraticCurveTo(4, 70, 28, 4); x.closePath();
    const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#3b3f9e'); g.addColorStop(1, '#1d1f5e'); x.fillStyle = g; x.fill(); x.lineWidth = 4; x.strokeStyle = LINE; x.stroke();
    x.save(); x.clip(); [[30, 40], [62, 30], [48, 66], [22, 88], [74, 84], [50, 100], [38, 18]].forEach(([cx, cy], i) => { starPath(x, cx, cy, i % 2 ? 6 : 4, i % 2 ? 2.5 : 1.8); x.fillStyle = i % 3 ? '#fff6b0' : '#ffffff'; x.fill(); }); x.restore();
    x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(48, 8, 6, 0, 7); x.fill(); x.lineWidth = 2; x.stroke();
  }),
  wing: (flip) => tex(`wing${flip}`, 96, 96, (x) => {
    if (flip) { x.translate(96, 0); x.scale(-1, 1); }
    x.fillStyle = '#ffffff'; x.strokeStyle = '#8fb6d8'; x.lineWidth = 3;
    for (let i = 0; i < 4; i++) { x.beginPath(); x.ellipse(52 - i * 4, 30 + i * 15, 40 - i * 6, 11, -0.35 + i * 0.1, 0, 7); x.fill(); x.stroke(); }
    x.beginPath(); x.ellipse(70, 30, 20, 22, 0, 0, 7); x.fill(); x.stroke();
  }),
  fly: (c1, c2) => tex(`fly${c1}`, 64, 64, (x) => {
    x.strokeStyle = LINE; x.lineWidth = 3;
    [[18, 22, 15, 14, c1], [46, 22, 15, 14, c1], [21, 44, 10, 10, c2], [43, 44, 10, 10, c2]].forEach(([cx, cy, rx, ry, c]) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fillStyle = c; x.fill(); x.stroke(); });
    x.fillStyle = LINE; x.fillRect(30, 14, 4, 40);
    x.fillStyle = '#fff'; [[16, 20], [48, 20]].forEach(([cx, cy]) => { x.beginPath(); x.arc(cx, cy, 4, 0, 7); x.fill(); });
  }),
  nametag: (name) => tex(`tag:${name}`, 512, 112, (x) => {
    x.font = '64px "Jua", sans-serif'; const text = `💎 ${name}`; const w = Math.min(496, x.measureText(text).width + 56);
    const l = (512 - w) / 2; x.beginPath(); x.roundRect(l, 10, w, 92, 30);
    const g = x.createLinearGradient(l, 0, l + w, 0); g.addColorStop(0, '#7a5cff'); g.addColorStop(0.5, '#c45cff'); g.addColorStop(1, '#ff5d8f');
    x.shadowColor = '#d9ccff'; x.shadowBlur = 14; x.fillStyle = g; x.fill(); x.shadowBlur = 0; x.lineWidth = 7; x.strokeStyle = '#ffffff'; x.stroke();
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 256, 59, 480);
  }),
};
function spr(t, h, opts = {}) {
  const m = new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, ...opts });
  const s = new THREE.Sprite(m); const img = t.image; s.scale.set((h * img.width) / img.height, h, 1); return s;
}
const RAINBOW = ['#ff4b4b', '#ff9f1c', '#ffe14a', '#3ccf6e', '#38a6ff', '#7a5cff'];
const NOTE_C = ['#ff5d8f', '#38a6ff', '#ffb800', '#36b37e', '#7a5cff'];

// ---------- 잠깐 나왔다 사라지는 것들 ----------
class GiftFx {
  constructor() { this.scene = null; this.list = []; }
  bind(scene) { this.scene = scene; }
  add(obj, o) {
    if (!this.scene) return;
    if (this.list.length > 140) { const old = this.list.shift(); this.scene.remove(old.obj); }
    this.scene.add(obj); this.list.push({ obj, vx: 0, vy: 0, vz: 0, g: 0, life: 1, max: 1, grow: 0, spin: 0, base: obj.scale.clone(), ...o });
  }
  spawn(kind, x, y, z, k = 0) {
    if (kind === 'sparkle') { const s = spr(T.sparkle(), 0.5); s.position.set(x + (Math.random() - 0.5) * 0.4, y + 0.15, z + (Math.random() - 0.5) * 0.4); this.add(s, { vy: 0.5, life: 1.1, max: 1.1, grow: -0.4 }); }
    else if (kind === 'note') { const s = spr(T.note(NOTE_C[k % NOTE_C.length]), 0.55); s.position.set(x, y + 0.3, z); this.add(s, { vy: 1.1, vx: (Math.random() - 0.5) * 0.6, life: 1.2, max: 1.2, wob: Math.random() * 6 }); }
    else if (kind === 'rainbow') {
      const m = new THREE.Mesh(new THREE.CircleGeometry(0.26, 18), new THREE.MeshBasicMaterial({ color: RAINBOW[k % RAINBOW.length], transparent: true, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.position.set(x, y + 0.04 + (k % 6) * 0.002, z); m.scale.set(1, 1.35, 1); this.add(m, { life: 2.2, max: 2.2, flat: true });
    } else if (kind === 'heart') { const s = spr(T.heart(k % 2 ? '#ff8fb8' : '#ff3b7f'), 0.55); s.position.set(x + (k - 1) * 0.45, y, z); this.add(s, { vy: 1.3, vx: (k - 1) * 0.3, life: 1.6, max: 1.6, grow: 0.5, delay: k * 0.12 }); }
    else if (kind === 'bubble') { const s = spr(T.bubble(), 0.35 + Math.random() * 0.3); s.position.set(x + (Math.random() - 0.5) * 0.8, y, z + (Math.random() - 0.5) * 0.8); this.add(s, { vy: 0.7, vx: (Math.random() - 0.5) * 0.4, vz: (Math.random() - 0.5) * 0.4, life: 2.4, max: 2.4, wob: Math.random() * 6, pop: true }); }
    else if (kind === 'firework') {
      const n = 22; const hue = Math.random();
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2; const b = Math.acos(Math.random() * 2 - 1); const v = 3 + Math.random() * 1.5;
        const c = new THREE.Color().setHSL((hue + (i % 3) * 0.33) % 1, 1, 0.6);
        const s = spr(T.spark(), 0.32, { color: c, blending: THREE.AdditiveBlending });
        s.position.set(x, y, z); this.add(s, { vx: Math.cos(a) * Math.sin(b) * v, vy: Math.cos(b) * v, vz: Math.sin(a) * Math.sin(b) * v, g: 3, drag: 2.2, life: 1.1, max: 1.1 });
      }
      const core = spr(T.sparkle(), 1.4, { blending: THREE.AdditiveBlending }); core.position.set(x, y, z); this.add(core, { life: 0.35, max: 0.35, grow: 2 });
    }
  }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const p = this.list[i];
      if (p.delay > 0) { p.delay -= dt; p.obj.visible = false; continue; }
      p.obj.visible = true; p.life -= dt;
      if (p.life <= 0) { this.scene.remove(p.obj); if (p.flat) { p.obj.geometry.dispose(); p.obj.material.dispose(); } else p.obj.material.dispose(); this.list.splice(i, 1); continue; }
      if (p.drag) { const f = Math.max(0, 1 - p.drag * dt); p.vx *= f; p.vy *= f; p.vz *= f; }
      p.vy -= p.g * dt;
      const w = p.wob != null ? Math.sin((p.wob += dt * 5)) * 0.4 : 0;
      p.obj.position.x += (p.vx + w) * dt; p.obj.position.y += p.vy * dt; p.obj.position.z += p.vz * dt;
      const u = p.life / p.max;
      const sc = 1 + p.grow * (1 - u); p.obj.scale.set(p.base.x * sc, p.base.y * sc, p.base.z);
      p.obj.material.opacity = p.pop ? (u > 0.08 ? 1 : u / 0.08) : Math.min(1, u * 2);
    }
  }
}
export const giftFx = new GiftFx();

// ---------- 꼬마 코스터: 같이 다니는 친구처럼 뒤를 졸졸 ----------
export function buildMiniCoaster() {
  const g = new THREE.Group(); g.userData.hop = 0;
  const car = new THREE.Group(); g.add(car);
  car.add(at(part(box(0.8, 0.36, 1.1), '#ff3b5c'), 0, 0.36, 0));
  car.add(at(part(box(0.84, 0.1, 1.14), '#ffd23f'), 0, 0.5, 0));
  car.add(at(part(box(0.7, 0.28, 0.12), '#c8102e'), 0, 0.62, -0.42));
  car.add(at(part(box(0.5, 0.12, 0.3), '#3b2414'), 0, 0.56, 0.1));
  const star = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshBasicMaterial({ map: T.star(), transparent: true, depthWrite: false }));
  star.position.set(0, 0.36, 0.56); car.add(star);
  for (const sx of [-0.42, 0.42]) for (const sz of [-0.36, 0.36]) { const w = at(part(cyl(0.13, 0.13, 0.1, 12), '#4a4a5a'), sx, 0.14, sz); w.rotation.z = Math.PI / 2; car.add(w); }
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.5, 16), new THREE.MeshBasicMaterial({ color: '#2b3a1e', transparent: true, opacity: 0.22, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.03; shadow.scale.set(1, 1.3, 1); shadow.userData.flat = true; g.add(shadow);
  return g;
}

// ---------- 캐릭터에 붙이기 ----------
// deco 묶음은 늘 카메라를 바라보게 돌린다: x = 화면 오른쪽, z = 카메라 쪽
export function attachGifts(av, gift, name, charH) {
  const u = av.userData;
  u.gift = gift || {}; u.lift = 0;
  if (!gift || !Object.keys(gift).length) return;
  const deco = new THREE.Group(); av.add(deco); u.deco = deco; const d = u.gd = {};
  if (gift.head === 'nametag' && u.label) {
    av.remove(u.label);
    const t = spr(T.nametag(name), 0.62); t.position.y = u.label.position.y; t.renderOrder = 2; av.add(t); u.label = t;
  }
  if (gift.head === 'crown') { u.lift = 0.5; d.crown = spr(T.crown(), 0.55); d.crown.position.set(0, charH + 0.12, 0.05); deco.add(d.crown); }
  if (gift.head === 'stars') { u.lift = 0.45; d.stars = [0, 1, 2].map((i) => { const s = spr(T.star(['#ffd23f', '#ffe97a', '#ffb800'][i]), 0.34); deco.add(s); return s; }); }
  if (u.lift && u.label) u.label.position.y += u.lift;
  if (gift.hold === 'cotton') { d.cotton = spr(T.cotton(), 1.1); d.cotton.center.set(0.5, -0.9); deco.add(d.cotton); }
  if (gift.hold === 'cape') { d.cape = spr(T.cape(), 1.55); d.cape.center.set(0.5, -0.14); deco.add(d.cape); }
  if (gift.hold === 'wings') { d.wings = [false, true].map((f) => { const s = spr(T.wing(f), 1.15); s.center.set(f ? 0.04 : 0.96, -0.6); deco.add(s); return s; }); }
  if (gift.follow === 'butterfly') { d.fly = spr(T.fly('#ff9ad5', '#7ad0ff'), 0.5); deco.add(d.fly); }
  if (gift.follow === 'balloons') {
    d.balloons = ['#ff4b6e', '#ffd23f', '#38a6ff'].map((c, i) => {
      const b = new THREE.Group(); const ball = at(part(new THREE.SphereGeometry(0.3, 16, 12), c), 0, 0, 0); ball.scale.set(1, 1.15, 1); b.add(ball);
      b.add(at(part(new THREE.ConeGeometry(0.07, 0.1, 8), c), 0, -0.36, 0));
      b.userData.home = new THREE.Vector3(0.85 + (i - 1) * 0.42, charH + 0.75 + (i === 1 ? 0.35 : 0), -0.1 - i * 0.05);
      deco.add(b); return b;
    });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(18), 3));
    d.strings = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: '#5a3a22' })); d.strings.frustumCulled = false; deco.add(d.strings);
  }
}
export function giftLift(av) { return av.userData.lift || 0; }
// 인사하면 하트 뿅뿅
export function giftEmote(av) {
  if (av.userData.gift?.fx !== 'hearts' || !av.visible) return;
  const p = av.position; for (let k = 0; k < 3; k++) giftFx.spawn('heart', p.x, p.y + 3.2 + (av.userData.lift || 0), p.z, k);
}
export function tickGifts(av, dt, t, moving, camYaw, charH) {
  const u = av.userData; const g = u.gift; if (!g) return;
  const p = av.position; const vis = av.visible;
  if (u.deco) {
    u.deco.rotation.y = camYaw - av.rotation.y;
    const back = (u.body?.userData.view || '').startsWith('back');
    const d = u.gd; const bob = u.body?.userData.sprite.position.y || 0;
    if (d.crown) { d.crown.position.y = charH + 0.12 + bob; d.crown.material.color.setHSL((t * 0.15) % 1, 0.35, 0.85 + Math.sin(t * 3) * 0.1); }
    if (d.stars) d.stars.forEach((s, i) => { const a = t * 2.2 + (i * Math.PI * 2) / 3; s.position.set(Math.cos(a) * 0.62, charH + 0.2 + bob + Math.sin(a * 2) * 0.05, Math.sin(a) * 0.62); s.material.rotation = -a; });
    if (d.cotton) { d.cotton.position.set(back ? 0.62 : -0.62, bob, 0.15); }
    if (d.cape) { d.cape.position.set(0, bob, back ? 0.3 : -0.3); d.cape.material.rotation = Math.sin(t * (moving ? 9 : 2)) * (moving ? 0.08 : 0.03); }
    if (d.wings) { const f = Math.sin(t * (moving ? 12 : 4)) * 0.18; d.wings.forEach((s, i) => { const sd = i ? 1 : -1; const k = back ? 1 : 1.35; s.position.set(sd * (back ? 0.06 : 0.12), bob, back ? 0.32 : -0.32); s.scale.set(1.03 * k * (1 - Math.abs(f) * 1.6), 1.15 * k, 1); s.center.y = back ? -0.6 : -0.35; }); }
    if (d.fly) { const a = t * 1.3; d.fly.position.set(Math.cos(a) * 1.15, 1.9 + Math.sin(t * 2.6) * 0.35, Math.sin(a) * 0.9); d.fly.scale.x = 0.5 * (0.35 + Math.abs(Math.sin(t * 14)) * 0.65); }
    if (d.balloons) {
      const pos = d.strings.geometry.attributes.position; const hand = [0.55, 1.45 + bob, 0.1];
      d.balloons.forEach((b, i) => {
        const h = b.userData.home; b.position.set(h.x + Math.sin(t * 1.4 + i * 2) * 0.08 - (moving ? 0.15 : 0), h.y + Math.sin(t * 1.9 + i) * 0.1, h.z);
        b.rotation.z = Math.sin(t * 1.4 + i * 2) * 0.12;
        pos.setXYZ(i * 2, ...hand); pos.setXYZ(i * 2 + 1, b.position.x, b.position.y - 0.4, b.position.z);
      });
      pos.needsUpdate = true;
    }
  }
  if (!vis) { u.lastX = p.x; u.lastZ = p.z; return; }
  // 발자국
  if (g.step) {
    const dd = u.lastX == null ? 0 : Math.hypot(p.x - u.lastX, p.z - u.lastZ);
    if (dd < 3 && moving && p.y < 0.1) {
      u.stepD = (u.stepD || 0) + dd;
      const gap = g.step === 'sparkle' ? 0.45 : 0.6;
      if (u.stepD > gap) {
        u.stepD = 0; u.stepN = (u.stepN || 0) + 1;
        const side = u.stepN % 2 ? 0.18 : -0.18; const rx = Math.cos(av.rotation.y) * side; const rz = -Math.sin(av.rotation.y) * side;
        giftFx.spawn(g.step, p.x + rx, p.y, p.z + rz, u.stepN);
      }
    }
  }
  u.lastX = p.x; u.lastZ = p.z;
  // 비눗방울: 가만히 서 있으면
  if (g.fx === 'bubbles') {
    u.idle = moving ? 0 : (u.idle || 0) + dt;
    if (u.idle > 1.2) { u.bubT = (u.bubT || 0) - dt; if (u.bubT <= 0) { u.bubT = 0.55 + Math.random() * 0.4; giftFx.spawn('bubble', p.x, p.y + 1.6, p.z); } }
  }
  // 점프 불꽃: 땅에서 뛰어오르면 머리 위에서 팡!
  if (g.fx === 'firework') {
    if (p.y > 0.35 && !u.air) { u.air = true; giftFx.spawn('firework', p.x, p.y + charH + 1.6, p.z); }
    else if (p.y < 0.05) u.air = false;
  }
}
