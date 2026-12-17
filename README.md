# claude-kit

어느 저장소에서나 쓰는 개인 Claude Code 킷. `install.ps1`로 `~/.claude/`에 설치한다.

- **에이전트**: 따로 떼어 맡기면 정해진 꼴의 결과를 들고 오는, 되풀이되는 좁은 일. 이름은 직함이 아니라 하는 일
- **스킬**: 방법과 전문 지식. 사용자와 주고받으며 정해 가는 일(시각 방향, 브랜드, 그림 기준)은 스킬이고 `builder` 세션이 한다
- **규칙**: 늘 지킬 것

## 에이전트

| 이름 | 하는 일 | 모델 |
|---|---|---|
| `scout` | 웹 조사 | Sonnet · 높음 |
| `explorer` | 저장소를 넓게 읽고 결론만 보고 | Sonnet · 높음 |
| `worker` | 정해진 대로 고치기 | Sonnet · 높음 |
| `builder` | 판단하며 만들기 | Opus · 보통 |
| `critic` | 비평, 대안 비교 | Opus · 보통 |
| `security-reviewer` | 보안 점검 | Sonnet · 높음 |
| `copy-reviewer` | 화면 하나의 문구를 처음 보는 눈으로 검토 | Sonnet · 높음 |
| `asset-maker` | 그림을 뽑고 잘라 판까지 | Sonnet · 높음 |
| `asset-reviewer` | 판을 그림 기준과 대조해 판정 | Opus · 보통 |
| `mapper` | `work-map` 전용: 문서 한 줄 요약, 일감 판정 | Haiku · 낮음 |

## 스킬

**굵은 것**은 그 분야 일을 할 때 먼저 부를 스킬이다. 상황마다 어떤 스킬을 어떤 순서로 쓰는지 거기 있다.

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
| 운영 | `team-roles` | 저장소에 에이전트 배정 규칙 만들기 |
| | `task-triage` | 흩어진 일감을 모아 나누기 |
| | `work-map` | 번호·문서·일감의 관계 지도 |

## 규칙

| 이름 | 언제 읽히나 | 무엇 |
|---|---|---|
| `CLAUDE.md` | 늘 | 작업 습관, 결정 등급, 일 맡기기와 모델 고르기 |
| `rules/handoff.md` | `HANDOFF.md`를 다룰 때 | 인계 메모 꼴 |
| `rules/adr.md` | `adr/` 폴더를 다룰 때 | 큰 결정 기록 꼴 |

## 에이전트와 스킬의 관계

```mermaid
flowchart LR
  builder(["builder"]) --> first["product-planning<br/>screen-design<br/>implementation"]
  builder --> look["visual-design<br/>brand-design"]
  builder -- "기준·지시 글" --> ag["asset-gen"]
  am(["asset-maker"]) -- "뽑고 자르기" --> ag
  ar(["asset-reviewer"]) -- "판정" --> std["저장소의<br/>그림 기준 문서"]
  cr(["copy-reviewer"]) --> uw["ux-writing"]
  critic(["critic"]) --> gf["goldfish-review"]
  mapper(["mapper"]) --> wm["work-map"]
  solo(["scout, explorer<br/>worker, security-reviewer"]) --> brief["스킬 없이<br/>브리프대로"]
```

- 브리프 첫 줄은 `역할: <에이전트> · 영역: <분야> · 띄우는 법: <서브에이전트|세션>`. `builder`에 스킬을 정해 맡길 땐 둘째 줄에 `먼저 부를 스킬: <이름>`. 둘째 줄이 없으면 저장소 `roles.md`의 영역 표를 따른다
- 만든 쪽은 자기 것을 통과시키지 않는다. 그림은 `asset-reviewer`가 판정하고, 완성된 화면은 `screen-design`의 화면별 검수로 본다. 마지막 승인은 사용자다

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

1. 이 저장소에서 고친다(`~/.claude/` 쪽을 직접 고치면 다음 설치 때 덮인다)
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
