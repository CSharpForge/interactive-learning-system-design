/* eslint-disable react-refresh/only-export-components -- scene helpers export geometry alongside components */
import { Icon } from './Icon'
import { ELL_X, ELL_Y, poly, type Project } from './iso'
import { Box } from './kit'
import { GLYPH, MODELS } from './models'
import { chipWidth, labelWidth } from './labels'
import type { Hue, Status } from '../story/types'
import { useTween } from './tween'

interface BadgeProps { status: Status; cx: number; cy: number }
function Badge({ status, cx, cy }: BadgeProps) {
  if (status === 'idle') return null
  return (
    <g className={`badge badge--${status}`} transform={`translate(${cx} ${cy})`}>
      <g className="badge__in">
        <circle r="11" />
        {status === 'ok' && <path d="M-5 0.5l3.5 3.5L5.5-3.5" />}
        {status === 'fail' && <path d="M-4-4l8 8M4-4l-8 8" />}
        {status === 'skipped' && <path d="M-5 0h10" />}
        {status === 'running' && (
          <>
            <circle className="dot d1" cx="-5" cy="0" r="1.8" />
            <circle className="dot d2" cx="0" cy="0" r="1.8" />
            <circle className="dot d3" cx="5" cy="0" r="1.8" />
          </>
        )}
      </g>
    </g>
  )
}

const STACK_SLOTS: [number, number][] = [[-0.5, 0.66], [-0.2, 0.66], [0.1, 0.66], [0.66, -0.45], [0.66, -0.15], [0.66, 0.15]]

export interface BlockProps {
  proj: Project
  x: number
  y: number
  half: number
  height: number
  hue: Hue
  status: Status
  icon?: string
  label: string
  chip?: string
  stack?: number
  /** A live gauge above the model, in percent. */
  gauge?: number | null
  /** A short pill above the model, in a warning style when the node is failing. */
  note?: string
  /** Where the name and chip go: centred below the block (default) or to its right, for compact rows. */
  labelSide?: 'below' | 'right'
}

/** Everything a node needs: platform, 3D model, jobs piled beside it, pills, badge and labels. */
export const GAUGE_W = 88
export const platformExtent = (half: number) => 0.88 * (half / 0.65) * 2 * 34.64 + 6

