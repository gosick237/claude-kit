# 재는 법 — 안드로이드 앱 (Compose)

웹은 [measure.md](measure.md). 앱에는 "계산된 스타일"을 한 번에 주는 창구가 없다. **값은 코드에서, 크기·자리는 기기에서, 색은 화면 그림에서** 나눠 잰다. 도우미 [measure-android.mjs](measure-android.mjs)(Node만 있으면 됨)는 파일을 읽기만 하고 코드·기기를 바꾸지 않는다. 아래 명령은 이 폴더 기준(`M=<이 폴더>/measure-android.mjs`).

확인한 판: 2026-12-16, Compose 1.8대(BOM 2025.05.01) · 안드로이드 API 37 에뮬레이터. `기기에서 봄`이라고 적은 줄은 그때 직접 본 것이다.

## 무엇으로 무엇을 재나

| 볼 것 | 재는 곳 | 못 재는 것·조심할 것 |
|---|---|---|
| 글자 크기·굵기·줄 높이 | 코드(1) | `uiautomator`에는 안 나온다 [1]. 크기를 안 적은 글은 테마·부품 기본값이라 테마 파일과 [tokens](tokens.md) "모바일 앱"의 기본값 표로 채운다. 실제로 그려진 값은 Compose 시험의 `GetTextLayoutResult` [3] |
| 간격 | 코드(1) + 기기 좌표의 차(2) | 부품이 스스로 넣는 여백(버튼 안쪽 등)은 코드에 안 보인다 → 좌표로 |
| 둥글기 | 코드(1) | 기기에서 숫자로 주는 곳을 못 찾음. 부품 기본 모양(버튼의 알약 등)은 화면 그림을 눈으로 |
| 색·대비 | 화면 그림의 픽셀(3) | 그림 위 글자는 바탕이 여러 색이라 자리를 좁혀 여러 번 잰다 |
| 터치 크기 | 기기(2) | 화면 끝·스크롤에 걸린 것은 잘린 값이 나온다 [1] → 스크롤해서 다시 |
| 보이는 크기 | 기기(2)의 `보임` | `Role.Button` 같은 역할이 있는 부품만 나온다. 직접 만든 `clickable`은 `모름` → 화면 그림에서 |
| 잘림(`…`)·겹침 | 화면 그림(글자 100%·200%) | 기기 목록의 글은 화면에서 잘려도 **전체 글**로 나와 거기선 모른다(기기에서 봄: 스크롤 끝에 걸린 제목). 숫자로는 Compose 시험의 `hasVisualOverflow`·`isLineEllipsized` [4] |
| 움직임 | 코드 grep(1의 `무한 움직임`, `spring(`·`tween(`) | 시간·곡선의 느낌은 실기기에서 |

## 0. 무대와 틀 나누기 (먼저)

- **틀** = 글·버튼·막대·칩·카드·여백. **무대** = 제품의 그림·캐릭터·게임 장면·지도·차트. 프로필의 "무대" 칸에 **함수 이름**(예: `Scene`)과 **그 그림을 읽어 주는 설명**(`contentDescription`)을 적어 둔다
- 코드에서: 무대를 그리는 `@Composable`·`DrawScope` 함수. 무대에서만 쓰는 도우미 함수도 같이 적는다. 틀과 같이 쓰면 틀로 둔다
- 기기에서: 무대를 `clearAndSetSemantics`로 묶어 설명 하나를 붙인 앱이면 목록에 **칸 하나**로만 나와 저절로 나뉜다(기기에서 봄)
- **무대 위라도 누르는 것은 틀 규칙을 받는다** — 터치 크기·읽어 주는 이름·글자 크기·대비. 모양·색·기울기는 무대 몫
- 무대 안 글자가 깨지거나 작은 것은 여기서 고치지 않고 **"그림"으로 넘길 것**에 적는다

## 1. 코드의 값 — `code`

```bash
node $M code --stage Scene,Note,road <화면 파일.kt…>   # 그 화면
node $M code <ui 폴더의 .kt 전부>                        # 앱 전체 분포 = 닻
```

