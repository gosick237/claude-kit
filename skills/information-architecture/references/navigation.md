# 이동 구조 관례 — 머리 줄·사이드바·서랍·내 자리·목록·검증

`information-architecture`가 쓰는 일반 관례. 2026-12 조사(`web-researcher` 둘 + squad-room `docs/2-ux/14`·`20`의 조사에서 옮김). 근거는 줄 끝 `[n]` → 맨 아래 출처. **이 파일은 일반 관례다 — 이번 자리의 비슷한 제품 조사(`screen-design` 관문 2단계)를 대신하지 않는다.** 메뉴 하나 안(묶음·위험 동작·이름 꼴·접근성)은 [screen-design conventions](../../screen-design/references/conventions.md)가 원본.

표시: **[확인]** 공식 문서를 직접 읽음 · **[2차]** 검색 요약·제3자 글·다른 문서에서 옮김 · **[사용자]** 사용자 스크린샷 · **[추측]** 우리 판단. 표시가 없는 **기본값:**은 출처가 엇갈리거나 없어 우리가 고른 것.

## 1. 머리 줄과 사이드바 — 전역과 지역

- 전역 이동은 맨 위 단계를 어디서나 같게 보여 주고, 지역 이동은 지금 자리 기준(형제·하위)이다. 전역을 위에, 지역을 그 아래나 왼쪽에 두는 배치가 범위 차이를 알려 준다 [1] [확인]
- 주 메뉴 자리: 웹사이트는 머리 줄, **앱은 화면 왼쪽** [2] [확인]
- 머리 줄 도구 영역은 검색·알림·프로필 같은 **전역·시스템 기능** 전용 [3] [확인]. Apple 툴바: 사이드바 보이기/숨기기는 맨 앞, 가운데 자주 쓰는 도구, 뒤쪽엔 늘 보여야 할 것·검색·더보기, 묶음은 3개까지 [4] [확인]
- **기본값:** 머리 줄에는 대상을 바꿔도 그대로인 것만. 대상의 이름·메뉴·상태는 대상 그릇의 머리에(`information-architecture` 원칙 1)

## 2. 넓은 창 접기 vs 좁은 창 서랍(`☰`)

- 숨긴 이동은 덜 쓰인다: 데스크톱에서 보이는 이동은 43% 넘게 쓰였는데 오른쪽 위 햄버거는 17%, 찾는 데 평균 33초(179명·6곳, 2016). 글은 숨김만이 원인은 아니라고 단서를 단다 [5] [확인]
- `☰`는 "숨은 메뉴"로 읽힌다 — 목록·거르기 아이콘과 섞지 않는다 [6] [확인]
- 좁은 창에서 사이드바를 `☰` 뒤 겹침 서랍으로: Carbon(작은 화면·175% 확대에서 헤더 맨 앞 `☰`, 열면 X) [3] [확인] · Atlassian(1,023px 이하 자동 접힘, 토글로 겹쳐 엶) [7] [확인] · Primer(768px 미만 전체 화면 겹침 옵션) [8] [확인]. "넓으면 고정, 좁으면 서랍"을 한 문장으로 못 박은 문서는 못 찾음 [추측]
- 넓은 창 접기: Apple은 "사이드바를 기본으로 숨기지 말라(찾기 어려워짐)", macOS는 보이기/숨기기 단추나 보기 메뉴 [9] [확인]. Linear는 `[` 키로 접고 펼침, 펼치기는 왼쪽 위 사이드바 아이콘 [10] [확인 — 변경 기록]. 넓은 창 접기 단추가 `☰`가 아니라 사이드바 모양 아이콘이라는 것은 공식 문서로 못 확인 [2차]. Gmail은 `☰`로 접되 아이콘 줄이 남음 [2차]
- **기본값:** 한 단추에 뜻 둘을 싣지 않는다 — 넓은 창은 사이드바 아이콘(접기, 이름·단축키 붙임), 좁은 창만 `☰`(서랍). 접어도 알림·안 읽음이 어딘가 남게

## 3. 왼쪽 아래 내 자리

