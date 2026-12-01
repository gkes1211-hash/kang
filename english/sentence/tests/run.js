// 영어 문장 블록 데이터 확인:  node english/sentence/tests/run.js
// 문장을 더한 뒤 돌려서 빠진 칸이나 순서 실수가 없는지 봐요.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data.js'), 'utf8'), ctx, { filename: 'data.js' });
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
console.log(bad ? `\n✗ ${bad}개 문제` : `✓ ${STAGES.length}단계 · ${count}문장 모두 괜찮아요`);
process.exit(bad ? 1 : 0);
