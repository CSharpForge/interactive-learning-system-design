import { useTranslation } from 'react-i18next'
import { GAUGE_W, IsoBlock, platformExtent } from './IsoBlock'
import { Lane } from './Lane'
import { GLYPH, MODELS } from './models'
import { chipWidth, labelWidth } from './labels'
import { makeProject } from './iso'
import { useCamera, useTween } from './tween'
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
  const { project, height: viewH } = makeProject(pos, 142)
  const total = viewH(dense ? 124 : 136)

  const grid: React.ReactNode[] = []
  const max = Math.ceil(Math.max(...pos.map((p) => Math.max(p.x, p.y)))) + 3
  for (let i = -2; i <= max; i++) {
    const a = project(i, -2), b = project(i, max), c = project(-2, i), d = project(max, i)
    grid.push(<line key={`x${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />, <line key={`y${i}`} x1={c.x} y1={c.y} x2={d.x} y2={d.y} />)
  }

  const lanes = state.nodes.slice(0, -1).map((node, i) => {
    const a = project(pos[i].x, pos[i].y), b = project(pos[i + 1].x, pos[i + 1].y)
    const s = state.nodes[i + 1].status
    return <Lane key={node.id} a={a} b={b} lit={s === 'running' || s === 'ok' || s === 'fail'} busy={s === 'running'} />
  })

  // The packet glides along the route (through every node in between), floating above each node's model and pills.
  const k = half / 0.65
  const lift = state.nodes.map((node) => ((node.icon && MODELS[node.icon]) || GLYPH).H * k + (node.gauge != null ? 0.85 : 0) + (node.note ? 0.85 : 0) + 0.8)
  const atF = Math.max(0, Math.min(useTween({ at: Math.min(state.at, n - 1) }).at, n - 1))
  const i0 = Math.floor(atF), i1 = Math.min(i0 + 1, n - 1), f = atF - i0
  const lerp = (a: number, b: number) => a + (b - a) * f
  const pk = project(lerp(pos[i0].x, pos[i1].x), lerp(pos[i0].y, pos[i1].y), lerp(lift[i0], lift[i1]))

  // Crop the view to the drawing so it renders as large as the screen allows.
  const labels = state.nodes.map((node) => t(node.labelKey ?? `nodes.${node.id}`))
  const chips = state.nodes.map((node) => chipText(t, node.chip) ?? '')
  const notes = state.nodes.map((node) => chipText(t, node.note) ?? '')
  const ext = state.nodes.map((node, i) => Math.max(platformExtent(half), labelWidth(labels[i]) / 2, chips[i] ? chipWidth(chips[i]) / 2 : 0, node.gauge != null ? GAUGE_W / 2 : 0, notes[i] ? chipWidth(notes[i]) / 2 + 8 : 0) + 6)
  const xs = pos.map((p) => project(p.x, p.y).x)
  const mid = (Math.min(...xs) + Math.max(...xs)) / 2
  // The commit label opens toward the middle so it never leaves the drawing.
  const flip = pk.x > mid
  const PK = 18 + 92 + 6
  const minX = Math.min(...xs.map((x, i) => x - ext[i]), ...xs.filter((x) => x > mid).map((x) => x - PK))
  const maxX = Math.max(...xs.map((x, i) => x + ext[i]), ...xs.filter((x) => x <= mid).map((x) => x + PK))

  const viewBox = useCamera(minX, maxX - minX, total)

  return (
    <svg className="iso-scene" viewBox={viewBox} role="img" aria-label={t('scene.route')}>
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
          gauge={node.gauge}
          note={notes[i] || undefined}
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
