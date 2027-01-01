// 과학 실험실 브라우저 확인: 실제 브라우저(Playwright)로 단원의 모든 판을 처음부터 끝까지 해 봐요.
//
//   node study/science/tests/play.js                 모든 학기, 만들어진 모든 단원
//   node study/science/tests/play.js u3 u4           그 단원만
//   node study/science/tests/play.js u2 --shots 폴더   실험 화면을 폴더에 찍어 둬요 (사람이 눈으로 확인)
//   node study/science/tests/play.js --sem 6-1 u1     다른 학기
//   node study/science/tests/play.js --phone u1       휴대폰 크기(390×844)로, 화면이 옆으로 넘치는지도 확인
//
// 판마다: 예상 → 실험 장치 조작 → 관찰 → 퀴즈 → 끝, 그리고 단원 마무리까지 해요.
// 노트북 크기(1366×660), file:// 주소로 열어요 (서버 없이). 오류가 있으면 끝에 모아 보여 주고 1로 끝나요.
// 새 실험 장치(kit)를 만들면 아래 KITS 에 "그 장치를 끝까지 조작하는 방법"을 더해요.
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const SHOTS = opt('--shots');
const SEM = opt('--sem');
const PHONE = args.includes('--phone'); if (PHONE) args.splice(args.indexOf('--phone'), 1);
const UNITS = args;
const URL = `file://${path.join(__dirname, '..', 'index.html')}`;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: PHONE ? { width: 390, height: 844 } : { width: 1366, height: 660 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(`console: ${m.text()}`); });
  await p.goto(URL);
  await p.waitForSelector('.today, .today.done');

  const wide = new Set();
  const shot = async (name) => {
    if (PHONE && await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) wide.add(name.replace(/\d+$/, ''));
    if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `${name}.png`) });
  };
  // 🧠 떠올리기 · 💪 다지기 · ✍️ 한 문장: 단원평가식 문제 (exam.js 의 renderQ). 첫 문제는 일부러 한 번 틀려요.
  const clickText = async (sel, text) => { const els = await p.$$(sel); for (const e of els) { if ((await e.textContent()).replace(/^✓ /, '').trim() === text) { await e.click(); return true; } } throw new Error(`"${text}" 버튼이 없어요`); };
  const exQ = () => p.evaluate(() => {
    const id = document.querySelector('.ex-host').dataset.qid;
    const uid = id.startsWith('e') ? null : id.split('-')[0];
    const banks = Object.values(SCI.semesters).flatMap((x) => Object.entries(x.exam || {}));
    const m = /^(u\d+)-note(\d+)$/.exec(id);
    if (m) { const E = banks.find(([u]) => u === m[1])[1]; return { t: 'fill', s: E.notes[+m[2]].s }; }
    void uid;
    for (const [, E] of banks) { const q = E.qs.find((x) => x.id === id); if (q) return q; }
    return null;
  });
  const exAnswer = async (name) => {
    let first = true;
    for (let n = 0; n < 12 && (await p.$('.ex-host')); n++) {
      const qid = await p.$eval('.ex-host', (h) => h.dataset.qid);
      const q = await exQ();
      if (!q) throw new Error(`문제 ${qid} 를 찾지 못했어요`);
      if (first && q.t === 'choice') { await clickText('.ex-opts .opt', q.choices[1]); first = false; }
      if (q.t === 'choice') await clickText('.ex-opts .opt:not(:disabled)', q.choices[0]);
      else if (q.t === 'ox') await clickText('.ex-opts .opt', q.a ? '⭕ 맞아요' : '❌ 틀려요');
      else if (q.t === 'order') { for (const it of q.items) await clickText('.ex-opts .chip:not(.used)', it); }
      else if (q.t === 'multi') { for (const o of q.options.slice(0, q.n)) await clickText('.ex-opts .opt', o); await p.click('.ex-ok'); }
      else if (q.t === 'fill') { for (const w of (q.s.match(/\[(.+?)\]/g) || []).map((x) => x.slice(1, -1))) await clickText('.ex-opts .chip', w); }
      await p.waitForSelector('.after .main');
      await shot(`${name}${n}`);
      await p.click('.after .main');
      await p.waitForTimeout(80);
      const still = await p.$('.ex-host');
      if (still && (await p.$eval('.ex-host', (h) => h.dataset.qid)) === qid) break;
    }
  };

  const answer = async (list) => {
    for (const q of list) {
      await p.waitForSelector('.ch:not(:disabled)');
      await p.click(`.ch[data-c="${q.choices[0].replace(/"/g, '\\"')}"]`);
      await p.waitForSelector('.after .main');
      await p.click('.after .main');
    }
  };
  const benchBox = () => p.$eval('.bench', (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  const pt = async (x, y) => { const bb = await benchBox(); return { x: bb.x + (x / 760) * bb.w, y: bb.y + (y / 440) * bb.h }; };
  const at = async (x, y) => { const q = await pt(x, y); await p.mouse.click(q.x, q.y); };
  const dragPath = async (pts) => { const a = await pt(...pts[0]); await p.mouse.move(a.x, a.y); await p.mouse.down(); for (const xy of pts.slice(1)) { const q = await pt(...xy); await p.mouse.move(q.x, q.y, { steps: 4 }); } await p.mouse.up(); };
  const glow = () => p.waitForSelector('.ctrls .main.glow', { timeout: 60000 });
  const btnHas = (txt) => p.waitForSelector(`.ctrls .main:has-text("${txt}")`, { timeout: 30000 });
  const btnText = () => p.$$eval('.ctrls .main', (bs) => bs.map((x) => x.textContent).join('|'));
  const slide = (sel, v) => p.$eval(sel, (el, v) => { el.value = v; el.dispatchEvent(new Event('input')); }, v);

  // 실험 장치마다 끝까지 조작하는 방법 (lab.js · lab-heat.js · lab-energy.js · lab-weather.js)
  const KITS = {
    mix: async (R, id) => {
      for (let i = 0; i < R.lab.items.length; i++) {
        const r = await (await p.$(`.mx-item[data-i="${i}"]`)).boundingBox();
        await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down();
        const t = await pt(480 + i * 20, 250); await p.mouse.move(t.x, t.y, { steps: 6 }); await p.mouse.up();
      }
      await p.click('.ctrls .main'); await p.waitForTimeout(1600);
      const lens = await (await p.$('.mx-lens')).boundingBox();
      await p.mouse.move(lens.x + lens.width / 2, lens.y + lens.height / 2); await p.mouse.down();
      for (let y = 190; y <= 360; y += 40) for (let x = 320; x <= 680; x += 30) { const q = await pt(x, y); await p.mouse.move(q.x, q.y); }
      await p.mouse.up(); await shot(`${id}-lab`);
    },
    sieve: async (R, id) => {
      await p.click('.ctrls .main'); await p.waitForTimeout(900);
      await dragPath([[380, 150], [330, 150], [430, 150], [330, 150], [430, 150], [330, 150]]);
      for (let k = 0; k < 25 && !(await btnText()).includes('작은 체'); k++) { if ((await btnText()).includes('흔들기')) await p.click('.ctrls .main'); await p.waitForTimeout(1500); }
      await shot(`${id}-lab`);
      await btnHas('작은 체'); await p.click('.ctrls .main'); await p.waitForTimeout(900);
      for (let k = 0; k < 25 && !(await p.$('.ctrls .main.glow')); k++) { if ((await btnText()).includes('흔들기')) await p.click('.ctrls .main'); await p.waitForTimeout(1500); }
      await shot(`${id}-lab2`);
    },
    magnet: async (R, id) => {
      const sweep = async () => { const pts = [[640, 95]]; for (let y = 225; y <= 395; y += 28) for (let x = 50; x <= 440; x += 30) pts.push([x, y - 44]); pts.push([630, 230]); await dragPath(pts); await p.waitForTimeout(800); };
      for (let k = 0; k < 5; k++) { await sweep(); await p.waitForTimeout(2600); if (await p.$('.ctrls .main')) break; }
      await shot(`${id}-lab`);
      await p.waitForSelector('.ctrls .main'); await p.click('.ctrls .main');
      for (let k = 0; k < 5 && !(await p.$('.ctrls .main.glow')); k++) await sweep();
      await shot(`${id}-lab2`);
    },
    filterEvap: async (R, id) => {
      for (let i = 0; i < R.lab.steps.length; i++) {
        await p.click('.tool.cur');
        await p.waitForFunction((n) => !document.querySelector(`.tool[data-i="${n}"].cur`), i, { timeout: 15000 });
      }
      await shot(`${id}-lab`);
    },
    sort: async (R, id) => {
      for (let i = 0; i < R.lab.items.length; i++) { await p.click(`.st-card[data-i="${i}"]`); await p.click(`.st-bin[data-b="${R.lab.items[i].bin}"]`); }
      await shot(`${id}-lab`);
    },
    timeGraph: async (R, id) => {
      for (let k = 0; k < R.lab.runs.length; k++) {
        if (k) await btnHas(R.lab.runs[k].btn.slice(2, 8));
        await p.click('.ctrls .main'); await p.waitForTimeout(6000); await shot(`${id}-lab${k + 1}`);
      }
    },
    conduct: async (R, id) => {
      await at(200 + 5 * 14 + 7, 66 + 5 * 14 + 7); await p.waitForTimeout(1500); await shot(`${id}-lab`);
      await btnHas('잘린 판'); await p.click('.ctrls .main');
      await at(200 + 9 * 14 + 7, 66 + 3 * 14 + 7); await p.waitForTimeout(2600); await shot(`${id}-lab2`);
      await btnHas('비교하기'); await p.click('.ctrls .main');
    },
    convect: async (R, id) => {
      await p.click('.ctrls .main');
      await at(380, 330); await p.waitForTimeout(500); await at(260, 300); await p.waitForTimeout(4500); await shot(`${id}-lab`);
      await btnHas('방 안'); await p.click('.ctrls .main');
      await at(180, 300); await p.waitForTimeout(400); await at(400, 250); await p.waitForTimeout(4500); await shot(`${id}-lab2`);
    },
    renew: async (R, id) => {
      await slide('#sl-sun', 100); await btnHas('밤이 되면'); await shot(`${id}-lab`); await p.click('.ctrls .main');
      await slide('#sl-wind', 100); await btnHas('바람이 멈추면'); await p.click('.ctrls .main');
      await btnHas('배터리'); await shot(`${id}-lab2`); await p.click('.ctrls .main');
    },
    psychro: async (R, id) => {
      for (const P of R.lab.problems) {
        await p.waitForSelector(`.ch-row[data-r="${P.dry}"]`);
        await p.click(`.ch-row[data-r="${P.dry}"]`); await p.click(`.ch-col[data-c="${P.dry - P.wet}"]`);
        await p.click(`td[data-r="${P.dry}"][data-c="${P.dry - P.wet}"]`); await p.waitForTimeout(2900);
      }
      await shot(`${id}-lab`); await slide('#hm', 90); await slide('#hm', 15);
    },
    condense: async (R, id) => {
      await p.click('.ctrls .main'); await p.waitForTimeout(3200); await shot(`${id}-lab`);
      await btnHas('밤이'); await p.click('.ctrls .main'); await p.waitForTimeout(3800); await shot(`${id}-lab2`);
      await btnHas('하늘로'); await p.click('.ctrls .main');
      await dragPath([[380, 370], [380, 300], [380, 220], [380, 125]]);
    },
    pressure: async (R, id) => {
      await p.click('.ctrls .main'); await p.waitForTimeout(2500); await shot(`${id}-lab`);
      await btnHas('날씨 지도'); await p.click('.ctrls .main');
      await at(200, 200); await p.waitForTimeout(500); await at(560, 200); await shot(`${id}-lab2`);
    },
    breeze: async (R, id) => {
      await p.click('.ctrls .main'); await p.waitForTimeout(6000); await shot(`${id}-lab`);
      await btnHas('전등 끄기'); await p.click('.ctrls .main'); await p.waitForTimeout(8500); await shot(`${id}-lab2`);
    },
  };

  const plan = await p.evaluate(({ SEM }) => {
    const sems = SEM ? [SEM] : SCI.order;
    return sems.map((sid) => ({ sid, units: SCI.semesters[sid].units.map((u) => ({ id: u.id, rounds: u.plan.map((x) => x[0]).filter((r) => SCI.semesters[sid].rounds[r]), wrap: !!SCI.semesters[sid].wrap[u.id] })) }));
  }, { SEM });

  let played = 0;
  for (const { sid, units } of plan) {
    await p.selectOption('#sem', sid).catch(() => {});
    for (const u of units) {
      if (UNITS.length && !UNITS.includes(u.id)) continue;
      if (!u.rounds.length) continue;
      for (const rid of u.rounds) {
        const id = `${sid}-${rid}`;
        try {
          if (!(await p.$('.bar [data-go="map"], .tile[data-go="map"]'))) await p.click('.bar [data-go="home"]');
          await p.click('[data-go="map"]');
          await p.click(`.step[data-arg="${rid}"]`);
          await p.waitForSelector('.choices.big, .ex-host');
          if (await p.$('.ex-host')) await exAnswer(`${id}-warm`);
          await p.waitForSelector('.choices.big'); await shot(`${id}-predict`);
          await p.click('.choices.big .ch[data-i="0"]');
          const R = await p.evaluate(({ sid, rid }) => SCI.semesters[sid].rounds[rid], { sid, rid });
          if (!KITS[R.lab.kit]) throw new Error(`play.js 에 "${R.lab.kit}" 장치 조작법이 없어요`);
          await KITS[R.lab.kit](R, id);
          await glow(); await p.click('.ctrls .main.glow');
          await answer(R.observe);
          await p.waitForSelector('#toQuiz'); await shot(`${id}-learn`);
          await p.click('#toQuiz');
          await answer(R.quiz);
          await p.waitForSelector('.finish, .ex-host');
          if (await p.$('.ex-host')) await exAnswer(`${id}-drill`);
          await p.waitForSelector('.finish'); await shot(`${id}-finish`);
          console.log(`✓ ${id} ${R.title}`); played++;
          await p.click('.finish [data-go="home"]');
        } catch (e) {
          errs.push(`${id}: ${e.message.split('\n')[0]}`); console.log(`✗ ${id}`);
          await shot(`${id}-ERROR`); await p.goto(URL); await p.waitForSelector('.today, .today.done');
        }
      }
      if (u.wrap) {
        try {
          await p.click('[data-go="map"]'); await p.click(`.fin.open[data-go="wrap"][data-arg="${u.id}"]`);
          await p.waitForSelector('.sum'); await p.click('#wq');
          await answer(await p.evaluate(({ sid, uid }) => SCI.semesters[sid].wrap[uid].quiz, { sid, uid: u.id }));
          await p.waitForSelector('.finish'); console.log(`✓ ${sid}-${u.id} 단원 마무리`);
          await p.click('.finish [data-go="home"]');
        } catch (e) { errs.push(`${sid}-${u.id} 단원 마무리: ${e.message.split('\n')[0]}`); await p.goto(URL); await p.waitForSelector('.today, .today.done'); }
      }
    }
  }
  await b.close();
  if (wide.size) errs.push(`휴대폰 화면이 옆으로 넘쳐요: ${[...wide].join(', ')}`);
  console.log(errs.length ? `\n✗ 문제 ${errs.length}개\n${errs.join('\n')}` : `\n✓ ${played}판 모두 끝까지 했어요 (오류 없음)`);
  process.exit(errs.length ? 1 : 0);
})();
