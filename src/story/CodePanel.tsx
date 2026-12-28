import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import '../styles/code.css'

interface Props {
  /** Language name shown in the heading, e.g. "C#". Code is never translated. */
  lang: string
  source: string
  /** 1-based line numbers the current step is about. */
  lines?: number[]
}

/** Open by default where there is room; on a phone it starts folded so the step text stays close to the scene. */
function startsOpen(): boolean {
  try {
    return window.matchMedia('(min-width: 720px)').matches
  } catch {
    return true
  }
}

/** A short code listing whose highlighted lines follow the story, step by step. */
export function CodePanel({ lang, source, lines }: Props) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(startsOpen)
  const preRef = useRef<HTMLPreElement>(null)
  const rows = source.replace(/\n+$/, '').split('\n')
  const lit = new Set(lines ?? [])
  const litList = [...lit].sort((a, b) => a - b)

  // Bring the first highlighted line into view inside the listing (never scrolls the page).
  const first = litList[0]
  useEffect(() => {
    const pre = preRef.current
    if (!pre || first === undefined || pre.scrollHeight <= pre.clientHeight) return
    const line = pre.querySelector<HTMLElement>(`[data-line="${first}"]`)
    if (line) pre.scrollTop = Math.max(0, line.offsetTop - pre.clientHeight / 3)
  }, [first, source])

  return (
    <section className="card code-card">
      <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
        <summary>
          <span className="eyebrow">{t('code.heading', { lang })}</span>
          <span className="code-card__hint">{t('code.hint')}</span>
        </summary>
        <pre ref={preRef} className={`code ${lit.size ? 'code--focus' : ''}`} dir="ltr" tabIndex={0} role="group" aria-label={t('code.label', { lang })}>
          <code>
            {rows.map((row, n) => (
              <span key={n} className={`code__line ${lit.has(n + 1) ? 'code__line--lit' : ''}`} data-line={n + 1}>
                <span className="code__n" aria-hidden="true">{n + 1}</span>
                <span className="code__text">{row || ' '}</span>
              </span>
            ))}
          </code>
        </pre>
        {litList.length > 0 && <p className="sr-only">{t('code.lines', { list: litList.join(', ') })}</p>}
      </details>
    </section>
  )
}
