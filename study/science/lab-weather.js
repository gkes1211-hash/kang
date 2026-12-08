// 과학 실험실: 날씨 실험 장치 (5학년 2학기 2단원 날씨와 우리 생활에서 처음 써요)
//   psychro  : 건습구 습도계 읽고 습도표에서 습도 찾기 → 습도에 따라 달라지는 생활
//   condense : 이슬(차가운 컵) → 안개(밤의 땅 가까이) → 구름(공기를 하늘로 끌어 올리기)
//   pressure : 차가운 공기와 따뜻한 공기 무게 비교 → 고기압·저기압의 날씨
//   breeze   : 모래와 물 위의 향 연기로 보는 낮·밤 바람의 방향
// 도구는 lab.js 의 SCI.labTools 를 같이 써요.
(() => {
  'use strict';
  const { W, H, FONT, rand, clamp, esc, tween, canvasBench, label, rrect, table, draggable } = SCI.labTools;
  const kits = SCI.kits;
  const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => (o[k] ?? ''));

  // =================================================================== 건습구 습도계 + 습도표
  // L: { problems: [{ dry, wet }], table: { 건구온도: [차 0, 1, 2, ...] }, lines: { start, col, cell, wrongRow, wrongCol, wrongCell, got, slide, high, low, end } }
  kits.psychro = (L, api) => {
    api.noSide();
    const b = api.bench; b.classList.add('free');
    const rows = Object.keys(L.table).map(Number);
    const ncol = L.table[rows[0]].length;
    let pi = 0; let step = 'row';
    const thermo = (name, v, wet) => `<div class="th"><div class="tube"><i style="height:${clamp((v - 10) / 20, 0, 1) * 100}%"></i></div>${wet ? '<span class="cloth">젖은 헝겊</span>' : ''}<b>${esc(name)}</b><span class="val">${v} °C</span></div>`;
    const render = () => {
      const P = L.problems[pi];
      b.innerHTML = `<div class="ps"><div class="ps-th">${thermo('건구 온도계', P.dry)}${thermo('습구 온도계', P.wet, true)}
          <p class="ps-q">문제 ${pi + 1} / ${L.problems.length}</p></div>
        <table class="ps-tab"><thead><tr><th class="corner">건구 온도(°C) ↓<br>건구−습구 →</th>${Array.from({ length: ncol }, (_, c) => `<th class="ch-col" data-c="${c}">${c}</th>`).join('')}</tr></thead>
        <tbody>${rows.map((r) => `<tr><th class="ch-row" data-r="${r}">${r}</th>${L.table[r].map((v, c) => `<td data-r="${r}" data-c="${c}">${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    };
    const mark = () => {
      const P = L.problems[pi]; const d = P.dry - P.wet;
      b.querySelectorAll('[data-r]').forEach((el) => el.classList.toggle('on-r', step !== 'row' && +el.dataset.r === P.dry));
      b.querySelectorAll('[data-c]').forEach((el) => el.classList.toggle('on-c', (step === 'cell' || step === 'done') && +el.dataset.c === d));
    };
    b.addEventListener('click', (ev) => {
      const P = L.problems[pi]; if (!P || step === 'done' || step === 'slide') return;
      const d = P.dry - P.wet;
      const rh = ev.target.closest('.ch-row'); const ch = ev.target.closest('.ch-col'); const td = ev.target.closest('td');
      if (step === 'row' && rh) { if (+rh.dataset.r === P.dry) { step = 'col'; mark(); api.say(fill(L.lines.col, P)); } else api.say(fill(L.lines.wrongRow, P)); return; }
      if (step === 'col' && ch) { if (+ch.dataset.c === d) { step = 'cell'; mark(); api.say(L.lines.cell); } else api.say(fill(L.lines.wrongCol, { ...P, d })); return; }
      if (step === 'cell' && td) {
        if (+td.dataset.r === P.dry && +td.dataset.c === d) {
          step = 'done'; td.classList.add('hit'); mark();
          api.say(fill(L.lines.got, { h: L.table[P.dry][d] }));
          setTimeout(() => { if (!api.alive()) return; pi++; if (pi < L.problems.length) { step = 'row'; render(); api.say(L.lines.start); } else slide(); }, 2600);
        } else api.say(L.lines.wrongCell);
        return;
      }
      if (rh || ch || td) api.say(step === 'row' ? L.lines.start : step === 'col' ? fill(L.lines.col, P) : L.lines.cell);
    });
    // 습도 바꾸기: 높을 때와 낮을 때 생활
    const slide = () => {
      step = 'slide';
      let seenH = false; let seenL = false; let finished = false;
      b.innerHTML = `<div class="hm"><label class="slider big"><span>💧 습도 <b id="hm-v">50 %</b></span><input type="range" id="hm" min="10" max="95" value="50"></label>
        <div class="hm-room" id="hm-room"></div></div>`;
      const room = (h) => {
        const hi = [['👕', '빨래가 잘 안 말라요'], ['🍞', '음식에 곰팡이가 잘 생겨요'], ['😓', '몸이 끈적끈적해요'], ['🌀', '제습기를 켜거나 환기해요']];
        const lo = [['🧴', '피부와 목이 건조해요'], ['🔥', '산불이 나기 쉬워요'], ['⚡', '정전기가 잘 일어나요'], ['💦', '가습기를 켜거나 젖은 빨래를 널어요']];
        const list = h >= 70 ? hi : h <= 35 ? lo : [['😊', '습도가 알맞아 쾌적해요']];
        document.getElementById('hm-v').textContent = `${h} %`;
        document.getElementById('hm-room').innerHTML = `<div class="hm-tag ${h >= 70 ? 'hi' : h <= 35 ? 'lo' : ''}">${h >= 70 ? '습도가 높아요' : h <= 35 ? '습도가 낮아요' : '알맞아요'}</div>${list.map((x) => `<div class="hm-card"><span class="em">${x[0]}</span>${esc(x[1])}</div>`).join('')}`;
        if (h >= 75 && !seenH) { seenH = true; api.say(L.lines.high); }
        if (h <= 30 && !seenL) { seenL = true; api.say(L.lines.low); }
        if (seenH && seenL && !finished) { finished = true; setTimeout(() => { if (!api.alive()) return; api.say(L.lines.end); api.done(); }, 2600); }
      };
      const sl = document.getElementById('hm');
      sl.oninput = () => room(+sl.value);
      room(50);
      api.say(L.lines.slide);
    };
    render();
    api.say(L.lines.start);
  };

  // =================================================================== 이슬 → 안개 → 구름 (응결)
  // L: { lines: { dew, dewWait, dewDone, fogGo, fog, fogDone, cloudGo, cloud, cloudDone } }
  kits.condense = (L, api) => {
    const { c, ctx, local } = canvasBench(api.bench);
    let stage = 'dew'; let k = 0; let drops = []; let ice = false; let fogA = 0; let night = 0;
    let by = 370; let drag = false; let cloud = false; let finished = false;
    const drawDew = () => {
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, 400); table(ctx);
      ctx.fillStyle = ice ? '#cfeaff' : '#eaf6ff'; ctx.fillRect(310, 230, 140, 166);
      if (ice) { ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.strokeStyle = '#9cc9e6'; ctx.lineWidth = 2; [[330, 250], [380, 262], [355, 300]].forEach(([x, y]) => { rrect(ctx, x, y, 36, 30, 6); ctx.fill(); ctx.stroke(); }); }
      ctx.strokeStyle = '#7aa9c9'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(300, 210); ctx.lineTo(306, 398); ctx.lineTo(454, 398); ctx.lineTo(460, 210); ctx.stroke();
      for (const d of drops) { ctx.fillStyle = 'rgba(120,180,230,.75)'; ctx.beginPath(); ctx.arc(d.x, d.y, d.r * Math.min(1, k * 1.2), 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(d.x - d.r / 3, d.y - d.r / 3, d.r / 4, 0, Math.PI * 2); ctx.fill(); }
      label(ctx, ice ? '얼음물이 담긴 컵' : '빈 컵', 380, 425, '#1f3a3a', 15);
      if (ice) label(ctx, '컵 바깥쪽에 물방울이 맺혀요', 380, 180, '#2d5d7b', 16);
    };
    const drawFog = () => {
      const g = ctx.createLinearGradient(0, 0, 0, 300); const n = night;
      g.addColorStop(0, n > 0.5 ? '#1c2b4a' : '#9fc7ef'); g.addColorStop(1, n > 0.5 ? '#3d5378' : '#e3f0fb'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 300);
      ctx.fillStyle = '#6d8f5a'; ctx.fillRect(0, 300, W, 140);
      ctx.fillStyle = '#4f8fc8'; ctx.beginPath(); ctx.ellipse(470, 350, 200, 40, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3e5a2e'; [[90, 300], [160, 300], [650, 300]].forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(x - 30, y); ctx.lineTo(x, y - 80); ctx.lineTo(x + 30, y); ctx.fill(); });
      const fg = ctx.createLinearGradient(0, 230, 0, 400); fg.addColorStop(0, 'rgba(240,244,248,0)'); fg.addColorStop(0.4, `rgba(240,244,248,${fogA * 0.85})`); fg.addColorStop(1, `rgba(240,244,248,${fogA * 0.95})`);
      ctx.fillStyle = fg; ctx.fillRect(0, 230, W, 170);
      label(ctx, `땅 가까운 공기 ${(15 - night * 10).toFixed(0)} °C`, 600, 40, '#1f3a3a', 16);
      if (fogA > 0.5) label(ctx, '땅 가까이에 안개가 생겼어요', 380, 270, '#2d5d7b', 17);
    };
    const drawCloud = () => {
      const g = ctx.createLinearGradient(0, 0, 0, 400); g.addColorStop(0, '#5b9bd5'); g.addColorStop(1, '#dff1ff'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 400);
      ctx.fillStyle = '#7cb35b'; ctx.fillRect(0, 380, W, 60);
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.setLineDash([6, 6]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(60, 150); ctx.lineTo(700, 150); ctx.stroke(); ctx.setLineDash([]);
      label(ctx, '이 높이부터 수증기가 응결해요', 560, 136, '#1f3a3a', 14);
      const temp = 20 - ((380 - by) / 230) * 15;
      if (cloud) { ctx.fillStyle = '#ffffff'; [[-40, 6, 34], [0, -12, 44], [42, 4, 34], [0, 18, 30]].forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(380 + dx, by + dy, r, 0, Math.PI * 2); ctx.fill(); }); label(ctx, '구름!', 380, by + 66, '#1f3a3a', 18); }
      else {
        ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(380, by, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#4a90d9'; for (let i = 0; i < 12; i++) { const a = i * 2.1; ctx.beginPath(); ctx.arc(380 + Math.cos(a) * (12 + (i % 3) * 9), by + Math.sin(a) * (12 + (i % 3) * 9), 3, 0, Math.PI * 2); ctx.fill(); }
        label(ctx, '수증기를 품은 공기', 380, by + 60, '#1f3a3a', 14);
        if (!drag) label(ctx, '👆 잡고 위로 끌어 올려요', 380, by - 62, '#0a6a62', 15);
      }
      label(ctx, `공기 온도 ${temp.toFixed(0)} °C`, 120, by, '#1f3a3a', 16);
    };
    const tick = () => {
      if (!api.alive()) return;
      ctx.clearRect(0, 0, W, H);
      if (stage === 'dew') drawDew(); else if (stage === 'fog') drawFog(); else drawCloud();
      requestAnimationFrame(tick);
    };
    const next = (btn, line, fn) => api.btn(btn, () => { api.clearBtns(); fn(); api.say(line); });
    api.say(L.lines.dew);
    next('🧊 컵에 얼음물 붓기', L.lines.dewWait, async () => {
      ice = true;
      // 물방울은 컵 바깥 벽에 맺혀요 (왼쪽·오른쪽 벽 바깥쪽)
      drops = Array.from({ length: 36 }, (_, i) => { const y = rand(222, 390); const t = (y - 210) / 188; return { x: (i % 2 ? 462 - t * 6 : 298 + t * 6) + (i % 2 ? rand(0, 6) : -rand(0, 6)), y, r: rand(3, 6) }; });
      await tween(3000, (f) => { k = f; });
      if (!api.alive()) return;
      api.say(L.lines.dewDone);
      setTimeout(() => {
        if (!api.alive()) return;
        api.say(L.lines.fogGo);
        next('🌙 밤이 되어 공기가 식으면', L.lines.fog, async () => {
          stage = 'fog';
          await tween(3500, (f) => { night = f; fogA = clamp((f - 0.3) / 0.7, 0, 1); });
          if (!api.alive()) return;
          api.say(L.lines.fogDone);
          setTimeout(() => { if (!api.alive()) return; api.say(L.lines.cloudGo); next('☁️ 하늘로 가 보기', L.lines.cloud, () => { stage = 'cloud'; }); }, 2600);
        });
      }, 2400);
    });
    draggable(c, {
      start: (ev) => { if (stage !== 'cloud' || cloud) return false; const p = local(ev); if (Math.hypot(p.x - 380, p.y - by) > 60) return false; drag = true; return true; },
      move: (ev) => {
        const p = local(ev); by = clamp(p.y, 120, 370);
        if (by < 150 && !cloud) { cloud = true; drag = false; if (!finished) { finished = true; api.say(L.lines.cloudDone); api.done(); } }
      },
      end: () => { drag = false; },
    });
    c.style.cursor = 'grab';
    api.side.innerHTML = `<div class="card"><b>💧 응결이란?</b><p class="tip">공기 속 수증기가 차가워지면 작은 물방울로 변해요. 어디서 생기느냐에 따라 이름이 달라요.</p></div>
      <div class="card"><b>📋 순서</b><div class="order"><span>① 이슬</span><span>② 안개</span><span>③ 구름</span></div></div>`;
    requestAnimationFrame(tick);
  };

  // =================================================================== 공기의 무게 → 고기압 · 저기압
  // L: { lines: { start, s1done, mapGo, map, high, low, end } }
  kits.pressure = (L, api) => {
    const { c, ctx, local } = canvasBench(api.bench);
    let stage = 'scale'; let cooled = 0; let tilt = 0; let seenH = false; let seenL = false; let pick = ''; let finished = false;
    const box = (cx, n, cold) => Array.from({ length: n }, () => ({ x: cx + rand(-60, 60), y: rand(160, 260), vx: rand(-1, 1) * (cold ? 0.6 : 1.8), vy: rand(-1, 1) * (cold ? 0.6 : 1.8), cx }));
    let left = box(230, 26, false); let right = box(530, 26, false);
    const drawScale = () => {
      table(ctx);
      ctx.fillStyle = '#8d6e63'; ctx.fillRect(374, 270, 12, 130); ctx.beginPath(); ctx.moveTo(340, 400); ctx.lineTo(420, 400); ctx.lineTo(380, 360); ctx.fill();
      ctx.save(); ctx.translate(380, 270); ctx.rotate(tilt);
      ctx.fillStyle = '#6d4c41'; ctx.fillRect(-230, -5, 460, 10);
      [[-150, left, cooled > 0.5 ? '#4fa3e0' : '#aaa', cooled > 0.5 ? '차가운 공기' : '공기'], [150, right, cooled > 0.5 ? '#e0603a' : '#aaa', cooled > 0.5 ? '따뜻한 공기' : '공기']].forEach(([dx, ps, col, name]) => {
        ctx.strokeStyle = '#90a4ae'; ctx.lineWidth = 3; ctx.strokeRect(dx - 75, -130, 150, 120);
        ctx.fillStyle = col; ps.forEach((p) => { ctx.beginPath(); ctx.arc(dx + (p.x - p.cx), p.y - 280, 5, 0, Math.PI * 2); ctx.fill(); });
        label(ctx, name, dx, -146, col === '#aaa' ? '#1f3a3a' : col, 16);
      });
      ctx.restore();
      if (cooled > 0.9) label(ctx, '차가운 공기 쪽이 내려갔어요 → 더 무거워요', 380, 40, '#0a6a62', 17);
    };
    const drawMap = () => {
      const now = performance.now() / 1000;
      // 왼쪽 고기압: 맑음, 공기가 내려와요 / 오른쪽 저기압: 공기가 올라가 구름·비
      ctx.fillStyle = '#bfe6ff'; ctx.fillRect(0, 0, W / 2, 400); ctx.fillStyle = '#9aa8b5'; ctx.fillRect(W / 2, 0, W / 2, 400);
      ctx.fillStyle = '#7cb35b'; ctx.fillRect(0, 380, W, 60);
      ctx.fillStyle = '#ffcc00'; ctx.beginPath(); ctx.arc(110, 80, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#eceff1'; [[520, 90, 40], [570, 78, 50], [625, 92, 40], [580, 110, 36]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); });
      ctx.strokeStyle = '#3d7fc4'; ctx.lineWidth = 2; for (let i = 0; i < 14; i++) { const x = 500 + (i * 37) % 160; const y = 150 + ((now * 160 + i * 53) % 220); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 12); ctx.stroke(); }
      const arrow = (x, y, up) => { ctx.strokeStyle = up ? '#c0392b' : '#1565c0'; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 5; const y1 = up ? y + 40 : y - 40; const y2 = up ? y - 40 : y + 40; ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 10, y2 + (up ? 12 : -12)); ctx.lineTo(x, y2); ctx.lineTo(x + 10, y2 + (up ? 12 : -12)); ctx.fill(); };
      const off = (now * 30) % 30;
      [140, 230, 320].forEach((x) => arrow(x, 230 + off, false));
      [480, 570, 660].forEach((x) => arrow(x, 260 - off, true));
      label(ctx, 'H 고기압', 230, 150, '#1565c0', 26); label(ctx, 'L 저기압', 570, 150, '#c0392b', 26);
      label(ctx, pick === 'H' ? '공기가 내려와 구름이 잘 안 생겨요 → 맑음' : '👆 눌러서 가 보기', 190, 360, '#1f3a3a', 15);
      label(ctx, pick === 'L' ? '공기가 올라가며 구름이 생겨요 → 흐리고 비' : '👆 눌러서 가 보기', 570, 360, '#1f3a3a', 15);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, 380); ctx.stroke();
    };
    const tick = () => {
      if (!api.alive()) return;
      ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, 400);
      if (stage === 'scale') {
        [left, right].forEach((ps) => ps.forEach((p) => { p.x += p.vx; p.y += p.vy; if (Math.abs(p.x - p.cx) > 68) p.vx *= -1; if (p.y < 156 || p.y > 264) p.vy *= -1; }));
        tilt = -0.12 * cooled;
        drawScale();
      } else drawMap();
      requestAnimationFrame(tick);
    };
    api.say(L.lines.start);
    api.btn('🌡️ 왼쪽은 차갑게, 오른쪽은 따뜻하게', async () => {
      api.clearBtns();
      left = box(230, 40, true); right = box(530, 18, false);
      await tween(2200, (f) => { cooled = f; });
      if (!api.alive()) return;
      api.say(L.lines.s1done);
      setTimeout(() => { if (!api.alive()) return; api.say(L.lines.mapGo); api.btn('🗺️ 날씨 지도 보기', () => { api.clearBtns(); stage = 'map'; api.say(L.lines.map); }); }, 2600);
    });
    c.addEventListener('click', (ev) => {
      if (stage !== 'map') return;
      const p = local(ev);
      pick = p.x < W / 2 ? 'H' : 'L';
      if (pick === 'H') { seenH = true; api.say(L.lines.high); } else { seenL = true; api.say(L.lines.low); }
      if (seenH && seenL && !finished) { finished = true; setTimeout(() => { if (!api.alive()) return; api.say(L.lines.end); api.done(); }, 2800); }
    });
    c.style.cursor = 'pointer';
    api.side.innerHTML = `<div class="card"><b>⚖️ 공기도 무게가 있어요</b><p class="tip">같은 크기의 통이라면, 차가운 공기가 따뜻한 공기보다 무거워요. 공기가 누르는 힘을 기압이라고 해요.</p></div>
      <div class="card"><b>📋 순서</b><div class="order"><span>① 공기 무게</span><span>② 날씨 지도</span></div></div>`;
    requestAnimationFrame(tick);
  };

  // =================================================================== 모래와 물: 낮·밤 바람의 방향
  // L: { lines: { start, day, dayDone, nightGo, night, end } }
  kits.breeze = (L, api) => {
    const { c, ctx, local } = canvasBench(api.bench);
    const R = { x: 100, y: 70, w: 560, h: 250 };
    let lamp = false; let mode = 'none'; let sand = 20; let water = 20; let dir = 0; let ps = []; let last = performance.now(); let tEmit = 0; let finished = false; let phaseT = 0;
    const vel = (x, y) => {
      const X = clamp((x - R.x) / R.w, 0, 1); const Y = clamp((y - R.y) / R.h, 0, 1); const k = 70 / (Math.PI / R.w);
      return [dir * Math.sin(Math.PI * X) * Math.cos(Math.PI * Y) * (Math.PI / R.h) * k, -dir * Math.cos(Math.PI * X) * Math.sin(Math.PI * Y) * (Math.PI / R.w) * k];
    };
    const draw = (now) => {
      ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); table(ctx);
      // 수조
      ctx.fillStyle = 'rgba(230,244,255,.6)'; ctx.fillRect(R.x, R.y, R.w, R.h + 70);
      ctx.fillStyle = '#e2c07a'; ctx.fillRect(R.x, R.y + R.h, R.w / 2, 70);
      ctx.fillStyle = '#5ba3e0'; ctx.fillRect(R.x + R.w / 2, R.y + R.h + 6, R.w / 2, 64);
      ctx.strokeStyle = '#7aa9c9'; ctx.lineWidth = 4; ctx.strokeRect(R.x, R.y, R.w, R.h + 70);
      label(ctx, `모래 ${sand.toFixed(0)} °C`, R.x + R.w / 4, R.y + R.h + 36, '#6d4c41', 17);
      label(ctx, `물 ${water.toFixed(0)} °C`, R.x + (R.w * 3) / 4, R.y + R.h + 36, '#0d47a1', 17);
      // 전등
      ctx.fillStyle = '#555'; ctx.fillRect(376, 0, 8, 26); ctx.fillStyle = '#7a8a92'; ctx.beginPath(); ctx.moveTo(340, 26); ctx.lineTo(420, 26); ctx.lineTo(404, 52); ctx.lineTo(356, 52); ctx.closePath(); ctx.fill();
      ctx.fillStyle = lamp ? '#ffd84a' : '#ddd'; ctx.beginPath(); ctx.arc(380, 56, 12, 0, Math.PI * 2); ctx.fill();
      if (lamp) { ctx.fillStyle = 'rgba(255,220,80,.12)'; ctx.beginPath(); ctx.moveTo(380, 56); ctx.lineTo(R.x, R.y + R.h); ctx.lineTo(R.x + R.w, R.y + R.h); ctx.closePath(); ctx.fill(); }
      // 기압
      if (dir) {
        const hiSand = dir < 0;
        label(ctx, hiSand ? 'H 고기압 (차가워요)' : 'L 저기압 (따뜻해요)', R.x + R.w / 4, R.y + 22, hiSand ? '#1565c0' : '#c0392b', 16);
        label(ctx, hiSand ? 'L 저기압 (따뜻해요)' : 'H 고기압 (차가워요)', R.x + (R.w * 3) / 4, R.y + 22, hiSand ? '#c0392b' : '#1565c0', 16);
        const ay = R.y + R.h - 12; const toLeft = dir > 0;
        ctx.strokeStyle = '#0f8f84'; ctx.fillStyle = '#0f8f84'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(toLeft ? 470 : 290, ay); ctx.lineTo(toLeft ? 290 : 470, ay); ctx.stroke();
        ctx.beginPath(); const tx = toLeft ? 290 : 470; ctx.moveTo(tx, ay); ctx.lineTo(tx + (toLeft ? 16 : -16), ay - 10); ctx.lineTo(tx + (toLeft ? 16 : -16), ay + 10); ctx.fill();
        label(ctx, toLeft ? '아래쪽 바람: 물 → 모래' : '아래쪽 바람: 모래 → 물', 380, 422, '#0a6a62', 17);
      }
      // 향 연기
      ctx.save(); ctx.beginPath(); ctx.rect(R.x, R.y, R.w, R.h); ctx.clip();
      for (const p of ps) { ctx.strokeStyle = 'rgba(110,110,110,.35)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); p.trail.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = '#6d4c41'; ctx.fillRect(378, R.y + R.h - 40, 4, 40); ctx.fillStyle = '#ff7043'; ctx.beginPath(); ctx.arc(380, R.y + R.h - 42, 4, 0, Math.PI * 2); ctx.fill();
      label(ctx, '향', 400, R.y + R.h - 34, '#6d4c41', 13);
    };
    const tick = (now) => {
      if (!api.alive()) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (mode === 'day') { sand = Math.min(36, sand + dt * 4); water = Math.min(24, water + dt * 1); }
      if (mode === 'night') { sand = Math.max(14, sand - dt * 4); water = Math.max(20, water - dt * 0.8); }
      dir = sand - water > 1.5 ? 1 : water - sand > 1.5 ? -1 : 0;
      tEmit += dt; if (mode !== 'none' && tEmit > 0.15) { tEmit = 0; ps.push({ x: 380 + rand(-3, 3), y: R.y + R.h - 46, trail: [] }); if (ps.length > 90) ps.shift(); }
      for (const p of ps) {
        let [vx, vy] = vel(p.x, p.y); if (!dir) { vx = 0; vy = -25; }
        p.x = clamp(p.x + (vx + rand(-10, 10)) * dt, R.x + 4, R.x + R.w - 4); p.y = clamp(p.y + (vy + rand(-10, 10)) * dt, R.y + 4, R.y + R.h - 4);
        p.trail.push([p.x, p.y]); if (p.trail.length > 70) p.trail.shift();
      }
      if (mode !== 'none') phaseT += dt;
      if (mode === 'day' && phaseT > 7 && !dayTold) { dayTold = true; api.say(L.lines.dayDone); setTimeout(() => { if (!api.alive()) return; api.say(L.lines.nightGo); api.btn('🌙 전등 끄기 (밤)', () => { api.clearBtns(); lamp = false; mode = 'night'; phaseT = 0; ps = []; api.say(L.lines.night); }); }, 2400); }
      if (mode === 'night' && phaseT > 9 && !finished) { finished = true; api.say(L.lines.end); api.done(); }
      draw(now);
      requestAnimationFrame(tick);
    };
    let dayTold = false;
    c.addEventListener('click', (ev) => { const p = local(ev); if (p.x > R.x && p.x < R.x + R.w && p.y > R.y && p.y < R.y + R.h) ps.push({ x: p.x, y: p.y, trail: [] }); });
    api.side.innerHTML = `<div class="card"><b>🔬 실험 장치</b><p class="tip">수조 한쪽엔 모래(육지), 다른 쪽엔 물(바다)이 있어요. 가운데 향 연기가 바람의 방향을 보여 줘요.</p></div>
      <div class="card"><b>📋 순서</b><div class="order"><span>① 낮 (전등 켜기)</span><span>② 밤 (전등 끄기)</span></div></div>`;
    api.say(L.lines.start);
    api.btn('💡 전등 켜기 (낮)', () => { api.clearBtns(); lamp = true; mode = 'day'; phaseT = 0; api.say(L.lines.day); });
    requestAnimationFrame(tick);
  };
})();
