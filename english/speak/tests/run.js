// 영어 말하기 15분 내용 검사: node english/speak/tests/run.js
'use strict';
const path = require('path');
global.window = {};
const dir = path.join(__dirname, '..');
['frames.js', 'stories.js', 'talks.js', 'situations.js', 'words.js', 'dict.js', 'fix.js'].forEach((f) => require(path.join(dir, f)));
const { Grade } = require(path.join(dir, 'speech.js'));
const { FRAMES, STORIES, TALKS, SITUATIONS, WORDS, DICT, FIX } = window;

const errs = [];
const bad = (m) => errs.push(m);
const uniq = (arr, name) => { const s = new Set(); arr.forEach((x) => { if (s.has(x)) bad(`${name} 겹침: ${x}`); s.add(x); }); };
const perfect = (t) => { if (Grade.score(t, t).score < 0.99) bad(`채점이 자기 자신과 안 맞음: ${t}`); };

// 🧱 틀
if (FRAMES.length !== 40) bad(`틀이 40개가 아님: ${FRAMES.length}`);
uniq(FRAMES.map((f) => f.f), '틀');
FRAMES.forEach((f) => {
  if (!f.f.includes('~')) bad(`틀에 ~ 없음: ${f.f}`);
  if (!f.tip || !f.ko) bad(`틀 설명 빠짐: ${f.f}`);
  if (f.items.length !== 6) bad(`${f.f}: 문장이 6개가 아님`);
  f.items.forEach((it) => {
    if (!it.en || !it.ko) bad(`${f.f}: 빈 문장`);
    if (!it.en.toLowerCase().startsWith(f.stem.toLowerCase())) bad(`${f.f}: 틀로 시작하지 않음 → ${it.en}`);
    if (it.en.slice(f.stem.length).trim().length < 2) bad(`${f.f}: 바꿔 말할 부분이 없음 → ${it.en}`);
    if (!/[.?!]$/.test(it.en)) bad(`문장 끝 부호 없음: ${it.en}`);
    perfect(it.en);
  });
});

// 🙋 나의 이야기
if (STORIES.length !== 9) bad(`이야기가 9개가 아님: ${STORIES.length}`);
uniq(STORIES.map((s) => s.id), '이야기 id');
STORIES.forEach((s) => s.qs.forEach((q) => {
  if ((q.en.match(/\{\}/g) || []).length !== 1 || (q.ko.match(/\{\}/g) || []).length !== 1) bad(`${s.title}: {} 가 한 개가 아님 → ${q.q}`);
  if (!q.free && q.opts.length < 3) bad(`${s.title}: 보기가 3개보다 적음 → ${q.q}`);
  q.opts.forEach((o) => { if (!o.ko || !o.en) bad(`${s.title}: 빈 보기 → ${q.q}`); perfect(q.en.replace('{}', o.en)); });
}));

// 💬 오늘의 대화
if (TALKS.length < 12) bad(`대화 주제가 12개보다 적음: ${TALKS.length}`);
uniq(TALKS.map((t) => t.id), '대화 id');
TALKS.forEach((t) => {
  if (!t.claude || t.qs.length < 3) bad(`${t.title}: Claude 말 또는 질문 부족`);
  t.qs.forEach((q) => {
    if (!q.ask || !q.askKo) bad(`${t.title}: 질문 빠짐`);
    perfect(q.ask);
    if ((q.en.match(/\{\}/g) || []).length !== 1 || (q.ko.match(/\{\}/g) || []).length !== 1) bad(`${t.title}: {} 가 한 개가 아님 → ${q.ask}`);
    if (q.opts.length < 3) bad(`${t.title}: 보기가 3개보다 적음 → ${q.ask}`);
    q.opts.forEach((o) => { if (!o.ko || !o.en) bad(`${t.title}: 빈 보기`); perfect(q.en.replace('{}', o.en)); });
  });
});

// 🎬 상황
if (SITUATIONS.length !== 12) bad(`상황이 12개가 아님: ${SITUATIONS.length}`);
uniq(SITUATIONS.map((s) => s.id), '상황 id');
SITUATIONS.forEach((s) => {
  if (!s.claude) bad(`${s.title}: Claude 연습 말 없음`);
  const mine = s.lines.filter((l) => l[0] === 'M');
  if (mine.length < 3) bad(`${s.title}: 내 차례가 3번보다 적음`);
  s.lines.forEach((l) => {
    if (l[0] === 'T' && (!l[1] || !l[2])) bad(`${s.title}: 상대 말 빠짐`);
    if (l[0] === 'M') {
      if (!Array.isArray(l[2]) || !l[2].length || !l[3]) bad(`${s.title}: 내 말 정답/힌트 빠짐 → ${l[1]}`);
      else l[2].forEach(perfect);
    }
    if (!['T', 'M'].includes(l[0])) bad(`${s.title}: 줄 종류 이상`);
  });
});

// 🔤 단어
const words = WORDS.map((s) => s.split('|'));
words.forEach((w) => { if (w.length !== 5 || w.some((x) => !x)) bad(`단어 칸 수 이상: ${w.join('|')}`); if (!'smbe'.includes(w[4])) bad(`단어 출처 이상: ${w[0]}`); });
uniq(words.map((w) => w[0].toLowerCase()), '단어');
if (words.length < 150) bad(`단어가 너무 적음: ${words.length}`);

// 🔎 사전
let dictN = 0;
DICT.join(';').split(';').forEach((p) => {
  const t = p.trim();
  if (!t) return;
  const at = t.indexOf('=');
  if (at < 1 || !t.slice(at + 1).trim()) bad(`사전 줄 이상: ${t}`);
  dictN += t.slice(0, at).split(',').length;
});

// ✍️ 폰 안 간단 고치기
[['i like coffee', 'I like coffee.'], ['It was a apple pie.', 'It was an apple pie.'], ['I  am fine', 'I am fine.'],
  ['I have a umbrella.', 'I have an umbrella.'], ['a university is big.', 'A university is big.'], ["i'm tired today", "I'm tired today."], ['Good.', 'Good.']]
  .forEach(([a, b]) => { const got = FIX.applyAll(a, FIX.quick(a)); if (got !== b) bad(`간단 고치기: "${a}" → "${got}" (기대 "${b}")`); });
{ const t = 'I goes home', m = [{ offset: 2, length: 4, replacements: ['go'] }, { offset: 11, length: 0, replacements: ['.'] }];
  const r = FIX.apply(t, m, 0, 'go'); if (r.text !== 'I go home' || r.matches[0].offset !== 9) bad('고친 말 적용 자리 옮기기 이상'); }
if (FIX.order('two cat', ['to cat', 'two cats'])[0] !== 'two cats' || FIX.order('have', ['has', 'had'])[0] !== 'has') bad('제안 순서 이상');
if (!FIX.hasKo('나는 coffee') || FIX.hasKo('I like it')) bad('한국어 찾기 이상');

if (errs.length) { console.log(errs.join('\n')); console.log(`✗ 문제 ${errs.length}개`); process.exit(1); }
const sents = FRAMES.reduce((n, f) => n + f.items.length, 0);
console.log(`✓ 틀 ${FRAMES.length}개(${sents}문장) · 대화 ${TALKS.length}개 · 이야기 ${STORIES.length}개 · 상황 ${SITUATIONS.length}개 · 단어 ${words.length}개 · 사전 ${dictN}개 모두 괜찮아요`);
