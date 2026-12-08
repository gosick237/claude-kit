// ux-deslop 측정 도우미. 브라우저 페이지 안에서 실행(내장 브라우저 javascript_tool, DevTools 콘솔 등).
// 파일 내용을 그대로 붙여 넣으면 window.DS가 생긴다. 페이지를 바꾸지 않는다(preview만 스타일을 잠시 바꾸고 restore로 되돌림).
// 사용 예는 measure.md.
(() => {
  const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}]/u // 화살표(↪ 등)는 글자 기호라 뺌
  // 같은 뜻으로 섞여 쓰이기 쉬운 기호 묶음
  const VARIANTS = { check: '✓✔☑✅', cross: '✗✘✕×❌', warn: '⚠❗!', dot: '●•◉', arrow: '→➜➤▶▸', more: '⋯…' }

  const visible = (root = document.body) => [...root.querySelectorAll('*')].filter(e => {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e)
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'
  })
  const ownText = e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim()
  // exclude: 사용자·데이터가 쓴 내용(글 본문 등) 선택자. 그 안의 것은 UI가 아니라서 셈에서 뺀다
  const isUI = (e, exclude) => !exclude || !e.closest(exclude)
  const tally = (els, f) => {
    const m = {}
    for (const e of els) { const v = f(e); if (v != null && v !== '') m[v] = (m[v] || 0) + 1 }
    return Object.fromEntries(Object.entries(m).sort((a, b) => b[1] - a[1]))
  }

  const DS = {
    // 1. 글씨: 글자를 직접 가진 요소의 크기·굵기·줄 높이·글꼴 분포
    type({ root, exclude } = {}) {
      const els = visible(root).filter(e => ownText(e) && isUI(e, exclude))
      const cs = e => getComputedStyle(e)
      return {
        sizes: tally(els, e => cs(e).fontSize),
        weights: tally(els, e => cs(e).fontWeight),
        lineHeights: tally(els, e => cs(e).lineHeight),
        families: tally(els, e => cs(e).fontFamily.split(',')[0].trim()),
        halfPx: Object.keys(tally(els, e => cs(e).fontSize)).filter(v => /\.\d/.test(v)),
        lang: document.documentElement.lang || '(없음)',
        wordBreak: getComputedStyle(document.body).wordBreak,
      }
    },
    // 2. 간격·둥글기: 0이 아닌 값 분포 + 4px 격자 밖 값
    box({ root, exclude, grid = 4 } = {}) {
      const els = visible(root).filter(e => isUI(e, exclude))
      const px = v => v.split(/\s+/).filter(x => x !== '0px' && x !== 'normal')
      const all = {}
      const add = (k, vs) => vs.forEach(v => { (all[k] ??= {})[v] = (all[k][v] || 0) + 1 })
      for (const e of els) {
        const s = getComputedStyle(e)
        add('padding', px(`${s.paddingTop} ${s.paddingRight} ${s.paddingBottom} ${s.paddingLeft}`))
        add('margin', px(`${s.marginTop} ${s.marginRight} ${s.marginBottom} ${s.marginLeft}`).filter(v => !v.startsWith('-')))
        add('gap', px(s.gap || ''))
        const r = s.borderTopLeftRadius
        if (r !== '0px' && !r.includes('%') && parseFloat(r) < 500) add('radius', [r])
      }
      const sort = o => Object.fromEntries(Object.entries(o ?? {}).sort((a, b) => b[1] - a[1]))
      const off = o => Object.keys(o ?? {}).filter(v => /^\d+px$/.test(v) && parseFloat(v) % grid !== 0 && parseFloat(v) > 2) // 소수(%·auto에서 나온 값)는 뺌
      return { padding: sort(all.padding), gap: sort(all.gap), margin: sort(all.margin), radius: sort(all.radius),
        offGrid: [...new Set([...off(all.padding), ...off(all.gap), ...off(all.margin)])].sort((a, b) => parseFloat(a) - parseFloat(b)) }
    },
    // 3. 아이콘: UI 안 이모지(어디에, 무엇) + 같은 뜻 기호 변형
    icons({ root, exclude } = {}) {
      const els = visible(root).filter(e => isUI(e, exclude))
      const found = new Map()
      for (const e of els) {
        const t = ownText(e); if (!EMOJI.test(t)) continue
        const key = `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : ''}`
        for (const ch of t.match(new RegExp(EMOJI.source, 'gu')) ?? []) found.set(`${ch} ${key}`, (found.get(`${ch} ${key}`) || 0) + 1)
      }
      const text = els.filter(e => ownText(e)).map(ownText).join('\n')
      const variants = {}
      for (const [k, chars] of Object.entries(VARIANTS)) {
        const used = [...chars].filter(c => text.includes(c))
        if (used.length > 1) variants[k] = Object.fromEntries(used.map(c => [c, text.split(c).length - 1]))
      }
      return { emoji: Object.fromEntries([...found].sort((a, b) => b[1] - a[1])), variants }
    },
    // 4. 넘침: 말줄임(…)으로 잘린 것·가로로 넘친 것. sel로 좁힐 수 있음
    overflow({ sel = '*', root } = {}) {
      const els = visible(root).filter(e => e.matches(sel))
      const cut = els.filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).textOverflow === 'ellipsis')
      const spill = els.filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX === 'visible' && ownText(e))
      const name = e => `${e.tagName.toLowerCase()}${typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : ''}: ${(e.textContent || '').trim().slice(0, 24)}`
      return { cut: cut.length, spill: spill.length, cutList: cut.slice(0, 15).map(name), pageX: document.documentElement.scrollWidth - innerWidth }
    },
    // 5. 미리보기: 같은 출처의 모든 스타일시트 글을 대응 표로 바꿔 주입. 코드는 안 바뀜
    //    map = { 'font-size': { '12.5px': '13px' }, 'border-radius': { '6px': '8px' }, 'font-weight': { '600': '700' } }
    //    extra = 덧붙일 CSS 글, only = 특정 선택자에만 다른 값을 줄 때 extra에 씀
    async preview(map = {}, extra = '') {
      DS.restore()
      const sheets = []
      for (const n of document.querySelectorAll('link[rel="stylesheet"], style')) {
        if (n.dataset.dsPreview) continue
        let css = null
        if (n.tagName === 'STYLE') css = n.textContent
        else { try { const u = new URL(n.href); if (u.origin === location.origin || u.protocol === 'file:') css = await (await fetch(n.href)).text() } catch { } }
        if (css == null) continue // 다른 출처는 건너뜀
        sheets.push([n, css])
      }
      const prop = (css, p, table) => css.replace(new RegExp(`(${p}\\s*:\\s*)([^;}]+)`, 'g'), (m, head, val) =>
        head + val.replace(/-?\d*\.?\d+px|\b[1-9]00\b/g, v => table[v] ?? v))
      for (const [n, css] of sheets) {
        let out = css
        for (const [p, table] of Object.entries(map)) {
          out = prop(out, p, table)
          if (p === 'font-size') out = out.replace(/(\bfont\s*:\s*)(-?\d*\.?\d+px)/g, (m, h, v) => h + (table[v] ?? v)) // font 줄임 꼴
        }
        const s = document.createElement('style'); s.dataset.dsPreview = '1'; s.textContent = out
        n.after(s); n.dataset.dsHidden = '1'; n.disabled = true
      }
      if (extra) { const s = document.createElement('style'); s.dataset.dsPreview = '1'; s.textContent = extra; document.head.append(s) }
      await new Promise(r => setTimeout(r, 300))
      return { sheets: sheets.length }
    },
    restore() {
      document.querySelectorAll('style[data-ds-preview]').forEach(s => s.remove())
      document.querySelectorAll('[data-ds-hidden]').forEach(n => { n.disabled = false; delete n.dataset.dsHidden })
    },
    // 6. 전후 비교: 같은 측정을 전·후로 돌려 나란히
    async compare(map, extra, measure = () => ({ type: DS.type(), overflow: DS.overflow() })) {
      DS.restore(); await new Promise(r => setTimeout(r, 200))
      const before = measure()
      await DS.preview(map, extra)
      const after = measure()
      return { before, after } // 끝나면 DS.restore()
    },
  }
  window.DS = DS
  return 'DS 준비됨: type · box · icons · overflow · preview · restore · compare'
})()
