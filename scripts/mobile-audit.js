/*
 * Mobile audit. Run it in the browser on a page of the built app (e.g. `npm run preview`):
 *   const s = document.createElement('script'); s.src = '/mobile-audit.js'; document.head.append(s)
 *   await window.mobileAudit({ sizes: [[360, 740]], langs: ['en', 'ar'], routes: ['/', '/lessons/1/'] })
 * It loads each route in a hidden iframe of the given size (so media queries behave like a phone) and
 * reports: sideways overflow, touch targets under 44px, tiny text, content hidden behind the sticky bar,
 * and clipped text. Copy it to dist/ before using it (dist/ is not deployed from source).
 */
window.mobileAudit = async function mobileAudit({ sizes, langs = ['en'], routes, steps = [0, 3], minTarget = 44, minText = 11, minSvgText = 10 }) {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
  const found = new Map()
  const add = (kind, where, detail) => {
    const key = `${kind}|${detail}`
    if (!found.has(key)) found.set(key, { kind, detail, where: new Set() })
    found.get(key).where.add(where)
  }
  const label = (el) => {
    const cls = typeof el.className === 'string' ? el.className.split(' ')[0] : el.className?.baseVal?.split(' ')[0]
    const txt = (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 24)
    return `${el.tagName.toLowerCase()}${cls ? '.' + cls : ''}${txt ? ` "${txt}"` : ''}`
  }

  for (const [w, h] of sizes) {
    for (const lang of langs) {
      localStorage.setItem('ila:lang', lang)
      for (const route of routes) {
        const frame = document.createElement('iframe')
        frame.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;border:0;visibility:hidden`
        frame.setAttribute('scrolling', 'no') // phones overlay their scrollbars, so do not let one take width here
        frame.src = `${route}?audit=${w}x${h}-${lang}`
        document.body.append(frame)
        await new Promise((r) => (frame.onload = r))
        await sleep(450)
        const win = frame.contentWindow, doc = frame.contentDocument
        for (const stepCount of /^\/lessons\/\d+/.test(route) ? steps : [0]) {
          for (let i = 0; i < stepCount; i++) doc.querySelector('.bar .btn--cta')?.click()
          await sleep(120)
          const where = `${w}x${h} ${lang} ${route} step+${stepCount}`
          const vw = win.innerWidth

          if (doc.documentElement.scrollWidth > vw + 1) add('overflow-x', where, `page is ${doc.documentElement.scrollWidth}px wide in a ${vw}px viewport`)

          // elements poking outside the viewport (ignore scroll containers, the code listing's lines and the closed drawer)
          for (const el of doc.querySelectorAll('body *')) {
            if (el.closest('.stepper, .iso-grid, .drawer:not([data-open="true"]), .sr-only') || el.matches('.iso-grid, .code *')) continue
            const r = el.getBoundingClientRect()
            if (r.width === 0 || r.height === 0) continue
            if (r.right > vw + 1 || r.left < -1) add('outside-viewport', where, label(el))
          }

          // touch targets
          const sel = 'button, a[href], select, input, [role="switch"], summary'
          for (const el of doc.querySelectorAll(sel)) {
            if (el.closest('.drawer:not([data-open="true"])')) continue
            const r = el.getBoundingClientRect()
            if (r.width === 0 || r.height === 0) continue
            if (r.width < minTarget - 0.5 || r.height < minTarget - 0.5) add('small-target', where, `${label(el)} is ${Math.round(r.width)}x${Math.round(r.height)}`)
          }

          // text size (HTML) and effective size (SVG after scaling)
          const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT)
          const seen = new Set()
          while (walker.nextNode()) {
            const n = walker.currentNode
            if (!n.textContent.trim()) continue
            const el = n.parentElement
            if (!el || el.closest('.drawer:not([data-open="true"]), .sr-only')) continue
            const cs = win.getComputedStyle(el)
            if (cs.display === 'none' || cs.visibility === 'hidden') continue
            let px = parseFloat(cs.fontSize)
            const inSvg = !!el.closest('svg')
            if (inSvg) {
              const m = el.getScreenCTM?.()
              if (m) px = px * Math.hypot(m.a, m.b)
            }
            const key = label(el).replace(/ ".*"/, '') + '@' + Math.round(px * 10)
            if (px < (inSvg ? minSvgText : minText) && !seen.has(key)) { seen.add(key); add('small-text', where, `${label(el).replace(/ ".*"/, '')} renders at ${px.toFixed(1)}px`) }
          }

          // sticky bar hiding the end of the page
          const bar = doc.querySelector('.bar')
          if (bar) {
            win.scrollTo(0, 1e6)
            await sleep(60)
            const barTop = bar.getBoundingClientRect().top
            const page = doc.querySelector('.page')
            const kids = [...(page?.querySelector('article, .home')?.children ?? []), ...doc.querySelectorAll('.site-footer > *')].filter((k) => !k.classList.contains('bar'))
            const last = kids.at(-1)
            const lastBottom = last ? last.getBoundingClientRect().bottom : 0
            if (lastBottom > barTop + 1) add('hidden-by-bar', where, `content ends ${Math.round(lastBottom - barTop)}px below the top of the bar`)
            win.scrollTo(0, 0)
          }

          // clipped text
          for (const el of doc.querySelectorAll('.metric, .metric *, .chip, .btn, .lesson-link, .control label, .stepper__short, .eyebrow')) {
            if (el.closest('.drawer:not([data-open="true"])')) continue
            if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow !== 'visible') add('clipped-text', where, label(el))
          }
        }
        frame.remove()
      }
    }
  }
  localStorage.removeItem('ila:lang')
  return [...found.values()].map((f) => ({ kind: f.kind, detail: f.detail, count: f.where.size, example: [...f.where][0] }))
}
