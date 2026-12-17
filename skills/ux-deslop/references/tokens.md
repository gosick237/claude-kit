# 기준 수치

heydamir/unslop `references/tokens.md`·`cjk.md`(CC BY 4.0)의 기본값을 정리한 것. **프로젝트에 값이 있으면 그 값이 이긴다** — 여기 수치는 프로젝트에 값이 없을 때, 또는 분포에서 단계를 고를 때 가까운 쪽을 정하는 데만 쓴다.

## 간격 (4px 격자)
- 단계: 4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64 · 80 · 96 · 128
- 컨트롤 안 4–12, 관련 항목 2–8, 묶음 12–24, 구역 32–64(랜딩 80–128)
- 줄 높이: 촘촘 32, 기본 36, 누르기 40–44. 메뉴 줄 32–36, 줄 사이 2–4
- 칩·알약 안쪽 위아래 2는 흔한 예외(작은 글자 줄 높이 맞춤)
- 사이드바 240–280, 페이지 여백 24–32, 위 막대 56–64(도구 화면은 40–48도 흔함)

## 글씨 (라틴 기본)
| 역할 | 크기 / 줄 높이 | 굵기 |
|---|---|---|
| 작은 라벨·숫자 | 12 / 16 | 400 |
| 보조·캡션 | 13–14 / 20 | 400 |
| 본문·메뉴 | 14–15 / 20–22 | 400–500 |
| 로고 | 16–18 / 1 | 500–600 |
| 카드 숫자 | 28–32 / 1 | 500, tabular |
| 페이지 제목 | 28–36 / 1.15 | 400–500 |
| 히어로 | 56–72(모바일 36–44) / 1.02–1.08 | 400–500 |
- 자간: 16px 아래 0(흐린 작은 글자 0.01em까지), 40px+ −0.02em, 56px+ −0.03em
- 굵기 400·500(600 드묾), 700–900 없음

## 글씨 (한국어·CJK)
- 글꼴: 문자권 전용 글꼴(한국어 Pretendard·Noto Sans KR·IBM Plex Sans KR, 일본어 Noto Sans JP, 중국어 Noto Sans SC/TC). 라틴 전용 글꼴만으로는 안 됨. 루트 `lang`(ko·ja·zh-Hans·zh-Hant)
- 굵기 셋까지(400·500·700), 제목 600–700 보통. **라틴의 400·500 규칙은 라틴만**
- **글꼴이 실제로 가진 굵기를 확인**: 시스템 글꼴(예: 맑은 고딕 = 400·700뿐)은 없는 굵기를 가까운 것으로 그림 → 600과 700이 섞이면 한글은 같고 영문만 달라 보임. 그럴 땐 가진 굵기 둘만
- 본문 줄 높이 1.5–1.7, 자간 0(제목 −0.01~−0.02em까지)
- 줄바꿈: 한국어 `word-break: keep-all` + `overflow-wrap: anywhere`(긴 코드·주소). 일본어·중국어 `line-break: strict`. 짧은 제목 `text-wrap: balance`
- 기울임 없음(가짜 기울임). 문장은 마침표 유지, 라벨은 없음
- 문장 부호: 한국어는 라틴 부호, 일본어·번체는 낫표·전각, 간체는 굽은 따옴표·전각. 한 화면에 섞지 않음

## 둥글기
- 키·태그·작은 단추 4–6 · 줄·입력·단추 8–10 · 카드 12–16 · 패널·창 14–20
- 안쪽 = 바깥 − 여백(최소 4). 버튼끼리 같은 둥글기
- 분포에서 고를 땐 세 단(작게·보통·크게)으로 모으는 게 가장 덜 흔들림

## 테두리·그림자
- 가는 선: 글자색 6–10%
- 밝은 테마: 작은 것 `0 1px 2px rgba(0,0,0,.05)`, 뜬 것 `0 8px 24px rgba(0,0,0,.06)`
- 어두운 테마: 그림자 대신 면 단계 + 가는 선, 고른 줄·단추만 `inset 0 1px 0 rgba(255,255,255,.12)`

## 색 (프로젝트에 팔레트가 없을 때만)
- 무채색 단계 하나(흑연·따뜻함·잉크 중), 글자 역할 셋, 강조 하나(글자 4.5:1)
- 어두운 흑연: 바탕 #141415 · 카드 #19191b · 띄움 #232325 · 글자 #ededed / #a1a1a6 / #85858b
- 밝은 흑연: 바탕 #fafafa · 카드 #ffffff · 띄움 #f4f4f5 · 글자 #171717 / #525252 / #737373
- 상태: 좋음 #16a34a(어두움 #4cc38a), 나쁨 #dc2626(어두움 #e5484d)

## 아이콘
- 16 또는 18px, 선 1.5, `currentColor`, 아이콘–글자 간격 6–10. 칩 안은 한 단계 작게(14)

## 움직임
- 곡선 하나 `cubic-bezier(.22, 1, .36, 1)`
- hover·누름·켜고 끄기 120–180ms, 메뉴·도움말 160–220ms, 들어옴·배치 300–500ms
- 차례로 나타남(stagger) 40–60ms 간격, 여섯 개까지. 들어올 때 6–12px 올라옴, 누름 0.97–0.98
- transform·opacity·color만. 움직임 줄이기면 자리·크기 변화는 0, 색과 짧은 흐려지기만. 이름과 쓸 곳은 [움직임 용어집](../../project-profile/glossaries/motion.md)

## 모바일 앱 (안드로이드 Material 3)
위 간격 단계·글자 단계 수·둥글기 세 단·색·움직임은 앱에도 그대로 쓰고 px를 dp·sp로 읽는다. **웹 화면에만 맞는 값**(사이드바, 페이지 여백, 줄 높이 32–36, 히어로, hover)은 쓰지 않는다. 프로젝트 토큰 → 아래 기본값 순.

- 누르는 것: 터치 48dp 이상(https://developer.android.com/guide/topics/ui/accessibility/apps). 보이는 크기는 더 작아도 된다 — 프로젝트가 정한 하한이 있으면 그 값
- 크기를 안 적은 글의 Material 기본값(크기/줄 높이 sp): headlineSmall 24/32 · titleLarge 22/28 · titleMedium 16/24 · bodyLarge 16/24 · bodyMedium 14/20 · bodySmall 12/16 · labelLarge 14/20 · labelMedium 12/16 · labelSmall 11/16. title 작은 둘과 label은 굵기 Medium(https://developer.android.com/develop/ui/compose/designsystems/material3). 버튼 글자는 labelLarge. 앱의 `Typography`가 덮었으면 그 값
- 둥글기 기본 단계: 4 · 8 · 12 · 16 · 28 · 완전 둥금(https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ShapeTokens.kt)
- 폭 구분: 600dp 미만이 보통 폰, 600–840 중간, 그 위 넓음(https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes)
- iOS 값은 확인하지 못했다
