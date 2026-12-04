import type { FleetServer, Lesson, Params, SeqMessage, Status, Step } from '../story/types'
import { actor, chip, m, route, sequence } from './helpers'

/* ---------- 13: rate limiting ---------- */

export const LIMIT_SENT = 12
export const LIMIT_OTHERS = 2
export const LIMIT_CAP = 6

function limitStory(p: Params): Step[] {
  const on = p.limiter === true
  const limit = Number(p.limit)
  const allowed = on ? Math.min(limit, LIMIT_SENT) : LIMIT_SENT
  const rejected = LIMIT_SENT - allowed
  const reaching = allowed + LIMIT_OTHERS
  const util = Math.round((reaching / LIMIT_CAP) * 100)
  const errors = reaching > LIMIT_CAP ? Math.round((1 - LIMIT_CAP / reaching) * 100) : 0
  const steps: Step[] = []

  const push = (key: string, tag: Step['tag'], load: { traffic: number; util: number; errors: number; rejected: number }, hubChip?: string) => {
    const status: Status = load.util > 100 ? 'fail' : load.util > 0 ? 'ok' : 'idle'
    const server: FleetServer = { id: 'app', hue: load.util > 100 ? 'peach' : 'sky', status, traffic: load.traffic > 0 ? 1 : 0, gauge: load.util, chip: chip('chips.util', { n: load.util }) }
    steps.push({
      key,
      tag,
      scene: { kind: 'fleet', lb: { id: 'lb', labelKey: 'nodes.limiter', icon: 'lb', hue: 'violet', status: on ? 'ok' : 'idle', chip: hubChip ? chip(hubChip, { n: limit }) : undefined }, servers: [server] },
      metrics: [m('traffic', load.traffic, 'rps', 'ok'), m('rejected', load.rejected, 'rps', load.rejected > 0 ? 'running' : 'idle'), m('util', load.util, 'pct', load.util > 100 ? 'fail' : load.util > 70 ? 'running' : 'ok'), m('errors', load.errors, 'pct', load.errors > 0 ? 'fail' : 'ok')],
      params: { limit, sent: LIMIT_SENT, allowed, rejected, others: LIMIT_OTHERS, cap: LIMIT_CAP, util, errors },
    })
  }

  push('normal', 'trigger', { traffic: LIMIT_OTHERS, util: Math.round((LIMIT_OTHERS / LIMIT_CAP) * 100), errors: 0, rejected: 0 })
  push('burst', 'problem', { traffic: LIMIT_SENT + LIMIT_OTHERS, util: Math.round(((LIMIT_SENT + LIMIT_OTHERS) / LIMIT_CAP) * 100), errors: 0, rejected: 0 })
  if (!on) {
    push('overload', 'problem', { traffic: reaching, util, errors, rejected: 0 })
    push('harm', 'idea', { traffic: reaching, util, errors, rejected: 0 })
    return steps
  }
  push('bucket', 'build', { traffic: LIMIT_SENT + LIMIT_OTHERS, util: Math.round(((LIMIT_SENT + LIMIT_OTHERS) / LIMIT_CAP) * 100), errors: 0, rejected: 0 }, 'chips.limit')
  push('reject', 'build', { traffic: reaching, util, errors, rejected }, 'chips.limit')
  push('protected', errors > 0 ? 'problem' : 'result', { traffic: reaching, util, errors, rejected }, 'chips.limit')
  return steps
}

export const rateLimiting: Lesson = {
  id: 'rate-limiting',
  minutes: 3,
  controls: [
    { id: 'limiter', kind: 'toggle' },
    { id: 'limit', kind: 'slider', min: 2, max: 8, step: 2, unit: 'rps' },
  ],
  defaults: { limiter: true, limit: 4 },
  story: limitStory,
}

/* ---------- 14: idempotency ---------- */

function idempotencyStory(p: Params): Step[] {
  const key = p.key === true
  const sent: SeqMessage[] = []
  const steps: Step[] = []
  let attempts = 0
  let charges = 0
  const push = (k: string, tag: Step['tag'], app: [Status, string | undefined], pay: [Status, string | undefined]) =>
    steps.push({
      key: k,
      tag,
      scene: sequence([actor('app', app[0], app[1] ? chip(app[1]) : undefined), actor('dep', pay[0], pay[1] ? chip(pay[1], { n: charges }) : undefined)], sent, 4),
      metrics: [m('attempts', attempts, 'count', attempts > 0 ? 'ok' : 'idle'), m('charges', charges, 'count', charges > 1 ? 'fail' : charges === 1 ? 'ok' : 'idle')],
    })

  attempts = 1
  sent.push({ from: 0, to: 1, label: key ? 'CHARGE $20 k7' : 'CHARGE $20', kind: 'ok' })
  push('charge', 'trigger', ['running', 'chips.waitingReply'], ['idle', undefined])
  charges = 1
  push('charged', 'build', ['running', 'chips.waitingReply'], ['ok', 'chips.charged'])
  sent.push({ from: 1, to: 0, label: 'OK', kind: 'lost' })
  push('lost', 'problem', ['fail', 'chips.timedOut'], ['ok', 'chips.charged'])
  attempts = 2
  sent.push({ from: 0, to: 1, label: key ? 'CHARGE $20 k7' : 'CHARGE $20', kind: 'ok' })
  push('retry', 'build', ['running', 'chips.retrying'], ['running', 'chips.charged'])
  if (key) {
    sent.push({ from: 1, to: 0, label: 'OK (saved)', kind: 'ok' })
    push('resultKey', 'result', ['ok', 'chips.gotReply'], ['ok', 'chips.charged'])
    return steps
  }
  charges = 2
  sent.push({ from: 1, to: 0, label: 'OK', kind: 'ok' })
  push('resultNoKey', 'problem', ['ok', 'chips.gotReply'], ['fail', 'chips.charged'])
  return steps
}

