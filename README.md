# claude-kit

어느 저장소에서나 쓰는 개인 Claude Code 킷. `install.ps1`로 `~/.claude/`에 설치한다.

- **에이전트**: 찾거나 검토해서 보고만 한다. 맥락 없이 따로 돌고 끝나는, 되풀이되는 일
- **스킬**: 일하는 방법과 전문 지식. 만들고 고치는 것은 세션이 스킬로 한다
- **규칙**: 늘 지킬 것

새로 만들거나 고칠 땐 [작성 가이드](docs/authoring.md)를 먼저 본다.

## 한눈에 보기

```mermaid
%%{init: {"themeVariables": {"fontSize": "15px"}, "flowchart": {"nodeSpacing": 20, "rankSpacing": 28, "padding": 8}}}%%
flowchart LR
  subgraph flow["세션이 스킬로 만들고 고침"]
    direction LR
    plan["<b>기획</b><br/>product-planning<br/>feature-plan<br/>interview-me<br/>product-marketing<br/>onboarding"]
    ux["<b>UX</b><br/>screen-design<br/>information-architecture<br/>ux-writing<br/>visual-design<br/>brand-design<br/>asset-gen<br/>scene-layout<br/>ux-deslop"]
    dev["<b>개발</b><br/>implementation<br/>source-driven<br/>arch-sync<br/>archify"]
    check["<b>검토</b><br/>goldfish-review<br/>qa-round"]
    plan --> ux --> dev --> check
    check -. "고칠 것" .-> ux
  end
  agents["<b>에이전트</b><br/>web-researcher<br/>repo-explorer<br/>design-reviewer<br/>copy-reviewer<br/>security-reviewer"]
  flow -- "조사와<br/>검토를<br/>맡김" --> agents
```

세션은 그 영역의 **먼저 읽을 스킬**(아래 표의 굵은 것)부터 읽는다. 하위 세션에 맡길 땐 브리프 첫 줄에 `스킬: <먼저 읽을 스킬> · 영역: <영역> · 띄우는 법: 세션`을 적는다. 만든 쪽은 자기 것을 통과시키지 않고, 마지막 승인은 사용자가 한다.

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

## 스킬: 영역별 목록

### 기획

| 이름 | 설명 | 이어지는 것 |
|---|---|---|
| **`product-planning`** | 다음에 무엇을 만들지 정할 때, 상황에 맞는 순서를 알려 준다. | `interview-me`, `product-marketing`, `onboarding`, `feature-plan`을 부름. 로고가 필요하면 `brand-design`으로 |
| `feature-plan` | 정한 기능 하나를 기획 문서들에 빠짐없이 넣거나 바꾸거나 뺀다. | 의도가 흐리면 `interview-me` 먼저. 큰 변경이면 `goldfish-review` |
| `interview-me` | 한 번에 하나씩 물어서 사용자가 정말 원하는 것을 찾는다. | `product-planning`과 `feature-plan`이 부름 |
| `product-marketing` | 누구에게 무엇이라고 말할 제품인지, 어떤 말투를 쓸지 문서로 정한다. | `onboarding`, `brand-design`, `ux-writing`이 읽음 |
| `onboarding` | 처음 쓰는 사람이 막히지 않고 계속 쓰게 할 방법을 정한다. | 화면 몫은 `screen-design`으로 |

### UX

```mermaid
%%{init: {"themeVariables": {"fontSize": "15px"}, "flowchart": {"nodeSpacing": 22, "rankSpacing": 60, "padding": 10}}}%%
flowchart LR
  sd["<b>screen-design</b>"] --> ia["information-architecture"] -- "고른 안" --> out["목업·설계서·그림을<br/>개발로 넘김"]
  sd --> uw["ux-writing"] -- "문구" --> out
  sd --> ag["asset-gen"] -- "그림" --> out
  sd --> vd["visual-design"] -- "모양" --> out
  sd --> bd["brand-design"] -- "색은 재료로" --> vd
  ag <-- "배경과 자리" --> sl["scene-layout"]
  vd <-- "규칙과 어긋난 값" --> ds["ux-deslop"]
```

