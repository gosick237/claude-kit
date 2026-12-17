# claude-kit

어느 저장소에서나 쓰는 개인 Claude Code 킷. 역할 에이전트·스킬·전역 규칙 절을 한 곳에 두고 `install.ps1`로 `~/.claude/`에 설치한다.

## 들어 있는 것

| 종류 | 이름 | 무엇 | 모델 |
|---|---|---|---|
| 역할 에이전트 | `scout` | 조사(웹·공식 문서·외부 도구) | Sonnet · 높음 |
| | `explorer` | 저장소 훑기·대조(읽기만) | Sonnet · 높음 |
| | `worker` | 정해진 대로 고치기 | Sonnet · 높음 |
| | `builder` | 판단이 드는 만들기(문서 쓰기·설계·구현) | Opus · 보통 |
| | `critic` | 비평·대안 비교·여러 문서 엮어 결론 | Opus · 보통 |
| | `mapper` | 일감 지도의 값싼 손(문서 한 줄 요약·넘김 판정, work-map이 띄움) | Haiku · 낮음 |
| 리뷰어 | `security-reviewer` | 인증·비밀 값·입력·권한 점검(보고만) | Sonnet · 높음 |
| | `ux-writer` | 화면 하나의 문구를 처음 보는 눈으로 읽고 고칠 문구 내기(보고만, 화면마다 하나씩 병렬) | Sonnet · 높음 |
| 디자이너 | `visual-designer` | 화면의 색 체계·글자·위계·강약: 대표 화면으로 여러 안 → 사용자가 고름 → 규칙 → 퍼뜨리기(방법은 `visual-design`) | Opus · 보통 |
| 그리는 손 | `asset-artist` | 기준이 정해진 캐릭터·사물·배경·삽화를 뽑고, 바탕 지우고, 잘라 판까지. 판정은 안 함(방법은 `asset-gen`) | Sonnet · 높음 |
| 스킬 | `/team-roles` | 저장소에 역할 명단(`.claude/rules/roles.md`: 영역 표·띄우는 법·배정) 선언 | — |
| | `/goldfish-review` | 맥락 없는 리뷰어 4명(critic)이 문서 허점을 찾고 사용자가 하나씩 정함 | — |
| | `/interview-me` | 한 번에 하나씩 질문해 진짜 의도 뽑기 | — |
| | `/source-driven` | 저장소 버전에 맞는 공식 문서를 근거로 구현 | — |
| | `ia` | 정보 구조: 화면 전체의 그릇·범위·이동 구조 점검(범위 지도 → 문제 표 → 안 비교, 저장소별 `.claude/ia-profile.md`) | — |
| | `/ux-writing` | 화면 문구 쓰기·검토: 처음 보는 눈 먼저 → 종류별 관례(Material·Apple·토스 등 근거 URL) → 저장소 문구 원칙 → 고칠 문구. 사실이 바뀌는 안은 사용자 결정(말투·용어집은 `.claude/ux-profile.md`가 가리키는 문서) | — |
| | `/visual-design` | 정해진 내용을 어떻게 보이게 할지: 보이는 순서 먼저 → 브랜드 색을 바로 굳히지 않는 관문 → 대표 화면 안 비교 → 쓰임 이름 규칙 → 코드 테마 확인 → 퍼뜨리기. 모양 일의 주인 표도 여기(저장소 값은 `.claude/ux-profile.md`) | — |
| | `/brand-design` | 인상·하지 않을 것 → 서로 다른 방향 2~3개 → 흑백·작은 크기 검수 → 브랜드 시트·아이콘 규격. 색은 화면에 재료로만 넘김(같은 프로필). 전용 역할 없이 `builder`가 부름 | — |
| | `/asset-gen` | 캐릭터(같은 인물의 포즈)와 오브젝트·배경(같은 카메라·광원·크기) 그림을 만들고(도구 순서 `agy` → Codex CLI(`codex`) → `figma`, 저장소가 정하면 그것만. 스크립트는 `agy`만), 단색 바탕을 지워 자르고, 나란히 보기 판으로 판정. 스크립트는 혼자서도 돎(`agy` 설치·로그인, Python의 Pillow·numpy 필요). 화풍·크기표는 저장소의 그림 기준 문서에서 | — |
| | `ux-deslop` | 웹·모바일 앱 화면의 AI 티 재고 고치기: 점검 목록은 공통, 재는 법은 웹(계산된 스타일)과 안드로이드 Compose(코드·기기·픽셀) 따로, iOS는 아직(저장소별 프로필) | — |
| | `/arch-sync` | 구성 문서(개발환경·인프라·시스템 구조)를 지난 기준 커밋 뒤 바뀐 코드에 맞추기, 큰 그림은 archify로, 문서 ↔ 코드 어긋남 보고(저장소별 `.claude/arch-profile.md`) | — |
| | `/qa-round` | 테스터 한 회차: 1부 써 보기(명세 안 읽고 과업·휴리스틱·심각도) → 2부 명세 대조, 묶어서 이슈(저장소별 프로필) | — |
| | `/work-map` | 저장소를 지식 그래프로 매핑(지금은 코드 구조 제외): 폴더 구조(일감·문서 / 소스코드), 번호 정의·언급, 문서 사이 관계, worklog 넘김 처리 여부, 이슈 닫힘을 스크립트로, 문서 한 줄 요약은 Haiku로. 세션 시작 한 줄 훅 | — |
| | `/task-triage` | worklog·메모에 흩어진 일감(`⇢` 줄·남은 일·이슈 번호)을 모아 처리 안 된 것만 받는 쪽별 표로, 받는 쪽마다 새 세션 제안(저장소 `CLAUDE.md` worklog 절을 읽음, 프로필 없음) | — |
| | `onboarding`·`product-marketing` | 온보딩·제품 마케팅 맥락 문서 | — |
| 외부 스킬 | `/archify` | 구조도·흐름·시퀀스·DB 관계도 등을 혼자 열리는 HTML(SVG 내보내기)로. 저장소에는 안 넣고 `install.ps1`이 고정한 판을 받아 설치. Node 18+ 필요, 코드 자동 분석은 Kotlin 안 됨 | — |
| 영역 플레이북 | `pm` | 기획 영역 입구: 상황별 순서(현황·발견·조사·우선순위·포지셔닝·명세)와 부를 스킬·역할(저장소별 기획 프로필 `.claude/pm-profile.md`) | — |
| | `ux` | UX 영역 입구: 기획 넘김·불편·QA 이슈·관례 조사·배치 대안·문구·시각·첫 경험·화면별 검수(화면마다 써 보기·문구·시각·그림을 거쳤는지 한 줄, 저장소별 `.claude/ux-profile.md`) | — |
| | `dev` | 개발 영역 입구: 구현·버그·처음 쓰는 API·가능 여부 시험·리뷰·구조 문서·스키마·배포(저장소별 `.claude/dev-profile.md`) | — |
| | `/feature-plan` | 기능 한 건을 레이어 순서대로 기획 문서에 넣기·바꾸기·빼기(같은 기획 프로필) | — |
| 사용자 규칙 | `rules/handoff.md` | 인계 메모(HANDOFF) 꼴·작성 규칙 — `paths: HANDOFF.md`, 그 파일을 다룰 때만 읽힘 | — |
| | `rules/adr.md` | 큰 기획 결정의 ADR 꼴 — `paths: **/adr/**` | — |
| 전역 규칙 | `CLAUDE.md` | 작업 습관·결정 등급 뼈대·세션과 큰 문서·모델 고르기 | — |

