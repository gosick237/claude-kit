#!/usr/bin/env node
// work-map: 저장소의 번호(F-66 등)·worklog 넘김(⇢)·이슈를 규칙으로 읽어 일감 지도를 만든다.
// LLM을 부르지 않는다. 문서 한 줄 요약은 스킬이 Haiku 서브에이전트로 만들어 `summaries` 로 넣는다.
// 사용: node map.mjs [scan|brief|show <번호|#이슈|경로>|open [받는 쪽]|check|issues|todo|put]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

let root = null; root = git(['rev-parse', '--show-toplevel'])?.trim();
if (!root) { if (process.argv[2] === 'brief') process.exit(0); console.error('git 저장소 안에서 돌려야 해요'); process.exit(1); } // 훅은 어디서든 조용히
const cfgPath = path.join(root, '.claude', 'work-map.json');
const outDir = path.join(root, '.claude', 'work-map');
const cmd = process.argv[2] || 'scan';
if (!fs.existsSync(cfgPath)) {
  if (cmd === 'brief') process.exit(0); // 설정 없는 저장소에선 훅이 조용히
  console.error(`설정이 없어요: ${cfgPath} (꼴은 ~/.claude/skills/work-map/references/config.md)`); process.exit(1);
}
const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8').replace(/^\uFEFF/, '')); // Windows 편집기 BOM
const issueRe = new RegExp(cfg.issuePattern || '(?<![\\w/&])#(\\d+)', 'gi');
const SUMMARY_V = 1; // 요약 지시문을 바꾸면 올린다(옛 요약이 낡음으로 바뀜)
// worklog 꼴: 기본은 킷 task-triage 꼴(`## HH:MM [태그] 제목`, `- ⇢받는쪽: …`, 인용 `HH:MM [태그]`). 저장소마다 설정으로 바꾼다
const WL = typeof cfg.worklog === 'object' ? cfg.worklog : { dir: cfg.worklog };
const wlRe = (k, d, fl = 'u') => (WL[k] === '' ? null : new RegExp(WL[k] ?? d, fl));
const ENTRY = wlRe('entry', '^## (?:(?<time>\\d{1,2}:\\d{2}) \\[(?<tags>[^\\]]+)\\]\\s*)?(?<title>.*)');
const HANDOFF = wlRe('handoff', '^\\s*(?:-\\s*)?⇢\\s*(?<to>[\\p{L}\\p{N}_-]+)[^:：\\n]{0,20}[:：]');
const CITE = wlRe('cite', '(?<time>\\d{1,2}:\\d{2}) \\[(?<tags>[^\\]]+)\\]', 'gu');
const PARTIAL = wlRe('partial', '일부|만 했|남은 (것|일)|안 한 것|나머지|못 함|보류');
const DECISION = wlRe('decision', '자동 채택\\(B\\)\\s*[:：]\\s*(?<text>.*)');
const splitTags = (t) => (t ? t.split(/[·,/ ]+/).filter(Boolean) : []);

