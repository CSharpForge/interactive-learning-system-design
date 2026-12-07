import { describe, expect, it } from 'vitest'
import { legacyHashTarget, lessonHref, parsePath } from './router'

describe('router', () => {
  it('parses a lesson path, with or without the trailing slash', () => {
    expect(parsePath('/lessons/2/')).toEqual({ lesson: 2 })
    expect(parsePath('/lessons/2')).toEqual({ lesson: 2 })
  })
  it('treats / as the overview', () => {
    expect(parsePath('/')).toEqual({ lesson: null })
    expect(parsePath('')).toEqual({ lesson: null })
    expect(parsePath('/index.html')).toEqual({ lesson: null })
  })
  it('marks junk as not found', () => {
    expect(parsePath('/lessons/abc/').lesson).toBe(0)
    expect(parsePath('/lessons/0/').lesson).toBe(0)
    expect(parsePath('/nope').lesson).toBe(0)
  })
  it('builds hrefs', () => expect(lessonHref(3)).toBe('/lessons/3/'))
  it('moves old hash links to paths', () => {
    expect(legacyHashTarget('#/cicd/7')).toBe('/lessons/7/')
    expect(legacyHashTarget('#/')).toBe('/')
    expect(legacyHashTarget('#/cicd/abc')).toBe('/')
    expect(legacyHashTarget('')).toBeNull()
    expect(legacyHashTarget('#main')).toBeNull()
  })
})
