# source-driven (공식 문서 근거 구현)

플랫폼·라이브러리 API를 기억이 아닌 공식 문서로 구현하게 하는 스킬. 절차는 [SKILL.md](SKILL.md).

## 출처와 바꾼 점

출처: [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) `skills/source-driven-development` 커밋 `8c99fa3` (2026-11-18), MIT ([LICENSE](LICENSE)).

- 웹 프레임워크(package.json·React·MDN·caniuse) 중심 예시를 일반화: 저장소의 의존성 파일(build.gradle·libs.versions.toml·package.json·deno.json·pyproject 등)에서 버전을 읽고 그 버전의 공식 문서를 찾게 함. Android·Supabase는 예시로만 남김
- 저장소 규칙 우선 조항 추가
- 근거 주석은 버전·정책에 기대는 줄에만, 기획 문서에 남길 사실은 해당 문서에 확인 날짜와 함께
- 기기·환경 의존 동작은 문서로 끝내지 않고 실측으로 넘김
- 영어 원문 217줄 → 한국어 약 70줄. "흔한 핑계" 표는 뺌
