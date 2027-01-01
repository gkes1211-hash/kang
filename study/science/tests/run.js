// 과학 실험실 데이터 확인:  node study/science/tests/run.js
// 실험·카드·문제를 더한 뒤 돌려서 빠진 칸이나 실수가 없는지 봐요.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
const ctx = { window: {}, console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of scripts.filter((s) => s.startsWith('data/') || s.startsWith('lab'))) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
}
const SCI = ctx.SCI;
let bad = 0; let n = 0;
const check = (where, ok, msg) => { n++; if (!ok) { bad++; console.log(`✗ [${where}] ${msg}`); } };
const filled = (s) => typeof s === 'string' && s.trim().length > 0;
const MAX = 70;
const bubbleOk = (where, s) => { check(where, filled(s), '말풍선 글이 비었어요'); if (filled(s)) check(where, s.length <= MAX, `말풍선이 ${s.length}자예요 (${MAX}자 이하): ${s}`); };
const question = (where, q) => {
  bubbleOk(`${where} 질문`, q.q);
  check(where, Array.isArray(q.choices) && q.choices.length >= 2 && q.choices.length <= 4, '보기는 2~4개');
  check(where, new Set(q.choices).size === q.choices.length, '보기가 겹쳐요');
  (q.choices || []).forEach((c) => check(where, filled(c) && c.length <= 30, `보기가 비었거나 너무 길어요: ${c}`));
  bubbleOk(`${where} 힌트`, `앗, 아니야. 힌트! ${q.hint}`);
  bubbleOk(`${where} 풀이`, `딩동댕! ${q.why}`);
};

