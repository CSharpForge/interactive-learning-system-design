import { useCallback, useState } from 'react'
import { TOPIC } from '../lessons/topic'
import { readJson, writeJson } from './storage'

export interface Progress {
  last: number
  completed: number[]
}

const KEY = `ila:${TOPIC}:progress`

export function sanitize(value: unknown): Progress {
  const v = (value ?? {}) as Partial<Progress>
  const completed = Array.isArray(v.completed) ? v.completed.filter((n) => Number.isInteger(n) && n > 0) : []
  const last = Number.isInteger(v.last) && (v.last as number) > 0 ? (v.last as number) : 1
  return { last, completed: [...new Set(completed)] }
}

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(() => sanitize(readJson<unknown>(KEY, null)))

  const update = useCallback((fn: (p: Progress) => Progress) => {
    setProgress((p) => {
      const next = fn(p)
      writeJson(KEY, next)
      return next
    })
  }, [])

  const visit = useCallback((n: number) => update((p) => (p.last === n ? p : { ...p, last: n })), [update])
  const complete = useCallback(
    (n: number) => update((p) => (p.completed.includes(n) ? p : { ...p, completed: [...p.completed, n] })),
    [update],
  )
  return { progress, visit, complete }
}