역할 체계는 세 축이다: **역할**(일의 종류, 위 에이전트) · **영역**(저장소의 어디서 — 저장소 `roles.md` 표) · **띄우는 법**(서브에이전트/하위 세션). 영역마다 그 영역 전문가의 일하는 법은 **플레이북** 스킬(기획 → `pm`, UX → `ux`, 개발 → `dev`)이 맡고, 영역 표의 플레이북 칸이 가리킨다. 자세한 건 `skills/team-roles/SKILL.md`.

## 화면과 그림: 누가 무엇을 맡나

**역할**은 일을 맡는 쪽(`agents/`), **스킬**은 그 일을 하는 방법(`skills/`)이다. 역할 하나가 스킬 여럿을 쓰기도 하고, 전용 역할이 없는 스킬도 있다.

| 일 | 방법(스킬) | 맡는 쪽(역할) |
|---|---|---|
| 흐름, 무엇을 둘지, 배치 | `ux` | `builder` |
| 색·글자·간격, 먼저 보일 것 | `visual-design` | `visual-designer` |
| 규칙 밖 값, AI 티 | `ux-deslop` | `builder` 또는 검수 회차를 이끄는 세션 |
| 로고·브랜드 색·앱 아이콘 | `brand-design` | `builder`(전용 역할 없음) |
| 문구 | `ux-writing` | `ux-writer` |
| 캐릭터·사물·배경·삽화 그리기 | `asset-gen` | `asset-artist` |
| 그림의 기준과 판정 | 저장소의 기준 문서 | 저장소 전용 그림 담당(예: 아트 디렉터), 없으면 `critic` |

