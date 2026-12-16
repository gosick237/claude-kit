# 종류별 문구 관례

`ux-writing` 2-4단계가 쓴다. **화면에 나온 종류의 절만** 읽는다. 공식 지침을 2026-12에 조사해 요약했다 — 여기 있는 자리는 다시 찾지 않는다. 근거는 `[n]` → 맨 아래 출처.

저장소 문구 원칙과 다르면 **저장소가 이긴다**(밖의 지침이 정한 7·8절은 예외 — 어긋나면 사용자에게 알린다). 출처 없이 우리가 정한 것은 **기본값:**으로 적는다. 영어 지침이 많으니 대문자·관사 규칙은 뺐다.

목차: 1 모든 글 · 2 버튼·링크·메뉴 항목 · 3 제목·소개·첫 화면 · 4 안내문·입력칸 · 5 빈 화면·불러오는 중 · 6 오류·성공·확인 창 · 7 로그인이 끼는 화면 · 8 권한·개인정보·동의 · 9 예시·견본 내용 · 10 알림 · 11 두 가지로 읽히는 한국어 · 12 시험해 보는 법

## 1. 모든 글

- **사용자의 자리에서 쓴다.** "우리"를 주어로 두지 말고, 고쳐 써서 뺄 수 있는지 본다 [1][5]. 알림도 제품이 아니라 사용자에 대한 것 [2]
- 사용자가 이루려는 것을 앞에, 자세한 것은 필요할 때. 구현 사정은 뺀다 [6]
- 가장 중요한 것을 앞에. 생각이 둘이면 문장을, 많으면 화면을 나눈다 [5][6]
- 한 개념에 한 단어(지우기와 빼기를 섞지 않기) [6]. 나/당신 부르는 법을 한 화면에서 섞지 않는다 [1]
- 결과를 있는 그대로, 겁주지도 부풀리지도 않게 [3]. "절대" 같은 말은 피한다 [6]
- 괄호로 딴생각을 덧붙이지 않는다 — 필요하면 문장에 넣는다 [4]. 느낌표는 축하할 때만 [4]
- 한국어: 말투 하나로 통일, 되도록 능동형·긍정형, 과한 높임(`~시겠어요`·`께`)은 덜어 낸다. 정책상 못 쓰거나 일부 기능만 안 될 땐 부정형이 더 분명하다 [7]. 긍정형으로 고치다 "안 된다"는 사실이 사라지면 안 된다

## 2. 버튼·링크·메뉴 항목

- 버튼 글은 **누르면 일어나는 일**을 말한다. 짧게(영어 1~3낱말), 잘리지 않게 [8]. 다음에 무엇이 나올지 짐작할 수 있어야 하고, 화면의 설명을 되풀이하지 않는다 [7][9]
- **동사 + 대상**: "링크 복사", "알림 끄기", "방 나가기". 명사형("새 방")보다 동사형("방 만들기") [5][10][11][12]. 막연한 "더 보기"·"시작하기"보다 구체적으로 [13]
- 짧게가 목표는 아니다 — 모호한 한 단어보다 분명한 세 단어 [14]. 일관성과 명확성이 부딪치면 명확성 [11]
- **같은 동작은 어디서나 같은 말** [11][13]
- 여러 단계: 중간은 "다음·계속"으로 일관되게, **마지막 버튼은 끝나는 일의 이름**(보내기, 결제하기) [5][15]. 가장 눈에 띄는 버튼은 흐름을 **끝맺는** 동작의 자리고(저장·참여·확정), "다음"은 덜 강하게 [8]
- **기본값:** 제목과 주 버튼은 한 쌍이다. 제목이 말한 일을 버튼이 끝낸다(둘의 관계를 직접 정한 지침은 못 찾음 — [8][15][16]에서 나온 판단)
- 닫는 버튼: "취소"가 하던 일이 취소되는 것으로 읽히면 "닫기" [7]. "나중에"는 정말 나중에 다시 할 수 있을 때만
- 끝에 마침표·말줄임표 없음 [4][10][11]. 대화상자가 열린다는 표시로 `…`를 붙이는 것은 데스크톱 관례(Apple [17]·GNOME [14])고 Material은 메뉴·버튼에서 빼라고 한다 [4]. **기본값:** 웹·앱에서 안 쓴다. 진행 중 표시("저장하는 중…")는 별개
- **괄호 설명을 이름에 붙이지 않는다.** 설명이 필요하면 이름을 고치거나 이름 밖(행 설명·툴팁)에 둔다 [4][18]
- 버튼 끝 꼴(`~하기` / 명사형 / `~할게요`)을 정한 공개 규칙은 못 찾음 → 저장소가 정한 하나로

