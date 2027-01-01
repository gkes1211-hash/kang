# kang — 🎒 학습 앱 모음

아이들 학습 앱을 **주제별 폴더**로 모아 두었어요. 맨 앞 주소는 전체 메뉴이고, 주제를 누르면 그 주제의 앱 목록이 나와요.

**▶ 전체 메뉴: https://gkes1211-hash.github.io/kang/**

| 주제 (목록 폴더) | 바로 가기 | 들어 있는 앱 |
| --- | --- | --- |
| 💻 [코딩수업](coding/) | https://gkes1211-hash.github.io/kang/coding/ | [코딩 방탈출](study/coding-escape/) · [픽셀 마법사 연구소](coding/pixel-magic-lab/) · [꼬마 탐험대 공원](study/kkoma-park/) · [체육시간](pe/)(무궁화 꽃이 피었습니다 · 풍선 터트리기 · 벽 통과하기 · 체력왕 운동 카운터 · 제기차기) |
| 📚 [공부](study/) | https://gkes1211-hash.github.io/kang/study/ | [우리 아이 공부 플래너](study/planner/) · [5학년 2학기 수학](study/math5/) · [역사 탐험대](study/history/) · [역사 타임머신: 그날의 선택](study/history-choice/) · [과학 실험실](study/science/) |
| 🔤 [영어](english/) | https://gkes1211-hash.github.io/kang/english/ | [여행 영어 첫걸음](english/travel/) · [영어 문장 블록](english/sentence/) · [영어 말하기 15분](english/speak/) |
| 🎵 [음악](music/) | https://gkes1211-hash.github.io/kang/music/ | [노래 연습장](music/sing/) · [반짝 건반](music/tiles/) |

> 코딩 방탈출·꼬마 탐험대 공원·체육시간은 **메뉴만 코딩수업**에 있고 폴더와 주소는 예전 그대로예요 (`study/`, `pe/`). 이미 설치한 아이콘, QR 코드, 저장된 기록이 끊기지 않게 하려고요. 코딩수업용으로 **새로 만드는 앱**은 `coding/` 폴더에 넣어요.

## 따로 쓰는 앱 (메뉴에 없음)

- ✅ [할 일](todo/): https://gkes1211-hash.github.io/kang/todo/ (폰에 설치해서 쓰는 개인 투두 앱. 기록은 그 폰에만 저장)

## 주소 구조

```
kang/                  학습 앱 모음 (전체 메뉴)
├─ coding/             코딩수업 목록
│  └─ pixel-magic-lab/ 픽셀 마법사 연구소 (열리는 앱은 dist/, 나머지는 만드는 소스)
├─ pe/                 체육시간 (목록 + 설치하는 체육시간 앱, 코딩수업 메뉴에서 열어요)
│  ├─ mugunghwa/ balloon/ byeok/ fitness/ jegi/
│  └─ common/          체육 게임들이 같이 쓰는 카메라·소리 도우미
├─ study/              공부 목록
│  ├─ kkoma-park/      꼬마 탐험대 공원 (따로 설치하는 앱, 코딩수업 메뉴에서 열어요)
│  ├─ coding-escape/   코딩 방탈출 (1~2학년 반복·조건·버그 고치기, 따로 설치하는 앱, 코딩수업 메뉴에서 열어요)
│  ├─ planner/         우리 아이 공부 플래너 (아이용: planner/kid/)
│  ├─ math5/           5학년 2학기 수학 (노트북용)
│  ├─ history/         역사 탐험대 (놀면서 만나는 한국사)
│  ├─ history-choice/  역사 타임머신: 그날의 선택 (만약에와 실제 역사 비교)
│  └─ science/         과학 실험실 (화면 속 실험으로 다시 공부하는 과학)
├─ english/            영어 목록
│  ├─ travel/          여행 영어 첫걸음
│  ├─ sentence/        영어 문장 블록 (한국어 → 영어 순서 바꾸기)
│  └─ speak/           영어 말하기 15분 (어른용: 듣기·말하기)
└─ music/              음악 목록
   └─ sing/            노래 연습장
```

- 앱마다 **설치(홈 화면·바탕화면 아이콘)가 따로**예요. 체육시간 아이콘은 체육 게임만, 꼬마 탐험대 아이콘은 꼬마 탐험대만 열려요.
- 새 앱을 만들면 알맞은 주제 폴더 안에 넣고, 그 주제의 `index.html` 목록과 맨 앞 `index.html` 메뉴에 한 줄씩 더해요. 앱 첫 화면에는 `menu-link.js` 로 메뉴 돌아가기 버튼을 넣어요.

## 예전 주소

예전 주소(`/kang/escape/`, `/kang/mugunghwa/`, `/kang/sing/` 같은)로 들어와도 새 주소로 자동으로 옮겨 가요.
예전에 맨 앞 주소로 설치한 **체육시간** 아이콘은 열면 체육시간 목록(`pe/`)으로 바로 가요.
바탕화면 아이콘은 새 주소로 다시 만들어 두면 더 빨리 열려요 (각 앱의 💻 바탕화면 아이콘 받기).

| 파일 | 하는 일 |
| --- | --- |
| `index.html`, `hub.css`, `hub.js` | 전체 메뉴, 주제 목록 화면 모양 |
| `menu-link.js` | 앱 첫 화면에 "← 🎒 학습 앱 모음" 버튼을 넣어요 (`<script src="../../menu-link.js" data-before="넣을 자리" defer>`). 보통 브라우저나 학습 앱 모음 아이콘 창에서만 보이고, 그 앱만 따로 설치한 창에서는 숨어요. 수학·역사 탐험대는 앱 코드 안의 `menuLink` 로 같은 일을 해요 |
| `desktop-shortcut/` | 전체 메뉴 윈도우 바탕화면 아이콘 만들기 파일 (`kang-desktop-shortcut.zip`). 아이콘은 `?desktop=1` 주소로 열어서, 예전 체육시간 아이콘으로 착각하지 않아요 (`hub.js`) |
| `moved.js`, `escape/` `mugunghwa/` `balloon/` `byeok/` `fitness/` `jegi/` `planner/` `sing/` | 예전 주소 → 새 주소로 옮겨 주는 안내 (예전 오프라인 저장도 지워요) |
| `sw.js`, `english/sw.js` | 예전 주소에 남은 오프라인 저장 정리 |

> 바로가기 주소는 이 저장소의 **GitHub Pages**가 켜져 있어야 열려요.
> 저장소 **Settings → Pages → Build and deployment**에서 Source를 **Deploy from a branch**, Branch를 **`main`** / **`/ (root)`**로 두고 Save 하면, 1~2분 뒤 위 주소로 열려요.
