// 🧩 나만의 블록놀이터 미션 (엔트리 "미션 해결하기"처럼 단계마다 3개씩, 점점 어렵게)
// 건물에 한 번 들어갈 때마다 한 단계(미션 3개). 상자 3개를 다 열면 다음 단계.
// map: 위에서 본 길판 ('#' 빈 땅 · '.' 길 · 'S' 출발 · 'G' 깃발 · 'c' 쿠키(모두 먹어야 도착) · 'x' 함정 · '?' 실행할 때마다 함정이 생기거나 없어지는 칸)
// dir: 처음 보는 방향 (U 위 · R 오른쪽 · D 아래 · L 왼쪽), blocks: 꾸러미에 나오는 블록, sol: 정답 한 가지 (힌트에 쓴다)
// max: 쓸 수 있는 블록 수 (반복하기를 쓰게 한다), need: 꼭 써야 하는 블록
const F = 'fwd'; const LT = 'left'; const RT = 'right'; const J = 'jump';
const rep = (n, body) => ['repeat', n, body];
const until = (body) => ['until', body];
const ifs = (cond, yes, no = []) => ['if', cond, yes, no];
const TRAP = '앞에 함정이 있다면'; const NOWAY = '앞에 길이 없다면';
const hop = ifs(TRAP, [J], [F]); // 함정이면 뛰어넘고, 아니면 앞으로

const count = (sol) => sol.reduce((n, s) => n + (typeof s === 'string' ? 1 : s[0] === 'repeat' ? 1 + count(s[2]) : s[0] === 'until' ? 1 + count(s[1]) : 1 + count(s[2]) + count(s[3] || [])), 0);
const M = (stageName, no, goal, map, dir, blocks, sol, o = {}) => ({ type: 'make', stageName, no, goal, q: `🧩 ${stageName}`, map, dir, blocks, sol, hint: `모두 ${count(sol)}개의 블록이 필요해요. 아래 힌트 그림의 ? 자리를 채워 봐요! (💡를 또 누르면 한 칸씩 알려 줘요)`, ...o });

// ---------- 1·2학년 ----------
const S1 = '1단계 앞으로 가기'; const S2 = '2단계 방향 바꾸기'; const S3 = '3단계 뛰어넘기'; const S4 = '4단계 쿠키 모두 먹기';
const A6 = M(S2, 3, '계단 길을 올라가 깃발까지 가요!', ['##.G', '#..#', 'S.##'], 'R', [F, LT, RT], [F, LT, F, RT, F, LT, F, RT, F], { tip: '왼쪽으로 돌고 한 칸, 오른쪽으로 돌고 한 칸 … 계단처럼 번갈아요.' });
const A9 = M(S3, 3, '함정을 뛰어넘고, 방향을 바꿔서 또 뛰어넘어요!', ['###G', '###.', '###x', 'S.x.'], 'R', [F, J, LT, RT], [F, J, LT, J, F]);
const B3 = M(S4, 3, '함정을 피해서 쿠키 2개를 먹고 깃발까지!', ['S.x.c', '####.', 'G.x.c'], 'R', [F, J, LT, RT], [F, J, F, RT, F, F, RT, F, J, F]);
const BAND12 = [
  M(S1, 1, '깃발까지 가 봐요! 가는 길의 쿠키는 저절로 먹어요 🍪', ['S.cG'], 'R', [F], [F, F, F], { tip: '한 칸에 "앞으로 가기" 블록 하나! 깃발까지 몇 칸일까요?' }),
  M(S1, 2, '조금 더 먼 깃발까지 가요!', ['S.c.cG'], 'R', [F], [F, F, F, F, F]),
  M(S1, 3, '이번에는 위쪽에 깃발이 있어요. 캐릭터 발밑 화살표가 보는 방향이에요!', ['G', 'c', '.', 'c', '.', 'S'], 'U', [F], [F, F, F, F, F], { tip: '"앞으로 가기"는 캐릭터가 보는 방향(화살표)으로 가요.' }),
  M(S2, 1, '길이 꺾여요! 돌기 블록으로 방향을 바꿔요.', ['##G', '##.', 'S..'], 'R', [F, LT, RT], [F, F, LT, F, F], { tip: '"돌기"는 제자리에서 방향만 바꿔요. 돈 다음에 앞으로 가요.' }),
  M(S2, 2, '위로 갔다가 오른쪽으로 꺾어요.', ['.c.G', '.###', 'S###'], 'U', [F, LT, RT], [F, F, RT, F, F, F]),
  A6,
  M(S3, 1, '함정은 "뛰어넘기"로 건너요!', ['S.x.G'], 'R', [F, J], [F, J, F], { tip: '함정 바로 앞에서 뛰어넘기! 한 번에 2칸을 가요.' }),
  M(S3, 2, '함정이 두 개! 거리마다 무엇이 있는지 세어 봐요.', ['S.x..x.G'], 'R', [F, J], [F, J, F, J, F]),
  A9,
  M(S4, 1, '쿠키를 먹고 깃발로! 쿠키를 다 먹어야 도착이에요.', ['c..G', '.###', 'S###'], 'U', [F, LT, RT], [F, F, RT, F, F, F]),
  M(S4, 2, '막다른 길 끝의 쿠키도 먹고 돌아와요!', ['c##', '.##', 'S.G'], 'U', [F, LT, RT], [F, F, LT, LT, F, F, LT, F, F], { tip: '왼쪽으로 두 번 돌면 뒤로 돌아요!' }),
  B3,
];

