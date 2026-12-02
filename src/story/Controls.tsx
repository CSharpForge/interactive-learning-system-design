import { useTranslation } from 'react-i18next'
import type { Control, Lesson, ParamValue, Params } from './types'

interface Props {
  lesson: Lesson
  params: Params
  onChange: (id: string, value: ParamValue) => void
}

export function Controls({ lesson, params, onChange }: Props) {
  const { t } = useTranslation()
  if (lesson.controls.length === 0) return null
  const base = `lessons.${lesson.id}.controls`

  const render = (c: Control) => {
    const id = `ctl-${lesson.id}-${c.id}`
    const label = t(`${base}.${c.id}.label`)
    if (c.kind === 'select') {
      return (
        <div className="control" key={c.id}>
          <label htmlFor={id}>{label}</label>
          <select id={id} value={String(params[c.id])} onChange={(e) => onChange(c.id, e.target.value)}>
            {c.options.map((o) => (
              <option key={o} value={o}>{t(`${base}.${c.id}.options.${o}`)}</option>
            ))}
          </select>
        </div>
      )
    }
    if (c.kind === 'toggle') {
      const on = params[c.id] === true
      return (
        <div className="control control--toggle" key={c.id}>
          <span id={`${id}-label`}>{label}</span>
          <button className="switch" role="switch" aria-checked={on} aria-labelledby={`${id}-label`} onClick={() => onChange(c.id, !on)}>
            <span className="switch__knob" />
            <span className="switch__text">{on ? t('controls.on') : t('controls.off')}</span>
          </button>
        </div>
      )
    }
    const value = Number(params[c.id])
    return (
      <div className="control control--slider" key={c.id}>
        <label htmlFor={id}>{label}</label>
        <div className="slider">
          <input id={id} type="range" min={c.min} max={c.max} step={c.step} value={value} onChange={(e) => onChange(c.id, Number(e.target.value))} />
          <output htmlFor={id}>{t(`units.${c.unit}`, { n: value })}</output>
        </div>
      </div>
    )
  }

  return <div className="controls-panel">{lesson.controls.map(render)}</div>
}