## 3. 제목·소개·첫 화면

- 제목은 구체적으로, 무엇에 관한 화면인지 훑어만 봐도 알게 [3]. 질문 하나짜리 화면은 질문이 곧 제목 [19]
- 첫 화면 소개는 **얻는 것 하나**. 약관·기기 사용법·뻔한 것은 넣지 않는다 [20][21]. 해 보게 하는 쪽이 설명보다 낫다 [20]
- 앞에서 몰아서 가르치면 건너뛰고 잊는다 — 필요한 순간에 [21]
- **기본값:** 소개 글이 "어떻게 만들었나"를 말하면 "그래서 나는 무엇이 편해지나"로 바꾼다

## 4. 안내문·입력칸

- 입력칸엔 늘 보이는 이름표. 자리 표시 글이 이름표를 대신하지 않는다 [19][22][23]
- 도움말은 대부분에게 필요한 것만, 한 줄로. 길면 칸 위 본문으로 [19][22]
- 설정은 **켰을 때** 무엇을 하는지만. 다른 설정 위치를 말로 설명하지 말고 바로 가는 길을 [5]
- **기본값:** 안내문마다 "안 읽으면 무엇이 잘못되나"를 묻는다. 없으면 뺀다(알려야 할 사실은 8절)

## 5. 빈 화면·불러오는 중

- 비었는지·불러오는 중인지·고장인지 구분되게, 채우는 법, 바로 할 수 있는 버튼 [24]. 곧 사라지는 자리라 중요한 정보는 두지 않는다 [5]
- 진행 중엔 버튼 글도 바뀐다("결제" → "결제하는 중…") [25]

## 6. 오류·성공·확인 창

- 오류: **무엇이 안 됐나 + 어떻게 하나**, 문제 가까이에, 탓하지 않고 [5][26][27][28]. 코드·전문용어·농담·"이런!"은 뺀다 [5][28]
- 원인을 모르면 지어내지 않는다 [27]. 앱이 못 할 "다시 시도"를 권하지 않는다 [29]. 입력한 것은 지우지 않는다 [26][28]
- 빈 칸은 할 일로("이름을 넣어 주세요"), 규칙 위반은 규칙으로("35자까지 쓸 수 있어요") [26]. 입력칸에선 도움말 자리를 오류 글로 바꾼다 [22]
- 성공: 결과를 말하고 되돌리는 길을 [30]. 늘 되는 일은 굳이 알리지 않는다 [31]. 스낵바는 덜 중요하고 안 눌러도 되는 것, 버튼 하나 [32]
- 확인 창: 되돌릴 수 없을 때만. 제목은 분명한 물음("정말요?"는 모호) [33], 본문은 잃는 것, 버튼은 예/아니오 대신 결과("앨범 지우기") [13][16]

## 7. 로그인이 끼는 화면

- **왜 로그인하는지, 무엇을 얻는지**를 그 자리에 짧게. 필요해질 때까지 미룬다 [34][35]
- 하려던 일 사이에 로그인이 끼면 둘을 구분해 보인다: **하려던 일이 제목과 흐름의 주인**, 로그인은 방법. 도움말에서 확인한 제품은 로그인 뒤에 하려던 일의 이름을 단 버튼을 따로 두거나(Airbnb: 로그인 → "Join trip") 초대 쪽 버튼에 그 이름을 쓴다(Figma "Accept invite", Slack "Join now") [36][37][38]. 이 둘을 한 버튼에 합치라는 지침은 못 찾음
- **Google 버튼**: 권장 글은 "Google 계정으로 로그인 / 가입 / 계속", 앱 언어로 옮기는 것은 권장. 직접 만들 땐 **Google 자격으로 우리 앱에 들어온다**는 뜻이 분명해야 하고 "Google"만 쓰면 안 된다. 로고 색·비율 유지 [39]
- **Apple 버튼**: "Apple로 로그인 / 등록 / 계속" 셋뿐 [40]
- 하려던 일의 이름과 로그인 회사의 권장 글이 부딪치면: 제목·버튼 위 한 줄이 하려던 일을, 로그인 버튼은 권장 글을 맡게 나누는 안과, 한 버튼에 합치는 안을 같이 내고 지침에 걸리는 점을 적는다

