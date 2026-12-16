---
name: work-map
description: 저장소의 일감 지도 — 번호(기능 F-xx·제약·질문·ADR)가 어디서 정의되고 어디서 언급되나, worklog 넘김(⇢)이 처리됐나, 이슈가 닫혔나를 스크립트로 모아 `.claude/work-map/`에 지도를 만들고, 문서마다 한 줄 요약은 Haiku 서브에이전트(mapper)로 채운다. graphify 발상을 일감 관리용으로 줄인 것(규칙으로 뽑을 수 있는 건 LLM 없이). "/work-map", "지도 갱신", "F-66 관련 전부", "이 기능 어디 어디 있어", "열린 넘김", "번호 겹침 봐", 세션 시작 훅 설치, 인계 메모(HANDOFF) 꼴·ADR 꼴을 물을 때 쓴다. 열린 넘김을 받는 쪽별로 나눠 세션을 띄우는 건 task-triage.
---

# work-map — 일감 지도

(Node 16 이상, git 저장소 안에서)

규칙으로 뽑을 수 있는 관계(번호·넘김·인용·이슈 번호·링크)는 스크립트가, 문서 한 줄 요약처럼 읽어야 아는 것만 Haiku가 맡는다. 스크립트 `~/.claude/skills/work-map/scripts/map.mjs`(Node, 의존성 없음)를 이하 `map`이라 쓴다. 비용: 스크립트는 0, 요약은 Agent 도구 서브에이전트라 **구독 한도**에서 나간다(`ANTHROPIC_API_KEY`로 로그인한 세션이면 종량 과금).

## 0. 설정
- 저장소 `.claude/work-map.json`이 없으면 꼴(`references/config.md`)대로 초안을 만든다: 번호 패턴과 정의 파일은 저장소 `CLAUDE.md`·기획 문서에서, worklog 꼴은 `CLAUDE.md` 작업 기록 절·`worklog/README.md`에서 읽고 기본값과 다르면 `worklog` 객체로 적는다. 모르면 비운다. 만든 뒤 `node map scan`·`open --all`로 넘김이 맞게 잡히는지 몇 개 확인
- 출력 `.claude/work-map/`은 다시 만들 수 있으니 `.gitignore`에 넣는다(요약 캐시도 같이 — PC마다 다시 만듦)

## 1. 지도 만들기 (`node map scan`, 1~2초)
- `map.json`(전체)·`MAP.md`(사람·에이전트가 읽는 지도: 열린 넘김 수, 문서 목록 + 한 줄 요약, 번호 수)
- 이슈 상태는 `node map issues`(GitHub 전용 — gh 필요, 네트워크. 다른 트래커면 이슈 닫힘 판정만 빠짐) — 받아 둔 상태로 "이슈 닫힘 = 그 이슈를 단 넘김 닫힘"을 판정한다
- 넘김 판정 규칙(스크립트, 꼴은 설정 `worklog` — 기본 `## HH:MM [태그]`·`⇢받는쪽:`): 뒤 항목이 앞 항목(`HH:MM [태그]`, 날짜 앞·뒤 또는 같은 날)을 인용하고 그 항목 태그에 받는 쪽이 있으면 **처리됨**. 넘김 줄의 이슈가 다 닫혀도 **처리됨**. 인용 줄에 "일부·남은 것·안 한 것" 같은 말이 있으면 **확인 필요**. 최근 `recentDays`(기본 7일) 밖의 열림은 **그 전 미확인**으로 따로 센다(인용 없이 처리한 것이 섞임)

## 2. 문서 요약 (Haiku)
1. `node map todo` → 요약이 없거나 낡은 문서 목록(JSON: file·lines·sha)
2. 줄 합 6,000줄·20개 안으로 묶는다(같은 폴더끼리, 2,000줄 넘는 문서는 혼자). 묶음마다 `mapper` 서브에이전트, **한 메시지에 병렬로**. 브리프: 묶음 JSON + "문서마다 `{file, sha, summary}` 배열만 돌려줘"
3. 받은 배열을 모아 `node map put`의 표준 입력으로(heredoc) → `node map scan`
- 시작 전에 "문서 N개, mapper M개(Haiku)"를 한 줄 알린다. 처음 한 번만 크고, 다음부터는 바뀐 문서만

## 3. 쓰는 법 (에이전트가 찾을 때)
- `node map show F-66` — 정의 위치, 언급 파일:줄(파일별로 모임), 열린 넘김
- `node map show docs/3-dev/07-board.md` — 요약과 다루는 번호 / `node map show '#93'` — 이슈 상태와 언급
- `node map open [받는 쪽] [--all]` — 열린 넘김(기본 최근 7일)
- `node map check` — 정의 없는 번호, 같은 꼴 정의가 둘(번호 겹침), 경로 링크 깨짐. 저장소에 번호를 합칠 때 확정하는 규칙이 있으면 합치기 직전에 쓴다
- **확인 필요·그 전 미확인** 넘김의 판정은 세션 몫. 여럿이면 `mapper`에 넘김 줄 + `show`가 준 근거로 판정을 맡기고, 결과가 엇갈리면 `explorer`(Sonnet)로 올린다. 판정 결과로 worklog 옛 항목을 고치지 않는다 — 처리한 세션이 새 항목에서 인용하면 다음 `scan`부터 닫힌다

## 4. 세션 시작 훅 (한 줄)
저장소 `.claude/settings.json`에 넣는다(설정이 없는 저장소에선 아무것도 안 찍음):
```json
{ "hooks": { "SessionStart": [ { "matcher": "startup|resume|compact", "hooks": [ { "type": "command", "command": "node \"$HOME/.claude/skills/work-map/scripts/map.mjs\" brief", "timeout": 10 } ] } ] } }
```
찍는 것: `[일감 지도] 최근 7일 열린 넘김 <받는 쪽> N·<받는 쪽> N · 그 전 미확인 N · 열린 이슈 N — 자세히 /work-map`. 훅이 지도도 새로 만든다(LLM 없음).

## 5. 인계 메모·ADR 꼴
- 인계 메모(`HANDOFF.md`) 데이터 구조·작성 규칙: 사용자 규칙 `~/.claude/rules/handoff.md`(HANDOFF를 다룰 때 자동으로 읽힘)
- 큰 기획 결정의 ADR 꼴: 사용자 규칙 `~/.claude/rules/adr.md`(`adr/` 폴더를 다룰 때 자동으로 읽힘). ADR 번호(`ADR-0001`)는 설정 `ids`에 넣으면 지도가 정의·언급을 잇는다

## 하지 않는 것
- worklog·문서 고치기, 이슈 만들기·닫기(지도는 읽기만)
- 일감을 받는 쪽별로 나눠 세션 띄우기(`task-triage`), 우선순위(`pm`)
- 코드 호출 관계 그래프(grep·LSP로 충분 — 필요하면 그때 graphify류를 따로)
