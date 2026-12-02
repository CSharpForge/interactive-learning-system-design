import { useTranslation } from 'react-i18next'
import { IsoBlock } from './IsoBlock'
import { chipWidth, labelWidth } from './labels'
import { makeProject, viewBoxFor } from './iso'
import type { FleetState } from '../story/types'
import { chipText } from '../story/text'
import './iso.css'

const GAP = 3.3

/** A load balancer in the back and up to four servers in a 2 x 2 grid in front of it. */
export function FleetScene({ state }: { state: FleetState }) {
  const { t } = useTranslation()
  const n = state.servers.length
  const cols = n === 1 ? 1 : 2
  const pos = state.servers.map((_, i) => ({ x: (i % cols) * GAP, y: Math.floor(i / cols) * GAP }))
  // Screen-up on the isometric floor is (-x, -y): put the balancer straight above the servers' centre.
  const cx = pos.reduce((a, p) => a + p.x, 0) / n
  const cy = pos.reduce((a, p) => a + p.y, 0) / n
  const lbPos = { x: cx - GAP * 1.6, y: cy - GAP * 1.6 }
  const { project, height: viewH } = makeProject([lbPos, ...pos], 62)
  const total = viewH(120)
  const half = 0.65, height = 0.7

  const grid: React.ReactNode[] = []
  for (let i = -5; i <= 8; i++) {
    const a = project(i, -5), b = project(i, 8), c = project(-5, i), d = project(8, i)
    grid.push(<line key={`x${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />, <line key={`y${i}`} x1={c.x} y1={c.y} x2={d.x} y2={d.y} />)
  }

  const a = project(lbPos.x, lbPos.y)
  const lanes = state.servers.map((s, i) => {
    const b = project(pos[i].x, pos[i].y)
    const lit = s.traffic > 0
    return (
      <g key={s.id} className={`lane ${lit ? 'lane--lit' : ''}`}>
        <line className="lane__bed" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
        <line className="lane__dash" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
      </g>
    )
  })

  const blocks = [
    { id: state.lb.id, x: lbPos.x, y: lbPos.y, hue: state.lb.hue, status: state.lb.status, icon: state.lb.icon, chip: state.lb.chip, labelKey: state.lb.labelKey, stack: state.lb.stack },
    ...state.servers.map((s, i) => ({ id: s.id, x: pos[i].x, y: pos[i].y, hue: s.hue, status: s.status, icon: s.icon ?? 'server', chip: s.chip, labelKey: s.labelKey, stack: s.stack })),
  ].sort((p, q) => p.x + p.y - (q.x + q.y))

  const ext = blocks.map((b) => {
    const c = chipText(t, b.chip)
    return Math.max(50, labelWidth(t(b.labelKey ?? `nodes.${b.id}`)) / 2, c ? chipWidth(c) / 2 : 0) + 6
  })
  const xs = blocks.map((b) => project(b.x, b.y).x)

  return (
    <svg className="iso-scene" viewBox={viewBoxFor(Math.min(...xs.map((x, i) => x - ext[i])), Math.max(...xs.map((x, i) => x + ext[i])), total)} role="img" aria-label={t('scene.fleet')}>
      <g className="iso-grid">{grid}</g>
      {lanes}
      {blocks.map((b) => (
        <IsoBlock key={b.id} proj={project} x={b.x} y={b.y} half={half} height={height} hue={b.hue} status={b.status} icon={b.icon} stack={b.stack} label={t(b.labelKey ?? `nodes.${b.id}`)} chip={chipText(t, b.chip)} />
      ))}
    </svg>
  )
}
