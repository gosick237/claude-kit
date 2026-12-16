#!/usr/bin/env node
// ux-deslop 측정 도우미 — 안드로이드 Compose용(웹은 measure.js). 코드·기기를 바꾸지 않고 파일만 읽는다.
// 사용 예와 읽는 법은 measure-android.md.
//   node measure-android.mjs code [--stage 함수,함수] <파일.kt…>   코드에 적힌 값의 분포(무대와 틀을 나눠)
//   node measure-android.mjs dump --density 420 <화면.xml>          uiautomator dump를 dp로, 작은 터치 영역
//   node measure-android.mjs color <화면.raw> x1,y1,x2,y2           그 칸의 색 상위와 대비(raw = screencap, -p 없이)
//   node measure-android.mjs test                                   자가 시험
import { readFileSync } from 'node:fs'
import { basename } from 'node:path'
import assert from 'node:assert/strict'

const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}]/gu

// 주석을 같은 길이 빈칸으로(줄 번호가 안 밀림). 글자 속 //(주소)는 남긴다
const strip = s => s.replace(/"(?:\\.|[^"\\\n])*"|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, m => m[0] === '"' ? m : m.replace(/[^\n]/g, ' '))
// open 자리의 여는 괄호와 짝인 닫는 괄호 다음 자리. 글자 속 괄호는 건너뛴다
function close(s, open) {
  const a = s[open], b = { '(': ')', '{': '}' }[a]
  for (let i = open, d = 0; i < s.length; i++) {
    if (s[i] === '"') { for (i++; i < s.length && s[i] !== '"'; i++) if (s[i] === '\\') i++; continue }
    if (s[i] === a) d++
    else if (s[i] === b && --d === 0) return i + 1
  }
  return s.length
}
// 이름이 name인 호출들의 [시작, 괄호 안 글]. fun 선언은 뺌
function calls(s, name) {
  return [...s.matchAll(new RegExp(`(fun\\s+)?(?<![\\w])(?:${name})\\(`, 'g'))].filter(m => !m[1]).map(m => {
    const open = m.index + m[0].length - 1
    return [m.index, s.slice(open + 1, close(s, open) - 1)]
  })
}
const tally = a => Object.entries(a.reduce((m, v) => (m[v] = (m[v] || 0) + 1, m), {})).sort((x, y) => y[1] - x[1]).map(([v, n]) => `${v}×${n}`).join('  ') || '없음'
const dps = t => [...t.matchAll(/(?<![\w.])([\d.]+)\.dp/g)].map(m => +m[1])

