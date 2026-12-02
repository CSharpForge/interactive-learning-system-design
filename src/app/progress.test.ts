import { describe, expect, it } from 'vitest'
import { sanitize } from './progress'

describe('sanitize', () => {
  it('defaults for missing or corrupt data', () => {
    expect(sanitize(null)).toEqual({ last: 1, completed: [] })
    expect(sanitize('nope')).toEqual({ last: 1, completed: [] })
    expect(sanitize({ last: -3, completed: ['x', 2, 2, 0] })).toEqual({ last: 1, completed: [2] })
  })
  it('keeps valid data', () => {
    expect(sanitize({ last: 2, completed: [1, 2] })).toEqual({ last: 2, completed: [1, 2] })
  })
})
