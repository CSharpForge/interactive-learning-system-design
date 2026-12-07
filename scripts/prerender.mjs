// Runs after `vite build` and `vite build --ssr`: writes one prerendered HTML file per route into
// dist/ (dist/index.html, dist/lessons/<n>/index.html, dist/404.html) with its own title,
// description, canonical link, Open Graph tags and JSON-LD, plus dist/sitemap.xml and dist/robots.txt.
// The JSON-LD is a data block (type application/ld+json), which the CSP's script-src does not govern.
import { existsSync } from 'node:fs'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const pkg = JSON.parse(await readFile('package.json', 'utf8'))
const SITE = (process.env.SITE_URL ?? `https://${pkg.name}.visualizedalgorithms.org`).replace(/\/$/, '')
const MAIN_SITE = 'https://visualizedalgorithms.org/'
const TODAY = new Date().toISOString().slice(0, 10)

const ssr = await import(pathToFileURL(join('dist-ssr', 'entry-server.js')).href)
const template = await readFile(join('dist', 'index.html'), 'utf8')
if (!template.includes('<div id="root"></div>') || !/<title>[^<]*<\/title>/.test(template)) {
  throw new Error('dist/index.html is missing <div id="root"></div> or <title>')
}
const hasImage = existsSync(join('dist', 'og-image.png'))

const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const text = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
// Keep "</script>" and friends out of the data block.
const jsonLd = (data) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`

const pages = await ssr.pages()
const course = await ssr.courseInfo()
const courseUrl = `${SITE}/`
const provider = { '@type': 'Organization', name: 'VisualizedAlgorithms', url: MAIN_SITE }

function structuredData(page) {
  if (page.lessonNumber === null) {
    return [
      jsonLd({
        '@context': 'https://schema.org',
        '@type': 'Course',
        name: course.name,
        description: course.description,
        url: courseUrl,
        provider,
        inLanguage: ['en', 'ar'],
        isAccessibleForFree: true,
        hasPart: pages
          .filter((p) => p.lessonNumber !== null)
          .map((p) => ({ '@type': 'LearningResource', name: p.heading, url: `${SITE}${p.path}`, position: p.lessonNumber })),
      }),
    ]
  }
  return [
    jsonLd({
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: page.heading,
      description: page.description,
      url: `${SITE}${page.path}`,
      learningResourceType: 'Interactive lesson',
      position: page.lessonNumber,
      inLanguage: ['en', 'ar'],
      isAccessibleForFree: true,
      provider,
      isPartOf: { '@type': 'Course', name: course.name, url: courseUrl },
    }),
    jsonLd({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: course.name, item: courseUrl },
        { '@type': 'ListItem', position: 2, name: page.heading, item: `${SITE}${page.path}` },
      ],
    }),
  ]
}

function head(page, { noindex = false } = {}) {
  const url = `${SITE}${page.path}`
  const tags = [
    `<title>${text(page.title)}</title>`,
    `<meta name="description" content="${attr(page.description)}" />`,
    noindex ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${attr(url)}" />`,
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="VisualizedAlgorithms" />',
    `<meta property="og:title" content="${attr(page.title)}" />`,
    `<meta property="og:description" content="${attr(page.description)}" />`,
    `<meta property="og:url" content="${attr(url)}" />`,
    '<meta property="og:locale" content="en_US" />',
    `<meta name="twitter:card" content="${hasImage ? 'summary_large_image' : 'summary'}" />`,
  ]
  if (hasImage) {
    tags.push(
      `<meta property="og:image" content="${SITE}/og-image.png" />`,
      '<meta property="og:image:width" content="1200" />',
      '<meta property="og:image:height" content="630" />',
    )
  }
  if (!noindex) tags.push(...structuredData(page))
  return tags.join('\n    ')
}

// React writes style props as style="" attributes; the CSP (style-src 'self') blocks those in served
// HTML. They only size things in the pre-JavaScript snapshot, so drop them; the live render sets
// the same styles through the CSSOM, which the CSP allows.
const withoutInlineStyles = (html) => html.replace(/ style="[^"]*"/g, '')

async function write(file, page, options) {
  const body = withoutInlineStyles(await ssr.render(page.path))
  const html = template
    .replace(/<title>[^<]*<\/title>/, () => head(page, options))
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`)
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, html)
}

for (const page of pages) {
  await write(join('dist', page.path, 'index.html'), page)
}
await write(join('dist', '404.html'), {
  path: '/lessons/0/',
  title: `Page not found | ${course.name}`,
  description: course.description,
  heading: '',
  lessonNumber: null,
}, { noindex: true })

const urls = pages.map((p) => `  <url><loc>${SITE}${p.path}</loc><lastmod>${TODAY}</lastmod></url>`)
await writeFile(
  join('dist', 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
)
await writeFile(join('dist', 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
await rm('dist-ssr', { recursive: true, force: true })
console.log(`prerendered ${pages.length} pages + 404 for ${SITE}`)