- Slack·Discord·Claude 앱은 왼쪽 아래 아바타·이름 → 누르면 작은 메뉴(상태·설정) [11] [확인·2차]. Teams는 오른쪽 위 [12] [확인]. Carbon은 프로필을 머리 줄 도구 영역에 [3] [확인]
- 상태는 보통 자리 비움·방해 금지 2~4개 [11][12] [확인]. 연결 상태를 이 자리에 두는 제품은 못 찾음
- **기본값:** 채팅·협업 앱이면 왼쪽 아래(목록과 따로, 바닥에 붙음), 문서·업무 도구면 머리 줄 오른쪽. 앱 보기 설정을 여기로 모으면 머리 줄이 가벼워진다

## 4. 목록 밀도

- Slack 2022 개편: 채널 줄 아이콘을 빼 "소음 줄이기", 기본 거르기는 활동 있는 것만(30일 조용하면 숨김) [13] [확인]
- Claude 앱 목록은 한 줄 + 마우스를 올리면 `···` [11] [확인]
- 줄 높이 px는 어느 제품도 공식 수치 없음 — 화면에서 재서 정한다
- **기본값:** 목록 줄은 한 줄(이름·안 읽음·상태 점), 설명은 마우스 올림·화면 읽기 이름으로. 오래 조용한 것을 접는 건 목록에서 대상이 안 보이게 되는 일이라 사용자 결정

## 5. 대상 머리·세부정보

- 대상 이름 누르기 = 세부정보 창, 이름 바꾸기·보관·삭제도 그 창(Slack 세부정보의 Settings 탭, GitHub 설정 맨 아래) [14] [확인]. Slack 세부정보 탭은 About · Members · Tabs · Integrations · Settings [14] [2차 — squad-room 14 조사에서 옮김]
- 사이드바 줄 우클릭과 채널 머리 메뉴가 같은 목록(Slack) [사용자] — `information-architecture` 원칙 2의 예외 근거
- 탭 메뉴는 탭이 가리키는 것의 동작만(Teams 탭 우클릭 `탭 링크 복사`·`제거`) [15] [확인]
- 위험 동작 자리·확인 꼴은 [conventions](../../screen-design/references/conventions.md) 3절

## 6. 플랫폼별

| 플랫폼 | 주 이동 | 근거 |
|---|---|---|
| iOS·iPadOS | 탭 막대를 먼저. 구조가 복잡하면 iPadOS는 탭 막대 ↔ 사이드바를 단추로 바꿈. 탭 수는 "적을수록 쉽다"뿐 상한 없음 — "5개 이하"를 HIG 상한으로 인용하면 틀림. 넘쳐서 "More" 탭이 생기는 것은 피함 | [16] [확인] |
| Android(Material 3) | 창 폭 compact < 600dp · medium 600~840 · expanded 840~1200 · large 1200~1600 · extra-large ≥ 1600(기기가 아니라 **창** 크기, 실행 중 바뀜). compact = 아래 navigation bar(목적지 3~5), 그 밖 = navigation rail, expanded에서 고정 drawer도. 큰 화면에서 아래 막대를 그대로 두지 않음 | [17][18] [확인] |
| 웹·웹앱 | 넓은 창 고정 사이드바 → 좁은 창 겹침 서랍(2절). 앱이면 주 메뉴 왼쪽(1절) | [2][3][7][8] |

- **기본값:** 같은 제품이 여러 플랫폼이면 그릇 사다리(앱 › 작업 단위 › 대상 › …)는 같게, 그릇을 그리는 꼴(사이드바·탭 막대·서랍)만 플랫폼대로

## 7. 검증

- **트리 테스트**: 화면 없이 글자만 있는 메뉴 구조를 보여 주고 과업마다 답이 있을 곳을 고르게 한다. 보는 것: 성공률 · 직접 성공(헤매지 않고 바로 갔나) · 걸린 시간 · 먼저 시도한 분류 [19] [확인]. 카드 소팅은 묶음을 **만들 때**, 트리 테스트는 있는 구조를 **검증할 때** [19] [확인]
- 몇 명: 몇 명으로 하는 정성 시험은 되지만 성공률·시간 같은 통계용은 아님 [19] [확인]. 숫자로 말하려면 사용자 집단당 약 50명(30명부터 경향), 한 사람당 과업 약 10개(20개는 지침) [20] [2차]
- **처음 누르는 곳 시험**: 과업을 주고 첫 클릭 자리만 본다 [21] [2차]. 첫 클릭이 맞으면 과업 성공 .87, 틀리면 .46(Bailey 등 2009 학회 논문 — 원문 못 열고 요약으로만, 연도를 2006으로 쓰는 글도 있음) [22] [2차]. 방향 잡기 15~30명 [23] [2차]
- 이름: 분류 이름은 서로 겹치지 않고 뚜렷하게, 재미보다 이해, 지어낸 말·내부 용어 피함 [24] [확인]. 같은 말이 제품 안에서 두 뜻이 되지 않게(일관성과 표준) [25] [2차]. 막연한 동사 하나(Learn·Explore)는 이동 이름으로 안 통함 [26] [2차]
- **기본값:** 작은 팀은 과업 8~10개로 어디를 골랐나·헷갈린 이름만 보고 성공률 숫자는 말하지 않는다. AI 서브에이전트로 고르게 하는 것은 출처 없는 우리 방법 — 걸러내기용 [추측]

