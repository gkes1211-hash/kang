// 🧩 나만의 블록놀이터 미션: "본보기 따라 만들기" (엔트리 미션 해결하기처럼 단계마다 3개씩, 점점 어렵게)
// 내 캐릭터가 먼저 본보기(sol)를 보여 주고, 아이는 똑같이 움직이도록 블록을 쌓는다. 동작 순서가 같으면 성공.
// 건물에 한 번 들어갈 때마다 한 단계(미션 3개). 상자 3개를 다 열면 다음 단계.
// blocks: 꾸러미에 나오는 블록, sol: 본보기 프로그램, max: 쓸 수 있는 블록 수(시작 블록 포함), keys: 실행할 때 스페이스를 누르는 횟수
// x0: 처음 서 있는 칸 (0 ~ 8, 기본 1), nums: 무대 칸에 번호 보이기
const blk = (t, v) => ({ t, ...(v !== undefined ? { v } : {}) });
const R = (n) => blk('right', n); const Lf = (n) => blk('left', n); const J = blk('jump'); const FC = blk('face');
const SD = (n) => blk('sound', n); const T = (s) => blk('say', s); const W = (s) => blk('wait', s);
const rep = (n, ...body) => ({ t: 'repeat', v: n, body });
const iff = (l, op, n, ...body) => ({ t: 'if', l, op, n, body });
const SET = (n) => blk('set', n); const ADD = (n) => blk('add', n); const SAYV = blk('sayv'); const SEND = (v) => blk('send', v);
const start = (...body) => ({ hat: { t: 'start' }, body });
const onKey = (...body) => ({ hat: { t: 'key' }, body });
const onSig = (v, ...body) => ({ hat: { t: 'recv', v }, body });
const count = (list) => list.reduce((n, b) => n + 1 + (b.body ? count(b.body) : 0), 0);
const total = (sol) => sol.reduce((n, s) => n + 1 + count(s.body), 0);

const M = (stageName, no, goal, blocks, sol, o = {}) => ({ type: 'make', stageName, no, goal, q: `🧩 ${stageName}`, blocks, sol, hint: `모두 ${total(sol)}개의 블록이 필요해요 (시작 블록 포함). 아래 힌트의 회색 ? 자리를 채워 봐요! 💡를 또 누르면 한 칸씩 알려 줘요.`, ...o });

// ---------- 1·2학년 ----------
const A1 = '1단계 움직이고 말하기'; const A2 = '2단계 점프와 표정'; const A3 = '3단계 소리 내기'; const A4 = '4단계 모두 합쳐 공연하기';
const BAND12 = [
  M(A1, 1, '오른쪽으로 걸어가서 인사해요.', ['right', 'say'], [start(R(2), T('안녕!'))], { tip: '➡️ 블록의 하얀 숫자를 눌러 몇 칸 갈지 바꿔요.' }),
  M(A1, 2, '인사하고, 걸어가서, 도착했다고 말해요.', ['right', 'left', 'say'], [start(T('안녕!'), R(4), T('도착!'))], { tip: '💬 블록의 하얀 글자를 누르면 할 말을 고를 수 있어요.' }),
  M(A1, 3, '갔다가 다시 돌아와서 말해요.', ['right', 'left', 'say'], [start(R(3), Lf(3), T('다녀왔어!'))]),
  M(A2, 1, '두 번 점프하고 "야호!"', ['jump', 'say', 'right'], [start(J, J, T('야호!'))]),
  M(A2, 2, '표정을 바꾸고 인사한 다음 점프!', ['jump', 'face', 'say', 'right'], [start(FC, T('반가워!'), J)]),
  M(A2, 3, '한 칸 가고 점프, 또 한 칸 가고 점프, 마지막에 표정!', ['jump', 'face', 'say', 'right'], [start(R(1), J, R(1), J, FC)]),
  M(A3, 1, '"도·레·미" 소리를 내요. 잘 들어 봐요!', ['sound', 'jump', 'say'], [start(SD('도'), SD('레'), SD('미'))], { tip: '🎵 블록의 하얀 글자를 눌러 음을 바꿔요.' }),
  M(A3, 2, '소리 내고 점프! 소리 내고 점프!', ['sound', 'jump', 'say'], [start(SD('도'), J, SD('미'), J)]),
  M(A3, 3, '"노래할게!" 하고 "솔·솔·라·라·솔"을 불러요.', ['sound', 'jump', 'say'], [start(T('노래할게!'), SD('솔'), SD('솔'), SD('라'), SD('라'), SD('솔'))]),
  M(A4, 1, '걸어가서 인사하고, 노래하고, 점프!', ['right', 'left', 'jump', 'face', 'say', 'sound'], [start(R(2), T('안녕!'), SD('도'), J)]),
  M(A4, 2, '표정을 바꾸고 멀리 걸어가서 점프하고 "도착!"', ['right', 'left', 'jump', 'face', 'say', 'sound'], [start(FC, R(5), J, T('도착!'))]),
  M(A4, 3, '"하나" 점프, "둘" 점프, "셋" 하고 표정 바꾸기!', ['right', 'left', 'jump', 'face', 'say', 'sound'], [start(T('하나'), J, T('둘'), J, T('셋'), FC)]),
];