function git(args) {
  try { return execFileSync('git', args, { cwd: root || process.cwd(), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; }
}
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16);
const rel = (p) => p.split(path.sep).join('/');

function files() {
  const all = git(['ls-files', '-co', '--exclude-standard']).split('\n').filter(Boolean);
  const want = cfg.scan || ['.'];
  return all.filter((f) => want.some((w) => w === '.' || f === w || f.startsWith(w.replace(/\/$/, '') + '/')))
    .filter((f) => /\.(md|mdx|txt|js|mjs|cjs|ts|tsx|jsx|py|rb|php|c|h|cpp|cs|go|rs|kt|java|swift|vue|svelte|sql|toml|rst|yaml|yml|json|html|css|sh|ps1)$/i.test(f));
}

// ---------- 모으기 ----------
function scan() {
  const idDefs = (cfg.ids || []).map((d) => ({ ...d, re: new RegExp(`\\b(${d.pattern})(?![\\w-])`, 'g') }));
  const ids = {}; const docs = {}; const issueRefs = {}; const handoffs = []; const decisionsB = []; const entries = [];
  const wl = (WL.dir || 'worklog').replace(/\/$/, '') + '/';
  const sums = readJson(path.join(outDir, 'summaries.json'), {});

  for (const f of files()) {
    let text; try { text = fs.readFileSync(path.join(root, f), 'utf8'); } catch { continue; }
    const lines = text.split(/\r?\n/);
    if (f.endsWith('.md')) {
      const h = sha(text);
      docs[f] = { lines: lines.length, sha: h, summary: sums[f]?.sha === h && sums[f]?.v === SUMMARY_V ? sums[f].summary : sums[f] ? `(낡음) ${sums[f].summary}` : null };
    }
    lines.forEach((line, i) => {
      for (const d of idDefs) {
        for (const m of line.matchAll(d.re)) {
          const id = m[1]; const e = (ids[id] ??= { kind: d.name || d.pattern, def: [], refs: [] });
          // 정의 = 정의 파일에서 그 번호로 시작하는 제목·표 첫 칸(또는 결정 기록 파일 첫 줄)
          const inDefFile = d.defined && (f === d.defined || (d.defined.endsWith('/') && f.startsWith(d.defined) && new RegExp(`(^|\\D)0*${+id.replace(/^\D+-?/, '')}(\\D|$)`).test(path.basename(f))));
          const lead = line.replace(/^\s*(#{1,6}|\|)\s*/, '').replace(/^\*\*/, '');
          const isDef = inDefFile && (i === 0 || (/^\s*(#{1,6} |\|)/.test(line) && lead.startsWith(id) && !/^[\w-]/.test(lead.slice(id.length))));
          // shortcut: 'Q26~Q30' 같은 범위 제목은 첫 번호만 정의로 본다 — 범위 정의가 많아지면 펼치기
          if (isDef && !e.def.some((x) => x.at === `${f}:${i + 1}`)) e.def.push({ at: `${f}:${i + 1}`, form: line.trimStart()[0], title: defTitle(line, id) });
          else if (!isDef) e.refs.push(`${f}:${i + 1}`);
        }
      }
      for (const m of line.matchAll(issueRe)) (issueRefs[m[1]] ??= []).push(`${f}:${i + 1}`);
    });
    if (f.startsWith(wl) && /\d{4}-\d{2}-\d{2}/.test(f)) worklog(f, lines, entries, handoffs, decisionsB);
  }
  closeHandoffs(entries, handoffs);
  const issues = readJson(path.join(outDir, 'issues.json'), {});
  for (const h of handoffs) {
    const nums = [...h.text.matchAll(issueRe)].map((m) => m[1]);
    if (h.state === 'open' && nums.length && nums.every((n) => issues[n]?.state === 'CLOSED')) { h.state = 'closed'; h.by = `이슈 #${nums.join(',#')} 닫힘`; }
  }
  for (const id in ids) for (const h of handoffs) if (new RegExp(`\\b${id}\\b`).test(h.text)) (ids[id].handoffs ??= []).push(h.key);
  const map = { built: new Date().toISOString(), head: git(['rev-parse', '--short', 'HEAD'])?.trim(), ids, docs, issueRefs, issues, handoffs, decisionsB };
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'map.json'), JSON.stringify(map));
  fs.writeFileSync(path.join(outDir, 'MAP.md'), report(map));
  return map;
}

function defTitle(line, id) {
  const cells = line.split('|').map((s) => s.trim()).filter(Boolean);
  const t = cells[0] === id ? cells[1] : line.replace(/^#+\s*/, '').replace(id, '');
  return (t || '').replace(/\*\*/g, '').replace(/^[.\s:—-]+/, '').slice(0, 60);
}

// worklog 항목·넘김·자동 채택 줄 모으기(꼴은 WL 설정)
function worklog(f, lines, entries, handoffs, decisionsB) {
  const date = f.match(/\d{4}-\d{2}-\d{2}/)[0]; let cur = null;
  const label = (e) => `${e.time ? `${e.time} ` : ''}${e.tags.length ? `[${e.tags.join('·')}]` : e.title.slice(0, 30)}`;
  lines.forEach((line, i) => {
    const h = ENTRY && line.match(ENTRY);
    if (h) {
      const g = h.groups || {};
      cur = { date, time: g.time ? g.time.padStart(5, '0') : '', tags: splitTags(g.tags), title: g.title ?? line, file: f, line: i + 1, body: [] };
      entries.push(cur); return;
    }
    if (!cur) return;
    cur.body.push(line);
    const m = HANDOFF && line.match(HANDOFF);
    if (m) {
      const to = m.groups?.to || '남은 일';
      const key = `${date} ${label(cur)} ⇢${to}#${handoffs.filter((x) => x.entry === cur).length + 1}`;
      handoffs.push({ key, entry: cur, to, at: `${f}:${i + 1}`, text: line.replace(/^\s*-\s*/, '').slice(0, 300), state: 'open' });
    }
    const b = DECISION && line.match(DECISION);
    if (b) decisionsB.push({ date, entry: label(cur), at: `${f}:${i + 1}`, text: (b.groups?.text ?? b[0]).slice(0, 200) });
  });
}

// 뒤 항목이 앞 항목을 인용(기본 "HH:MM [태그]", 날짜는 앞·뒤에 붙거나 같은 날)하고, 인용한 항목 태그에 받는 쪽이 있으면 닫힘
function closeHandoffs(entries, handoffs) {
  // 같은 시각에 항목이 여럿일 수 있어 시각 → 항목 목록, 인용한 태그로 고름
  const byTime = new Map();
  for (const e of entries) { const k = `${e.date} ${e.time}`; byTime.set(k, [...(byTime.get(k) || []), e]); }
  for (const e of CITE ? entries : []) {
    for (const line of e.body) {
      const dates = [...line.matchAll(/(\d{4}-\d{2}-\d{2})/g)];
      for (const m of line.matchAll(CITE)) {
        const g = m.groups || {};
        const before = dates.filter((d) => d.index < m.index).pop()?.[1];
        const after = dates.find((d) => d.index > m.index && d.index - m.index < 40)?.[1];
        const tags = splitTags(g.tags);
        const cited = (byTime.get(`${before || after || e.date} ${(g.time || '').padStart(5, '0')}`) || []).find((c) => !tags.length || c.tags.some((t) => tags.includes(t)));
        // 시각은 세션마다 어긋나 앞뒤를 따지지 않는다(인용했다는 것 자체가 뒤에 썼다는 뜻)
        if (!cited || cited === e) continue;
        for (const h of handoffs) {
          if (h.entry !== cited || h.state === 'closed' || !e.tags.some((t) => h.to.includes(t) || t.includes(h.to))) continue;
          h.state = PARTIAL && (PARTIAL.test(line) || PARTIAL.test(e.title)) ? 'unclear' : 'closed';
          h.by = `${e.file}:${e.line} ${e.time} [${e.tags.join('·')}]`;
        }
      }
    }
  }
  for (const h of handoffs) { h.entryAt = `${h.entry.file}:${h.entry.line}`; h.entryTitle = h.entry.title; delete h.entry; }
}

// ---------- 보여 주기 ----------
const isOpen = (h) => h.state !== 'closed';
// 인용 없이 처리된 넘김도 있어 오래된 열림은 '미확인'으로 따로 센다
const recent = (h) => Date.now() - Date.parse(h.key.slice(0, 10)) < (cfg.recentDays || 7) * 864e5;
function counts(map, onlyRecent) {
  const c = {}; for (const h of map.handoffs.filter((h) => isOpen(h) && (!onlyRecent || recent(h)))) c[h.to] = (c[h.to] || 0) + 1; return c;
}
function report(map) {
  const c = counts(map); const L = [];
  L.push(`# 일감 지도 (만든 때 ${map.built.slice(0, 16)}, 커밋 ${map.head})`, '', '자동 생성 — 고치지 말 것. `node ~/.claude/skills/work-map/scripts/map.mjs show <번호>`로 카드를 본다.', '');
  L.push(`## 열린 넘김 (최근 ${cfg.recentDays || 7}일 / 전체)`, '', ...Object.entries(c).map(([k, v]) => [k, `${counts(map, true)[k] || 0} / ${v}`]).map(([k, v]) => `- ⇢${k}: ${v}개`), `- 확인 필요(일부만 처리했다고 적힘): ${map.handoffs.filter((h) => h.state === 'unclear').length}개`, '');
  L.push('## 문서', '', '| 문서 | 줄 | 한 줄 요약 |', '|---|---|---|');
  for (const [f, d] of Object.entries(map.docs)) if (!f.startsWith((WL.dir || 'worklog').replace(/\/$/, '') + '/')) L.push(`| ${f} | ${d.lines} | ${d.summary ?? ''} |`);
  L.push('', '## 번호', '', '| 종류 | 정의된 수 | 언급만 된 수 |', '|---|---|---|');
  const kinds = {}; for (const e of Object.values(map.ids)) { const k = (kinds[e.kind] ??= [0, 0]); e.def.length ? k[0]++ : k[1]++; }
  for (const [k, [a, b]] of Object.entries(kinds)) L.push(`| ${k} | ${a} | ${b} |`);
  return L.join('\n') + '\n';
}

function group(refs) {
  const g = {}; for (const r of refs) { const f = r.replace(/:\d+$/, ''); (g[f] ??= []).push(r.match(/\d+$/)[0]); }
  return Object.entries(g).map(([f, ls]) => `  ${f}:${ls.slice(0, 6).join(',')}${ls.length > 6 ? ` 외 ${ls.length - 6}` : ''}`);
}
function show(map, q) {
  if (!q) return console.log('번호·#이슈·경로 중 하나를 주세요');
  if (q.startsWith('#')) {
    const n = q.slice(1); const i = map.issues[n];
    console.log(`이슈 #${n} ${i ? `${i.state} ${i.title}` : '(상태 모름 — issues 로 받기)'}`);
    return console.log(group(map.issueRefs[n] || []).join('\n'));
  }
  const e = map.ids[q];
  if (e) {
    const L = [`${q} ${e.def[0]?.title ?? ''} — 정의 ${e.def.map((d) => d.at).join(', ') || '없음'}`];
    if (new Set(e.def.map((x) => x.form)).size < e.def.length) L.push(`  주의: 같은 꼴 정의가 ${e.def.length}곳(번호 겹침?)`);
    L.push(`언급 ${new Set(e.refs.map((r) => r.replace(/:\d+$/, ''))).size}파일:`, ...group(e.refs));
    const hs = map.handoffs.filter((h) => (e.handoffs || []).includes(h.key) && isOpen(h));
    if (hs.length) L.push(`열린 넘김 ${hs.length}:`, ...hs.map((h) => `  ${h.at} ⇢${h.to} ${h.state === 'unclear' ? '(확인 필요) ' : ''}${h.text.slice(0, 120)}`));
    return console.log(L.join('\n'));
  }
  const d = map.docs[q];
  if (d) {
    const ids = Object.entries(map.ids).filter(([, v]) => v.refs.some((r) => r.startsWith(q + ':')) || v.def.some((x) => x.at.startsWith(q + ':'))).map(([k]) => k);
    return console.log(`${q} ${d.lines}줄 — ${d.summary ?? '(요약 없음)'}\n다루는 번호: ${ids.join(' ') || '없음'}`);
  }
  console.log(`못 찾음: ${q}`);
}
function open(map, to) {
  const all = process.argv.includes('--all'); if (to === '--all') to = undefined;
  const hs = map.handoffs.filter((h) => isOpen(h) && (all || recent(h)) && (!to || h.to.includes(to)));
  for (const h of hs) console.log(`${h.state === 'unclear' ? '?' : '-'} ⇢${h.to} ${h.at} (${h.key.split(' ⇢')[0]} ${h.entryTitle.slice(0, 40)})${h.by ? ` 처리 글: ${h.by}` : ''}\n    ${h.text.slice(0, 160)}`);
  console.log(`열림 ${hs.length}개${all ? '' : ` (최근 ${cfg.recentDays || 7}일, 전부는 --all)`}`);
}
function check(map) {
  const P = [];
  for (const [id, e] of Object.entries(map.ids)) {
    const d = (cfg.ids || []).find((x) => new RegExp(`^(${x.pattern})$`).test(id));
    if (d?.defined && !e.def.length) P.push(`정의 없음: ${id} (${e.refs[0]})`);
    // 맨 위 요약 표 + 본문 제목처럼 꼴이 다르면 정상, 같은 꼴이 둘이면 번호 겹침
    if (new Set(e.def.map((x) => x.form)).size < e.def.length) P.push(`정의 겹침: ${id} ${e.def.map((x) => x.at).join(' · ')}`);
  }
  for (const f of Object.keys(map.docs)) {
    const text = fs.readFileSync(path.join(root, f), 'utf8').replace(/`[^`\n]*`/g, '');
    for (const m of text.matchAll(/\]\(([^)\s#]+)(#[^)]*)?\)/g)) {
      const t = m[1]; if (/^[a-z]+:/i.test(t) || /[<{[(]/.test(t) || !/(\.[a-z0-9]+|\/)$/i.test(t)) continue; // 경로처럼 생긴 것만
      const base = t.startsWith('/') ? root : path.dirname(path.join(root, f)); // /로 시작하면 저장소 루트 기준
      if (!fs.existsSync(path.join(base, decodeURI(t)))) P.push(`깨진 링크: ${f} → ${t}`);
    }
  }
  console.log(P.length ? P.join('\n') : '문제 없음');
  return P;
}
function issues() {
  const out = execFileSync('gh', ['issue', 'list', '--state', 'all', '--limit', '5000', '--json', 'number,state,title'], { cwd: root, encoding: 'utf8' });
  const m = {}; for (const i of JSON.parse(out)) m[i.number] = { state: i.state, title: i.title };
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'issues.json'), JSON.stringify(m));
  console.log(`이슈 ${Object.keys(m).length}개 상태 받음`);
}
// 요약이 없거나 낡은 문서 목록(Haiku에 넘길 것)
function todo(map) {
  const want = cfg.summarize || ['docs/'];
  const list = Object.entries(map.docs).filter(([f, d]) => want.some((w) => f.startsWith(w)) && (!d.summary || d.summary.startsWith('(낡음)')));
  console.log(JSON.stringify(list.map(([f, d]) => ({ file: f, lines: d.lines, sha: d.sha }))));
}
// stdin: [{file, sha, summary}] — 서브에이전트가 돌려준 요약을 저장
function put() {
  const add = JSON.parse(fs.readFileSync(0, 'utf8'));
  const f = path.join(outDir, 'summaries.json'); const s = readJson(f, {});
  for (const a of add) if (a.file && a.summary) s[a.file] = { sha: a.sha, v: SUMMARY_V, summary: String(a.summary).replace(/\s+/g, ' ').slice(0, 160) };
  fs.mkdirSync(outDir, { recursive: true }); fs.writeFileSync(f, JSON.stringify(s, null, 1));
  console.log(`요약 ${add.length}개 넣음`);
}

const map = ['scan', 'brief', 'show', 'open', 'check', 'todo'].includes(cmd) ? scan() : null;
switch (cmd) {
  case 'scan': console.log(`지도 만듦: ${rel(path.relative(root, outDir))}/MAP.md · 번호 ${Object.keys(map.ids).length} · 넘김 열림 ${map.handoffs.filter(isOpen).length}`); break;
  case 'brief': {
    const c = Object.entries(counts(map, true)).map(([k, v]) => `${k} ${v}`).join('·');
    const old = map.handoffs.filter((h) => isOpen(h) && !recent(h)).length;
    const iss = Object.values(map.issues).filter((i) => i.state === 'OPEN').length;
    console.log(`[일감 지도] 최근 ${cfg.recentDays || 7}일 열린 넘김 ${c || '없음'} · 그 전 미확인 ${old}${Object.keys(map.issues).length ? ` · 열린 이슈 ${iss}` : ''} — 자세히 /work-map`);
    break;
  }
  case 'show': show(map, process.argv[3]); break;
  case 'open': open(map, process.argv[3]); break;
  case 'check': process.exitCode = check(map).length ? 1 : 0; break;
  case 'issues': issues(); break;
  case 'todo': todo(map); break;
  case 'put': put(); break;
  default: console.error(`모르는 명령: ${cmd}`); process.exitCode = 1;
}
