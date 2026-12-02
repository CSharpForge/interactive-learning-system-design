import { useTranslation } from 'react-i18next'
import { IsoBlock } from './IsoBlock'
import { chipWidth, labelWidth } from './labels'
import { makeProject, viewBoxFor } from './iso'
import type { RouteState } from '../story/types'
import { chipText } from '../story/text'
import './iso.css'

/** Nodes snake down the screen: right along x, then along y, and so on. */
export function RouteScene({ state }: { state: RouteState }) {
  const { t } = useTranslation()
  const n = state.nodes.length
  const dense = n > 5
  const gap = dense ? 3.2 : 4
  const half = dense ? 0.55 : 0.65
  const height = dense ? 0.55 : 0.7
  const pos = state.nodes.map((_, i) => ({ x: gap * Math.ceil(i / 2), y: gap * Math.floor(i / 2) }))
  const { project, height: viewH } = makeProject(pos, 100)
  const total = viewH(dense ? 110 : 120)

  const grid: React.ReactNode[] = []
  const max = Math.ceil(Math.max(...pos.map((p) => Math.max(p.x, p.y)))) + 3
  for (let i = -2; i <= max; i++) {
    const a = project(i, -2), b = project(i, max), c = project(-2, i), d = project(max, i)
    grid.push(<line key={`x${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />, <line key={`y${i}`} x1={c.x} y1={c.y} x2={d.x} y2={d.y} />)
  }

  const lanes = state.nodes.slice(0, -1).map((node, i) => {
    const a = project(pos[i].x, pos[i].y), b = project(pos[i + 1].x, pos[i + 1].y)
    const s = state.nodes[i + 1].status
    const lit = s === 'running' || s === 'ok' || s === 'fail'
    return (
      <g key={node.id} className={`lane ${lit ? 'lane--lit' : ''}`}>
        <line className="lane__bed" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
        <line className="lane__dash" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
      </g>
    )
  })

  const at = pos[Math.min(state.at, n - 1)]
  const pk = project(at.x, at.y, height + 1.05)

  // Crop the view to the drawing so it renders as large as the screen allows.
  const labels = state.nodes.map((node) => t(node.labelKey ?? `nodes.${node.id}`))
  const chips = state.nodes.map((node) => chipText(t, node.chip) ?? '')
  const ext = state.nodes.map((_, i) => Math.max(50, labelWidth(labels[i]) / 2, chips[i] ? chipWidth(chips[i]) / 2 : 0) + 6)
  const xs = pos.map((p) => project(p.x, p.y).x)
  const mid = (Math.min(...xs) + Math.max(...xs)) / 2
  // The commit label opens toward the middle so it never leaves the drawing.
  const flip = pk.x > mid
  const PK = 18 + 92 + 6
  const minX = Math.min(...xs.map((x, i) => x - ext[i]), ...xs.filter((x) => x > mid).map((x) => x - PK))
  const maxX = Math.max(...xs.map((x, i) => x + ext[i]), ...xs.filter((x) => x <= mid).map((x) => x + PK))

  return (
    <svg className="iso-scene" viewBox={viewBoxFor(minX, maxX, total)} role="img" aria-label={t('scene.route')}>
      <g className="iso-grid">{grid}</g>
      {lanes}
      {state.nodes.map((node, i) => (
        <IsoBlock
          key={node.id}
          proj={project}
          x={pos[i].x}
          y={pos[i].y}
          half={half}
          height={height}
          hue={node.hue}
          status={node.status}
          icon={node.icon}
          label={t(node.labelKey ?? `nodes.${node.id}`)}
          chip={chipText(t, node.chip)}
        />
      ))}
      <g className="packet" style={{ transform: `translate(${pk.x}px, ${pk.y}px)` }}>
        <line className="packet__string" x1="0" y1="0" x2="0" y2="34" />
        <circle className="packet__dot" r="11" />
        <path className="packet__mark" d="M-4 0h8M0-4v8" />
        <g transform={`translate(${flip ? -110 : 18} 0)`}>
          <rect x="0" y="-13" width="92" height="26" rx="13" className="packet__chip" />
          <text x="46" textAnchor="middle" dominantBaseline="central" className="packet__text">{state.commit}</text>
        </g>
      </g>
    </svg>
  )
}
