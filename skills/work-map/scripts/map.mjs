#!/usr/bin/env node
// work-map: 저장소의 번호(F-66 등)·worklog 넘김(⇢)·이슈를 규칙으로 읽어 일감 지도를 만든다.
// LLM을 부르지 않는다. 문서 한 줄 요약은 스킬이 Haiku 서브에이전트로 만들어 `summaries` 로 넣는다.
// 사용: node map.mjs [scan|brief|show <번호|#이슈|경로|폴더/>|open [받는 쪽|원천] [--all]|check|issues|todo|put|candidates|judge [--limit N]|verdict]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

let root = null; root = git(['rev-parse', '--show-toplevel'])?.trim();
if (!root) { if (process.argv[2] === 'brief') process.exit(0); console.error('git 저장소 안에서 돌려야 해요'); process.exit(1); } // 훅은 어디서든 조용히
const cfgPath = path.join(root, '.claude', 'work-map.json');
const outDir = path.join(root, '.claude', 'work-map');
// 캐시(요약·이슈·판정)는 메인 checkout 한 곳에 — worktree마다 다시 요약하지 않게
const common = git(['rev-parse', '--path-format=absolute', '--git-common-dir'])?.trim();
const cacheDir = common ? path.join(path.dirname(common), '.claude', 'work-map') : outDir;
const cmd = process.argv[2] || 'scan';
if (!fs.existsSync(cfgPath)) {
  if (cmd === 'brief') process.exit(0); // 설정 없는 저장소에선 훅이 조용히
  console.error(`설정이 없어요: ${cfgPath} (꼴은 ~/.claude/skills/work-map/references/config.md)`); process.exit(1);
}
const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8').replace(/^\uFEFF/, '')); // Windows 편집기 BOM
const issueRe = new RegExp(cfg.issuePattern || '(?<![\\w/&])#(\\d+)', 'gi');
const SUMMARY_V = 1; // 요약 지시문을 바꾸면 올린다(옛 요약이 낡음으로 바뀜)
// 일감 칸처럼 보이는 제목 말(원천 후보 찾기용). 원천으로 확정되지 않았으면 check가 '숨은 일감 칸'으로 알린다
const TODO_HEAD = new RegExp(cfg.todoHeadings || '남은|못 본|안 한|넘김|후보|할 일|TODO|열린|미해결|보류|막힘|다음에|follow.?up|open items?', 'i');
const STATE_KO = { open: '열림', unclear: '확인 필요', closed: '닫힘' };
const VERDICT = { 처리됨: 'closed', 일부: 'unclear', '안 됨': 'open', 모름: 'open' }; // mapper 판정 → 지도 상태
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
  return all.filter((f) => !f.startsWith('.claude/work-map/') && want.some((w) => w === '.' || f === w || f.startsWith(w.replace(/\/$/, '') + '/')))
    .filter((f) => /\.(md|mdx|txt|js|mjs|cjs|ts|tsx|jsx|py|rb|php|c|h|cpp|cs|go|rs|kt|java|swift|vue|svelte|sql|toml|rst|yaml|yml|json|html|css|sh|ps1)$/i.test(f));
}

