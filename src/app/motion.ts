import { useCallback, useEffect, useState } from 'react'

export type Motion = 'full' | 'reduced'
const KEY = 'ila:motion'
const QUERY = '(prefers-reduced-motion: reduce)'

function saved(): Motion | null {
  try {
    const v = window.localStorage.getItem(KEY)
    return v === 'full' || v === 'reduced' ? v : null
  } catch {
    return null
  }
}

function system(): Motion {
  try {
    return window.matchMedia(QUERY).matches ? 'reduced' : 'full'
  } catch {
    return 'full'
  }
}

/**
 * Animations follow the system's reduced-motion setting until the learner picks one by hand; that choice is
 * remembered. The result is written to <html data-motion>, which the CSS and the scenes read.
 */
export function useMotion() {
  const [motion, setMotion] = useState<Motion>(() => saved() ?? system())

  useEffect(() => {
    document.documentElement.dataset.motion = motion
  }, [motion])

  // Without a choice of their own, follow the system setting when it changes.
  useEffect(() => {
    try {
      const mq = window.matchMedia(QUERY)
      const onChange = () => { if (!saved()) setMotion(system()) }
      mq.addEventListener('change', onChange)
      return () => mq.removeEventListener('change', onChange)
    } catch {
      return undefined
    }
  }, [])

  const toggle = useCallback(() => {
    setMotion((m) => {
      const next: Motion = m === 'full' ? 'reduced' : 'full'
      try {
        window.localStorage.setItem(KEY, next)
      } catch {
        /* ignore */
      }
      return next
    })
  }, [])

  return { motion, toggle }
}
