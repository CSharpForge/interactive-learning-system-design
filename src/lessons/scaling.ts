import { latencyAt } from '../story/latency'
import type { FleetServer, Lesson, Params, Status, Step } from '../story/types'
import { chip, m } from './helpers'

/* ---------- 1: latency against load ---------- */

const TRAFFIC: [string, number][] = [['idle', 0], ['light', 100], ['busy', 240], ['knee', 340], ['over', 440], ['why', 440]]

function curveStory(p: Params): Step[] {
  const capacity = Number(p.capacity)
  return TRAFFIC.map(([key, traffic]) => {
    const load = traffic / capacity
    const ms = Math.round(latencyAt(load))
    const errors = load > 1 ? Math.round((1 - 1 / load) * 100) : 0
    const zone: Status = load > 0.9 ? 'fail' : load > 0.7 ? 'running' : 'ok'
    return {
      key,
      tag: key === 'over' ? 'problem' : key === 'why' ? 'idea' : key === 'idle' ? 'trigger' : 'build',
      scene: { kind: 'chart', load, chip: chip('chips.point', { u: Math.round(load * 100), ms }) },
      metrics: [m('traffic', traffic, 'rps', 'ok'), m('util', Math.round(load * 100), 'pct', traffic === 0 ? 'idle' : zone), m('latency', traffic === 0 ? null : ms, 'ms', traffic === 0 ? 'idle' : zone), m('errors', errors, 'pct', errors > 0 ? 'fail' : 'ok')],
      params: { capacity, traffic, util: Math.round(load * 100), ms, errors, safe: Math.round(capacity * 0.7) },
    }
  })
}

export const latencyLoad: Lesson = {
  id: 'latency-load',
  minutes: 3,
  controls: [{ id: 'capacity', kind: 'slider', min: 200, max: 800, step: 100, unit: 'rps' }],
  defaults: { capacity: 400 },
  story: curveStory,
}

/* ---------- 2: scale up or scale out ---------- */

const SMALL = 300

function scaleStory(p: Params): Step[] {
  const up = p.strategy === 'up'
  const steps: Step[] = []
  const hub = { id: 'lb', icon: 'lb', hue: 'violet' as const }

  const push = (key: string, tag: Step['tag'], servers: FleetServer[], traffic: number, capacity: number, cost: number) => {
    const errors = capacity >= traffic ? 0 : Math.round((1 - capacity / traffic) * 100)
    steps.push({
      key, tag,
      scene: { kind: 'fleet', lb: { ...hub, status: errors > 0 ? 'fail' : 'idle' }, servers: servers.map((s) => ({ ...s, gauge: s.status === 'fail' ? (servers.length === 1 && capacity > 0 ? 100 : undefined) : capacity > 0 ? Math.min(100, Math.round((traffic / capacity) * 100)) : undefined })) },
      metrics: [m('traffic', traffic, 'rps', 'ok'), m('capacity', capacity, 'rps', capacity === 0 ? 'fail' : capacity < traffic ? 'fail' : 'ok'), m('errors', errors, 'pct', errors > 0 ? 'fail' : 'ok'), m('cost', cost, 'x', 'ok')],
      params: { small: SMALL, errors },
    })
  }
  const srv = (id: string, status: Status, hue: FleetServer['hue'] = 'sky', icon = 'server', c?: string): FleetServer => ({ id, icon, hue, status, traffic: status === 'fail' || status === 'skipped' ? 0 : 1, chip: c ? chip(c) : undefined })

  push('start', 'trigger', [srv('srv1', 'ok')], 250, SMALL, 1)
  push('grow', 'problem', [srv('srv1', 'fail')], 800, SMALL, 1)
  if (up) {
    push('resize', 'deploy', [srv('big', 'ok', 'butter', 'server')], 800, 900, 4)
    push('crashBig', 'problem', [srv('big', 'fail', 'butter')], 800, 0, 4)
    push('limit', 'idea', [srv('big', 'fail', 'butter')], 800, 0, 4)
  } else {
    push('add', 'deploy', [srv('srv1', 'ok'), srv('srv2', 'ok'), srv('srv3', 'ok')], 800, 900, 3)
    push('crashOne', 'problem', [srv('srv1', 'ok'), srv('srv2', 'ok'), srv('srv3', 'fail')], 800, 600, 3)
    push('spare', 'result', [srv('srv1', 'ok'), srv('srv2', 'ok'), srv('srv3', 'fail'), srv('srv4', 'ok')], 800, 900, 4)
  }
  return steps
}

export const scaleUpOut: Lesson = {
  id: 'scale-up-out',
  minutes: 3,
  controls: [{ id: 'strategy', kind: 'select', options: ['up', 'out'] }],
  defaults: { strategy: 'out' },
  story: scaleStory,
}

/* ---------- 3: load balancing ---------- */

const SIZES = [5, 1, 1, 1, 5, 1, 1, 1]

/** Work units per server after the first `count` requests have been handed out. */
export function dispatch(algorithm: string, count: number): number[] {
  const loads = [0, 0, 0, 0]
  SIZES.slice(0, count).forEach((size, i) => {
    const target = algorithm === 'leastconn' ? loads.indexOf(Math.min(...loads)) : i % 4
    loads[target] += size
  })
  return loads
}

function balanceStory(p: Params): Step[] {
  const algorithm = String(p.algorithm)
  const steps: Step[] = []
  const push = (key: string, tag: Step['tag'], sent: number, text?: string) => {
    const loads = dispatch(algorithm, sent)
    const max = Math.max(...loads), min = Math.min(...loads), avg = sum4(loads) / 4
    const final = sent === SIZES.length
    const servers: FleetServer[] = loads.map((load, i) => ({
      id: `srv${i + 1}`, hue: 'sky', icon: 'server',
      status: sent === 0 ? 'idle' : final && load === max && max > avg * 1.5 ? 'fail' : load > 0 ? 'running' : 'idle',
      stack: Math.min(load, 6), traffic: sent === 0 ? 0 : 1, chip: chip('chips.units', { n: load }), gauge: sent === 0 ? undefined : Math.min(100, Math.round((load / 8) * 100)),
    }))
    steps.push({
      key, tag, text,
      scene: { kind: 'fleet', lb: { id: 'lb', icon: 'lb', hue: 'violet', status: sent > 0 && !final ? 'running' : 'idle', chip: chip('chips.sent', { n: sent }) }, servers },
      metrics: [m('requests', sent, 'count', sent > 0 ? 'ok' : 'idle'), m('busiest', max, 'count', final && max > avg * 1.5 ? 'fail' : sent > 0 ? 'ok' : 'idle'), m('quietest', min, 'count', sent > 0 ? 'ok' : 'idle')],
      params: { max, min, avg: Math.round(avg * 10) / 10 },
    })
  }
  push('start', 'trigger', 0)
  push('first', 'build', 4)
  push('all', 'build', 8)
  push('result', algorithm === 'leastconn' ? 'result' : 'problem', 8, algorithm === 'leastconn' ? 'resultLeast' : 'resultRound')
  push('why', 'idea', 8, algorithm === 'leastconn' ? 'whyLeast' : 'whyRound')
  return steps
}
const sum4 = (xs: number[]) => xs.reduce((a, b) => a + b, 0)

export const loadBalancing: Lesson = {
  id: 'load-balancing',
  minutes: 3,
  controls: [{ id: 'algorithm', kind: 'select', options: ['roundrobin', 'leastconn'] }],
  defaults: { algorithm: 'roundrobin' },
  story: balanceStory,
}
