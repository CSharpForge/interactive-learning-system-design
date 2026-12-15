import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'
import { MotionIcon, PauseIcon, PlayIcon, ResetIcon } from '../scenes/Icon'
import { useMotion } from '../app/motion'
import { Scene } from '../scenes/Scene'
import { roundLike, useTween } from '../scenes/tween'
import type { NumberedLesson } from '../lessons'
import { Celebrate } from './Celebrate'
import { CodePanel } from './CodePanel'
import { Controls } from './Controls'
import { DeepDive } from './DeepDive'
import { metricText, resolveParams } from './text'
import type { Metric, Params, ParamValue, Tag } from './types'

/** Autoplay holds each step long enough to read it: a base time plus a little per character, within limits. */
const stepMs = (text: string) => Math.round(Math.min(8000, Math.max(4000, 2600 + text.length * 28)))

const onVisibility = (cb: () => void) => {
  document.addEventListener('visibilitychange', cb)
  return () => document.removeEventListener('visibilitychange', cb)
}
const pageVisible = () => document.visibilityState !== 'hidden'

/** A metric tile whose number counts to its new value when the step changes. */
function MetricTile({ m }: { m: Metric }) {
  const { t } = useTranslation()
  const n = useTween(m.n === null ? {} : { n: m.n }, 600, true).n
  const finalText = metricText(t, m)
  const text = m.n === null || n === undefined ? finalText : metricText(t, { ...m, n: roundLike(n, m.n) })
  return (
    <div className="metric" data-state={m.state}>
      <span className="metric__label">{t(`metrics.${m.id}`)}</span>
      <span className="metric__value" key={finalText}>{text}</span>
    </div>
  )
}
const TAG_CHIP: Record<Tag, string> = { trigger: 'lilac', build: 'sky', test: 'peach', deploy: 'mint', problem: 'peach', idea: 'butter', result: 'mint' }
const LEGEND: Record<string, string> = { running: 'var(--run)', ok: 'var(--ok)', fail: 'var(--bad)', skipped: 'var(--paper)' }

interface Props {
  lesson: NumberedLesson
  total: number
  chapterNumber: number
  next: { href: string; id: string } | null
  complete: (n: number) => void
}

