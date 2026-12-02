import { describe, expect, it } from 'vitest'
import i18n, { LANGUAGES, RTL_LANGS } from './index'

type Tree = { [k: string]: string | Tree }

function flatten(tree: Tree, prefix = ''): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(tree)) {
    const key = prefix ? `${prefix}.${k}` : k
    if (typeof v === 'string') out[key] = v
    else Object.assign(out, flatten(v, key))
  }
  return out
}

const placeholders = (s: string) => [...s.matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((m) => m[1]).sort()
const bundle = (lng: string) => flatten(i18n.getResourceBundle(lng, 'translation') as Tree)

describe('translations', () => {
  const en = bundle('en')

  it.each(LANGUAGES.filter((l) => l.code !== 'en').map((l) => l.code))('%s has every English key with the same placeholders', (code) => {
    const other = bundle(code)
    const missing = Object.keys(en).filter((k) => !(k in other))
    expect(missing, `missing in ${code}`).toEqual([])
    const extra = Object.keys(other).filter((k) => !(k in en))
    expect(extra, `unknown keys in ${code}`).toEqual([])
    for (const [k, v] of Object.entries(en)) expect(placeholders(other[k]), `${code} ${k}`).toEqual(placeholders(v))
    for (const [k, v] of Object.entries(other)) expect(v.trim(), `${code} ${k} is empty`).not.toBe('')
  })

  it('marks right-to-left languages', () => {
    expect(RTL_LANGS).toContain('ar')
  })
})
