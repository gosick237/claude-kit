# 관례 — 웹 앱 메뉴·목록·문구·이름·접근성

`ux` 관문(1-1)의 1단계 "메뉴 전체 다시 보기"가 쓰는 판단 기준. 디자인 시스템·플랫폼 지침·제품 도움말을 2026-12 조사해 요약했다(`scout` 3갈래). 근거는 줄 끝 `[n]` → 맨 아래 출처. **이 파일은 일반 관례다 — 이번 자리의 비슷한 제품 조사(관문 2단계)를 대신하지 않는다.** 프로젝트 값(비교 제품·문구 원칙)은 저장소 `.claude/ux-profile.md`.

표시: 출처가 그렇게 말함은 그냥 적고, 출처끼리 엇갈리거나 우리가 고른 기본값은 **기본값:**으로 적는다.

## 1. 더보기 메뉴(`⋯`)는 언제 쓰나

- 한 대상(방·행·카드)에 딸린 **덜 쓰는 보조 동작**을 담는다. 자주 쓰는 동작은 메뉴 밖에 단추로 둔다 [1][2][5]
- 동작이 2개 이하면 메뉴를 만들지 않는다 — 누르는 수만 늘고 자리는 못 아낀다 [1][5]
- 한 메뉴엔 **한 대상의 동작만**. 전체(앱·화면) 동작과 그 대상만의 동작을 섞지 않는다 [1]
- 아이콘은 `⋯`(가로)이나 `⋮`(세로). 톱니·햄버거로 대신하지 않는다. 대상의 오른쪽 끝에 둔다 [1][5]
- 숨은 메뉴라 못 찾는 사람이 있다 — 중요한 동작은 다른 길(화면 안 단추·설정)로도 할 수 있게 [1][2][3]
- 웹 채팅·협업 앱에서도 같은 자리: Teams 채널 이름 옆 More options, Linear 프로젝트 이름 옆 `⋯`, GitHub 저장소의 More [14][18][20]

## 2. 메뉴 안 묶음·순서·개수

- **자주 쓰는 것 위, 위험한 것 맨 아래** [3][7]
- 관련 있는 것끼리 묶고 묶음 사이에 구분선. 구분선 없이도 이해되게 묶는다(소제목은 보조) [3][6][8][9]
- 개수: 컨텍스트·더보기 메뉴는 10~12개 아래 [2][6], Atlassian은 5~15개 [8]. 넘으면 나눈다 — 드문 설정은 **설정 화면으로**, 같은 말이 셋 이상 반복되면 하위 메뉴로 [3]
- 하위 메뉴는 한 단계까지(Atlassian은 둘) [3][4][8][11]. 컨텍스트 메뉴의 묶음은 대략 3개까지 [4]
- 메뉴 안에 입력칸·체크박스 같은 폼을 넣지 않는다. 고르고 걸러야 하면 대화상자·패널로 [10]
- 메뉴를 기능을 붙이는 곳으로 쓰지 않는다. 안 쓰는 항목은 주기적으로 지운다 [8]

## 3. 위험한 동작(삭제·보관·나가기)

- 데이터를 없애는 항목은 **맨 끝, 구분선으로 떼어** 따로 묶는다. 빨간 글씨는 정말 파괴적일 때만, 메뉴당 하나쯤 [4][6][9][12]
- 빨간 글씨는 확인을 대신하지 못한다. **되돌릴 수 없으면 확인 대화상자, 되돌릴 수 있으면 확인 대신 실행 취소** [10][12][13]
- 확인 대화상자는 남발하면 습관처럼 누른다 — 무거운 동작에만. "정말요?" 대신 무엇이 일어나는지 쓰고, 단추는 "예/아니오" 대신 결과("방 삭제" / "취소"). 아주 위험하면 이름 입력 같은 일부러 하는 단계 [13][20]
- 협업 앱은 채널·저장소 **자체를 바꾸는 일과 위험 동작을 설정 화면으로** 보낸다: Slack 채널 상세 창 Settings 탭의 Archive·Delete [16], Discord 채널 설정 화면 맨 아래 Delete [17], GitHub 설정 맨 아래 Danger Zone(보관·삭제에 이름 입력) [19][20]. 메뉴에도 둘 땐 맨 아래: Linear 우클릭의 Delete [18]
- 범위를 이름에 넣는다: "Archive channel for everyone", "Delete this repository" [16][20]
- **기본값:** 나가기·닫기처럼 데이터는 안 없어지지만 남에게 영향이 가거나 되돌리기 어려운 동작도 위험 묶음에 둔다. 내 화면만 닫히는 건 보통 항목(문서에 직접 기준 없음)

