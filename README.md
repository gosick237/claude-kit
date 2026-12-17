# claude-kit

**Claude Code에 한 번 설치하면, 1인 개발자도 팀처럼 일한다.**

하고 싶은 일을 평소 말로 꺼내면, 세션이 지휘를 맡아 일을 나누고, 만들게 하고, 따로 검토까지 시킨다. 사용자는 고르고 정한다. 기획, UX/UI, 아트, 개발의 일하는 법이 들어 있고 어느 프로젝트에서나 그대로 쓴다.

## 한마디가 일이 되기까지

1. "주인공 새 포즈 그려 줘"라고 말한다.
2. 세션은 아트 일로 보고, 바로 그리지 않는다. 그릴 때마다 얼굴이 달라지지 않게 하는 기준서(아트 바이블)가 없다고 알리고, 먼저 만들지 묻는다.
3. 만들자고 하면 하위 세션에 맡긴다. 하위 세션은 방법을 적은 스킬을 읽고 기준서와 포즈를 만든다.
4. 만드는 과정을 모르는 새 눈이 결과를 검토한다.
5. 사용자는 나온 것을 보고 고른다.

## 무엇을 믿고 맡기나

- **지휘:** 이야기하는 세션은 직접 만들지 않고, 분야를 보고 일을 나눠 맡긴다.
- **분야 지식:** 무엇부터 정하고 무엇이 필요한지 안다. 빠진 것은 묻기 전에 하나만 골라 권한다.
- **새 눈의 검토:** 만든 쪽이 자기 것을 통과시키지 않는다.
- **사용자의 결정:** 돈, 공개, 개인정보, 기능을 넣고 빼는 일, 합치기와 배포는 사용자만 정한다.

## 내 방식대로 키운다

일하면서 되풀이해 겪은 것을 골라 킷에 적으면, 다음 일부터 다른 프로젝트에도 적용된다. 새 분야는 프로필 하나와 스킬 몇 개로 더한다. 저절로 바뀌지는 않는다. 무엇을 넣을지는 사용자가 정한다.

## 이렇게 말하면 된다

전문 용어를 몰라도 된다. 평소 말로 꺼내면 세션이 그 일에 필요한 산출물을 짚는다. 산출물은 일을 하며 남기는 문서나 그림이다.

| 이렇게 말하면 | 킷이 더해 주는 지식 | 걸리는 산출물 |
|---|---|---|
| "주인공 새 포즈 그려 줘" | 기준 없이 포즈를 늘리면 얼굴과 옷이 조금씩 달라진다 | 아트 바이블, 캐릭터 기준 그림 |
| "버튼 색이 화면마다 달라" | 색은 화면마다 고치지 않고 쓰임 이름으로 한 번 정한다 | 시각 규칙과 토큰 |
| "회원가입 만들어 줘" | 잘못 입력했을 때, 취소했을 때 갈 곳부터 정해야 한다 | 기능 목록, 흐름, 화면설계서 |

## 시작하기

설치는 한 번이면 된다. `-DryRun`을 붙이면 무엇이 바뀌는지만 보여 준다.

