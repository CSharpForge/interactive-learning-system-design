import type { Chapter, Lesson } from '../story/types'
import { cacheAside, cacheExpiry, stampede } from './caching'
import { consistentHashing, replication, sharding } from './data'
import { bottleneck, circuitBreaker, queues } from './reliability'
import { latencyLoad, loadBalancing, scaleUpOut } from './scaling'
import { cdn, healthChecks, idempotency, rateLimiting } from './more'

export { TOPIC } from './topic'

export const chapters: Chapter[] = [
  { id: 'scaling', lessons: [latencyLoad, scaleUpOut, loadBalancing] },
  { id: 'caching', lessons: [cacheAside, cacheExpiry, stampede] },
  { id: 'data', lessons: [replication, sharding, consistentHashing] },
  { id: 'reliability', lessons: [queues, circuitBreaker, bottleneck] },
  { id: 'more', lessons: [rateLimiting, idempotency, cdn, healthChecks] },
]

export interface NumberedLesson extends Lesson {
  number: number
  chapterId: string
}

/** All lessons in reading order, numbered from 1. */
export const lessons: NumberedLesson[] = chapters
  .flatMap((c) => c.lessons.map((l) => ({ ...l, chapterId: c.id })))
  .map((l, i) => ({ ...l, number: i + 1 }))
