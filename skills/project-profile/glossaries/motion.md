# 움직임 용어집

사용자는 느낌은 말하지만 이름을 몰라 시키지 못한다. **느낌에서 이름을 찾는 표**다. "뚝 끊겨", "밋밋해", "뜬금없이 떠"처럼 화면이 바뀌거나 눌리는 순간의 말이 나오면 편다.

## 권하는 법

1. **움직임이 답인지부터 본다.** 느리면 속도를, 어디 있는지 모르겠다면 화면 구조를 먼저 고친다. 눌러도 한참 뒤에 바뀌면 서버 답을 기다리지 말고 먼저 바꿔 보이기(optimistic update)다
2. 표에서 가까운 줄을 찾아 **하나만, 많아야 둘** 권한다. 이름과 쉬운 뜻, 어디에 넣나, 넣으면 무엇이 나아지나. 고르지 않은 이름을 늘어놓지 않는다
3. 움직임은 넷 중 하나를 할 때만 넣는다: **어디서 왔는지 잇기 · 눌렸다고 알리기 · 바뀐 것 보이기 · 기다리는 중 알리기.** 한마디로 못 말하면 뺀다
4. **하루에 여러 번 하는 동작에는 안 넣거나 거의 안 느껴지게.** 처음엔 멋져도 곧 기다림이 된다. 움직이는 동안에도 누를 수 있어야 한다
5. 같은 일에는 앱 어디서나 같은 움직임. 시간·곡선·간격 값은 여기 적지 않는다. 원본은 `ux-deslop`의 [tokens.md](../../ux-deslop/references/tokens.md) "움직임"
6. 정해진 하나를 코드에 넣는 일은 개발(`implementation`), 여러 화면의 움직임을 한꺼번에 정하는 일은 `visual-design`에 맡긴다
7. 고른 것은 까닭 한마디와 함께 시각 규칙의 움직임 줄에 적는다. 시각 규칙이 아직 없으면 화면설계서나 작업 기록에 한 줄. 적어 두지 않으면 나중에 `ux-deslop`이 AI 티로 보고 뺄 수 있다

**중요한 변화는 눈에 띄게 알린다.** 사람은 화면이 깜빡이거나 다른 곳을 볼 때 일어난 변화를 큰 것도 놓친다(change blindness, 변화맹). 오류·저장됨·개수 바뀜은 보고 있던 자리 가까이에, 움직임만이 아니라 글이나 색·모양으로도 남긴다.

## 이름 찾기

- ※ 널리 정해진 이름이 아니다. 문서 검색에 잘 안 나오니 개발에 넘길 때 뜻을 같이 적는다
- **기본** 주는 것을 쓰면 됨 · **조금** 주는 것을 이어 붙임 · **직접** 새로 만듦

### 화면이 바뀔 때

| 이렇게 말하면 | 이름과 쉬운 뜻 | 어울리는 곳 | 피할 때 | 안드로이드(Compose) | 웹 |
|---|---|---|---|---|---|
| "누르면 뚝 끊겨", "다른 앱으로 간 것 같아" | **공유 요소**(shared element): 누른 사진이 그대로 커지며 다음 화면의 자리로 간다 | 사진·표지 목록 → 상세 | 두 화면에 같은 그림이 없을 때, 그림이 늦게 떠 빈 칸이 날아갈 때 | 기본 `SharedTransitionLayout`(1.10부터 안정판). 다이얼로그·바텀시트와는 안 이어짐 | 조금 View Transitions |
| "카드가 열리는 느낌이면 좋겠어" | **컨테이너 변형**(container transform): 사진만이 아니라 카드 전체가 넓어져 화면이 된다 | 카드나 + 단추 → 그 내용 | 글이 많은 카드(늘어나며 글이 일그러짐), 자주 여닫는 것 | 기본 `sharedBounds` | 조금 View Transitions |
| "확 바뀌어서 깜짝 놀라", "번쩍해" | **크로스페이드**(crossfade): 앞 것이 흐려지며 새 것이 겹쳐 나타난다. 앞 것이 다 사라진 뒤 나타나면 페이드 스루 | 탭 바꾸기, 빈 화면 → 내용, 그림 바꾸기 | 비슷한 글끼리(겹쳐서 번져 보임) | 기본 `Crossfade`, `AnimatedContent` | 기본 View Transitions, `opacity` |
| "앞으로 간 건지 뒤로 간 건지 모르겠어" | **옆으로 밀기**(shared axis): 다음은 왼쪽으로, 뒤로는 오른쪽으로 같은 방향을 지킨다 | 순서 있는 단계, 앞뒤 화면 | 순서가 없는 탭. 먼 거리를 크게 밀 때 | 조금 `slideIn`·`slideOut` | 조금 |
| "메뉴가 뜬금없이 떠", "어디서 나온 거야" | **누른 자리에서 펼치기**(origin-aware ※): 메뉴가 누른 단추 쪽에서 커진다 | 메뉴, 도움말 | 화면 가운데 뜨는 확인 창 | 기본 `DropdownMenu`, 그 밖은 조금 `transformOrigin` | 조금 `transform-origin` |