## 8. 권한·개인정보·동의

법률 자문이 아니라 지침 요약이다. 여기 걸린 글은 `ux-writing` 3장(사실은 다듬지 않는다)대로.

- **권한 앞 안내**: 그 기능을 쓰려는 순간에, 어떤 데이터인지 + 허락하면 무엇이 되는지 + 거절하는 길 [41]. 이유는 구체적으로("더 나은 경험을 위해"는 안 됨) [42]. 시스템 창처럼 보이거나 시스템 버튼 말("허용")을 쓰지 않는다 [42]
- **Google Play 눈에 띄는 공개**: 앱 안, 요청 바로 앞, 모으는 데이터 종류·쓰임·남에게 주는지. 처리방침·스토어 설명으로 **대신할 수 없다** [43]
- **고지의 글**: 간결하고 이해하기 쉽게, 쉬운 말로 [44]. 층을 나눠 화면엔 핵심, 자세한 것은 링크로 두는 방식이 널리 쓰인다 [45·검색 요약만]
- **한국 동의 화면에 남길 것**: 목적 · 항목 · 보유 기간 · 거부할 수 있다는 것과 거부하면 생기는 일 [46·2차 — 조문은 따로 확인]
- **쉬운 말로 바꿔도 달라지면 안 되는 것**: 누가 보거나 받나 · 무엇을 · 기간 · 선택인지 필수인지 · 거부하면 어떻게 되나
- **읽는 사람 쪽으로 바꾸는 법**(기본값): 시스템 이름·담당자 이름을 앞세우지 말고 "**내 무엇이 → 누구에게 → 왜**" 순서로. 사내에서 부르는 역할 이름(담당자·관리자 따위)은 읽는 사람에게 그 사람이 누구인지로 바꾼다. 왜가 없으면 걱정만 남는다. 왜를 모르면 지어내지 말고 저장소 문서에서 찾고, 없으면 묻는다

## 9. 예시·견본 내용

자리 표시 글, 첫 화면 그림 속 글, 예시 데이터, 빈 화면의 "이렇게 적어요".

- 자리 표시 글은 입력하면 사라지고 이미 채워진 값으로 오해된다 — 꼭 알아야 할 것은 칸 밖에 [23]. GOV.UK는 예시도 칸 안에 두지 말라 하고 [19], Apple은 꼴이 뚜렷한 예(`name@example.com`)를 허용한다 [47]
- 예시 데이터를 직접 다룬 공식 지침은 못 찾음. **기본값:**
  - 예시도 화면의 글이다 — **설명 없이 한 가지로만** 읽혀야 한다
  - 견본은 그 화면이 말하려는 것 하나만 보여 준다. 그 이야기에 필요 없는 낱말은 뺀다
  - 앞뒤 그림(전 → 후, 입력 → 결과)이면 같은 것을 같은 이름으로 불러 이어지게

## 10. 알림

- 중요한 것을 앞에, 무엇을 할 수 있는지. 앱 이름은 이미 보이니 되풀이하지 않는다 [2]
- 길이(안드로이드): 제목 29자·접힌 본문 40자 아래가 안전(영문 기준 — 한글은 폭이 넓어 더 짧게 보고 실제로 확인), 버튼 1~2개 [2]
- 늦게 볼 수 있으니 "오늘·내일"보다 요일·날짜. 정한 시각에 사라지는 알림은 예외 [2]
- 나쁜 소식에 이모지·농담을 쓰지 않는다 [2]

## 11. 두 가지로 읽히는 한국어

짧은 화면 글에서 자주 나는 원인. 1~3은 국립국어원 글 [48][49]·앱인토스 [7], 4~6은 우리 판단(**기본값:**).

