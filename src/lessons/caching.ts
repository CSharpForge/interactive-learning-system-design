import type { Lesson, Params, SeqMessage, Status, Step } from '../story/types'
import { actor, chip, m, route, sequence } from './helpers'

/* ---------- 4: cache-aside ---------- */

function asideStory(p: Params): Step[] {
  const hit = p.hit === true
  const rows = hit ? 2 : 5
  const sent: SeqMessage[] = []
  const steps: Step[] = []
  let time = 0
  let queries = 0

  const push = (key: string, tag: Step['tag'], app: Status, cache: [Status, string], db: [Status, string], text?: string) =>
    steps.push({
      key, tag, text,
      scene: sequence([actor('app', app, chip('chips.askedFor')), actor('cache', cache[0], chip(cache[1])), actor('db', db[0], chip(db[1]))], sent, rows),
      metrics: [m('time', time > 0 ? time : null, 'ms', time > 0 ? (time > 20 ? 'running' : 'ok') : 'idle'), m('dbQueries', queries, 'count', queries > 0 ? 'running' : 'ok')],
      params: { cacheMs: 2, dbMs: 40, total: hit ? 2 : 43 },
    })

  push('ask', 'trigger', 'running', [hit ? 'ok' : 'idle', hit ? 'chips.hasIt' : 'chips.empty'], ['idle', 'chips.slow'])
  sent.push({ from: 0, to: 1, label: 'GET', kind: 'ok' })
  time = 1
  push('get', 'build', 'running', ['running', hit ? 'chips.hasIt' : 'chips.empty'], ['idle', 'chips.slow'])
  if (hit) {
    sent.push({ from: 1, to: 0, label: 'HIT', kind: 'ok' })
    time = 2
    push('hit', 'result', 'ok', ['ok', 'chips.hasIt'], ['idle', 'chips.untouched'])
    push('why', 'idea', 'ok', ['ok', 'chips.hasIt'], ['idle', 'chips.untouched'], 'whyHit')
    return steps
  }
  sent.push({ from: 1, to: 0, label: 'MISS', kind: 'warn' })
  time = 2
  push('miss', 'problem', 'running', ['fail', 'chips.empty'], ['idle', 'chips.slow'])
  sent.push({ from: 0, to: 2, label: 'QUERY', kind: 'ok' })
  queries = 1
  time = 22
  push('query', 'build', 'running', ['idle', 'chips.empty'], ['running', 'chips.slow'])
  sent.push({ from: 2, to: 0, label: 'ROW', kind: 'ok' })
  time = 42
  push('row', 'build', 'running', ['idle', 'chips.empty'], ['ok', 'chips.slow'])
  sent.push({ from: 0, to: 1, label: 'SET', kind: 'ok' })
  time = 43
  push('set', 'result', 'ok', ['ok', 'chips.hasIt'], ['ok', 'chips.slow'])
  push('why', 'idea', 'ok', ['ok', 'chips.hasIt'], ['ok', 'chips.slow'], 'whyMiss')
  return steps
}

export const cacheAside: Lesson = {
  id: 'cache-aside',
  minutes: 3,
  controls: [{ id: 'hit', kind: 'toggle' }],
  defaults: { hit: false },
  story: asideStory,
}

/* ---------- 5: expiry and stale data ---------- */

const UPDATE_AT = 20
const READ_AT = 50

