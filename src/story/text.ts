import type { TFunction } from 'i18next'
import type { Chip, Metric, TextParams } from './types'

/** Resolve text params: values written "t:some.key" are translated first. */
export function resolveParams(t: TFunction, params: TextParams | undefined): Record<string, string | number> {
  const out: Record<string, string | number> = {}
  for (const [k, v] of Object.entries(params ?? {})) {
    out[k] = typeof v === 'string' && v.startsWith('t:') ? t(v.slice(2)) : v
  }
  return out
}

export function chipText(t: TFunction, chip: Chip | undefined): string | undefined {
  return chip ? t(chip.key, resolveParams(t, chip.params)) : undefined
}

export function metricText(t: TFunction, m: Metric): string {
  return m.n === null ? t('units.none') : t(`units.${m.unit}`, { n: m.n })
}