| # | 원인 | 보기 | 고치는 법 |
|---|---|---|---|
| 1 | 꾸미는 말이 어디까지 걸리나 | "새 사진과 동영상" | 순서를 바꾸거나 나눈다 |
| 2 | 부사가 어느 동사에 걸리나 | "자동으로 고른 사람에게 보내기" | 걸리는 동사 바로 앞으로 |
| 3 | 명사만 이어 붙임, 앞뒤가 다른 꼴로 이어짐 | "사고 원인 파악과 대책을 마련" | 동사로 푼다 |
| 4 | **일 이름으로 끝나서 할 일인지 된 일인지 모름** | "결제 확인", "서류 제출" | 끝 낱말에 "~하다"가 붙는지 본다. 할 일은 동사로("결제 확인하기"), 된 일은 상태로("결제 확인됨"), 둘 다 아니면 그 낱말을 뺀다 |
| 5 | 숫자·시각이 무엇의 값인지 모름 | "3시 배송" | 무엇의 시각인지 붙인다("3시 도착", "3시에 출발") |
| 6 | 누가 하는지 빠짐 | "확인 후 연락" | 주어를 넣거나 듣는 사람 쪽으로("확인하면 문자로 알려 드려요") |

## 12. 시험해 보는 법

- 소리 내어 읽기 [5][26], 누군가에게 뜻을 설명해 보게 하기 [50]
- 토스의 점검 물음: 다음 화면이 짐작되나 · 뜻 없는 낱말·문장은 없나 · 정말 중요한 것만인가 · 소리 내어 읽어 자연스러운가 · 겁주거나 몰아붙이지 않나 [9]
- 실제 사람에게: 몇 초 보여 주고 무엇을 하는 화면인지 묻기, 글을 주고 알겠는 곳·모르겠는 곳 칠하기 [50·51] — 큰 화면·동의 화면이면 `qa-round` 써 보기에 과업으로 넣는다

## 출처 (2026-12 조사)