## 출처 (2026-12 조사, 문서에 날짜가 보이면 괄호)

1. NN/g, Local navigation (2021-07) — https://www.nngroup.com/articles/local-navigation/
2. NN/g, Menu design (2024-06) — https://www.nngroup.com/articles/menu-design/
3. Carbon, UI shell header — https://carbondesignsystem.com/components/UI-shell-header/usage/ ; left panel — https://carbondesignsystem.com/components/UI-shell-left-panel/accessibility
4. Apple HIG, Toolbars — https://developer.apple.com/design/human-interface-guidelines/toolbars.md
5. NN/g, Find navigation on desktop: not hamburger (2016-07) — https://www.nngroup.com/articles/find-navigation-desktop-not-hamburger/
6. NN/g, Hamburger menus — https://www.nngroup.com/articles/hamburger-menus/ ; Hamburger icon recognizability — https://www.nngroup.com/articles/hamburger-menu-icon-recognizability/
7. Atlassian, Navigation system layout — https://atlassian.design/components/navigation-system/layout/examples
8. GitHub Primer, PageLayout — https://primer.style/product/components/page-layout/
9. Apple HIG, Sidebars — https://developer.apple.com/design/human-interface-guidelines/sidebars.md
10. Linear changelog, Collapsible sidebar (2023-01) — https://linear.app/changelog/unpublished-collapsible-sidebar
11. Slack, Set your status — https://slack.com/help/articles/201864558 ; Claude 도움말 — https://support.claude.com/ (squad-room 20 조사, 글 18694317)
12. Microsoft, Change your status in Teams — https://support.microsoft.com/ (squad-room 20 조사)
13. Slack, Simpler streamlined sidebar — https://slack.com/blog/news/simpler-streamlined-sidebar ; https://slack.com/help/articles/212596808
14. Slack, Rename a channel — https://slack.com/help/articles/201654073 ; Delete a channel — https://slack.com/help/articles/213185307
15. Microsoft, Use a tab in a channel or chat — https://support.microsoft.com/ (squad-room 14 조사)
16. Apple HIG, Tab bars — https://developer.apple.com/design/human-interface-guidelines/tab-bars
17. Android, Window size classes — https://developer.android.com/develop/ui/compose/layouts/adaptive/window-size-classes ; Build adaptive navigation — https://developer.android.com/develop/ui/compose/layouts/adaptive/build-adaptive-navigation
18. Android, Layout and nav patterns — https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-and-nav-patterns
19. NN/g, Tree testing — https://www.nngroup.com/articles/tree-testing/
20. Tree testing for websites, How many participants — https://treetesting.atlassian.net/wiki/spaces/TTFW/pages/1310747/How+many+participants
21. Glare, First-click testing — https://glare.zurb.com/docs/decision-map/define/collecting/techniques/first-click-testing
22. Bailey 등, HCII 2009 — https://link.springer.com/content/pdf/10.1007/978-3-642-02806-9_1.pdf
23. Maze, Sample size — https://maze.co/guides/participant-recruitment/sample-size/
24. NN/g, Category names suck (2013, 2024 재검토) — https://www.nngroup.com/articles/category-names-suck/
25. NN/g, Consistency and standards — https://www.nngroup.com/articles/consistency-and-standards/
26. NN/g, 3 IA mistakes — https://www.nngroup.com/articles/3-ia-mistakes/

못 읽은 것: Material 3 원문(m3.material.io — 자바스크립트 화면, Android 문서로 대신), Fluent, Carbon 정확한 px, Apple 사이드바 단축키, Optimal Workshop 원문(404), Bailey 논문 본문.