// ---------- 3·4학년 ----------
const T1 = '1단계 돌기·뛰어넘기 복습'; const T2 = '2단계 반복하기'; const T3 = '3단계 반복하기와 돌기'; const T4 = '4단계 반복하기와 뛰어넘기';
const STAIRS = (st, no) => M(st, no, '긴 계단을 반복하기로 올라가요!', ['####G', '###..', '##..#', '#..##', 'S.###'], 'R', [F, LT, RT, 'repeat'], [rep(4, [F, LT, F, RT])], { max: 5, tip: '"앞으로·왼쪽·앞으로·오른쪽"이 몇 번 되풀이될까요?' });
const SQUARE = (st, no) => M(st, no, '네모 길을 돌면서 쿠키를 먹어요!', ['S.c', '##.', 'G.c'], 'R', [F, LT, RT, 'repeat'], [rep(3, [F, F, RT])], { max: 4 });
const JUMPSQ = (st, no) => M(st, no, '뛰어넘고 돌기를 반복해서 깃발까지!', ['##.xG', '##x##', '.x.##', 'x####', 'S####'], 'U', [F, J, LT, RT, 'repeat'], [rep(2, [J, RT, J, LT])], { max: 5 });
const BAND34 = [
  { ...A6, stageName: T1, no: 1, q: `🧩 ${T1}` },
  { ...A9, stageName: T1, no: 2, q: `🧩 ${T1}` },
  { ...B3, stageName: T1, no: 3, q: `🧩 ${T1}` },
  M(T2, 1, '아주 긴 길! 블록 2개만으로 깃발까지 가요.', ['S.......G'], 'R', [F, 'repeat'], [rep(8, [F])], { max: 2, tip: '"앞으로 가기"를 8번 쌓는 대신 🔁 반복하기 안에 넣고 숫자를 바꿔요.' }),
  M(T2, 2, '함정이 줄지어 있어요. 반복하기로 뛰어넘어요!', ['Sx.x.x.G'], 'R', [F, J, 'repeat'], [rep(3, [J]), F], { max: 3 }),
  M(T2, 3, '앞으로 두 칸, 뛰어넘기를 되풀이해요.', ['S..x...x.G'], 'R', [F, J, 'repeat'], [rep(2, [F, F, J]), F], { max: 5, tip: '반복하기 안에 블록을 여러 개 넣을 수 있어요.' }),
  STAIRS(T3, 1),
  SQUARE(T3, 2),
  M(T3, 3, '두 칸짜리 계단을 반복해서 올라가요!', ['####G', '####.', '##...', '##.##', 'S..##'], 'R', [F, LT, RT, 'repeat'], [rep(2, [F, F, LT, F, F, RT])], { max: 7 }),
  M(T4, 1, '함정 4개를 반복하기로 뛰어넘어요!', ['S.x.x.x.x.G'], 'R', [F, J, 'repeat'], [F, rep(4, [J]), F], { max: 4 }),
  M(T4, 2, '쿠키를 먹으면서 함정을 넘어요!', ['S.x.c.x.c.G'], 'R', [F, J, 'repeat'], [F, rep(2, [J, F, F]), F], { max: 6 }),
  JUMPSQ(T4, 3),
];