function codeValues(s) {
  const all = re => [...s.matchAll(re)].map(m => m[1])
  const sps = re => all(re).flatMap(t => t.match(/[\d.]+\.sp/g) || []) // if (big) 20.sp else 16.sp 도 둘 다
  const texts = calls(s, 'Text').map(c => c[1])
  return {
    size: sps(/fontSize\s*=\s*([^,\n]*)/g), lineHeight: sps(/lineHeight\s*=\s*([^,\n]*)/g),
    weight: all(/FontWeight\.(\w+)/g), role: all(/typography\.(\w+)/g),
    bare: texts.filter(t => !/fontSize|style\s*=|typography/.test(t)).map(t => (t.match(/"(?:\\.|[^"\\])*"/) || [t.slice(0, 30)])[0]),
    gap: ['padding', 'spacedBy', 'PaddingValues'].flatMap(n => calls(s, n).flatMap(c => dps(c[1])))
      .concat(calls(s, 'Spacer').flatMap(c => dps(c[1]))),
    radius: calls(s, 'RoundedCornerShape').flatMap(c => /\.dp/.test(c[1]) ? dps(c[1]).map(v => v + '.dp') : [c[1].trim()]).concat(all(/(?<!\w)(CircleShape)\b(?!\s*$)/g), all(/shapes\.(\w+)/g)),
    icon: calls(s, 'Icon').map(c => (c[1].match(/(?:size|requiredSize)\(([^)]*)\)/) || [0, '기본(24)'])[1]),
    color: all(/(?<!\w)Color\((0x[0-9A-Fa-f]+)\)/g), gradient: all(/(Brush\.\w+)/g),
    infinite: all(/(rememberInfiniteTransition|infiniteRepeatable)\(/g), emoji: s.match(EMOJI) || [],
  }
}
function splitStage(src, stage) {
  let frame = strip(src).replace(/^import .*$/gm, m => ' '.repeat(m.length)), pic = ''
  for (const name of stage) {
    const m = new RegExp(`fun\\s+(?:[\\w.]+\\.)?${name}\\s*\\(`).exec(frame)
    if (!m) continue
    const params = close(frame, m.index + m[0].length - 1), brace = frame.indexOf('{', params)
    const end = brace < 0 ? frame.length : close(frame, brace)
    pic += frame.slice(m.index, end) + '\n'
    frame = frame.slice(0, m.index) + frame.slice(m.index, end).replace(/[^\n]/g, ' ') + frame.slice(end)
  }
  // 무대에서만 쓰는 색 상수(파일 맨 위 val)는 무대로
  frame = frame.replace(/^.*\bval (\w+)\s*=\s*Color\(.*$/gm, (line, n) => {
    const used = t => new RegExp(`\\b${n}\\b`, 'g')[Symbol.match](t)?.length || 0
    if (used(frame) > 1 || !used(pic)) return line
    pic += line + '\n'
    return ''
  })
  return { frame, pic }
}
const LABEL = { size: '글자 크기', lineHeight: '줄 높이', weight: '굵기', role: '글자 역할(테마)', gap: '간격 dp', radius: '둥글기', icon: '아이콘 크기', color: '박아 쓴 색', gradient: '그라디언트', infinite: '무한 움직임', emoji: '이모지·기호' }

function code(files, stage) {
  const found = new Set()
  for (const part of ['frame', 'pic']) {
    if (part === 'pic' && !stage.length) break
    const sum = {}, off = []
    for (const f of files) {
      const s = splitStage(readFileSync(f, 'utf8'), stage)[part]
      if (part === 'pic') for (const n of stage) if (new RegExp(`fun\\s+(?:[\\w.]+\\.)?${n}\\s*\\(`).test(s)) found.add(n)
      for (const [k, v] of Object.entries(codeValues(s))) sum[k] = (sum[k] || []).concat(v)
      if (part === 'frame') s.split('\n').forEach((l, i) => {
        const bad = /padding|spacedBy|PaddingValues|Spacer/.test(l) ? dps(l).filter(v => v > 2 && v % 4) : []
        if (bad.length) off.push(`${basename(f)}:${i + 1} (${bad.join('·')})`)
      })
    }
    console.log(part === 'frame' ? '## 틀' : `## 무대 (${stage.join(', ')}) — 틀 규칙으로 판정하지 않음`)
    for (const k of Object.keys(LABEL)) console.log(`- ${LABEL[k]}: ${tally(sum[k])}`)
    console.log(`- 크기를 안 적은 Text(테마·부품 기본값): ${sum.bare.length}개 ${sum.bare.slice(0, 12).join(' ')}`)
    if (part === 'frame') console.log(`- 4dp 격자 밖 후보(그 줄의 크기 값도 섞임): ${off.join('  ') || '없음'}`)
  }
  const miss = stage.filter(n => !found.has(n))
  if (miss.length) console.log(`! 무대 함수를 못 찾음: ${miss.join(', ')}`)
}

function nodes(xml, k) {
  const un = s => s.replace(/&#10;/g, ' ').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&apos;/g, "'").replace(/&amp;/g, '&')
  const out = [], stack = []
  for (const m of xml.matchAll(/<node ([^>]*?)(\/?)>|<\/node>/g)) {
    if (!m[1]) { stack.pop(); continue }
    const a = Object.fromEntries([...m[1].matchAll(/([\w-]+)="([^"]*)"/g)].map(x => [x[1], un(x[2])]))
    const [x, y, X, Y] = a.bounds.match(/-?\d+/g).map(Number)
    const n = { x: x / k, y: y / k, w: (X - x) / k, h: (Y - y) / k, px: [x, y, X, Y].join(','), text: a.text, desc: a['content-desc'], cls: a.class.split('.').pop(), tap: a.clickable === 'true', kids: [] }
    stack.at(-1)?.kids.push(n); out.push(n)
    if (!m[2]) stack.push(n)
  }
  return out
}
const r = v => Math.round(v * 10) / 10
const name = n => n.desc || n.text || n.kids.map(name).filter(Boolean).join(' ')
function dump(file, density) {
  const all = nodes(readFileSync(file, 'utf8'), density / 160), tap = all.filter(n => n.tap)
  console.log('## 글·그림 (dp: 왼쪽,위 폭×높이 | px 칸)')
  for (const n of all) if (n.text || n.desc) console.log(`- ${r(n.x)},${r(n.y)} ${r(n.w)}×${r(n.h)} | ${n.px} | ${n.text ? `"${n.text}"` : ''}${n.desc ? ` [설명: ${n.desc}]` : ''}`)
  console.log('## 누르는 것 (터치 영역 / 보이는 크기)')
  for (const n of tap) {
    const b = n.kids.find(c => /Button|CheckBox|Switch/.test(c.cls))
    const small = n.w < 47.5 || n.h < 47.5 // 반올림 여유 0.5
    console.log(`- ${r(n.x)},${r(n.y)} 터치 ${r(n.w)}×${r(n.h)} / 보임 ${b ? `${r(b.w)}×${r(b.h)}` : '모름(스크린샷으로)'} "${name(n) || '이름 없음 !'}"${small ? ' ! 48dp 미만(화면 끝에서 잘렸는지 먼저 봄)' : ''}`)
  }
  console.log(`## 왼쪽 시작 줄: ${tally(all.filter(n => n.text || n.tap).map(n => r(n.x)))}`)
}

const lum = c => [16, 8, 0].map(s => (c >> s & 255) / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0)
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
function color(buf, box) {
  const w = buf.readUInt32LE(0), h = buf.readUInt32LE(4), fmt = buf.readUInt32LE(8), head = buf.length - w * h * 4
  // 형식 1 = RGBA_8888. 머리 길이(12·16)는 안드로이드 판마다 달라 파일 크기로 구한다
  if (fmt !== 1 || head < 12 || head > 16) throw Error(`읽을 수 없는 raw(${w}×${h}, 형식 ${fmt}) — adb exec-out screencap > 파일 로 다시(-p 없이)`)
  const [x1, y1, x2, y2] = box, m = new Map()
  for (let y = Math.max(0, y1); y < Math.min(h, y2); y++) for (let x = Math.max(0, x1); x < Math.min(w, x2); x++) {
    const c = buf.readUIntBE(head + (y * w + x) * 4, 3); m.set(c, (m.get(c) || 0) + 1)
  }
  const total = [...m.values()].reduce((a, v) => a + v, 0)
  return [...m].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([c, n], i, l) => ({ hex: '#' + c.toString(16).padStart(6, '0'), pct: r(100 * n / total), vs: r(contrast(c, l[0][0])) }))
}

function test() {
  const src = 'import a.b.c\n// fontSize = 99.sp\nfun A() { Text("가(나", fontSize = 12.5.sp); Text("기본"); Box(Modifier.padding(5.dp).height(300.dp)) }\nprivate fun DrawScope.Pic(x: Int = f(1)) { Text("그림", fontSize = 9.sp, color = Wall) }\nprivate val Wall = Color(0xFF112233)\nfun B() { Icon(i, null, Modifier.size(20.dp)); P(RoundedCornerShape(8.dp)) }'
  const { frame, pic } = splitStage(src, ['Pic']), v = codeValues(frame)
  assert.deepEqual(v.size, ['12.5.sp']); assert.deepEqual(codeValues(pic).size, ['9.sp'])
  assert.deepEqual([v.color, codeValues(pic).color], [[], ['0xFF112233']])
  assert.deepEqual(codeValues('Text(a, fontSize = if (big) 20.sp else 16.sp, x)').size, ['20.sp', '16.sp'])
  assert.deepEqual(v.gap, [5]); assert.deepEqual(v.bare, ['"기본"']); assert.deepEqual(v.icon, ['20.dp']); assert.deepEqual(v.radius, ['8.dp'])
  assert.equal(frame.split('\n').length, src.split('\n').length)
  const n = nodes('<node class="a.View" text="" content-desc="" clickable="true" bounds="[0,0][126,126]"><node class="a.Button" text="" content-desc="" clickable="false" bounds="[0,10][126,115]" /></node>', 2.625)
  assert.equal(n[0].h, 48); assert.equal(n[0].kids[0].h, 40)
  assert.equal(r(contrast(0xffffff, 0x000000)), 21)
  const raw = Buffer.alloc(16 + 8); raw.writeUInt32LE(2, 0); raw.writeUInt32LE(1, 4); raw.writeUInt32LE(1, 8); raw.set([255, 0, 0, 255, 255, 0, 0, 255], 16)
  assert.equal(color(raw, [0, 0, 2, 1])[0].hex, '#ff0000')
  console.log('통과')
}

const [cmd, ...rest] = process.argv.slice(2)
const opt = k => { const i = rest.indexOf(k); return i < 0 ? '' : rest.splice(i, 2)[1] }
if (cmd === 'code') { const stage = opt('--stage').split(',').filter(Boolean); code(rest, stage) }
else if (cmd === 'dump') { const d = +opt('--density'); if (!d) throw Error('--density 필요(adb shell wm density)'); dump(rest[0], d) }
else if (cmd === 'color') for (const c of color(readFileSync(rest[0]), rest[1].split(',').map(Number))) console.log(`${c.hex}  ${c.pct}%  맨 위 색과 대비 ${c.vs}:1`)
else if (cmd === 'test') test()
else console.log('code | dump | color | test — 사용법은 measure-android.md')
