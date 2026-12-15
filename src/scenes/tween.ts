import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

/** How long a scene takes to glide from one step to the next. */
export const GLIDE_MS = 700

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

/**
 * Motion follows <html data-motion="full|reduced">, set before first paint from the learner's choice
 * (see `app/motion.ts`), or from the system's reduced-motion setting when they have not chosen.
 */
function subscribe(cb: () => void) {
  try {
    const mo = new MutationObserver(cb)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] })
    return () => mo.disconnect()
  } catch {
    return () => {}
  }
}

export function prefersReducedMotion(): boolean {
  try {
    const m = document.documentElement.dataset.motion
    if (m === 'full' || m === 'reduced') return m === 'reduced'
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

/** True when the learner (or their system) asked for less motion. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, prefersReducedMotion, () => false)
}

export type Values = Record<string, number>

/**
 * Glide a set of named numbers toward their targets, so a scene moves between steps instead of jumping.
 * Names that are new start at their target. With reduced motion (or no animation frames) it returns the targets,
 * unless `gentle` is set: numbers that only count up or down (no movement on screen) still glide then.
 */
export function useTween(target: Values, ms = GLIDE_MS, gentle = false): Values {
  const reduce = useReducedMotion() && !gentle
  const sig = JSON.stringify(target)
  const [shown, setShown] = useState<Values>(target)
  const last = useRef<Values>(target)

  useEffect(() => {
    if (typeof requestAnimationFrame !== 'function') return
    const to = JSON.parse(sig) as Values
    const from = last.current
    const start = performance.now()
    const moving = !reduce && Object.keys(to).some((k) => k in from && Math.abs(from[k] - to[k]) > 1e-3)
    let raf = 0
    const tick = (now: number) => {
      const p = moving ? Math.min(1, (now - start) / ms) : 1
      const e = ease(p)
      const v: Values = {}
      for (const k of Object.keys(to)) v[k] = k in from ? from[k] + (to[k] - from[k]) * e : to[k]
      last.current = v
      setShown(v)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [sig, ms, reduce])

  if (reduce || typeof requestAnimationFrame !== 'function') return target
  const out: Values = {}
  for (const k of Object.keys(target)) out[k] = k in shown ? shown[k] : target[k]
  return out
}

/** A view box that pans and zooms smoothly when the drawing's extent changes. */
export function useCamera(x: number, width: number, height: number, y = 0): string {
  const v = useTween({ x: Math.floor(x), y, w: Math.ceil(width), h: Math.ceil(height) })
  return `${v.x.toFixed(1)} ${v.y.toFixed(1)} ${v.w.toFixed(1)} ${v.h.toFixed(1)}`
}

/** Round a gliding number to as many decimals as its target has (at most two). */
export function roundLike(value: number, target: number): number {
  const d = Number.isInteger(target) ? 0 : Math.abs(target * 10 - Math.round(target * 10)) < 1e-9 ? 1 : 2
  return Number(value.toFixed(d))
}
