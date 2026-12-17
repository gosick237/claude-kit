# 작업 종류별 순서

무슨 일을 시키면 무엇이 어떤 순서로 도는지 보여 준다. **원본은 각 스킬의 `SKILL.md`**이고, 어긋나면 스킬이 맞다. 앞 단계가 이미 끝나 있으면 건너뛴다.

그림 읽는 법: 파란 네모는 세션이 스킬로 하는 일, 초록 둥근 칸은 에이전트에 맡기는 일, 노란 육각형은 사용자가 정하는 자리, 점선은 저장소에 따로 있는 스킬이다. 번호는 아래 예시의 번호와 같다.

```mermaid
%%{init: {"themeVariables": {"fontSize": "15px"}, "flowchart": {"nodeSpacing": 16, "rankSpacing": 24, "padding": 7}}}%%
flowchart LR
  a["세션이<br/>스킬로 함"]:::s
  b(["에이전트에<br/>맡김"]):::a
  c{{"사용자가<br/>정함"}}:::u
  d["저장소 전용<br/>스킬"]:::r
  a --- b --- c --- d
  classDef s fill:#e7f0ff,stroke:#3b6fd4,color:#111
  classDef a fill:#dff5e6,stroke:#2f8f57,color:#111
  classDef u fill:#ffedc7,stroke:#c77d11,color:#111
  classDef r fill:#e7f0ff,stroke:#3b6fd4,color:#111,stroke-dasharray:5 4
```

## 1. 새 기능

**이럴 때**: 없던 기능을 기획부터 앱에 들어갈 때까지 만들 때.

```mermaid
%%{init: {"themeVariables": {"fontSize": "15px"}, "flowchart": {"nodeSpacing": 16, "rankSpacing": 24, "padding": 7}}}%%
flowchart LR
  a["1 범위<br/>feature-plan"]:::s
  b{{"2 바뀔 곳<br/>확인"}}:::u
  c["3 흐름과 구조<br/>screen-design<br/>information-<br/>architecture"]:::s
  d["4 목업과 설계서<br/>ux-writing<br/>visual-design"]:::s
  e["5 구현과 시험<br/>implementation"]:::s
  f(["6 보안 점검<br/>security-<br/>reviewer"]):::a
  g["7 화면별 검수<br/>screen-design"]:::s
  h{{"8 합치기<br/>허락"}}:::u
  a --> b --> c --> d --> e --> f --> g --> h
  classDef s fill:#e7f0ff,stroke:#3b6fd4,color:#111
  classDef a fill:#dff5e6,stroke:#2f8f57,color:#111
  classDef u fill:#ffedc7,stroke:#c77d11,color:#111
  classDef r fill:#e7f0ff,stroke:#3b6fd4,color:#111,stroke-dasharray:5 4
```

**예시**: "할 일에 반복 설정을 넣고 싶어"