### 목록과 배치가 바뀔 때

| 이렇게 말하면 | 이름과 쉬운 뜻 | 어울리는 곳 | 피할 때 | 안드로이드(Compose) | 웹 |
|---|---|---|---|---|---|
| "갑자기 생겼다 없어져" | **나타나고 사라지기**(enter·exit): 짧게 흐려지며 들고 난다. 나갈 때를 더 짧게 | 알림 줄, 펼치는 내용, 오류 글 | 글자를 칠 때마다 바뀌는 것 | 기본 `AnimatedVisibility` | 기본 `@starting-style` |
| "한꺼번에 툭 나와서 밋밋해" | **차례로 나타나기**(stagger): 항목이 조금씩 늦게 이어 나온다 | 처음 여는 화면의 짧은 목록, 결과 발표 | 긴 목록, 스크롤하며 나오는 것, 다시 들어올 때마다 | 조금(순서만큼 늦춤) | 조금 `animation-delay` |
| "지우면 목록이 덜컥해", "순서 바꾸면 헷갈려" | **자리 옮기기**(layout animation, 웹은 FLIP): 남은 항목이 새 자리로 미끄러진다 | 지우기, 순서 바꾸기, 거르기 | 한꺼번에 많이 바뀔 때, 계속 새로 들어오는 목록 | 기본 `animateItem`(항목마다 `key`) | 조금 View Transitions |
| "스크롤하면 위가 자리만 차지해" | **접히는 머리 줄**(collapsing header): 내리면 큰 제목이 작은 줄로 줄어든다 | 큰 사진이나 제목이 있는 상세 | 내용이 짧아 스크롤이 거의 없을 때 | 기본 `TopAppBar`의 스크롤 동작 | 조금 |
| "겹친 카드를 쫙 펼치고 싶어" | **카드 펼치기**(card stack, fan out ※): 겹친 카드가 부채처럼 벌어진다 | 몇 장뿐인 묶음(사진, 티켓) | 여섯 장 넘을 때, 찾으려고 보는 목록 | 직접 | 직접 |

### 누르고 끌 때

