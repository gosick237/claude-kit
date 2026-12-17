# claude-kit

**하위 세션들을 잘 지휘하게 하고, 전문 분야의 용어·작업 순서·필요한 산출물을 몰라도 쓸 수 있게 먼저 제안하는 Claude Code 개발 킷.** 한 번 설치하면 어느 저장소에서나 쓴다.

## 무엇이 달라지나

사용자는 하고 싶은 것을 말하고, 킷은 **그 일에 어떤 설계와 산출물이 있는지 아는 지식을 세션에 더해 준다.** 그래서 세션이 먼저 말을 꺼낸다.

| 이렇게 말하면 | 킷이 더해 주는 지식 | 걸리는 산출물(없는 것부터 하나씩 권함) |
|---|---|---|
| "주인공 새 포즈 그려 줘" | 기준 없이 포즈를 늘리면 얼굴과 옷이 조금씩 달라진다 | 아트 바이블, 캐릭터 기준 그림 |
| "버튼 색이 화면마다 달라" | 색은 화면마다 고치지 않고 쓰임 이름으로 한 번 정한다 | 시각 규칙과 토큰 |
| "회원가입 만들어 줘" | 잘못 입력했을 때, 취소했을 때 갈 곳부터 정해야 한다 | 기능 목록, 흐름, 화면설계서 |

첫 번째라면 바로 그리지 않고 이렇게 답한다.

> 그림을 그리기 전에 하나 권할게요. 이 저장소에는 **아트 바이블**이 없어요. 모든 그림이 같은 사람이 그린 것처럼 보이게 하는 한두 장짜리 기준서예요.
>
> 없으면 그릴 때마다 얼굴과 색이 조금씩 달라지고, 맞게 그렸는지 판정할 수 없어요.
>
> 지금 있는 그림 세 장에서 뽑아 만들까요? (추천) · 이번만 없이 그리기 · 우리 프로젝트엔 필요 없음

이름은 몰라도 된다. 만들기로 하면 세션이 맡을 하위 세션을 열고, 그린 것은 그리지 않은 새 눈이 검토하고, 사용자는 고르고 승인만 한다.

## 네 가지로 되어 있다

| | 무엇 | 예 |
|---|---|---|
| **규칙** | 늘 지킬 것 | 사용자만 정하는 일, 일 맡기는 법 |
| **프로필** | 분야 안내서. 킷에는 **스킬 + 전문지식**(작업 단위와 업무 가이드, 산출물, 도구, 용어), 저장소에는 있는 것의 자리와 정한 값 | 아트 프로필: 새 포즈에는 기준 그림이 먼저 · 이 저장소에는 아트 바이블 없음 |
| **스킬** | 한 가지를 하는 방법 | `asset-gen`: 그림 만들고 자르기 |
| **에이전트** | 조사와 검토. 보고만 하고 고치지 않음 | `design-reviewer`: 그린 것을 판정 |

```mermaid
%%{init: {"themeVariables": {"fontSize": "15px"}, "flowchart": {"nodeSpacing": 18, "rankSpacing": 60, "padding": 9}}}%%
flowchart LR
  user{{"사용자"}} <-- "말하고 정함" --> session["<b>세션</b><br/>규칙을 지키며 지휘"]
  session -- "1 펼침" --> profile["<b>프로필</b><br/>무엇이 필요한가"]
  session -- "2 맡김" --> sub["<b>하위 세션</b><br/>스킬로 만듦"]
  session -- "3 검토" --> agent(["<b>에이전트</b><br/>만들지 않은 새 눈"])
  profile -. "먼저 읽을 스킬" .-> sub
  sub -. "만든 것" .-> agent
```

지휘용 에이전트는 따로 없다. 사용자와 이야기하는 세션이 지휘한다.

## 처음 쓰는 법