## 4. 항목 하나의 꼴

- **아이콘**: 알아보기 쉽고 서로 구분될 때만, 장식 금지. 한 묶음 안에서 다 달거나 다 안 단다 [3][6][10][12]
- **단축키**: 항목 오른쪽 끝. 그 칸엔 단축키와 하위 메뉴 표시만 [7][10]. 우클릭 메뉴엔 안 보이기도 한다 [4]
- **켜고 끄는 항목**: 체크 표시, 또는 상태 따라 이름이 바뀌는 한 항목("알림 끄기 ↔ 알림 켜기"). 상태인지 동작인지 헷갈리면 동사를 붙인다 [3]. 하나 고르기·여럿 고르기를 한 목록에 섞지 않는다 [10][11]
- **못 쓰는 항목**: 조건이 갖춰지면 쓸 수 있으면 흐리게(이유를 항목 안 글이나 툴팁으로), 이 자리·권한에선 영영 못 하면 숨긴다 [6][9][10][12]. 우클릭 메뉴는 해당 없는 것을 숨긴다 [4]

## 5. 문구 꼴

- **동사 + 대상**으로 짧게: "링크 복사", "알림 끄기", "방 나가기". 명사형("새 방")보다 동사형("방 만들기") [3][10][21][22]
- **같은 동작은 제품 어디서나 같은 말** [10]. 일관성과 명확성이 부딪치면 명확성 [10]
- 짧게가 목표는 아니다 — 모호한 한 단어보다 분명한 세 단어 [23]
- 단추·메뉴 항목 끝에 마침표 등 구두점을 붙이지 않는다 [10][21]
- **괄호 설명을 이름에 붙이지 않는다.** 설명이 필요하면 이름이 하는 일을 말하게 고치거나, 설명을 이름 밖(행 왼쪽 설명·툴팁·설정 화면)에 둔다 — GitHub Danger Zone은 왼쪽 설명 + 오른쪽 단추 [19]. 조사한 채팅 앱 라벨에서 괄호 설명은 못 봤다 [14]–[18]
- **말줄임표 `…`**: 데스크톱 OS 관례다. Apple은 "끝내려면 추가 입력·선택이 더 필요한 항목"(보통 대화상자가 열림) [3], GNOME은 확인이 필요한 항목까지 [23]. Microsoft 문체 지침은 예외 외엔 쓰지 말라 하고 [24], Primer는 라벨 끝 구두점을 쓰지 말라 한다 [10]. 조사한 채팅·협업 앱 라벨에선 못 봤다 [14]–[20]
  - **기본값:** 웹 앱 메뉴·단추엔 `…`를 쓰지 않는다. 대화상자가 열린다는 건 라벨이 아니라 열리는 화면이 알린다. 진행 중 표시("저장하는 중…")는 별개
- 한국어 UI 관례(국내 서비스의 `…`·"~하기" 꼴)는 조사하지 않았다 — 필요하면 관문 2단계에서 국내 제품을 넣는다

## 6. 이름 짓기

