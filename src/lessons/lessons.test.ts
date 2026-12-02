import { describe, expect, it } from 'vitest'
import i18n from '../i18n'
import type { Lesson, Params, Step } from '../story/types'
import { chapters, lessons } from './index'

function combos(l: Lesson): Params[] {
  let out: Params[] = [{ ...l.defaults }]
  for (const c of l.controls) {
    const values: (string | number | boolean)[] =
      c.kind === 'select' ? c.options : c.kind === 'toggle' ? [true, false] : [c.min, Math.round((c.min + c.max) / 2 / c.step) * c.step, c.max]
    out = out.flatMap((p) => values.map((v) => ({ ...p, [c.id]: v })))
  }
  return out
}

const has = (key: string) => i18n.exists(key, { lng: 'en' })

describe('lesson registry', () => {
  it('has unique ids, sequential numbers and 12 lessons in 4 chapters', () => {
    expect(new Set(lessons.map((l) => l.id)).size).toBe(lessons.length)
    expect(lessons.map((l) => l.number)).toEqual(lessons.map((_, i) => i + 1))
    expect(lessons).toHaveLength(12)
    expect(chapters).toHaveLength(4)
  })

  it('has English text for every chapter and lesson header', () => {
    for (const c of chapters) {
      expect(has(`chapters.${c.id}.title`), c.id).toBe(true)
      expect(has(`chapters.${c.id}.blurb`), c.id).toBe(true)
    }
    for (const l of lessons) {
      for (const f of ['title', 'body', 'notice']) expect(has(`lessons.${l.id}.${f}`), `${l.id}.${f}`).toBe(true)
      for (const c of l.controls) {
        expect(has(`lessons.${l.id}.controls.${c.id}.label`), `${l.id} control ${c.id}`).toBe(true)
        if (c.kind === 'select') for (const o of c.options) expect(has(`lessons.${l.id}.controls.${c.id}.options.${o}`), `${l.id} option ${o}`).toBe(true)
      }
    }
  })
})

describe.each(lessons.map((l) => [l.id, l] as const))('story: %s', (_id, lesson) => {
  const base = lesson.textBase ?? `lessons.${lesson.id}.steps`

  it('plays under every control combination with complete text', () => {
    for (const p of combos(lesson)) {
      const steps: Step[] = lesson.story(p)
      const where = JSON.stringify(p)
      expect(steps.length, where).toBeGreaterThanOrEqual(3)
      expect(new Set(steps.map((s) => s.key)).size, `unique keys ${where}`).toBe(steps.length)
      for (const s of steps) {
        for (const f of ['short', 'title', 'body', 'changed']) expect(has(`${base}.${s.text ?? s.key}.${f}`), `${where} ${s.key}.${f}`).toBe(true)
        expect(has(`tags.${s.tag}`), s.tag).toBe(true)
        for (const mt of s.metrics) {
          expect(has(`metrics.${mt.id}`), `metric ${mt.id}`).toBe(true)
          expect(has(`units.${mt.unit}`), `unit ${mt.unit}`).toBe(true)
        }
        const sc = s.scene
        const named = sc.kind === 'route' ? sc.nodes : sc.kind === 'fleet' ? [sc.lb, ...sc.servers] : sc.kind === 'sequence' ? sc.actors : sc.kind === 'stack' ? sc.layers : []
        for (const n of named) {
          expect(has(n.labelKey ?? `nodes.${n.id}`), `label ${n.id}`).toBe(true)
          if (n.chip) expect(has(n.chip.key), n.chip.key).toBe(true)
        }
        if (sc.kind === 'route') expect(sc.at).toBeLessThan(sc.nodes.length)
        if (sc.kind === 'fleet') expect(sc.servers.length).toBeLessThanOrEqual(4)
        if (sc.kind === 'sequence') {
          expect(sc.actors.length).toBeLessThanOrEqual(3)
          expect(sc.messages.length).toBeLessThanOrEqual(sc.rows)
          for (const msg of sc.messages) {
            expect(msg.from).toBeLessThan(sc.actors.length)
            expect(msg.to).toBeLessThan(sc.actors.length)
          }
        }
        if (sc.kind === 'stack') expect(sc.layers.length).toBeLessThanOrEqual(5)
        for (const v of Object.values(s.params ?? {})) if (typeof v === 'string' && v.startsWith('t:')) expect(has(v.slice(2)), v).toBe(true)
      }
    }
  })
})

