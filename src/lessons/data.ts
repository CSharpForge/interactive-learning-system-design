import type { FleetServer, Hue, Lesson, Params, Status, Step } from '../story/types'
import { chip, m } from './helpers'

const ROUTER = { id: 'router', icon: 'lb', hue: 'violet' as Hue }

/* ---------- 7: replication ---------- */

function replicationStory(p: Params): Step[] {
  const sync = p.mode === 'sync'
  const steps: Step[] = []

  const push = (key: string, tag: Step['tag'], o: { primary: [Status, number | null]; replicas: [Status, number][]; write: number | null; lost: number | null; text?: string; lit?: boolean }) => {
    const servers: FleetServer[] = o.replicas.map(([status, version], i) => ({ id: `replica${i + 1}`, icon: 'cache', hue: 'sky', status, traffic: o.lit ? 1 : 0, chip: chip('chips.version', { n: version }) }))
    const upToDate = o.replicas.filter(([s, v]) => s !== 'fail' && v === 2).length
    steps.push({
      key, tag, text: o.text,
      scene: { kind: 'fleet', lb: { id: 'primary', icon: 'cache', hue: 'butter', status: o.primary[0], chip: o.primary[1] === null ? chip('chips.down') : chip('chips.version', { n: o.primary[1] }) }, servers },
      metrics: [m('writeMs', o.write, 'ms', o.write === null ? 'idle' : o.write > 10 ? 'running' : 'ok'), m('copies', upToDate, 'count', upToDate === 2 ? 'ok' : 'idle'), m('lost', o.lost, 'count', o.lost ? 'fail' : o.lost === 0 ? 'ok' : 'idle')],
      params: { async: 5, sync: 25 },
    })
  }

  push('start', 'trigger', { primary: ['ok', 1], replicas: [['ok', 1], ['ok', 1]], write: null, lost: null })
  push('write', 'build', { primary: ['running', 2], replicas: [['ok', 1], ['ok', 1]], write: null, lost: null, lit: true })
  if (sync) {
    push('replicateSync', 'deploy', { primary: ['ok', 2], replicas: [['ok', 2], ['ok', 2]], write: 25, lost: null, lit: true })
    push('crashSync', 'problem', { primary: ['fail', null], replicas: [['ok', 2], ['ok', 2]], write: 25, lost: 0 })
    push('promoteSync', 'result', { primary: ['fail', null], replicas: [['ok', 2], ['ok', 2]], write: 25, lost: 0 })
  } else {
    push('ackAsync', 'deploy', { primary: ['ok', 2], replicas: [['running', 1], ['running', 1]], write: 5, lost: null, lit: true })
    push('crashAsync', 'problem', { primary: ['fail', null], replicas: [['ok', 1], ['ok', 1]], write: 5, lost: 1 })
    push('promoteAsync', 'problem', { primary: ['fail', null], replicas: [['ok', 1], ['ok', 1]], write: 5, lost: 1 })
  }
  push('why', 'idea', { primary: ['fail', null], replicas: [['ok', sync ? 2 : 1], ['ok', sync ? 2 : 1]], write: sync ? 25 : 5, lost: sync ? 0 : 1 })
  return steps
}

export const replication: Lesson = {
  id: 'replication',
  minutes: 3,
  controls: [{ id: 'mode', kind: 'select', options: ['async', 'sync'] }],
  defaults: { mode: 'async' },
  story: replicationStory,
}

/* ---------- 8: sharding ---------- */

// First letters of 12 users' names: they cluster around M to R, like real names do.
const SHARD_COUNTS: Record<string, number[]> = { range: [2, 0, 8, 2], hash: [3, 4, 2, 3] }

