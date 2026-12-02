import { describe, expect, it } from 'vitest'
import { lessonHref, parseHash } from './router'

describe('router', () => {
  it('parses a lesson number', () => expect(parseHash('#/system-design/2')).toEqual({ lesson: 2 }))
  it('treats an empty hash as no lesson', () => expect(parseHash('')).toEqual({ lesson: null }))
  it('rejects junk', () => {
    expect(parseHash('#/system-design/abc').lesson).toBeNull()
    expect(parseHash('#/system-design/0').lesson).toBeNull()
    expect(parseHash('#/system-design/1.5').lesson).toBeNull()
  })
  it('builds hrefs', () => expect(lessonHref('system-design', 3)).toBe('#/system-design/3'))
})