describe('what the lessons teach', () => {
  const story = (id: string, p: Params) => lessons.find((l) => l.id === id)!.story(p)
  const lastMetric = (steps: Step[], id: string) => steps.at(-1)!.metrics.find((x) => x.id === id)?.n
  const metricAt = (steps: Step[], key: string, id: string) => steps.find((s) => s.key === key)!.metrics.find((x) => x.id === id)?.n

  it('response time shoots up near capacity and requests fail beyond it', () => {
    const steps = story('latency-load', { capacity: 400 })
    const ms = steps.map((s) => s.metrics.find((x) => x.id === 'latency')!.n)
    expect(ms[2]!).toBeLessThan(ms[3]!)
    expect(ms[3]!).toBeGreaterThan(ms[1]! * 3)
    expect(metricAt(steps, 'over', 'errors')!).toBeGreaterThan(0)
    expect(metricAt(story('latency-load', { capacity: 800 }), 'over', 'errors')).toBe(0)
  })

  it('losing the one big server is an outage, losing one of several is not', () => {
    expect(metricAt(story('scale-up-out', { strategy: 'up' }), 'crashBig', 'errors')).toBe(100)
    expect(metricAt(story('scale-up-out', { strategy: 'out' }), 'crashOne', 'errors')!).toBeLessThan(100)
    expect(lastMetric(story('scale-up-out', { strategy: 'out' }), 'errors')).toBe(0)
  })

  it('least connections keeps the busiest server lighter than round robin does', () => {
    expect(lastMetric(story('load-balancing', { algorithm: 'leastconn' }), 'busiest')!).toBeLessThan(lastMetric(story('load-balancing', { algorithm: 'roundrobin' }), 'busiest')!)
  })

  it('a cache hit skips the database and is faster than a miss', () => {
    expect(lastMetric(story('cache-aside', { hit: true }), 'dbQueries')).toBe(0)
    expect(lastMetric(story('cache-aside', { hit: false }), 'dbQueries')).toBe(1)
    expect(lastMetric(story('cache-aside', { hit: true }), 'time')!).toBeLessThan(lastMetric(story('cache-aside', { hit: false }), 'time')!)
  })

  it('a long TTL serves stale data and a short one reads the database more often', () => {
    expect(story('cache-expiry', { ttl: 100 }).map((s) => s.key)).toContain('stale')
    expect(story('cache-expiry', { ttl: 20 }).map((s) => s.key)).toContain('fresh')
    expect(lastMetric(story('cache-expiry', { ttl: 20 }), 'dbReads')!).toBeGreaterThan(lastMetric(story('cache-expiry', { ttl: 100 }), 'dbReads')!)
  })

  it('a lock turns a stampede of three queries into one', () => {
    expect(lastMetric(story('stampede', { lock: false }), 'dbQueries')).toBe(3)
    expect(lastMetric(story('stampede', { lock: true }), 'dbQueries')).toBe(1)
  })

  it('async replication can lose an acknowledged write, sync cannot', () => {
    expect(lastMetric(story('replication', { mode: 'async' }), 'lost')).toBe(1)
    expect(lastMetric(story('replication', { mode: 'sync' }), 'lost')).toBe(0)
    expect(lastMetric(story('replication', { mode: 'sync' }), 'writeMs')!).toBeGreaterThan(lastMetric(story('replication', { mode: 'async' }), 'writeMs')!)
  })

  it('range sharding makes a hot shard, hashing spreads evenly', () => {
    expect(lastMetric(story('sharding', { strategy: 'range' }), 'imbalance')!).toBeGreaterThan(lastMetric(story('sharding', { strategy: 'hash' }), 'imbalance')!)
  })

  it('consistent hashing moves far fewer keys than modulo', () => {
    expect(lastMetric(story('consistent-hashing', { method: 'ring' }), 'moved')!).toBeLessThan(lastMetric(story('consistent-hashing', { method: 'mod' }), 'moved')!)
  })

  it('a queue loses nothing in a burst, no queue drops requests', () => {
    expect(lastMetric(story('queues', { queue: true, workers: 2 }), 'dropped')).toBe(0)
    expect(lastMetric(story('queues', { queue: false, workers: 2 }), 'dropped')!).toBeGreaterThan(0)
  })

  it('a circuit breaker fails fast and recovers, no breaker exhausts the service', () => {
    expect(story('circuit-breaker', { breaker: true }).map((s) => s.key)).toContain('recover')
    expect(story('circuit-breaker', { breaker: false }).map((s) => s.key)).toContain('exhausted')
  })

  it('the bottleneck lesson names the part that breaks first and a fix removes it', () => {
    const weak = { traffic: 1500, servers: 2, cache: false, replica: false }
    expect(story('bottleneck', weak).at(-1)!.key).toBe('breaksDb')
    expect(story('bottleneck', { ...weak, cache: true }).at(-1)!.key).toBe('breaksApp')
    expect(story('bottleneck', { ...weak, cache: true, servers: 3 }).at(-1)!.key).toBe('win')
  })
})
