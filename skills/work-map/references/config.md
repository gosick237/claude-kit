# `.claude/work-map.json` 꼴

```json
{
  "scan": ["docs", "src", "worklog", "HANDOFF.md"],
  "worklog": "worklog",
  "summarize": ["docs/", "HANDOFF.md"],
  "recentDays": 7,
  "sources": [
    { "name": "QA 남은 일", "files": "docs/qa/", "sections": "남은 일|못 본 것|넘김 후보", "latest": 2 },
    { "name": "열린 질문", "files": "docs/open-questions.md", "lines": "아직 열린 것" }
  ],
  "notSources": ["docs/plan\\.md#넘김: 요청"],
  "ids": [
    { "name": "기능", "pattern": "F-\\d+", "defined": "docs/plan.md" },
    { "name": "결정 기록", "pattern": "ADR-\\d+", "defined": "docs/adr/" }
  ]
}
```

| 칸 | 뜻 | 없으면 |
|---|---|---|
| `scan` | 읽을 폴더·파일(git이 추적하거나 무시 안 한 것만) | 저장소 전체 |
| `worklog` | 날짜 파일(`YYYY-MM-DD*.md`, 하위 폴더 포함) 폴더 이름, 또는 꼴까지 정하는 객체(아래) | `worklog` |
| `summarize` | Haiku 한 줄 요약을 붙일 문서 | `docs/` |
| `recentDays` | 이 날수 안의 열린 넘김만 "열림"으로 셈 | 7 |
| `issuePattern` | 이슈 번호 정규식(첫 묶음이 번호). 채팅 글 번호처럼 이슈 아닌 `#N`을 쓰는 저장소는 앞말을 붙인다(예 `(?:이슈\|issue) ?#(\\d+)`) | `#N`(앞에 글자·`/` 없을 때) |
| `sources` | 일감 원천(아래). 처음 설정 때 Opus(`design-reviewer`)가 후보를 보고 정한다 | worklog 넘김만 |
| `notSources` | 일감처럼 보이지만 원천이 아닌 칸 — 정규식, `파일#제목`에 맞춤. `check`의 숨은 일감 칸에서 뺌 | — |
| `todoHeadings` | 숨은 일감 칸을 찾는 제목 말 정규식 | `남은\|못 본\|안 한\|넘김\|후보\|할 일\|TODO\|열린\|미해결\|보류\|막힘\|다음에\|follow up\|open items` |
| `ids[].pattern` | 번호 정규식. 패턴 끝에 글자·`-숫자`가 붙은 번호(`P-02a`·`Q45-1`)는 잡지 않는다 — 잡으려면 패턴에 넣는다(`P-\\d+[a-z]?`) | — |
| `ids[].defined` | 정의 파일(그 번호로 시작하는 제목·표 첫 칸이 정의). `/`로 끝나면 폴더 — 파일 이름에 번호가 든 파일 첫 줄이 정의(ADR) | 정의 점검 안 함 |

## worklog 꼴 (`worklog`를 객체로)

```json
"worklog": {
  "dir": "worklog",
  "entry": "^## (?:(?<time>\\d{1,2}:\\d{2}) \\[(?<tags>[^\\]]+)\\]\\s*)?(?<title>.*)",
  "handoff": "^\\s*(?:-\\s*)?⇢\\s*(?<to>[\\p{L}\\p{N}_-]+)[^:：\\n]{0,20}[:：]",
  "cite": "(?<time>\\d{1,2}:\\d{2}) \\[(?<tags>[^\\]]+)\\]",
  "partial": "일부|만 했|남은 (것|일)|안 한 것|나머지|못 함|보류",
  "decision": "자동 채택\\(B\\)\\s*[:：]\\s*(?<text>.*)"
}
```

위가 기본값(킷 `task-triage`가 읽는 꼴)이다. 바꿀 칸만 적는다. `""`이면 그 규칙을 끈다.

| 칸 | 뜻 |
|---|---|
| `entry` | 항목 머리. 이름 묶음 `time`·`tags`·`title`(없어도 됨 — 시각 없는 머리면 인용 판정은 못 하고 이슈 닫힘으로만 닫음) |
| `handoff` | 넘김 줄. 이름 묶음 `to`가 받는 쪽(없으면 "남은 일") |
| `cite` | 다른 항목이 앞 항목을 가리키는 인용. 인용한 쪽 항목의 태그가 받는 쪽 이름과 같거나 서로 포함하면(`⇢UX`와 `[UX]`) 그 넘김을 닫는다 |
| `partial` | 인용 줄에 있으면 "확인 필요"로 남기는 말 |
| `decision` | 세션이 대신 정한 결정 줄(task-triage가 모음) |

예 — 항목이 `## 요약`이고 끝 줄이 `- 커밋: <hash> / 남은 일: #N`인 저장소: `{"dir": "worklog", "handoff": "^- 커밋: .*/ 남은 일: (?!없음)", "cite": ""}` — 남은 일의 이슈가 닫히면 닫힘.

## 일감 원천 (`sources`)

| 칸 | 뜻 |
|---|---|
| `name` | 원천 이름 — `open <이름>`으로 거르고, brief·MAP.md가 이 이름으로 센다 |
| `files` | 파일 하나 또는 폴더(`/`로 끝남) |
| `sections` | 이 제목(정규식)의 칸 안 목록 줄·표 줄(머리 줄 빼고)이 일감. 하위 제목도 그 칸에 속함 |
| `lines` | 이 정규식에 맞는 줄 자체가 일감(예 "지금 아직 열린 것: Q13 · Q50") |
| `checkbox` | `true`면 그 파일의 `- [ ]`(열림)·`- [x]`(닫힘) 전부 |
| `latest` | 폴더 안 파일 이름순 마지막 N개만(회차 기록처럼 새 회차가 옛 남은 일을 다시 적는 꼴) |
| `closed` | 닫힘 표시 정규식(기본: 줄 긋기 `~~`, `[x]`, ✅). 상태 칸이 있는 표면 `\\| *(고침\|닫힘\|끝) *\\|`처럼 |

일감 key는 `파일#제목#글 앞부분 지문`이다. 글을 크게 고치면 새 일감이 되고 옛 판정은 떨어진다.