1. Material Design 3, Word choice — https://m3.material.io/foundations/content-design/style-guide/word-choice
2. Material Design 3, Notifications — https://m3.material.io/foundations/content-design/notifications
3. Material Design 3, UX writing best practices — https://m3.material.io/foundations/content-design/style-guide/ux-writing-best-practices
4. Material Design 3, Grammar and punctuation(영어용) — https://m3.material.io/foundations/content-design/style-guide/grammar-and-punctuation
5. Apple HIG, Writing — https://developer.apple.com/design/human-interface-guidelines/writing
6. Material Design 1, Writing(구판) — https://m1.material.io/style/writing.html
7. 앱인토스(토스), UI/UX 가이드의 UX 라이팅 — https://developers-apps-in-toss.toss.im/design/consumer-ux-guide.md
8. Material Design 3, Buttons — https://m3.material.io/components/buttons/guidelines
9. 토스, 8가지 라이팅 원칙 — https://toss.tech/article/8-writing-principles-of-toss
10. Atlassian, Language and grammar — https://atlassian.design/foundations/content/language-and-grammar
11. GitHub Primer, ActionMenu / Content — https://primer.style/product/components/action-menu/guidelines/ , https://primer.style/foundations/content
12. Shopify Polaris, Button(옛 주소) — https://polaris.shopify.com/components/actions/button
13. NN/g, UI copy — https://www.nngroup.com/articles/ui-copy/ ; UX writing study guide — https://www.nngroup.com/articles/ux-writing-study-guide/
14. GNOME HIG, Writing style — https://developer.gnome.org/hig/guidelines/writing-style.html
15. GOV.UK Design System, Button — https://design-system.service.gov.uk/components/button/
16. Apple HIG, Alerts — https://developer.apple.com/design/human-interface-guidelines/alerts ; Apple WWDC22 Writing for interfaces — https://developer.apple.com/kr/videos/play/wwdc2022/10037/
17. Apple HIG, Menus — https://developer.apple.com/design/human-interface-guidelines/menus.md ; 반대로 예외 외엔 쓰지 말라는 Microsoft Style Guide, Ellipses — https://learn.microsoft.com/en-us/style-guide/punctuation/ellipses
18. GitHub Docs, 저장소 공개 범위(왼쪽 설명 + 오른쪽 단추) — https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility
19. GOV.UK, Question pages / Text input — https://design-system.service.gov.uk/patterns/question-pages/ , https://design-system.service.gov.uk/components/text-input/
20. Apple HIG, Onboarding — https://developer.apple.com/design/human-interface-guidelines/onboarding
21. NN/g, Onboarding tutorials — https://www.nngroup.com/articles/onboarding-tutorials/
22. Material Design 3, Text fields — https://m3.material.io/components/text-fields/guidelines
23. NN/g, Placeholders in form fields — https://www.nngroup.com/articles/form-design-placeholders/
24. NN/g, Empty states — https://www.nngroup.com/articles/empty-state-interface-design/
25. Apple HIG, Buttons — https://developer.apple.com/design/human-interface-guidelines/buttons
26. GOV.UK, Error message — https://design-system.service.gov.uk/components/error-message/
27. Atlassian, Error messages — https://atlassian.design/foundations/content/designing-messages/error-messages/
28. NN/g, Error message guidelines — https://www.nngroup.com/articles/error-message-guidelines/
29. Material Design 1, Errors(구판) — https://m1.material.io/patterns/errors.html
30. Atlassian, Success messages — https://atlassian.design/foundations/content/designing-messages/success-messages/
31. Apple HIG, Feedback — https://developer.apple.com/design/human-interface-guidelines/feedback
32. Material Design 3, Snackbar — https://m3.material.io/components/snackbar/guidelines
33. Material Design 3, Dialogs — https://m3.material.io/components/dialogs/guidelines
34. Apple HIG, Managing accounts — https://developer.apple.com/design/human-interface-guidelines/managing-accounts
35. NN/g, Login walls — https://www.nngroup.com/articles/login-walls/
36. Airbnb 도움말, 여행 초대 — https://www.airbnb.com/help/article/3801
37. Figma 도움말, Accept invitations — https://help.figma.com/hc/en-us/articles/1500008023902-Accept-invitations
38. Slack 도움말, Join a workspace — https://slack.com/intl/en-gb/help/articles/212675257-Join-a-Slack-workspace
39. Google, Sign in with Google branding(2025-12) — https://developers.google.com/identity/branding-guidelines
40. Apple HIG, Sign in with Apple — https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple
41. Android, Request runtime permissions — https://developer.android.com/training/permissions/requesting
42. Apple HIG, Privacy — https://developer.apple.com/design/human-interface-guidelines/privacy
43. Google Play, Prominent disclosure — https://support.google.com/googleplay/android-developer/answer/11150561
44. GDPR 12조 — https://gdpr-info.eu/art-12-gdpr/
45. ICO, 고지 방법(페이지가 막혀 검색 요약만) — https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/the-right-to-be-informed/what-methods-can-we-use-to-provide-privacy-information/
46. 찾기쉬운 생활법령, 개인정보 수집 동의(검색 요약만) — https://www.easylaw.go.kr/CSP/CnpClsMain.laf?popMenu=ov&csmSeq=1257&ccfNo=2&cciNo=1&cnpClsNo=1 ; 꼴 보기는 개인정보 포털 예시 — https://www.privacy.go.kr/front/per/chk/examInfoViewImproveCOMQ2_1.do
47. Apple HIG, Text fields — https://developer.apple.com/design/human-interface-guidelines/text-fields
48. 국립국어원, 뜻이 분명한 문장(수식·부사어 자리) — https://www.korean.go.kr/nkview/onletter/20060401/09.html
49. 국립국어원, 접속의 형평성 — https://www.korean.go.kr/nkview/nknews/200601/90_6.html
50. Google codelab, Communication guidance(2021) — https://codelabs.developers.google.com/codelabs/material-communication-guidance
51. A List Apart, Testing content — https://alistapart.com/article/testing-content/ ; 5초 시험·칠하기 시험은 2차 자료만 확인

못 읽은 것: Polaris 현행 문서, WP260(EDPB 투명성 지침) 본문, 한국 개인정보 보호법 원문, 국립국어원 『공공언어 바로 쓰기』, Microsoft 한국어 스타일 가이드, KRDS의 글쓰기 지침.
