---
name: work-map
description: 저장소를 지식 그래프로 매핑한다(지금은 코드 구조 제외) — 프로젝트 폴더 구조(일감·문서 / 소스코드), 번호(기능 F-xx·제약·질문·ADR)의 정의·언급, 문서 사이 관계(링크·파일명·같은 번호), 일감(worklog 넘김 ⇢ + QA 회차 남은 일·열린 질문 같은 저장소마다 다른 일감 칸)과 처리 여부, 이슈 닫힘을 스크립트로 모아 `.claude/work-map/`에 지도를 만든다. 문서 요약·일감 칸 후보는 Haiku로, 어느 칸을 일감 원천으로 삼을지는 Opus로 판단한다. 스킬마다 다른 곳을 보다 일감을 놓치지 않게 열린 일감 목록을 하나로 모은다. "/work-map", "지도 갱신", "F-66 관련 전부", "이 기능 어디 어디 있어", "이 문서랑 엮인 문서", "열린 넘김", "안 끝난 일 전부", "번호 겹침 봐", 세션 시작 훅 설치를 물을 때 쓴다. 열린 일감을 받는 쪽별로 나눠 세션을 띄우는 건 task-triage.
---

# work-map — 일감 지도

(Node 16 이상, git 저장소 안에서)

저장소를 **지식 그래프로 매핑**한다. 지금은 코드 구조를 뺀 그래프다:

```
프로젝트
├─ 일감·문서 (docs·worklog·HANDOFF …)  문서 ↔ 문서(링크·파일명·같은 번호), 번호 정의·언급, 일감 → 처리 근거·이슈·판정
└─ 소스코드 (src·test …)               번호 언급만 — 코드 구조(호출·import)는 나중에 이 노드 아래로 넓힌다
```

- 폴더 구조: 설정 `scan` 범위 안의 폴더를 두 단계까지. 코드 파일이 md보다 많은 폴더가 소스코드, 나머지가 일감·문서. 코드 파일은 폴더 단위로만 센다
- **일감은 한 목록으로**: worklog 넘김(`⇢`)과, 설정 `sources`에 적은 일감 원천(QA 회차의 남은 일·못 본 것, 열린 질문, 체크박스…)을 합친 것이 `open`이다. task-triage·screen-design·qa-round·세션 시작 줄이 모두 이 목록을 읽는다 — 스킬마다 다른 곳을 보다 틈에 빠지는 일감을 막는다
- 규칙으로 뽑을 수 있는 것은 스크립트(`~/.claude/skills/work-map/scripts/map.mjs`, Node, 의존성 없음 — 이하 `map`)가, 읽어야 아는 것만 LLM이 맡는다. 코드 구조가 필요해지면 graphify(코드는 LLM 없이 로컬 그래프를 만드는 도구)류를 따로 붙인다

## 비용·주기 (토큰은 여기서만 나간다)

| 일 | 모델 | 언제 | 안 하는 때 |
|---|---|---|---|
| 지도 만들기(`scan`·`brief`·`open`·`show`·`check`) | 없음(스크립트) | 세션 시작 훅·부를 때마다 | — |
| 문서 요약·역할·일감 칸 후보 | Haiku(`repo-explorer`) | 사용자가 `/work-map`을 부르고 `todo`가 5개 이상일 때 | 훅, worktree(캐시는 메인 checkout 하나), 바뀐 문서 5개 미만 |
| 일감 원천 판단 | Opus(`design-reviewer`) | 처음 설정할 때, `check`가 "숨은 일감 칸"을 새로 알릴 때 | 그 밖엔 안 함 — 정한 결과는 설정에 남음 |
| 넘김·일감 판정 | Haiku(`repo-explorer`) | task-triage·사용자가 부를 때, 한 번에 `judge --limit`(기본 40) | 이미 판정한 것(판정 파일에 남음) |

