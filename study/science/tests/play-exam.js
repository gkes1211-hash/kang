// 📝 단원평가 준비 브라우저 확인: 단원마다 핵심 정리 → 기본 연습 → 실력 연습 → 실전 연습 → 오답 노트를 실제로 해 봐요.
//
//   node study/science/tests/play-exam.js              만들어진 모든 단원
//   node study/science/tests/play-exam.js u3 --shots 폴더
//
// 일부러 틀리게도 답해서 힌트·정답 보여 주기, 오답 노트 모이기·다시 풀기까지 확인해요.
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const SHOTS = opt('--shots');
const UNITS = args;
const URL = `file://${path.join(__dirname, '..', 'index.html')}`;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1366, height: 660 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(`console: ${m.text()}`); });
  await p.goto(URL);
  const shot = async (n) => { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `${n}.png`) }); };
  const shotTypes = new Set();
  const expect = (ok, msg) => { if (!ok) errs.push(msg); };

  const find = (uid, id) => p.evaluate(({ uid, id }) => {
    const X = SCI.semesters[document.getElementById('sem') ? document.getElementById('sem').value : SCI.order[0]] || SCI.semesters[SCI.order[0]];
    const E = Object.values(SCI.semesters).map((s) => s.exam[uid]).find(Boolean);
    const m = /-note(\d+)$/.exec(id);
    if (m) return { t: 'fill', s: E.notes[+m[1]].s };
    return E.qs.find((q) => q.id === id);
  }, { uid, id });
  const clickText = async (sel, text) => { const els = await p.$$(sel); for (const e of els) { if ((await e.textContent()).replace(/^✓ /, '').trim() === text) { await e.click(); return true; } } throw new Error(`"${text}" 버튼이 없어요`); };
  const blanksOf = (s) => (s.match(/\[(.+?)\]/g) || []).map((x) => x.slice(1, -1));

  // 바르게 답하기 (test 모드면 확인 버튼까지)
  const answerRight = async (q, test) => {
    if (q.t === 'choice') await clickText('.ex-opts .opt', q.choices[0]);
    else if (q.t === 'ox') await clickText('.ex-opts .opt', q.a ? '⭕ 맞아요' : '❌ 틀려요');
    else if (q.t === 'order') { for (const it of q.items) await clickText('.ex-opts .chip:not(.used)', it); }
    else if (q.t === 'multi') { for (const o of q.options.slice(0, q.n)) await clickText('.ex-opts .opt', o); await p.click('.ex-ok'); }
    else if (q.t === 'fill') {
      const bl = blanksOf(q.s);
      const got = await p.$$eval('.blank', (bs) => bs.map((x) => (x.classList.contains('filled') ? x.textContent : null)));
      for (let k = 0; k < bl.length; k++) if (got[k] !== bl[k]) await clickText('.ex-opts .chip', bl[k]);
      if (test) await p.click('.ex-ok');
    }
  };
  // 틀리게 답하기
  const answerWrong = async (q, test) => {
    if (q.t === 'choice') await clickText('.ex-opts .opt', q.choices[1]);
    else if (q.t === 'ox') await clickText('.ex-opts .opt', q.a ? '❌ 틀려요' : '⭕ 맞아요');
    else if (q.t === 'order') { for (const it of [...q.items].reverse()) await clickText('.ex-opts .chip:not(.used)', it); }
    else if (q.t === 'multi') { await clickText('.ex-opts .opt', q.options[q.options.length - 1]); await p.click('.ex-ok'); }
    else if (q.t === 'fill') {
      const bl = blanksOf(q.s);
      const chips = await p.$$eval('.ex-opts .chip', (cs) => cs.map((c) => c.dataset.c));
      await clickText('.ex-opts .chip', chips.find((c) => !bl.includes(c)));
      for (const w of bl.slice(1)) await clickText('.ex-opts .chip', w);
      if (test) await p.click('.ex-ok');
    }
  };
  const nextBtn = async () => { await p.waitForSelector('.after .main', { timeout: 5000 }); await p.click('.after .main'); };

  // 연습(practice) 한 문제: wrong 이면 한 번 틀리고 → 고쳐서 끝
  const practiceOne = async (uid, wrong) => {
    await p.waitForSelector('.ex-host[data-qid]');
    const id = await p.$eval('.ex-host', (h) => h.dataset.qid);
    const q = await find(uid, id);
    const tag = `${q.t}${q.fig ? `-${q.fig.fig}` : ''}`;
    if (!shotTypes.has(tag)) { shotTypes.add(tag); await shot(`type-${tag}`); }
    if (wrong) {
      await answerWrong(q, false);
      await p.waitForTimeout(q.t === 'order' ? 1100 : 300);
      if (!(await p.$('.after .main'))) await answerRight(q, false);
    } else await answerRight(q, false);
    await nextBtn();
    return id;
  };
  const toUnit = async (uid) => {
    await p.goto(URL); await p.click('[data-go="exam"]');
    await p.click(`.ex-unit[data-arg="${uid}"]`); await p.waitForSelector('.ex-acts');
  };

  const uids = await p.evaluate(() => SCI.semesters[SCI.order[0]].units.map((u) => u.id).filter((u) => SCI.semesters[SCI.order[0]].exam[u]));
  await p.waitForSelector('.tile[data-go="exam"]'); await shot('home');
  for (const uid of uids) {
    if (UNITS.length && !UNITS.includes(uid)) continue;
    try {
      // 1) 핵심 정리
      await toUnit(uid); await shot(`${uid}-unit`);
      const nNotes = await p.evaluate((u) => SCI.semesters[SCI.order[0]].exam[u].notes.length, uid);
      await p.click(`.ex-act[data-go="examNotes"]`);
      for (let i = 0; i < nNotes; i++) await practiceOne(uid, i === 1);
      await p.waitForSelector('.ex-sheet'); await shot(`${uid}-sheet`);
      expect((await p.$$('.ex-sheet li')).length === nNotes, `${uid}: 정리 한 장의 문장 수가 달라요`);

      // 2) 기본 연습 (두 문제는 일부러 한 번 틀림)
      await toUnit(uid); await p.click('.ex-act[data-arg$="|1"]');
      const wrong1 = [];
      for (let i = 0; i < 10; i++) { const id = await practiceOne(uid, i < 2); if (i < 2) wrong1.push(id); }
      await p.waitForSelector('.ex-res'); await shot(`${uid}-result1`);
      expect((await p.$$('.ex-rv')).length === 2, `${uid}: 기본 연습 결과의 다시 볼 문제가 2개가 아니에요`);

      // 3) 실력 연습 (모두 바르게)
      await toUnit(uid); await p.click('.ex-act[data-arg$="|2"]');
      for (let i = 0; i < 10; i++) await practiceOne(uid, false);
      await p.waitForSelector('.ex-res');
      expect((await p.$$('.ex-rv')).length === 0, `${uid}: 실력 연습을 다 맞혔는데 다시 볼 문제가 있어요`);

      // 4) 실전 연습 15문제: 홀수 번째는 틀리게 (맞고 틀림이 중간에 보이면 안 돼요)
      await toUnit(uid); await p.click('.ex-act[data-go="examTest"]');
      for (let i = 0; i < 15; i++) {
        await p.waitForSelector('.ex-host[data-qid]');
        const id = await p.$eval('.ex-host', (h) => h.dataset.qid);
        await p.waitForFunction((old) => document.querySelector('.ex-host').dataset.qid === old, id);
        const q = await find(uid, id);
        if (i === 3) await shot(`${uid}-test`);
        if (i % 2) await answerWrong(q, true); else await answerRight(q, true);
        expect(!(await p.$('.after .main')), `${uid}: 실전 연습에서 정답이 바로 보였어요`);
        if (i < 14) await p.waitForFunction((old) => document.querySelector('.ex-host') && document.querySelector('.ex-host').dataset.qid !== old, id, { timeout: 5000 });
      }
      await p.waitForSelector('.ex-res'); await shot(`${uid}-result-test`);
      const line = await p.$eval('.gain', (e) => e.textContent);
      expect(line.includes('15문제 중 8문제'), `${uid}: 실전 결과가 "15문제 중 8문제"가 아니에요 (${line})`);

      // 5) 오답 노트: 모아 둔 문제 다시 풀기 (모두 바르게 → 한 번 맞힘)
      await p.goto(URL); await p.click('[data-go="exam"]'); await p.click('.ex-wrongbar');
      await p.waitForSelector('.ex-review'); await shot(`${uid}-wrongnote`);
      const n = (await p.$$('.ex-review .ex-rv')).length;
      expect(n >= 7, `${uid}: 오답 노트 문제 수가 너무 적어요 (${n})`);
      await p.click('[data-go="examReview"][data-arg^="all"]');
      for (let i = 0; i < n; i++) await practiceOne((await p.evaluate((id) => Object.entries(SCI.semesters[SCI.order[0]].exam).find(([, X]) => X.qs.some((q) => q.id === id))[0], await p.$eval('.ex-host', (h) => h.dataset.qid))), false);
      await p.waitForSelector('.finish');
      // 지우기: 다음 단원 확인을 위해 기록을 비워요
      await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('science-v1') || '{}'); s.exam = {}; localStorage.setItem('science-v1', JSON.stringify(s)); });
      console.log(`✓ ${uid} 단원평가 준비 (정리 ${nNotes}, 기본·실력 각 10, 실전 15, 오답 노트 ${n})`);
    } catch (e) { errs.push(`${uid}: ${e.message.split('\n')[0]}`); await shot(`${uid}-ERROR`); }
  }
  await b.close();
  console.log(errs.length ? `\n✗ 문제 ${errs.length}개\n${errs.join('\n')}` : '\n✓ 모두 끝까지 했어요 (오류 없음)');
  process.exit(errs.length ? 1 : 0);
})();