export const idempotency: Lesson = {
  id: 'idempotency',
  minutes: 3,
  controls: [{ id: 'key', kind: 'toggle' }],
  defaults: { key: false },
  story: idempotencyStory,
}

/* ---------- 15: a CDN ---------- */

export const EDGE_MS = 15
export const ORIGIN_MS = 180

function cdnStory(p: Params): Step[] {
  const cached = p.cached === true
  const ids = ['users', 'cdn', 'origin']
  const st: Record<string, Status> = {}
  let time: number | null = null
  let originReqs = 0
  const steps: Step[] = []
  const push = (key: string, at: string, tag: Step['tag'], chips = {}) =>
    steps.push({
      key,
      tag,
      scene: route(ids, st, at, 'image', chips),
      metrics: [m('time', time, 'ms', time === null ? 'idle' : time > 100 ? 'fail' : 'ok'), m('originReqs', originReqs, 'count', originReqs > 0 ? 'running' : 'idle')],
      params: { edge: EDGE_MS, origin: ORIGIN_MS, total: EDGE_MS + ORIGIN_MS },
    })

  st.users = 'running'
  push('ask', 'users', 'trigger')
  st.users = 'ok'; st.cdn = 'running'
  push('edge', 'cdn', 'build', { cdn: chip('chips.checking') })
  if (cached) {
    st.cdn = 'ok'; time = EDGE_MS
    push('hit', 'cdn', 'result', { cdn: chip('chips.hasIt') })
    push('many', 'cdn', 'idea', { cdn: chip('chips.hasIt') })
    return steps
  }
  st.cdn = 'fail'
  push('miss', 'cdn', 'problem', { cdn: chip('chips.empty') })
  st.origin = 'running'; originReqs = 1
  push('fetch', 'origin', 'build', { origin: chip('chips.asked') })
  st.origin = 'ok'; st.cdn = 'ok'; time = EDGE_MS + ORIGIN_MS
  push('store', 'cdn', 'build', { cdn: chip('chips.copyKept') })
  push('answer', 'users', 'result', { cdn: chip('chips.copyKept') })
  return steps
}

export const cdn: Lesson = {
  id: 'cdn',
  minutes: 3,
  controls: [{ id: 'cached', kind: 'toggle' }],
  defaults: { cached: false },
  story: cdnStory,
}

/* ---------- 16: health checks and failover ---------- */

export const CHECKS = 3
export const TRAFFIC = 100

function healthStory(p: Params): Step[] {
  const interval = Number(p.interval)
  const detect = interval * CHECKS
  const lost = (TRAFFIC / 4) * detect
  const steps: Step[] = []

  const view = (key: string, tag: Step['tag'], o: { bad: boolean; removed: boolean; failing: number; seen: number | null; lostNow: number; text?: string; n?: number }) => {
    const up = o.removed ? 3 : 4
    const servers: FleetServer[] = [1, 2, 3, 4].map((i) => {
      const dead = i === 3 && o.bad
      return {
        id: `srv${i}`,
        hue: 'sky',
        status: dead ? (o.removed ? 'skipped' : 'fail') : 'ok',
        traffic: dead && o.removed ? 0 : 1 / up,
        chip: dead && !o.removed && o.n ? chip('chips.checkFailed', { n: o.n, of: CHECKS }) : undefined,
      }
    })
    steps.push({
      key,
      text: o.text,
      tag,
      scene: { kind: 'fleet', lb: { id: 'lb', icon: 'lb', hue: 'violet', status: o.failing > 0 ? 'fail' : 'idle' }, servers },
      metrics: [m('errors', o.failing, 'pct', o.failing > 0 ? 'fail' : 'ok'), m('detect', o.seen, 's', o.seen === null ? 'idle' : 'running'), m('lostReqs', o.lostNow, 'count', o.lostNow > 0 ? 'fail' : 'idle')],
      params: { interval, checks: CHECKS, detect, lost, n: o.n ?? 0 },
    })
  }

  view('healthy', 'trigger', { bad: false, removed: false, failing: 0, seen: null, lostNow: 0 })
  view('crash', 'problem', { bad: true, removed: false, failing: 25, seen: null, lostNow: 0 })
  for (let n = 1; n <= CHECKS; n++) view(`check-${n}`, 'build', { bad: true, removed: n === CHECKS, failing: n === CHECKS ? 0 : 25, seen: n * interval, lostNow: (TRAFFIC / 4) * (n * interval), text: 'check', n })
  view('result', 'result', { bad: true, removed: true, failing: 0, seen: detect, lostNow: lost })
  return steps
}

export const healthChecks: Lesson = {
  id: 'health-checks',
  minutes: 3,
  controls: [{ id: 'interval', kind: 'slider', min: 2, max: 10, step: 2, unit: 's' }],
  defaults: { interval: 4 },
  story: healthStory,
}
