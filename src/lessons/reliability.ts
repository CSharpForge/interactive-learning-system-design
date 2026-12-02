import type { FleetServer, Lesson, Params, Status, Step } from '../story/types'
import { chip, m, route } from './helpers'

/* ---------- 10: queues ---------- */

const BURST = 8

function queueStory(p: Params): Step[] {
  const queued = p.queue === true
  const workers = Number(p.workers)
  const ticks = Math.ceil(BURST / workers)
  const steps: Step[] = []

  const push = (key: string, tag: Step['tag'], o: { received: number; done: number; dropped: number; backlog: number; busy: boolean; hub: Status; text?: string }) => {
    const servers: FleetServer[] = Array.from({ length: workers }, (_, i) => ({
      id: `worker${i + 1}`, icon: 'cpu', hue: 'sky', status: o.busy ? 'running' : 'idle', traffic: o.busy ? 1 : 0, chip: chip(o.busy ? 'chips.working' : 'chips.idle'),
    }))
    steps.push({
      key, tag, text: o.text,
      scene: { kind: 'fleet', lb: { id: 'queue', icon: 'inbox', hue: 'butter', status: o.hub, stack: Math.min(o.backlog, 6), chip: o.dropped > 0 ? chip('chips.dropped', { n: o.dropped }) : chip('chips.waiting', { n: o.backlog }) }, servers },
      metrics: [m('received', o.received, 'count', 'ok'), m('done', o.done, 'count', o.done > 0 ? 'ok' : 'idle'), m('dropped', o.dropped, 'count', o.dropped > 0 ? 'fail' : 'ok'), m('backlog', o.backlog, 'count', o.backlog > 0 ? 'running' : 'ok')],
      params: { burst: BURST, workers, ticks, dropped: BURST - workers, half: Math.max(0, BURST - workers * 2) },
    })
  }

  push('calm', 'trigger', { received: 1, done: 1, dropped: 0, backlog: 0, busy: true, hub: 'ok' })
  if (queued) {
    push('burstQ', 'problem', { received: BURST + 1, done: 1, dropped: 0, backlog: BURST, busy: false, hub: 'running' })
    push('workQ', 'build', { received: BURST + 1, done: 1 + workers, dropped: 0, backlog: BURST - workers, busy: true, hub: 'running' })
    push('drainQ', 'build', { received: BURST + 1, done: 1 + Math.min(BURST, workers * 2), dropped: 0, backlog: Math.max(0, BURST - workers * 2), busy: true, hub: 'running' })
    push('emptyQ', 'result', { received: BURST + 1, done: BURST + 1, dropped: 0, backlog: 0, busy: false, hub: 'ok' })
  } else {
    push('burstN', 'problem', { received: BURST + 1, done: 1, dropped: 0, backlog: 0, busy: true, hub: 'fail' })
    push('dropN', 'problem', { received: BURST + 1, done: 1 + workers, dropped: BURST - workers, backlog: 0, busy: true, hub: 'fail' })
  }
  push('why', 'idea', { ...(queued ? { received: BURST + 1, done: BURST + 1, dropped: 0, backlog: 0, busy: false, hub: 'ok' as Status } : { received: BURST + 1, done: 1 + workers, dropped: BURST - workers, backlog: 0, busy: false, hub: 'fail' as Status }), text: queued ? 'whyQ' : 'whyN' })
  return steps
}

export const queues: Lesson = {
  id: 'queues',
  minutes: 3,
  controls: [{ id: 'queue', kind: 'toggle' }, { id: 'workers', kind: 'slider', min: 1, max: 3, step: 1, unit: 'count' }],
  defaults: { queue: true, workers: 2 },
  story: queueStory,
}

/* ---------- 11: circuit breaker ---------- */

