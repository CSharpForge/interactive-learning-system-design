import { useEffect, useState } from 'react'

const COLOURS = ['var(--cta)', 'var(--accent)', 'var(--tag-butter)', 'var(--tag-peach)', 'var(--tag-sky)', 'var(--tag-mint)']
const PIECES = Array.from({ length: 22 }, (_, n) => {
  const angle = (n / 22) * Math.PI * 1.1 + Math.PI * 0.95 // fan upwards
  const dist = 120 + ((n * 37) % 90)
  return {
    dx: Math.round(Math.cos(angle) * dist),
    dy: Math.round(Math.sin(angle) * dist) - 30,
    rot: ((n * 53) % 360) + 180,
    delay: (n % 6) * 40,
    colour: COLOURS[n % COLOURS.length],
  }
})

/** A short burst of confetti when a lesson is finished. Decorative: hidden from assistive tech and from reduced-motion users. */
export function Celebrate() {
  const [on, setOn] = useState(true)
  useEffect(() => {
    const id = window.setTimeout(() => setOn(false), 2000)
    return () => window.clearTimeout(id)
  }, [])
  if (!on) return null
  return (
    <div className="confetti" aria-hidden="true">
      {PIECES.map((p, n) => (
        <i key={n} style={{ '--dx': `${p.dx}px`, '--dy': `${p.dy}px`, '--rot': `${p.rot}deg`, '--d': `${p.delay}ms`, '--c': p.colour } as React.CSSProperties} />
      ))}
    </div>
  )
}
