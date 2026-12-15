import { useTranslation } from 'react-i18next'
import { chipText } from '../story/text'
import { latencyAt } from '../story/latency'
import type { ChartState } from '../story/types'
import { useTween } from './tween'
import './chart.css'

const X0 = 52, X1 = 340, Y0 = 26, Y1 = 232
const MAX_LOAD = 1.2

const xFor = (load: number) => X0 + (Math.min(load, MAX_LOAD) / MAX_LOAD) * (X1 - X0)
const yFor = (ms: number) => Y1 - (Math.min(ms, 400) / 400) * (Y1 - Y0)

export function ChartScene({ state }: { state: ChartState }) {
  const { t } = useTranslation()
  const pts: string[] = []
  for (let i = 0; i <= 120; i++) {
    const l = i / 100
    pts.push(`${i === 0 ? 'M' : 'L'}${xFor(l).toFixed(1)} ${yFor(latencyAt(l)).toFixed(1)}`)
  }
  // The dot slides along the curve to the new load instead of jumping there.
  const load = useTween({ load: state.load }).load
  const mx = xFor(load)
  const my = yFor(latencyAt(load))
  const chip = chipText(t, state.chip)
  const cw = chip ? Math.max(60, chip.length * 8 + 22) : 0
  const cx = Math.min(Math.max(mx, X0 + cw / 2), X1 - cw / 2)
  const above = my > Y0 + 50

  return (
    <svg className="iso-scene chart" viewBox="0 0 360 292" role="img" aria-label={t('scene.chart')}>
      <rect className="zone zone--ok" x={xFor(0)} y={Y0} width={xFor(0.7) - xFor(0)} height={Y1 - Y0} />
      <rect className="zone zone--warn" x={xFor(0.7)} y={Y0} width={xFor(0.9) - xFor(0.7)} height={Y1 - Y0} />
      <rect className="zone zone--bad" x={xFor(0.9)} y={Y0} width={xFor(MAX_LOAD) - xFor(0.9)} height={Y1 - Y0} />

      {[0, 200, 400].map((v) => (
        <g key={v}>
          <line className="chart__grid" x1={X0} x2={X1} y1={yFor(v)} y2={yFor(v)} />
          <text className="chart__tick" x={X0 - 8} y={yFor(v)} textAnchor="end" dominantBaseline="central">{v}</text>
        </g>
      ))}
      {[0, 0.5, 1].map((v) => (
        <text key={v} className="chart__tick" x={xFor(v)} y={Y1 + 18} textAnchor="middle">{Math.round(v * 100)}%</text>
      ))}
      <line className="chart__axis" x1={X0} x2={X1} y1={Y1} y2={Y1} />
      <line className="chart__axis" x1={X0} x2={X0} y1={Y0} y2={Y1} />
      <line className="chart__capacity" x1={xFor(1)} x2={xFor(1)} y1={Y0} y2={Y1} />

      <text className="chart__label" x={(X0 + X1) / 2} y={Y1 + 44} textAnchor="middle">{t('chart.load')}</text>
      <text className="chart__label" x={(X0 + X1) / 2} y={Y0 - 10} textAnchor="middle">{t('chart.latency')}</text>

      <path className="chart__curve" d={pts.join(' ')} />

      <line className="chart__drop" x1={mx} x2={mx} y1={my} y2={Y1} />
      <line className="chart__drop" x1={X0} x2={mx} y1={my} y2={my} />
      <circle className="chart__dot" cx={mx} cy={my} r="9" />
      {chip && (
        <g transform={`translate(${cx} ${above ? my - 28 : my + 30})`} className="chart__chip">
          <rect x={-cw / 2} y="-14" width={cw} height="28" rx="14" />
          <text textAnchor="middle" dominantBaseline="central">{chip}</text>
        </g>
      )}
    </svg>
  )
}
