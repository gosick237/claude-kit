// 넘김 판정·번호 정의 규칙 시험: node --test map.test.mjs
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

const map = path.join(path.dirname(fileURLToPath(import.meta.url)), 'map.mjs');
const today = new Date().toISOString().slice(0, 10);

test('넘김 판정과 번호 정의', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'work-map-'));
  const w = (f, s) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), s); };
  execFileSync('git', ['init', '-q'], { cwd: dir });
  w('.claude/work-map.json', JSON.stringify({ ids: [{ name: '기능', pattern: 'F-\\d+', defined: 'plan.md' }] }));
  w('plan.md', '| F-01 | 하나 |\n| F-01a | 다른 것 |\n| F-02 | 둘 |\n| F-02 | 겹침 |\n');
  w(`worklog/${today}.md`, [
    `# ${today}`,
    '## 10:00 [기획] 같은 시각 하나', '- ⇢개발: F-01 만들기', '- ⇢UX: F-01 화면',
    '## 10:00 [UX] 같은 시각 둘', '- ⇢개발: 버튼 글자',
    '## 09:00 [개발] 시각이 앞이어도 인용하면 처리', '- 왜: 10:00 [기획] ⇢개발 받음',
    '## 11:00 [UX] 일부만', '- 왜: 10:00 [기획] ⇢UX 중 일부만, 남은 것 둘',
    '## 12:00 [기획] 본문 속 ⇢ 인용은 넘김 아님', '- 왜: 출처 — 10:00 [UX] ⇢개발(버튼)',
  ].join('\n'));
  execFileSync('node', [map, 'scan'], { cwd: dir });
  const m = JSON.parse(fs.readFileSync(path.join(dir, '.claude/work-map/map.json'), 'utf8'));
  const st = Object.fromEntries(m.handoffs.map((h) => [h.key.replace(/^\S+ /, ''), h.state]));
  assert.deepEqual(st, { '10:00 [기획] ⇢개발#1': 'closed', '10:00 [기획] ⇢UX#2': 'unclear', '10:00 [UX] ⇢개발#1': 'open' });
  assert.equal(m.ids['F-01'].def.length, 1, 'F-01a는 F-01 정의가 아님');
  assert.ok(m.ids['F-01a'] === undefined, 'F-01a는 번호로 안 잡음');
  const check = (() => { try { execFileSync('node', [map, 'check'], { cwd: dir, encoding: 'utf8' }); return ''; } catch (e) { return e.stdout; } })();
  assert.match(check, /정의 겹침: F-02/);
  // 문서 관계: 링크·백틱 파일명·같은 번호
  w('docs/a.md', '[계획](../plan.md) 과 `b.md` 를 본다. F-01 F-02\n');
  w('docs/b.md', 'F-01 F-02\n');
  execFileSync('node', [map, 'scan'], { cwd: dir });
  const d = JSON.parse(fs.readFileSync(path.join(dir, '.claude/work-map/map.json'), 'utf8')).docs;
  assert.deepEqual(d['docs/a.md'].links.sort(), ['docs/b.md', 'plan.md']);
  assert.deepEqual(d['plan.md'].backlinks, ['docs/a.md']);
  assert.deepEqual(d['docs/b.md'].shared[0], ['docs/a.md', 2]);
  w('src/x.js', '// F-01\nexport {}\n');
  execFileSync('node', [map, 'scan'], { cwd: dir });
  const fo = JSON.parse(fs.readFileSync(path.join(dir, '.claude/work-map/map.json'), 'utf8')).folders;
  assert.equal(fo['docs/'].kind, '문서'); assert.equal(fo['src/'].kind, '코드'); assert.equal(fo['src/'].idRefs, 1);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('다른 worklog 꼴(시각·태그 없는 머리, 남은 일: #N)', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'work-map-'));
  const w = (f, s) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), s); };
  execFileSync('git', ['init', '-q'], { cwd: dir });
  w('.claude/work-map.json', JSON.stringify({
    worklog: { dir: 'worklog', handoff: '^- 커밋: .*/ 남은 일: (?!없음)', cite: '' },
    ids: [{ name: '기능', pattern: 'FN-\\d+', defined: 'docs/features.md' }],
  }));
  w('docs/features.md', '## FN-110 실패 사유\n');
  w(`worklog/${today}.md`, [`# ${today}`, '## 실패 사유 표시 (FN-110)', '- 커밋: abc / 남은 일: #87', '## 다른 일', '- 커밋: def / 남은 일: 없음', '## 셋째', '- 커밋: 123 / 남은 일: #88'].join('\n'));
  w('.claude/work-map/issues.json', JSON.stringify({ 87: { state: 'CLOSED', title: 'x' }, 88: { state: 'OPEN', title: 'y' } }));
  execFileSync('node', [map, 'scan'], { cwd: dir });
  const m = JSON.parse(fs.readFileSync(path.join(dir, '.claude/work-map/map.json'), 'utf8'));
  assert.deepEqual(m.handoffs.map((h) => [h.to, h.state]), [['남은 일', 'closed'], ['남은 일', 'open']]);
  assert.equal(m.ids['FN-110'].def[0].at, 'docs/features.md:1');
  fs.rmSync(dir, { recursive: true, force: true });
});

