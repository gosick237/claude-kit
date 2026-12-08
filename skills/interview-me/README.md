# interview-me (의도 캐묻기)

질문을 하나씩, 내 추측을 붙여서 던져 사용자의 진짜 의도를 뽑는 스킬. 절차는 [SKILL.md](SKILL.md).

## 출처와 바꾼 점

출처: [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) `skills/interview-me` 커밋 `8c99fa3` (2026-11-18), MIT ([LICENSE](LICENSE)).

- 한국어로 옮기고 예시를 중립적인 것(팀원 공유)으로 바꿈
- 질문 전에 저장소의 기획·요구 문서와 작업 기록을 먼저 확인하는 단계 추가 (이미 정한 걸 다시 묻지 않게)
- "현실적인 자원·플랫폼 제약이 있나요?" 질문 추가
- 정리 "누구"를 사용자 유형별로 적게 함
- 결과를 `docs/intent/` 파일로 저장하는 대신 저장소의 기획·요구 문서와 작업 기록에 반영 (같은 내용 두 곳 금지)
- 원문 235줄 → 약 90줄. 긴 예시·"흔한 핑계" 표·다른 addy 스킬 연결 설명은 뺌
