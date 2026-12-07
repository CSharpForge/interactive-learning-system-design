import { useEffect, useState } from 'react'

/**
 * Path routes: / is the overview, /lessons/<n>/ is lesson n. Every route is also a prerendered
 * HTML file (scripts/prerender.mjs), so search engines and link previews see real content.
 * Old hash links (#/<topic>/<n>) are moved to the matching path once, at start-up.
 */
export const HOME_HREF = '/'

/** lesson: null for the overview, 0 for an address that is not a page (shows "not found"). */
export function parsePath(path: string): { lesson: number | null } {
  const clean = path.replace(/\/+$/, '')
  if (clean === '' || clean === '/index.html') return { lesson: null }
  const m = /^\/lessons\/(\d+)$/.exec(clean)
  const n = m ? Number(m[1]) : NaN
  return { lesson: Number.isInteger(n) && n > 0 ? n : 0 }
}

export function lessonHref(n: number): string {
  return `/lessons/${n}/`
}

/** Where an old #/<topic>/<n> link should go now, or null if the hash is not an old route. */
export function legacyHashTarget(hash: string): string | null {
  if (!hash.startsWith('#/') && hash !== '#') return null
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  if (parts.length === 0) return HOME_HREF
  const n = parts.length >= 2 ? Number(parts[1]) : NaN
  return Number.isInteger(n) && n > 0 ? lessonHref(n) : HOME_HREF
}

/** Same-origin, plain left click on a link we can handle without a page load. */
function internalTarget(e: MouseEvent): string | null {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null
  const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
  if (!a || a.target || a.hasAttribute('download')) return null
  const url = new URL(a.href, window.location.href)
  if (url.origin !== window.location.origin || url.hash) return null
  return url.pathname
}

/** Current route; `initialPath` is used when rendering outside a browser (prerendering). */
export function usePathRoute(initialPath?: string) {
  const [path, setPath] = useState(() => initialPath ?? window.location.pathname)
  useEffect(() => {
    const onPop = () => setPath(window.location.pathname)
    const onClick = (e: MouseEvent) => {
      const to = internalTarget(e)
      if (to === null) return
      e.preventDefault()
      if (to !== window.location.pathname) window.history.pushState(null, '', to)
      setPath(to)
    }
    window.addEventListener('popstate', onPop)
    document.addEventListener('click', onClick)
    return () => {
      window.removeEventListener('popstate', onPop)
      document.removeEventListener('click', onClick)
    }
  }, [])
  return parsePath(path)
}
