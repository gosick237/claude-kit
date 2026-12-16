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