경계가 애매하면 `visual-design` 0장 표가 원본이다.

**어느 역할이 어느 스킬을 쓰나** — 둥근 칸은 역할, 네모 칸은 스킬, 점선 테두리는 킷이 아니라 저장소에 있는 것.

```mermaid
flowchart LR
  subgraph R["역할 — 일을 맡는 쪽"]
    builder(["builder"])
    vd(["visual-designer"])
    uw(["ux-writer"])
    aa(["asset-artist"])
    ad(["그림 담당<br/>예: 아트 디렉터"])
  end
  subgraph S["스킬 — 일하는 방법"]
    ux["ux<br/>흐름·배치"]
    ds["ux-deslop<br/>규칙 밖 값·AI 티"]
    bd["brand-design<br/>로고·브랜드 색"]
    vs["visual-design<br/>색·글자·강약"]
    wr["ux-writing<br/>문구"]
    ag["asset-gen<br/>그림 만들기·자르기"]
    doc["그림 기준 문서<br/>화풍·크기표·통과한 그림"]
  end
  builder --> ux
  builder --> ds
  builder --> bd
  vd --> vs
  uw --> wr
  aa --> ag
  ad --> doc
  doc -. "기준을 줌" .-> ag
  bd -. "색은 재료로만" .-> vs
  classDef repo stroke-dasharray: 5 5
  class ad,doc repo
```

**그린 것이 화면별 검수까지 가는 길** — 만든 쪽은 자기 것을 통과시키지 않는다. 마지막은 사용자다.

```mermaid
flowchart TD
  std["그림 담당<br/>기준·지시를 정함"] --> draw["asset-artist<br/>뽑고 잘라 판까지"]
  draw --> judge{"그림 담당이 판정<br/>없으면 critic"}
  judge -- "고침" --> draw
  judge -- "통과" --> ok{"사용자 승인"}
  ok -- "다시" --> std
  ok -- "승인" --> dev["개발<br/>화면에 넣음"]
  lay["builder, visual-designer<br/>배치와 모양"] --> dev
  dev --> review["화면별 검수<br/>네 눈으로 같은 화면을"]
  review --> q1["써 보기<br/>qa-round"]
  review --> q2["문구<br/>ux-writer"]
  review --> q3["시각<br/>ux-deslop + critic"]
  review --> q4["그림<br/>그림 담당"]
  q1 --> table["검수표 한 줄<br/>고칠 것은 주인에게"]
  q2 --> table
  q3 --> table
  q4 --> table
  classDef repo stroke-dasharray: 5 5
  class std,q4 repo
```

검수 순서와 검수표는 `ux`의 `references/screen-review.md`가 원본이다.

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
- 킷에서 지운 항목은 `~/.claude/`에서 지우지 않는다(남은 사용자 스킬 이름만 알려 줌)

## 고치는 흐름

1. 이 저장소에서 고친다(`~/.claude/` 쪽을 직접 고치면 다음 설치 때 덮인다)
2. `install.ps1` 실행
3. 커밋·push

## 저장소 판과 이름이 같을 때

저장소 `.claude/agents/`·`.claude/skills/`에 같은 이름이 있으면 **그 저장소에서는 저장소 판이 이긴다**. 공통과 정말 다를 때만 저장소에 같은 이름으로 둔다.

`task-triage`는 2026-12-15에 squad-room의 `relay`를 옮긴 것이다 — 작업 기록 꼴은 저장소 `CLAUDE.md`·`worklog/README.md`에서 읽는다. 옛 `relay`·`route-handoffs`가 남은 저장소는 지운다. `arch-sync`는 2026-12-14에 "절차 + 구성 문서 프로필"로 들어왔다 — 옛 저장소 판이 남은 곳은 프로필을 만든 뒤 지운다. `feature-plan`은 2026-12-09에 "절차 + 기획 프로필"로 킷에 들어왔다(스크립트까지 붙은 저장소 판은 같은 이름으로 그 저장소에 남겨 둬도 됨).

플레이북은 영역 이름이 저장소마다 달라도(front·back·서버 등) 가장 가까운 것을 영역 표에 잇는다. 셋에 안 맞는 영역(운영·배포 등)은 `없음`.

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
