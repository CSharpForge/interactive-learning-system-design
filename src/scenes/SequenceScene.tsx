import { useTranslation } from 'react-i18next'
import { IsoBlock } from './IsoBlock'
import { UNIT } from './iso'
import { chipText } from '../story/text'
import type { SequenceState } from '../story/types'
import './iso.css'

const COS = 0.866
const ROW = 48
const TOP = 96
const LIFE_Y = 196

/** Machines in a row (drawn as small isometric blocks) with messages flowing between their lifelines. */
export function SequenceScene({ state }: { state: SequenceState }) {
  const { t } = useTranslation()
  const n = state.actors.length
  const xs = n === 2 ? [88, 272] : [62, 180, 298]
  const height = LIFE_Y + 24 + state.rows * ROW + 16

  return (
    <svg className="iso-scene iso-scene--seq" viewBox={`0 0 360 ${height}`} role="img" aria-label={t('scene.sequence')}>
      {xs.map((x) => (
        <line key={x} className="lifeline" x1={x} y1={LIFE_Y - 6} x2={x} y2={height - 8} />
      ))}

      {state.messages.map((m, k) => {
        const y = LIFE_Y + 24 + k * ROW + ROW / 2
        const x1 = xs[m.from], x2 = xs[m.to]
        const dir = x2 > x1 ? 1 : -1
        const end = m.kind === 'lost' ? x1 + (x2 - x1) * 0.58 : x2 - dir * 2
        const cw = Math.max(54, m.label.length * 8.2 + 22)
        const mid = (x1 + end) / 2
        const newest = k === state.messages.length - 1
        return (
          <g key={k} className={`msg msg--${m.kind} ${newest ? 'msg--new' : ''}`}>
            <line x1={x1 + dir * 2} y1={y} x2={end} y2={y} />
            {m.kind === 'lost' ? (
              <path className="msg__x" d={`M${end - 6} ${y - 6}l12 12M${end + 6} ${y - 6}l-12 12`} />
            ) : (
              <path className="msg__head" d={`M${end - dir * 10} ${y - 6}L${end} ${y}L${end - dir * 10} ${y + 6}`} />
            )}
            <g transform={`translate(${mid} ${y - 16})`} className="msg__chip">
              <rect x={-cw / 2} y="-12" width={cw} height="24" rx="12" />
              <text textAnchor="middle" dominantBaseline="central">{m.label}</text>
            </g>
          </g>
        )
      })}

      {state.actors.map((a, i) => {
        const proj = (x: number, y: number, z = 0) => ({ x: xs[i] + (x - y) * UNIT * COS, y: TOP + (x + y) * UNIT * 0.5 - z * UNIT * 0.9 })
        return (
          <IsoBlock key={a.id} proj={proj} x={0} y={0} half={0.5} height={0.5} hue={a.hue} status={a.status} icon={a.icon} label={t(a.labelKey ?? `nodes.${a.id}`)} chip={chipText(t, a.chip)} gauge={a.gauge} note={chipText(t, a.note)} />
        )
      })}
    </svg>
  )
}