- 모두 Agent 도구 서브에이전트라 **구독 한도**에서 나간다(`ANTHROPIC_API_KEY`로 로그인한 세션이면 종량 과금). 시작 전에 "무엇 N개, 에이전트 M개(모델)"를 한 줄 알린다
- **Haiku로 띄우는 법**: `repo-explorer`에 `model: haiku`, `effort: low`를 인자로 준다(안 주면 부른 세션의 비싼 모델로 돈다). 브리프 첫 줄은 "먼저 `~/.claude/skills/work-map/references/read-brief.md`를 읽고 <문서 요약|일감 판정> 절대로 한다"
- 매일 돌리지 않는다. 훅은 토큰 0이고, LLM 일은 위 "언제"에 걸릴 때만

## 0. 설정 (처음 한 번)
1. `.claude/work-map.json` 초안(꼴은 `references/config.md`): 번호 패턴·정의 파일은 `CLAUDE.md`·기획 문서에서, worklog 꼴은 `CLAUDE.md` 작업 기록 절·`worklog/README.md`에서. 기본값과 다르면 `worklog` 객체로. `.gitignore`에 `.claude/work-map/`
2. `node map scan` → `open --all`로 넘김 몇 개가 맞게 잡히는지 눈으로 본다. `brief`에 "주의: … 항목이 0개"가 나오면 worklog 꼴이 틀린 것
3. 일감 원천 정하기: (요약을 돌렸으면 그 일감 칸 후보까지 들어간) `node map candidates`의 JSON을 `design-reviewer` 서브에이전트(Opus)에 준다. 브리프: 후보 목록 + 저장소 `.claude/profiles/*.md`(옛 자리 `.claude/*-profile.md`)가 적은 기록 위치 + "어느 칸이 안 끝난 일을 담나 — 원천이면 `sources` 항목(이름·files·sections/lines/checkbox·latest), 아니면 `notSources`(정규식 `파일#제목`)로 답해. 판단 근거 한 줄씩". 받은 답을 설정에 넣고 `check`로 숨은 칸이 0인지 본다. 설정 diff가 곧 판단 기록이다

## 1. 지도 (`node map scan`, 1~2초)
- `map.json`(전체)·`MAP.md`(사람·에이전트가 읽는 지도: 열린 넘김·원천 일감 수, 폴더, 문서 목록 + 들어오는 링크 수 + 한 줄 요약, 번호 수)
- 관계는 규칙으로만: 번호 정의·언급, 문서 → 문서(마크다운 링크·백틱 파일명, 이름이 겹치면 버림), 같은 번호를 다루는 문서, 일감 → 처리 근거·이슈·판정
- 이슈 상태는 `node map issues`(GitHub 전용, gh·네트워크. 받은 날이 brief에 찍힘. 다른 트래커면 이슈 닫힘 판정만 빠짐)
- **일감 상태**는 셋: 열림 · 확인 필요 · 닫힘

| 무엇 | 닫힘 | 확인 필요 |
|---|---|---|
| 넘김(`⇢받는쪽:`) | 다른 항목이 이 항목을 인용(`HH:MM [태그]` — 인용 줄 안에서 인용 바로 앞의 날짜, 없으면 40자 안 뒤의 날짜, 둘 다 없으면 인용한 항목과 같은 날)하고, 인용한 쪽 항목 태그가 받는 쪽 이름과 같거나 서로 포함 | 인용 줄에 "일부·남은 것·안 한 것" 말 · 같은 받는 쪽 넘김이 둘 이상인데 인용이 `⇢받는쪽(무엇)`으로 하나를 집지 않음 |
| 원천 일감(표 줄·목록 줄·체크박스) | 줄 긋기 `~~`, `[x]`, ✅, 원천의 `closed` 정규식 | — |
| 둘 다 | 단 이슈가 다 닫힘 · 판정 "처리됨" | 판정 "일부" |

- 인용 시각의 앞뒤는 따지지 않는다(세션마다 시계가 어긋남). 최근 `recentDays`(기본 7일) 밖의 열린 넘김은 "그 전 미확인"으로 따로 센다
- 한계: 넘김 줄에 배경으로만 적은 이슈가 닫혀도 닫힘으로 본다. 정의 파일에 번호를 첫 칸에 둔 표가 둘이면(예 변경 이력 표) 정의 겹침으로 잘못 잡힐 수 있다

