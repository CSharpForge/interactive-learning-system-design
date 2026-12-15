import { useTranslation } from 'react-i18next'
import { poly, UNIT } from './iso'
import { chipText } from '../story/text'
import type { StackState } from '../story/types'
import { chipWidth } from './labels'
import { useCamera } from './tween'
import './iso.css'

const COS = 0.866
const CX = 70
const HALF = 0.85
const THICK = 0.3
const PITCH = 1.25 // vertical distance between layers, in world units
const LABEL_X = 140

/** Protocol layers as stacked slabs, first layer on top. Layers not added yet are faint outlines. */
export function StackScene({ state }: { state: StackState }) {
  const { t } = useTranslation()
  const n = state.layers.length
  const baseY = 70 + n * PITCH * UNIT * 0.9
  const proj = (x: number, y: number, z: number) => ({ x: CX + (x - y) * UNIT * COS, y: baseY + (x + y) * UNIT * 0.5 - z * UNIT * 0.9 })
  const height = baseY + 70
  // Widen the drawing when a label and its chip need more than the default width, so nothing is cut off.
  const rowWidth = Math.max(
    ...state.layers.map((l) => {
      const label = t(l.labelKey ?? `nodes.${l.id}`)
      const c = chipText(t, l.chip)
      return Math.max(70, label.length * 8.6 + 26) + (c ? 6 + chipWidth(c) : 0)
    }),
  )
  const width = Math.max(360, Math.ceil(LABEL_X + rowWidth + 14))

  const viewBox = useCamera(0, width, height)

  return (
    <svg className="iso-scene iso-scene--stack" viewBox={viewBox} role="img" aria-label={t('scene.stack')}>
      {[...state.layers].reverse().map((layer, ri) => {
        const i = n - 1 - ri // index from the top
        const z0 = ri * PITCH
        const p = (dx: number, dy: number, z: number) => proj(dx, dy, z0 + z)
        const top = [p(-HALF, -HALF, THICK), p(HALF, -HALF, THICK), p(HALF, HALF, THICK), p(-HALF, HALF, THICK)]
        const left = [p(-HALF, HALF, THICK), p(HALF, HALF, THICK), p(HALF, HALF, 0), p(-HALF, HALF, 0)]
        const right = [p(HALF, HALF, THICK), p(HALF, -HALF, THICK), p(HALF, -HALF, 0), p(HALF, HALF, 0)]
        const c = proj(0, 0, z0 + THICK)
        const label = t(layer.labelKey ?? `nodes.${layer.id}`)
        const chip = chipText(t, layer.chip)
        const lw = Math.max(70, label.length * 8.6 + 26)
        const cw = chip ? chipWidth(chip) : 0
        return (
          <g key={layer.id} className={`iso iso--${layer.hue}`} data-status={layer.status} data-index={i}>
            <polygon className="iso__face iso__left" points={poly(left)} />
            <polygon className="iso__face iso__right" points={poly(right)} />
            <polygon className="iso__face iso__top" points={poly(top)} />
            {layer.status === 'running' && <polygon className="iso__pulse" points={poly(top)} />}
            <line className="stack__leader" x1={c.x + 40} y1={c.y} x2={LABEL_X - 4} y2={c.y} />
            <g transform={`translate(${LABEL_X} ${c.y})`} className="iso__label">
              <rect x="0" y="-15" width={lw} height="30" rx="15" />
              <text x={lw / 2} textAnchor="middle" dominantBaseline="central">{label}</text>
            </g>
            {chip && (
              <g transform={`translate(${LABEL_X + lw + 6} ${c.y})`} className="iso__chip">
                <rect x="0" y="-12" width={cw} height="24" rx="12" />
                <text x={cw / 2} textAnchor="middle" dominantBaseline="central">{chip}</text>
              </g>
            )}
          </g>
        )
      })}
    </svg>
  )
}
