# 아이콘 한 벌 만들기

컬러 이모지를 UI 아이콘으로 쓰면 OS마다 모양이 다르고, 단색 기호와 한 줄에 섞이며, 크기·색을 글자에 맞출 수 없다. 한 벌의 선 아이콘으로 바꾼다. 외부 세트(lucide 등)를 쓸지 직접 그릴지는 프로필의 권한·외부 자원 규칙에 따른다. 직접 그릴 때 아래 규격과 시작 세트를 쓴다.

## 규격

| 항목 | 값 |
|---|---|
| 그리드 | `viewBox="0 0 16 16"`, 안전 영역 1.5–14.5 |
| 선 | `stroke-width: 1.5`, `stroke-linecap: round`, `stroke-linejoin: round`, 채움 없음 |
| 색 | `stroke: currentColor` — 글자색을 따라감(상태색·hover가 저절로) |
| 크기 | 막대·단추 16px, 칩 안 14px, 큰 빈 상태 24px(같은 그림을 키움) |
| 점 | 길이 0 선(`M8 11.6v0`) + 조금 굵게(1.75) — 원보다 선 끝과 어울림 |
| 이름 | `i-<모양>`(`i-bell`) — 같은 그림을 여러 뜻에 쓰므로 모양 이름이 덜 헷갈림. 한 벌 안에서 한 방식으로 |
| 접근성 | `<svg aria-hidden="true">` + 글자 또는 단추 `aria-label`이 원본 |

쓰는 꼴(스프라이트 한 번, 쓸 때 `<use>`):

```html
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs> …symbol들… </defs></svg>
<button><svg class="i" aria-hidden="true"><use href="#i-bell"/></svg>호출함</button>
```
```css
.i { width:16px; height:16px; flex:none; fill:none; stroke:currentColor; stroke-width:1.5; stroke-linecap:round; stroke-linejoin:round; vertical-align:-3px }
```

## 그리기 요령

- 한 아이콘에 선 2~4개. 16px에서 1px 넘게 붙은 평행선은 뭉개짐 → 간격 2.5 이상
- 같은 무게로 보이게: 원은 r 6, 네모는 9–11 폭, 세모는 꼭짓점이 영역 끝까지
- 모서리 둥글기 1.5(네모), 다른 둥근 모양과 맞춤
- 두 테마·두 크기(14·16)에서 한 번씩 눈으로 확인. 목업 한 장에 옛 기호 → 새 아이콘 표로

## 대응 표 만들기

1. `DS.icons()`의 `emoji`와 `variants`로 목록을 뽑는다
2. 한 줄씩: 지금 기호 · 아이콘 이름 · 뜻 · 쓰는 곳(파일·부품)
3. **바꾸지 않는 것**을 적는다: 상태 기호처럼 글자 자체가 어휘인 것(●○), 라이브러리가 넣은 것(탭 닫기 ×), 제품 그림 속 이모지(무대)
4. 같은 뜻 변형은 하나로 모음

## 시작 세트 (직접 그림, 자유롭게 씀)

뜻과 모양: 메뉴(줄 셋) · 사람들 · 건물 · 종 · 설정(슬라이더) · 경고(세모) · 정보(원 i) · 고정(압정) · 받은편지함 · 급함(번개) · 링크 · 할 일(클립보드) · 대화(말풍선) · 확인 · 닫기·실패(X) · 중단(네모) · 멈춤(두 줄) · 맞춤(네 모서리) · 찾기(조준) · 막힘(원 사선) · 올리기(화살표 + 줄) · 사람 더하기 · 물음(원 ?)

