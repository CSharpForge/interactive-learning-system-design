import { Icon } from './Icon'
import { poly, type Project } from './iso'
import { chipWidth, labelWidth } from './labels'
import type { Hue, Status } from '../story/types'

interface BadgeProps { status: Status; cx: number; cy: number }
function Badge({ status, cx, cy }: BadgeProps) {
  if (status === 'idle') return null
  return (
    <g className={`badge badge--${status}`} transform={`translate(${cx} ${cy})`}>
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
  )
}

const SLOTS = [
  [-0.32, -0.2], [0, -0.2], [0.32, -0.2],
  [-0.32, 0.2], [0, 0.2], [0.32, 0.2],
]

function Cubes({ count, proj, x, y, z }: { count: number; proj: Project; x: number; y: number; z: number }) {
  const s = 0.13, h = 0.22
  const slots = SLOTS.slice(0, Math.min(count, SLOTS.length)).sort((a, b) => a[0] + a[1] - (b[0] + b[1]))
  return (
    <g className="cubes">
      {slots.map(([dx, dy], i) => {
        const p = (a: number, b: number, c: number) => proj(x + dx + a, y + dy + b, z + c)
        return (
          <g key={i}>
            <polygon className="cube__l" points={poly([p(-s, s, h), p(s, s, h), p(s, s, 0), p(-s, s, 0)])} />
            <polygon className="cube__r" points={poly([p(s, s, h), p(s, -s, h), p(s, -s, 0), p(s, s, 0)])} />
            <polygon className="cube__t" points={poly([p(-s, -s, h), p(s, -s, h), p(s, s, h), p(-s, s, h)])} />
          </g>
        )
      })}
    </g>
  )
}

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
}

export function IsoBlock({ proj, x, y, half: S, height: H, hue, status, icon, label, chip, stack }: BlockProps) {
  const p = (dx: number, dy: number, z: number) => proj(x + dx, y + dy, z)
  const top = [p(-S, -S, H), p(S, -S, H), p(S, S, H), p(-S, S, H)]
  const left = [p(-S, S, H), p(S, S, H), p(S, S, 0), p(-S, S, 0)]
  const right = [p(S, S, H), p(S, -S, H), p(S, -S, 0), p(S, S, 0)]
  const c = proj(x, y, H)
  const front = p(S, S, 0)
  const w = labelWidth(label)
  const cw = chip ? chipWidth(chip) : 0
  return (
    <g className={`iso iso--${hue}`} data-status={status}>
      <polygon className="iso__face iso__left" points={poly(left)} />
      <polygon className="iso__face iso__right" points={poly(right)} />
      <polygon className="iso__face iso__top" points={poly(top)} />
      {status === 'running' && <polygon className="iso__pulse" points={poly(top)} />}
      {stack !== undefined ? (
        <Cubes count={stack} proj={proj} x={x} y={y} z={H} />
      ) : (
        icon && (
          <g transform={`translate(${c.x - 13} ${c.y - 13}) scale(1.08)`} className="iso__icon">
            <Icon name={icon} size={24} />
          </g>
        )
      )}
      <g transform={`translate(${c.x} ${front.y + 21})`} className="iso__label">
        <rect x={-w / 2} y="-15" width={w} height="30" rx="15" />
        <text textAnchor="middle" dominantBaseline="central">{label}</text>
      </g>
      {chip && (
        <g transform={`translate(${c.x} ${front.y + 52})`} className="iso__chip">
          <rect x={-cw / 2} y="-12" width={cw} height="24" rx="12" />
          <text textAnchor="middle" dominantBaseline="central">{chip}</text>
        </g>
      )}
      <Badge status={status} cx={top[1].x + 4} cy={top[1].y - 6} />
    </g>
  )
}
