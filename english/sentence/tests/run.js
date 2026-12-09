// 영어 문장 블록 데이터 확인:  node english/sentence/tests/run.js
// 문장을 더한 뒤 돌려서 빠진 칸이나 순서 실수가 없는지 봐요.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data.js'), 'utf8'), ctx, { filename: 'data.js' });
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'grammar.js'), 'utf8'), ctx, { filename: 'grammar.js' });
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'words.js'), 'utf8'), ctx, { filename: 'words.js' });
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'words-2.js'), 'utf8'), ctx, { filename: 'words-2.js' });
const { ROLES, STAGES } = ctx.window;
let bad = 0;
let count = 0;
const check = (where, ok, msg) => { if (!ok) { bad++; console.log(`✗ [${where}] ${msg}`); } };
const filled = (s) => typeof s === 'string' && s.trim().length > 0;

STAGES.forEach((st, si) => {
  check(`${st.id}단계`, st.id === si + 1, '단계 번호가 1부터 차례대로여야 해요');
  for (const k of ['emoji', 'title', 'tip']) check(`${st.id}단계`, filled(st[k]), `${k} 가 비었어요`);
  for (const [r] of st.rule) check(`${st.id}단계`, r === '…' || ROLES[r], `규칙의 역할 "${r}" 이 없어요`);
  check(`${st.id}단계`, st.items.length >= 5, '한 판(5문장)을 채우려면 5문장 이상 있어야 해요');
  const seen = new Set();
  for (const it of st.items) {
    count++;
    const w = `문장 ${it.key}`;
    const roles = it.en.map((c) => c.role).join('');
    check(w, st.pattern.test(roles), `영어 순서 ${roles} 가 이 단계 규칙(${st.pattern})과 달라요`);
    for (const c of [...it.ko, ...it.en]) check(w, !!ROLES[c.role], `역할 "${c.role}" 이 없어요`);
    for (const c of it.ko) check(w, filled(c.text), '한국어 덩어리가 비었어요');
    for (const c of it.en) check(w, filled(c.text) && filled(c.gloss), `영어 카드 "${c.text}" 의 글자나 뜻이 비었어요`);
    // 한국어 문장의 역할은 모두 영어에도 있어야 순서 비교가 맞아요
    for (const c of it.ko) check(w, it.en.some((e) => e.role === c.role) || c.role === 'X', `한국어 "${c.text}"(${c.role}) 역할이 영어에 없어요`);
    // 같은 글자 카드가 둘이면 정답이 둘이 돼요
    const texts = it.en.map((c) => c.text.toLowerCase());
    const gl = it.en.map((c) => c.gloss);
    check(w, new Set(texts).size === texts.length, '영어 카드 글자가 겹쳐요');
    check(w, new Set(gl).size === gl.length, '한국어 뜻 카드가 겹쳐요');
    if (it.trap) {
      check(w, filled(it.trap.why), '헷갈림 카드에는 why 가 있어야 해요');
      check(w, !texts.includes(it.trap.text.toLowerCase()), '헷갈림 카드가 정답 카드와 같아요');
    }
    check(w, ['.', '?'].includes(it.end), '문장 끝은 . 또는 ? 예요');
    check(w, (it.end === '?') === (it.en[0].role === 'X'), '물음표 문장은 Do·Does·Can 으로 시작해요');
    const s = it.en.map((c) => c.text).join(' ');
    check(w, !seen.has(s), '같은 문장이 두 번 있어요');
    seen.add(s);
    check(w, !/[.?!]$/.test(it.en[it.en.length - 1].text), '마지막 카드에 부호를 붙이지 마세요 (end 로 적어요)');
  }
});
// 🔧 문법 연습장
const { GRAM_SUBJECTS, GRAM_TAIL, GRAM_BASKET, gramKind } = ctx.window;
check('문법', GRAM_SUBJECTS.some((x) => x.one) && GRAM_SUBJECTS.some((x) => !x.one), '꼬리 붙임/안 붙임 누가가 모두 있어야 해요');
for (const x of GRAM_SUBJECTS) for (const k of ['en', 'ko', 'icon', 'who']) check(`누가 ${x.en}`, filled(x[k]), `${k} 가 비었어요`);
for (const [base, third, tail, ko] of GRAM_TAIL) {
  check(`꼬리 ${base}`, gramKind(base, third) !== null, `${base} → ${third} 가 규칙과 안 맞아요`);
  check(`꼬리 ${base}`, filled(tail) && filled(ko), '뒤에 오는 말이나 뜻이 비었어요');
}
const kinds = { s: 0, vy: 0, es: 0, ies: 0, special: 0 };
for (const [base, third, ko] of GRAM_BASKET) {
  const k = gramKind(base, third);
  check(`바구니 ${base}`, k !== null && filled(ko), `${base} → ${third} 가 규칙과 안 맞거나 뜻이 없어요`);
  if (k === 's' && /y$/.test(base)) kinds.vy++; else if (k) kinds[k]++;
}
check('바구니', kinds.s >= 3 && kinds.vy >= 1 && kinds.es >= 4 && kinds.ies >= 3 && kinds.special >= 1, `한 판(+s 3, 모음+y 1, es 4, ies 3, 특별 1)을 채울 동사가 모자라요 ${JSON.stringify(kinds)}`);
// 문장 속 동사 꼬리 표시(+)
for (const st of STAGES) for (const it of st.items) for (const c of it.en) {
  if (!c.tail) continue;
  check(`문장 ${it.key}`, c.role === 'V' && c.tail.pre + c.tail.tail + c.tail.post === c.text, `꼬리 표시가 이상해요: ${c.text}`);
  check(`문장 ${it.key}`, gramKind(c.tail.pre + (c.tail.tail === 'ies' ? 'y' : ''), c.tail.pre + c.tail.tail) !== null, `꼬리 ${c.text} 가 s·es·ies 규칙과 안 맞아요`);
}

