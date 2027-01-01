// ⚡ 연산 연습: 6학년 1학기 계산을 빠르고 정확하게 (단원을 만들 때마다 종류를 더해요)
//   종류(CATS)마다 단계 1~3, 한 판에 10문제. 정확도 100%이면서 문제당 평균 시간이 목표(target) 안이면 통과 → 다음 단계가 열린다.
//   gen(r, lv) → { text, type: 'frac' | 'num', value }   (value: 분수는 F.key, 수는 D.str)
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const D = M5.dec, F = M5.frac, T = M5.text, G = M5.grade;
  const j = T.j;
  const M = F.mk, K = F.key;
  const ROUND = 10;

  const proper = (r, dMin, dMax) => { for (;;) { const d = r.int(dMin, dMax), n = r.int(1, d - 1); if (F.gcd(n, d) === 1) return [n, d]; } };
  const fr = (f) => ({ type: 'frac', value: K(f) });
  const ok = (f) => { f = F.parse(f); return f.d <= 100 && f.n / f.d < 500; };
  const ds = (n, s) => D.str(D.make(n, s));
  const nm = (v) => ({ type: 'num', value: D.str(D.parse(v)) });
  const comma = (n) => Number(n).toLocaleString('ko-KR');

  const CATS = [
    {
      id: 'nn', unit: 1, name: '(자연수) ÷ (자연수)', ex: '3 ÷ 4', target: [6, 8, 10],
      gen(r, lv) {
        for (;;) {
          const b = r.int(2, lv === 1 ? 9 : 15), a = lv === 1 ? r.int(1, b - 1) : r.int(b + 1, lv === 2 ? 3 * b : 5 * b);
          if (a % b === 0) continue;
          if (lv === 3 && F.gcd(a, b) === 1) continue;
          if (lv === 1 && F.gcd(a, b) > 1 && r.chance(0.6)) continue;
          return { text: `${a} ÷ ${b}`, ...fr(F.make(a, b)) };
        }
      },
    },
    {
      id: 'fn', unit: 1, name: '(분수) ÷ (자연수)', ex: '⟪6/7⟫ ÷ 3', target: [7, 10, 13],
      gen(r, lv) {
        for (;;) {
          const k = r.int(2, 9), [n, d] = proper(r, 2, lv === 3 ? 15 : 12);
          const div = n % k === 0;
          if (lv === 1 && !div) continue;
          if (lv === 2 && div) continue;
          if (lv === 3 && F.gcd(n, k) === 1) continue;
          const res = F.mul(F.make(n, d), F.make(1, k));
          if (!ok(res)) continue;
          return { text: `${M(F.make(n, d))} ÷ ${k}`, ...fr(res) };
        }
      },
    },
    {
      id: 'mn', unit: 1, name: '(대분수) ÷ (자연수)', ex: '⟪2 1/4⟫ ÷ 3', target: [12, 16, 22],
      gen(r, lv) {
        for (;;) {
          const k = r.int(2, lv === 1 ? 5 : 9), [n, d] = proper(r, 2, lv === 3 ? 9 : 7);
          const f = F.mixed(r.int(1, lv === 1 ? 3 : 6), n, d);
          const div = f.n % k === 0;
          if (lv === 1 && !div) continue;
          const res = F.mul(f, F.make(1, k));
          if (!ok(res)) continue;
          return { text: `${M(f)} ÷ ${k}`, ...fr(res) };
        }
      },
    },
    {
      id: 'parts', unit: 2, name: '꼭짓점 · 면 · 모서리의 수', ex: '오각기둥의 모서리', target: [5, 6, 9],
      gen(r, lv) {
        const NM = ['', '', '', '삼', '사', '오', '육', '칠', '팔', '구', '십', '십일', '십이'];
        const P = { v: (n) => 2 * n, f: (n) => n + 2, e: (n) => 3 * n }, Y = { v: (n) => n + 1, f: (n) => n + 1, e: (n) => 2 * n };
        const W = { v: '꼭짓점', f: '면', e: '모서리' };
        const n = r.int(3, 12), w = r.pick(['v', 'f', 'e']);
        const kind = lv === 1 ? 'p' : lv === 2 ? 'y' : r.pick(['p', 'y']);
        const val = (kind === 'p' ? P : Y)[w](n);
        if (lv === 3 && r.chance(0.5)) {
          // 거꾸로: 면이 ○개인 각기둥의 모서리
          const w2 = r.pick(['v', 'f', 'e'].filter((x) => x !== w));
          return { text: `${W[w]}이 ${val}개인 각${kind === 'p' ? '기둥' : '뿔'}의 ${W[w2]}`.replace('모서리이', '모서리가'), type: 'num', value: String((kind === 'p' ? P : Y)[w2](n)) };
        }
        return { text: `${NM[n]}각${kind === 'p' ? '기둥' : '뿔'}의 ${W[w]}`, type: 'num', value: String(val) };
      },
    },
    {
      id: 'dn', unit: 3, name: '(소수) ÷ (자연수)', ex: '7.38 ÷ 3', target: [8, 11, 14],
      gen(r, lv) {
        // 단계 1: 몫이 1보다 큰 / 단계 2: 몫이 1보다 작은·몫에 0이 있는 / 단계 3: 0을 내려 계산
        for (;;) {
          const n = r.int(2, 9);
          let q;
          if (lv === 1) q = r.chance(0.4) ? r.int(11, 99) * 10 : r.int(101, 999);
          else if (lv === 2) q = r.chance(0.5) ? r.int(11, 99) : r.int(1, 9) * 100 + r.int(1, 9);
          else q = r.int(105, 999);
          const A = q * n;
          // 나누어지는 수: lv 3은 끝자리 0을 지워 소수 한 자리
          if (lv === 3) { if (A % 10 !== 0 || q % 10 === 0) continue; }
          if (lv === 1 && q % 10 === 0 && A % 10 !== 0) continue;
          const a = lv === 3 ? ds(A / 10, 1) : ds(A, 2);
          if (lv === 1 && D.toNumber(D.parse(a)) < n) continue;
          return { text: `${a} ÷ ${n}`, ...nm(ds(q, 2)) };
        }
      },
    },
    {
      id: 'nd', unit: 3, name: '(자연수) ÷ (자연수)의 몫을 소수로', ex: '11 ÷ 4', target: [7, 10, 13],
      gen(r, lv) {
        for (;;) {
          const n = lv === 1 ? r.pick([2, 5]) : lv === 2 ? r.pick([4, 5, 8, 20, 25]) : r.pick([8, 12, 15, 16, 24, 40]);
          const a = r.int(1, n * (lv === 1 ? 9 : 6));
          if (a % n === 0) continue;
          let s = 0, x = a;
          while (x % n !== 0 && s < 4) { x *= 10; s++; }
          if (x % n !== 0 || s > 3) continue;
          return { text: `${a} ÷ ${n}`, ...nm(ds(x / n, s)) };
        }
      },
    },
    {
      id: 'rp', unit: 4, name: '비율을 백분율로', ex: '⟪3/4⟫ → □ %', target: [6, 8, 10],
      gen(r, lv) {
        // 단계 1: 소수 → % / 단계 2: 분수 → % / 단계 3: 비 → %
        for (;;) {
          if (lv === 1) { const p = r.chance(0.8) ? r.int(1, 99) : r.int(101, 250); return { text: `${ds(p, 2)} → □ %`, ...nm(String(p)) }; }
          const b = r.pick(lv === 2 ? [2, 4, 5, 10, 20, 25, 50] : [8, 16, 20, 25, 40, 50, 200, 250]), a = r.int(1, lv === 2 ? b - 1 : b + Math.floor(b / 2));
          if (a === b) continue;
          const x = a * 100;
          let s = 0, y = x;
          while (y % b !== 0 && s < 1) { y *= 10; s++; }
          if (y % b !== 0) continue;
          const g = F.gcd(a, b);
          if (lv === 2 && g !== 1) continue;
          return { text: lv === 2 ? `⟪${a}/${b}⟫ → □ %` : `${a} : ${b}의 비율 → □ %`, ...nm(ds(y / b, s)) };
        }
      },
    },
    {
      id: 'pr', unit: 4, name: '백분율을 소수로', ex: '35 % → □', target: [6, 8, 10],
      gen(r, lv) {
        // 단계 1: 두 자리 % / 단계 2: 한 자리·100 넘는 % / 단계 3: 소수 %
        if (lv === 1) { const p = r.int(10, 99); return { text: `${p} % → □ (소수)`, ...nm(ds(p, 2)) }; }
        if (lv === 2) { const p = r.chance(0.5) ? r.int(1, 9) : r.int(101, 350); return { text: `${p} % → □ (소수)`, ...nm(ds(p, 2)) }; }
        const p = r.int(1, 999);
        if (p % 10 === 0) return { text: `${ds(p * 10 + 5, 2)} % → □ (소수)`, ...nm(ds(p * 10 + 5, 4)) };
        return { text: `${ds(p, 1)} % → □ (소수)`, ...nm(ds(p, 3)) };
      },
    },
  ];

  // 아이가 쓴 글자를 채점: { ok } / { form: 'reduce'|'improper' } / { invalid } / { ok: false }
  function judge(prob, str) {
    const s = String(str || '').trim().replace(/\s+/g, ' ').replace(/,/g, '');
    if (!s) return { empty: true };
    if (prob.type === 'frac') {
      let m, inp = null;
      if ((m = /^(\d+)$/.exec(s))) inp = { w: m[1], n: '', d: '' };
      else if ((m = /^(\d+)\/(\d+)$/.exec(s))) inp = { w: '', n: m[1], d: m[2] };
      else if ((m = /^(\d+) (\d+)\/(\d+)$/.exec(s))) inp = { w: m[1], n: m[2], d: m[3] };
      if (!inp) return { invalid: '분수는 3/4, 대분수는 2 3/4처럼 띄어 써요.' };
      return G.grade({ answer: { type: 'frac', value: prob.value }, patterns: [] }, inp);
    }
    const d = D.parse(s);
    if (!d) return { invalid: '수로 써 주세요.' };
    return { ok: D.eq(d, prob.value) };
  }

  function makeRound(cat, lv, rng) {
    const seen = new Set(), out = [];
    for (let i = 0; out.length < ROUND && i < 400; i++) {
      const p = cat.gen(rng, lv);
      if (seen.has(p.text) && i < 300) continue;
      seen.add(p.text);
      out.push(p);
    }
    return out;
  }

  const answerText = (p) => (p.type === 'frac' ? M(p.value) : p.value);

  M5.drill = { CATS, ROUND, judge, makeRound, answerText };
})();
