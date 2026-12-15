import { useTranslation } from 'react-i18next'
import { GAUGE_W, IsoBlock, platformExtent } from './IsoBlock'
import { Lane } from './Lane'
import { chipWidth, labelWidth } from './labels'
import { makeProject } from './iso'
import { useCamera, useTween } from './tween'
import type { FleetState } from '../story/types'
import { chipText } from '../story/text'
import './iso.css'

/** Floor offsets that put a second server 3 units to the side and 4.6 units down the screen. */
const SIDE = { x: 3.8, y: 0.8 }

/** A load balancer in the back and up to four servers in a diamond in front of it. */
export function FleetScene({ state }: { state: FleetState }) {
  const { t } = useTranslation()
  const n = state.servers.length
  const cols = n === 1 ? 1 : 2
  // Column step goes right-and-down, row step goes left-and-down, so the grid is narrow but tall on screen.
  const goal = state.servers.map((_, i) => {
    const c = i % cols, r = Math.floor(i / cols)
    return { x: c * SIDE.x + r * SIDE.y, y: c * SIDE.y + r * SIDE.x }
  })
  // Screen-up on the isometric floor is (-x, -y): put the balancer above the servers' horizontal centre.
  const mid = n ? goal.reduce((a, p) => a + (p.x - p.y), 0) / n : 0
  const target: Record<string, number> = { 'lb.x': (mid - 10.5) / 2, 'lb.y': (-mid - 10.5) / 2 }
  state.servers.forEach((s, i) => { target[`${s.id}.x`] = goal[i].x; target[`${s.id}.y`] = goal[i].y })
  // When servers join, the others glide to their new places instead of jumping there.
  const v = useTween(target)
  const pos = state.servers.map((s) => ({ x: v[`${s.id}.x`], y: v[`${s.id}.y`] }))
  const lbPos = { x: v['lb.x'], y: v['lb.y'] }
  const { project, height: viewH } = makeProject([lbPos, ...pos], 122)
  const total = viewH(134)
  const half = 0.5, height = 0.7

  const grid: React.ReactNode[] = []
  for (let i = -7; i <= 9; i++) {
    const a = project(i, -7), b = project(i, 9), c = project(-7, i), d = project(9, i)
    grid.push(<line key={`x${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />, <line key={`y${i}`} x1={c.x} y1={c.y} x2={d.x} y2={d.y} />)
  }

  const a = project(lbPos.x, lbPos.y)
  const lanes = state.servers.map((s, i) => (
    <Lane key={s.id} a={a} b={project(pos[i].x, pos[i].y)} lit={s.traffic > 0} busy={s.status === 'running'} />
  ))

  const blocks = [
    { id: state.lb.id, depth: target['lb.x'] + target['lb.y'], x: lbPos.x, y: lbPos.y, hue: state.lb.hue, status: state.lb.status, icon: state.lb.icon, chip: state.lb.chip, labelKey: state.lb.labelKey, stack: state.lb.stack, gauge: state.lb.gauge, note: state.lb.note },
    ...state.servers.map((s, i) => ({ id: s.id, depth: goal[i].x + goal[i].y, x: pos[i].x, y: pos[i].y, hue: s.hue, status: s.status, icon: s.icon ?? 'server', chip: s.chip, labelKey: s.labelKey, stack: s.stack, gauge: s.gauge, note: s.note })),
  ].sort((p, q) => p.depth - q.depth) // by where nodes are going, so the order does not flip mid-glide

  const ext = blocks.map((b) => {
    const c = chipText(t, b.chip)
    const nt = chipText(t, b.note)
    return Math.max(platformExtent(half), labelWidth(t(b.labelKey ?? `nodes.${b.id}`)) / 2, c ? chipWidth(c) / 2 : 0, b.gauge != null ? GAUGE_W / 2 : 0, nt ? chipWidth(nt) / 2 + 8 : 0) + 6
  })
  const xs = blocks.map((b) => project(b.x, b.y).x)
  const minX = Math.min(...xs.map((x, i) => x - ext[i]))
  const viewBox = useCamera(minX, Math.max(...xs.map((x, i) => x + ext[i])) - minX, total)

  return (
    <svg className="iso-scene iso-scene--fleet" viewBox={viewBox} role="img" aria-label={t('scene.fleet')}>
      <g className="iso-grid">{grid}</g>
      {lanes}
      {blocks.map((b) => (
        <IsoBlock key={b.id} proj={project} x={b.x} y={b.y} half={half} height={height} hue={b.hue} status={b.status} icon={b.icon} stack={b.stack} gauge={b.gauge} note={chipText(t, b.note)} label={t(b.labelKey ?? `nodes.${b.id}`)} chip={chipText(t, b.chip)} />
      ))}
    </svg>
  )
}
