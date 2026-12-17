# claude-kit

어느 저장소에서나 쓰는 개인 Claude Code 킷. `install.ps1`로 `~/.claude/`에 설치한다.

- **에이전트**: 떼어 맡기면 정해진 꼴의 결과를 들고 오는 좁은 일. 따로 된 맥락에서 돌고 끝난다
- **스킬**: 일하는 방법과 전문 지식. 세션도 에이전트도 읽는다
- **규칙**: 늘 지킬 것

만드는 일(기획·화면·시각·브랜드·구현)은 세션이 스킬을 읽고 직접 한다. 새로 만들거나 고칠 땐 [작성 가이드](docs/authoring.md)를 먼저 본다.

## 에이전트

| 이름 | 들고 오는 결과 | 모델 |
|---|---|---|
| `web-researcher` | 출처가 달린 조사 | Sonnet · 높음 |
| `repo-explorer` | 저장소를 훑고 대조한 결론 | Sonnet · 높음 |
| `design-reviewer` | 기획·설계·화면 시안의 허점, 대안 비교 | Opus · 보통 |
| `copy-reviewer` | 화면 하나의 문구 지적 | Sonnet · 높음 |
| `asset-reviewer` | 그림 판정(통과·고침·막힘) | Opus · 보통 |
| `security-reviewer` | 보안 지적 | Sonnet · 높음 |
| `batch-editor` | 정해진 변경을 여러 파일에 적용한 것 | Sonnet · 높음 |
| `asset-maker` | 뽑고 자른 그림과 판 | Sonnet · 높음 |

## 스킬

**굵은 것**은 그 분야 일을 할 때 먼저 읽을 스킬이다. 상황마다 어떤 스킬을 어떤 순서로 쓰는지 거기 있다.

| 분야 | 이름 | 무엇 |
|---|---|---|
| 기획 | **`product-planning`** | 현황·조사·우선순위·명세의 순서 |
| | `feature-plan` | 기능 한 건을 기획 문서에 넣기·바꾸기·빼기 |
| | `interview-me` | 하나씩 물어 진짜 의도 찾기 |
| | `product-marketing` | 대상·포지셔닝·말투 문서 |
| | `onboarding` | 처음 쓰는 사람이 자리 잡게 하기 |
| UX | **`screen-design`** | 흐름·배치·화면별 검수의 순서 |
| | `information-architecture` | 메뉴와 조작이 있을 자리 |
| | `ux-writing` | 화면 문구 쓰기·검토 |
| | `visual-design` | 색·글자·강약 정하기 |
| | `brand-design` | 로고·브랜드 색·앱 아이콘 |
| | `asset-gen` | 캐릭터·사물·배경 그림 만들기 |
| | `ux-deslop` | 제각각인 값과 AI 티 고치기 |
| 개발 | **`implementation`** | 구현·버그·리뷰·배포의 순서 |
| | `source-driven` | 공식 문서를 근거로 구현 |
| | `arch-sync` | 구성 문서를 코드에 맞추기 |
| | `archify` | 구조도·흐름도 그리기(출처: tt-a1i/archify) |
| 검토 | `goldfish-review` | 맥락 없는 눈 넷으로 문서 허점 찾기 |
| | `qa-round` | 화면을 써 보고 명세와 대조하기 |
| 운영 | `team-roles` | 저장소에 일 맡기기 명단 만들기 |
| | `task-triage` | 흩어진 일감을 모아 나누기 |
| | `work-map` | 번호·문서·일감의 관계 지도 |

## 규칙

| 이름 | 언제 읽히나 | 무엇 |
|---|---|---|
| `CLAUDE.md` | 늘 | 작업 습관, 결정 등급, 일 맡기기와 모델 고르기 |
| `rules/handoff.md` | `HANDOFF.md`를 다룰 때 | 인계 메모 꼴 |
| `rules/adr.md` | `adr/` 폴더를 다룰 때 | 큰 결정 기록 꼴 |

## 세션과 에이전트의 관계

```mermaid
flowchart LR
  user(["사용자"]) --> session["세션<br/>스킬을 읽고 직접 만듦"]
  session -- "알아봐" --> find["web-researcher<br/>repo-explorer"]
  session -- "해 와" --> make["batch-editor<br/>asset-maker"]
  session -- "새 눈으로 봐" --> review["design-reviewer<br/>copy-reviewer<br/>asset-reviewer<br/>security-reviewer"]
```

- 하위 세션 브리프 첫 줄: `스킬: <먼저 읽을 스킬> · 영역: <분야> · 띄우는 법: 세션`
- 에이전트가 읽는 스킬: `copy-reviewer`는 `ux-writing`, `asset-maker`는 `asset-gen`. `asset-reviewer`는 저장소의 그림 기준 문서를 본다
- 만든 쪽은 자기 것을 통과시키지 않는다. 완성된 화면은 `screen-design`의 화면별 검수로 보고, 마지막 승인은 사용자다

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

저장소 `.claude/agents/`·`.claude/skills/`에 같은 이름이 있으면 **그 저장소에서는 저장소 판이 이긴다**. 공통과 정말 다를 때만 저장소에 같은 이름으로 둔다.

`task-triage`는 2026-12-15에 squad-room의 `relay`를 옮긴 것이다 — 작업 기록 꼴은 저장소 `CLAUDE.md`·`worklog/README.md`에서 읽는다. 옛 `relay`·`route-handoffs`가 남은 저장소는 지운다. `arch-sync`는 2026-12-14에 "절차 + 구성 문서 프로필"로 들어왔다 — 옛 저장소 판이 남은 곳은 프로필을 만든 뒤 지운다. `feature-plan`은 2026-12-09에 "절차 + 기획 프로필"로 킷에 들어왔다(스크립트까지 붙은 저장소 판은 같은 이름으로 그 저장소에 남겨 둬도 됨).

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
