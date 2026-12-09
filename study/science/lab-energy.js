// 과학 실험실: 에너지 실험 장치 (5학년 2학기 4단원 자원과 에너지에서 처음 써요)
//   renew : 햇빛·바람으로 마을에 불 켜기 (낮·밤, 바람이 멈추면, 배터리)
// 도구는 lab.js 의 SCI.labTools 를 같이 써요.
(() => {
  'use strict';
  const { W, FONT, canvasBench, rrect } = SCI.labTools;
  // 밤하늘에서도 잘 보이게: 글자 테두리를 하늘색에 맞춰 바꿔요
  let dark = false;
  const label = (ctx, text, x, y, color, size = 16) => {
    ctx.font = `800 ${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 5; ctx.strokeStyle = dark ? 'rgba(10,20,45,.85)' : 'rgba(255,255,255,.9)'; ctx.strokeText(text, x, y);
    ctx.fillStyle = color; ctx.fillText(text, x, y);
  };
  const kits = SCI.kits;

  // L: { houses, lines: { start, m1, m1done, m2, m2done, m3, battery, end } }
  //   1) 낮, 햇빛만으로 집 켜기  2) 밤: 바람으로 켜기  3) 밤 + 바람이 멈춤 → 깜깜 → 배터리
  kits.renew = (L, api) => {
    const { ctx } = canvasBench(api.bench);
    const N = L.houses || 10;
    const NEED = 4; // 미션: 집 4채 이상
    let sun = 20; let wind = 0; let night = false; let calm = false; let battery = false;
    let stage = 1; let finished = false; let angle = 0; let last = performance.now();
    const solar = () => (night ? 0 : (sun / 100) * 6);
    const windP = () => (calm ? 0 : (wind / 100) * 6);
    const lit = () => Math.min(N, Math.floor(solar() + windP() + (battery ? 6 : 0) + 0.0001));

    const house = (x, y, on) => {
      ctx.fillStyle = '#d7ccc8'; ctx.fillRect(x, y, 56, 40);
      ctx.fillStyle = '#8d6e63'; ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x + 28, y - 24); ctx.lineTo(x + 62, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = on ? '#ffd84a' : (night ? '#37474f' : '#90a4ae');
      ctx.fillRect(x + 8, y + 10, 14, 14); ctx.fillRect(x + 34, y + 10, 14, 14);
      if (on && night) { const g = ctx.createRadialGradient(x + 28, y + 18, 4, x + 28, y + 18, 46); g.addColorStop(0, 'rgba(255,216,74,.35)'); g.addColorStop(1, 'rgba(255,216,74,0)'); ctx.fillStyle = g; ctx.fillRect(x - 20, y - 30, 100, 100); }
    };
    const draw = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; dark = night;
      angle += dt * (calm ? 0 : wind / 100) * 9;
      // 하늘과 땅
      const g = ctx.createLinearGradient(0, 0, 0, 330);
      if (night) { g.addColorStop(0, '#0d1b3d'); g.addColorStop(1, '#2c3e66'); } else { g.addColorStop(0, '#8fd3ff'); g.addColorStop(1, '#e6f6ff'); }
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, 330);
      ctx.fillStyle = night ? '#2e4a2e' : '#8bc34a'; ctx.fillRect(0, 330, W, 110);
      // 해 · 달 · 구름
      if (night) { ctx.fillStyle = '#fff6c9'; ctx.beginPath(); ctx.arc(90, 70, 26, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#0d1b3d'; ctx.beginPath(); ctx.arc(102, 62, 24, 0, Math.PI * 2); ctx.fill(); }
      else {
        const r = 18 + sun * 0.2;
        const sg = ctx.createRadialGradient(90, 70, 4, 90, 70, r * 2.2); sg.addColorStop(0, `rgba(255,214,0,${0.35 + sun / 200})`); sg.addColorStop(1, 'rgba(255,214,0,0)');
        ctx.fillStyle = sg; ctx.fillRect(0, 0, 200, 160);
        ctx.fillStyle = '#ffcc00'; ctx.beginPath(); ctx.arc(90, 70, r, 0, Math.PI * 2); ctx.fill();
        const cloud = (100 - sun) / 100;
        if (cloud > 0.15) { ctx.fillStyle = `rgba(236,239,241,${0.5 + cloud * 0.5})`; [[70, 78, 30], [100, 70, 34], [128, 82, 26]].forEach(([x, y, rr]) => { ctx.beginPath(); ctx.arc(x + cloud * 8, y, rr * cloud + 8, 0, Math.PI * 2); ctx.fill(); }); }
      }
      // 태양광 판
      ctx.fillStyle = '#455a64'; ctx.fillRect(98, 330, 6, 22);
      ctx.save(); ctx.translate(100, 318); ctx.rotate(-0.35);
      ctx.fillStyle = '#1e3a8a'; rrect(ctx, -70, -22, 140, 44, 4); ctx.fill();
      ctx.strokeStyle = '#90caf9'; ctx.lineWidth = 1.5; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 28, -22); ctx.lineTo(k * 28, 22); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(70, 0); ctx.stroke();
      ctx.restore();
      label(ctx, `태양광 ${solar().toFixed(1)}`, 100, 380, night ? '#fff' : '#1e3a8a', 15);
      // 풍력 발전기
      ctx.fillStyle = '#eceff1'; ctx.beginPath(); ctx.moveTo(276, 340); ctx.lineTo(284, 340); ctx.lineTo(282, 140); ctx.lineTo(278, 140); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.translate(280, 140); ctx.rotate(angle);
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#b0bec5'; ctx.lineWidth = 1.5;
      for (let k = 0; k < 3; k++) { ctx.rotate((Math.PI * 2) / 3); ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(78, -2); ctx.lineTo(78, 4); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = '#90a4ae'; ctx.beginPath(); ctx.arc(280, 140, 8, 0, Math.PI * 2); ctx.fill();
      if (!calm && wind > 5) { ctx.strokeStyle = night ? 'rgba(255,255,255,.5)' : 'rgba(80,130,160,.5)'; ctx.lineWidth = 3; for (let k = 0; k < 3; k++) { const y = 110 + k * 30; const off = (now / (14 - wind / 10)) % 60; ctx.beginPath(); ctx.moveTo(170 + off, y); ctx.quadraticCurveTo(190 + off, y - 8, 210 + off, y); ctx.stroke(); } }
      label(ctx, `풍력 ${windP().toFixed(1)}`, 280, 380, night ? '#fff' : '#1e3a8a', 15);
      // 전선과 마을
      ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(150, 300); ctx.lineTo(400, 300); ctx.moveTo(290, 300); ctx.lineTo(290, 330); ctx.stroke();
      const n = lit();
      for (let i = 0; i < N; i++) house(410 + (i % 5) * 66, i < 5 ? 220 : 300, i < n);
      label(ctx, `불 켜진 집 ${n} / ${N}`, 575, 40, night ? '#ffd84a' : '#0a6a62', 20);
      if (battery) { ctx.font = `34px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🔋', 370, 330); }
      if (night) label(ctx, '밤', 40, 30, '#fff', 16);
      if (calm) label(ctx, '바람이 멈췄어요', 280, 90, '#fff', 15);
    };
    const tick = (now) => { if (!api.alive()) return; draw(now); check(); requestAnimationFrame(tick); };

    const check = () => {
      const n = lit();
      if (stage === 1 && n >= NEED) { stage = 1.5; api.say(L.lines.m1done); api.btn('🌙 밤이 되면?', () => { api.clearBtns(); night = true; stage = 2; renderSide(); api.say(L.lines.m2); }); }
      if (stage === 2 && n >= NEED) { stage = 2.5; api.say(L.lines.m2done); api.btn('🍃 바람이 멈추면?', () => { api.clearBtns(); calm = true; stage = 3; renderSide(); api.say(L.lines.m3); api.btn('🔋 배터리 쓰기', () => { api.clearBtns(); battery = true; stage = 4; api.say(L.lines.battery); }); }); }
      if (stage === 4 && !finished) { finished = true; setTimeout(() => { if (!api.alive()) return; api.say(L.lines.end); api.done(); }, 2600); }
    };
    const renderSide = () => {
      api.side.innerHTML = `<div class="card"><b>🎚️ 날씨 바꾸기</b>
        <label class="slider"><span>☀️ 햇빛 ${night ? '(밤이라 없어요)' : ''}</span><input type="range" id="sl-sun" min="0" max="100" value="${sun}" ${night ? 'disabled' : ''}></label>
        <label class="slider"><span>🍃 바람 ${calm ? '(멈췄어요)' : stage < 2 ? '(밤이 되면 써요)' : ''}</span><input type="range" id="sl-wind" min="0" max="100" value="${calm ? 0 : wind}" ${calm || stage < 2 ? 'disabled' : ''}></label>
        <p class="tip">마우스로 동그라미를 잡고 오른쪽으로 끌면 세져요.</p></div>
        <div class="card"><b>🎯 미션</b><div class="order">${['① 햇빛', '② 밤에 바람', '③ 깜깜할 때'].map((t, k) => { const at = Math.floor(stage) - 1; return `<span class="${k < at ? 'ok' : k === at ? 'now' : ''}">${t}</span>`; }).join('')}</div></div>`;
      const s1 = document.getElementById('sl-sun'); const s2 = document.getElementById('sl-wind');
      if (s1) s1.oninput = () => { sun = +s1.value; };
      if (s2) s2.oninput = () => { wind = +s2.value; };
    };
    renderSide();
    api.say(L.lines.start);
    requestAnimationFrame(tick);
  };
})();
