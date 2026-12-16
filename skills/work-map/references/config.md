# `.claude/work-map.json` 꼴

```json
{
  "scan": ["docs", "src", "worklog", "HANDOFF.md"],
  "worklog": "worklog",
  "summarize": ["docs/", "HANDOFF.md"],
  "recentDays": 7,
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
| `ids[].pattern` | 번호 정규식. 뒤에 `-1`·`a`가 붙은 것(`P-02a`)은 다른 번호 | — |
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
| `cite` | 뒤 항목이 앞 항목을 가리키는 인용. 이 인용을 단 항목의 태그에 받는 쪽이 있으면 그 넘김을 닫는다 — 받는 쪽 이름과 항목 태그 이름이 같아야 한다(`⇢UX`와 `[UX]`) |
| `partial` | 인용 줄에 있으면 "확인 필요"로 남기는 말 |
| `decision` | 세션이 대신 정한 결정 줄(task-triage가 모음) |

예 — 항목이 `## 요약`이고 끝 줄이 `- 커밋: <hash> / 남은 일: #N`인 저장소: `{"dir": "worklog", "handoff": "^- 커밋: .*/ 남은 일: (?!없음)", "cite": ""}` — 남은 일의 이슈가 닫히면 닫힘.