// ---------- 3·4학년 ----------
const B1 = '1단계 기다리기'; const B2 = '2단계 반복하기'; const B3 = '3단계 반복하기와 기다리기'; const B4 = '4단계 키를 눌렀을 때';
const MOVE34 = ['right', 'left', 'jump', 'face', 'say', 'sound', 'wait', 'repeat'];
const BAND34 = [
  M(B1, 1, '"하나", "둘", "셋"을 1초씩 쉬면서 말해요.', ['say', 'wait', 'jump', 'right'], [start(T('하나'), W(1), T('둘'), W(1), T('셋'))], { tip: '⏱ 기다리기를 말하기 사이에 넣어요.' }),
  M(B1, 2, '"준비" 하고 2초 기다렸다가 달려가서 "출발!"', ['say', 'wait', 'jump', 'right'], [start(T('준비'), W(2), R(4), T('출발!'))]),
  M(B1, 3, '점프하고 쉬고, 점프하고 쉬고, "끝!"', ['say', 'wait', 'jump', 'right'], [start(J, W(1), J, W(1), T('끝!'))]),
  M(B2, 1, '점프를 3번 하고 "야호!" 블록 4개만 쓸 수 있어요.', ['jump', 'say', 'right', 'repeat'], [start(rep(3, J), T('야호!'))], { max: 4, tip: '🔁 반복하기를 놓으면 그 안에 블록이 쌓여요. 밖으로 나오려면 초록 시작 블록을 눌러요.' }),
  M(B2, 2, '한 칸 가고 점프를 4번 되풀이해요.', ['jump', 'say', 'right', 'repeat'], [start(rep(4, R(1), J))], { max: 4 }),
  M(B2, 3, '"도·미·솔"을 두 번 불러요.', ['sound', 'jump', 'say', 'repeat'], [start(rep(2, SD('도'), SD('미'), SD('솔')))], { max: 5 }),
  M(B3, 1, '점프하고 1초 쉬기를 3번, 그리고 "끝!"', MOVE34, [start(rep(3, J, W(1)), T('끝!'))], { max: 5 }),
  M(B3, 2, '오른쪽 2칸, 왼쪽 2칸 춤을 두 번 추고 "춤 끝!"', MOVE34, [start(rep(2, R(2), Lf(2)), T('춤 끝!'))], { max: 5 }),
  M(B3, 3, '표정을 바꾸고 반 초 쉬기를 4번! 그다음 "도·레" 노래.', MOVE34, [start(rep(4, FC, W(0.5)), SD('도'), SD('레'))], { max: 6 }),
  M(B4, 1, '⌨️ 스페이스 키를 누르면 점프해요.', ['start', 'key', 'jump', 'say', 'right', 'sound'], [onKey(J)], { keys: 2, tip: '⌨️ "키를 눌렀을 때" 블록 아래에 쌓아요. 시작 블록은 없어도 돼요.' }),
  M(B4, 2, '키를 누를 때마다 한 칸 가면서 "도" 소리!', ['start', 'key', 'jump', 'say', 'right', 'sound'], [onKey(R(1), SD('도'))], { keys: 3 }),
  M(B4, 3, '시작하면 "스페이스를 눌러!" 하고, 키를 누르면 점프 두 번!', ['start', 'key', 'jump', 'say', 'right', 'repeat'], [start(T('스페이스를 눌러!')), onKey(rep(2, J))], { keys: 2, tip: '시작 블록과 키 블록, 블록 묶음이 두 개 필요해요.' }),
];

