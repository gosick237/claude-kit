# 아이콘 자리별 규격

2026-12-17에 공식 문서에서 읽은 값. 규격은 바뀌니 **스토어에 올리기 직전에는 링크를 다시 연다**. 저장소에 규격 문서가 있으면 그것이 먼저.

| 자리 | 크기·꼴 | 안전한 자리 | 하지 말 것 |
|---|---|---|---|
| 안드로이드 적응형 아이콘 [1] | 전경·배경 두 층, 각 108×108dp. 벡터 권장 | 로고 48~66dp. 바깥 18dp는 잘리거나 움직임에 쓰임 | 층에 마스크·그림자 넣기 |
| 안드로이드 테마 아이콘(13+) [1] | 단색 층 하나(`<monochrome>`) | 위와 같음 | 색으로만 구별되는 모양. 층이 없으면 최신 판에서는 시스템이 만들어 버림 |
| Google Play 아이콘 [2] | 512×512px, 32비트 PNG, sRGB, 1024KB 이하, 꽉 찬 정사각형 | 모서리는 Play가 둥글게 자름 | 둥근 모서리·그림자 직접 넣기, 순위·할인 글 |
| 애플 앱 아이콘(iOS·iPadOS·macOS) [3] | 1024×1024px 정사각형, 층으로 나눔 | 모양은 시스템이 자름 | 모서리 직접 자르기, 아주 얇은 선, 꼭 필요하지 않은 글자. 어두움·투명·한 색 모습에서도 같은 모양이어야 함 |
| 웹 설치 아이콘(maskable) [4] | manifest에 `"purpose": "maskable"` | 가운데 원(반지름 = 너비의 40%) | 일반 아이콘을 그대로 maskable로 쓰기 |

- 안드로이드 알림 작은 아이콘, 웹 파비콘은 공식 규격을 이번에 확인하지 못했다 → 쓸 때 공식 문서를 찾아 이 표에 더한다. 파비콘은 최소한 16px에서 알아보는지 본다

## 상표·저작권을 말할 때의 근거
- 등록이 거절되는 가장 흔한 까닭은 이미 있는 상표와 헷갈릴 만큼 비슷한 것. 미국 특허상표청도 출원 전에 찾아보라고 한다 [5]. 검색이 깨끗해도 보장은 아니다
- 미국 저작권청(2025-01): 지시문만 넣어 얻은 결과에는 저작자가 인정되지 않고, 사람이 고르고 고친 부분은 보호될 수 있다 [6]
- 둘 다 미국 기준이다. **한국 기준은 확인하지 못했다**

## 출처
1. https://developer.android.com/develop/ui/views/launch/icon_design_adaptive
2. https://developer.android.com/google-play/resources/icon-design-specifications
3. https://developer.apple.com/design/human-interface-guidelines/app-icons
4. https://web.dev/articles/maskable-icon
5. https://www.uspto.gov/trademarks/basics/why-search-similar-trademarks
6. https://www.copyright.gov/newsnet/2025/1060.html

## 일하는 순서에 참고한 것 (생각만, 문장은 새로 씀)
- ArnavPuri/designskills `brand-identity`(MIT): 특징 하나, 글자 로고는 서체로, 생성 그림은 닮음 확인 뒤
- kaankiziltug/logo-design-skill(MIT, 소개글로 읽음): 개념 여럿 중 가장 다른 것만 그리기, 흑백 먼저, 작은 크기·나란히 놓기 검수
- rampstackco/claude-skills `brand-identity`: 쓸 곳 목록 먼저, 실제 자리에 대 보기
- A List Apart의 스타일 타일(https://alistapart.com/article/style-tiles-and-how-they-work): 완성 화면 대신 방향 판
