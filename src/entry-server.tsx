/**
 * Build-time only (vite build --ssr): renders each route to HTML with React's own prerender API.
 * scripts/prerender.mjs imports this file and writes one index.html per route.
 */
import { prerender } from 'react-dom/static'
import i18n from './i18n'
import { App } from './app/App'
import { lessons } from './lessons'
import { lessonHref } from './app/router'

export interface PageMeta {
  path: string
  title: string
  description: string
  heading: string
  lessonNumber: number | null
}

const MAX_DESCRIPTION = 158

function shorten(text: string): string {
  const flat = text.replace(/\s+/g, ' ').trim()
  if (flat.length <= MAX_DESCRIPTION) return flat
  const cut = flat.slice(0, MAX_DESCRIPTION - 1)
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`
}

/** Every page that gets its own HTML file, with English metadata for search engines. */
export async function pages(): Promise<PageMeta[]> {
  await i18n.changeLanguage('en')
  const t = i18n.t.bind(i18n)
  const course = t('app.title')
  const home: PageMeta = {
    path: '/',
    title: `${t('home.title')}: Interactive ${course} Course | VisualizedAlgorithms`,
    description: shorten(t('home.sub')),
    heading: t('home.title'),
    lessonNumber: null,
  }
  return [
    home,
    ...lessons.map((l) => ({
      path: lessonHref(l.number),
      title: `${t(`lessons.${l.id}.title`)}: ${course} Lesson ${l.number} | VisualizedAlgorithms`,
      description: shorten(`${t(`lessons.${l.id}.body`)} ${t(`lessons.${l.id}.notice`)}`),
      heading: t(`lessons.${l.id}.title`),
      lessonNumber: l.number,
    })),
  ]
}

export async function courseInfo(): Promise<{ name: string; description: string }> {
  await i18n.changeLanguage('en')
  return { name: `${i18n.t('home.title')} (${i18n.t('app.title')})`, description: i18n.t('home.sub') }
}

export async function render(path: string): Promise<string> {
  await i18n.changeLanguage('en')
  const { prelude } = await prerender(<App path={path} />)
  return new Response(prelude).text()
}