function shardingStory(p: Params): Step[] {
  const strategy = String(p.strategy)
  const counts = SHARD_COUNTS[strategy] ?? SHARD_COUNTS.hash
  const avg = 3
  const steps: Step[] = []

  const push = (key: string, tag: Step['tag'], placed: boolean, text?: string) => {
    const biggest = Math.max(...counts)
    const hot = placed && biggest > avg * 1.7
    const servers: FleetServer[] = counts.map((c, i) => ({
      id: `shard${i + 1}`, icon: 'cache', hue: 'butter',
      status: !placed ? 'idle' : hot && c === biggest ? 'fail' : 'ok',
      stack: placed ? Math.min(c, 6) : 0, traffic: placed ? 1 : 0, chip: placed ? chip('chips.keys', { n: c }) : chip('chips.empty'),
    }))
    steps.push({
      key, tag, text,
      scene: { kind: 'fleet', lb: { ...ROUTER, status: key === 'route' ? 'running' : 'idle', chip: chip('chips.users', { n: 12 }) }, servers },
      metrics: [m('users', 12, 'count', 'ok'), m('biggest', placed ? biggest : null, 'count', hot ? 'fail' : placed ? 'ok' : 'idle'), m('imbalance', placed ? Math.round((biggest / avg) * 10) / 10 : null, 'x', hot ? 'fail' : placed ? 'ok' : 'idle')],
      params: { biggest, share: Math.round((biggest / 12) * 100) },
    })
  }

  push('start', 'trigger', false)
  push('route', 'build', false)
  push(strategy === 'range' ? 'placeRange' : 'placeHash', 'build', true)
  push(strategy === 'range' ? 'hotRange' : 'evenHash', strategy === 'range' ? 'problem' : 'result', true)
  push('why', 'idea', true)
  return steps
}

export const sharding: Lesson = {
  id: 'sharding',
  minutes: 3,
  controls: [{ id: 'strategy', kind: 'select', options: ['range', 'hash'] }],
  defaults: { strategy: 'range' },
  story: shardingStory,
}

/* ---------- 9: consistent hashing ---------- */

const KEYS = Array.from({ length: 12 }, (_, i) => i)
const RING3 = [0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2]
const RING4 = RING3.map((s, k) => ([3, 7, 10].includes(k) ? 3 : s))

function placement(method: string, shards: 3 | 4): number[] {
  if (method === 'ring') return shards === 3 ? RING3 : RING4
  return KEYS.map((k) => k % shards)
}

function hashingStory(p: Params): Step[] {
  const method = String(p.method)
  const before = placement(method, 3)
  const after = placement(method, 4)
  const moved = KEYS.filter((k) => before[k] !== after[k]).length
  const steps: Step[] = []

  const count = (place: number[], s: number) => place.filter((x) => x === s).length
  const push = (key: string, tag: Step['tag'], state: 'before' | 'added' | 'after', text?: string) => {
    const place = state === 'after' ? after : before
    const servers: FleetServer[] = [0, 1, 2, 3].map((s) => ({
      id: `shard${s + 1}`, icon: 'cache', hue: 'butter',
      status: s === 3 && state === 'before' ? 'skipped' : s === 3 && state === 'added' ? 'running' : state === 'after' ? 'ok' : 'ok',
      stack: Math.min(count(place, s), 6), traffic: s === 3 && state !== 'after' ? 0 : 1,
      chip: s === 3 && state === 'before' ? chip('chips.notAdded') : chip('chips.keys', { n: count(place, s) }),
    }))
    const shown = state === 'after'
    steps.push({
      key, tag, text,
      scene: { kind: 'fleet', lb: { ...ROUTER, status: state === 'after' ? 'running' : 'idle' }, servers },
      metrics: [m('keys', 12, 'count', 'ok'), m('moved', shown ? moved : null, 'count', shown ? (moved > 4 ? 'fail' : 'ok') : 'idle'), m('movedPct', shown ? Math.round((moved / 12) * 100) : null, 'pct', shown ? (moved > 4 ? 'fail' : 'ok') : 'idle')],
      params: { moved, pct: Math.round((moved / 12) * 100) },
    })
  }

  push('before', 'trigger', 'before')
  push('add', 'build', 'added')
  push(method === 'ring' ? 'rehashRing' : 'rehashMod', method === 'ring' ? 'result' : 'problem', 'after')
  push(method === 'ring' ? 'costRing' : 'costMod', 'idea', 'after')
  return steps
}

export const consistentHashing: Lesson = {
  id: 'consistent-hashing',
  minutes: 3,
  controls: [{ id: 'method', kind: 'select', options: ['mod', 'ring'] }],
  defaults: { method: 'mod' },
  story: hashingStory,
}
