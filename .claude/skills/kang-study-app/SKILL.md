---
name: kang-study-app
description: 우리 집 학습 앱 모음(gkes1211-hash/kang)에서 앱을 새로 만들거나 고치거나 기능·단원을 더할 때의 공통 규칙과 작업 순서. 아이용 화면 원칙(짧은 글, 읽어 주기, 틀려도 벌 없음), 폴더·메뉴·오프라인 저장(sw.js)·아이콘, 검사와 브라우저 확인, main에 올리기까지. 이 저장소에서 학습 앱·게임·퀴즈·공부 화면을 만들거나 바꾸는 일이면 요청에 "스킬"이라는 말이 없어도 꼭 먼저 읽어요. Use for any build or change to the kids' study apps in this repo (science lab, math, history, English, coding escape, PE games, planner, todo).
---

# 우리 집 학습 앱 만들기 공통 규칙

이 저장소는 부모님이 아이를 위해 Claude와 함께 만드는 초등 고학년용 **학습 앱 모음**이에요.
GitHub Pages(https://gkes1211-hash.github.io/kang/)로 바로 열리고, 맨 앞 메뉴 → 주제 목록(코딩수업·공부·영어·음악) → 앱 순서로 들어가요.
아래 규칙은 지금까지 부모님이 정하고 고쳐 온 것을 모은 거예요. 규칙마다 **왜** 그런지 적어 두었으니, 새 상황에서는 그 까닭에 맞게 판단해요.

## 1. 부모님과 일하는 방식

- **계획 → 시안 → 확인 → 만들기.** 큰 기능이나 새 앱은 먼저 쉬운 말로 계획(표)을 보여 주고, 화면 시안 이미지가 필요하면 만들어 보여 준 뒤, 부모님이 "만들어 줘"라고 하면 만들어요. 부모님은 미리 보고 고르는 걸 좋아해요. 단, 부모님이 처음부터 "만들어 줘"라고 하면 바로 만들어요.
- **결정은 부모님이.** 이름, 이야기 설정, 단어 하나(예: 코딩 방탈출의 "판" 대신 "기계")까지 부모님이 정한 것은 바꾸지 않아요. 바꾸는 게 낫겠으면 까닭을 말하고 물어봐요.
- **앱별로 이미 정해진 것**과 아이에 대한 이야기는 Claude Code 메모(memory)에 적혀 있어요 (공개 저장소에는 적지 않아요). 그 앱을 손대기 전에 꼭 읽어요.
- **설명은 쉬운 한국어로.** 코드나 개발 용어 대신 "무엇이 생겼고 아이가 무엇을 하는지"를 표로 보여 줘요. 확인한 것과 **확인하지 못한 것**(예: 실제 소리, 실제 태블릿, GitHub Pages 주소)을 솔직하게 나눠 말해요.

## 2. 아이를 위한 화면 원칙

긴 글은 아이가 잘 읽지 않고, 틀렸을 때 혼나는 느낌이 들면 그 과목을 싫어하게 돼요. 그래서 다음을 지켜요.

| 원칙 | 하는 법 |
|---|---|
| 글은 짧게 | 말풍선 한 번에 **70자 이하**. 긴 설명은 "📖 더 알아보기"로 접어 둬요 |
| 읽어 주기 | `speechSynthesis`(기기 목소리, ko-KR)로 말풍선을 읽어 줘요. 🔊 버튼 + 자동 읽기 켜기/끄기 |
| 틀려도 벌 없음 | 틀리면 **힌트 → 보기 줄이기 → 정답 보여 주고 넘어가기**. 별은 줄어도 **0개는 없음**. 빨간 X, 순위, 큰 점수 표시는 피해요 |
| 하루 한 판 | 처음 화면에 "오늘의 ○○" 큰 버튼 하나. 나머지는 지도나 목록에서 골라요 (잠금으로 막지 않기: 부모님은 아이가 고르는 걸 원해요) |
| 같은 문제 반복 금지 | **숫자만 바꾼 문제는 반복으로 느껴요.** 단계(기본 → 응용 → 심화)가 올라가면 문제의 **종류**가 바뀌어야 해요 |
| 기록은 기기에만 | `localStorage` 한 칸(앱별 키). 로그인, 부모 대시보드는 넣지 않아요 |
| 학년 표기 | 앱 이름·메뉴 글에 "(5학년)" 같은 학년을 넣지 않아요 (영어 앱에서 부모님이 빼 달라고 함). 교과 앱의 "5학년 2학기" 같은 학기 이름은 괜찮아요 |
| 기기 | 앱마다 다름: 수학·과학은 **노트북**(마우스), 코딩 방탈출·꼬마 탐험대는 **태블릿·폰**(큰 버튼, 끌기 대신 누르기). 새 앱은 어느 기기인지 물어봐요 |

## 3. 내용의 정확성

- **교과서 목차에 맞춰요.** 부모님이 보내 준 목차 사진의 단원·차례 이름을 그대로 써요. 사진이 흐리면 짐작한 부분을 짐작이라고 말해요.
- **과학·역사 사실은 하나하나 확인해요.** 교과서에 나오는 말투(정의 문장)를 써요. 이해를 돕는 그래프 숫자처럼 실제 값이 아닌 것은 화면에 "숫자는 예시"라고 적어요.
- **시중 책·캐릭터를 옮기지 않아요.** 부모님이 보낸 책이나 문제집 사진은 주제·순서를 아는 데만 쓰고, 글·그림·캐릭터는 앱(공개 사이트)에 넣지 않아요.
- **사진 파일은 저장소에 올리지 않아요.** 문제는 글과 그림(코드)으로 옮겨 적어요.

## 4. 기술 틀

- 빌드 없는 **정적 HTML·JS·CSS**. 외부 라이브러리·CDN을 쓰지 않아요 (각 `index.html`에 CSP meta가 있어요: `script-src 'self'`).
- 앱 폴더 기본 모양 (예: `study/science/`, `study/history/`):

```
index.html  style.css  app.js         화면
data/…                                 내용 (내용을 더할 때는 보통 여기만)
tests/run.js                           데이터 검사 (node 로 실행)
sw.js  manifest.webmanifest  install.js  icons/   설치·오프라인
README.md                              부모님도 읽을 수 있는 설명
```

- **새 파일을 만들면** 그 앱 `sw.js`의 `FILES`에 넣고 `CACHE` 버전 숫자를 하나 올려요. 안 그러면 설치한 기기에서 새 내용이 안 보이거나 오프라인에서 깨져요. 기존 파일만 고쳐도 버전을 올리면 안전해요.
- **새 앱을 만들면**: 알맞은 주제 폴더에 넣고 ① 그 주제의 `index.html` 목록에 카드 ② 맨 앞 `index.html`의 그 주제 카드 아래 작은 글(앱 이름 목록) ③ 저장소 `README.md`의 표와 폴더 트리, 세 곳에 더해요. 앱 첫 화면에는 "← 🎒 학습 앱 모음" 버튼(`menu-link.js` 또는 앱 코드의 `menuLink`)을 넣어요.
- **코딩수업과 공부는 따로 관리해요** (2026-12-29 부모님 결정). 코딩수업에서 쓰는 앱은 `coding/index.html` 목록에, 아이 교과 공부 앱(수학·역사·과학)은 `study/index.html` 목록에 넣어요. 코딩 방탈출·꼬마 탐험대 공원·체육시간은 코딩수업 메뉴에 있지만 폴더와 주소는 `study/`, `pe/` 그대로예요 (설치 아이콘·QR·기록 때문에 옮기지 않아요).
- **아이콘**: `icons/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`(180). Playwright로 색 바탕 + 이모지를 찍어서 만들 수 있어요 (Noto Color Emoji 글꼴이 있어요).
- 글꼴은 기기 글꼴(`"Pretendard", "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR"`), 한국어 줄바꿈은 `word-break: keep-all`.
- **디자인**: 새 앱의 첫 시안을 만들 때와 화면 품질을 점검할 때(폰·태블릿 화면 맞춤, 키보드 초점, 글자 대비, 움직임 줄이기 설정)는 `frontend-design` 스킬을 써요.

## 5. 확인하고 올리기

1. **데이터 검사**: `node <앱 폴더>/tests/run.js` (아래 표). 새 규칙이 생기면 검사에도 더해요.
2. **브라우저로 끝까지 해 보기**: 실제로 눌러서 한 판(한 단원)을 처음부터 끝까지 해 봐요. 화면을 찍어 **직접 눈으로 보고** 글씨 겹침, 어두운 배경 위 글씨, 화면 밖으로 밀린 버튼을 고쳐요.
   - 이 환경에는 **Node용 Playwright**만 있어요 (`require('playwright')`, `chromium.launch()`). Python Playwright는 없어서 `webapp-testing` 스킬의 Python 예시는 Node로 바꿔 써요.
   - 로컬 서버(`python -m http.server`)를 띄우는 명령은 막힐 수 있어요. 정적 앱이라 **`file://` 주소**로 열면 돼요 (서비스 워커는 file://에서 꺼져요).
   - 화면 크기: 노트북 앱은 1366×660 (노트북 브라우저 실제 크기), 태블릿 앱은 기기 에뮬레이션.
   - 과학 실험실은 `node study/science/tests/play.js` 가 모든 판을 자동으로 끝까지 해요.
3. **부모님께 보여 주기**: 대표 화면 몇 장을 보내 드려요.
4. **올리기**: 작업 브랜치에 커밋 → `git fetch origin main` 후 **main을 먼저 합치기**(다른 대화에서 다른 앱을 자주 고쳐요) → 검사 다시 → 작업 브랜치 push → main에 반영. 부모님은 고친 것이 **GitHub Pages에서 바로 보이길** 원해요. main에 올리는 것을 이번 대화에서 아직 허락받지 않았으면 물어봐요.
   - 커밋 메시지: `앱 이름: 무엇을 했는지` (한국어), 본문에 바뀐 점 목록.
5. **메모 남기기**: 부모님이 새로 정한 것, 다음에 할 일을 그 앱의 메모에 적어요.

| 앱 | 폴더 | 검사 |
|---|---|---|
| 과학 실험실 | `study/science/` | `node study/science/tests/run.js`, 브라우저: `node study/science/tests/play.js [u1 u2 …] [--shots 폴더]`, 단원평가 준비: `node study/science/tests/play-exam.js`, 용어 놀이: `node study/science/tests/play-words.js` |
| 5학년 2학기 수학 | `study/math5/` | `node study/math5/tests/run.js` |
| 6학년 1학기 수학 | `study/math6-1/` (학년 고르기: `study/math/`) | `node study/math6-1/tests/run.js` |
| 역사 탐험대 | `study/history/` | `node study/history/tests/run.js` |
| 코딩 방탈출 | `study/coding-escape/` | `node study/coding-escape/tests/run.js` |
| 역사 타임머신: 그날의 선택 | `study/history-choice/` | 브라우저: `node study/history-choice/tests/play.js [--shots 폴더]` (모든 이야기의 모든 선택을 해 봐요) |
| 픽셀 마법사 연구소 | `coding/pixel-magic-lab/` | 그 폴더에서 `npm install` → `npm test`, `npm run build` (열리는 앱은 `dist/`) |
| 영어 문장 블록 | `english/sentence/` | `node english/sentence/tests/run.js` |
| 영어 말하기 15분 (어른용) | `english/speak/` | `node english/speak/tests/run.js` |
| 꼬마 탐험대 공원, 플래너, 여행 영어, 체육 게임, 음악, 할 일(todo) | 각 폴더 | 검사 스크립트 없음 → 브라우저로 확인 |

## 관련 스킬

- 교과서 목차 사진으로 새 단원·새 학기 만들기 → `textbook-unit`
- 문제집·시험지 사진으로 오답 연습 만들기 → `photo-wrong-answers`
- 새 앱의 첫 시안, 화면 품질 점검 → `frontend-design` (Anthropic 공식)
- 브라우저 자동 확인 방법 → `webapp-testing` (Anthropic 공식)
- 스킬을 고치거나 새로 만들기 → `skill-creator` (계정에 기본으로 들어 있는 Anthropic 공식 스킬)
