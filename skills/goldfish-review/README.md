# goldfish-review (새 눈 리뷰)

대화를 모르는 새 서브에이전트가 문서만 읽고 허점을 찾게 하는 스킬. 어느 저장소에서나 쓰는 일반판이다. 모델이 따르는 절차는 [SKILL.md](SKILL.md).

## 쓰는 법

```text
/goldfish-review docs/plan.md
/goldfish-review docs/plan.md 3장
```

기획·요구 문서를 크게 고친 뒤, 큰 구현을 시작하기 전에 부른다. 리뷰어 3~4명(`design-reviewer`, Opus)이 병렬로 돌아서 토큰을 꽤 쓴다 → 문장 수정 같은 작은 변경엔 쓰지 않는다.

저장소마다 다른 것(설계 원칙·확정 목록 문서, 문서 고치는 순서, 기록 규칙, 프로젝트만의 위험)은 스킬이 1단계에서 그 저장소의 `CLAUDE.md`·`.claude/rules/`·`HANDOFF.md`·`README.md`를 보고 찾는다. 저장소에 `.claude/skills/goldfish-review/`가 따로 있으면 그쪽이 이긴다.

## 출처와 바꾼 점

출처: [google/elephant-goldfish-model](https://github.com/google/elephant-goldfish-model) 커밋 `70406c4` (2026-11-18), Apache-2.0 ([LICENSE](LICENSE)).

이 폴더의 파일은 원본을 **번역·수정한 것**이다 (Apache-2.0 4(b)). 먼저 개인 저장소용으로 줄인 판들을 만들었고, 2026-12-08 그 판들을 합쳐 저장소 이름·경로·용어를 걷어 낸 이 일반판을 만들었다.

| 원본 | 여기 | 바꾼 점 |
| --- | --- | --- |
| `skills/egm-review/SKILL.md` (426줄, 5단계) | `SKILL.md` | 한 번에 병렬로 돌리는 한 단계로 줄임. 산출물 파일(`design_draft.md` 등) 대신 채팅 표 + 기존 문서·기록에 반영. 기준 문서(설계 원칙·확정 목록)를 저장소에서 찾아 읽을거리에 넣는 단계, 저장소의 문서 순서·기록 규칙을 따르는 단계 추가. 리뷰어는 공통 역할 `design-reviewer`로 띄움 |
| `agents/zoom_out.md` | `reviewers/zoom-out.md` | BRAINSTORM 모드 뺌. 기준을 "받은 설계 원칙 문서, 없으면 자원·근거 + 레이어 경계 + 중복 금지"로 |
| `agents/comprehension.md` | `reviewers/comprehension.md` | 바꿔 쓰기 우선 규칙 유지. 프로젝트만의 이름(ID·판·개념 이름) 예시를 일반화 |
| `agents/design_critic.md` | `reviewers/design-critic.md` | 서버 확장성 대신 플랫폼·실행 환경·비용·허락·동시성·조용한 실패. 저장소 규칙·제약 문서에 위험 목록이 있으면 그것을 먼저 |
| `agents/implementation_readiness.md` | `reviewers/implementation-readiness.md` | 특정 코드 구조 대신 "저장소를 훑어 구조·코드 규칙을 확인하고 그 구조로 옮겨지는지" |
| (Core Mandates 반복 부분) | `reviewers/_common.md` | 한 파일로 모음, 심각도 막힘/중요/사소 |

안 가져온 것: `egm-brainstorm`·`egm-draft`(기획 문서는 각 저장소 방식으로 씀), `egm-drift-report`(문서 ↔ 코드 대조는 저장소별 도구 몫), 리뷰어 structural·style·codebase_details·inventive_catalyst(문서 형식·문장은 저장소 규칙으로 충분), 플러그인 통째 설치(영어 출력, 폴더 구조 다름).