| 이렇게 말하면 | 이름과 쉬운 뜻 | 어울리는 곳 | 피할 때 | 안드로이드(Compose) | 웹 |
|---|---|---|---|---|---|
| "눌린 건지 모르겠어" | **눌림 표시**(pressed state, 물결은 ripple): 손이 닿는 즉시 색이나 크기가 살짝 바뀐다 | 누를 수 있는 모든 것. 가장 먼저 권한다 | 누를 수 없는 것에 넣지 않는다 | 기본(Material 부품) | 기본 `:active` |
| "누르는 맛이 없어" | **진동**(haptics): 손에 톡 하고 온다 | 켜고 끄기, 끌어다 놓기, 끝났을 때 | 누를 때마다. 진동만으로 알리지 않는다 | 기본 `LocalHapticFeedback` | 거의 안 됨(아이폰 사파리 없음) |
| "끝에 오면 벽에 부딪힌 것 같아" | **고무줄**(rubber banding, 안드로이드는 stretch overscroll): 끝에서 더 당기면 늘어났다 돌아온다 | 스크롤되는 모든 목록 | 새로 만들지 않는다. 기기가 주는 것을 끄지만 않는다 | 기본(안드로이드 12부터 늘어남, 그 아래는 빛) | 브라우저에 맡김 |
| "휙 던지면 닫혔으면", "스크롤이 뻑뻑해" | **튕기기**(fling): 손을 뗀 속도대로 이어 간다. 시트 닫기는 그 한 가지 쓰임 | 스크롤, 시트 닫기, 넘기기 | 지우기처럼 되돌릴 수 없는 일 | 기본 스크롤, `ModalBottomSheet` | 스크롤은 기본, 시트 닫기는 직접 |
| "어중간하게 걸쳐서 멈춰" | **딱 맞춰 멈추기**(snap): 한 장씩 제자리에 선다 | 사진 넘기기, 카드 줄, 날짜 고르기 | 세로로 긴 글이나 목록 | 기본 `HorizontalPager` | 기본 `scroll-snap` |
| "당겨서 새로 받고 싶어" | **당겨서 새로고침**(pull to refresh) | 새것이 위에 쌓이는 목록 | 저절로 최신인 화면 | 기본 `PullToRefreshBox` | 직접 |
| "꾹 누르면 그것만 보였으면" | **떠오르고 흐려지기**(lift and blur ※): 고른 것이 살짝 커지고 뒤가 흐려진다 | 길게 눌러 여는 미리 보기와 메뉴 | 한 번 누르는 흔한 동작, 느린 기기 | 조금(흐림은 안드로이드 12부터, 그 아래는 어둡게) | 조금 `backdrop-filter` |

### 기다리거나 값이 바뀔 때

| 이렇게 말하면 | 이름과 쉬운 뜻 | 어울리는 곳 | 피할 때 | 안드로이드(Compose) | 웹 |
|---|---|---|---|---|---|
| "눌렀는데 되고 있는 건가?" | **모양 바꾸기**(morph): 한 모양이 다른 모양으로 이어진다. 단추가 빙글 도는 표시로 바뀌는 것은 그 한 예 | 보내기 단추 → 진행 중 → 끝남, 재생 ↔ 멈춤 | 금방 끝나는 일(번쩍거림), 오래 걸려 얼마나 남았는지 보여야 할 때 | 조금(`graphics-shapes`), 단추 안 바꾸기는 기본 `AnimatedContent` | 조금 |
| "빈 화면이 한참 있다 확 나와" | **뼈대 화면**(skeleton, 빛이 지나가면 shimmer): 내용 자리를 회색 칸으로 먼저 보인다 | 자리 모양을 아는 목록과 상세 | 금방 뜨는 화면, 나올 모양을 모를 때 | 직접(간단함) | 조금 |
| "값이 바뀐 줄 몰랐어" | **숫자 굴리기**(rolling numbers ※, odometer·number ticker): 바뀐 자릿수만 위아래로 밀려 바뀐다 | 합계, 점수, 남은 개수 | 계속 바뀌는 값, 정확히 읽어야 하는 순간의 돈 | 조금 `AnimatedContent` | 직접 |

### 움직이는 느낌을 정할 때

| 이렇게 말하면 | 이름과 쉬운 뜻 | 어울리는 곳 | 피할 때 | 안드로이드(Compose) | 웹 |
|---|---|---|---|---|---|
| "움직임이 기계 같아", "딱딱해" | **속도 곡선**(easing): 빠르게 나와 부드럽게 멈춘다 | 모든 움직임. 새 효과를 더하기 전에 이것부터 | 빙글 도는 진행 표시(같은 속도가 맞음) | 기본 | 기본 |
| "더 쫀득했으면", "손을 따라오는 느낌" | **스프링**(spring): 용수철처럼 도착한다. 튀지 않는 스프링도 있다 | 끌다 놓는 것, 도중에 방향이 바뀌는 것 | 튀는 스프링을 글·표·자주 쓰는 메뉴에 | 기본(처음 값은 안 튐) | 조금 `linear()` |
| "너무 얌전해", "장난감 같았으면" | **눌렸다 튀기**(squash and stretch): 눌리면 납작해지고 튀며 길어진다. 부피는 같아 보이게 | 캐릭터, 좋아요, 축하 | 업무 화면, 글이 든 것 | 직접 | 직접 |
| "동작에 힘이 없어" | **예비 동작**(anticipation): 나아가기 직전에 살짝 반대로 움츠린다. 누르기 전이 아니라 **누른 뒤 본동작 직전**이다 | 캐릭터, 한 번 있는 큰 장면 | 보통 단추(늦게 반응하는 것처럼 느껴짐) | 직접 `keyframes` | 직접 `@keyframes` |
| "물방울처럼 붙었다 떨어졌으면" | **끈적이기**(gooey effect): 가까운 모양끼리 액체처럼 이어진다. 탭 표시는 그 한 예 | 장난스러운 앱의 탭 표시나 펼치는 단추 한 곳 | 글 가까이, 느린 기기, 두 곳 이상 | 직접 | 직접(SVG 필터) |
| "화면이 납작해 보여" | **시차**(parallax): 뒤쪽이 천천히 움직여 깊어 보인다 | 그림이 주인공인 첫 화면 한 곳 | 읽는 글 뒤, 어지러움을 느끼기 쉬워 움직임 줄이기에서는 끔 | 조금 | 조금(스크롤 연동 애니메이션) |

