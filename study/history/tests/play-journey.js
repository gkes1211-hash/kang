// 🧭 오늘의 여정을 브라우저로 끝까지 해 봐요:
// 🧠 떠올리기 2문제 → 모험 → 📋 사건 카드 → 🧑 인물 카드 → 📅 연표 → (두 번째 모험 똑같이) → ✅ 여정 끝 확인 7문제 → 도장
//   node study/history/tests/play-journey.js            (노트북 1366×800)
//   node study/history/tests/play-journey.js --phone    (핸드폰 390×844)
//   --shots <폴더>  화면 사진 저장 · --n <횟수>  여정 몇 번 할지 (기본 3)
//   --seed-end  끝낸 모험 3편을 맨 뒤(대한민국)에서 골라, 고조선 첫 모험부터 해 봐요
'use strict';
const path = require('path');
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const phone = args.includes('--phone');
const shotDir = args.includes('--shots') ? args[args.indexOf('--shots') + 1] : null;
const seedEnd = args.includes('--seed-end');
const times = args.includes('--n') ? Number(args[args.indexOf('--n') + 1]) : 3;
const url = `file://${path.resolve(__dirname, '..', 'index.html')}`;

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1366, height: 800 }, serviceWorkers: 'block' });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(String(e)));
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const wide = [];
  let shotNo = 0;
  const shot = async (name) => {
    const over = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    if (over) wide.push(name);
    if (shotDir) { shotNo++; await p.screenshot({ path: path.join(shotDir, `${String(shotNo).padStart(3, '0')}-${name}.png`), fullPage: true }); }
  };

  // 모험마다 사건 카드: 칸마다 보기 3개(정답 + 헷갈리는 보기 2개), 정답이 보기에 겹치지 않는지
  await p.goto(url);
  const bad = await p.evaluate(() => {
    const out = [];
    for (let t = 0; t < 5; t++) H.adventures.forEach((A) => H.cardRows(A).forEach((r) => {
      if (!r.blanks.length) return;
      if (r.d.length < 2) out.push(`${A.id} ${r.k}: 헷갈리는 보기가 ${r.d.length}개`);
      if (r.d.some((d) => r.blanks.includes(d))) out.push(`${A.id} ${r.k}: 보기와 정답이 같아요`);
    }));
    return [...new Set(out)];
  });
  if (bad.length) console.log(`! 사건 카드 확인 필요 ${bad.length}개\n  ${bad.slice(0, 20).join('\n  ')}`);
  else console.log(`✓ 사건 카드: 모험 ${await p.evaluate(() => H.adventures.length)}편 모두 칸과 보기가 괜찮아요`);

  // 끝낸 모험 3편이 있는 대원으로 시작 (그래야 🧠 떠올리기가 나와요)
  await p.goto(url);
  await p.evaluate((seedEnd) => {
    const d = new Date(); const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const ids = (seedEnd ? H.adventures.slice(-3) : H.adventures.slice(0, 3)).map((a) => a.id);
    const S = { stars: 20, people: {}, stories: {}, trains: 0, best: {}, last: '', adv: {}, explorer: { name: '하늘', av: '🧒' }, line: [], kings: {}, autoRead: false };
    ids.forEach((id) => { S.adv[id] = { stars: 3, done: day, step: 0, next: '2999-01-01' }; });
    S.line = ids.map((id) => H.adventures.find((a) => a.id === id).event);
    S.journey = { day: '2000-01-01', no: 1, ids: ids.slice(0, 2), done: ids.slice(0, 2), checked: true, prev: [] };
    S.cycle = { n: 1, advs: ids.slice(0, 2), marks: [] };
    localStorage.setItem('history5-v1', JSON.stringify(S));
  }, seedEnd);

  const quiz = async (name) => {
    for (let k = 0; k < 12; k++) {
      if (!(await p.$('.quiz .choice'))) return;
      await p.waitForTimeout(40);
      if (k === 0) await shot(`${name}`);
      const qs = await p.$$('.quiz .choice:not(:disabled)');
      // 첫 문제는 일부러 첫 보기부터 눌러 봐요 (틀려도 넘어가는지)
      for (const b of qs) { await b.click(); if (await p.$('#nx')) break; }
      if (k === 0) await shot(`${name}-why`);
      await p.click('#nx');
    }
  };

  const playAdventure = async (name) => {
    for (let k = 0; k < 400; k++) {
      if (await p.$('.cf')) return;
      if (await p.$('#tonext')) { await p.click('#tonext'); continue; }
      const next = await p.$('#next'); if (next) { await next.click(); continue; }
      const pick = await p.$('.pick:not(:disabled):not(.gone)'); if (pick) { await pick.click(); await p.waitForTimeout(30); continue; }
      const run = await p.$('#run'); if (run) { await run.click(); await p.waitForTimeout(20); continue; }
      const hit = await p.$('#hit'); if (hit) { await hit.click(); await p.waitForTimeout(45); continue; }
      const a = await p.$('.mcard.a:not(:disabled):not(.done)');
      if (a) { const kk = await a.getAttribute('data-k'); await a.click(); const b = await p.$(`.mcard.b[data-k="${kk}"]`); if (b) await b.click(); await p.waitForTimeout(30); continue; }
      await p.waitForTimeout(60);
    }
    throw new Error(`${name}: 모험이 끝나지 않았어요`);
  };

  const card = async (name) => {
    await shot(`${name}-card`);
    let first = true;
    for (let k = 0; k < 30 && (await p.$('.cf-chips .chip')); k++) {
      // 처음 칸은 일부러 틀린 보기부터 (두 번째에 답이 채워지는지)
      const chips = await p.$$('.cf-chips .chip:not(:disabled)');
      if (first) {
        await chips[chips.length - 1].click(); first = false;
        await shot(`${name}-card-hint`);
        continue;
      }
      await chips[0].click();
    }
    await shot(`${name}-card-done`);
    await p.click('[data-go="flowPerson"]');
  };

  const place = async () => {
    for (let k = 0; k < 6 && !(await p.$('[data-go="flowDone"]')); k++) { const s = await p.$('button.slot:not(:disabled)'); if (!s) break; await s.click(); }
    await p.click('[data-go="flowDone"]');
  };

  for (let r = 0; r < times; r++) {
    await p.goto(url);
    await p.waitForSelector('.jr');
    if (r === 0) await shot('home');
    // 날짜를 하루씩 넘겨 새 회가 열리게
    if (r > 0) {
      await p.evaluate(() => { const S = JSON.parse(localStorage.getItem('history5-v1')); S.journey.day = '2000-01-01'; localStorage.setItem('history5-v1', JSON.stringify(S)); });
      await p.goto(url); await p.waitForSelector('.jr');
    }
    const tag = `r${r + 1}`;
    if (await p.$('.jr-go[data-go="jWarm"]')) {
      await p.click('.jr-go[data-go="jWarm"]');
      await quiz(`${tag}-warm`);
      await shot(`${tag}-warm-end`);
      await p.click('[data-go="adv"]');
    } else if (r > 0) throw new Error(`${tag}: 떠올리기가 나오지 않았어요`);
    else await p.click('.jr-go');
    for (let a = 0; a < 2; a++) {
      await playAdventure(`${tag}-adv${a + 1}`);
      await card(`${tag}-adv${a + 1}`);
      await p.waitForSelector('[data-go="flowPlace"]'); if (r === 0 && a === 0) await shot(`${tag}-person`);
      await p.click('[data-go="flowPlace"]');
      await place(); if (r === 0) await shot(`${tag}-done${a + 1}`);
      const nx = await p.$('[data-go="adv"].main'); if (a === 0) { if (!nx) throw new Error(`${tag}: 다음 모험 버튼이 없어요`); await nx.click(); }
    }
    await p.click('[data-go="jCheck"]');
    const n = await p.$$eval('.qdots i', (x) => x.length);
    if (n !== 7) throw new Error(`${tag}: 여정 끝 확인이 ${n}문제예요 (7문제)`);
    const kinds = [];
    for (let k = 0; k < 7; k++) {
      kinds.push(await p.$eval('.quiz .muted', (e) => e.textContent.split('·')[0].trim()));
      if (r === 0) await shot(`${tag}-check${k + 1}`);
      for (const b of await p.$$('.quiz .choice:not(:disabled)')) { await b.click(); if (await p.$('#nx')) break; }
      await p.click('#nx');
    }
    await p.waitForSelector('.stamp'); await p.waitForTimeout(600); // 도장 찍는 움직임이 끝나고
    await shot(`${tag}-stamp`);
    console.log(`✓ ${tag} 여정 끝 (확인 문제: ${kinds.join(' / ')})`);
  }

  await browser.close();
  if (wide.length) console.log(`✗ 화면이 옆으로 넘쳐요: ${wide.join(', ')}`);
  if (errors.length) { console.log('✗ 오류:', errors.slice(0, 5).join('\n')); process.exit(1); }
  if (wide.length) process.exit(1);
  console.log(`\n✓ 여정 ${times}번 모두 끝까지 했어요 (${phone ? '핸드폰' : '노트북'}, 오류 없음)`);
})().catch((e) => { console.error('✗', e.message); process.exit(1); });