## 2. 요약·역할·일감 칸 후보 (Haiku)
1. `node map todo` → 요약이 없거나 낡았거나 역할이 없는 문서(JSON: file·lines·sha). 5개 미만이면 건너뛴다
2. 줄 합 6,000줄·20개 안으로 묶는다(같은 폴더끼리, 2,000줄 넘는 문서는 혼자). 묶음마다 Haiku `repo-explorer` 하나, **한 메시지에 병렬로**. 브리프: 묶음 JSON + "문서마다 `{file, sha, summary, role, todoSections}` 배열만"
3. 모은 배열을 `node map put`의 표준 입력으로 — Bash 도구면 heredoc, PowerShell이면 파일에 쓰고 `Get-Content 파일 | node map put` → `node map scan`

## 3. 쓰는 법 (에이전트가 찾을 때 — grep보다 먼저)
- `node map open [받는 쪽|원천 이름] [--all]` — 열린 일감 한 목록: 넘김(기본 최근 7일) + 원천 일감, `?`는 확인 필요, 근거 칸
- `node map show F-66` — 정의, 언급 파일:줄, 이 번호가 걸린 열린 일감(모든 원천)
- `node map show <문서 경로>` — 요약, 가리키는·가리켜지는 문서, 같은 번호를 많이 다루는 문서, 다루는 번호 / `show <폴더>/` — 폴더 종류·하위 폴더·md와 요약 / `show '#93'` — 이슈 상태와 언급
- `node map check` — 정의 없는 번호, 정의 겹침(같은 꼴 — 제목 `#` 둘 또는 표 첫 칸 둘. 요약 표 + 본문 제목은 정상), 경로 링크 깨짐, worklog 꼴 경고, **숨은 일감 칸**(원천으로도 `notSources`로도 정하지 않은 일감처럼 보이는 칸)
- 번호를 합칠 때 확정하는 규칙이 있는 저장소면 합치기 직전에 `check`

## 4. 판정 (확인 필요·그 전 미확인)
1. `node map judge [--limit 40]` → 아직 판정 안 한 일감(JSON: `{key, at, text, by}`)
2. Haiku `repo-explorer`에 준다. 받는 꼴 `{key, state, why}` — `state`는 처리됨 · 일부 · 안 됨 · 모름(지도에선 닫힘 · 확인 필요 · 열림 · 열림)
3. `node map verdict`의 표준 입력으로 저장(메인 checkout의 `.claude/work-map/verdicts.json`). 다음 `scan`부터 반영되고 다시 묻지 않는다. 판정이 의심스러우면(근거가 `모름`이거나 사용자가 반박) 그 몇 개만 `model: sonnet`으로 다시 본다
- 판정으로 worklog 옛 항목을 고치지 않는다

## 5. 세션 시작 훅 (한 줄)
저장소 `.claude/settings.json`에(설정 없는 저장소·git 밖에선 아무것도 안 찍음):
```json
{ "hooks": { "SessionStart": [ { "matcher": "startup|resume|compact", "hooks": [ { "type": "command", "command": "node \"$HOME/.claude/skills/work-map/scripts/map.mjs\" brief", "timeout": 10 } ] } ] } }
```
찍는 것: `[일감 지도] 최근 7일 열린 넘김 <받는 쪽> N·… · 확인 필요 N · 그 전 미확인 N · 원천 일감 N · 열린 이슈 N(MM-DD 받음) — 자세히 /work-map`. 훅이 지도도 새로 만든다(LLM 없음). 새 PC·새 저장소에선 세션을 한 번 열어 이 줄이 찍히는지 본다

## 하지 않는 것
- worklog·문서 고치기, 이슈 만들기·닫기(지도는 읽기만)
- 일감을 받는 쪽별로 나눠 세션 띄우기(`task-triage`), 우선순위(`product-planning`)
- 코드 호출 관계 그래프
- 인계 메모·ADR 꼴은 이 스킬이 아니라 사용자 규칙(`~/.claude/rules/handoff.md`·`adr.md`, 그 파일을 다룰 때 자동으로 읽힘)
