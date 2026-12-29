// 5학년 2학기 응용·심화 문제 종류 더하기 + 🏔️ 최상위 유형 더하기 (2026-12) — 여러 단원이 함께 쓰는 도구
//   data.want 에 정답을 넣어 두면 vWant 가 수·분수·보기 답을 확인한다.
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const F = M5.frac, D = M5.dec;
  const NA = (v, unit) => (unit ? { type: 'num', value: String(v), unit } : { type: 'num', value: String(v) });
  const FA = (f, unit) => (unit ? { type: 'frac', value: F.key(f), unit } : { type: 'frac', value: F.key(f) });
  // 수 오답 패턴 정리: 0보다 크고, 정답과 다르고, 서로 겹치지 않는 것만
  const P = (list, ans) => {
    const seen = new Set([D.str(D.parse(String(ans)))]);
    return list.filter((pt) => {
      const d = D.parse(String(pt.value));
      if (!d || d.n <= 0 || d.s > 3 || D.toNumber(d) > 5e6) return false;
      const k = D.str(d);
      if (seen.has(k)) return false;
      seen.add(k); pt.value = k; return true;
    });
  };
  // 분수 오답 패턴 정리
  const FP = (list, ans) => {
    const seen = new Set([F.key(ans)]);
    return list.filter((pt) => {
      const f = F.parse(pt.value);
      if (!f || f.n <= 0 || f.d > 200) return false;
      const k = F.key(f);
      if (seen.has(k)) return false;
      seen.add(k); pt.value = k; return true;
    });
  };
  const vWant = (p) => {
    const a = p.answer;
    if (a.type === 'choice') return a.options[a.value].text === p.data.ans;
    if (a.type === 'frac') return F.eq(a.value, p.data.want);
    return D.eq(a.value, String(p.data.want));
  };
  // 짧은 마지막 힌트("2묶음")는 "구하는 답: 2묶음"처럼 문장으로
  const wrap = (o) => {
    const b = o.build;
    o.build = function (...args) {
      const p = b.apply(this, args);
      if (p && Array.isArray(p.hints)) p.hints = p.hints.map((h) => (h.length > 5 ? h : `구하는 답: ${h}`));
      return p;
    };
    return o;
  };
  const mkA = (unit) => (o) => wrap(Object.assign({ unit, style: 'A', levels: [1, 4], verify: vWant }, o));
  const mkTOP = (unit) => (o) => wrap(Object.assign({ unit, style: 'A', levels: [4, 4], tier: 'top', verify: vWant }, o));
  const won = (v) => `${Number(v).toLocaleString('ko-KR')}원`;
  const who = (r) => r.pick(M5.words.names);
  // 소수 계산 (글자로 주고받기)
  const S = (x) => D.str(D.parse(typeof x === 'object' ? x : String(x)));
  const dmul = (...xs) => S(xs.map(String).reduce((a, b) => D.mul(a, b)));
  const dadd = (...xs) => S(xs.map(String).reduce((a, b) => D.add(a, b)));
  const dsub = (a, b) => S(D.sub(String(a), String(b)));
  const dec = (n, s) => S(D.make(n, s));
  M5.plus = { NA, FA, P, FP, vWant, mkA, mkTOP, won, who, S, dmul, dadd, dsub, dec };
})();