export function StoryLesson({ lesson, total, chapterNumber, next, complete }: Props) {
  const { t, i18n } = useTranslation()
  const rtl = i18n.dir() === 'rtl'
  const [params, setParams] = useState<Params>(lesson.defaults)
  const steps = useMemo(() => lesson.story(params), [lesson, params])
  const [index, setIndex] = useState(0)
  // The story plays by itself when the lesson opens (also with reduced motion: steps change, nothing slides).
  const [playing, setPlaying] = useState(true)
  const { motion, toggle: toggleMotion } = useMotion()
  const visible = useSyncExternalStore(onVisibility, pageVisible, () => true)
  const stepperRef = useRef<HTMLOListElement>(null)
  const barRef = useRef<HTMLDivElement>(null)

  const last = steps.length - 1
  const i = Math.min(index, last)
  const step = steps[i]
  const atEnd = i >= last
  const running = playing && !atEnd
  const ticking = running && visible

  const go = useCallback((n: number) => setIndex(Math.max(0, Math.min(n, last))), [last])

  const base = lesson.textBase ?? `lessons.${lesson.id}.steps`
  const textFor = (s: (typeof steps)[number], field: string) => {
    const controlParams: Record<string, string | number> = {}
    for (const [k, v] of Object.entries(params)) if (typeof v !== 'boolean') controlParams[k] = v
    return t(`${base}.${s.text ?? s.key}.${field}`, { ...controlParams, ...resolveParams(t, s.params) })
  }
  const holdMs = stepMs(textFor(step, 'title') + textFor(step, 'body'))

  // Autoplay: wait on each step, then move on. Pauses while the tab is hidden; stops on the last step.
  useEffect(() => {
    if (!ticking) return
    const id = window.setTimeout(() => go(i + 1), holdMs)
    return () => window.clearTimeout(id)
  }, [ticking, i, go, holdMs])

  // Keep the current step dot in view when the row scrolls sideways (many steps on a small screen).
  useEffect(() => {
    const dot = stepperRef.current?.querySelector('li.current')
    if (!dot) return
    const y = window.scrollY
    dot.scrollIntoView?.({ inline: 'center', block: 'nearest' })
    window.scrollTo(window.scrollX, y)
  }, [i])

  // Tell the page how tall the sticky bar is, so the last content is never hidden behind it.
  useEffect(() => {
    const bar = barRef.current
    if (!bar) return
    const root = document.documentElement
    const set = () => root.style.setProperty('--bar-h', `${Math.ceil(bar.getBoundingClientRect().height)}px`)
    set()
    const ro = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(set)
    ro?.observe(bar)
    return () => {
      ro?.disconnect()
      root.style.removeProperty('--bar-h')
    }
  }, [])

  const number = lesson.number
  useEffect(() => {
    if (atEnd) complete(number)
  }, [atEnd, complete, number])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (el.closest('select, input, textarea, button[role="switch"]') || e.altKey || e.ctrlKey || e.metaKey) return
      const rtl = document.documentElement.dir === 'rtl'
      if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) go(i + 1)
      if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) go(i - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, i])

  // Changing a control regenerates the story and keeps the step; autoplay carries on if it was on.
  const onChange = (id: string, value: ParamValue) => setParams((p) => ({ ...p, [id]: value }))
  const restart = () => {
    setIndex(0)
    setPlaying(true)
  }
  const togglePlay = () => {
    if (atEnd) {
      setIndex(0)
      setPlaying(true)
    } else setPlaying((v) => !v)
  }

  return (
    <article>
      <header className="lesson-head">
        <p className="eyebrow">
          {t('nav.chapterLabel', { n: String(chapterNumber).padStart(2, '0'), title: t(`chapters.${lesson.chapterId}.title`) })} / {t('nav.lessonOf', { n: number, total })}
        </p>
        <h2 className="lesson-title">{t(`lessons.${lesson.id}.title`)}</h2>
        <div className="chips">
          <span className="chip chip--butter">{t('lesson.minutes', { n: lesson.minutes })}</span>
          <span className="chip chip--mint">{t('lesson.level')}</span>
          <span className="chip chip--lilac">{t('lesson.steps', { n: steps.length })}</span>
        </div>
        <p className="lesson-sub">{t(`lessons.${lesson.id}.body`)}</p>
      </header>

      <div className="lesson-grid">
        <div className="col-scene">
          <section className="card scene-card">
            <div className="metrics" style={{ '--cols': step.metrics.length } as React.CSSProperties}>
              {step.metrics.map((mt) => <MetricTile key={mt.id} m={mt} />)}
            </div>

            <Scene state={step.scene} />
            <div className="autoplay" aria-hidden="true">
              {ticking && <span className="autoplay__fill" key={`${i}:${holdMs}`} style={{ '--step-ms': `${holdMs}ms` } as React.CSSProperties} />}
            </div>

            <div className="scene-controls">
              <div className="legend" aria-hidden="true">
                {Object.keys(LEGEND).map((k) => (
                  <span key={k}><i style={{ background: LEGEND[k] }} />{t(`legend.${k}`)}</span>
                ))}
              </div>
              <button className="btn btn--icon" onClick={restart} aria-label={t('controls.reset')} title={t('controls.reset')} disabled={i === 0}>
                <ResetIcon />
              </button>
              <button className="btn btn--icon" onClick={togglePlay} aria-label={running ? t('controls.pause') : t('controls.play')} title={running ? t('controls.pause') : t('controls.play')}>
                {running ? <PauseIcon /> : <PlayIcon />}
              </button>
              <button className="btn btn--icon" onClick={toggleMotion} aria-pressed={motion === 'full'} aria-label={t('controls.motion')} title={t('controls.motion')}>
                <MotionIcon on={motion === 'full'} />
              </button>
            </div>

            <Controls lesson={lesson} params={params} onChange={onChange} />
          </section>
        </div>

        <div className="col-text">
          <section className="card stepper-card">
            <div className="stepper-head">
              <span>{t('stepper.heading')}</span>
              <span>{t('stepper.position', { n: i + 1, total: steps.length })}</span>
            </div>
            <ol className="stepper" ref={stepperRef}>
              {steps.map((s, n) => (
                <li key={s.key} className={[n < i ? 'done' : '', n === i ? 'current' : '', s.tag === 'problem' ? 'fail' : ''].join(' ')}>
                  <button onClick={() => go(n)} aria-current={n === i ? 'step' : undefined} aria-label={t('stepper.stepLabel', { n: n + 1, title: textFor(s, 'short') })}>
                    {n + 1}
                  </button>
                  {n === i && <span className="stepper__short">{textFor(s, 'short')}</span>}
                </li>
              ))}
            </ol>
          </section>

          <section className="card step-card" key={step.key} aria-live={running ? 'off' : 'polite'}>
            <div className="step-top">
              <span className="eyebrow">{t('stepper.position', { n: i + 1, total: steps.length })}</span>
              <span className={`chip chip--${TAG_CHIP[step.tag]}`}>{t(`tags.${step.tag}`)}</span>
            </div>
            <h3 className="step-title">{textFor(step, 'title')}</h3>
            <p className="step-body">{textFor(step, 'body')}</p>
            <div className="changed">
              <span className="eyebrow">{t('stepper.whatChanged')}</span>
              <ul><li>{textFor(step, 'changed')}</li></ul>
            </div>
          </section>

          {lesson.code && <CodePanel lang={lesson.code.lang} source={lesson.code.source(params)} lines={step.lines} />}

          <aside className="notice">
            <p className="eyebrow">{t('lesson.notice')}</p>
            <p>{t(`lessons.${lesson.id}.notice`)}</p>
          </aside>

          <DeepDive lessonId={lesson.id} />
        </div>
      </div>

      {atEnd && <Celebrate />}
      <div className="bar" ref={barRef}>
        <div className="bar__inner">
          <button className="btn" onClick={() => go(i - 1)} disabled={i === 0}>{rtl ? '→' : '←'} {t('controls.back')}</button>
          {!atEnd && (
            <button className="btn btn--cta" onClick={() => go(i + 1)}>
              <span>{t('controls.next', { title: textFor(steps[i + 1], 'title') })}</span><span aria-hidden="true">{rtl ? '←' : '→'}</span>
            </button>
          )}
          {atEnd && next && (
            <a className="btn btn--cta" href={next.href}>
              <span>{t('controls.nextLesson', { title: t(`lessons.${next.id}.title`) })}</span><span aria-hidden="true">{rtl ? '←' : '→'}</span>
            </a>
          )}
          {atEnd && !next && <span className="btn btn--cta" aria-disabled="true">{t('controls.finished')}</span>}
        </div>
      </div>
    </article>
  )
}