// ---------- 5·6학년 ----------
const U1 = '1단계 반복하기 복습'; const U2 = '2단계 만약 ① 함정'; const U3 = '3단계 만약 ② 길 끝'; const U4 = '4단계 만약 겹치기';
const IF_BLOCKS = [F, J, 'until', 'if'];
const TURN_BLOCKS = [F, LT, RT, 'until', 'if'];
const ALL_BLOCKS = [F, J, LT, RT, 'until', 'if'];
const NEED = ['until', 'if'];
const BAND56 = [
  STAIRS(U1, 1),
  JUMPSQ(U1, 2),
  M(U1, 3, '반복하기 안에 반복하기! 블록 7개로 두 칸 계단을 올라요.', ['####G', '####.', '##...', '##.##', 'S..##'], 'R', [F, LT, RT, 'repeat'], [rep(2, [rep(2, [F]), LT, rep(2, [F]), RT])], { max: 7, tip: '"앞으로 두 번"도 반복하기로 묶을 수 있어요.' }),
  M(U2, 1, '❓ 칸은 실행할 때마다 함정이 생겼다 없어졌다 해요! "만약"으로 살펴보고 가요.', ['S.?.?.?.G'], 'R', IF_BLOCKS, [until([hop])], { need: NEED, tip: '🚩 도착할 때까지 반복하기 안에 "만약 앞에 함정이 있다면 → 뛰어넘기, 아니면 → 앞으로 가기"를 넣어요.' }),
  M(U2, 2, '함정이 어디에 생길지 몰라요. 만약 블록으로 대비해요!', ['S?.?.?.?.G'], 'R', IF_BLOCKS, [until([hop])], { need: NEED }),
  M(U2, 3, '쿠키를 먹으며 바뀌는 함정을 넘어요!', ['S.?.c.?.c.?.G'], 'R', IF_BLOCKS, [until([hop])], { need: NEED }),
  M(U3, 1, '길 끝에 닿으면 왼쪽으로 돌아요. 만약을 써서 돌아가요!', ['#G...', '####.', '####.', '####.', 'S....'], 'R', TURN_BLOCKS, [until([ifs(NOWAY, [LT], [F])])], { need: NEED, tip: '만약 블록의 하얀 글자를 눌러 "앞에 길이 없다면"으로 바꿔요.' }),
  M(U3, 2, '이번에는 오른쪽으로 꺾이는 길이에요!', ['S....', '####.', '####.', '####.', 'G....'], 'R', TURN_BLOCKS, [until([ifs(NOWAY, [RT], [F])])], { need: NEED }),
  M(U3, 3, '빙글빙글 달팽이 길! 블록 4개로 가운데 깃발까지!', ['.....', '.###.', '..G#.', '####.', 'S....'], 'R', TURN_BLOCKS, [until([ifs(NOWAY, [LT], [F])])], { need: NEED, max: 4 }),
  M(U4, 1, '길 끝에서는 돌고, 함정은 뛰어넘어요! 만약 안에 만약을 넣어요.', ['#G?..', '####.', '####?', '####.', 'S.?..'], 'R', ALL_BLOCKS, [until([ifs(NOWAY, [LT], [hop])])], { need: NEED, tip: '"아니면" 안에 함정을 살피는 만약을 하나 더 넣어요.' }),
  M(U4, 2, '오른쪽으로 꺾이는 길에도 함정이 숨어 있어요!', ['S.?..', '####.', '####?', '####.', 'G.?..'], 'R', ALL_BLOCKS, [until([ifs(NOWAY, [RT], [hop])])], { need: NEED }),
  M(U4, 3, '쿠키도 먹고, 함정도 넘고, 길 끝에서 돌아요. 마지막 미션!', ['S.?.c', '####?', '####.', 'G.?.c'], 'R', ALL_BLOCKS, [until([ifs(NOWAY, [RT], [hop])])], { need: NEED, max: 6 }),
];

export default [BAND12, BAND34, BAND56];