export function IsoBlock({ proj, x, y, half: S, hue, status, icon, label, chip, stack, gauge, note, labelSide = 'below' }: BlockProps) {
  const k = S / 0.65
  const p = (dx: number, dy: number, dz: number) => proj(x + dx * k, y + dy * k, dz * k)
  const entry = (icon && MODELS[icon]) || GLYPH
  const Model = entry.Model
  const topPt = p(0, 0, entry.H)
  const front = p(0.88, 0.88, -0.14)
  const w = labelWidth(label)
  const cw = chip ? chipWidth(chip) : 0
  const R = 0.88, T = 0.14

  const top = [p(-R, -R, 0), p(R, -R, 0), p(R, R, 0), p(-R, R, 0)]
  const left = [p(-R, R, 0), p(R, R, 0), p(R, R, -T), p(-R, R, -T)]
  const right = [p(R, R, 0), p(R, -R, 0), p(R, -R, -T), p(R, R, -T)]
  const rim = [p(-0.78, -0.78, 0), p(0.78, -0.78, 0), p(0.78, 0.78, 0), p(-0.78, 0.78, 0)]
  const shadow = p(0, 0, -T)

  let pillY = topPt.y - 22
  // The gauge fills and counts toward its new value instead of jumping to it.
  const shownGauge = useTween({ g: gauge ?? 0 }, undefined, true).g
  const gaugePct = gauge == null ? null : shownGauge
  const tone = gauge == null ? 'ok' : gauge >= 90 ? 'bad' : gauge >= 70 ? 'warn' : 'ok'
  const noteW = note ? chipWidth(note) + 14 : 0

  return (
    <g className={`iso node iso--${hue}`} data-status={status}>
      <ellipse className="plat__shadow" cx={shadow.x + 4} cy={shadow.y + 7} rx={ELL_X * 0.98 * k} ry={ELL_Y * 0.98 * k * 1.1} />
      <polygon className="plat plat__l" points={poly(left)} />
      <polygon className="plat plat__r" points={poly(right)} />
      <polygon className="plat plat__t" points={poly(top)} />
      <polygon className="plat__rim" points={poly(rim)} />
      {status === 'running' && <polygon className="plat__pulse" points={poly(top)} />}

      <g className="model">
        <Model p={p} status={status} icon={icon ?? ''} />
      </g>

      {stack !== undefined && stack > 0 && (
        <g className="cubes">
          {STACK_SLOTS.slice(0, Math.min(stack, 6)).map(([cx, cy], i) => (
            <Box key={i} p={p} x0={cx - 0.11} x1={cx + 0.11} y0={cy - 0.11} y1={cy + 0.11} z0={0} z1={0.22} tone="hue" />
          ))}
        </g>
      )}

      {gaugePct !== null && (() => {
        const yy = pillY
        pillY -= 28
        return (
          <g className={`pill pill--gauge pill--${tone}`} transform={`translate(${topPt.x} ${yy})`}>
            <rect className="pill__bg" x={-GAUGE_W / 2} y="-13" width={GAUGE_W} height="26" rx="13" />
            <rect className="pill__track" x={-GAUGE_W / 2 + 12} y="-4" width="38" height="8" rx="4" />
            <rect className="pill__fill" x={-GAUGE_W / 2 + 12} y="-4" width={Math.max(3, Math.min(100, gaugePct) * 0.38)} height="8" rx="4" />
            <text x={GAUGE_W / 2 - 8} textAnchor="end" dominantBaseline="central">{Math.round(gaugePct)}%</text>
          </g>
        )
      })()}
      {note && (
        <g key={note} className={`pill pill--note ${status === 'fail' ? 'pill--warn' : ''}`} transform={`translate(${topPt.x} ${pillY})`}>
          <rect className="pill__bg" x={-noteW / 2} y="-13" width={noteW} height="26" rx="13" />
          <text textAnchor="middle" dominantBaseline="central">{note}</text>
        </g>
      )}

      {labelSide === 'right' ? (() => {
        // Compact rows: the name sits beside the platform, the chip under the name.
        const c = p(0, 0, 0)
        const lx = c.x + R * k * 2 * 34.64 + 8
        const ly = chip ? c.y - 13 : c.y
        return (
          <>
            <g transform={`translate(${lx} ${ly})`} className="iso__label">
              <rect x="0" y="-15" width={w} height="30" rx="15" />
              <text x={w / 2} textAnchor="middle" dominantBaseline="central">{label}</text>
            </g>
            {chip && (
              <g key={chip} transform={`translate(${lx + 4} ${ly + 29})`} className="iso__chip">
                <rect x="0" y="-12" width={cw} height="24" rx="12" />
                <text x={cw / 2} textAnchor="middle" dominantBaseline="central">{chip}</text>
              </g>
            )}
          </>
        )
      })() : (
        <>
          <g transform={`translate(${topPt.x} ${front.y + 20})`} className="iso__label">
            <rect x={-w / 2} y="-15" width={w} height="30" rx="15" />
            <text textAnchor="middle" dominantBaseline="central">{label}</text>
          </g>
          {chip && (
            <g key={chip} transform={`translate(${topPt.x} ${front.y + 51})`} className="iso__chip">
              <rect x={-cw / 2} y="-12" width={cw} height="24" rx="12" />
              <text textAnchor="middle" dominantBaseline="central">{chip}</text>
            </g>
          )}
        </>
      )}
      <Badge key={status} status={status} cx={topPt.x + 34} cy={Math.max(topPt.y, p(0, 0, 0.5).y - 26) + 6} />
    </g>
  )
}

export { Icon }