function expiryStory(p: Params): Step[] {
  const ttl = Number(p.ttl)
  const stale = ttl > READ_AT
  const window = Math.max(0, ttl - UPDATE_AT)
  const reads = Math.round(3600 / ttl)
  const ids = ['users', 'cache', 'db']
  const st: Record<string, Status> = {}
  const steps: Step[] = []

  const push = (key: string, tag: Step['tag'], at: string, packet: string, chips = {}) =>
    steps.push({
      key, tag,
      scene: route(ids, st, at, packet, chips),
      metrics: [m('ttl', ttl, 's', 'ok'), m('staleWindow', window, 's', window > 30 ? 'fail' : window > 0 ? 'running' : 'ok'), m('dbReads', reads, 'count', reads > 200 ? 'fail' : 'ok')],
      params: { ttl, window, reads, update: UPDATE_AT, read: READ_AT },
    })

  st.cache = 'ok'; st.db = 'ok'
  push('cached', 'trigger', 'cache', 'v1', { cache: chip('chips.version', { n: 1 }), db: chip('chips.version', { n: 1 }) })
  push('update', 'build', 'db', 'v2', { cache: chip('chips.version', { n: 1 }), db: chip('chips.version', { n: 2 }) })
  st.users = 'running'
  push('read', 'build', 'cache', 'GET', { cache: chip('chips.age', { n: READ_AT }), db: chip('chips.version', { n: 2 }) })
  if (stale) {
    st.cache = 'fail'; st.users = 'fail'
    push('stale', 'problem', 'users', 'v1', { cache: chip('chips.stale'), users: chip('chips.sees', { n: 1 }) })
  } else {
    st.cache = 'fail'; st.db = 'running'
    push('refresh', 'build', 'db', 'GET', { cache: chip('chips.expired'), db: chip('chips.version', { n: 2 }) })
    st.cache = 'ok'; st.db = 'ok'; st.users = 'ok'
    push('fresh', 'result', 'users', 'v2', { cache: chip('chips.version', { n: 2 }), users: chip('chips.sees', { n: 2 }) })
  }
  push('tradeoff', 'idea', stale ? 'users' : 'users', stale ? 'v1' : 'v2', {})
  return steps
}

export const cacheExpiry: Lesson = {
  id: 'cache-expiry',
  minutes: 3,
  controls: [{ id: 'ttl', kind: 'slider', min: 10, max: 120, step: 10, unit: 's' }],
  defaults: { ttl: 60 },
  story: expiryStory,
}

/* ---------- 6: cache stampede ---------- */

function stampedeStory(p: Params): Step[] {
  const lock = p.lock === true
  const sent: SeqMessage[] = []
  const steps: Step[] = []
  let queries = 0
  let latency: number | null = null

  const push = (key: string, tag: Step['tag'], app: Status, cache: [Status, string], db: [Status, string], text?: string) =>
    steps.push({
      key, tag, text,
      scene: sequence([actor('app', app, chip('chips.requests', { n: 3 })), actor('cache', cache[0], chip(cache[1])), actor('db', db[0], chip(db[1]))], sent, 6),
      metrics: [m('dbQueries', queries, 'count', queries >= 3 ? 'fail' : queries > 0 ? 'ok' : 'idle'), m('waiting', lock && queries > 0 ? 2 : 0, 'count', 'ok'), m('latency', latency, 'ms', latency === null ? 'idle' : latency > 200 ? 'fail' : 'ok')],
      params: { n: 3 },
    })

  push('expire', 'trigger', 'idle', ['fail', 'chips.expired'], ['idle', 'chips.calm'])
  sent.push({ from: 0, to: 1, label: 'GET', kind: 'ok' }, { from: 0, to: 1, label: 'GET', kind: 'ok' }, { from: 0, to: 1, label: 'GET', kind: 'ok' })
  push('burst', 'build', 'running', ['fail', 'chips.expired'], ['idle', 'chips.calm'])
  if (lock) {
    sent.push({ from: 0, to: 2, label: 'QUERY', kind: 'ok' })
    queries = 1
    push('queryLock', 'build', 'running', ['fail', 'chips.expired'], ['running', 'chips.busy'])
    sent.push({ from: 2, to: 0, label: 'ROW', kind: 'ok' }, { from: 0, to: 1, label: 'SET', kind: 'ok' })
    latency = 45
    push('resultLock', 'result', 'ok', ['ok', 'chips.fresh'], ['ok', 'chips.calm'])
  } else {
    sent.push({ from: 0, to: 2, label: 'QUERY', kind: 'ok' }, { from: 0, to: 2, label: 'QUERY', kind: 'ok' }, { from: 0, to: 2, label: 'QUERY', kind: 'ok' })
    queries = 3
    push('queryOpen', 'problem', 'running', ['fail', 'chips.expired'], ['fail', 'chips.overloaded'])
    latency = 900
    push('resultOpen', 'problem', 'fail', ['fail', 'chips.expired'], ['fail', 'chips.overloaded'])
  }
  push('why', 'idea', lock ? 'ok' : 'fail', lock ? ['ok', 'chips.fresh'] : ['fail', 'chips.expired'], lock ? ['ok', 'chips.calm'] : ['fail', 'chips.overloaded'])
  return steps
}

export const stampede: Lesson = {
  id: 'stampede',
  minutes: 3,
  controls: [{ id: 'lock', kind: 'toggle' }],
  defaults: { lock: false },
  story: stampedeStory,
}
