import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LANGUAGES, setLanguage } from '../i18n'
import { chapters, lessons } from '../lessons'
import { StoryLesson } from '../story/StoryLesson'
import { Home } from './Home'
import { useProgress } from './progress'
import { HOME_HREF, lessonHref, usePathRoute } from './router'
import { useTheme } from './theme'

// Set in vite.config.ts from the package name: every app has its own public repo.
declare const __REPO_URL__: string

/** One policy covers the main site and every course on its subdomains. */
const PRIVACY_URL = 'https://visualizedalgorithms.org/Privacy'

function Logo() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <polygon points="16,4 28,11 16,18 4,11" fill="var(--tag-mint)" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round" />
      <polygon points="4,11 16,18 16,29 4,22" fill="var(--tag-lilac)" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round" />
      <polygon points="28,11 16,18 16,29 28,22" fill="var(--tag-peach)" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}

/** The GitHub mark from GitHub's Primer Octicons (mark-github-16, MIT). */
function GitHubMark() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path fill="currentColor" d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656" />
    </svg>
  )
}

/** `path` is only passed when prerendering; in the browser the address bar decides. */
export function App({ path }: { path?: string } = {}) {
  const { t, i18n } = useTranslation()
  const route = usePathRoute(path)
  const { progress, visit, complete } = useProgress()
  const { theme, toggle } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState('')

  const lesson = route.lesson === null ? undefined : lessons[route.lesson - 1]
  const isHome = route.lesson === null

  useEffect(() => {
    if (lesson) visit(lesson.number)
    window.scrollTo(0, 0)
  }, [lesson, visit])

  useEffect(() => {
    document.title = lesson ? `${t(`lessons.${lesson.id}.title`)} · ${t('app.title')}` : `${t('home.title')} · ${t('app.title')}`
  }, [lesson, t])

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', menuOpen)
    return () => document.documentElement.classList.remove('menu-open')
  }, [menuOpen])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const q = query.trim().toLowerCase()
  const visible = useMemo(
    () => lessons.filter((l) => !q || `${t(`lessons.${l.id}.title`)} ${t(`lessons.${l.id}.body`)}`.toLowerCase().includes(q)),
    // i18n.language is a dependency so results follow the chosen language
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [q, t, i18n.language],
  )

  const next = lesson ? lessons[lesson.number] : undefined
  const chapterNumber = lesson ? chapters.findIndex((c) => c.id === lesson.chapterId) + 1 : 0
  const done = progress.completed.length

  return (
    <>
      <header className="topbar">
        <button className="btn" onClick={() => setMenuOpen(true)} aria-expanded={menuOpen} aria-controls="lesson-drawer">
          <span aria-hidden="true">☰</span> <span className="topbar__menu-text">{t('nav.lessons')}</span>
        </button>
        <h1 className="brand">
          <a href={HOME_HREF} className="brand__link"><Logo /> <span className="brand__text">{t('app.title')}</span></a> <small>{t('app.badge')}</small>
        </h1>
        <label className="lang">
          <span className="sr-only">{t('lang.label')}</span>
          <select value={i18n.language} onChange={(e) => setLanguage(e.target.value)}>
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>{l.name}</option>
            ))}
          </select>
        </label>
        <a className="btn btn--icon" href={__REPO_URL__} aria-label={t('nav.github')} title={t('nav.github')}>
          <GitHubMark />
        </a>
        <button className="btn btn--icon" onClick={toggle} aria-label={theme === 'dark' ? t('theme.toLight') : t('theme.toDark')}>
          <span aria-hidden="true" data-spin key={theme}>{theme === 'dark' ? '☀' : '☾'}</span>
        </button>
      </header>

      <div className="drawer-backdrop" data-open={menuOpen} onClick={() => setMenuOpen(false)} />
      <nav id="lesson-drawer" className="drawer" data-open={menuOpen} inert={!menuOpen} aria-label={t('nav.lessons')}>
        <div className="drawer__head">
          <span>{t('nav.lessons')}</span>
          <button className="btn btn--icon" onClick={() => setMenuOpen(false)} aria-label={t('nav.close')}>✕</button>
        </div>
        <div className="drawer__progress">
          <div className="bar-track"><div className="bar-fill" style={{ width: `${Math.round((done / lessons.length) * 100)}%` }} /></div>
          <span className="eyebrow">{t('home.progress', { done, total: lessons.length })}</span>
        </div>
        <a className="btn drawer__home" href={HOME_HREF} onClick={() => setMenuOpen(false)}>{t('nav.overview')}</a>
        <input className="search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('nav.search')} aria-label={t('nav.search')} />
        {chapters.map((c, ci) => {
          const list = visible.filter((l) => l.chapterId === c.id)
          if (list.length === 0) return null
          return (
            <div className="chapter" key={c.id}>
              <h3 className="eyebrow">{t('nav.chapterLabel', { n: String(ci + 1).padStart(2, '0'), title: t(`chapters.${c.id}.title`) })}</h3>
              <ul className="lesson-list">
                {list.map((l) => (
                  <li key={l.id}>
                    <a className="lesson-link" href={lessonHref(l.number)} onClick={() => setMenuOpen(false)} aria-current={lesson?.id === l.id ? 'page' : undefined}>
                      <span className="lesson-link__num">{l.number}</span>
                      <span>{t(`lessons.${l.id}.title`)}</span>
                      {progress.completed.includes(l.number) && <span className="lesson-link__done" role="img" aria-label={t('nav.done')}>✓</span>}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
        {visible.length === 0 && <p className="drawer__empty">{t('nav.noResults')}</p>}
      </nav>

      <main className="page">
        {isHome ? (
          <Home progress={progress} />
        ) : lesson ? (
          <StoryLesson
            key={lesson.id}
            lesson={lesson}
            total={lessons.length}
            chapterNumber={chapterNumber}
            next={next ? { href: lessonHref(next.number), id: next.id } : null}
            complete={complete}
          />
        ) : (
          <p>
            {t('lesson.notFound')} <a href={HOME_HREF}>{t('lesson.goHome')}</a>
          </p>
        )}
      </main>

      <footer className="site-footer">
        <span className="site-footer__note">{t('footer.openSource')}</span>
        <a href={`${__REPO_URL__}/blob/main/LICENSE`} rel="license">{t('footer.license')}</a>
        <a href={__REPO_URL__}>{t('footer.source')}</a>
        <a href={PRIVACY_URL}>{t('footer.privacy')}</a>
      </footer>
    </>
  )
}
