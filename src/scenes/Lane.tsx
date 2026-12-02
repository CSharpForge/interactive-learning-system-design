import type { Pt } from './iso'

interface Props { a: Pt; b: Pt; lit: boolean; busy?: boolean }

/** A floor lane between two nodes: an arrow, and (when lit) a stream of small packets flowing along it. */
export function Lane({ a, b, lit, busy }: Props) {
  const d = `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`
  const len = Math.hypot(b.x - a.x, b.y - a.y)
  const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
  const mx = a.x + (b.x - a.x) * 0.56, my = a.y + (b.y - a.y) * 0.56
  const dur = Math.max(1.3, len / (busy ? 110 : 70))
  return (
    <g className={`lane ${lit ? 'lane--lit' : ''}`}>
      <line className="lane__bed" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
      <line className="lane__dash" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
      <g transform={`translate(${mx} ${my}) rotate(${ang})`}>
        <polygon className="lane__arrow" points="-6,-7 8,0 -6,7" />
      </g>
      {lit &&
        [0, 1, 2].map((i) =>
          i % 2 === 0 ? (
            <circle key={i} className="particle" r="4">
              <animateMotion dur={`${dur}s`} begin={`${-(i * dur) / 3}s`} repeatCount="indefinite" path={d} />
            </circle>
          ) : (
            <rect key={i} className="particle particle--sq" x="-3.5" y="-3.5" width="7" height="7" rx="1.5">
              <animateMotion dur={`${dur}s`} begin={`${-(i * dur) / 3}s`} repeatCount="indefinite" path={d} />
            </rect>
          ),
        )}
    </g>
  )
}
