# agy가 아닌 그림 도구

`asset.py make`는 `agy`만 부른다. 아래 도구는 **이 킷에서 돌려 보지 않았다**(2026-12-17). 쓰게 되면 첫 장으로 되는지부터 보고, 확인한 명령만 여기에 적는다. `[문서]` 공식 문서 · `[앞 기록]` 다른 저장소에서 써 본 기록.

## gpt-cli
- **어느 도구인지 사용자 확인이 필요하다.** 이 이름의 OpenAI 공식 도구는 없고, 같은 이름의 개인 제작 도구(예: kharvd/gpt-cli)는 글 대화용이다 [1]. 그림을 만드는 OpenAI 명령줄 도구는 **Codex CLI(`codex`)** 라서 그것을 뜻한다고 짐작한다
- 되는 것 `[문서]`: 그림 만들기(`gpt-image-2`), `-i`/`--image`로 있는 그림을 참고로 붙이기. 그림을 만드는 동안 한도를 평균 3~5배 빨리 쓴다 [2]. 사람 없이 돌리기는 `codex exec` [3]
- 못 찾은 것: `codex exec`에서 그림이 만들어지나, 참고 그림 개수, 크기·투명 바탕, 파일이 생기는 자리
- 약관: 나온 결과물은 사용자 소유라고 적혀 있다. "상업 사용"이라는 말은 없다. OpenAI와 경쟁하는 모델을 만드는 데는 못 쓴다 [4]

## figma
- Figma 커넥터의 `generate_image`. 명령줄이 아니라 세션이 부른다
- `[앞 기록, 2026-12-10~16]`: 글 지시만 받고 참고 그림을 못 넣었다 → **통과한 캐릭터의 새 포즈에는 맞지 않는다.** 크레딧이 들어 횟수 승인이 필요하다. 그림 주소는 7일 뒤 사라져 바로 내려받아야 한다. 상업 사용 문장은 약관에서 못 찾았다

## 어느 도구든 같게 하는 것
1. 지시 글은 [briefs.md](briefs.md) 그대로. 시트 바탕은 단색으로
2. 원본을 받은 형식 그대로 두고, 옆에 `.json`을 `make`가 쓰는 칸대로 손으로 남긴다: `file, ai_generated, tool, made, size, refs, brief` (모르는 칸은 비운다)
3. 자르기·판·놓기는 같은 명령(`cut`·`board`·`place`)
4. 허락을 다시 받는다. 돈·한도·약관·그림을 보내는 곳이 도구마다 다르다

## 근거 (2026-12-17에 읽음)
1. https://github.com/kharvd/gpt-cli
2. https://learn.chatgpt.com/docs/image-generation
3. https://learn.chatgpt.com/docs/non-interactive-mode
4. https://openai.com/policies/row-terms-of-use/