// ---------- 모으기 ----------
function scan() {
  const idDefs = (cfg.ids || []).map((d) => ({ ...d, re: new RegExp(`\\b(${d.pattern})(?![\\w-])`, 'g') }));
  const ids = {}; const docs = {}; const issueRefs = {}; const handoffs = []; const decisionsB = []; const entries = [];
  const wl = (WL.dir || 'worklog').replace(/\/$/, '') + '/';
  const sums = readJson(path.join(cacheDir, 'summaries.json'), {});

  const scanned = files();
  for (const f of scanned) {
    let text; try { text = fs.readFileSync(path.join(root, f), 'utf8'); } catch { continue; }
    const lines = text.split(/\r?\n/);
    if (f.endsWith('.md')) {
      const h = sha(text);
      const fresh = sums[f]?.sha === h && sums[f]?.v === SUMMARY_V;
      docs[f] = { lines: lines.length, sha: h, summary: fresh ? sums[f].summary : sums[f] ? `(낡음) ${sums[f].summary}` : null, role: fresh ? sums[f].role : undefined, todoSections: fresh ? sums[f].todoSections || [] : [] };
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
  const items = sourceItems(docs);
  docLinks(docs, ids);
  const folders = folderTree(scanned, docs, ids);
  const issues = readJson(path.join(cacheDir, 'issues.json'), {});
  const verdicts = readJson(path.join(cacheDir, 'verdicts.json'), {});
  // shortcut: 넘김 줄에 배경으로만 적은 이슈가 닫혀도 닫힘으로 본다 — 잘못 닫히는 일이 잦으면 '줄 끝의 이슈'만 보게
  for (const h of [...handoffs, ...items]) {
    const nums = [...h.text.matchAll(issueRe)].map((m) => m[1]);
    if (h.state === 'open' && nums.length && nums.every((n) => issues[n]?.state === 'CLOSED')) { h.state = 'closed'; h.by = `이슈 #${nums.join(',#')} 닫힘`; }
    const v = verdicts[h.key];
    if (v && h.state !== 'closed') { h.state = VERDICT[v.state] || h.state; h.judged = v.state; h.by = `판정(${v.state}) ${v.why || ''}`.trim(); }
  }
  for (const id in ids) for (const h of [...handoffs, ...items]) if (new RegExp(`\\b${id}\\b`).test(h.text)) (ids[id].handoffs ??= []).push(h.key);
  const wlFiles = scanned.filter((f) => f.startsWith(wl) && /\d{4}-\d{2}-\d{2}/.test(f)).length;
  const warn = wlFiles && !entries.length ? `worklog 파일 ${wlFiles}개인데 항목이 0개 — 설정 worklog.entry 꼴을 확인` : null;
  const map = { built: new Date().toISOString(), head: git(['rev-parse', '--short', 'HEAD'])?.trim(), warn, folders, ids, docs, issueRefs, issues, handoffs, items, decisionsB };
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'map.json'), JSON.stringify(map));
  fs.writeFileSync(path.join(outDir, 'MAP.md'), report(map));
  return map;
}

