// 🎴 용어 놀이 브라우저 확인: 단원마다 카드 뒤집기 → 스스로 확인 카드 → 미니 테스트를 끝까지 해 봐요.
//
//   node study/science/tests/play-words.js               모든 단원 + 전체 섞기
//   node study/science/tests/play-words.js u3 --shots 폴더
//
// 일부러 틀리게도 골라서 힌트·보기 지우기·정답 보여 주기, '아직 카드'가 모이고 빠지는 것까지 확인해요.
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const SHOTS = opt('--shots');
const URL = `file://${path.join(__dirname, '..', 'index.html')}`;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1366, height: 660 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(`console: ${m.text()}`); });
  await p.goto(URL);
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  const shot = async (n) => { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `${n}.png`) }); };
  const expect = (ok, msg) => { if (!ok) errs.push(msg); };
  const units = await p.evaluate(() => SCI.semesters[SCI.order[0]].units.map((u) => u.id));
  const list = args.length ? args : [...units, 'all'];
  const waitCount = () => p.evaluate(() => Object.keys((JSON.parse(localStorage.getItem('science-v1') || '{}').words || {}).wait || {}).length);
  // 화면 밖으로 나간 것, 겹친 글씨가 없는지
  const layout = async (where) => {
    const bad = await p.evaluate(() => {
      const W = document.documentElement.clientWidth; const out = [];
      document.querySelectorAll('#app button, #app p, #app b').forEach((e) => { const r = e.getBoundingClientRect(); if (r.width && (r.right > W + 1 || r.left < -1)) out.push(e.textContent.slice(0, 20)); if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow !== 'visible') out.push(`잘림: ${e.textContent.slice(0, 20)}`); });
      return out;
    });
    expect(!bad.length, `[${where}] 화면 밖/잘림: ${bad.join(', ')}`);
  };

  await p.click('[data-go="words"]');
  await shot('0-words');
  await layout('고르기');

  for (const uid of list) {
    await p.click(`.wd-units [data-arg="${uid}"]`);
    // ---- 카드 뒤집기: 본 카드를 기억하며 짝 찾기 (처음엔 일부러 짝이 아닌 것도 뒤집어요)
    await p.click(`[data-go="wFlip"][data-arg="${uid}"]`);
    const seen = {}; let guard = 0;
    const faceOf = (i) => p.$eval(`.wd-flip .fc[data-i="${i}"]`, (e) => ({ k: e.classList.contains('fc-t') ? 't' : 'm', label: e.getAttribute('aria-label') }));
    const cardOf = (f) => p.evaluate((f) => { const C = SCI.semesters[SCI.order[0]].cards; return Object.keys(C).find((id) => (f.k === 't' ? C[id].name : C[id].say) === f.label); }, f);
    while (await p.$('.wd-flip .fc.back') && guard++ < 40) {
      const backs = await p.$$eval('.wd-flip .fc.back', (es) => es.map((e) => +e.dataset.i));
      // 아는 짝이 있으면 그 둘을
      const known = Object.entries(seen).filter(([i]) => backs.includes(+i));
      let pair = null;
      for (const [i, a] of known) for (const [j, c] of known) if (i !== j && a.id === c.id && a.k !== c.k) pair = [+i, +j];
      if (pair) { await p.click(`.wd-flip .fc[data-i="${pair[0]}"]`); await p.click(`.wd-flip .fc[data-i="${pair[1]}"]`); continue; }
      const first = backs.find((i) => !seen[i]) ?? backs[0];
      await p.click(`.wd-flip .fc[data-i="${first}"]`);
      const f1 = await faceOf(first); seen[first] = { k: f1.k, id: await cardOf(f1) };
      const mate = Object.entries(seen).find(([i, s]) => +i !== first && backs.includes(+i) && s.id === seen[first].id && s.k !== f1.k);
      const second = mate ? +mate[0] : backs.find((i) => i !== first && !seen[i]) ?? backs.find((i) => i !== first);
      await p.click(`.wd-flip .fc[data-i="${second}"]`);
      const f2 = await faceOf(second); seen[second] = { k: f2.k, id: await cardOf(f2) };
      if (guard === 1) await shot(`${uid}-1-flip`);
      await p.waitForTimeout(1400);
    }
    expect(await p.$eval('#wd-found', (e) => e.textContent) === '찾은 짝 4 / 4', `[${uid}] 카드 뒤집기를 끝내지 못했어요`);
    await shot(`${uid}-1-flip-end`);
    await layout(`${uid} 카드 뒤집기`);
    await p.click(`#wd-end [data-go="words"]`);

    // ---- 스스로 확인 카드: 처음 2장은 '아직', 나머지는 '알았어' (아직 카드는 끝에 한 번 더 나와요)
    await p.click(`[data-go="wSelf"][data-arg="${uid}"]`);
    let k = 0; const before = await waitCount();
    while (await p.$('#wd-turn') && k < 60) {
      await p.click('#wd-turn');
      if (k === 0) { await shot(`${uid}-2-self`); await layout(`${uid} 확인 카드`); }
      const again = (await p.$eval('.bar b', (e) => e.textContent)).includes('한 번 더');
      await p.click(k < 2 && !again ? '#wd-n' : '#wd-y');
      k++;
    }
    expect(await p.$('.wd-done'), `[${uid}] 확인 카드 끝 화면이 없어요`);
    expect(await waitCount() === before, `[${uid}] 두 번째에 '알았어' 하면 아직 카드에서 빠져야 해요`);
    await shot(`${uid}-2-self-end`);
    await p.click('.row [data-go="words"]');

    // ---- 미니 테스트: 홀수 번째 문제는 한 번 틀리고, 3번째 문제는 두 번 틀려요
    await p.click(`[data-go="wTest"][data-arg="${uid}"]`);
    const kinds = new Set(); let qn = 0;
    while (await p.$('.wd-opts') && qn < 12) {
      const type = await p.$eval('.wd-qhead .type', (e) => e.textContent); kinds.add(type);
      const bubbleText = await p.$eval('#say', (e) => e.textContent);
      expect(bubbleText.length <= 70, `[${uid}] 말풍선이 길어요: ${bubbleText}`);
      const right = await p.evaluate(() => {
        // 정답 찾기: 화면의 글로 카드 찾기
        const S = SCI.semesters[SCI.order[0]]; const C = S.cards;
        const t = document.querySelector('.wd-qhead .type').textContent; const say = document.getElementById('say').textContent;
        if (t.includes('짝')) { const name = document.querySelector('.wd-ox .pair b').textContent; const mean = document.querySelector('.wd-ox .pair p').textContent; const id = Object.keys(C).find((x) => C[x].name === name); return C[id].say === mean ? 'y' : 'n'; }
        if (t.includes('그림')) return S.pics.find((x) => x.q === say).card;
        if (t.includes('뜻 보고')) return Object.keys(C).find((x) => say === `'${C[x].say}' 이 뜻의 용어는?`);
        return Object.keys(C).find((x) => say === `'${C[x].name}'의 뜻으로 알맞은 것은?`);
      });
      expect(!!right, `[${uid}] ${qn + 1}번 문제의 정답을 찾지 못했어요`);
      const wrongs = await p.$$eval('.wd-opts .opt', (es, r) => es.filter((e) => e.dataset.o !== r && !e.disabled).map((e) => e.dataset.o), right);
      const missTimes = qn === 2 ? 2 : qn % 2 === 0 ? 1 : 0;
      for (let m = 0; m < missTimes && wrongs[m]; m++) {
        const btn = await p.$(`.wd-opts .opt[data-o="${wrongs[m]}"]:not(:disabled)`);
        if (!btn) break;
        await btn.click();
        if (m === 0 && qn === 0) await shot(`${uid}-3-hint`);
      }
      if (await p.$(`.wd-opts .opt[data-o="${right}"]:not(:disabled)`)) await p.click(`.wd-opts .opt[data-o="${right}"]`);
      if (qn === 1) { await shot(`${uid}-3-test`); await layout(`${uid} 테스트`); }
      if (type.includes('그림') && SHOTS) await shot(`${uid}-3-pic-${qn}`);
      await p.click('#wd-next');
      qn++;
    }
    expect(qn === 10, `[${uid}] 테스트가 10문제가 아니에요 (${qn})`);
    expect(kinds.size >= 3, `[${uid}] 문제 종류가 ${kinds.size}가지뿐이에요: ${[...kinds]}`);
    const score = await p.$eval('.wd-res .score b', (e) => e.textContent);
    await shot(`${uid}-4-result`);
    await layout(`${uid} 결과`);
    console.log(`${uid}: 뒤집기 ✓ · 확인 카드 ${k}번 · 테스트 ${score} (${[...kinds].join(', ')})`);
    // 결과 → 아직 카드 다시 보기 → 모두 알았어
    if (await p.$('.wd-res [data-go="wSelf"]')) {
      await p.click('.wd-res [data-go="wSelf"]');
      while (await p.$('#wd-turn')) { await p.click('#wd-turn'); await p.click('#wd-y'); }
    }
    await p.click('.row [data-go="words"]');
  }
  expect(await waitCount() === 0, `아직 카드가 ${await waitCount()}장 남았어요 (모두 '알았어' 했는데)`);
  await p.click('.bar [data-go="home"]');
  await shot('5-home');
  expect(await p.$('.grid3.five .wd-tile'), '처음 화면에 용어 놀이 칸이 없어요');
  await layout('처음 화면');
  await b.close();
  if (errs.length) { console.log(`\n✗ 문제 ${errs.length}개\n${errs.join('\n')}`); process.exit(1); }
  console.log('✓ 용어 놀이 끝까지 해 봤어요');
})();