// 학기 → 단원 → 판
check('학기', Array.isArray(SCI.order) && SCI.order.length > 0, '학기가 하나도 없어요');
for (const sid of SCI.order) {
  const S = SCI.semesters[sid];
  check(sid, S && filled(S.name) && Array.isArray(S.units), '학기 모양이 이상해요');
  const planIds = S.units.flatMap((u) => u.plan.map((p) => p[0]));
  check(sid, new Set(planIds).size === planIds.length, '판 id 가 겹쳐요');
  for (const u of S.units) {
    for (const k of ['id', 'name', 'em', 'color']) check(`${sid} ${u.id}`, filled(u[k]), `${k} 가 비었어요`);
    u.plan.forEach((p) => check(`${sid} ${u.id}`, p[0].startsWith(`${u.id}-`) && filled(p[1]), `차례 칸이 이상해요: ${p}`));
  }
  for (const rid of Object.keys(S.rounds)) check(sid, planIds.includes(rid), `판 ${rid} 이 단원 차례(plan)에 없어요`);

  for (const [rid, r] of Object.entries(S.rounds)) {
    const w = `${sid} ${rid}`;
    for (const k of ['title', 'q']) check(w, filled(r[k]), `${k} 가 비었어요`);
    // 예상
    bubbleOk(`${w} 예상`, r.predict && r.predict.say);
    check(w, r.predict.choices.length >= 2 && r.predict.choices.length <= 3, '예상 보기는 2~3개');
    check(w, Number.isInteger(r.predict.a) && r.predict.a >= 0 && r.predict.a < r.predict.choices.length, '예상 정답 번호(a)가 이상해요');
    r.predict.choices.forEach((c) => check(w, filled(c[0]) && filled(c[1]), '예상 보기는 [그림, 글]'));
    // 실험
    check(w, r.lab && typeof SCI.kits[r.lab.kit] === 'function', `실험 장치 "${r.lab && r.lab.kit}" 가 lab.js 에 없어요`);
    Object.entries(r.lab.lines || {}).forEach(([k, s]) => bubbleOk(`${w} 실험 ${k}`, s));
    if (r.lab.kit === 'filterEvap') r.lab.steps.forEach((s, i) => { bubbleOk(`${w} 단계 ${i + 1}`, s.line); check(w, filled(s.em) && filled(s.name), '단계에 그림과 이름이 있어야 해요'); });
    if (r.lab.kit === 'sort') {
      const bins = new Set(r.lab.bins.map((b) => b[0]));
      r.lab.items.forEach((it) => { check(w, bins.has(it.bin), `분류 카드 "${it.t}" 의 상자 ${it.bin} 이 없어요`); bubbleOk(`${w} 분류 힌트`, `${r.lab.lines.wrong} ${it.hint}`); });
    }
    if (r.lab.kit === 'sieve') {
      const [big, small] = r.lab.sieves;
      const pass = (g, s) => g.r * 2 < s.hole;
      check(w, r.lab.grains.filter((g) => !pass(g, big)).length === 1, '구멍 큰 체에는 한 가지만 남아야 해요');
      check(w, r.lab.grains.filter((g) => pass(g, big) && !pass(g, small)).length === 1, '구멍 작은 체에는 한 가지만 남아야 해요');
    }
    if (r.lab.kit === 'sort') r.lab.items.forEach((it) => { if (it.show) { bubbleOk(`${w} 분류 결과`, it.show); bubbleOk(`${w} 분류 끝`, `${it.show} ${r.lab.lines.done}`); } });
    if (r.lab.kit === 'timeGraph') {
      check(w, ['nested', 'cups', 'lamp', 'tanks', 'pair'].includes(r.lab.scene), `timeGraph 장면 "${r.lab.scene}" 이 없어요`);
      check(w, r.lab.tmax > 0 && r.lab.ymax > r.lab.ymin, '그래프 범위(tmax, ymin, ymax)가 이상해요');
      r.lab.runs.forEach((run, i) => {
        bubbleOk(`${w} 실행${i + 1} 끝`, run.after); check(w, filled(run.btn), '실행 버튼 이름이 비었어요');
        run.series.forEach((x) => { check(w, filled(x.name) && /^#[0-9a-f]{6}$/i.test(x.color) && (x.k > 0 || x.lin > 0), `그래프 선 칸이 이상해요: ${x.name}`); [x.from, x.to].forEach((v) => check(w, v >= r.lab.ymin && v <= r.lab.ymax, `${x.name} 온도 ${v} 가 그래프 밖이에요`)); });
        if (r.lab.scene === 'nested' || r.lab.scene === 'lamp') check(w, run.series.length === 2, '이 장면은 선이 2개');
      });
    }
    if (r.lab.kit === 'psychro') {
      r.lab.problems.forEach((P) => { const row = r.lab.table[P.dry]; check(w, row && P.dry - P.wet >= 0 && P.dry - P.wet < row.length, `습도표에 건구 ${P.dry}, 차 ${P.dry - P.wet} 칸이 없어요`); });
      Object.values(r.lab.table).forEach((row) => check(w, row[0] === 100 && row.every((v, i) => !i || v < row[i - 1]), '습도표 한 줄은 100에서 점점 작아져야 해요'));
    }
    const need = { condense: ['dew', 'dewWait', 'dewDone', 'fogGo', 'fog', 'fogDone', 'cloudGo', 'cloud', 'cloudDone'], pressure: ['start', 's1done', 'mapGo', 'map', 'high', 'low', 'end'], breeze: ['start', 'day', 'dayDone', 'nightGo', 'night', 'end'], psychro: ['start', 'col', 'wrongRow', 'wrongCol', 'cell', 'wrongCell', 'got', 'slide', 'high', 'low', 'end'] }[r.lab.kit];
    if (need) check(w, need.every((k) => filled(r.lab.lines[k])), `${r.lab.kit} 말풍선이 모두 있어야 해요`);
    if (r.lab.kit === 'renew') check(w, ['start', 'm1done', 'm2', 'm2done', 'm3', 'battery', 'end'].every((k) => filled(r.lab.lines[k])), 'renew 말풍선이 모두 있어야 해요');
    if (r.lab.kit === 'conduct') check(w, r.lab.rods.length === 3 && r.lab.rods[0][1] > r.lab.rods[1][1] && r.lab.rods[1][1] > r.lab.rods[2][1], '막대 3개, 빠른 순서대로');
    if (r.lab.kit === 'mix') check(w, r.lab.items.length >= 3, '섞기 재료는 3개 이상 (돋보기로 3가지를 찾아요)');
    // 관찰 · 퀴즈
    check(w, Array.isArray(r.observe) && r.observe.length >= 1, '관찰 질문이 있어야 해요');
    r.observe.forEach((q, i) => question(`${w} 관찰${i + 1}`, q));
    check(w, Array.isArray(r.quiz) && r.quiz.length === 3, '퀴즈는 3개');
    r.quiz.forEach((q, i) => question(`${w} 퀴즈${i + 1}`, q));
    // 알게 된 것
    const L = r.learn;
    bubbleOk(`${w} 맞았을 때`, L.right); bubbleOk(`${w} 틀렸을 때`, L.wrong);
    check(w, L.flow.length >= 3 && L.flow.length <= 4 && L.flow.every((f) => f.length === 3 && filled(f[0]) && filled(f[1])), '정리 그림(flow)은 3~4칸 [그림, 이름, 설명]');
    check(w, L.cards.length >= 1 && L.cards.every((id) => S.cards[id]), '용어 카드 id 가 cards 에 없어요');
    L.cards.forEach((id) => check(w, S.cards[id].round === rid, `카드 ${id} 의 round 가 ${rid} 가 아니에요`));
    check(w, filled(L.home), '집에서 해 보기가 비었어요');
    check(w, Array.isArray(L.more) && L.more.length >= 2 && L.more.every(filled), '더 알아보기는 2줄 이상');
  }

  // 카드
  for (const [id, c] of Object.entries(S.cards)) {
    for (const k of ['em', 'name', 'say', 'unit', 'round']) check(`${sid} 카드 ${id}`, filled(c[k]), `${k} 가 비었어요`);
    check(`${sid} 카드 ${id}`, S.rounds[c.round] && S.rounds[c.round].learn.cards.includes(id), '카드가 그 판의 learn.cards 에 없어요');
    check(`${sid} 카드 ${id}`, c.say.length <= 40, `카드 설명이 ${c.say.length}자예요 (40자 이하)`);
  }
  const names = Object.values(S.cards).map((c) => c.name);
  check(sid, new Set(names).size === names.length, '같은 이름의 카드가 있어요');

  // 📝 단원평가 준비 (exam-u○.js)
  const qids = new Set();
  for (const [uid, X] of Object.entries(S.exam || {})) {
    const w0 = `${sid} 단원평가 ${uid}`;
    check(w0, S.units.some((u) => u.id === uid), '없는 단원이에요');
    const rids = (S.units.find((u) => u.id === uid) || { plan: [] }).plan.map((p) => p[0]);
    check(w0, X.notes.length >= 6, '핵심 정리 문장은 6개 이상');
    X.notes.forEach((n, i) => {
      const w = `${w0} 정리${i + 1}`; const bl = (n.s.match(/\[(.+?)\]/g) || []);
      check(w, bl.length >= 1, '빈칸 [ ]이 하나 이상 있어야 해요');
      check(w, n.s.length <= 90, `문장이 ${n.s.length}자예요 (90자 이하)`);
      check(w, !n.round || rids.includes(n.round), `다시 볼 실험 ${n.round} 이 이 단원에 없어요`);
      (n.d || []).forEach((d) => check(w, !bl.includes(`[${d}]`), `헷갈리는 낱말 "${d}"가 정답과 같아요`));
    });
    const pool = [...new Set(X.notes.flatMap((n) => (n.s.match(/\[(.+?)\]/g) || []).map((x) => x.slice(1, -1))))];
    X.notes.filter((n) => !n.d).forEach((n, i) => { const bl = (n.s.match(/\[(.+?)\]/g) || []).map((x) => x.slice(1, -1)); check(`${w0} 정리`, pool.filter((p) => !bl.includes(p)).length >= 2, '헷갈리는 낱말을 고를 다른 빈칸이 모자라요 (d 를 적어 줘요)'); });
    // 실험 판마다: 💪 다지기 4문제 + ✍️ 한 문장(핵심 정리 1개 이상)을 낼 수 있어야 해요 (app.js 의 한 판 흐름)
    rids.forEach((rid) => {
      check(`${w0} ${rid}`, X.qs.filter((q) => q.round === rid).length >= 4, `다지기 문제가 ${X.qs.filter((q) => q.round === rid).length}개예요 (4개 이상)`);
      check(`${w0} ${rid}`, X.notes.some((n) => n.round === rid), '한 문장 정리에 쓸 핵심 정리 문장이 없어요');
    });
    for (const tier of [1, 2]) check(w0, X.qs.filter((q) => q.tier === tier).length >= 10, `tier ${tier} 문제는 10개 이상 (한 번에 10개씩 내요)`);
    check(w0, X.qs.filter((q) => q.tier === 1).length >= 6 && X.qs.filter((q) => q.tier === 2).length >= 9, '실전 연습(기본 6 + 실력 9)을 만들 문제가 모자라요');
    // 실력(tier 2)은 기본과 다른 종류가 섞여야 해요: 순서·모두 고르기·문장 완성(빈칸 2개 이상)·그래프/표
    const t2 = X.qs.filter((q) => q.tier === 2);
    check(w0, t2.some((q) => q.t === 'order') && t2.some((q) => q.t === 'multi') && t2.some((q) => q.t === 'fill' && (q.s.match(/\[/g) || []).length >= 2), '실력 연습에 순서, 모두 고르기, 빈칸 2개짜리 문장 완성이 있어야 해요');
    for (const q of X.qs) {
      const w = `${w0} ${q.id}`;
      check(w, !qids.has(q.id), '문제 id 가 겹쳐요'); qids.add(q.id);
      check(w, [1, 2].includes(q.tier), 'tier 는 1 또는 2');
      check(w, ['choice', 'ox', 'order', 'multi', 'fill'].includes(q.t), `문제 모양 "${q.t}" 이 없어요`);
      check(w, !q.round || rids.includes(q.round), `다시 볼 실험 ${q.round} 이 이 단원에 없어요`);
      if (q.t !== 'fill') { check(w, filled(q.q) && q.q.length <= 80, `문제 글이 비었거나 ${q.q && q.q.length}자예요 (80자 이하)`); }
      bubbleOk(`${w} 힌트`, `앗, 아니야. 힌트! ${q.hint}`);
      bubbleOk(`${w} 풀이`, `정답을 같이 봐요. ${q.why}`);
      if (q.t === 'choice') { check(w, q.choices.length >= 3 && new Set(q.choices).size === q.choices.length, '보기는 3개 이상, 겹치지 않게'); q.choices.forEach((c) => check(w, filled(c) && c.length <= 34, `보기가 너무 길어요: ${c}`)); }
      if (q.t === 'ox') check(w, typeof q.a === 'boolean', 'O·X 문제는 a: true/false');
      if (q.t === 'order') check(w, q.items.length >= 3 && q.items.length <= 5 && new Set(q.items).size === q.items.length, '순서 카드는 3~5개, 겹치지 않게');
      if (q.t === 'multi') check(w, q.n >= 1 && q.n < q.options.length && new Set(q.options).size === q.options.length, 'n 은 1 이상, 보기 수보다 작게');
      if (q.t === 'fill') {
        const bl = (q.s.match(/\[(.+?)\]/g) || []).map((x) => x.slice(1, -1));
        check(w, bl.length >= 1 && q.s.length <= 100, '빈칸 1개 이상, 문장 100자 이하');
        check(w, Array.isArray(q.d) && q.d.length >= 1 && q.d.every((d) => !bl.includes(d)), '헷갈리는 낱말(d)이 있어야 하고 정답과 달라야 해요');
      }
      if (q.fig) check(w, ['lines', 'table'].includes(q.fig.fig), `그림 모양 "${q.fig.fig}" 이 없어요`);
      if (q.fig && q.fig.fig === 'lines') q.fig.series.forEach((x) => check(w, x.pts.every((pt) => pt[1] >= 0 && pt[1] <= q.fig.ymax), `${x.name} 선이 그래프 밖으로 나가요`));
    }
  }

  // 단원 마무리
  for (const [uid, Wd] of Object.entries(S.wrap)) {
    check(`${sid} 마무리 ${uid}`, S.units.some((u) => u.id === uid), '없는 단원이에요');
    check(`${sid} 마무리 ${uid}`, Wd.summary.length >= 3 && Wd.summary.every((s) => s.length === 3 && s.every(filled)), '정리 카드는 3장 이상 [그림, 이름, 설명]');
    check(`${sid} 마무리 ${uid}`, Wd.quiz.length >= 6, '확인 문제는 6개 이상');
    Wd.quiz.forEach((q, i) => question(`${sid} 마무리 ${uid} 문제${i + 1}`, q));
  }
}

// 🎴 용어 놀이: 그림 문제 (data/<학기>/words.js)
for (const sid of SCI.order) {
  const S = SCI.semesters[sid];
  (S.pics || []).forEach((pic, i) => {
    const w = `${sid} 그림 ${i + 1}`;
    check(w, !!S.cards[pic.card], `정답 카드 ${pic.card} 가 없어요`);
    bubbleOk(`${w} 질문`, pic.q);
    (pic.not || []).forEach((id) => check(w, !!S.cards[id], `비슷한 카드 ${id} 가 없어요`));
    bubbleOk(`${w} 힌트`, `💡 ${pic.hint} 보기를 하나 지웠어요.`);
    check(w, filled(pic.svg) && !/<script|on\w+=/i.test(pic.svg), '그림(svg)이 비었거나 스크립트가 들어 있어요');
    if (S.cards[pic.card]) check(w, Object.values(S.cards).filter((c) => c.unit === S.cards[pic.card].unit).length >= 4, '보기 4개를 만들 카드가 모자라요');
  });
  // 미니 테스트 말풍선 길이: 뜻 → 용어 문제 / O·X 정답 풀이
  Object.values(S.cards).forEach((c) => {
    bubbleOk(`${sid} 카드 ${c.name} 문제`, `'${c.say}' 이 뜻의 용어는?`);
    bubbleOk(`${sid} 카드 ${c.name} 풀이`, `정답은 '${c.name}'이야. ${c.say}`);
  });
}

// 앱 파일: index.html 이 부르는 파일이 있고, sw.js 가 모두 담는지
const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
for (const f of [...scripts, 'style.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png']) {
  check('파일', fs.existsSync(path.join(ROOT, f)), `${f} 파일이 없어요`);
  check('sw.js', sw.includes(`'./${f}'`), `sw.js FILES 에 ./${f} 가 없어요`);
}

console.log(bad ? `\n✗ ${bad}개 문제 (확인 ${n}개)` : `✓ 모두 괜찮아요 (확인 ${n}개)`);
process.exit(bad ? 1 : 0);
