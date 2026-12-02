/** Response time (ms) of a busy server: calm at low load, then it shoots upward as the queue builds. */
export function latencyAt(load: number): number {
  return Math.min(400, 20 / (1 - Math.min(load, 0.96)))
}
