import { areas } from '../config/site.ts'
import { alternatesFor, hasTranslation, localePath, type Locale } from './i18n.ts'

const siteUrl = 'https://guardemar.com'
const pagesLastReviewed = '2026-12-10'
// Pages with a material content change after the repositioning.
const updatedPages: Record<string, string> = { '/about/': '2026-12-22', '/renovations-interiors-algarve/': '2026-12-22' }
const repositionedPages = new Set(['/', '/property-management-algarve/', '/renovations-interiors-algarve/', '/hosting/', '/how-it-works/', '/for-agents/', '/ai-assistants/'])

export const staticPages = [
  '/',
  '/property-management-algarve/',
  '/hosting/',
  '/renovations-interiors-algarve/',
  '/how-it-works/',
  '/areas/',
  '/for-agents/',
  '/ai-assistants/',
  '/about/',
  '/about/hugo-goncalves/',
  '/contact/',
  '/blog/',
  '/privacy-policy/',
  '/cookie-policy/',
  '/terms/',
]

const escapeXml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function englishOf(path: string) {
  const stripped = path.replace(/^\/(pt|fr|de)(?=\/)/, '')
  return stripped.startsWith('/') ? stripped : `/${stripped}`
}

function urlEntry(path: string, lastmod: string) {
  const english = englishOf(path)
  const alternates = hasTranslation(english)
    ? alternatesFor(english).map(({ hrefLang, path: alternate }) => `    <xhtml:link rel="alternate" hreflang="${hrefLang}" href="${escapeXml(`${siteUrl}${alternate}`)}" />`).join('\n')
    : ''
  return `  <url><loc>${escapeXml(`${siteUrl}${path}`)}</loc><lastmod>${lastmod}</lastmod>\n${alternates}</url>`
}

export function buildSitemap(posts: Array<{ slug: string; date: string; updated?: string }>) {
  const latestPost = posts.map((post) => post.updated ?? post.date).sort().at(-1) ?? pagesLastReviewed
  const english = [
    ...staticPages.map((path) => ({ path, lastmod: path === '/blog/' ? latestPost : updatedPages[path] ? updatedPages[path] : repositionedPages.has(path) ? '2026-12-21' : pagesLastReviewed })),
    ...Object.keys(areas).map((slug) => ({ path: `/areas/${slug}/`, lastmod: '2026-12-22' })),
    ...posts.map((post) => ({ path: `/blog/${post.slug}/`, lastmod: post.updated ?? post.date })),
  ]
  const localized = english
    .filter(({ path }) => hasTranslation(path))
    .flatMap(({ path, lastmod }) => (['pt', 'fr', 'de'] as Locale[]).map((locale) => ({ path: localePath(locale, path), lastmod })))
  const urls = [...english, ...localized].map(({ path, lastmod }) => urlEntry(path, lastmod)).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`
}