// 일감 원천(설정 sources): QA 회차의 남은 일·열린 질문 같은 문서 안 일감 칸. 한 원천 = 파일(폴더) + 그 안의 칸(제목 말) 또는 줄
//  { name, files: "docs/qa/" | "a.md", sections?: "제목 정규식", lines?: "줄 정규식", checkbox?: true, latest?: N, closed?: "닫힘 표시 정규식" }
function sourceItems(docs) {
  const out = [];
  for (const src of cfg.sources || []) {
    let fs_ = Object.keys(docs).filter((f) => f === src.files || f.startsWith(src.files.replace(/\/?$/, '/'))).sort();
    if (src.latest) fs_ = fs_.slice(-src.latest); // 회차 기록처럼 최신 N개만
    const secRe = src.sections && new RegExp(src.sections, 'i'); const lineRe = src.lines && new RegExp(src.lines, 'i');
    const closedRe = new RegExp(src.closed || '~~.+~~|^\\s*[-*] \\[[xX]\\]|✅');
    for (const f of fs_) {
      const lines = fs.readFileSync(path.join(root, f), 'utf8').split(/\r?\n/); let head = '', level = 0, inSec = false, tableHead = false;
      lines.forEach((line, i) => {
        const h = line.match(/^(#{1,6})\s+(.*)/);
        if (h) { if (!inSec || h[1].length <= level) { head = h[2].trim(); level = h[1].length; inSec = !!(secRe && secRe.test(head)); } tableHead = false; return; }
        const row = /^\s*\|/.test(line);
        if (row && /^\s*\|[\s:|-]+\|?\s*$/.test(line)) return; // 표 구분 줄
        if (row && inSec && !tableHead) { tableHead = true; return; } // 표 첫 줄은 머리
        if (!row) tableHead = false;
        const listy = /^\s*([-*]|\d+\.)\s+\S/.test(line) || row;
        const box = src.checkbox && /^\s*[-*] \[[ xX]\]/.test(line);
        if (!((inSec && listy) || box || (lineRe && lineRe.test(line)))) return;
        const text = line.trim().replace(/^[-*]\s+|^\d+\.\s+/, '').slice(0, 300);
        out.push({ key: `${f}#${head.slice(0, 40)}#${sha(text.replace(/\s+/g, ' ').slice(0, 80)).slice(0, 8)}`, source: src.name, to: src.name, head, at: `${f}:${i + 1}`, text, state: closedRe.test(line) ? 'closed' : 'open' });
      });
    }
  }
  return out;
}

// 문서 사이 관계(규칙으로만): 마크다운 링크·백틱 파일명 → links(나가는 쪽), 같은 번호를 다룸 → shared
function docLinks(docs, ids) {
  const byBase = {}; for (const f in docs) (byBase[path.posix.basename(f)] ??= []).push(f);
  const resolve = (from, t) => {
    t = decodeURI(t).replace(/^\.\//, '');
    const cands = [path.posix.normalize(path.posix.join(path.posix.dirname(from), t)), t.replace(/^\//, '')];
    const hit = cands.find((c) => docs[c]); if (hit) return hit;
    const b = byBase[path.posix.basename(t)]; return b?.length === 1 ? b[0] : null; // 이름이 겹치면 모름
  };
  for (const f in docs) {
    const text = fs.readFileSync(path.join(root, f), 'utf8'); const out = new Set();
    for (const m of text.matchAll(/\]\(([^)\s#]+\.md)(?:#[^)]*)?\)|`([\w./-]+\.md)(?:#[^`]*)?`/g)) {
      const to = resolve(f, m[1] || m[2]); if (to && to !== f) out.add(to);
    }
    docs[f].links = [...out];
  }
  for (const f in docs) docs[f].backlinks = Object.keys(docs).filter((g) => docs[g].links.includes(f));
  const docIds = {}; // 문서 → 다루는 번호(정의·언급)
  for (const [id, e] of Object.entries(ids)) for (const r of [...e.refs, ...e.def.map((d) => d.at)]) { const f = r.replace(/:\d+$/, ''); if (docs[f]) (docIds[f] ??= new Set()).add(id); }
  for (const f in docs) {
    const mine = docIds[f]; if (!mine) { docs[f].shared = []; continue; }
    const wl = (WL.dir || 'worklog').replace(/\/$/, '') + '/'; // 작업 기록은 날마다 번호를 몰아 적어 '같은 번호' 순위에서 뺌
    docs[f].shared = Object.entries(docIds).filter(([g]) => g !== f && !g.startsWith(wl)).map(([g, s2]) => [g, [...s2].filter((x) => mine.has(x)).length])
      .filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 8);
  }
}

// 프로젝트 폴더 구조: 폴더마다 파일 수·md 수·코드 파일 수·번호 언급 수. 코드 파일이 md보다 많으면 '코드', 아니면 '문서'(목업 html·그림 json은 코드로 안 셈).
// 코드 폴더는 지금 번호 언급만 잇는다 — 코드 구조(호출·import)를 그리게 되면 이 노드 아래에 붙인다
const CODE_EXT = /\.(js|mjs|cjs|ts|tsx|jsx|py|rb|php|c|h|cpp|cs|go|rs|kt|java|swift|vue|svelte|sql|sh|ps1)$/i;
function folderTree(scanned, docs, ids) {
  const refs = {}; for (const e of Object.values(ids)) for (const r of [...e.refs, ...e.def.map((d) => d.at)]) { const f = r.replace(/:\d+$/, ''); refs[f] = (refs[f] || 0) + 1; }
  const t = {};
  for (const f of scanned) {
    const parts = f.split('/'); if (parts.length === 1) continue; // 루트 파일은 폴더 아님
    for (let i = 1; i < parts.length; i++) {
      const dir = parts.slice(0, i).join('/') + '/'; const n = (t[dir] ??= { files: 0, md: 0, code: 0, summarized: 0, idRefs: 0 });
      n.files++; if (CODE_EXT.test(f)) n.code++; if (docs[f]) { n.md++; if (docs[f].summary) n.summarized++; } n.idRefs += refs[f] || 0;
    }
  }
  for (const n of Object.values(t)) n.kind = n.code > n.md ? '코드' : '문서';
  return t;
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
        let mine = handoffs.filter((h) => h.entry === cited && e.tags.some((t) => h.to.includes(t) || t.includes(h.to)));
        // 같은 받는 쪽 넘김이 둘 이상: 인용 뒤에 '⇢받는쪽(무엇)'이 있으면 말이 가장 많이 겹치는 넘김 하나만, 없으면 어느 것을 처리했는지 모름 → 확인 필요
        const sub = mine.length > 1 && line.slice(m.index + m[0].length, m.index + m[0].length + 60).match(/^[^,;]{0,15}⇢\s*[^\s(（]+\s*[(（]([^)）]+)/);
        if (sub) {
          const words = sub[1].split(/[\s·,、]+/).filter((w) => w.length > 1);
          const score = (h) => words.filter((w) => h.text.includes(w)).length;
          const best = mine.reduce((a2, h) => (score(h) > score(a2) ? h : a2)); mine = score(best) ? [best] : mine;
        }
        for (const h of mine) {
          if (h.state === 'closed') continue;
          h.state = (mine.length > 1 && !sub) || (PARTIAL && (PARTIAL.test(line) || PARTIAL.test(e.title))) ? 'unclear' : 'closed';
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
const recent = (h) => Date.now() - Date.parse(h.key.slice(0, 10) + 'T00:00:00') < (cfg.recentDays || 7) * 864e5; // 날짜는 이 PC 시간대 자정 기준
function counts(map, onlyRecent, state) {
  const c = {}; for (const h of map.handoffs.filter((h) => (state ? h.state === state : isOpen(h)) && (!onlyRecent || recent(h)))) c[h.to] = (c[h.to] || 0) + 1; return c;
}
function report(map) {
  const c = counts(map); const L = [];
  L.push(`# 일감 지도 (만든 때 ${map.built.slice(0, 16)}, 커밋 ${map.head})`, '', '자동 생성 — 고치지 말 것. `node ~/.claude/skills/work-map/scripts/map.mjs show <번호>`로 카드를 본다.', '');
  if (map.warn) L.push(`> 주의: ${map.warn}`, '');
  L.push(`## 열린 넘김 (최근 ${cfg.recentDays || 7}일 / 전체)`, '', ...Object.entries(c).map(([k, v]) => [k, `${counts(map, true)[k] || 0} / ${v}`]).map(([k, v]) => `- ⇢${k}: ${v}개`), `- 확인 필요(일부만 처리했다고 적힘): ${map.handoffs.filter((h) => h.state === 'unclear').length}개`, '');
  const src = {}; for (const x of map.items.filter(isOpen)) src[x.source] = (src[x.source] || 0) + 1;
  if (Object.keys(src).length) L.push('## 열린 일감 (원천별)', '', ...Object.entries(src).map(([k, v]) => `- ${k}: ${v}개`), '');
  L.push('## 폴더 (프로젝트 구조, 두 단계까지)', '', '코드 = 코드 파일이 md보다 많은 폴더(소스코드), 나머지는 일감·문서. 코드 폴더는 지금 번호 언급만 잇고 코드 구조(호출·import)는 그리지 않는다.', '');
  const dirs = Object.entries(map.folders).filter(([d]) => d.split('/').length <= 3).sort(([a], [b]) => a.localeCompare(b));
  for (const kind of ['문서', '코드']) {
    const top = dirs.filter(([d, n]) => d.split('/').length === 2 && n.kind === kind); if (!top.length) continue;
    L.push(`- ${kind === '문서' ? '일감·문서' : '소스코드'}`);
    for (const [d, n] of top) {
      L.push(`  - ${d} — 파일 ${n.files} · md ${n.md}${n.md ? ` (요약 ${n.summarized})` : ''} · 번호 언급 ${n.idRefs}`);
      for (const [c, m] of dirs.filter(([x]) => x !== d && x.startsWith(d))) L.push(`    - ${c} — 파일 ${m.files} · md ${m.md} · 번호 언급 ${m.idRefs}`);
    }
  }
  L.push('');
  L.push('## 문서', '', '들어옴 = 이 문서를 가리키는 문서 수(링크·백틱 파일명). 많을수록 중심 문서.', '', '| 문서 | 줄 | 들어옴 | 한 줄 요약 |', '|---|---|---|---|');
  for (const [f, d] of Object.entries(map.docs)) if (!f.startsWith((WL.dir || 'worklog').replace(/\/$/, '') + '/')) L.push(`| ${f} | ${d.lines} | ${d.backlinks.length} | ${d.summary ?? ''} |`);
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
    const hs = [...map.handoffs, ...map.items].filter((h) => (e.handoffs || []).includes(h.key) && isOpen(h));
    if (hs.length) L.push(`열린 일감 ${hs.length}:`, ...hs.map((h) => `  ${h.at} ${h.source ? `[${h.source}]` : `⇢${h.to}`} ${h.state === 'unclear' ? '(확인 필요) ' : ''}${h.text.slice(0, 120)}`));
    return console.log(L.join('\n'));
  }
  const fd = map.folders[q.replace(/\/?$/, '/')];
  if (fd) {
    const dir = q.replace(/\/?$/, '/'); const depth = dir.split('/').length;
    const subs = Object.entries(map.folders).filter(([x]) => x.startsWith(dir) && x.split('/').length === depth + 1);
    const mds = Object.entries(map.docs).filter(([f]) => f.startsWith(dir) && f.split('/').length === depth);
    return console.log([`${dir} (${fd.kind}) 파일 ${fd.files} · md ${fd.md} · 번호 언급 ${fd.idRefs}`,
      ...subs.map(([x, n]) => `  ${x} (${n.kind}) 파일 ${n.files} · md ${n.md}`),
      ...mds.map(([f, x]) => `  ${f} ${x.lines}줄 — ${x.summary ?? '(요약 없음)'}`)].join('\n'));
  }
  const d = map.docs[q];
  if (d) {
    const ids = Object.entries(map.ids).filter(([, v]) => v.refs.some((r) => r.startsWith(q + ':')) || v.def.some((x) => x.at.startsWith(q + ':'))).map(([k]) => k);
    const list = (a) => (a.length ? a.slice(0, 12).join(', ') + (a.length > 12 ? ` 외 ${a.length - 12}` : '') : '없음');
    return console.log([`${q} ${d.lines}줄 — ${d.summary ?? '(요약 없음)'}`, `가리키는 문서: ${list(d.links)}`, `가리켜지는 문서: ${list(d.backlinks)}`,
      `같은 번호를 많이 다루는 문서: ${d.shared.map(([g, n]) => `${g}(${n})`).join(', ') || '없음'}`, `다루는 번호: ${ids.join(' ') || '없음'}`].join('\n'));
  }
  console.log(`못 찾음: ${q}`);
}
function open(map, to) {
  const all = process.argv.includes('--all'); if (to === '--all') to = undefined;
  const hs = map.handoffs.filter((h) => isOpen(h) && (all || recent(h)) && (!to || h.to.includes(to)));
  for (const h of hs) console.log(`${h.state === 'unclear' ? '?' : '-'} ⇢${h.to} ${h.at} (${h.key.split(' ⇢')[0]} ${h.entryTitle.slice(0, 40)})${h.by ? ` 근거: ${h.by}` : ''}\n    ${h.text.slice(0, 160)}`);
  const its = map.items.filter((x) => isOpen(x) && (!to || x.source.includes(to)));
  for (const x of its) console.log(`${x.state === 'unclear' ? '?' : '-'} [${x.source}] ${x.at} (${x.head.slice(0, 40)})${x.by ? ` 근거: ${x.by}` : ''}\n    ${x.text.slice(0, 160)}`);
  console.log(`열린 넘김 ${hs.length}개${all ? '' : ` (최근 ${cfg.recentDays || 7}일, 전부는 --all)`} · 원천 일감 ${its.length}개${map.warn ? `\n주의: ${map.warn}` : ''}`);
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
  if (map.warn) P.push(`주의: ${map.warn}`);
  const c = candidates(map);
  if (c.length) P.push(`숨은 일감 칸 ${c.length}개 — 원천으로 등록도 제외도 안 됨(\`node map candidates\`로 보고 원천 판단): ${c.slice(0, 5).map((x) => `${x.at} "${x.head}"`).join(' · ')}${c.length > 5 ? ' …' : ''}`);
  console.log(P.length ? P.join('\n') : '문제 없음');
  return P;
}
// GitHub(gh) 전용. 다른 트래커면 이슈 닫힘 판정만 빠진다
function issues() {
  let out;
  try { out = execFileSync('gh', ['issue', 'list', '--state', 'all', '--limit', '5000', '--json', 'number,state,title'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); }
  catch (e) { console.error(`gh로 이슈를 못 받았어요(gh 로그인·저장소 확인). 이슈 닫힘 판정은 빠져요: ${String(e.stderr || e.message).split('\n')[0]}`); process.exitCode = 1; return; }
  const m = { _fetched: new Date().toISOString() }; for (const i of JSON.parse(out)) m[i.number] = { state: i.state, title: i.title };
  fs.mkdirSync(cacheDir, { recursive: true });
  fs.writeFileSync(path.join(cacheDir, 'issues.json'), JSON.stringify(m));
  console.log(`이슈 ${Object.keys(m).length - 1}개 상태 받음`);
}
// 원천 후보: 원천에도 notSources에도 없는 '일감 칸처럼 보이는' 절 — 제목 말(TODO_HEAD)·Haiku가 짚은 칸·안 끝난 체크박스
function candidates(map) {
  const wl = (WL.dir || 'worklog').replace(/\/$/, '') + '/'; const not = (cfg.notSources || []).map((r) => new RegExp(r)); // 정규식, `파일#제목`에 맞춤
  const covered = (f, head) => (cfg.sources || []).some((s2) => (f === s2.files || f.startsWith(s2.files.replace(/\/?$/, '/'))) && (!s2.sections || new RegExp(s2.sections, 'i').test(head) || s2.checkbox || s2.lines));
  const out = [];
  for (const [f, d] of Object.entries(map.docs)) {
    if (f.startsWith(wl)) continue;
    const lines = fs.readFileSync(path.join(root, f), 'utf8').split(/\r?\n/); const seen = new Set();
    lines.forEach((line, i) => {
      const h = line.match(/^#{1,6}\s+(.*)/); const head = h?.[1].trim();
      const why = h ? (TODO_HEAD.test(head) ? '제목 말' : d.todoSections.some((t) => head.includes(t) || t.includes(head)) ? 'Haiku' : null) : /^\s*[-*] \[ \]/.test(line) ? '체크박스' : null;
      if (!why) return;
      const k = `${f}#${head ?? '(체크박스)'}`; if (seen.has(k) || not.some((r) => r.test(k)) || covered(f, head ?? '')) return; seen.add(k);
      out.push({ at: `${f}:${i + 1}`, file: f, head: head ?? '(체크박스)', why, role: d.role, sample: lines.slice(i + 1, i + 8).filter((l) => l.trim()).slice(0, 3).map((l) => l.slice(0, 120)) });
    });
  }
  return out;
}
// 판정할 일감: 확인 필요 + 최근 날수 밖의 열린 넘김 중 아직 판정 안 한 것(오래된 순 아님, 최근 것부터) — 상한 --limit(기본 40)
function judge(map) {
  const lim = +(process.argv[process.argv.indexOf('--limit') + 1]) || 40;
  const list = [...map.handoffs, ...map.items].filter((h) => !h.judged && (h.state === 'unclear' || (h.state === 'open' && h.key && !h.source && !recent(h))))
    .reverse().slice(0, lim).map((h) => ({ key: h.key, at: h.at, text: h.text.slice(0, 200), by: h.by || null }));
  console.log(JSON.stringify(list));
}
// stdin: [{key, state: 처리됨|일부|안 됨|모름, why}] — mapper 판정을 저장(다음 scan부터 반영, 다시 묻지 않음)
function verdict() {
  const add = JSON.parse(fs.readFileSync(0, 'utf8'));
  const f = path.join(cacheDir, 'verdicts.json'); const v = readJson(f, {}); let n = 0;
  for (const a of add) if (a.key && VERDICT[a.state]) { v[a.key] = { state: a.state, why: String(a.why || '').slice(0, 160), at: new Date().toISOString().slice(0, 10) }; n++; }
  fs.mkdirSync(cacheDir, { recursive: true }); fs.writeFileSync(f, JSON.stringify(v, null, 1));
  console.log(`판정 ${n}개 저장(받은 ${add.length}개)`);
}
// 요약이 없거나 낡은 문서 목록(Haiku에 넘길 것)
function todo(map) {
  const want = cfg.summarize || ['docs/'];
  const list = Object.entries(map.docs).filter(([f, d]) => want.some((w) => f.startsWith(w)) && (!d.summary || d.summary.startsWith('(낡음)') || d.role === undefined));
  console.log(JSON.stringify(list.map(([f, d]) => ({ file: f, lines: d.lines, sha: d.sha }))));
}
// stdin: [{file, sha, summary, role, todoSections}] — mapper가 돌려준 요약·문서 역할·일감 칸 후보를 저장
function put() {
  const add = JSON.parse(fs.readFileSync(0, 'utf8'));
  const f = path.join(cacheDir, 'summaries.json'); const s = readJson(f, {});
  for (const a of add) if (a.file && a.summary) s[a.file] = { sha: a.sha, v: SUMMARY_V, summary: String(a.summary).replace(/\s+/g, ' ').slice(0, 160), role: a.role || '모름', todoSections: (a.todoSections || []).map(String).slice(0, 10) };
  fs.mkdirSync(cacheDir, { recursive: true }); fs.writeFileSync(f, JSON.stringify(s, null, 1));
  console.log(`요약 ${add.length}개 넣음`);
}

const map = ['scan', 'brief', 'show', 'open', 'check', 'todo', 'candidates', 'judge'].includes(cmd) ? scan() : null;
switch (cmd) {
  case 'scan': console.log(`지도 만듦: ${rel(path.relative(root, outDir))}/MAP.md · 번호 ${Object.keys(map.ids).length} · 넘김 열림 ${map.handoffs.filter(isOpen).length}`); break;
  case 'brief': {
    const c = Object.entries(counts(map, true, 'open')).map(([k, v]) => `${k} ${v}`).join('·');
    const unc = map.handoffs.filter((h) => h.state === 'unclear').length;
    const old = map.handoffs.filter((h) => h.state === 'open' && !recent(h)).length;
    const iss = Object.values(map.issues).filter((i) => i.state === 'OPEN').length;
    const its = map.items.filter(isOpen).length;
    const got = map.issues._fetched ? `(${map.issues._fetched.slice(5, 10)} 받음)` : '';
    console.log(`[일감 지도] 최근 ${cfg.recentDays || 7}일 열린 넘김 ${c || '없음'} · 확인 필요 ${unc} · 그 전 미확인 ${old}${(cfg.sources || []).length ? ` · 원천 일감 ${its}` : ''}${got ? ` · 열린 이슈 ${iss}${got}` : ''}${map.warn ? ` · 주의: ${map.warn}` : ''} — 자세히 /work-map`);
    break;
  }
  case 'show': show(map, process.argv[3]); break;
  case 'open': open(map, process.argv[3]); break;
  case 'check': process.exitCode = check(map).length ? 1 : 0; break;
  case 'issues': issues(); break;
  case 'todo': todo(map); break;
  case 'put': put(); break;
  case 'candidates': console.log(JSON.stringify(candidates(map))); break;
  case 'judge': judge(map); break;
  case 'verdict': verdict(); break;
  default: console.error(`모르는 명령: ${cmd}`); process.exitCode = 1;
}
