import { useCallback, useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'
const KEY = 'ila:theme'

function systemTheme(): Theme {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function saved(): Theme | null {
  try {
    const v = window.localStorage.getItem(KEY)
    return v === 'light' || v === 'dark' ? v : null
  } catch {
    return null
  }
}

/** Keep the browser's address-bar colour in step with a theme the learner chose by hand. */
function syncThemeColor(theme: Theme) {
  const colour = theme === 'dark' ? '#191d3d' : '#ffffff'
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', colour))
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => saved() ?? systemTheme())

  useEffect(() => {
    // Only pin the theme once the learner chooses one; until then follow the system.
    if (saved()) {
      document.documentElement.dataset.theme = theme
      syncThemeColor(theme)
    }
  }, [theme])

  const toggle = useCallback(() => {
    setTheme((t) => {
      const next: Theme = t === 'dark' ? 'light' : 'dark'
      try {
        window.localStorage.setItem(KEY, next)
      } catch {
        /* ignore */
      }
      document.documentElement.dataset.theme = next
      return next
    })
  }, [])

  return { theme, toggle }
}
