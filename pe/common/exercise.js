// 운동 횟수 세기: 스쿼트·팔 벌려 뛰기·제자리 무릎 들기.
// 체력왕 운동 카운터(pe/fitness)와 꼬마 탐험대 공원의 몸 움직이기 문제(study/kkoma-park)가 같이 쓴다.
// 한 곳만 고치면 두 앱이 함께 바뀐다.
//
// 쓰는 법:
//   const rc = new RepCounter('squat', { onPop: () => sfx.pop() });
//   매 장면마다 rc.update(몸 점(화면 픽셀), 지난 장면 뒤 초) → 한 번 다 했으면 'rep', 아니면 null
//   rc.depth: 지금 동작을 얼마나 했나 (0~1, 1 이면 한 번으로 셀 만큼)
//   rc.tip: 지금 보여 줄 안내 (덜 했을 때는 "조금 더 깊이 앉아요!" 같은 알림이 잠깐 먼저 나온다)
//   rc.S: 몸통 길이(픽셀). 화면에 무언가를 몸 크기에 맞춰 그릴 때 쓴다
//
// 모든 기준은 몸 크기(몸통 길이·어깨 너비)에 대한 비율이라, 멀리 서든 가까이 서든 같다.
// 서 있을 때의 모습을 기억해 두고 얼마나 달라졌는지 보므로, 아이마다 몸이 달라도 맞춰진다.
import { torso } from './camera.js';

const c01 = (v) => Math.max(0, Math.min(1, v));
const HINT_TIME = 1.6; // 덜 했을 때 알림을 보여 주는 시간(초)

export class RepCounter {
  constructor(ex, { onPop = () => {} } = {}) {
    this.ex = ex;
    this.onPop = onPop; // "한 번으로 셀 만큼 했다"(앉았다·팔이 올라갔다) 순간에 부른다: 딸깍 소리 등
    this.S = 0;
    this.state = 'up';
    this.depth = 0;
    this.sm = {};
    this.peak = 0;
    this.guide = '';
    this.hint = '';
    this.hintT = 0;
    this.keep = {};
    this.rep = { legsSeen: false, legsMax: 0 };
  }

  get tip() { return this.hint || this.guide; }

  // 잠깐 보여 줄 알림 (덜 했을 때)
  say(text) { this.hint = text; this.hintT = HINT_TIME; }

  smooth(k, v, a = 0.5) { this.sm[k] = this.sm[k] == null ? v : this.sm[k] + (v - this.sm[k]) * a; return this.sm[k]; }

  update(pts, dt) {
    this.hintT = Math.max(0, this.hintT - dt);
    if (!this.hintT) this.hint = '';
    const s = pts && torso(pts);
    if (!s) { this.depth = 0; this.guide = '🙋 화면에 몸이 보이게 서요'; return null; }
    // 몸통 길이: 앉거나 숙이면 짧아 보이므로 가장 긴 값을 천천히 따라간다
    this.S = this.S ? Math.max(this.S * (1 - 0.05 * dt), s) : s;
    if (this.ex === 'squat') return this.squat(pts, dt);
    if (this.ex === 'knee') return this.knee(pts, dt);
    return this.jack(pts, dt);
  }

