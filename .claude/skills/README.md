# Claude Code 스킬

이 폴더의 스킬은 이 저장소에서 Claude Code로 작업할 때 Claude가 꺼내 쓰는 **작업 설명서**예요.
관련된 일을 부탁하면 Claude가 알아서 읽고, `/스킬이름`으로 직접 부를 수도 있어요.

| 스킬 | 언제 | 만든 곳 |
| --- | --- | --- |
| `kang-study-app` | 학습 앱을 만들거나 고칠 때 공통 규칙 (아이 화면 원칙, 메뉴·오프라인 저장, 확인, main에 올리기) | 우리 집 |
| `textbook-unit` | 교과서 목차 사진으로 새 단원·새 학기 만들기 (과학 실험실, 수학) | 우리 집 |
| `photo-wrong-answers` | 문제집·시험지 사진으로 수학 오답 연습 세트 만들기 | 우리 집 |
| `frontend-design` | 새 앱의 첫 시안 만들기, 화면 품질 점검 (규칙은 `kang-study-app`에) | [Anthropic 공식](https://github.com/anthropics/skills) (Apache 2.0, 폴더 안 LICENSE.txt) |
| `webapp-testing` | Playwright로 웹앱을 열어 눌러 보고 화면 찍기 | [Anthropic 공식](https://github.com/anthropics/skills) (Apache 2.0, 폴더 안 LICENSE.txt) |
| `algorithmic-art` | p5.js로 코드 그림(생성 예술) 만들기 | [Anthropic 공식](https://github.com/anthropics/skills) (Apache 2.0, 폴더 안 LICENSE.txt) |
| `canvas-design` | 포스터·그림을 PNG·PDF로 만들기 (글꼴 포함) | [Anthropic 공식](https://github.com/anthropics/skills) (Apache 2.0, 글꼴은 OFL) |
| `theme-factory` | 문서·화면에 미리 만든 테마 10가지(색·글꼴) 입히기 | [Anthropic 공식](https://github.com/anthropics/skills) (Apache 2.0, 폴더 안 LICENSE.txt) |

- `webapp-testing`, `frontend-design`은 `anthropics/skills` 저장소 `c82f95b` 시점의 내용을 그대로 복사했어요. 고치지 않았어요.
- `algorithmic-art`, `canvas-design`, `theme-factory`는 같은 저장소 `c82f95b` 시점(2026-12-09)의 내용을 그대로 복사했어요.
- 스킬을 만들거나 고치는 `skill-creator`는 계정에 기본으로 들어 있어서 여기에는 넣지 않았어요.
- 이 저장소는 공개되어 있으니, 아이에 대한 개인적인 이야기는 스킬에 적지 않고 Claude Code 메모에만 둬요.
- 이 환경에는 Python Playwright가 없고 Node Playwright만 있어요. `webapp-testing`의 Python 예시는 Node로 바꿔 써요 (`kang-study-app`에 적어 둠).
- 우리 집 스킬은 규칙이 바뀌면 "스킬에 ○○도 적어 줘"라고 하면 Claude가 고쳐요.