```powershell
git clone https://github.com/gosick237/claude-kit.git
cd claude-kit
powershell -ExecutionPolicy Bypass -File .\install.ps1 -DryRun   # 무엇이 바뀌나 먼저 보기
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

설치를 마치면 일할 저장소에서 `/project-profile`을 친다. 저장소를 읽고 필요한 분야의 프로필을 만들며, 없는 산출물을 알려 준다. 건너뛰어도 된다. 그러면 일을 시작할 때 세션이 한 번 권한다.

그다음부터는 그냥 말한다. "알림이 두 번 와", "가입 화면 문구가 어색해", "공원 배경 그려 줘"처럼 말하면 된다.

## 안에서 일어나는 일

한마디를 들은 세션은 늘 지킬 것을 적은 **규칙**에 따라 움직인다. 어떤 분야 일인지 가린 다음, 그 분야의 안내서인 **프로필**을 편다. 킷의 프로필에는 그 분야 일을 어떻게 나누는지와 산출물, 도구, 용어가 있고, 저장소의 프로필에는 무엇이 어디 있고 무엇을 정했는지가 있다.

만드는 일은 하위 세션이 맡는다. 한 가지를 하는 방법을 적은 **스킬**을 읽고 만든다. 조사와 검토는 **에이전트**가 맡는다. 에이전트는 보고만 하고 고치지 않는다. 지휘만 하는 에이전트는 따로 없다.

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

새 기능 하나는 아래 순서로 돈다. 파란 네모는 세션이 스킬로, 초록 둥근 칸은 에이전트가, 노란 육각형은 사용자가 한다.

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

다른 일의 순서와 예시: [새 기능](docs/pipelines.md#1-새-기능) · [화면 문구 고치기](docs/pipelines.md#2-화면-문구-고치기) · [색과 글자 체계 바꾸기](docs/pipelines.md#3-색과-글자-체계-바꾸기) · [로고와 앱 아이콘](docs/pipelines.md#4-로고와-앱-아이콘) · [캐릭터 그림](docs/pipelines.md#5-캐릭터-그림) · [장면 그림](docs/pipelines.md#6-장면-그림) · [버그 고치기](docs/pipelines.md#7-버그-고치기) · [만든 화면 검수](docs/pipelines.md#8-만든-화면-검수) · [큰 결정 전 검토](docs/pipelines.md#9-큰-결정-전-검토)

## 들어 있는 것

여기부터는 찾아보는 자료다. 처음부터 다 읽지 않아도 된다.

### 분야별 프로필과 스킬

프로필마다 일을 어떤 덩어리로 나누고 언제 끝났다고 보는지, 산출물이 없으면 무슨 일이 생기는지가 적혀 있다. 이름이 떠오르지 않으면 용어집이 하는 말에서 이름을 찾아 준다("뚝 끊겨" → 공유 요소). 표에서 굵은 스킬이 그 분야에서 먼저 읽는 것이다.

#### 기획

기획 일을 맡기면 문제를 한 문장으로 잡는 것부터 한다. 범위를 줄일 때는 처음 말한 목표를 건드리는지 먼저 보고, 잘됐는지 잴 기록은 만들기 전에 정한다.

[프로필](skills/project-profile/profiles/planning.md) · [용어집](skills/project-profile/glossaries/planning.md) · 산출물: 제품 맥락, 성공 기준, 기능 목록, 순서, 결정 기록, 열린 질문, 가능 여부 근거, 출시 서류

| 이름 | 설명 | 이어지는 것 |
|---|---|---|
| **`product-planning`** | 다음에 무엇을 만들지 정할 때, 상황에 맞는 순서를 알려 준다. | `interview-me`, `product-marketing`, `onboarding`, `feature-plan`을 부름. 로고가 필요하면 `brand-design`으로 |
| `feature-plan` | 정한 기능 하나를 기획 문서들에 빠짐없이 넣거나 바꾸거나 뺀다. | 의도가 흐리면 `interview-me` 먼저. 큰 변경이면 `goldfish-review` |
| `interview-me` | 한 번에 하나씩 물어서 사용자가 정말 원하는 것을 찾는다. | `product-planning`과 `feature-plan`이 부름 |
| `product-marketing` | 누구에게 무엇이라고 말할 제품인지, 어떤 말투를 쓸지 문서로 정한다. | `onboarding`, `brand-design`, `ux-writing`이 읽음 |
| `onboarding` | 처음 쓰는 사람이 막히지 않고 계속 쓰게 할 방법을 정한다. | 화면 몫은 `screen-design`으로 |

#### UX/UI

"어수선해" 같은 느낌말을 들으면 화면을 견줘 무엇이 다른지 찾아 고칠 것으로 바꾼다. 들어가는 길이나 빈 화면처럼 빠뜨리기 쉬운 것을 챙기고, 모양은 여러 안을 놓고 고르게 한다.

[프로필](skills/project-profile/profiles/ux.md) · [용어집](skills/project-profile/glossaries/ux.md) · [움직임 용어집](skills/project-profile/glossaries/motion.md) · 산출물: UX(어떻게 쓰나)는 흐름, 화면 구조, 화면설계서, 문구 원칙과 용어집, 과업 파일, 검수표 · UI(어떻게 보이나)는 시각 규칙과 토큰, 목업, 아이콘 세트, 브랜드 시트

| 이름 | 설명 | 이어지는 것 |
|---|---|---|
| **`screen-design`** | 기능을 화면으로 옮길 때 흐름, 배치, 문구, 모양, 검수를 어떤 순서로 할지 알려 준다. | 아래 스킬들과 `onboarding`, `qa-round`를 부름. 그림이 필요하면 `asset-gen`으로 |
| `information-architecture` | 메뉴와 설정이 제자리에 있는지 화면 전체를 놓고 점검한다. | 고른 안을 `screen-design`이 화면에 옮김. 넓으면 `design-reviewer`에 나눔 |
| `ux-writing` | 버튼, 안내문, 오류 같은 화면 글을 쓰거나 고친다. | `copy-reviewer`가 읽음. 말투가 없으면 `product-marketing` 먼저 |
| `visual-design` | 무엇이 먼저 보일지 정하고 색, 글자 크기, 간격의 규칙을 만든다. | 규칙에 안 맞는 값은 `ux-deslop`으로. 시안은 `design-reviewer`가 봄 |
| `brand-design` | 로고, 브랜드 색, 앱 아이콘을 정한다. | 색을 `visual-design`에 재료로 넘김 |
| `ux-deslop` | 화면마다 제각각인 값과 AI가 만든 티를 찾아 고르게 맞춘다. | 새 규칙이 필요하면 `visual-design`, 뜻이 모호한 글은 `ux-writing`으로 |

#### 아트

새 포즈를 늘려도 같은 인물로 보이게 하고, 장면은 그리기 전에 시점과 크기부터 정한다. 몇 장을 뽑을지는 먼저 허락받는다.

[프로필](skills/project-profile/profiles/art.md) · [용어집](skills/project-profile/glossaries/art.md) · 산출물: [아트 바이블](skills/asset-gen/references/art-bible.md), 캐릭터 기준 그림, 장면 데이터, 에셋 목록

| 이름 | 설명 | 이어지는 것 |
|---|---|---|
| **`asset-gen`** | 앱에 넣을 캐릭터, 사물, 배경 그림을 AI로 만들고 자른다. | 판정은 `design-reviewer`가 이 스킬을 읽고 함 |
| `scene-layout` | 배경 위에 물건과 캐릭터를 놓을 자리를 정하고, 가리거나 크기가 안 맞는지 검사한다. | `asset-gen`이 그린 배경을 받아 잼. 놓은 장면은 `design-reviewer`가 판정 |

#### 개발

깨지면 되돌리고 잃으면 되살릴 준비부터 챙긴다. 시험을 통과해도 실제로 띄워 보고, 스토어에 올리는 조건은 일찍 알린다.

[프로필](skills/project-profile/profiles/dev.md) · [용어집](skills/project-profile/glossaries/dev.md) · 산출물: 시험, 시험 환경, 확인 기록, 구성 문서, 스키마와 이전 기록, 설정값과 키 목록, 되돌리는 법, 백업과 복구 시험, 출시 점검표, 오류 모으기, 인계 메모

| 이름 | 설명 | 이어지는 것 |
|---|---|---|
| **`implementation`** | 구현, 버그 고치기, 리뷰, 배포를 어떤 순서로 할지 알려 준다. | `source-driven`, `arch-sync`, `qa-round`를 부름. 보안은 `security-reviewer`에 |
| `source-driven` | 기억에 기대지 않고, 쓰는 버전의 공식 문서를 찾아 그대로 구현한다. | `implementation`이 부름 |
| `arch-sync` | 개발 환경과 시스템 구조 문서를 지금 코드에 맞춘다. | 큰 그림은 `archify`로 |
| `archify` | 구조도, 흐름도, DB 관계도를 브라우저에서 열리는 그림으로 만든다(외부 스킬). | `arch-sync`가 부름 |

#### 검토

| 이름 | 설명 | 이어지는 것 |
|---|---|---|
| `goldfish-review` | 앞뒤 사정을 모르는 검토자 여럿에게 기획·설계 문서를 읽혀 허점을 찾는다. | `design-reviewer`를 관점마다 하나씩 띄움 |
| `qa-round` | 화면을 사용자처럼 써 본 다음, 기획대로 되는지 대조해 이슈로 올린다. | `screen-design`의 화면별 검수에서 써 보기를 맡음 |

#### 운영

| 이름 | 설명 | 이어지는 것 |
|---|---|---|
| `project-profile` | 저장소를 읽고 분야 프로필을 만들고, 필요한데 없는 산출물을 쉬운 말로 알려 준다. | 산출물을 만들 스킬을 프로필에 적어 둠 |
| `task-triage` | 작업 기록에 흩어진 남은 일을 모아, 맡을 영역별로 새 세션을 제안한다. | `work-map`의 목록을 읽음 |
| `work-map` | 기능 번호, 문서, 남은 일이 서로 어떻게 이어지는지 지도로 만든다. | 문서 요약은 `repo-explorer`, 일감 자리 판단은 `design-reviewer`에 |

### 에이전트

모델은 파일에 적지 않는다. 부를 때 무엇을 줄지는 `CLAUDE.md` "킷 쓰는 법"에 있다.

| 이름 | 설명 | 부르는 때 · 읽는 스킬 |
|---|---|---|
| `web-researcher` | 웹에서 사실을 모아 출처와 함께 돌려준다. | 다른 제품의 관례, 라이브러리, 공식 문서를 알아볼 때 |
| `repo-explorer` | 저장소를 넓게 읽고 결론과 근거 위치만 돌려준다. | 어디서 쓰는지 찾거나 문서끼리 대조할 때 |
| `design-reviewer` | 기획, 설계, 화면 시안, 그림을 새 눈으로 보고 허점과 가장 작은 고침을 돌려준다. | 큰 결정 전, 대안을 비교할 때, 그림을 판정할 때 · 그림이면 `asset-gen` |
| `copy-reviewer` | 화면 하나의 글을 처음 보는 사람처럼 읽고 고칠 문구를 돌려준다. | 문구를 검토할 때, 화면마다 하나 · `ux-writing` |
| `security-reviewer` | 인증, 비밀 값, 입력 처리를 보고 실제로 뚫리는 길을 돌려준다. | 그런 코드를 건드린 커밋 뒤 |

### 규칙

| 이름 | 언제 읽히나 | 무엇 |
|---|---|---|
| `CLAUDE.md` | 늘 | 답하고 묻는 법, 결정 등급, 킷 쓰는 법 |
| `guide.md` | 맡기기 전, 큰 문서를 읽기 전처럼 `CLAUDE.md`가 정한 때 | 자세한 쓰는 법 |
| `rules/handoff.md` | `HANDOFF.md`를 다룰 때 | 인계 메모 꼴 |
| `rules/adr.md` | `adr/` 폴더를 다룰 때 | 큰 결정 기록 꼴 |

## 설치와 관리

### 설치가 바꾸는 것

`install.ps1`은 에이전트, 스킬, 규칙, 라이선스, `guide.md`를 `~/.claude/` 아래에 복사한다. 이미 있는 것은 이렇게 다룬다.

- `~/.claude/CLAUDE.md`는 `<!-- claude-kit:start -->`와 `<!-- claude-kit:end -->` 사이만 바꾼다. 그 밖은 그대로 둔다.
- 바뀌는 파일은 먼저 `~/.claude/backups/claude-kit-<시각>/`에 백업한다.
- 킷에서 없애거나 이름을 바꾼 옛 파일은 같은 백업 폴더로 옮긴다. 킷이 설치한 그대로인 것만 옮기고, 직접 고쳤거나 따로 넣은 것은 두고 알려만 준다.
- `archify`는 GitHub 정식 배포 파일을 받아 SHA-256을 확인한 뒤 설치한다. 인터넷이 필요하고, 이미 그 판이면 건너뛴다. 판을 올릴 때는 `install.ps1`의 판·해시 두 줄을 고친다.

### 킷 고치기

`~/.claude/` 쪽을 직접 고치면 다음 설치 때 덮인다. [작성 가이드](docs/authoring.md)를 보고 이 저장소에서 고친 다음, `install.ps1`을 실행하고 커밋해서 push한다.

### 저장소에 같은 이름이 있을 때

프로젝트 저장소에도 에이전트와 스킬을 둘 수 있다. 킷과 이름이 같으면 종류에 따라 이기는 쪽이 다르다.

- **에이전트는 저장소 판이 이긴다**(`.claude/agents/`). 공통과 정말 다를 때만 같은 이름으로 둔다.
- **스킬은 개인 판(`~/.claude/skills/`)이 이긴다.** 저장소에 같은 이름으로 둔 스킬은 불리지 않는다. 저장소 값은 프로필에 적고, 절차까지 다르면 다른 이름을 쓴다.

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