- 틀과 무대 분포를 따로 준다. 화면 하나는 값이 몇 개뿐이라 **닻은 앱 전체 분포에서** 고르고, 화면의 값이 거기서 벗어나나를 본다
- 화면이 다른 파일의 부품을 부르면 그 파일도 넣는다(가져오기 줄에서 찾음)
- `크기를 안 적은 Text`: 버튼 안이면 버튼 기본 글자다. **나란한 버튼 중 하나만 기본값이면 굵기가 혼자 다르다** — 자주 나오는 티
- 정규식으로 읽으므로 변수·계산식으로 넘긴 값은 빠진다. `4dp 격자 밖 후보`는 그 줄을 열어 여백이 맞는지 확인하고 센다

## 2. 크기와 자리 — `dump`

```bash
adb shell wm density                      # 420 같은 값. Override가 있으면 그쪽
adb shell uiautomator dump /sdcard/u.xml && adb exec-out cat /sdcard/u.xml > u.xml
node $M dump --density 420 u.xml
```

- dp = px ÷ (density ÷ 160) [2]. 도우미가 바꿔 준다
- **`터치`와 `보임`은 다르다**: Compose는 누르는 것이 48dp보다 작으면 터치 영역을 밖으로 넓히고 [5], 목록의 `clickable` 칸은 그 **터치 영역**이다(Compose 소스의 `touchBoundsInRoot` [6], 기기에서 봄: 터치 48 / 보이는 버튼 40). 그래서 48 이상이라고 보이는 크기까지 괜찮은 것은 아니다
- `왼쪽 시작 줄`로 세로줄 맞춤을, 위아래 좌표의 차로 묶음 간격을 본다
- 글자 없는 버튼이 `이름 없음 !`으로 나오면 읽어 주는 이름이 없다는 신호(부모가 화면 막대처럼 큰 칸이면 무엇인지 화면 그림에서 먼저 확인)
- `ERROR`가 나오면(화면이 아직 움직이는 중) 조금 뒤 다시

## 3. 색과 대비 — `color`

```bash
adb exec-out screencap > s.raw            # -p 없이. PNG가 아니라 픽셀 그대로
node $M color s.raw 478,1881,671,1938     # 2의 "px 칸"을 그대로
```

- 첫 줄이 바탕, 그다음 많은 색이 글자. 사이 색(가장자리 번짐)은 무시한다
- 기준: 글자 4.5:1, 큰 글자(18sp 이상, 굵으면 14sp 이상) 3:1 [7]. 프로젝트에 대비 표가 있으면 그 표가 원본이고 이것은 실제로 그렇게 그려졌나 확인
- 알파·겹친 면까지 다 그려진 뒤의 값이라 코드의 색 이름보다 믿을 만하다

## 4. 바꿔 가며 보기

| 볼 것 | 명령 | 되돌리기 |
|---|---|---|
| 글자 200% | `adb shell settings put system font_scale 2.0` [8] | `… font_scale 1.0`(원래 값을 먼저 `get`) |
| 어두운 테마 | `adb shell cmd uimode night yes` (공식 안내 문서엔 없음, 안드로이드 소스에 있음 [9], 기기에서 봄) | `… night no` |
| 짧은 폰 | `adb shell wm size 1080x1920` [10] | `adb shell wm size reset` |

- 웹의 "넓음·좁음" 자리에 **글자 100%·200%**를 놓는다. 안드로이드 14부터 200%까지 커지고 큰 글자는 덜 커져서 [8-1] 곱하기로 짐작하지 말고 화면으로 본다
- **짧은 폰·200%에서 줄 사이에 딱 맞게 가려진 글**을 찾는다: 스크롤되는 칸과 아래 고정 버튼이 있는 화면은 제목 둘째 줄이 통째로 숨어도 잘린 티가 안 난다(기기에서 봄). 그 글 칸의 아래 끝이 스크롤 칸의 아래 끝과 같으면 가려진 것
- 기기를 여럿이 같이 쓰면 저장소의 순서 규칙(잠금 등)을 먼저 따르고, 바꾼 것은 모두 되돌린다

## 5. 전후 비교

