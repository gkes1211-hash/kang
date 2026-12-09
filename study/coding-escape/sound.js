// 코딩 방탈출 · 소리
// 효과음은 파일 없이 기기에서 바로 만들어요 (부드러운 소리만). 읽어 주기는 기기의 한국어 목소리를 써요.
(function (root) {
  let ctx = null;
  const ac = () => {
    if (!ctx) { const C = root.AudioContext || root.webkitAudioContext; if (!C) return null; ctx = new C(); }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  const Sound = { on: true, rate: 0.92, pitch: 1.1 }; // 읽는 빠르기·높낮이 (앱에서 바꿔요)

  // 둥근 소리 하나 (주파수, 길이, 시작 시각)
  const tone = (f, dur, at = 0, vol = 0.18, type = 'sine', slide = 0) => {
    const a = ac(); if (!a) return;
    const t = a.currentTime + at;
    const o = a.createOscillator(); const g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  };
  // 손뼉처럼 짧은 바람 소리
  const noise = (dur, at = 0, vol = 0.25, hp = 1200) => {
    const a = ac(); if (!a) return;
    const t = a.currentTime + at;
    const buf = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    const s = a.createBufferSource(); s.buffer = buf;
    const f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
    const g = a.createGain(); g.gain.value = vol;
    s.connect(f).connect(g).connect(a.destination); s.start(t);
  };

  const fx = {
    click: () => tone(880, 0.06, 0, 0.12, 'triangle'),
    undo: () => tone(520, 0.08, 0, 0.1, 'triangle', -160),
    step: () => tone(660, 0.05, 0, 0.06, 'sine'),
    pick: () => { tone(988, 0.08, 0, 0.14); tone(1319, 0.12, 0.07, 0.12); },
    bump: () => tone(180, 0.22, 0, 0.22, 'sine', -80),
    ding: () => { tone(1047, 0.35, 0, 0.16); tone(1568, 0.5, 0.12, 0.12); },
    tada: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, i * 0.11, 0.15, 'triangle')); tone(1047, 0.9, 0.48, 0.12); },
    door: () => { tone(220, 0.8, 0, 0.12, 'triangle', 220); [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.5, 0.5 + i * 0.13, 0.12)); },
    clap: () => noise(0.12, 0, 0.35, 1500),
    drum: () => tone(110, 0.28, 0, 0.35, 'sine', -50),
    stomp: () => { tone(80, 0.25, 0, 0.35, 'sine', -30); noise(0.06, 0, 0.12, 300); },
    jump: () => tone(440, 0.18, 0, 0.12, 'sine', 440),
    put: () => tone(392, 0.12, 0, 0.14, 'triangle', 120),
  };
  // 문제 속 소리(손뼉·북·발)는 효과음을 꺼도 들려요. 들어야 풀 수 있으니까요.
  Sound.play = (name, force) => { if ((Sound.on || force) && fx[name]) { try { fx[name](); } catch (e) { /* 소리 없이 */ } } };

  // 읽어 주기: 그림 글자는 빼고 읽어요
  const EMOJI = /[\p{Extended_Pictographic}\u{FE0F}\u{20E3}]/gu;
  Sound.say = (text) => {
    try {
      const s = root.speechSynthesis; if (!s || !text) return;
      s.cancel();
      const u = new SpeechSynthesisUtterance(String(text).replace(EMOJI, '').replace(/\s+/g, ' ').trim());
      u.lang = 'ko-KR'; u.rate = Sound.rate; u.pitch = Sound.pitch;
      const v = s.getVoices().find((x) => /^ko/i.test(x.lang)); if (v) u.voice = v;
      s.speak(u);
    } catch (e) { /* 목소리 없이 */ }
  };
  Sound.hush = () => { try { root.speechSynthesis && root.speechSynthesis.cancel(); } catch (e) { /* 없음 */ } };

  root.Sound = Sound;
})(window);
