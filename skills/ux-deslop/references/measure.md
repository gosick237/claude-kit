# 재는 법 — 웹

안드로이드 앱은 [measure-android.md](measure-android.md).

스크린샷은 줄어 보이고 사람 눈은 0.5px·600/700 차이를 못 본다. 판단은 **계산된 스타일의 분포**로 한다. 도우미 [measure.js](measure.js)를 페이지에 붙여 넣으면 `window.DS`가 생긴다(내장 브라우저 `javascript_tool`, 또는 DevTools 콘솔). 페이지·코드를 바꾸지 않는다(미리보기는 스타일을 잠시 바꾸고 `DS.restore()`로 되돌림).

## 넣기

`javascript_tool`에 measure.js 내용을 그대로 보낸다(파일을 Read해서 글로). 돌려받는 줄 `DS 준비됨…`이 보이면 됐다. 페이지를 새로 고치면 다시 넣는다.

## 1. 글씨 — `DS.type({ exclude })`

- `exclude`: **사용자·데이터가 쓴 내용** 선택자(글 본문, 댓글, 문서 미리보기 등). 그 안의 이모지·굵기는 UI가 아니다. 프로필에 적어 둔다
- 돌려줌: `sizes`·`weights`·`lineHeights`·`families`(요소 수 순), `halfPx`(0.5px 값), `lang`, `wordBreak`
- 읽는 법: 상위 2~3개 크기가 닻. 나머지가 닻에서 1px 안이면 합칠 후보. `weights`에 600과 700이 함께 있으면 글꼴이 둘 다 가졌는지 확인(tokens.md 글씨 CJK)

## 2. 간격·둥글기 — `DS.box({ exclude, grid: 4 })`

- 돌려줌: `padding`·`gap`·`margin`·`radius` 분포, `offGrid`(격자 밖 값, 2px 이하는 뺌)
- 둥글기는 분포를 세 단(작게·보통·크게)으로 접어 보고, 각 단의 최빈값을 닻으로
- 어느 선택자가 격자 밖인지는 코드 grep으로(예: `padding[^;]*\b(3|5|7|9)px`)

## 3. 아이콘 — `DS.icons({ exclude })`

- `emoji`: `이모지 요소` → 개수. 요소 이름으로 어느 부품인지 보임(앱 막대 단추, 칩 등)
- `variants`: 같은 뜻 기호가 둘 이상 쓰인 묶음(✓/✔, ✗/✕/× 등)과 개수
- 이모지가 **데이터에서 온 것**인지 확인: 서버·DB가 만든 글자(상태 줄 등)면 바꾸는 곳은 그리는 쪽(웹) — 저장된 글자는 낭독·복사에도 쓰이니 남기는 편이 안전

## 4. 넘침 — `DS.overflow({ sel })`

- `cut`: 말줄임으로 잘린 요소 수, `spill`: 넘쳐 보이는 글, `pageX`: 페이지 가로 넘침(px)
- 전·후 비교의 기준선. 넓음·좁음 폭 둘 다 잰다
- 고정 폭 부품(이름표·탭·막대)을 따로 보고 싶으면 `sel`로 좁힘

## 5. 미리보기 — `await DS.preview(map, extra)` · `DS.restore()`

같은 출처의 모든 스타일시트(`<link>`·`<style>`)에서 속성 값을 대응 표대로 바꿔 주입한다. 다른 출처(CDN) 시트는 건너뛴다.

```js
await DS.preview({
  'font-size': { '10px': '12px', '11.5px': '12px', '12.5px': '13px', '13.5px': '14px' },
  'font-weight': { '500': '400', '600': '700' },
  'border-radius': { '3px': '4px', '6px': '8px', '10px': '8px', '14px': '12px' },
}, 'body { word-break: keep-all; overflow-wrap: anywhere }')
```

- `font` 줄임 꼴의 크기도 같이 바뀜. 간격은 값만 바꾸면 의도가 깨지기 쉬워 보통 넣지 않는다(손으로)
- 예외 시험은 `extra`에 선택자로: `.tag { font-size: 12px }`
- 끝나면 `DS.restore()`

## 6. 전후 — `await DS.compare(map, extra, measure?)`

`measure` 기본값은 `{ type, overflow }`. 돌려받은 `before`·`after`를 표로 옮긴다(종류 수, `cut`, `pageX`). **`cut`이 늘면 그 목록(`cutList`)이 예외 후보**. 끝나면 `DS.restore()`.

## 7. 화면 크기·테마

- 넓음 1440×900, 좁음은 프로젝트의 좁은 창 기준 바로 위(예: 820×1000) — 내장 브라우저 `resize_window`(+ `colorScheme`), 끝나면 원래대로
- 확대 200%: 창 폭을 **반으로** 줄여 다시 본다(1280 → 640). 브라우저를 200%로 키우면 쓸 수 있는 폭이 반이 되는 것과 같다. `DS.overflow`로 잘림을 재고 캡처를 남긴다
- 브라우저 창이 화면에 안 보이면 `requestAnimationFrame`이 느려 움직이는 부품 측정이 거짓으로 나올 수 있음 — 그런 값은 "못 본 것"으로

## 8. 대비

아래를 붙여 넣으면 기준에 못 미치는 글을 낮은 것부터 준다. 바탕이 반투명으로 겹쳐도 계산한다. 테마마다 한 번씩.

```js
(() => {
  const x = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })
  const put = c => { x.fillStyle = c; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3) }
  const lum = p => p.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0)
  const out = []
  for (const el of document.querySelectorAll('body *')) {
    const t = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.data.trim()).join(' ').trim()
    if (!t || !el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue
    const s = getComputedStyle(el), up = []
    for (let e = el; e; e = e.parentElement) up.unshift(getComputedStyle(e))
    let bg = put('#fff'); up.forEach(u => { bg = put(u.backgroundColor) })
    const a = lum(bg), b = lum(put(s.color)), r = (Math.max(a, b) + .05) / (Math.min(a, b) + .05)
    const px = parseFloat(s.fontSize), need = px >= 24 || (px >= 18.66 && s.fontWeight >= 700) ? 3 : 4.5
    if (r < need) out.push({ 글: t.slice(0, 30), 대비: +r.toFixed(2), 기준: need, 확인: up.some(u => u.backgroundImage !== 'none') ? '그림 바탕 — 눈으로' : '' })
  }
  return out.sort((p, q) => p.대비 - q.대비)
})()
```

못 보는 것: 글 뒤에 그림이나 겹쳐 놓은 다른 요소가 있는 곳, 부모의 `opacity`, 입력칸 자리 표시 글, 테두리·아이콘(3:1). 못 쓰게 된 버튼은 기준에서 빠지니 목록에서 뺀다. 기준: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
