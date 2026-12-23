// 5학년 2학기 2단원 분수의 곱셈 — 응용·심화 문제 종류 더하기 + 🏔️ 최상위 유형 더하기 (2026-12)
(function () {
  'use strict';
  const M5 = globalThis.M5;
  const T = M5.text, F = M5.frac, X = M5.plus;
  const j = T.j;
  const { NA, FA, P, FP } = X;
  const A = X.mkA(2), TOP = X.mkTOP(2);
  const form = M5.topForm;
  const M = F.mk;
  const ok = (f) => { f = F.parse(f); return f.d <= 100; };
  const proper = (r, dMax = 9, dMin = 2) => { const d = r.int(dMin, dMax), n = r.int(1, d - 1); return F.gcd(n, d) === 1 ? F.make(n, d) : null; };
  const mixed = (r, dMax = 6, wMax = 3) => { const d = r.int(2, dMax), n = r.int(1, d - 1); return F.gcd(n, d) === 1 ? F.mixed(r.int(1, wMax), n, d) : null; };
  const one = F.make(1, 1);
  const NAMES_N = ['정삼각형', '정사각형', '정오각형', '정육각형'];

  // ======================================================================
  // u2s2 (자연수)×(분수): 단위 바꾸기 (응용)
  const UNITS = [['1 m', 100, 'cm'], ['1시간', 60, '분'], ['1 kg', 1000, 'g'], ['1 L', 1000, 'mL'], ['하루', 24, '시간']];
  const s2unit = A({
    id: 'u2s2-unitconv', sub: 'u2s2', tiers: [2], styleName: '단위를 바꾸어 나타내기',
    build(r) {
      const [u1, u2] = r.sample(UNITS, 2);
      const a = r.pick([2, 3, 4, 5, 6, 8, 10, 12, 20, 25].filter((d) => u1[1] % d === 0)), b = r.pick([2, 3, 4, 5, 6, 8, 10, 12, 20, 25].filter((d) => u2[1] % d === 0));
      const na = r.int(1, a - 1), nb = r.int(1, b - 1);
      if (F.gcd(na, a) !== 1 || F.gcd(nb, b) !== 1) return null;
      const x = u1[1] / a * na, y = u2[1] / b * nb;
      return {
        text: `${u1[0]}의 ${j(M(F.make(na, a)), '은/는')} 몇 ${u1[2]}이고, ${u2[0]}의 ${j(M(F.make(nb, b)), '은/는')} 몇 ${u2[2]}인지 구해서 두 수를 더하세요.`,
        answer: NA(x + y),
        patterns: P([{ value: u1[1] / a + u2[1] / b, cause: 'calc', msg: '분자도 곱해요.' }, { value: x, cause: 'condition', msg: '두 수를 더해요.' }], x + y),
        hints: [`${u1[0]} = ${u1[1]} ${u1[2]}, ${u2[0]} = ${u2[1]} ${u2[2]}`, `${u1[1]} × ${M(F.make(na, a))} = ${x}, ${u2[1]} × ${M(F.make(nb, b))} = ${y}`, `${x} + ${y} = ${x + y}`],
        solution: [`${u1[1]} × ${M(F.make(na, a))} = ${x}(${u1[2]})`, `${u2[1]} × ${M(F.make(nb, b))} = ${y}(${u2[2]})`, `${x} + ${y} = ${x + y}`],
        key: `u2s2-unitconv|${u1[0]}|${na}/${a}|${u2[0]}|${nb}/${b}`,
        data: { want: x + y },
      };
    },
  });

  // u2s2: 두 곱의 크기 비교 (심화)
  const s2cmp = A({
    id: 'u2s2-twoprod', sub: 'u2s2', tiers: [3], styleName: '두 곱의 차 구하기',
    build(r) {
      const f1 = proper(r, 9), f2 = proper(r, 9);
      if (!f1 || !f2) return null;
      const a = r.int(2, 15), b = r.int(2, 15);
      const p1 = F.mul(a, f1), p2 = F.mul(b, f2);
      const c = F.cmp(p1, p2);
      if (c === 0) return null;
      const want = c > 0 ? F.sub(p1, p2) : F.sub(p2, p1);
      if (!ok(want)) return null;
      return {
        text: `㉠ ${a} × ${M(f1)}, ㉡ ${b} × ${M(f2)} — 두 곱 중 큰 것에서 작은 것을 빼면 얼마인가요?`,
        answer: FA(want),
        patterns: FP([{ value: F.add(p1, p2), cause: 'condition', msg: '합이 아니라 차예요.' }, { value: F.sub(F.make(a * F.parse(f1).n, 1), F.make(0, 1)), cause: 'calc', msg: '분모는 그대로 두어야 해요.' }], want),
        hints: ['(자연수) × (분수)는 자연수와 분자를 곱해요.', `㉠ = ${M(p1)}, ㉡ = ${M(p2)}`, `${M(c > 0 ? p1 : p2)} - ${M(c > 0 ? p2 : p1)} = ${M(want)}`],
        solution: [`㉠: ${a} × ${M(f1)} = ${M(p1)}`, `㉡: ${b} × ${M(f2)} = ${M(p2)}`, `차: ${M(c > 0 ? p1 : p2)} - ${M(c > 0 ? p2 : p1)} = ${M(want)}`],
        key: `u2s2-twoprod|${a}|${F.key(f1)}|${b}|${F.key(f2)}`,
        data: { want },
      };
    },
  });

  // u2s3 진분수의 곱셈: 단위분수의 곱 □ (응용)
  const s3unit = A({
    id: 'u2s3-unitfind', sub: 'u2s3', tiers: [2], styleName: '단위분수의 곱에서 □ 찾기',
    build(r) {
      const a = r.int(2, 9), b = r.int(2, 9);
      const back = r.chance(0.5);
      const want = back ? b : a * b;
      return {
        text: back ? `⟪1/${a}⟫에 분자가 1인 어떤 분수를 곱했더니 ${j(`⟪1/${a * b}⟫`, '이/가')} 되었어요. 어떤 분수의 분모는 얼마인가요?` : `⟪1/${a}⟫ × ⟪1/${b}⟫의 곱은 분자가 1인 분수예요. 이 곱의 분모는 얼마인가요?`,
        answer: NA(want),
        patterns: P(back ? [{ value: a * b - a, cause: 'concept', msg: '단위분수끼리 곱하면 분모끼리 곱해요.' }, { value: a * a * b, cause: 'calc', msg: '곱해서 ' + a * b + '가 되는 수를 찾아요.' }] : [{ value: a + b, cause: 'concept', msg: '분모끼리 더하지 않고 곱해요.' }], want),
        hints: ['분자가 1인 분수끼리 곱하면 분자는 1, 분모는 두 분모의 곱이에요.', back ? `${a} × (어떤 분수의 분모) = ${a * b}` : `분모: ${a} × ${b}`, back ? `분모: ${a * b} ÷ ${a} = ${b}` : `분모: ${a * b}`],
        solution: [back ? `어떤 분수의 분모: ${a * b} ÷ ${a} = ${b}` : `곱의 분모: ${a} × ${b} = ${a * b}`],
        key: `u2s3-unitfind|${a}|${b}|${back}`,
        data: { want },
      };
    },
  });

  // u2s3: 쓰고 남은 양 (심화)
  const s3rest = A({
    id: 'u2s3-useleft', sub: 'u2s3', tiers: [3], styleName: '쓰고 남은 양의 몇 분의 몇',
    build(r) {
      const L = proper(r, 9, 3), u = proper(r, 6);
      if (!L || !u) return null;
      const ask = r.pick(['used', 'left']);
      const used = F.mul(L, u), left = F.sub(L, used);
      const want = ask === 'used' ? used : left;
      const thing = r.pick([['리본', 'm'], ['우유', 'L'], ['밀가루', 'kg']]);
      return {
        text: `${thing[0]} ${M(L)} ${thing[1]} 중에서 ${M(u)}만큼을 사용했어요. ${ask === 'used' ? '사용한' : '남은'} ${thing[0]}는 몇 ${thing[1]}인가요?`.replace(`${thing[0]}는`, j(thing[0], '은/는')),
        answer: FA(want, thing[1]),
        patterns: FP([{ value: ask === 'used' ? left : used, cause: 'condition', msg: ask === 'used' ? '남은 양이에요.' : '사용한 양이에요. 남은 양을 구해요.' }, { value: ask === 'used' ? u : F.sub(one, u), cause: 'concept', msg: `${M(L)}의 몇 분의 몇이에요. 곱해요.` }], want),
        hints: [`사용한 양 = ${M(L)} × ${M(u)}`, `사용한 양: ${M(used)} ${thing[1]}`, ask === 'used' ? `답: ${M(used)} ${thing[1]}` : `남은 양: ${M(L)} - ${M(used)} = ${M(left)}`],
        solution: [`사용한 양: ${M(L)} × ${M(u)} = ${M(used)}`, ...(ask === 'used' ? [] : [`남은 양: ${M(L)} - ${M(used)} = ${M(left)}`])],
        key: `u2s3-useleft|${F.key(L)}|${F.key(u)}|${ask}|${thing[0]}`,
        data: { want },
      };
    },
  });

  // ======================================================================
  // 🏔️ 최상위
  // u2s1: 정다각형 둘레·철사
  const t1poly = TOP({
    id: 'u2s1-top-polywire', sub: 'u2s1', styleName: '최상위: 정다각형을 만드는 철사',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const s = mixed(r, 9, 4);
      if (!s) return null;
      const k = r.int(3, 6), nm = NAMES_N[k - 3];
      if (f === 0) {
        const want = F.mul(s, k);
        return {
          text: `한 변의 길이가 ${M(s)} cm인 ${nm}의 둘레는 몇 cm인가요?`,
          answer: FA(want, 'cm'),
          patterns: FP([{ value: F.mul(s, 4), cause: 'concept', msg: `${nm}의 변은 ${k}개예요.` }, { value: F.add(F.make(F.parts(s).w * k, 1), F.make(F.parts(s).n, F.parts(s).d)), cause: 'calc', msg: '대분수의 분수 부분도 곱해요.' }], want),
          hints: [`${nm}은 ${k}개의 변의 길이가 모두 같아요.`, `둘레 = ${M(s)} × ${k}`, `${M(s)} × ${k} = ${M(want)}`],
          solution: [`둘레: ${M(s)} × ${k} = ${M(want)}(cm)`],
          key: `u2s1-top-polywire|0|${F.key(s)}|${k}`,
          data: { want },
        };
      }
      const m = r.int(2, 5), L = F.add(F.mul(s, k * m), F.make(r.int(1, 9), 1));
      const want = F.sub(L, F.mul(s, k * m));
      return {
        text: `철사 ${M(L)} cm로 한 변이 ${M(s)} cm인 ${nm} ${m}개를 만들었어요. 남은 철사는 몇 cm인가요?`,
        answer: FA(want, 'cm'),
        patterns: FP([{ value: F.sub(L, F.mul(s, k)), cause: 'condition', msg: `${nm}을 ${m}개 만들었어요.` }, { value: F.mul(s, k * m), cause: 'condition', msg: '사용한 철사예요. 남은 철사를 구해요.' }], want),
        hints: [`${nm} 하나: ${M(s)} × ${k} = ${M(F.mul(s, k))}(cm)`, `${m}개: ${M(F.mul(s, k))} × ${m} = ${M(F.mul(s, k * m))}(cm)`, `${M(L)} - ${M(F.mul(s, k * m))} = ${M(want)}(cm)`],
        solution: [`${nm} 하나: ${M(s)} × ${k} = ${M(F.mul(s, k))}`, `${m}개: ${M(F.mul(s, k))} × ${m} = ${M(F.mul(s, k * m))}`, `남은 철사: ${M(L)} - ${M(F.mul(s, k * m))} = ${M(want)}`],
        key: `u2s1-top-polywire|1|${F.key(s)}|${k}|${m}|${F.key(L)}`,
        data: { want },
      };
    },
  });

  // u2s1: 날마다 마신 양
  const t1daily = TOP({
    id: 'u2s1-top-daily', sub: 'u2s1', styleName: '최상위: 날마다 같은 양씩',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = proper(r, 9, 3);
      if (!a) return null;
      const w = r.int(1, 3), days = 7 * w;
      const tot = F.mul(a, days);
      if (f === 0) {
        return {
          text: `${X.who(r)}는 우유를 하루에 ${M(a)} L씩 마셔요. ${w}주일 동안 마신 우유는 모두 몇 L인가요?`.replace(/^(\S+)는/, (s0, nm) => j(nm, '은/는')),
          answer: FA(tot, 'L'),
          patterns: FP([{ value: F.mul(a, w), cause: 'condition', msg: `${w}주일은 ${days}일이에요.` }, { value: F.mul(a, 7), cause: 'condition', msg: `${w}주일 동안이에요.` }], tot),
          hints: [`${w}주일 = 7 × ${w} = ${days}(일)`, `마신 양 = ${M(a)} × ${days}`, `${M(a)} × ${days} = ${M(tot)}(L)`],
          solution: [`날수: 7 × ${w} = ${days}`, `마신 우유: ${M(a)} × ${days} = ${M(tot)}(L)`],
          key: `u2s1-top-daily|0|${F.key(a)}|${w}`,
          data: { want: tot },
        };
      }
      const B = F.make(Math.ceil(F.toNumber(tot)) + r.int(1, 4), 1);
      const want = F.sub(B, tot);
      return {
        text: `물통에 물이 ${F.key(B)} L 있어요. 화분에 하루에 ${M(a)} L씩 ${w}주일 동안 물을 주었다면 물통에 남은 물은 몇 L인가요?`,
        answer: FA(want, 'L'),
        patterns: FP([{ value: F.sub(B, F.mul(a, w)), cause: 'condition', msg: `${w}주일은 ${days}일이에요.` }, { value: tot, cause: 'condition', msg: '준 물의 양이에요. 남은 물을 구해요.' }], want),
        hints: [`날수: 7 × ${w} = ${days}(일)`, `준 물: ${M(a)} × ${days} = ${M(tot)}(L)`, `남은 물: ${F.key(B)} - ${M(tot)} = ${M(want)}(L)`],
        solution: [`날수: 7 × ${w} = ${days}`, `준 물: ${M(a)} × ${days} = ${M(tot)}`, `남은 물: ${F.key(B)} - ${M(tot)} = ${M(want)}`],
        key: `u2s1-top-daily|1|${F.key(a)}|${w}|${F.key(B)}`,
        data: { want },
      };
    },
  });

  // u2s2: 하루의 시간 나누기
  const t2day = TOP({
    id: 'u2s2-top-dayhours', sub: 'u2s2', styleName: '최상위: 하루를 나누어 쓴 시간',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const opts = [F.make(1, 3), F.make(1, 4), F.make(1, 6), F.make(1, 8), F.make(1, 12), F.make(3, 8), F.make(1, 24), F.make(5, 24), F.make(1, 2)];
      const [s, sc, pl] = r.sample(opts, 3);
      const hs = F.mul(24, s), hc = F.mul(24, sc), hp = F.mul(24, pl);
      const rest = 24 - F.toNumber(hs) - F.toNumber(hc) - F.toNumber(hp);
      if (rest <= 0) return null;
      if (f === 0) {
        return {
          text: `${X.who(r)}는 하루의 ${j(M(s), '은/는')} 잠을 자고, ${j(M(sc), '은/는')} 학교에서 보내고, ${j(M(pl), '은/는')} 운동을 해요. 이 세 가지를 하고 남은 시간은 하루에 몇 시간인가요?`.replace(/^(\S+)는/, (s0, nm) => j(nm, '은/는')),
          answer: NA(rest, '시간'),
          patterns: P([{ value: F.toNumber(hs) + F.toNumber(hc) + F.toNumber(hp), cause: 'condition', msg: '세 가지에 쓴 시간이에요. 남은 시간을 구해요.' }], rest),
          hints: ['하루는 24시간이에요.', `잠 ${F.key(hs)}시간, 학교 ${F.key(hc)}시간, 운동 ${F.key(hp)}시간`, `24 - ${F.key(hs)} - ${F.key(hc)} - ${F.key(hp)} = ${rest}(시간)`],
          solution: [`잠: 24 × ${M(s)} = ${F.key(hs)}`, `학교: 24 × ${M(sc)} = ${F.key(hc)}`, `운동: 24 × ${M(pl)} = ${F.key(hp)}`, `남은 시간: 24 - ${F.key(hs)} - ${F.key(hc)} - ${F.key(hp)} = ${rest}`],
          key: `u2s2-top-dayhours|0|${F.key(s)}|${F.key(sc)}|${F.key(pl)}`,
          data: { want: rest },
        };
      }
      const m = F.mul(60, F.make(r.pick([1, 3]), 4));
      const tot = F.toNumber(hs) * 60 + F.toNumber(m);
      return {
        text: `동생은 하루의 ${j(M(s), '과/와')} 1시간의 ${M(F.make(F.toNumber(m), 60))}만큼 잠을 자요. 동생이 하루에 자는 시간은 모두 몇 분인가요?`,
        answer: NA(tot, '분'),
        patterns: P([{ value: F.toNumber(hs) + F.toNumber(m), cause: 'concept', msg: '시간을 분으로 바꾸어 더해요.' }, { value: F.toNumber(hs) * 60, cause: 'condition', msg: '1시간의 몇 분의 몇도 더해요.' }], tot),
        hints: [`하루의 ${M(s)}: 24 × ${M(s)} = ${F.key(hs)}(시간)`, `1시간의 ${M(F.make(F.toNumber(m), 60))}: 60 × ${M(F.make(F.toNumber(m), 60))} = ${F.key(m)}(분)`, `${F.key(hs)} × 60 + ${F.key(m)} = ${tot}(분)`],
        solution: [`하루의 ${M(s)}: 24 × ${M(s)} = ${F.key(hs)}(시간)`, `1시간의 ${M(F.make(F.toNumber(m), 60))}: ${F.key(m)}분`, `모두: ${F.key(hs)} × 60 + ${F.key(m)} = ${tot}(분)`],
        key: `u2s2-top-dayhours|1|${F.key(s)}|${F.key(m)}`,
        data: { want: tot },
      };
    },
  });

  // u2s2: 학생 수의 몇 분의 몇의 몇 분의 몇
  const t2class = TOP({
    id: 'u2s2-top-class', sub: 'u2s2', styleName: '최상위: 몇 분의 몇의 몇 분의 몇',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = proper(r, 5), b = proper(r, 5);
      if (!a || !b) return null;
      const da = F.parse(a).d, db = F.parse(b).d;
      const N = da * db * r.int(1, 3) * (da * db <= 6 ? 2 : 1);
      if (N < 12 || N > 40) return null;
      const boys = F.toNumber(F.mul(N, a)), g = F.toNumber(F.mul(boys, b));
      const want = f === 0 ? g : boys - g;
      if (want <= 0) return null;
      const ask = f === 0 ? '안경을 쓴 남학생은 몇 명인가요?' : '안경을 쓰지 않은 남학생은 몇 명인가요?';
      return {
        text: `${X.who(r)}네 반 학생 ${N}명 중에서 ${j(M(a), '은/는')} 남학생이고, 남학생의 ${j(M(b), '은/는')} 안경을 썼어요. ${ask}`,
        answer: NA(want, '명'),
        patterns: P([{ value: F.toNumber(F.mul(N, b)), cause: 'concept', msg: `반 전체가 아니라 남학생의 ${j(M(b), "이에요/예요")}.` }, { value: f === 0 ? boys - g : g, cause: 'condition', msg: f === 0 ? '안경을 쓰지 않은 남학생이에요.' : '안경을 쓴 남학생이에요.' }, { value: boys, cause: 'condition', msg: '남학생 수예요. 한 번 더 계산해요.' }], want),
        hints: [`남학생: ${N} × ${M(a)} = ${boys}(명)`, `안경을 쓴 남학생: ${boys} × ${M(b)} = ${g}(명)`, f === 0 ? `답: ${g}명` : `${boys} - ${g} = ${want}(명)`],
        solution: [`남학생: ${N} × ${M(a)} = ${boys}`, `안경을 쓴 남학생: ${boys} × ${M(b)} = ${g}`, ...(f === 0 ? [] : [`안경을 쓰지 않은 남학생: ${boys} - ${g} = ${want}`])],
        key: `u2s2-top-class|${f}|${N}|${F.key(a)}|${F.key(b)}`,
        data: { want },
      };
    },
  });

  // u2s2: 두 단위의 몇 분의 몇 더하기
  const t2units = TOP({
    id: 'u2s2-top-units', sub: 'u2s2', styleName: '최상위: 단위가 다른 양 더하기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const big = f === 0 ? ['m', 'cm', 100] : ['kg', 'g', 1000];
      const ds = f === 0 ? [2, 4, 5, 10, 20, 25] : [2, 4, 5, 8, 10, 20, 25, 40];
      const d1 = r.pick(ds), d2 = r.pick(ds), n1 = r.int(1, d1 - 1), n2 = r.int(1, d2 - 1), k1 = r.int(1, 4), k2 = r.int(1, 4);
      if (F.gcd(n1, d1) !== 1 || F.gcd(n2, d2) !== 1) return null;
      const a = F.make(n1, d1), b = F.make(n2, d2);
      const x = F.toNumber(F.mul(big[2], F.mixed(k1, n1, d1))), y = F.toNumber(F.mul(big[2], b)) * k2;
      const want = x + y;
      const thing = f === 0 ? ['끈', '리본'] : ['밀가루', '설탕'];
      return {
        text: `${thing[0]} ${M(F.mixed(k1, n1, d1))} ${big[0]}와 ${thing[1]} ${M(b)} ${big[0]}짜리 ${k2}개가 있어요. 모두 몇 ${big[1]}인가요?`.replace(`${big[0]}와`, big[0] === 'm' ? 'm와' : 'kg과'),
        answer: NA(want, big[1]),
        patterns: P([{ value: F.toNumber(F.mul(big[2], b)) + x, cause: 'condition', msg: `${thing[1]}는 ${k2}개예요.` }, { value: k1 * big[2] + y, cause: 'calc', msg: '대분수의 분수 부분도 바꾸어요.' }], want),
        hints: [`1 ${big[0]} = ${big[2]} ${big[1]}`, `${thing[0]}: ${big[2]} × ${M(F.mixed(k1, n1, d1))} = ${x}(${big[1]}), ${thing[1]} 한 개: ${big[2]} × ${M(b)} = ${y / k2}(${big[1]})`, `${x} + ${y / k2} × ${k2} = ${want}(${big[1]})`],
        solution: [`${thing[0]}: ${big[2]} × ${M(F.mixed(k1, n1, d1))} = ${x}`, `${thing[1]} ${k2}개: ${y / k2} × ${k2} = ${y}`, `모두: ${x} + ${y} = ${want}`],
        key: `u2s2-top-units|${f}|${k1}|${n1}/${d1}|${n2}/${d2}|${k2}`,
        data: { want },
      };
    },
  });

  // u2s3: 수 카드로 만든 두 진분수의 곱
  const t3cards = TOP({
    id: 'u2s3-top-cardprod', sub: 'u2s3', styleName: '최상위: 수 카드로 만든 진분수의 곱',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const [a, b, c, d] = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 4).sort((x, y) => x - y);
      const want = f === 0 ? F.make(a * b, c * d) : F.make(a * c, b * d);
      const other = f === 0 ? F.make(a * c, b * d) : F.make(a * b, c * d);
      return {
        text: `수 카드 ${[a, b, c, d].join(', ')}를 한 번씩 모두 사용하여 진분수 2개를 만들어 곱하려고 해요. 곱이 가장 ${f === 0 ? '작을' : '클'} 때의 곱을 구하세요.`.replace(`${d}를`, j(String(d), '을/를')),
        answer: FA(want),
        patterns: FP([{ value: other, cause: 'concept', msg: f === 0 ? '곱이 작으려면 분자는 작게, 분모는 크게 해요.' : '진분수는 분자가 분모보다 작아야 해요. 가능한 경우를 모두 비교해요.' }, { value: F.make(c * d, a * b) , cause: 'concept', msg: '진분수가 아니에요.' }], want),
        hints: f === 0 ? ['곱이 작으려면 분자 두 개를 가장 작게, 분모 두 개를 가장 크게', `분자: ${a}, ${b} / 분모: ${c}, ${d}`, `⟪${a}/${c}⟫ × ⟪${b}/${d}⟫ = ${M(want)}`] : ['진분수가 되도록 분자·분모를 나누는 방법은 두 가지뿐이에요.', `⟪${a}/${c}⟫ × ⟪${b}/${d}⟫ = ${M(other)}, ⟪${a}/${b}⟫ × ⟪${c}/${d}⟫ = ${M(want)}`, `더 큰 곱: ${M(want)}`],
        solution: f === 0 ? [`분자 ${a}, ${b}, 분모 ${c}, ${d}`, `곱: ⟪${a}/${c}⟫ × ⟪${b}/${d}⟫ = ${M(want)}`] : [`⟪${a}/${c}⟫ × ⟪${b}/${d}⟫ = ${M(other)}`, `⟪${a}/${b}⟫ × ⟪${c}/${d}⟫ = ${M(want)}`, `가장 큰 곱: ${M(want)}`],
        key: `u2s3-top-cardprod|${f}|${a}${b}${c}${d}`,
        data: { want },
      };
    },
  });

  // u2s3: 단위분수의 곱의 크기 비교
  const t3ineq = TOP({
    id: 'u2s3-top-compare', sub: 'u2s3', styleName: '최상위: 곱의 크기로 □ 찾기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const a = r.int(2, 6), N = r.int(12, 60);
      const max = Math.ceil(N / a) - 1; // a × □ < N
      if (max < 3 || N % a === 0) return null;
      const want = f === 0 ? max : max - 1;
      return {
        text: `분모가 □인 단위분수에 ${j(`⟪1/${a}⟫`, '을/를')} 곱한 값이 ⟪1/${N}⟫보다 커요. □ 안에 들어갈 수 있는 자연수${f === 0 ? ' 중 가장 큰 수를 구하세요.' : '는 모두 몇 개인가요? (단, □는 1보다 큽니다.)'}`,
        answer: NA(want, f === 0 ? '' : '개'),
        patterns: P([{ value: f === 0 ? max + 1 : max, cause: 'concept', msg: '단위분수는 분모가 작을수록 커요. 분모가 ' + N + '보다 작아야 해요.' }, { value: f === 0 ? Math.floor(N / a) * a : max + 1, cause: 'calc', msg: '□가 아니라 분모를 구했거나, 경계를 포함했어요.' }], want),
        hints: [`두 단위분수의 곱은 분모가 ${a} × □인 단위분수예요.`, `단위분수는 분모가 작을수록 크므로 ${a} × □ < ${N}`, f === 0 ? `□ < ${(N / a).toFixed(1).replace(/\.0$/, '')} → 가장 큰 자연수 ${max}` : `□는 2부터 ${max}까지 → ${max - 1}개`],
        solution: [`${a} × □ < ${N}`, `가장 큰 □: ${max}`, ...(f === 0 ? [] : [`개수: ${max} - 1 = ${want}`])],
        key: `u2s3-top-compare|${f}|${a}|${N}`,
        data: { want },
      };
    },
  });

  // u2s3: 세 번 곱하는 거리
  const t3path = TOP({
    id: 'u2s3-top-route', sub: 'u2s3', styleName: '최상위: 거리의 몇 분의 몇의 몇 분의 몇',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const D = proper(r, 9, 3), a = proper(r, 5), b = proper(r, 5);
      if (!D || !a || !b) return null;
      const walk = F.mul(D, a);
      const want = f === 0 ? F.mul(walk, b) : F.sub(D, walk);
      if (!ok(want)) return null;
      return {
        text: f === 0 ? `집에서 도서관까지의 거리는 ${M(D)} km예요. 그중 ${j(M(a), '은/는')} 걸어서 가는데, 걸어가는 길의 ${j(M(b), '은/는')} 공원 안의 길이에요. 공원 안의 길은 몇 km인가요?` : `집에서 도서관까지의 거리는 ${M(D)} km예요. 그중 ${j(M(a), '은/는')} 걸어가고 나머지는 버스를 타요. 버스를 타고 가는 거리는 몇 km인가요?`,
        answer: FA(want, 'km'),
        patterns: FP(f === 0 ? [{ value: F.mul(D, b), cause: 'concept', msg: `전체 거리가 아니라 걸어가는 길의 ${j(M(b), "이에요/예요")}.` }, { value: walk, cause: 'condition', msg: '걸어가는 거리예요. 한 번 더 곱해요.' }] : [{ value: walk, cause: 'condition', msg: '걸어가는 거리예요.' }, { value: F.sub(one, a), cause: 'concept', msg: '전체 거리에 곱해야 해요.' }], want),
        hints: [`걸어가는 거리: ${M(D)} × ${M(a)} = ${M(walk)}(km)`, f === 0 ? `공원 안의 길: ${M(walk)} × ${M(b)}` : `버스: ${M(D)} - ${M(walk)}`, `답: ${M(want)} km`],
        solution: [`걸어가는 거리: ${M(D)} × ${M(a)} = ${M(walk)}`, f === 0 ? `공원 안의 길: ${M(walk)} × ${M(b)} = ${M(want)}` : `버스: ${M(D)} - ${M(walk)} = ${M(want)}`],
        key: `u2s3-top-route|${f}|${F.key(D)}|${F.key(a)}|${F.key(b)}`,
        data: { want },
      };
    },
  });

  // u2s4: 철근의 무게
  const t4weight = TOP({
    id: 'u2s4-top-bars', sub: 'u2s4', styleName: '최상위: 1 m의 무게로 무게 구하기',
    build(r, lv, v) {
      const f = form(r, v, 2);
      const w = mixed(r, 5, 3), L1 = mixed(r, 4, 4), L2 = mixed(r, 4, 4);
      if (!w || !L1 || !L2 || F.eq(L1, L2)) return null;
      const a = F.mul(w, L1), b = F.mul(w, L2);
      const want = f === 0 ? a : F.cmp(a, b) > 0 ? F.sub(a, b) : F.sub(b, a);
      if (!ok(want)) return null;
      return {
        text: f === 0 ? `1 m의 무게가 ${M(w)} kg인 철근이 있어요. 이 철근 ${M(L1)} m의 무게는 몇 kg인가요?` : `1 m의 무게가 ${M(w)} kg인 철근을 ${M(L1)} m와 ${M(L2)} m로 잘랐어요. 두 도막의 무게의 차는 몇 kg인가요?`,
        answer: FA(want, 'kg'),
        patterns: FP(f === 0 ? [{ value: F.add(F.make(F.parts(w).w * F.parts(L1).w, 1), F.mul(F.make(F.parts(w).n, F.parts(w).d), F.make(F.parts(L1).n, F.parts(L1).d))), cause: 'concept', msg: '대분수는 가분수로 바꾸어 곱해요.' }] : [{ value: F.add(a, b), cause: 'condition', msg: '합이 아니라 차예요.' }, { value: F.cmp(L1, L2) > 0 ? F.sub(L1, L2) : F.sub(L2, L1), cause: 'condition', msg: '길이의 차예요. 무게로 바꾸어요.' }], want),
        hints: ['대분수를 가분수로 바꾸어 곱해요.', f === 0 ? `${M(w)} × ${M(L1)}` : `무게: ${M(w)} × ${M(L1)} = ${M(a)}, ${M(w)} × ${M(L2)} = ${M(b)}`, `답: ${M(want)} kg`],
        solution: f === 0 ? [`무게: ${M(w)} × ${M(L1)} = ${M(a)}`] : [`첫째 도막: ${M(w)} × ${M(L1)} = ${M(a)}`, `둘째 도막: ${M(w)} × ${M(L2)} = ${M(b)}`, `차: ${M(F.cmp(a, b) > 0 ? a : b)} - ${M(F.cmp(a, b) > 0 ? b : a)} = ${M(want)}`],
        key: `u2s4-top-bars|${f}|${F.key(w)}|${F.key(L1)}|${F.key(L2)}`,
        data: { want },
      };
    },
  });

  M5.addTemplates([s2unit, s2cmp, s3unit, s3rest, t1poly, t1daily, t2day, t2class, t2units, t3cards, t3ineq, t3path, t4weight]);
})();