test('같은 받는 쪽 넘김 여럿·일감 원천·판정 저장', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'work-map-'));
  const w = (f, s) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), s); };
  execFileSync('git', ['init', '-q'], { cwd: dir });
  w('.claude/work-map.json', JSON.stringify({ sources: [{ name: 'QA', files: 'docs/qa/', sections: '남은 일|못 본', latest: 1 }] }));
  w(`worklog/${today}.md`, [`# ${today}`,
    '## 10:00 [기획] 넘김 셋', '- ⇢개발: 버튼 글자 바꾸기', '- ⇢개발: 폴더 두 단계', '- ⇢UX: 화면',
    '## 11:00 [개발] 하나만 콕 집어 처리', '- 왜: 10:00 [기획] ⇢개발(폴더 두 단계) 받음',
    '## 12:00 [UX] 묶어 인용', '- 왜: 10:00 [기획] 받음',
  ].join('\n'));
  w('docs/qa/round-01.md', '# 1회차\n## 남은 일\n- 옛 회차 일\n');
  w('docs/qa/round-02.md', '# 2회차\n## 결과\n- 이건 일감 아님\n## 남은 일\n| 번호 | 내용 |\n|---|---|\n| 1 | 빈 화면 문구 |\n| 2 | ~~고친 것~~ |\n## 못 본 것\n- 좁은 창\n');
  w('docs/notes.md', '# 메모\n## 할 일\n- 숨은 것\n');
  const run = (...a) => execFileSync('node', [map, ...a], { cwd: dir, encoding: 'utf8' });
  run('scan');
  let m = JSON.parse(fs.readFileSync(path.join(dir, '.claude/work-map/map.json'), 'utf8'));
  const st = Object.fromEntries(m.handoffs.map((h) => [h.text, h.state]));
  assert.deepEqual(st, { '⇢개발: 버튼 글자 바꾸기': 'open', '⇢개발: 폴더 두 단계': 'closed', '⇢UX: 화면': 'closed' });
  assert.deepEqual(m.items.map((x) => [x.text, x.state]), [['| 1 | 빈 화면 문구 |', 'open'], ['| 2 | ~~고친 것~~ |', 'closed'], ['좁은 창', 'open']]);
  assert.deepEqual(JSON.parse(run('candidates')).map((x) => x.at), ['docs/notes.md:2']);
  // 판정 저장 → 다음 scan부터 닫힘, 다시 묻지 않음
  const key = m.items[0].key;
  execFileSync('node', [map, 'verdict'], { cwd: dir, input: JSON.stringify([{ key, state: '처리됨', why: 'x' }]) });
  run('scan');
  m = JSON.parse(fs.readFileSync(path.join(dir, '.claude/work-map/map.json'), 'utf8'));
  assert.equal(m.items[0].state, 'closed');
  fs.rmSync(dir, { recursive: true, force: true });
});