- **사용자 말을 쓴다.** 만드는 쪽의 내부 용어·약칭·새로 지은 기능 이름은 피한다 [25][26][27][28]
- 이름(라벨)이 어디로 가나·무엇을 하나의 가장 큰 단서다. "더 보기"·"자세히" 같은 모호한 이름은 짐작이 어렵다. 주변 문맥에 기대지 말고 이름 자체가 구체적이어야 — 좁은 화면에선 문맥이 숨는다 [26]
- 다른 말이 같은 뜻인지 사용자가 따지게 하지 않는다(한 대상엔 한 이름) [25]
- 알아보게 하고 기억하게 하지 않는다 — 이름만 보고 무슨 일이 생길지 알아야 [25]
- **기본값:** 새 이름은 (1) 사용자가 그 일을 부르는 말을 불편 목록·QA 생각 말하기·비교 제품에서 찾고 (2) 후보 2~3개를 비교 제품 라벨과 나란히 놓고 (3) 이름만 보고 무엇을 하나 한 문장으로 말할 수 있는지로 고른다

## 7. 접근성 기본 (메뉴·아이콘 단추)

- **메뉴 단추**: Enter·Space로 열고 첫 항목에 포커스(↓는 첫 항목, ↑는 끝 항목, 선택). `aria-haspopup="menu"`, 열리면 `aria-expanded="true"` [29]
- **메뉴 안**: ↑↓ 이동, Home/End 처음·끝, Enter 실행하고 닫기, **Esc 닫고 포커스를 연 단추로 돌려줌**. Tab은 메뉴 안으로 안 들어가니 열 때 포커스를 직접 옮긴다. 역할은 `menuitem`·`menuitemcheckbox`·`menuitemradio` [30]
- **아이콘만 있는 단추**(`⋯` 등)에도 이름: `aria-label="방 메뉴"`처럼 [31]. 보이는 글자가 있으면 접근 가능한 이름이 그 글자를 포함해야 한다(음성으로 부르는 사람) [32]
- **누르는 곳** 최소 24×24 CSS px(WCAG 2.2 AA), 작으면 둘레 간격으로 [33]
- **대비**: 글자 4.5:1(큰 글자 3:1) [34], 단추 경계·포커스 표시·뜻 있는 아이콘 3:1 [35]. 색만으로 위험을 알리지 않는다(빨간 글씨 + 묶음 분리)

## 8. 메뉴 다시 보기 점검표 (관문 1단계)

지금 항목을 다 적은 뒤 하나씩. "예"가 아니면 배치안에 고칠 것으로.

1. 이 메뉴는 **한 대상**의 동작만 담나? 앱 전체·다른 대상 동작이 섞였으면 제자리로
2. **자주 쓰는 동작**이 메뉴 안에 숨지 않았나? 하루에 여러 번 쓰면 밖으로
3. **드문 설정**이 메뉴를 채우지 않나? 설정·세부정보 화면으로 뺄 것은
4. **묶음**: 2~3묶음, 구분선, 묶음 안 순서는 자주 쓰는 것 위
5. **위험 동작**: 맨 아래 따로, 범위가 이름에, 되돌릴 수 없으면 확인·되돌릴 수 있으면 실행 취소
6. **개수**: 10~12개 아래? 넘으면 설정 화면·하위 메뉴(한 단계)
7. **이름**: 동사 + 대상, 사용자 말, 같은 동작 같은 말, 괄호 설명·`…`·내부 용어 없음
8. **빠진 동작**: 비교 제품의 같은 자리에 있는데 우리에게 없는 것(링크 복사·알림·즐겨찾기·고정·나가기 등)은 — 필요해 보이면 만들지 말고 ⇢기획
9. **상태**: 못 쓰는 항목은 흐리게(이유)·숨기기 중 맞는 쪽, 켜고 끄는 항목은 체크나 바뀌는 이름
10. **키보드·화면 읽기**: 7절 그대로 되나, 아이콘 단추에 이름 있나

## 출처 (2026-12 조사, 문서에 날짜가 보이면 괄호)

