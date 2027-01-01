"use strict";
/* 브라우저로 모든 이야기의 모든 선택을 끝까지 해 보고, 읽어 주기와 기억 확인도 눌러 본다.
   쓰는 법: node study/history-choice/tests/play.js [--shots 폴더] */
const { chromium } = require("playwright");
const path = require("path");
const at = process.argv.indexOf("--shots"), shots = at > 0 ? process.argv[at + 1] : null;
const bad = [];
const ok = (v, msg) => { if (!v) bad.push(msg); };

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.on("console", m => { if (m.type() === "error") bad.push("콘솔: " + m.text()); });
  page.on("pageerror", e => bad.push("오류: " + e.message));
  // 목소리가 없는 환경이라, 읽은 글을 모으는 가짜 목소리를 쓴다
  await page.addInitScript(() => {
    window.said = []; window.hold = false;
    Object.defineProperty(window, "speechSynthesis", { value: { getVoices: () => [], cancel() {}, speak(u) { said.push(u.text); if (!hold) setTimeout(() => u.onend && u.onend(), 0); } } });
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  });
  await page.goto("file://" + path.resolve(__dirname, "../index.html"));
  const shot = async n => { if (shots) await page.screenshot({ path: path.join(shots, n + ".png"), fullPage: true }); };
  const act = (a, v) => page.click(`[data-act="${a}"]${v === undefined ? "" : `[data-v="${v}"]`}`);
  const wide = async w => ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${w}: 옆으로 넘침`);
  const said = () => page.evaluate(() => said.splice(0).join(" "));

  const eps = await page.evaluate(() => EPS.map(e => ({ id: e.id, art: e.art in ART, choices: e.choices.map(c => ({ id: c.id, type: c.type })) })));
  const all = await page.evaluate(() => EPISODES.length);
  ok(eps.length === all, `규칙에 어긋난 이야기 ${all - eps.length}편`);
  await shot("map");
  for (const ep of eps) {
    ok(ep.art, `${ep.id}: 그림 없음`);
    for (const c of ep.choices) {
      await act("open", ep.id);
      await wide(ep.id);
      await page.waitForTimeout(40);
      ok((await said()).includes("나라면 어떻게 할까?"), `${ep.id}: 메모를 읽지 않음`);
      if (c === ep.choices[0]) await shot(ep.id + "-memo");
      await act("choose", c.id);
      if (c.type === "what_if") {
        if (c === ep.choices.find(x => x.type === "what_if")) await shot(ep.id + "-sim");
        await act("tab", "map");
        ok(await page.locator("#modal[open]").count(), `${ep.id}/${c.id}: 가상 이야기에서 빠져나감`);
        await page.click('#modal [data-act="reveal"]');
      } else await shot(ep.id + "-real");
      await page.waitForTimeout(40);
      ok((await said()).includes("실제 역사는 이랬어"), `${ep.id}/${c.id}: 실제 역사를 읽지 않음`);
      await act("confirm");
      await act("tab", "map");
    }
  }
  // 낱말 뜻, 읽기 단추
  await act("open", eps[0].id);
  await said();
  await page.evaluate(() => { hold = true; });
  await page.click('.kw');
  ok((await said()).length > 5, "낱말 뜻을 읽지 않음");
  ok(await page.locator("#modal .playing").count(), "읽는 중 표시 없음");
  await shot("word");
  await page.click('#modal [data-act="close"]');
  await page.waitForTimeout(60);
  ok(!(await page.evaluate(() => saying)), "닫아도 계속 읽음");
  await act("choose", eps[0].choices.find(c => c.type === "what_if").id);
  await act("tab", "map");
  await page.click('#modal [data-act="reveal"]');
  await page.waitForTimeout(60);
  ok((await page.evaluate(() => saying)) === "real", "팝업에서 정사로 돌아오면 읽기가 끊김");
  await act("confirm");
  await act("tab", "map");
  await act("open", eps[0].id);
  await act("auto");
  await act("tab", "map"); await said();
  await act("open", eps[1].id);
  ok(!(await said()), "자동 읽기를 껐는데 읽음");
  await act("say", "memo");
  ok(await said(), "읽어 줘 단추가 읽지 않음");
  await page.reload();
  ok(!(await page.evaluate(() => S.auto)), "자동 읽기 설정이 저장되지 않음");
  // 기억 확인: 모두 맞히기
  await act("tab", "dex");
  const quiz = await page.evaluate(() => CHAPTERS.map(c => ({ id: c.id, a: c.quiz.map(q => q.answer) })));
  for (const c of quiz) {
    ok(c.a.length, `${c.id}장: 기억 확인 문제 없음`);
    if (!(await page.locator(`[data-quiz="${c.id}"][open]`).count())) await page.click(`[data-quiz="${c.id}"] summary`);
    for (const [i, a] of c.a.entries()) await act("quiz", `${c.id}-${i}-${a}`);
    ok((await page.locator(`[data-quiz="${c.id}"] .hit`).count()) === c.a.length, `${c.id}장: 정답 처리 안 됨`);
  }
  await wide("도감"); await shot("dex");
  await act("tab", "parent"); await wide("부모 팁");
  // 작은 폰 + 큰 글자
  await page.setViewportSize({ width: 320, height: 640 });
  await act("big"); await act("tab", "map");
  for (const ep of eps) { await act("open", ep.id); await wide(ep.id + " (작은 폰)"); await act("tab", "map"); }
  await browser.close();
  if (bad.length) { console.log("문제 " + bad.length + "개\n- " + bad.join("\n- ")); process.exit(1); }
  console.log(`이야기 ${eps.length}편, 모든 선택과 기억 확인까지 문제없어요.`);
})().catch(e => { console.error(e); process.exit(1); });