// ---------- 5·6학년 ----------
const C1 = '1단계 반복하기 복습'; const C2 = '2단계 변수(점수)'; const C3 = '3단계 만약'; const C4 = '4단계 신호 보내기';
const VAR = ['set', 'add', 'sayv', 'repeat', 'jump', 'right'];
const IF = ['right', 'jump', 'say', 'repeat', 'if', 'set', 'add', 'sayv'];
const SIG = ['start', 'recv', 'send', 'jump', 'say', 'sound', 'repeat', 'wait'];
const BAND56 = [
  M(C1, 1, '반복하기 안에 반복하기! 점프 2번 하고 한 칸 가기를 2번.', MOVE34, [start(rep(2, rep(2, J), R(1)))], { max: 5, tip: '반복하기 안에 반복하기를 넣을 수 있어요.' }),
  M(C1, 2, '두 칸 가서 점프하기를 3번, 그리고 "도착!"', MOVE34, [start(rep(3, R(2), J), T('도착!'))], { max: 5 }),
  M(C1, 3, '"하나" 하고 반 초 쉬고 점프하기를 2번, 마지막에 노래 "도·솔"!', MOVE34, [start(rep(2, T('하나'), W(0.5), J), SD('도'), SD('솔'))], { max: 7 }),
  M(C2, 1, '점수를 0으로 정하고, 1점씩 5번 더한 뒤 점수를 말해요.', VAR, [start(SET(0), rep(5, ADD(1)), SAYV)], { max: 5, tip: '🔢 점수가 오르는 것을 무대 왼쪽 위에서 볼 수 있어요.' }),
  M(C2, 2, '한 칸 갈 때마다 점수 1점! 3번 하고 점수를 말해요.', VAR, [start(SET(0), rep(3, R(1), ADD(1)), SAYV)], { max: 6 }),
  M(C2, 3, '점프할 때마다 2점씩! 4번 하고 점수를 말해요.', VAR, [start(SET(0), rep(4, J, ADD(2)), SAYV)], { max: 6 }),
  M(C3, 1, '한 칸씩 8번 가다가, 4번 칸에서만 점프해요.', IF, [start(rep(8, R(1), iff('내 위치', '=', 4, J)))], { x0: 0, nums: true, max: 5, need: ['if'], tip: '❓ 만약 블록의 하얀 값을 눌러 "내 위치 = 4"로 맞춰요.' }),
  M(C3, 2, '한 칸씩 가다가 끝(8번 칸)에 닿으면 "도착!"', IF, [start(rep(8, R(1), iff('내 위치', '=', 8, T('도착!'))))], { x0: 0, nums: true, max: 5, need: ['if'] }),
  M(C3, 3, '1점씩 6번 더하는데, 점수가 5 이상이 되면 "우승!"', IF, [start(SET(0), rep(6, ADD(1), iff('점수', '≥', 5, T('우승!'))))], { max: 6, need: ['if'] }),
  M(C4, 1, '"출발!" 하고 출발 신호를 보내면, 신호를 받아서 점프 두 번!', SIG, [start(T('출발!'), SEND('출발')), onSig('출발', J, J)], { need: ['send', 'recv'], tip: '📣 "신호를 받았을 때" 블록은 새 묶음을 만들어요.' }),
  M(C4, 2, '박수 신호를 2번 보내요. 받을 때마다 "도" 소리와 점프!', SIG, [start(rep(2, SEND('박수'), W(1))), onSig('박수', SD('도'), J)], { max: 7, need: ['send', 'recv'] }),
  M(C4, 3, '"노래 시작!" 하고 노래 신호! 받으면 "도·미·솔"을 부르고, 다 부르면 "끝!"', SIG, [start(T('노래 시작!'), SEND('노래'), T('끝!')), onSig('노래', SD('도'), SD('미'), SD('솔'))], { need: ['send', 'recv'] }),
];

export default [BAND12, BAND34, BAND56];