  // 스쿼트: 거리에 상관없게 '어깨 너비'를 자로 쓴다 (앉아도 어깨 너비는 거의 그대로). 서 있을 때 모습을 기억해 두고 얼마나 줄었는지 본다
  // ① 허벅지가 접힌 정도(엉덩이~무릎 높이) ② 다리 전체가 줄어든 정도(엉덩이~발목 높이) ③ 엉덩이가 내려간 정도 — 셋 중 가장 많이 된 쪽
  squat(pts, dt) {
    const seen = (i) => pts[i] && pts[i].visibility > 0.2; // 앉으면 무릎·엉덩이가 겹쳐서 덜 또렷해도 쓴다
    const sw = Math.hypot(pts[11].x - pts[12].x, pts[11].y - pts[12].y);
    if (sw < 4) { this.depth = 0; this.guide = '🙋 카메라 쪽으로 몸을 돌려 서요'; return null; }
    const W = sw; // 같은 순간의 어깨 너비로 나눠야 앞뒤로 움직여도 비율이 그대로다
    const up = this.state !== 'down';
    const still = (this.depth || 0) < 0.3; // 내려가는 중에는 기준을 낮추지 않는다 (천천히 앉아도 센다)
    const avgOf = (pairs) => {
      const v = pairs.filter(([h, k]) => seen(h) && seen(k)).map(([h, k]) => (pts[k].y - pts[h].y) / W);
      return v.length ? v.reduce((x, y) => x + y, 0) / v.length : null;
    };
    const thigh = avgOf([[23, 25], [24, 26]]);
    const leg = avgOf([[23, 27], [24, 28]]);
    const hipsSeen = seen(23) && seen(24);
    if (thigh == null && leg == null && !hipsSeen) { this.depth = 0; this.guide = '엉덩이와 무릎이 보이게 2~3걸음 뒤로 가요 🔙'; return null; }
    // 서 있는 동안: 길어지면 바로, 짧아지면 천천히 따라간다
    const learn = (k, v) => {
      if (this[k] == null) this[k] = v;
      else if (up) this[k] = v > this[k] ? this[k] + (v - this[k]) * 0.3 : (still ? this[k] - (this[k] - v) * Math.min(1, 0.4 * dt) : this[k]);
      return this[k];
    };
    let d = 0;
    if (thigh != null) { const t = this.smooth('thigh', thigh); const b0 = Math.max(0.3, learn('base', t)); d = Math.max(d, c01((b0 - t) / (b0 * 0.25))); } // 서 있을 때의 75%까지 접히면 다 앉은 것
    if (leg != null) { const l = this.smooth('leg', leg); const l0 = Math.max(0.8, learn('leg0', l)); d = Math.max(d, c01((l0 - l) / (l0 * 0.15))); } // 다리가 85%로 줄면 다 앉은 것
    if (hipsSeen) {
      const hy = this.smooth('hip', (pts[23].y + pts[24].y) / 2 / W);
      if (this.hip0 == null) this.hip0 = hy;
      else if (up) this.hip0 = hy < this.hip0 ? this.hip0 + (hy - this.hip0) * 0.3 : (still ? this.hip0 + (hy - this.hip0) * Math.min(1, 0.4 * dt) : this.hip0);
      d = Math.max(d, c01((hy - this.hip0) / 0.5)); // 엉덩이가 어깨 너비의 절반쯤 내려가면 다 앉은 것
    }
    this.depth = d;
    this.guide = this.state === 'down' ? '⬆️ 일어나요!' : '⬇️ 의자에 앉듯 엉덩이를 쭉 빼고 앉아요!';
    if (up) {
      this.peak = Math.max(this.peak, d);
      if (d >= 0.9) { this.state = 'down'; this.downT = 0; this.peak = 0; this.onPop(); }
      else if (d < 0.15) {
        if (this.peak > 0.45) this.say('조금 더 깊이 앉아요! ⬇️');
        this.peak = 0;
      }
    } else {
      this.downT += dt;
      if (d < 0.4) { this.state = 'up'; return 'rep'; }
      // 자리를 옮겨서 기준이 틀어지면 앉은 채로 멈추지 않게 다시 잰다
      if (this.downT > 5) { this.state = 'up'; this.base = this.leg0 = this.hip0 = null; }
    }
    return null;
  }

  // 제자리 무릎 들기: 서 있을 때 허벅지(엉덩이~무릎 높이 차)를 기억해 두고, 무릎이 얼마나 올라왔는지 본다
  // ① 그 다리의 허벅지가 접힌 정도 ② 반대쪽 무릎보다 얼마나 높이 올라왔는지, 둘 중 더 많이 된 쪽
  // 다리마다 따로 센다: 빨리 번갈아 달리면 한쪽이 내려오는 동안 다른 쪽이 올라와서, 두 무릎이 같이 내려와 있는 순간이 없다
  knee(pts, dt) {
    const S = this.S;
    const seen = (i) => pts[i] && pts[i].visibility > 0.3;
    if (![23, 24, 25, 26].every(seen)) { this.depth = 0; this.guide = '무릎이 보이게 조금 뒤로 가요 🔙'; return null; }
    const tl = this.smooth('tl', (pts[25].y - pts[23].y) / S);
    const tr = this.smooth('tr', (pts[26].y - pts[24].y) / S);
    // 서 있을 때 허벅지: 늘 바닥을 딛고 있는 쪽(더 긴 쪽)을 보고, 길어지면 바로·짧아지면 천천히 따라간다
    const stand = Math.max(tl, tr);
    if (this.base == null) this.base = stand;
    else this.base = stand > this.base ? this.base + (stand - this.base) * 0.3 : this.base - (this.base - stand) * 0.1 * dt;
    const base = Math.max(0.35, this.base);
    const lift = (t, other) => Math.max(c01((base - t) / (base * 0.35)), c01(other / (base * 0.35))); // 허벅지가 서 있을 때의 65% 이하로 접히면 한 번
    const lifts = [lift(tl, (pts[26].y - pts[25].y) / S), lift(tr, (pts[25].y - pts[26].y) / S)];
    this.depth = Math.max(...lifts);
    this.legs = this.legs || [{ up: false, peak: 0 }, { up: false, peak: 0 }];
    let rep = null;
    lifts.forEach((v, i) => {
      const leg = this.legs[i];
      if (!leg.up) {
        leg.peak = Math.max(leg.peak, v);
        if (v >= 1) { leg.up = true; leg.peak = 0; rep = 'rep'; }
        else if (v < 0.15) {
          if (leg.peak > 0.5) this.say('무릎을 허리 높이까지! ⬆️');
          leg.peak = 0;
        }
      } else if (v < 0.35) leg.up = false;
    });
    this.state = this.legs.some((l) => l.up) ? 'up' : 'down';
    this.guide = this.state === 'up' ? '⬇️ 발을 내리고 다른 쪽!' : '🦵 무릎을 번갈아 높이!';
    return rep;
  }