function breakerStory(p: Params): Step[] {
  const breaker = p.breaker === true
  const ids = ['users', 'svc', 'dep']
  const st: Record<string, Status> = {}
  const steps: Step[] = []

  const push = (key: string, tag: Step['tag'], at: string, packet: string, o: { waiting: number; latency: number; errors: number }, chips = {}) =>
    steps.push({
      key, tag,
      scene: route(ids, st, at, packet, chips),
      metrics: [m('waiting', o.waiting, 'count', o.waiting > 8 ? 'fail' : o.waiting > 0 ? 'running' : 'ok'), m('latency', o.latency, 'ms', o.latency > 1000 ? 'fail' : 'ok'), m('errors', o.errors, 'pct', o.errors > 0 ? 'fail' : 'ok')],
      params: { timeout: 3 },
    })

  st.users = 'ok'; st.svc = 'ok'; st.dep = 'ok'
  push('healthy', 'trigger', 'dep', 'REQ', { waiting: 0, latency: 50, errors: 0 })
  st.dep = 'fail'; st.svc = 'running'
  push('outage', 'problem', 'dep', 'REQ', { waiting: 2, latency: 3000, errors: 0 }, { dep: chip('chips.down'), svc: chip('chips.waiting', { n: 2 }) })
  if (breaker) {
    st.svc = 'ok'
    push('trip', 'build', 'svc', 'REQ', { waiting: 0, latency: 3000, errors: 100 }, { svc: chip('chips.breakerOpen'), dep: chip('chips.down') })
    st.users = 'ok'
    push('fast', 'result', 'users', '503', { waiting: 0, latency: 5, errors: 100 }, { svc: chip('chips.breakerOpen'), dep: chip('chips.down') })
    st.dep = 'running'
    push('probe', 'build', 'dep', 'PING', { waiting: 0, latency: 50, errors: 0 }, { svc: chip('chips.testing'), dep: chip('chips.back') })
    st.dep = 'ok'; st.svc = 'ok'
    push('recover', 'result', 'users', 'REQ', { waiting: 0, latency: 50, errors: 0 }, { svc: chip('chips.breakerClosed') })
  } else {
    push('pileup', 'problem', 'svc', 'REQ', { waiting: 12, latency: 3000, errors: 0 }, { svc: chip('chips.waiting', { n: 12 }), dep: chip('chips.down') })
    st.svc = 'fail'; st.users = 'fail'
    push('exhausted', 'problem', 'users', 'REQ', { waiting: 40, latency: 30000, errors: 80 }, { svc: chip('chips.stuck'), dep: chip('chips.down') })
    push('cascade', 'idea', 'users', 'REQ', { waiting: 40, latency: 30000, errors: 80 }, { svc: chip('chips.stuck'), dep: chip('chips.down') })
  }
  return steps
}

export const circuitBreaker: Lesson = {
  id: 'circuit-breaker',
  minutes: 3,
  controls: [{ id: 'breaker', kind: 'toggle' }],
  defaults: { breaker: true },
  story: breakerStory,
}

/* ---------- 12: find the bottleneck (sandbox) ---------- */

function bottleneckStory(p: Params): Step[] {
  const servers = Number(p.servers), traffic = Number(p.traffic)
  const cache = p.cache === true, replica = p.replica === true
  const appCap = servers * 600
  const dbCap = replica ? 1000 : 500
  const dbDemand = cache ? Math.round(traffic * 0.15) : traffic
  const appUtil = Math.round((traffic / appCap) * 100)
  const dbUtil = Math.round((dbDemand / dbCap) * 100)
  const worst = Math.max(appUtil, dbUtil)
  const errors = worst > 100 ? Math.round((1 - 100 / worst) * 100) : 0
  const ids = cache ? ['users', 'lb', 'app', 'cache', 'db'] : ['users', 'lb', 'app', 'db']
  const stateOf = (u: number): Status => (u > 100 ? 'fail' : u > 80 ? 'running' : 'ok')
  const st: Record<string, Status> = {}
  const steps: Step[] = []
  let showApp: number | null = null
  let showDb: number | null = null

  const push = (key: string, tag: Step['tag'], at: string, packet: string, chips = {}, text?: string) =>
    steps.push({
      key, tag, text,
      scene: route(ids, st, at, packet, chips),
      metrics: [m('traffic', traffic, 'rps', 'ok'), m('appUtil', showApp, 'pct', showApp === null ? 'idle' : stateOf(showApp)), m('dbUtil', showDb, 'pct', showDb === null ? 'idle' : stateOf(showDb)), m('errors', showDb === null ? null : errors, 'pct', showDb === null ? 'idle' : errors > 0 ? 'fail' : 'ok')],
      params: { traffic, appCap, dbCap, appUtil, dbUtil, dbDemand },
    })

  st.users = 'running'
  push('start', 'trigger', 'users', 'GET')
  st.users = 'ok'; st.lb = 'running'
  push('balance', 'build', 'lb', 'GET')
  st.lb = 'ok'; st.app = stateOf(appUtil); showApp = appUtil
  push('app', appUtil > 100 ? 'problem' : 'build', 'app', 'GET', { app: chip('chips.util', { n: appUtil }) })
  if (cache) {
    st.cache = 'ok'
    push('cache', 'build', 'cache', 'GET', { cache: chip('chips.hits', { n: 85 }) })
  }
  st.db = stateOf(dbUtil); showDb = dbUtil
  push('db', dbUtil > 100 ? 'problem' : 'build', 'db', 'SQL', { db: chip('chips.util', { n: dbUtil }) })
  const key = worst <= 100 ? 'win' : appUtil >= dbUtil ? 'breaksApp' : 'breaksDb'
  push(key, worst <= 100 ? 'result' : 'problem', 'users', worst <= 100 ? '200' : '503', {}, key)
  return steps
}

export const bottleneck: Lesson = {
  id: 'bottleneck',
  minutes: 4,
  controls: [
    { id: 'traffic', kind: 'slider', min: 500, max: 4000, step: 500, unit: 'rps' },
    { id: 'servers', kind: 'slider', min: 1, max: 4, step: 1, unit: 'count' },
    { id: 'cache', kind: 'toggle' },
    { id: 'replica', kind: 'toggle' },
  ],
  defaults: { traffic: 1500, servers: 2, cache: false, replica: false },
  story: bottleneckStory,
}