```html
<symbol id="i-menu" viewBox="0 0 16 16"><path d="M2.5 4h11M2.5 8h11M2.5 12h11"/></symbol>
<symbol id="i-people" viewBox="0 0 16 16"><circle cx="6" cy="5.5" r="2.25"/><path d="M1.75 13.25c.4-2.3 2.1-3.75 4.25-3.75s3.85 1.45 4.25 3.75"/><path d="M10.25 3.4a2.25 2.25 0 0 1 0 4.2M11.75 9.8c1.3.5 2.2 1.7 2.5 3.45"/></symbol>
<symbol id="i-office" viewBox="0 0 16 16"><path d="M2.5 14V3.5l5-1.75V14M7.5 5.5h6V14M1.5 14h13"/><path d="M4.5 5.5v0M4.5 8v0M4.5 10.5v0M10 8v0M10 10.5v0M11.5 8v0M11.5 10.5v0" stroke-width="1.75"/></symbol>
<symbol id="i-bell" viewBox="0 0 16 16"><path d="M4 11.5V7.25a4 4 0 0 1 8 0v4.25l1.25 1.25H2.75z"/><path d="M6.5 14.25a1.6 1.6 0 0 0 3 0"/></symbol>
<symbol id="i-sliders" viewBox="0 0 16 16"><path d="M2.5 4.5h5M10.5 4.5h3M2.5 11.5h2M7.5 11.5h6"/><circle cx="9" cy="4.5" r="1.5"/><circle cx="6" cy="11.5" r="1.5"/></symbol>
<symbol id="i-warn" viewBox="0 0 16 16"><path d="M8 2.25 14.25 13.5H1.75z"/><path d="M8 6.5v3M8 11.6v0" stroke-width="1.75"/></symbol>
<symbol id="i-info" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6"/><path d="M8 7.25V11M8 5v0" stroke-width="1.75"/></symbol>
<symbol id="i-pin" viewBox="0 0 16 16"><path d="M5.5 2.25h5M6.5 2.25v4l-2 2.5h7l-2-2.5v-4M8 8.75v5"/></symbol>
<symbol id="i-inbox" viewBox="0 0 16 16"><path d="M2.25 9.5 4 3.5h8l1.75 6v3.25H2.25z"/><path d="M2.25 9.5h3.5l.75 1.5h3l.75-1.5h3.5"/></symbol>
<symbol id="i-bolt" viewBox="0 0 16 16"><path d="M9 1.75 3.75 9h4l-1 5.25L12.25 7h-4z"/></symbol>
<symbol id="i-link" viewBox="0 0 16 16"><path d="M7 9a2.75 2.75 0 0 0 4 0l2-2a2.75 2.75 0 0 0-4-4l-.75.75"/><path d="M9 7a2.75 2.75 0 0 0-4 0l-2 2a2.75 2.75 0 0 0 4 4l.75-.75"/></symbol>
<symbol id="i-task" viewBox="0 0 16 16"><rect x="3" y="2.75" width="10" height="11.5" rx="1.5"/><path d="M6 2.75V2h4v.75M5.75 7.5h4.5M5.75 10.5h3"/></symbol>
<symbol id="i-chat" viewBox="0 0 16 16"><path d="M2.5 3.5h11v7.25H7l-3 2.5v-2.5H2.5z"/></symbol>
<symbol id="i-check" viewBox="0 0 16 16"><path d="m3 8.5 3.25 3.25L13 4.75"/></symbol>
<symbol id="i-x" viewBox="0 0 16 16"><path d="m4 4 8 8M12 4l-8 8"/></symbol>
<symbol id="i-stop" viewBox="0 0 16 16"><rect x="3.5" y="3.5" width="9" height="9" rx="1.5"/></symbol>
<symbol id="i-pause" viewBox="0 0 16 16"><path d="M6 3.5v9M10 3.5v9"/></symbol>
<symbol id="i-fit" viewBox="0 0 16 16"><path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10"/></symbol>
<symbol id="i-locate" viewBox="0 0 16 16"><circle cx="8" cy="8" r="4.25"/><path d="M8 1.5v2.25M8 12.25v2.25M1.5 8h2.25M12.25 8h2.25"/></symbol>
<symbol id="i-block" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6"/><path d="m3.75 12.25 8.5-8.5"/></symbol>
<symbol id="i-push" viewBox="0 0 16 16"><path d="M8 11V2.75M4.75 6 8 2.75 11.25 6M2.75 13.5h10.5"/></symbol>
<symbol id="i-user-plus" viewBox="0 0 16 16"><circle cx="6.5" cy="5.25" r="2.5"/><path d="M1.75 13.5c.4-2.4 2.3-4 4.75-4 1 0 1.9.25 2.6.75M12 9v4.5M9.75 11.25h4.5"/></symbol>
<symbol id="i-decide" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6"/><path d="M6.25 6.25a1.85 1.85 0 1 1 2.5 1.7c-.5.2-.75.6-.75 1.05v.25M8 11.4v0" stroke-width="1.6"/></symbol>
```