  // 팔 벌려 뛰기: 팔이 머리 위로 올라갔다 내려오면 한 번. 그 사이에 다리가 한 번 벌어졌으면 OK.
  // - 손을 들면 손목이 화면 위로 나가거나(온몸이 보이게 멀리 서니까), 빨리 움직여 흐려져 놓치기 쉽다.
  //   그래서 팔마다 손목·팔꿈치 중 더 높이 올라온 쪽으로 재고, 둘 다 방금 높이 있다가 사라졌으면 "아직 위"로 본다.
  // - 두 팔의 평균으로 재고, 손이 어깨보다 조금만 위로 가도 "위"로 친다.
  // - 다리는 발이 보일 때만, 서 있을 때보다 조금(몸통의 0.15배)이라도 넓어졌는지 본다.
  jack(pts, dt) {
    const S = this.S;
    const seen = (k) => pts[k] && pts[k].visibility > 0.3; // 빨리 움직여 흐려도 쓴다
    if (!seen(11) || !seen(12)) { this.depth = 0; this.guide = '어깨와 두 팔이 보이게 서요 🙆'; return null; }
    const shY = (pts[11].y + pts[12].y) / 2;
    const cap = (v) => Math.max(-0.5, Math.min(1.5, v)); // 1 을 넘는 값도 두었다가, 떨림을 줄인 뒤에 0~1 로 자른다
    const arm = (w, e) => {
      let v = null;
      if (seen(w)) v = cap((shY + 0.5 * S - pts[w].y) / (0.7 * S)); // 손목이 어깨보다 0.2S 위면 1
      if (seen(e)) { const ev = cap((shY + 0.3 * S - pts[e].y) / (0.5 * S)); v = v == null ? ev : Math.max(v, ev); } // 팔꿈치가 어깨보다 0.2S 위면 1
      if (v == null && (this.keep[w] ?? 0) > 0.5) v = this.keep[w]; // 방금 위에 있다가 사라짐 → 화면 위로 나간 것
      if (v != null) this.keep[w] = v;
      return v;
    };
    const both = [arm(15, 13), arm(16, 14)].filter((v) => v != null);
    if (!both.length) { this.depth = 0; this.guide = '어깨와 두 팔이 보이게 서요 🙆'; return null; }
    const arms = c01(this.smooth('arms', both.reduce((a, b) => a + b, 0) / both.length, 0.6));
    const open = this.state === 'open';
    // 다리: 서 있을 때 발 사이를 기억해 두고 얼마나 넓어졌나
    if (seen(27) && seen(28)) {
      const sp = this.smooth('spread', Math.abs(pts[27].x - pts[28].x) / S);
      if (this.legBase == null) this.legBase = sp;
      else if (!open && arms < 0.3) this.legBase = sp < this.legBase ? this.legBase + (sp - this.legBase) * 0.3 : this.legBase + (sp - this.legBase) * 0.1 * dt;
      this.rep.legsSeen = true;
      this.rep.legsMax = Math.max(this.rep.legsMax, c01((sp - this.legBase) / 0.3)); // 몸통의 0.3배만큼 넓어지면 1 (0.5면 충분)
    }
    this.depth = arms;
    this.guide = open ? '⬇️ 팔 내리고 다리 모아요!' : '🙆 팔은 위로, 다리는 옆으로!';
    if (!open) {
      this.peak = Math.max(this.peak, arms);
      if (arms >= 1) { this.state = 'open'; this.peak = 0; this.onPop(); }
      else if (arms < 0.2) {
        if (this.peak > 0.5) this.say('팔을 머리 위까지 올려요! ⬆️');
        this.peak = 0;
        this.rep = { legsSeen: false, legsMax: 0 };
      }
    } else if (arms < 0.25) {
      // 팔이 내려왔다: 다리가 보였는데 한 번도 안 벌어졌으면 세지 않고 알려 준다
      const legsOk = !this.rep.legsSeen || this.rep.legsMax >= 0.5;
      this.state = 'closed';
      this.rep = { legsSeen: false, legsMax: 0 };
      if (legsOk) return 'rep';
      this.say('다리도 옆으로 벌려요! ↔️');
    }
    return null;
  }
}
