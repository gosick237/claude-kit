# 지시 글 꼴 (영어로 쓴다)

`<>`는 저장소 기준 문서의 값으로 채운다. 화풍·금지어 문장은 모든 지시에 **글자까지 같게**. 해 보기 전에 쓴 시작 꼴이라, 만들어 보고 통과한 문장은 저장소의 그림 기준 문서에 남긴다(여기가 아니라).

공통 끝줄(물건·캐릭터 시트):
```
Background: one perfectly flat solid color #FF00FF everywhere, edge to edge, including gaps inside and between the figures.
No gradient, no texture, no shadow, no glow, no floor, no frame, no grid lines. Do not use this color or similar pinks and purples in the figures.
Wide empty space between figures; nothing overlaps, nothing touches the image edge.
No text, no letters, no numbers, no logos, no watermark. <저장소 금지어>
```

## 기준 시트 (캐릭터를 처음 정한 뒤)
```
<화풍 문장>. Palette: <색 값>.
Character reference sheet of ONE character, the same character as in the input image, drawn 3 times in one row:
front view, side view facing right, back view. Same height, feet on the same line, relaxed standing pose.
Fixed traits, identical in every view: <안 변하는 것 5~8줄>.
<공통 끝줄>
```

## 포즈 시트
```
<화풍 문장>. Palette: <색 값>.
The input images show ONE approved character. Draw exactly this same character <N> times in one row, left to right:
1) <통과한 포즈, 예: standing, front view, as in input image 1>  2) <새 포즈>  3) ...
Same drawing scale in every figure: the head is the same size everywhere. Feet on the same invisible ground line.
Fixed traits, identical in every figure: <안 변하는 것, 왼쪽·오른쪽은 "the character's own left side"로>.
Only the pose and expression change. Do not redesign, do not add or remove clothing or items,
except the item named in a pose above (<예: pose 2 holds a closed red umbrella in the right hand>).
<공통 끝줄>
```
- 앉기·숙이기는 키가 줄어든다. 머리 크기가 같다고 적어야 확대해서 그리지 않는다
- 한 줄에 4~6개까지. 더 필요하면 시트를 나누되 장마다 통과한 포즈를 1번 칸에 둔다

## 소품 시트
```
<화풍 문장>. Palette: <색 값>.
<카메라·광원 문장>. Match the drawing style of the input image; do not copy its objects.
A sheet of <N> separate objects in <R> rows, left to right: row 1: <이름: 모양·재질·비례>, ...; row 2: ...
Each object stands upright on its own base point, no base plate, no ground patch, no cast shadow.
Relative sizes: <가장 큰 것과 작은 것의 비>.
<공통 끝줄>
```
- 이름만 쓰면 다른 것이 나온다. 모양·재질·높이와 폭의 비를 적고, 흔히 딸려 나오는데 필요 없는 것은 빼라고 적는다
- 한 물건의 여러 상태(빈·찬, 계절)는 `The SAME object drawn N times; only <바뀌는 것> changes`

## 배경
```
<화풍 문장>. Palette: <색 값>.
<카메라·광원 문장>.
One continuous scene: <먼 곳> meeting the ground at <몇> percent from the top; the ground is <재질> down to the bottom edge.
Keep empty, floor surface only: <비워 둘 자리>. Only at the far left and right edges: <가장자리 것>.
No people, no characters, no loose objects. No text, no letters, no logos. <저장소 금지어>
```
- 하늘처럼 나중에 갈아 끼울 곳은 `pure flat #FF00FF`로 비우라고 적는다. 이때는 바탕이 그림 가장자리 전체를 두르지 않아 `cut`이 막으니 저장소의 가공 스크립트로 지운다

## 고치기 (고칠 그림을 `--ref` 첫 장으로)
```
Edit the first input image. Change only this: <무엇을 어떻게>.
Keep everything else identical: composition, camera, line weight, colors, every other figure and its position.
```