## 움직임 줄이기를 켠 사람

어지러움을 느끼는 사람이 켜는 설정이다. 켜져 있으면 **자리 이동·확대·시차·튀기는 빼고 바로 바꾸거나 짧은 흐려지기로** 바꾼다. 눌림 표시, 진행 중 표시, 바뀌었다는 글은 남긴다.

- 안드로이드: "애니메이션 삭제"를 켜면 Compose의 보통 애니메이션은 곧바로 끝난다. 흘러가는 글(`basicMarquee`)과 직접 만든 반복은 따로 확인한다
- 웹: 저절로 안 된다. `prefers-reduced-motion: reduce`에서 바꿔 준다
- 설정과 상관없이, 저절로 시작해 5초 넘게 움직이는 것은 멈출 수 있어야 한다(WCAG 2.2.2)
- 끝났다고 보기 전에 설정을 켜고 하려는 일을 한 번 끝까지 해 본다

## 출처 (2026-12-17 확인)

- 원문을 직접 봄: Compose [공유 요소](https://developer.android.com/develop/ui/compose/animation/shared-elements)(한계 포함), [AnimatedContent·Crossfade](https://developer.android.com/develop/ui/compose/animation/composables-modifiers), [스프링 처음 값](https://developer.android.com/develop/ui/compose/animation/customize), [흐림은 안드로이드 12부터](https://developer.android.com/reference/kotlin/androidx/compose/ui/draw/blur.modifier), [움직임 배율 0](https://developer.android.com/reference/kotlin/androidx/compose/ui/MotionDurationScale)
- 조사 에이전트가 봄: Compose [도형 바꾸기](https://developer.android.com/develop/ui/compose/graphics/draw/shapes)·[목록](https://developer.android.com/develop/ui/compose/lists)·[안드로이드 12 오버스크롤](https://developer.android.com/about/versions/12/overscroll), 웹 [View Transitions](https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available)·[@starting-style](https://developer.mozilla.org/en-US/docs/Web/CSS/@starting-style)·[scroll-snap](https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-snap-type)·[움직임 줄이기](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion), [Apple HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion)(자주 하는 동작, 움직임만으로 알리지 않기), NN/g [애니메이션의 쓸모](https://www.nngroup.com/articles/animation-purpose-ux/)·[변화맹](https://www.nngroup.com/articles/change-blindness/), WCAG [2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)·[2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
- 예비 동작과 눌렸다 튀기는 만화영화의 [12원칙](https://ixdf.org/literature/article/ui-animation-how-to-apply-disney-s-12-principles-of-animation-to-ui-design)에서 왔다. 누른 자리에서 펼치기는 [한 개발자의 글](https://emilkowal.ski/ui/origin-aware-animations)에서 퍼진 이름
- "이렇게 말하면"과 "피할 때"의 많은 줄, 조금·직접의 구분, 위에 없는 부품 이름은 통념과 우리 판단이다. 만들기 전에 `source-driven`으로 쓰는 판의 문서를 확인한다
- 웹에서 문서가 통째로 바뀌는 이동(다른 주소로)은 View Transitions가 되는 브라우저가 더 적다(Chrome 126·Safari 18.2부터)
