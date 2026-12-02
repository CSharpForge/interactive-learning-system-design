import { useTranslation } from 'react-i18next'
import { chapters, lessons, TOPIC } from '../lessons'
import { lessonHref } from './router'
import type { Progress } from './progress'

export function Home({ progress }: { progress: Progress }) {
  const { t, i18n } = useTranslation()
  const done = progress.completed.length
  const started = done > 0 || progress.last > 1
  const target = started ? Math.min(progress.last, lessons.length) : 1
  const pct = Math.round((done / lessons.length) * 100)

  return (
    <div className="home">
      <section className="card hero">
        <p className="eyebrow">{t('home.eyebrow')}</p>
        <h2 className="lesson-title">{t('home.title')}</h2>
        <p className="lesson-sub">{t('home.sub')}</p>
        <div className="hero__progress" role="img" aria-label={t('home.progress', { done, total: lessons.length })}>
          <div className="bar-track"><div className="bar-fill" style={{ width: `${pct}%` }} /></div>
          <span className="eyebrow">{t('home.progress', { done, total: lessons.length })}</span>
        </div>
        <a className="btn btn--cta hero__cta" href={lessonHref(TOPIC, target)}>
          <span>{started ? t('home.continue', { title: t(`lessons.${lessons[target - 1].id}.title`) }) : t('home.start')}</span>
          <span aria-hidden="true">{i18n.dir() === 'rtl' ? '←' : '→'}</span>
        </a>
      </section>

      <div className="chapter-grid">
        {chapters.map((c, ci) => {
          const list = lessons.filter((l) => l.chapterId === c.id)
          const cDone = list.filter((l) => progress.completed.includes(l.number)).length
          return (
            <section className="card chapter-card" key={c.id}>
              <header>
                <p className="eyebrow">{t('nav.chapterNumber', { n: ci + 1 })}</p>
                <h3>{t(`chapters.${c.id}.title`)}</h3>
                <p className="chapter-card__blurb">{t(`chapters.${c.id}.blurb`)}</p>
              </header>
              <ul className="lesson-list">
                {list.map((l) => (
                  <li key={l.id}>
                    <a className="lesson-link" href={lessonHref(TOPIC, l.number)}>
                      <span className="lesson-link__num">{l.number}</span>
                      <span>{t(`lessons.${l.id}.title`)}</span>
                      {progress.completed.includes(l.number) && <span className="lesson-link__done" role="img" aria-label={t('nav.done')}>✓</span>}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="eyebrow">{t('home.chapterProgress', { done: cDone, total: list.length })}</p>
            </section>
          )
        })}
      </div>
    </div>
  )
}
