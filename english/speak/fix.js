// ✍️ 직접 쓰기 · 문법 고치기
// 인터넷이 되면 LanguageTool(무료 문법 검사, 열쇠 필요 없음)에 물어보고,
// 안 되면 폰 안에서 간단한 것(첫 글자 대문자, i→I, 마침표, a/an)만 봐요.
(function () {
  'use strict';
  const URL_LT = 'https://api.languagetool.org/v2/check';

  // 자주 나오는 규칙 → 짧은 한국어 설명
  const RULE_KO = [
    [/AGREEMENT|SVA|HE_VERB|NON3PRS|3SG|PRP_VBZ|BASEFORM/, '주어와 동사 짝이 안 맞아요 (He goes / I go)'],
    [/EN_A_VS_AN/, '모음 소리 앞은 an, 아니면 a (an apple / a cup)'],
    [/UPPERCASE_SENTENCE_START/, '문장 첫 글자는 대문자'],
    [/I_LOWERCASE|LOWERCASE_I/, '"나"를 뜻하는 I는 항상 대문자'],
    [/MORFOLOGIK|SPELL|TYPO/, '철자가 틀린 것 같아요'],
    [/PUNCTUATION_PARAGRAPH_END|PUNCT|COMMA/, '문장 부호(. , ?)를 확인해요'],
    [/WHITESPACE|DOUBLE_SPACE/, '띄어쓰기가 두 번 들어갔어요'],
    [/PAST|TENSE|VBD|HAVE_PART|DID_BASEFORM/, '시제(과거·현재)를 확인해요'],
    [/PLURAL|MANY_NN|NUM_NN|CD_NN|HAD_TWO/, '여러 개면 -s를 붙여요'],
    [/DT_|DET|ARTICLE|THE_/, 'a / the 를 확인해요'],
    [/PREP|IN_ON|AT_/, '전치사(in, on, at…)를 확인해요'],
    [/CONFUS|EN_CONFUSION|THEN_THAN|YOUR_YOU|ITS_IT/, '헷갈리기 쉬운 낱말이에요'],
  ];
  const CAT_KO = {
    TYPOS: '철자', GRAMMAR: '문법', PUNCTUATION: '문장 부호', CASING: '대문자', CONFUSED_WORDS: '헷갈리는 낱말',
    TYPOGRAPHY: '띄어쓰기·기호', STYLE: '표현', REDUNDANCY: '겹친 말', COLLOCATIONS: '어울리는 말', SEMANTICS: '뜻', MISC: '기타',
  };
  function hintKo(m) {
    const id = (m.rule && m.rule.id) || '';
    for (const [re, ko] of RULE_KO) if (re.test(id)) return ko;
    const cat = m.rule && m.rule.category && m.rule.category.id;
    return CAT_KO[cat] ? `${CAT_KO[cat]}을 확인해요` : '여기를 확인해요';
  }

  const hasKo = (s) => /[ㄱ-ㆎ가-힣]/.test(s);

  // 폰 안에서 하는 간단한 검사: LanguageTool과 같은 모양 {offset,length,replacements,hint}
  function quick(text) {
    const out = [];
    const add = (offset, length, value, hint) => out.push({ offset, length, replacements: [value], hint, message: '' });
    let m;
    const first = text.search(/[A-Za-z]/);
    if (first >= 0 && /[a-z]/.test(text[first]) && !/^i\b/.test(text.slice(first))) add(first, 1, text[first].toUpperCase(), '문장 첫 글자는 대문자');
    const reI = /(^|[^A-Za-z'])(i)(?=$|[^A-Za-z]|'[a-z])/g;
    while ((m = reI.exec(text))) add(m.index + m[1].length, 1, 'I', '"나"를 뜻하는 I는 항상 대문자');
    const reA = /\b([Aa])\s+([aeiouAEIOU][a-z]*)/g;
    while ((m = reA.exec(text))) if (!/^(u[nr]i|use|usu|one|eu)/i.test(m[2])) add(m.index, 1, m[1] === 'A' ? 'An' : 'an', '모음 소리 앞은 an (an apple)');
    const reSp = / {2,}/g;
    while ((m = reSp.exec(text))) add(m.index, m[0].length, ' ', '띄어쓰기가 두 번 들어갔어요');
    const t = text.replace(/\s+$/, '');
    if (t && !/[.?!]$/.test(t)) add(t.length, 0, '.', '문장 끝에 마침표(.)나 물음표(?)');
    return out.sort((a, b) => a.offset - b.offset);
  }

  // 원래 낱말을 살린 제안을 앞으로 (two cat → two cats 가 to cat 보다 먼저)
  function order(orig, reps) {
    const o = orig.toLowerCase();
    const keep = (r) => { const l = r.toLowerCase(); return l.startsWith(o) || (o.length > 2 && l.includes(o)) ? 0 : 1; };
    return reps.map((r, i) => [r, i]).sort((a, b) => keep(a[0]) - keep(b[0]) || a[1] - b[1]).map((x) => x[0]);
  }

  // 문법 검사: {matches, online} — matches는 [{offset,length,replacements:[문자열],hint,message}]
  async function check(text) {
    const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctl && setTimeout(() => ctl.abort(), 10000);
    try {
      const body = new URLSearchParams({ text, language: 'en-US' });
      const res = await fetch(URL_LT, { method: 'POST', body, signal: ctl ? ctl.signal : undefined });
      if (res.status === 429) return { matches: quick(text), online: false, why: 'busy' };
      if (!res.ok) throw new Error('http ' + res.status);
      const data = await res.json();
      const matches = (data.matches || []).map((x) => ({
        offset: x.offset, length: x.length,
        replacements: order(text.slice(x.offset, x.offset + x.length), (x.replacements || []).slice(0, 3).map((r) => r.value)),
        hint: hintKo(x), message: x.shortMessage || x.message || '',
      }));
      // 인터넷 검사가 놓치는 첫 글자·마침표는 폰에서 한 번 더
      for (const q of quick(text)) if (!matches.some((x) => x.offset <= q.offset && q.offset < x.offset + Math.max(x.length, 1))) matches.push(q);
      return { matches: matches.sort((a, b) => a.offset - b.offset), online: true };
    } catch (e) {
      return { matches: quick(text), online: false, why: 'offline' };
    } finally { if (timer) clearTimeout(timer); }
  }

  // 고친 말 하나 적용 → 새 글과, 뒤쪽 표시들의 자리 옮기기
  function apply(text, matches, i, value) {
    const m = matches[i];
    const next = text.slice(0, m.offset) + value + text.slice(m.offset + m.length);
    const d = value.length - m.length;
    const rest = matches.filter((_, j) => j !== i).map((x) => (x.offset > m.offset ? { ...x, offset: x.offset + d } : x))
      .filter((x) => x.offset + x.length <= next.length);
    return { text: next, matches: rest };
  }
  // 첫 번째 제안으로 모두 고치기 (뒤에서부터)
  function applyAll(text, matches) {
    let t = text;
    let edge = Infinity; // 겹치는 표시는 건너뛰기
    [...matches].filter((m) => m.replacements.length).sort((a, b) => b.offset - a.offset).forEach((m) => {
      if (m.offset + m.length > edge) return;
      t = t.slice(0, m.offset) + m.replacements[0] + t.slice(m.offset + m.length);
      edge = m.offset;
    });
    return t;
  }

  window.FIX = { check, quick, apply, applyAll, hasKo, hintKo, order };
})();