| 이름 | 설명 | 이어지는 것 |
|---|---|---|
| **`screen-design`** | 기능을 화면으로 옮길 때 흐름, 배치, 문구, 모양, 검수를 어떤 순서로 할지 알려 준다. | 아래 스킬들과 `onboarding`, `qa-round`를 부름(`scene-layout`은 `asset-gen`과 함께) |
| `information-architecture` | 메뉴와 설정이 제자리에 있는지 화면 전체를 놓고 점검한다. | 고른 안을 `screen-design`이 화면에 옮김. 넓으면 `design-reviewer`에 나눔 |
| `ux-writing` | 버튼, 안내문, 오류 같은 화면 글을 쓰거나 고친다. | `copy-reviewer`가 읽음. 말투가 없으면 `product-marketing` 먼저 |
| `visual-design` | 무엇이 먼저 보일지 정하고 색, 글자 크기, 간격의 규칙을 만든다. | 규칙에 안 맞는 값은 `ux-deslop`으로. 시안은 `design-reviewer`가 봄 |
| `brand-design` | 로고, 브랜드 색, 앱 아이콘을 정한다. | 색을 `visual-design`에 재료로 넘김 |
| `asset-gen` | 앱에 넣을 캐릭터, 사물, 배경 그림을 AI로 만들고 자른다. | 판정은 `design-reviewer`가 이 스킬을 읽고 함 |
| `scene-layout` | 배경 위에 물건과 캐릭터를 놓을 자리를 정하고, 가리거나 크기가 안 맞는지 검사한다. | `asset-gen`이 그린 배경을 받아 잼. 놓은 장면은 `design-reviewer`가 판정 |
| `ux-deslop` | 화면마다 제각각인 값과 AI가 만든 티를 찾아 고르게 맞춘다. | 새 규칙이 필요하면 `visual-design`, 뜻이 모호한 글은 `ux-writing`으로 |

### 개발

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
| `team-roles` | 저장소의 영역마다 어느 스킬을 먼저 읽고 무엇을 지킬지 적은 명단을 만든다. | 명단이 `product-planning`, `screen-design`, `implementation`을 가리킴 |
| `task-triage` | 작업 기록에 흩어진 남은 일을 모아, 맡을 영역별로 새 세션을 제안한다. | `work-map`의 목록을 읽음 |
| `work-map` | 기능 번호, 문서, 남은 일이 서로 어떻게 이어지는지 지도로 만든다. | 문서 요약은 `repo-explorer`, 일감 자리 판단은 `design-reviewer`에 |

## 에이전트

모델은 파일에 적지 않는다. 부를 때 무엇을 줄지는 `CLAUDE.md` "모델·강도 고르기"에 있다.

| 이름 | 설명 | 부르는 때 · 읽는 스킬 |
|---|---|---|
| `web-researcher` | 웹에서 사실을 모아 출처와 함께 돌려준다. | 다른 제품의 관례, 라이브러리, 공식 문서를 알아볼 때 |
| `repo-explorer` | 저장소를 넓게 읽고 결론과 근거 위치만 돌려준다. | 어디서 쓰는지 찾거나 문서끼리 대조할 때 |
| `design-reviewer` | 기획, 설계, 화면 시안, 그림을 새 눈으로 보고 허점과 가장 작은 고침을 돌려준다. | 큰 결정 전, 대안을 비교할 때, 그림을 판정할 때 · 그림이면 `asset-gen` |
| `copy-reviewer` | 화면 하나의 글을 처음 보는 사람처럼 읽고 고칠 문구를 돌려준다. | 문구를 검토할 때, 화면마다 하나 · `ux-writing` |
| `security-reviewer` | 인증, 비밀 값, 입력 처리를 보고 실제로 뚫리는 길을 돌려준다. | 그런 코드를 건드린 커밋 뒤 |

## 규칙

| 이름 | 언제 읽히나 | 무엇 |
|---|---|---|
| `CLAUDE.md` | 늘 | 작업 습관, 결정 등급, 일 맡기기와 모델 고르기 |
| `rules/handoff.md` | `HANDOFF.md`를 다룰 때 | 인계 메모 꼴 |
| `rules/adr.md` | `adr/` 폴더를 다룰 때 | 큰 결정 기록 꼴 |

## 설치

```powershell
git clone https://github.com/gosick237/claude-kit.git
cd claude-kit
powershell -ExecutionPolicy Bypass -File .\install.ps1 -DryRun   # 무엇이 바뀌나 먼저 보기
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

- `agents/*.md` → `~/.claude/agents/`, `skills/*` → `~/.claude/skills/`, `rules/*.md` → `~/.claude/rules/`, `licenses/*` → `~/.claude/licenses/`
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
- **스킬은 개인 판(`~/.claude/skills/`)이 이긴다.** 저장소에 같은 이름으로 둔 스킬은 불리지 않으니, 저장소 값은 프로필 파일에 적고 절차까지 다르면 다른 이름을 쓴다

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
