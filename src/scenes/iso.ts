/** Tiny isometric projection helpers (world x/y on the floor, z up). */
export const UNIT = 40
const COS = 0.866
export const VIEW_W = 360

export interface Pt { x: number; y: number }
export type Project = (x: number, y: number, z?: number) => Pt

/**
 * Build a projector that centres the given floor points horizontally and keeps the top of the
 * drawing `top` pixels below the view's top edge, even when points sit behind the origin.
 */
export function makeProject(points: { x: number; y: number }[], top = 100): { project: Project; height: (below: number) => number } {
  const sx = points.map((p) => (p.x - p.y) * UNIT * COS)
  const cx = VIEW_W / 2 - (Math.min(...sx) + Math.max(...sx)) / 2
  const minSum = Math.min(...points.map((p) => p.x + p.y))
  const maxSum = Math.max(...points.map((p) => p.x + p.y))
  const topEff = top - minSum * UNIT * 0.5
  const project: Project = (x, y, z = 0) => ({
    x: cx + (x - y) * UNIT * COS,
    y: topEff + (x + y) * UNIT * 0.5 - z * UNIT * 0.9,
  })
  return { project, height: (below) => topEff + maxSum * UNIT * 0.5 + below }
}

export function poly(points: Pt[]): string {
  return points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
}

/** SVG view box x/width that just fits the given horizontal extents. */
export function viewBoxFor(minX: number, maxX: number, height: number): string {
  const x = Math.floor(minX)
  return `${x} 0 ${Math.ceil(maxX) - x} ${Math.ceil(height)}`
}

/** Semi-axes of a floor circle of radius 1 under this projection. */
export const ELL_X = UNIT * Math.sqrt(1.5)
export const ELL_Y = UNIT * Math.SQRT1_2
