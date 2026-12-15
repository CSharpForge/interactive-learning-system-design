import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BOOKS, READING, SOURCES, type Book } from '../lessons/sources'

interface Item { title: string; body: string }
interface Quiz { q: string; a: string; b: string; c: string; answer: string; why: string }

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null

/** Extra depth below a lesson: notes, a one-question quiz, the book chapters (or lettered appendices) the lesson is based on and one page to check it online. */
export function DeepDive({ lessonId }: { lessonId: string }) {
  const { t } = useTranslation()
  const [picked, setPicked] = useState<string | null>(null)

  const deeper = t(`lessons.${lessonId}.deeper`, { returnObjects: true })
  const quiz = t(`lessons.${lessonId}.quiz`, { returnObjects: true })
  const items = isObject(deeper) ? (Object.values(deeper) as Item[]) : []
  const q = isObject(quiz) ? (quiz as unknown as Quiz) : null
  const sources = SOURCES[lessonId] ?? []
  const reading = READING[lessonId] ?? []
  if (items.length === 0 && !q && sources.length === 0 && reading.length === 0) return null

  return (
    <section className="card deeper" aria-labelledby={`deeper-${lessonId}`}>
      {items.length > 0 && (
        <div className="deeper__block">
          <h3 className="deeper__heading" id={`deeper-${lessonId}`}>{t('deeper.heading')}</h3>
          <ul className="deeper__list">
            {items.map((it, n) => (
              <li key={it.title} style={{ '--i': n } as React.CSSProperties}>
                <strong>{it.title}</strong>
                <p>{it.body}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {q && (
        <div className="deeper__block quiz">
          <h3 className="deeper__heading">{t('quiz.heading')}</h3>
          <p className="quiz__q">{q.q}</p>
          <div className="quiz__options" role="group" aria-label={q.q}>
            {(['a', 'b', 'c'] as const).map((k) => {
              const state = picked === null ? '' : k === q.answer ? 'right' : k === picked ? 'wrong' : 'dim'
              return (
                <button key={k} type="button" className="quiz__option" data-state={state} aria-pressed={picked === k} disabled={picked !== null} onClick={() => setPicked(k)}>
                  <span className="quiz__letter" aria-hidden="true">{k.toUpperCase()}</span>
                  <span>{q[k]}</span>
                  {state === 'right' && <span className="quiz__mark" role="img" aria-label={t('quiz.correct')}>✓</span>}
                  {state === 'wrong' && <span className="quiz__mark" role="img" aria-label={t('quiz.wrong')}>✕</span>}
                </button>
              )
            })}
          </div>
          {picked !== null && (
            <div className="quiz__result" role="status" data-ok={picked === q.answer}>
              <strong>{picked === q.answer ? t('quiz.correct') : t('quiz.wrong')}</strong> {q.why}
              <button type="button" className="btn quiz__again" onClick={() => setPicked(null)}>{t('quiz.again')}</button>
            </div>
          )}
        </div>
      )}

      {reading.length > 0 && (
        <div className="deeper__block">
          <h3 className="deeper__heading">{t('deeper.books')}</h3>
          <ul className="sources sources--books">
            {reading.map((r) => {
              const b: Book = BOOKS[r.book]
              return (
                <li key={`${r.book}-${r.chapter}`}>
                  <a href={r.url ?? b.url} target="_blank" rel="noopener noreferrer">
                    <span>
                      <cite className="book__title"><bdi lang="en">{b.title}</bdi></cite>
                      <span className="book__meta"><bdi lang="en">{[b.authors, b.edition, b.year].filter(Boolean).join(' · ')}</bdi></span>
                      <span className="book__chapter">{t(typeof r.chapter === 'number' ? 'deeper.chapter' : 'deeper.appendix', { n: r.chapter })} <bdi lang="en">{b.chapters[r.chapter]}</bdi></span>
                    </span>
                    <span className="sr-only"> ({t('deeper.newTab')})</span>
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {sources.length > 0 && (
        <div className="deeper__block">
          <h3 className="deeper__heading">{t('deeper.sources')}</h3>
          <ul className="sources">
            {sources.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}<span className="sr-only"> ({t('deeper.newTab')})</span></a></li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
