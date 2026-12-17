# 기준과 근거

2026-12-17 확인. **저장소 값이 이긴다.** 간격 단계, 한국어 글자 굵기·줄 높이, Material 기본 글자 크기, 둥글기 단계는 `ux-deslop`의 `references/tokens.md`에 이미 있으니 거기를 본다. 여기에는 순서·강약·테마에 필요한 것만.

## 위계
- 크기는 세 가지 안팎, 가장 큰 요소는 둘까지 [2]. 흐리게 보면 무엇이 먼저 서는지 드러난다 [3]
- 한글은 줄 간격 150% 이상(공공 웹 기준) [4]
- 크기 차이가 작으면 크기만으로 나누지 않고 굵기·색·위 여백을 같이 쓴다. 몇 배부터 달라 보이는지는 공식 숫자를 찾지 못했으니 캡처에서 본다

## 색과 강조
- 강조를 더하기 전에 중립색의 세기와 글자 굵기로 나눈다. Material도 `surface` 위 `onSurfaceVariant`와 굵기를 길로 든다 [5]
- Material의 나눔: `primary`는 눈에 띄는 버튼과 켜진 상태, `secondary`는 덜 눈에 띄는 것(칩), `tertiary`는 균형·주의 [5]. 브랜드 색 셋을 이 셋에 하나씩 꽂으라는 뜻이 아니다. 문서의 길은 원천 색에서 밝기 단계를 만드는 것이다 [5]
- 면과 글자는 짝으로: `primaryContainer` 위에는 `onPrimaryContainer` [5]
- **못 찾은 것**: "한 화면에 강조색 몇 번"의 공식 숫자. m3.material.io 본문은 읽지 못했다

## 대비와 크기 (WCAG 2.2)
- 글자 4.5:1, 큰 글자(18pt 이상, 굵으면 14pt 이상) 3:1 [6] · 컨트롤 테두리, 선택 표시, 뜻 있는 아이콘 3:1 [7]
- 글자를 200%로 키워도 내용과 기능이 남는다 [8] · 색만으로 알리지 않는다 [9]
- 안드로이드 14부터 글자 확대는 200%까지이고 큰 글자는 덜 커진다 [10]. 그래서 200%에서는 **크기 차이로 세운 위계가 약해진다** → 굵기·여백이 같이 받쳐야 한다(뒤 문장은 우리 추론). 줄 높이는 sp, 여백은 dp

## 테마에 걸렸나

**Compose**
- `MaterialTheme(colorScheme, typography, shapes)`에 우리 값이 들어가는지 테마 파일을 연다. `Typography()`를 만들고 크기를 안 덮었으면 **Material 기본 크기가 걸린 것**이다
- 크기를 안 적은 `Text`는 `bodyLarge`를 받는다 [11]. `Typography`만 바꿔도 이런 글은 바뀌고, `fontSize`를 직접 적은 글은 안 바뀐다
- 직접 적은 값: 분포는 `ux-deslop`의 `measure-android.mjs code`. 수만 셀 때

```bash
grep -rEo 'fontSize *= *(if[^,]*)?[0-9.]+\.sp' <ui 폴더> --include=*.kt | wc -l
grep -rEo 'Color\(0x' <ui 폴더> --include=*.kt | grep -v '/theme/' | wc -l
```

**웹**: 토큰 파일 밖의 색·크기 값

```bash
grep -rEo '#[0-9a-fA-F]{3,8}\b|font-size: *[0-9.]+(px|rem)' <스타일 폴더> --include=*.css | grep -v '<토큰 파일>' | wc -l
```

수는 전후를 견주는 데만 쓴다. 제품 그림(무대 — 뜻은 `ux-deslop` 핵심 생각 4)을 그리는 파일은 뺀다.

## 출처
1. 테두리보다 여백 먼저: https://www.nngroup.com/articles/common-region/
2. https://www.nngroup.com/articles/principles-visual-design/
3. https://www.nngroup.com/articles/visual-hierarchy-ux-definition/
4. https://www.krds.go.kr/html/site/style/style_03.html
5. https://developer.android.com/develop/ui/compose/designsystems/material3
6. https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
7. https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html
8. https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html
9. https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html
10. https://developer.android.com/about/versions/14/features
11. https://raw.githubusercontent.com/androidx/androidx/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/MaterialTheme.kt

## 읽어 본 스킬 (생각만 참고, 문장은 새로 씀)
- ivan-magda/mobile-design-skills(MIT): 힘줄 곳 한두 곳만, 나머지는 중립 면. 새 안드로이드 표현·움직임 중심이라 그대로는 안 씀
- nextlevelbuilder/ui-ux-pro-max-skill(MIT): 규칙 원본 하나와 화면별 예외. Compose 자료는 대부분 구조·성능이고 테마는 세 줄
- wshobson/agents `visual-design-foundations`(MIT): 웹 전용, 위계 절 없음
- design 플러그인 `design-critique`·`design-handoff`(라이선스 파일 못 찾음): 첫인상 먼저, 값 대신 토큰 이름으로 넘기기
- android/skills(Apache-2.0): 시각·테마 스킬을 찾지 못함
- anthropics/skills `frontend-design`: AI가 흔히 내는 기본 조합을 먼저 의심하기