1. NN/g, Contextual menus guidelines — https://www.nngroup.com/articles/contextual-menus-guidelines/
2. NN/g, Contextual menus — https://www.nngroup.com/articles/contextual-menus/
3. Apple HIG, Menus (2026-06) — https://developer.apple.com/design/human-interface-guidelines/menus.md
4. Apple HIG, Context menus — https://developer.apple.com/design/human-interface-guidelines/context-menus.md
5. PatternFly, Overflow menu — https://www.patternfly.org/components/overflow-menu/design-guidelines
6. Carbon, Menu usage — https://carbondesignsystem.com/components/menu/usage/
7. Microsoft Fluent 2, Menu usage — https://fluent2.microsoft.design/components/web/react/core/menu/usage
8. Atlassian, Dropdown menu usage — https://atlassian.design/components/dropdown-menu/usage
9. DHIS2, Menu — https://developers.dhis2.org/docs/ui/components/menu
10. GitHub Primer, ActionMenu guidelines / Content — https://primer.style/product/components/action-menu/guidelines/ , https://primer.style/foundations/content
11. Material Design 1, Menus(구판) — https://m1.material.io/components/menus.html
12. PatternFly, Menu — https://www.patternfly.org/components/menus/menu/design-guidelines
13. Primer, ActionList guidelines — https://primer.style/product/components/action-list/guidelines/ ; NN/g, Confirmation dialogs — https://www.nngroup.com/articles/confirmation-dialog/
14. Microsoft Learn, Organize Teams channels (2026-10) — https://learn.microsoft.com/en-us/training/modules/collaborate-teams-channels-microsoft-teams/6-organize-teams-channels-chats ; Teams, Delete a channel — https://support.microsoft.com/en-us/teams/teams-channels/delete-a-channel-in-microsoft-teams
15. Slack, Leave a channel — https://slack.com/help/articles/201375146-Leave-a-channel
16. Slack, Delete a channel — https://slack.com/help/articles/213185307-Delete-a-channel
17. Discord, How do I delete a channel(검색 요약으로만 확인, 사이트가 막힘) — https://support.discord.com/hc/en-us/articles/206343258-How-do-I-delete-a-channel
18. Linear, Projects — https://linear.app/docs/projects
19. GitHub Docs, Setting repository visibility — https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility
20. GitHub Docs, Deleting a repository / Archiving — https://docs.github.com/en/repositories/creating-and-managing-repositories/deleting-a-repository , https://docs.github.com/en/repositories/archiving-a-github-repository/archiving-repositories
21. Atlassian, Language and grammar — https://atlassian.design/foundations/content/language-and-grammar
22. Shopify Polaris, Button(옛 주소) — https://polaris.shopify.com/components/actions/button
23. GNOME HIG, Writing style — https://developer.gnome.org/hig/guidelines/writing-style.html
24. Microsoft Style Guide, Ellipses — https://learn.microsoft.com/en-us/style-guide/punctuation/ellipses
25. NN/g, 10 usability heuristics — https://www.nngroup.com/articles/ten-usability-heuristics/
26. NN/g, Information scent — https://www.nngroup.com/articles/information-scent/
27. Material Design 1, Writing(구판) — https://m1.material.io/style/writing.html
28. Microsoft Style Guide, Simple and human — https://learn.microsoft.com/en-us/style-guide/brand-voice-above-all-simple-human
29. W3C APG, Menu button — https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/
30. W3C APG, Menu and menubar — https://www.w3.org/WAI/ARIA/apg/patterns/menubar/
31. WCAG 2.2, 4.1.2 Name, role, value — https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html
32. WCAG 2.2, 2.5.3 Label in name — https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html
33. WCAG 2.2, 2.5.8 Target size (minimum) — https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
34. WCAG 2.2, 1.4.3 Contrast (minimum) — https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
35. WCAG 2.2, 1.4.11 Non-text contrast — https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html

못 읽은 것: Material Design 3·Polaris 현행 문서(열리지 않음), Discord 도움말 원문(막힘), Slack 채널 메뉴·우클릭 항목 전체 목록(공식 문서에 없음 — "세부정보·즐겨찾기·분할 보기" 등은 확인 못 함).
