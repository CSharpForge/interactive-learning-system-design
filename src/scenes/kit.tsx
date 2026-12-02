/* eslint-disable react-refresh/only-export-components -- scene helpers export geometry alongside components */
import type { ReactNode } from 'react'
import { ELL_X, ELL_Y, poly, type Pt } from './iso'

/** Projects a point given relative to a node's centre on the floor (x, y) and height (z). */
export type P3 = (dx: number, dy: number, dz: number) => Pt
export type Tone = 'hue' | 'white' | 'dark'

export function boxFaces(p: P3, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) {
  return {
    top: [p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1)],
    // Front-left face (normal +y) and front-right face (normal +x): [top-a, top-b, bottom-b, bottom-a].
    left: [p(x0, y1, z1), p(x1, y1, z1), p(x1, y1, z0), p(x0, y1, z0)],
    right: [p(x1, y1, z1), p(x1, y0, z1), p(x1, y0, z0), p(x1, y1, z0)],
  }
}
export type Faces = ReturnType<typeof boxFaces>

/** Point on a face quad: u runs along the top edge, v runs downward. */
export function facePt(f: Pt[], u: number, v: number): Pt {
  const [a, b, , d] = f
  return { x: a.x + (b.x - a.x) * u + (d.x - a.x) * v, y: a.y + (b.y - a.y) * u + (d.y - a.y) * v }
}
export const faceQuad = (f: Pt[], u0: number, u1: number, v0: number, v1: number): Pt[] => [facePt(f, u0, v0), facePt(f, u1, v0), facePt(f, u1, v1), facePt(f, u0, v1)]

interface BoxProps {
  p: P3
  x0: number; x1: number; y0: number; y1: number; z0: number; z1: number
  tone?: Tone
  children?: (f: Faces) => ReactNode
}

/** A solid with three visible faces. Children can paint details on those faces. */
export function Box({ p, x0, x1, y0, y1, z0, z1, tone = 'hue', children }: BoxProps) {
  const f = boxFaces(p, x0, x1, y0, y1, z0, z1)
  return (
    <g className={`kb kb--${tone}`}>
      <polygon className="kb__l" points={poly(f.left)} />
      <polygon className="kb__r" points={poly(f.right)} />
      <polygon className="kb__t" points={poly(f.top)} />
      {children?.(f)}
    </g>
  )
}

interface CylProps { p: P3; cx?: number; cy?: number; r: number; z0: number; z1: number; tone?: Tone; children?: (top: Pt, rx: number, ry: number) => ReactNode }

/** An upright cylinder: a body, a top ellipse, and room for details. */
export function Cyl({ p, cx = 0, cy = 0, r, z0, z1, tone = 'hue', children }: CylProps) {
  const bot = p(cx, cy, z0), top = p(cx, cy, z1)
  const rx = r * ELL_X, ry = r * ELL_Y
  return (
    <g className={`kb kb--${tone}`}>
      <path className="kb__l" d={`M${top.x - rx} ${top.y}L${bot.x - rx} ${bot.y}A${rx} ${ry} 0 0 0 ${bot.x + rx} ${bot.y}L${top.x + rx} ${top.y}Z`} />
      <ellipse className="kb__t" cx={top.x} cy={top.y} rx={rx} ry={ry} />
      {children?.(top, rx, ry)}
    </g>
  )
}

export const Led = ({ at, tone = 'g', delay = 0 }: { at: Pt; tone?: 'g' | 'a' | 'b'; delay?: number }) => (
  <circle className={`led led--${tone}`} cx={at.x} cy={at.y} r="1.9" style={{ animationDelay: `${delay}s` }} />
)

export const Seg = ({ a, b, className = 'dt' }: { a: Pt; b: Pt; className?: string }) => <line className={className} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
export const Quad = ({ pts, className }: { pts: Pt[]; className: string }) => <polygon className={className} points={poly(pts)} />