// 📚 단어
const { WORD_PACKS, WORDS, WORD_POS } = ctx.window;
const seenW = new Set();
const { WORD_LEVELS } = ctx.window;
const seenP = new Set();
for (const pk of WORD_PACKS) { check(`묶음 ${pk.id}`, !seenP.has(pk.id), '묶음 id 가 겹쳐요'); seenP.add(pk.id); check(`묶음 ${pk.id}`, !!WORD_LEVELS[pk.level], `level "${pk.level}" 이 없어요`); }
for (const pk of WORD_PACKS) {
  check(`묶음 ${pk.id}`, filled(pk.emoji) && filled(pk.title) && pk.words.length >= 5, '그림·이름이 있고 단어가 5개 이상이어야 해요');
  for (const w of pk.words) {
    const where = `단어 ${w.en}`;
    check(where, !seenW.has(w.en.toLowerCase()), '같은 단어가 두 번 있어요');
    seenW.add(w.en.toLowerCase());
    for (const k of ['en', 'ko', 'emoji', 'ex', 'exKo']) check(where, filled(w[k]), `${k} 가 비었어요`);
    check(where, !!WORD_POS[w.pos], `종류 "${w.pos}" 가 없어요 (n·v·a·t)`);
    check(where, (w.ex.match(/\{/g) || []).length === 1, '예문에 {빈칸}이 꼭 하나 있어야 해요');
    // 빈칸 모양은 단어 그대로이거나 꼬리(s·es·ies)가 붙은 모양
    const f = w.form.toLowerCase(); const e = w.en.toLowerCase();
    const ok = f === e || [e + 's', e + 'es', e.replace(/y$/, 'ies')].includes(f);
    check(where, ok, `빈칸 "${w.form}" 이 단어 "${w.en}" 의 모양이 아니에요`);
  }
}
check('단어', WORDS.length >= 100, '단어가 너무 적어요');

console.log(bad ? `\n✗ ${bad}개 문제` : `✓ ${STAGES.length}단계 · ${count}문장 · 단어 ${WORDS.length}개 모두 괜찮아요`);
process.exit(bad ? 1 : 0);