1. [설치](#설치)한다. 한 번이면 된다
2. 저장소에서 `/project-profile`을 친다. **프로젝트를 프로파일한다**: 저장소를 읽고 필요한 분야의 프로필을 만들고, 없는 산출물을 알려 준다
3. 그냥 말한다. "알림이 두 번 와", "가입 화면 문구가 어색해", "공원 배경 그려 줘"

2를 건너뛰어도 된다. 그러면 일을 시작할 때 세션이 한 번 권한다.

## 분야별 목록

굵은 스킬이 그 분야에서 먼저 읽는 것이다. 산출물마다 무엇이고 없으면 어떻게 되는지, 일을 어떤 덩어리로 나누고 언제 끝났다고 보는지, 처음 듣는 말의 쉬운 뜻은 프로필에 있다.

### 기획

아는 것: 문제를 한 문장으로 잡는 법, 범위를 줄일 때 먼저 볼 것, 만들기 전에 정할 기록.

챙기는 산출물: 제품 맥락, 성공 기준, 기능 목록, 순서, 결정 기록, 열린 질문, 가능 여부 근거, 출시 서류 ([기획 프로필](skills/project-profile/profiles/planning.md))

| 이름 | 설명 | 이어지는 것 |
|---|---|---|
| **`product-planning`** | 다음에 무엇을 만들지 정할 때, 상황에 맞는 순서를 알려 준다. | `interview-me`, `product-marketing`, `onboarding`, `feature-plan`을 부름. 로고가 필요하면 `brand-design`으로 |
| `feature-plan` | 정한 기능 하나를 기획 문서들에 빠짐없이 넣거나 바꾸거나 뺀다. | 의도가 흐리면 `interview-me` 먼저. 큰 변경이면 `goldfish-review` |
| `interview-me` | 한 번에 하나씩 물어서 사용자가 정말 원하는 것을 찾는다. | `product-planning`과 `feature-plan`이 부름 |
| `product-marketing` | 누구에게 무엇이라고 말할 제품인지, 어떤 말투를 쓸지 문서로 정한다. | `onboarding`, `brand-design`, `ux-writing`이 읽음 |
| `onboarding` | 처음 쓰는 사람이 막히지 않고 계속 쓰게 할 방법을 정한다. | 화면 몫은 `screen-design`으로 |

### UX/UI

아는 것: "어수선해" 같은 느낌말을 고칠 것으로 바꾸는 법, 화면마다 빠뜨리기 쉬운 것, 여러 안으로 고르게 하는 때, "뚝 끊겨"에서 움직임 이름을 찾는 [용어집](skills/project-profile/glossaries/motion.md).

챙기는 산출물: UX(어떻게 쓰나)는 흐름, 화면 구조, 화면설계서, 문구 원칙과 용어집, 과업 파일, 검수표 · UI(어떻게 보이나)는 시각 규칙과 토큰, 목업, 아이콘 세트, 브랜드 시트 ([UX/UI 프로필](skills/project-profile/profiles/ux.md))

| 이름 | 설명 | 이어지는 것 |
|---|---|---|
| **`screen-design`** | 기능을 화면으로 옮길 때 흐름, 배치, 문구, 모양, 검수를 어떤 순서로 할지 알려 준다. | 아래 스킬들과 `onboarding`, `qa-round`를 부름. 그림이 필요하면 `asset-gen`으로 |
| `information-architecture` | 메뉴와 설정이 제자리에 있는지 화면 전체를 놓고 점검한다. | 고른 안을 `screen-design`이 화면에 옮김. 넓으면 `design-reviewer`에 나눔 |
| `ux-writing` | 버튼, 안내문, 오류 같은 화면 글을 쓰거나 고친다. | `copy-reviewer`가 읽음. 말투가 없으면 `product-marketing` 먼저 |
| `visual-design` | 무엇이 먼저 보일지 정하고 색, 글자 크기, 간격의 규칙을 만든다. | 규칙에 안 맞는 값은 `ux-deslop`으로. 시안은 `design-reviewer`가 봄 |
| `brand-design` | 로고, 브랜드 색, 앱 아이콘을 정한다. | 색을 `visual-design`에 재료로 넘김 |
| `ux-deslop` | 화면마다 제각각인 값과 AI가 만든 티를 찾아 고르게 맞춘다. | 새 규칙이 필요하면 `visual-design`, 뜻이 모호한 글은 `ux-writing`으로 |

### 아트

아는 것: 같은 인물로 보이게 늘리는 법, 장면을 그리기 전에 정할 값, 몇 장 뽑기 전에 허락받을 것.

챙기는 산출물: [아트 바이블](skills/asset-gen/references/art-bible.md), 캐릭터 기준 그림, 장면 데이터, 에셋 목록 ([아트 프로필](skills/project-profile/profiles/art.md))

| 이름 | 설명 | 이어지는 것 |
|---|---|---|
| **`asset-gen`** | 앱에 넣을 캐릭터, 사물, 배경 그림을 AI로 만들고 자른다. | 판정은 `design-reviewer`가 이 스킬을 읽고 함 |
| `scene-layout` | 배경 위에 물건과 캐릭터를 놓을 자리를 정하고, 가리거나 크기가 안 맞는지 검사한다. | `asset-gen`이 그린 배경을 받아 잼. 놓은 장면은 `design-reviewer`가 판정 |

### 개발

아는 것: 깨지면 되돌리고 잃으면 되살리는 준비, 실제로 띄워 봐야 나오는 문제, 스토어에 올리기 전에 걸리는 조건.

챙기는 산출물: 시험, 시험 환경, 확인 기록, 구성 문서, 스키마와 이전 기록, 설정값과 키 목록, 되돌리는 법, 백업과 복구 시험, 출시 점검표, 오류 모으기, 인계 메모 ([개발 프로필](skills/project-profile/profiles/dev.md))

| 이름 | 설명 | 이어지는 것 |
|---|---|---|
| **`implementation`** | 구현, 버그 고치기, 리뷰, 배포를 어떤 순서로 할지 알려 준다. | `source-driven`, `arch-sync`, `qa-round`를 부름. 보안은 `security-reviewer`에 |
| `source-driven` | 기억에 기대지 않고, 쓰는 버전의 공식 문서를 찾아 그대로 구현한다. | `implementation`이 부름 |
| `arch-sync` | 개발 환경과 시스템 구조 문서를 지금 코드에 맞춘다. | 큰 그림은 `archify`로 |
| `archify` | 구조도, 흐름도, DB 관계도를 브라우저에서 열리는 그림으로 만든다(외부 스킬). | `arch-sync`가 부름 |

### 검토

| 이름 | 설명 | 이어지는 것 |
|---|---|---|
| `goldfish-review` | 앞뒤 사정을 모르는 검토자 여럿에게 기획·설계 문서를 읽혀 허점을 찾는다. | `design-reviewer`를 관점마다 하나씩 띄움 |
| `qa-round` | 화면을 사용자처럼 써 본 다음, 기획대로 되는지 대조해 이슈로 올린다. | `screen-design`의 화면별 검수에서 써 보기를 맡음 |

### 운영

| 이름 | 설명 | 이어지는 것 |
|---|---|---|
| `project-profile` | 저장소를 읽고 분야 프로필을 만들고, 필요한데 없는 산출물을 쉬운 말로 알려 준다. | 산출물을 만들 스킬을 프로필에 적어 둠 |
| `task-triage` | 작업 기록에 흩어진 남은 일을 모아, 맡을 영역별로 새 세션을 제안한다. | `work-map`의 목록을 읽음 |
| `work-map` | 기능 번호, 문서, 남은 일이 서로 어떻게 이어지는지 지도로 만든다. | 문서 요약은 `repo-explorer`, 일감 자리 판단은 `design-reviewer`에 |

## 에이전트

모델은 파일에 적지 않는다. 부를 때 무엇을 줄지는 `CLAUDE.md` "킷 쓰는 법"에 있다.

| 이름 | 설명 | 부르는 때 · 읽는 스킬 |
|---|---|---|
| `web-researcher` | 웹에서 사실을 모아 출처와 함께 돌려준다. | 다른 제품의 관례, 라이브러리, 공식 문서를 알아볼 때 |
| `repo-explorer` | 저장소를 넓게 읽고 결론과 근거 위치만 돌려준다. | 어디서 쓰는지 찾거나 문서끼리 대조할 때 |
| `design-reviewer` | 기획, 설계, 화면 시안, 그림을 새 눈으로 보고 허점과 가장 작은 고침을 돌려준다. | 큰 결정 전, 대안을 비교할 때, 그림을 판정할 때 · 그림이면 `asset-gen` |
| `copy-reviewer` | 화면 하나의 글을 처음 보는 사람처럼 읽고 고칠 문구를 돌려준다. | 문구를 검토할 때, 화면마다 하나 · `ux-writing` |
| `security-reviewer` | 인증, 비밀 값, 입력 처리를 보고 실제로 뚫리는 길을 돌려준다. | 그런 코드를 건드린 커밋 뒤 |

## 작업 순서

새 기능 하나는 이렇게 돈다. 파란 네모는 세션이 스킬로, 초록 둥근 칸은 에이전트가, 노란 육각형은 사용자가 한다.

```mermaid
%%{init: {"themeVariables": {"fontSize": "15px"}, "flowchart": {"nodeSpacing": 16, "rankSpacing": 24, "padding": 7}}}%%
flowchart LR
  a["1 범위<br/>feature-plan"]:::s
  b{{"2 바뀔 곳<br/>확인"}}:::u
  c["3 흐름과 구조<br/>screen-design<br/>information-<br/>architecture"]:::s
  d["4 목업과 설계서<br/>ux-writing<br/>visual-design"]:::s
  e["5 구현과 시험<br/>implementation"]:::s
  f(["6 보안 점검<br/>security-<br/>reviewer"]):::a
  g["7 화면별 검수<br/>screen-design"]:::s
  h{{"8 합치기<br/>허락"}}:::u
  a --> b --> c --> d --> e --> f --> g --> h
  classDef s fill:#e7f0ff,stroke:#3b6fd4,color:#111
  classDef a fill:#dff5e6,stroke:#2f8f57,color:#111
  classDef u fill:#ffedc7,stroke:#c77d11,color:#111
```

종류별 순서와 예시: [새 기능](docs/pipelines.md#1-새-기능) · [화면 문구 고치기](docs/pipelines.md#2-화면-문구-고치기) · [색과 글자 체계 바꾸기](docs/pipelines.md#3-색과-글자-체계-바꾸기) · [로고와 앱 아이콘](docs/pipelines.md#4-로고와-앱-아이콘) · [캐릭터 그림](docs/pipelines.md#5-캐릭터-그림) · [장면 그림](docs/pipelines.md#6-장면-그림) · [버그 고치기](docs/pipelines.md#7-버그-고치기) · [만든 화면 검수](docs/pipelines.md#8-만든-화면-검수) · [큰 결정 전 검토](docs/pipelines.md#9-큰-결정-전-검토)

## 규칙

| 이름 | 언제 읽히나 | 무엇 |
|---|---|---|
| `CLAUDE.md` | 늘 | 답하고 묻는 법, 결정 등급, 킷 쓰는 법 |
| `guide.md` | 맡기기 전, 큰 문서를 읽기 전처럼 `CLAUDE.md`가 정한 때 | 자세한 쓰는 법 |
| `rules/handoff.md` | `HANDOFF.md`를 다룰 때 | 인계 메모 꼴 |
| `rules/adr.md` | `adr/` 폴더를 다룰 때 | 큰 결정 기록 꼴 |

## 설치

```powershell
git clone https://github.com/gosick237/claude-kit.git
cd claude-kit
powershell -ExecutionPolicy Bypass -File .\install.ps1 -DryRun   # 무엇이 바뀌나 먼저 보기
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

- `agents/*.md` → `~/.claude/agents/`, `skills/*` → `~/.claude/skills/`, `rules/*.md` → `~/.claude/rules/`, `licenses/*` → `~/.claude/licenses/`, `guide.md` → `~/.claude/claude-kit/guide.md`
- `~/.claude/CLAUDE.md`는 `<!-- claude-kit:start -->` ~ `<!-- claude-kit:end -->` 사이만 바꾼다(그 밖은 그대로)
- `archify`는 GitHub 정식 배포 파일을 받아 SHA-256을 확인한 뒤 설치한다(인터넷 필요, 이미 그 판이면 건너뜀). 판을 올릴 땐 `install.ps1`의 판·해시 두 줄을 고친다
- 바뀌는 파일은 먼저 `~/.claude/backups/claude-kit-<시각>/`에 백업
- 킷에서 없애거나 이름을 바꾼 옛 파일은 `~/.claude/`에서 백업 폴더로 옮긴다. git 이력과 내용이 같은 것(킷이 설치한 그대로)만 옮기고, 직접 고쳤거나 따로 넣은 것은 두고 알려만 준다

## 고치는 흐름

1. [작성 가이드](docs/authoring.md)를 보고 이 저장소에서 고친다(`~/.claude/` 쪽을 직접 고치면 다음 설치 때 덮인다)
2. `install.ps1` 실행
3. 커밋·push

## 저장소 판과 이름이 같을 때

- **에이전트는 저장소 판이 이긴다**(`.claude/agents/`). 공통과 정말 다를 때만 같은 이름으로 둔다
- **스킬은 개인 판(`~/.claude/skills/`)이 이긴다.** 저장소에 같은 이름으로 둔 스킬은 불리지 않으니, 저장소 값은 프로필에 적고 절차까지 다르면 다른 이름을 쓴다

근거: [공식 문서](https://code.claude.com/docs/en/features-overview)(2026-12-17 확인). 저장소에 남은 옛 `relay`·`route-handoffs`(지금의 `task-triage`)나 킷과 이름이 같은 스킬은, 그 저장소에만 있는 내용을 옮겨 둔 뒤 지운다.

## 출처·라이선스

| 항목 | 출처 | 라이선스 |
|---|---|---|
| `goldfish-review` | google/elephant-goldfish-model | Apache-2.0 (`skills/goldfish-review/LICENSE`, 수정 표시 README) |
| `interview-me`·`source-driven` | addyosmani/agent-skills | MIT (각 폴더 `LICENSE`) |
| `onboarding`·`product-marketing` | coreyhaines31/marketingskills | MIT (각 폴더 `LICENSE`) |
| `ux-deslop` | heydamir/unslop | CC BY 4.0 (`skills/ux-deslop/NOTICE.md`) |
| `archify` | tt-a1i/archify | Apache-2.0 (받아서 설치, 고치지 않음 — 라이선스는 설치된 폴더에) |
| `security-reviewer` | affaan-m/ECC | MIT (`licenses/LICENSE-ECC`) |
| `work-map` | 직접 작성. 캐시 키·신뢰도 구분 발상만 safishamsi/graphify(코드는 안 가져옴) | — |
| `visual-design`·`brand-design` | 직접 작성. 읽어 본 공개 스킬(생각만 참고)은 각 `references/basis.md`·`icon-specs.md` 끝에 | — |
| `asset-gen` | 직접 작성. agy 사실과 근거는 `references/agy.md` | — |
| `arch-sync` | 직접 작성. 문서 ↔ 코드 어긋남 보고 방식만 google/elephant-goldfish-model에서 | — |
| 그 밖 | 직접 작성 | — |
