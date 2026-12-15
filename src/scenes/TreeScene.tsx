import { useTranslation } from 'react-i18next'
import { IsoBlock } from './IsoBlock'
import { UNIT, type Pt } from './iso'
import { chipWidth, labelWidth } from './labels'
import { useCamera, useTween } from './tween'
import type { TreeState } from '../story/types'
import { chipText } from '../story/text'
import './iso.css'

const COS = 0.866
const HALF = 0.5
const K = HALF / 0.65
/** Half the platform's width on screen, in pixels. */
const PLAT = 0.88 * K * 2 * UNIT * COS
const ROW = 86 // screen pixels between rows
const INDENT = 64 // screen pixels per level of depth
const TOP = 66

/** A floor path from a parent down its trunk and across to one child, with packets flowing when lit. */
function Branch({ a, c, b, lit }: { a: Pt; c: Pt; b: Pt; lit: boolean }) {
  const d = `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${c.x.toFixed(1)} ${c.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`
  const len = Math.abs(c.y - a.y) + Math.abs(b.x - c.x)
  const dur = Math.max(1.3, len / 80)
  const mx = c.x + (b.x - c.x) * 0.5
  return (
    <g className={`lane tree-lane ${lit ? 'lane--lit' : ''}`}>
      <path className="lane__bed" d={d} />
      <path className="lane__dash" d={d} />
      <polygon className="lane__arrow" points={`${mx - 6},${b.y - 7} ${mx + 8},${b.y} ${mx - 6},${b.y + 7}`} />
      {lit && [0, 1].map((i) => (
        <circle key={i} className="particle" r="4">
          <animateMotion dur={`${dur}s`} begin={`${-(i * dur) / 2}s`} repeatCount="indefinite" path={d} />
        </circle>
      ))}
    </g>
  )
}

/** A tree as an outline: each node on its own row, indented one step under its parent, its name beside it. */
export function TreeScene({ state }: { state: TreeState }) {
  const { t } = useTranslation()
  const index = new Map(state.nodes.map((n, i) => [n.id, i]))
  const depth: number[] = []
  state.nodes.forEach((n, i) => { depth[i] = n.parent != null && index.has(n.parent) ? depth[index.get(n.parent)!] + 1 : 0 })

  // Screen positions glide when nodes are added, removed or moved.
  const target: Record<string, number> = {}
  state.nodes.forEach((n, i) => { target[`${n.id}.h`] = depth[i] * INDENT; target[`${n.id}.v`] = TOP + i * ROW })
  const v = useTween(target)
  const at = (id: string): Pt => ({ x: v[`${id}.h`], y: v[`${id}.v`] })

  // Screen point -> isometric floor point, so IsoBlock can draw the node there.
  const toWorld = (pt: Pt) => {
    const h = pt.x / (UNIT * COS), s = pt.y / (UNIT * 0.5)
    return { x: (s + h) / 2, y: (s - h) / 2 }
  }
  const project = (x: number, y: number, z = 0): Pt => ({ x: (x - y) * UNIT * COS, y: (x + y) * UNIT * 0.5 - z * UNIT * 0.9 })

  const labels = state.nodes.map((n) => t(n.labelKey ?? `nodes.${n.id}`))
  const chips = state.nodes.map((n) => chipText(t, n.chip))
  const right = state.nodes.map((_, i) => depth[i] * INDENT + PLAT + 8 + Math.max(labelWidth(labels[i]), chips[i] ? chipWidth(chips[i]!) + 4 : 0) + 8)
  const minX = -PLAT - 10
  const maxX = Math.max(...right, 200)
  const height = TOP + Math.max(0, state.nodes.length - 1) * ROW + 56
  const viewBox = useCamera(minX, maxX - minX, height)

  const branches = state.nodes.map((n, i) => {
    if (n.parent == null || !index.has(n.parent)) return null
    const a = at(n.parent), b = at(n.id)
    const lit = n.status !== 'idle' && n.status !== 'skipped'
    return { key: n.id, lit, a: { x: a.x, y: a.y + 14 }, c: { x: a.x, y: b.y }, b: { x: b.x - PLAT * 0.55, y: b.y }, i }
  }).filter((x) => x !== null)

  return (
    <svg className="iso-scene iso-scene--tree" viewBox={viewBox} role="img" aria-label={t('scene.tree')}>
      {/* Unlit branches first, so a lit trunk is never hidden under an unlit one that shares it. */}
      {[...branches].sort((p, q) => Number(p.lit) - Number(q.lit)).map((br) => <Branch key={br.key} a={br.a} c={br.c} b={br.b} lit={br.lit} />)}
      {state.nodes.map((n, i) => {
        const w = toWorld(at(n.id))
        return (
          <IsoBlock
            key={n.id}
            proj={project}
            x={w.x}
            y={w.y}
            half={HALF}
            height={0.55}
            hue={n.hue}
            status={n.status}
            icon={n.icon}
            label={labels[i]}
            chip={chips[i]}
            labelSide="right"
          />
        )
      })}
    </svg>
  )
}