앱에는 웹의 `DS.preview` 같은 주입이 없다.
- **코드로 내는 프로젝트**: 대응 표를 작업 브랜치에 넣어 빌드 → 같은 화면을 1~4로 다시 → 표로
- **문서로 내는 프로젝트**: 버리는 사본에 넣어 빌드할 수 있으면 위와 같이. 못 하면 대응 표에 **"미리 재 보지 않음"**이라고 적고, 넘김에 "고친 뒤 200%·짧은 폰에서 잘림 확인"을 붙인다. 재 보지 않은 예외를 짐작으로 만들지 않는다

## 6. 웹 말 → 앱 말 ([signs](signs.md)를 읽을 때)

| 웹 | Compose에서 볼 것 |
|---|---|
| `transition: all`, hover 확대 | hover 없음. 누름 확대·`animateContentSize` 남발, 정한 기록 없이 튀는 `spring`(`DampingRatio…Bouncy`. 처음 값은 안 튄다) |
| 그라디언트·발광 | `Brush.*Gradient`, 색을 준 `shadow`·`drawBehind` |
| 유리 카드 | `blur`·반투명 면 겹침 |
| 완전 둥근 알약 | `CircleShape`·`RoundedCornerShape(50)`. Material 버튼의 기본 모양은 알약이라 그 자체로는 티가 아니다 |
| 이모지 아이콘 | `Text("🍜")` 꼴. `Icons.*`·`painterResource`는 아이콘 |
| `lang`·`word-break` | `TextStyle`의 `lineBreak`·`localeList`(테마 한 곳에 있나) |
| `prefers-reduced-motion` | 시스템 "애니메이션 삭제"를 켠 상태 |

## 7. 더 정확히 잴 때 (프로젝트에 이미 있을 때만)

새 의존성은 이 스킬이 넣지 않는다 — 필요하면 제안으로.
- Compose 시험: `GetTextLayoutResult`(글자 값·넘침), `assertTouchHeightIsEqualTo`(터치), `captureToImage`(픽셀) [3·4·11]
- 접근성 자동 검사: `enableAccessibilityChecks()` — Compose 1.8부터, 이름표·대비·터치 크기 [12]. 앱으로는 Accessibility Scanner [13]
- Layout Inspector(안드로이드 스튜디오): 부품의 크기와 넘긴 값. 손으로 하나씩 [14]
위 셋은 문서로만 확인했다(써 보지 않음).

## iOS

**확인 못 함** — 기기도 도구도 없어 재 보지 않았고, Apple 문서 본문도 열지 못했다. 9단계와 판단 순서, "코드의 값 / 화면 크기 / 픽셀" 나눔은 그대로 쓰되 무엇이 나오는지는 첫 프로젝트에서 확인해 이 절을 채운다. 실마리(검색 요약만 봄): 터치 기준 44×44pt, Xcode 15부터 UI 시험의 `performAccessibilityAudit()`가 대비·터치 영역·글자 잘림을 본다(https://developer.apple.com/videos/play/wwdc2023/10035/).

## 근거
1. `uiautomator dump`가 쓰는 속성, 보이는 만큼 잘린 `bounds`: https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/cmds/uiautomator/library/core-src/com/android/uiautomator/core/AccessibilityNodeInfoDumper.java
2. px·dp: https://developer.android.com/training/multiscreen/screendensities
3. https://developer.android.com/reference/kotlin/androidx/compose/ui/semantics/SemanticsActions
4. https://developer.android.com/reference/kotlin/androidx/compose/ui/text/TextLayoutResult
5. https://developer.android.com/develop/ui/compose/accessibility/api-defaults
6. https://github.com/androidx/androidx/blob/androidx-main/compose/ui/ui/src/androidMain/kotlin/androidx/compose/ui/platform/AndroidComposeViewAccessibilityDelegateCompat.android.kt
7. 대비·48dp: https://developer.android.com/guide/topics/ui/accessibility/apps
8. https://developer.android.com/training/tv/accessibility · 8-1. https://developer.android.com/about/versions/14/features
9. https://android.googlesource.com/platform/frameworks/base/+/master/services/core/java/com/android/server/UiModeManagerService.java
10. https://developer.android.com/games/playgames/graphics
11. https://developer.android.com/reference/kotlin/androidx/compose/ui/test/package-summary
12. https://developer.android.com/develop/ui/compose/accessibility/testing
13. https://support.google.com/accessibility/android/answer/6376570
14. https://developer.android.com/develop/ui/compose/tooling/debug
