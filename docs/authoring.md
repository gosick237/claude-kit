# 킷 작성 가이드

킷에 무엇을 더하거나 고칠 때 본다. 설치되지 않고, 늘 읽히지도 않는다.

## 1. 무엇으로 만들까

위에서부터 묻고, 처음 "예"에서 멈춘다.

| 물음 | 예면 | 킷의 예 |
|---|---|---|
| 어느 일을 하든 늘 지켜야 하나 | **규칙** — `CLAUDE.md`. 특정 파일을 다룰 때만이면 `rules/`에 `paths:` | 결정 등급, `rules/handoff.md` |
| 떼어 맡기면 정해진 꼴의 결과만 받으면 되나 | **에이전트** | `copy-reviewer` → 문구 지적 표 |
| 일하는 방법이나 전문 지식인가 | **스킬** | `visual-design`, `feature-plan` |
| 이번에 한 번 할 일인가 | 만들지 않는다. **세션**을 열고 브리프에 쓴다 | "알림 화면 다시 설계" |

**에이전트는 세션의 지침이 아니다.** 에이전트는 따로 된 맥락에서 돌고, 결과 하나를 내고 끝난다. 중간에 사용자에게 묻지 못하고, 앞의 대화도 모른다. 하위 세션은 사용자가 열어 보고 이야기할 수 있는 작업 자리이고, 스킬을 읽고 일한다. 그래서 사용자와 주고받으며 만드는 일(기획·화면·시각·브랜드·구현)은 에이전트로 만들지 않는다. `builder`를 없앤 까닭이 이것이다.

에이전트와 스킬은 같이 쓴다. `copy-reviewer`는 맡는 일과 보고 꼴만 갖고, 문구를 보는 방법은 `ux-writing` 스킬에 있다. 같은 방법을 세션도 읽는다.

## 2. 에이전트를 새로 만들기 전

넷 다 "예"여야 한다.

1. 되풀이되나. 한 번이면 브리프로 충분하다
2. 앞뒤 사정을 몰라도 브리프만으로 할 수 있나. 모르는 편이 나은 일(처음 보는 눈으로 검토)이면 더 좋다
3. 결과 꼴이 정해지나. 표, 판정 한 단어, 바꾼 파일 목록처럼
4. 있는 에이전트에 스킬이나 관점 파일, `model` 인자를 주는 것으로는 안 되나. 일감 지도의 요약은 `repo-explorer`를 Haiku로 불러서 한다

- **8개 안팎을 유지한다.** 하나 늘리려면 합치거나 뺄 것부터 본다. 설명은 세션마다 읽히고, 많을수록 엉뚱한 것이 불린다
- **순서 단계(기획 → 구현 → 시험)로 나누지 않는다.** 넘길 때마다 사정이 빠진다. 이어지는 일은 한 세션이 끝까지 한다
- 만드는 쪽과 검토하는 쪽은 나눈다. 자기 것을 자기가 통과시키지 않게

## 3. 이름

- 하는 일이나 들고 오는 결과가 드러나게: `repo-explorer`, `asset-reviewer`, `batch-editor`
- 쓰지 않는 것: 직함(`designer`, `director`), 비유(`scout`), 분야 접두어(`ux-…`를 새로 붙이기), 막연한 말(`helper`, `worker`, `builder`)
- 소문자와 붙임표만. 폴더·파일 이름과 `name`이 같아야 한다
- 이미 쓰는 이름은 까닭 없이 바꾸지 않는다. 다른 저장소와 예약 작업이 부르고 있다(`ux-writing`, `ux-deslop`은 그래서 남겼다)

## 4. 쓰는 법

**description**
- 에이전트: 언제 쓰나 → 돌려주는 것 → 부르는 말 몇 개 → 언제 안 쓰나(대신 무엇). 늘 읽히니 짧게
- 스킬: 무엇을 하나 → 언제 쓰나 → 여기서 안 하는 것. 1,024자 안

**본문**
- 에이전트는 맡는 일, 지킬 것, 보고 꼴만. 방법이 길어지면 스킬로 빼고 그 파일을 가리킨다
- 스킬은 500줄 안. 넘치면 `references/`로 나누고 `SKILL.md`에서 바로 가리킨다
- 같은 내용은 한 곳에만 두고 나머지는 링크한다
- **킷에는 방법만 둔다.** 경로·명령·용어집 같은 저장소 값은 `.claude/<이름>-profile.md`에 두고, 스킬에는 프로필 틀을 넣는다
- 남의 글에서 가져왔으면 출처와 라이선스를 남긴다

**도구**
- 에이전트에는 일에 꼭 필요한 것만 적는다. 안 적으면 전부 물려받는다
- 검토하는 에이전트에는 `Edit`·`Write`를 주지 않는다. `Bash`를 주면 파일도 바꿀 수 있으니, 본문에 읽기 명령만 쓰라고 적는다

**모델**
- 에이전트에는 늘 `model`과 `effort`를 적는다. 안 적으면 부른 세션의 비싼 모델을 물려받는다
- 조사·훑기·정해진 일은 `sonnet`·`high`, 판단이 무거운 비평·판정은 `opus`·`medium`. 줄일 땐 강도부터 낮춘다
- 공식 안내는 `inherit`를 권한다. 킷은 비용 때문에 일부러 다르게 한다

## 5. 고친 뒤 확인

1. 옛 이름 찾기: `git grep -nE '<옛 이름>'`이 0건인가. 깨진 링크도 본다
2. 스크립트를 고쳤으면 그 스크립트의 자가 시험
3. `install.ps1 -DryRun`: 바뀌는 파일과, 이름이 바뀌어 백업으로 옮겨질 옛 파일이 맞나
4. **처음 보는 에이전트로 한 번 돌려 본다.** 답을 알려 주지 않고 실제 일 하나를 맡겨, 지시대로 읽고 정한 꼴로 돌려주나 본다
5. 다른 저장소(`.claude/rules/roles.md`, 프로필)와 예약 작업(`~/.claude/scheduled-tasks/`)이 부르는 이름. 설치와 같은 때에 바꾼다

## 근거 (2026-12-17 확인)

| 글 | 여기에 쓴 것 |
|---|---|
| [Building multi-agent systems](https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them) | 순서 단계로 나누면 넘길 때마다 맥락이 샌다. 필요한 맥락을 기준으로 나눈다 |
| [How and when to use subagents](https://claude.com/blog/how-and-when-to-use-subagents-in-claude-code) | 잘 맞는 일(넓은 조사, 서로 기대지 않는 일, 새 눈 검토). 손에 꼽을 만큼만 |
| [Building agents with skills](https://claude.com/blog/building-agents-with-skills-equipping-agents-for-specialized-work) | 분야마다 전문 에이전트를 늘리기보다 범용 에이전트에 스킬 |
| [Subagents](https://code.claude.com/docs/en/sub-agents) | 도구와 모델을 안 적으면 물려받는다. 주고받음이 잦은 일은 본 대화에서 |
| [Features overview](https://code.claude.com/docs/en/features-overview) | 규칙·스킬·에이전트가 읽히는 때 |
| [Skill best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) | 이름, description 길이, 500줄, 참고 파일은 한 단계까지 |
| 공식 플러그인 `plugin-dev`의 `agent-development` | 에이전트 이름과 description. 모델은 `inherit` 권장 |

글끼리 다른 점: 둘째 글은 단계 파이프라인도 좋은 예로 든다. 다만 앞 결과에 기대는 일은 한 세션이 이어 하는 쪽이 대개 낫다는 단서가 붙어 있다. 킷은 첫 글을 따른다.