1. 기능 번호와 "매일·매주만, 공휴일 건너뛰기는 나중" 같은 범위. 뜻이 흐리면 `interview-me`가 먼저 묻는다
2. 기획과 화면 문서에서 바뀔 곳 목록. 맞는지 사용자가 확인한다
3. 반복 설정을 어느 화면에 둘지 고른 안과, 시작부터 끝까지의 흐름
4. 눌러 볼 수 있는 목업과, 상태마다 무엇이 보이는지 적은 설계서
5. 동작하는 코드와 통과한 시험
6. 로그인, 비밀 값, 외부 입력을 건드렸을 때만 나오는 보안 지적. 코드 리뷰는 세션이 `/code-review`로 한다
7. 화면마다 무엇을 통과했는지 한 줄씩. 자세한 순서는 [8](#8-만든-화면-검수)
8. 사용자가 허락하면 합친다

<sub>근거: `feature-plan` 2·3장, `screen-design` 1-2, `implementation` 1장</sub>

## 2. 화면 문구 고치기

**이럴 때**: 말이 어색하거나 무슨 뜻인지 모르겠다는 화면이 있을 때.

```mermaid
%%{init: {"themeVariables": {"fontSize": "15px"}, "flowchart": {"nodeSpacing": 16, "rankSpacing": 24, "padding": 7}}}%%
flowchart LR
  a["1 화면 목록<br/>ux-writing"]:::s
  b(["2 화면마다 하나<br/>copy-reviewer"]):::a
  c["3 모아서<br/>하나로 정함"]:::s
  d{{"4 사실이<br/>바뀌는 안"}}:::u
  e["5 문구 표와<br/>목업에 넣기"]:::s
  f["6 코드에 넣기<br/>implementation"]:::s
  g(["7 문구만 다시<br/>copy-reviewer"]):::a
  a --> b --> c --> d --> e --> f --> g
  classDef s fill:#e7f0ff,stroke:#3b6fd4,color:#111
  classDef a fill:#dff5e6,stroke:#2f8f57,color:#111
  classDef u fill:#ffedc7,stroke:#c77d11,color:#111
  classDef r fill:#e7f0ff,stroke:#3b6fd4,color:#111,stroke-dasharray:5 4
```

**예시**: "가입 화면 안내문이 무슨 말인지 모르겠어"

1. 볼 화면, 글이 있는 곳, 들어오는 길. 의심 가는 글은 적지 않는다
2. "확인"이 무엇을 끝내는지 안 보인다는 지적과 추천 문구
3. 같은 버튼은 어느 화면에서나 같은 말로 맞춘 문구
4. "90일 뒤 지워요"를 빼자는 안처럼, 알려야 할 사실이 달라지는 것만 사용자가 정한다
5. 고친 문구가 들어간 표와 목업
6. 앱에 나오는 새 문구
7. 그 화면의 문구 칸이 통과로 바뀐다

<sub>근거: `ux-writing` 3·5장, `screen-design`의 `references/screen-review.md` 3장</sub>

## 3. 색과 글자 체계 바꾸기

**이럴 때**: 화면이 밋밋하거나, 무엇이 중요한지 안 보이거나, 색을 새로 정하고 싶을 때.

```mermaid
%%{init: {"themeVariables": {"fontSize": "15px"}, "flowchart": {"nodeSpacing": 16, "rankSpacing": 24, "padding": 7}}}%%
flowchart LR
  a["1 보이는 순서<br/>visual-design"]:::s
  b["2 대표 화면에<br/>안 2~3개"]:::s
  c(["3 순서와 강약<br/>design-reviewer"]):::a
  d{{"4 하나<br/>고르기"}}:::u
  e["5 쓰임 이름으로<br/>규칙"]:::s
  f["6 테마와<br/>대표 화면<br/>implementation"]:::s
  g["7 화면별 검수<br/>screen-design"]:::s
  h["8 나머지 화면<br/>ux-deslop"]:::s
  a --> b --> c --> d --> e --> f --> g --> h
  classDef s fill:#e7f0ff,stroke:#3b6fd4,color:#111
  classDef a fill:#dff5e6,stroke:#2f8f57,color:#111
  classDef u fill:#ffedc7,stroke:#c77d11,color:#111
  classDef r fill:#e7f0ff,stroke:#3b6fd4,color:#111,stroke-dasharray:5 4
```

**예시**: "화면이 다 똑같아 보여. 색을 다시 정하자"

1. 화면마다 "먼저 볼 것은 남은 금액, 그다음 이번 달 목록" 같은 한 줄
2. 지금 화면과 나란히 놓은 안. 하나는 브랜드 색을 거의 쓰지 않는다
3. 정한 순서대로 보이는지에 대한 지적
4. 사용자가 고른 안과 버린 까닭
5. "주요 동작", "구역 제목"처럼 쓰임으로 이름 붙인 색과 글자 표
6. 테마에 들어간 값과, 그 값을 쓰는 대표 화면
7. 모양을 정한 세션이 아닌 새 세션이 실제 빌드를 본 결과
8. 화면마다 직접 적혀 있던 값이 규칙으로 모인다

<sub>근거: `visual-design` 2~6장</sub>

## 4. 로고와 앱 아이콘

**이럴 때**: 제품을 기억하게 할 표시가 필요할 때.

```mermaid
%%{init: {"themeVariables": {"fontSize": "15px"}, "flowchart": {"nodeSpacing": 16, "rankSpacing": 24, "padding": 7}}}%%
flowchart LR
  a(["1 비슷한 제품<br/>web-researcher"]):::a
  b["2 인상과<br/>하지 않을 것<br/>brand-design"]:::s
  c["3 서로 다른<br/>방향 2~3개"]:::s
  d{{"4 방향<br/>고르기"}}:::u
  e["5 흑백부터<br/>심볼"]:::s
  f(["6 새 눈 검수<br/>design-reviewer"]):::a
  g{{"7 심볼<br/>확정"}}:::u
  h["8 브랜드 시트와<br/>아이콘 파일"]:::s
  a --> b --> c --> d --> e --> f --> g --> h
  classDef s fill:#e7f0ff,stroke:#3b6fd4,color:#111
  classDef a fill:#dff5e6,stroke:#2f8f57,color:#111
  classDef u fill:#ffedc7,stroke:#c77d11,color:#111
  classDef r fill:#e7f0ff,stroke:#3b6fd4,color:#111,stroke-dasharray:5 4
```

**예시**: "가계부 앱 아이콘이 필요해"

1. 비슷한 앱 다섯 개쯤의 아이콘과 주된 색
2. "든든한, 그러나 은행처럼 딱딱하지는 않은" 같은 인상과, 흔해서 피할 그림
3. 방향마다 판 한 장: 흑백 스케치, 색, 글자 느낌, 잃는 것
4. 사용자가 고른 방향
5. 색 없이도 알아보는 심볼
6. 16px에서도 보이는지, 다른 뜻으로 읽히지 않는지에 대한 지적
7. 사용자가 확정한 심볼
8. 브랜드 시트 한 장과 자리별 파일. 앱에 넣는 일은 개발로, 화면에 쓸 색은 [3](#3-색과-글자-체계-바꾸기)으로 넘긴다

<sub>근거: `brand-design` 2~4장</sub>

## 5. 캐릭터 그림

**이럴 때**: 같은 인물의 새 포즈나 표정이 필요할 때.

```mermaid
%%{init: {"themeVariables": {"fontSize": "15px"}, "flowchart": {"nodeSpacing": 16, "rankSpacing": 24, "padding": 7}}}%%
flowchart LR
  a["1 기준 그림과<br/>안 변하는 것<br/>asset-gen"]:::s
  b{{"2 몇 장,<br/>보낼 그림<br/>허락"}}:::u
  c["3 포즈 시트<br/>만들고 자르기"]:::s
  d(["4 판정<br/>design-reviewer"]):::a
  e{{"5 승인"}}:::u
  f["6 앱에 넣기<br/>implementation"]:::s
  a --> b --> c --> d --> e --> f
  d -. "고침" .-> c
  classDef s fill:#e7f0ff,stroke:#3b6fd4,color:#111
  classDef a fill:#dff5e6,stroke:#2f8f57,color:#111
  classDef u fill:#ffedc7,stroke:#c77d11,color:#111
  classDef r fill:#e7f0ff,stroke:#3b6fd4,color:#111,stroke-dasharray:5 4
```

**예시**: "주인공이 우산 든 포즈 추가해 줘"

1. 통과한 정면 그림과 "세 등신, 단추 두 개, 가방은 왼쪽" 같은 줄. 기준 그림이 없으면 안 셋 중 사용자가 먼저 고른다
2. 만들 최대 장수와, 밖으로 보내도 되는 참고 그림
3. 이미 통과한 포즈와 새 포즈를 한 장에 같이 그린 시트와 투명 PNG
4. 통과한 그림 옆에 놓고 본 `통과·고침·막힘`과 고칠 곳
5. 사용자가 나란히 놓은 판을 보고 정한다
6. 실제 화면에 들어간 그림

<sub>근거: `asset-gen` 0·2·5·6장</sub>

## 6. 장면 그림

**이럴 때**: 배경 위에 소품을 여럿 놓아 한 장면을 만들 때.

```mermaid
%%{init: {"themeVariables": {"fontSize": "15px"}, "flowchart": {"nodeSpacing": 16, "rankSpacing": 24, "padding": 7}}}%%
flowchart LR
  a["1 자리 잡기<br/>저장소 스킬"]:::r
  b["2 장면 기준<br/>asset-gen"]:::s
  c{{"3 장수<br/>허락"}}:::u
  d["4 배경<br/>한 장"]:::s
  e["5 배경에서<br/>재기"]:::s
  f["6 소품<br/>시트"]:::s
  g["7 놓아 보고<br/>검사"]:::s
  h(["8 판정<br/>design-<br/>reviewer"]):::a
  i{{"9 승인"}}:::u
  a --> b --> c --> d --> e --> f --> g --> h --> i
  h -. "고침" .-> f
  classDef s fill:#e7f0ff,stroke:#3b6fd4,color:#111
  classDef a fill:#dff5e6,stroke:#2f8f57,color:#111
  classDef u fill:#ffedc7,stroke:#c77d11,color:#111
  classDef r fill:#e7f0ff,stroke:#3b6fd4,color:#111,stroke-dasharray:5 4
```

**예시**: "공원 배경에 벤치랑 가로등 놓은 그림 만들어 줘"

1. 단색 도형으로 잡은 바닥 줄, 비워 둘 자리, 소품 자리. 점선은 킷이 아니라 저장소에 전용 스킬이 있을 때만 하는 일이다
2. 배경과 소품에 똑같이 넣을 카메라와 빛 문장, 물건마다 실제 키
3. 만들 최대 장수와 보낼 참고 그림
4. 소품이 없는 배경
5. 벤치를 세울 수 있는 면과, 그 자리에서 1m가 몇 px인지
6. 벤치와 가로등을 한 장에 그린 시트
7. 실제 크기로 배경에 놓은 장면. 뜨거나 가리는 것이 없는지 본다
8. 카메라, 빛, 크기, 바닥을 줄마다 본 `통과·고침·막힘`
9. 사용자가 장면을 보고 정한다

<sub>근거: `asset-gen` 0·3·6장(1번만 저장소 스킬)</sub>

## 7. 버그 고치기

**이럴 때**: 되던 것이 안 되거나 엉뚱하게 움직일 때.

```mermaid
%%{init: {"themeVariables": {"fontSize": "15px"}, "flowchart": {"nodeSpacing": 16, "rankSpacing": 24, "padding": 7}}}%%
flowchart LR
  a["1 재현<br/>implementation"]:::s
  b["2 실패하는<br/>시험"]:::s
  c(["3 부르는 곳<br/>모두 찾기<br/>repo-explorer"]):::a
  d["4 원인 고치고<br/>시험"]:::s
  e(["5 비슷한 곳<br/>repo-explorer"]):::a
  f["6 리뷰<br/>/code-review"]:::s
  g{{"7 합치기<br/>허락"}}:::u
  a --> b --> c --> d --> e --> f --> g
  classDef s fill:#e7f0ff,stroke:#3b6fd4,color:#111
  classDef a fill:#dff5e6,stroke:#2f8f57,color:#111
  classDef u fill:#ffedc7,stroke:#c77d11,color:#111
  classDef r fill:#e7f0ff,stroke:#3b6fd4,color:#111,stroke-dasharray:5 4
```

**예시**: "알림이 두 번씩 와"

1. 시험 환경에서 알림이 두 번 오는 순서
2. 지금은 실패하는 시험 하나
3. 알림을 예약하는 함수를 부르는 곳 전부
4. 한 곳에서 고친 원인과 통과한 시험
5. 같은 실수가 있는 다른 예약
6. 남은 지적을 고친 코드. 인증이나 비밀 값을 건드렸으면 `security-reviewer`도 부른다
7. 사용자가 허락하면 합친다

<sub>근거: `implementation` 1장 "버그"·"리뷰" 줄, 2-2, 3장</sub>

## 8. 만든 화면 검수

**이럴 때**: 구현된 화면이 쓸 만한지, 무엇을 아직 안 봤는지 알고 싶을 때.

```mermaid
%%{init: {"themeVariables": {"fontSize": "15px"}, "flowchart": {"nodeSpacing": 16, "rankSpacing": 24, "padding": 7}}}%%
flowchart LR
  a["1 같은 커밋,<br/>볼 화면<br/>screen-design"]:::s
  b["2 써 보기<br/>qa-round"]:::s
  c(["3 문구<br/>copy-reviewer"]):::a
  d["3 값 재기<br/>ux-deslop"]:::s
  e(["4 강약<br/>design-reviewer"]):::a
  f(["5 그림<br/>design-reviewer"]):::a
  h["6 모아서<br/>검수표에"]:::s
  i{{"7 정할 것"}}:::u
  j["8 고치기<br/>implementation"]:::s
  a --> b
  b --> c --> h
  b --> d --> e --> h
  e --> f --> h
  h --> i --> j
  classDef s fill:#e7f0ff,stroke:#3b6fd4,color:#111
  classDef a fill:#dff5e6,stroke:#2f8f57,color:#111
  classDef u fill:#ffedc7,stroke:#c77d11,color:#111
  classDef r fill:#e7f0ff,stroke:#3b6fd4,color:#111,stroke-dasharray:5 4
```

**예시**: "새로 만든 화면들 검수했나? 안 했으면 해 줘"

1. 검수할 커밋 하나와 화면 다섯쯤. 모양을 정한 세션은 맡지 않는다
2. 명세를 읽지 않고 실제로 써 보다가 막힌 곳과 스크린샷
3. 화면마다 문구 지적. 동시에 격자, 대비, 글자 크기를 잰다
4. 잰 값과 캡처로 본 보이는 순서와 강약
5. 그림 기준 문서와 대조한 판정. 그림이 없는 화면은 건너뛴다
6. 화면마다 "써 보기 통과, 문구 고칠 것 2" 같은 한 줄
7. 사실이 바뀌는 문구처럼 사용자만 정할 것
8. 고친 뒤 그 칸만 다시 본다

<sub>근거: `screen-design`의 `references/screen-review.md` 2·3장</sub>

## 9. 큰 결정 전 검토

**이럴 때**: 방향을 바꾸는 결정이나 큰 구현을 앞두고 있을 때.

```mermaid
%%{init: {"themeVariables": {"fontSize": "15px"}, "flowchart": {"nodeSpacing": 16, "rankSpacing": 24, "padding": 7}}}%%
flowchart LR
  a["1 대안 정리<br/>product-planning"]:::s
  b(["2 득과 실 비교<br/>design-reviewer"]):::a
  c{{"3 고르기"}}:::u
  d["4 기획 문서에<br/>feature-plan"]:::s
  e(["5 새 눈 3~4명<br/>design-reviewer"]):::a
  f["6 지적 모으기<br/>goldfish-review"]:::s
  g{{"7 지적마다<br/>받기·빼기"}}:::u
  h["8 받은 것만<br/>고치기"]:::s
  a --> b --> c --> d --> e --> f --> g --> h
  classDef s fill:#e7f0ff,stroke:#3b6fd4,color:#111
  classDef a fill:#dff5e6,stroke:#2f8f57,color:#111
  classDef u fill:#ffedc7,stroke:#c77d11,color:#111
  classDef r fill:#e7f0ff,stroke:#3b6fd4,color:#111,stroke-dasharray:5 4
```

**예시**: "서버를 둘지 말지 정해야 해"

1. 대안마다 무엇이 달라지는지 한 줄
2. 대안마다 득, 실, 되돌리는 비용과 추천 하나
3. 사용자가 고른 안
4. 고른 것과 버린 것이 적힌 기획 문서와 결정 기록
5. 과한 설계, 처음 읽는 사람, 위험, 구현 준비로 관점을 나눈 지적
6. 심각한 것부터 묶고 동의나 반박을 붙인 표
7. 사용자가 하나씩 정한다. 세션이 대신 정하지 않는다
8. 받은 지적만 고친 문서

<sub>근거: `product-planning` 1장 "설계 대안" 줄, `feature-plan` 4·5장, `goldfish-review` 2~4장</sub>
