import { useEffect, useState } from 'react'

/** Hash routes: #/<topic>/<lesson-number>. Works on any static host or subdomain. */
export function parseHash(hash: string): { lesson: number | null } {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  const n = parts.length >= 2 ? Number(parts[1]) : NaN
  return { lesson: Number.isInteger(n) && n > 0 ? n : null }
}

export function lessonHref(topic: string, n: number): string {
  return `#/${topic}/${n}`
}

export function useHashRoute() {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const on = () => setHash(window.location.hash)
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return parseHash(hash)
}
