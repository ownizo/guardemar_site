// Public pages that exist. A slashless request is redirected only when the
// slashed form is one of these. Anything else is left for the router to 404,
// so unknown addresses do not 301 and then 404.
import { redirectedBlogSlugs } from './public-redirects.ts'

export const locales = ['pt', 'fr', 'de'] as const

export const translatedSlugs = [
  'property-management-algarve',
  'hosting',
  'renovations-interiors-algarve',
  'booking-management',
  'plans',
  'services',
  'how-it-works',
  'areas',
  'about',
  'about/hugo-goncalves',
  'contact',
  'contact/thank-you',
  'for-agents',
  'inspection-checklist',
  'property-handover-algarve',
  'arrival-preparation-algarve',
  'storm-property-checks-algarve',
  'contractor-access-algarve',
] as const

const staticEnglish = new Set<string>([
  '',
  'property-management-algarve',
  'hosting',
  'renovations-interiors-algarve',
  'booking-management',
  'plans',
  'services',
  'how-it-works',
  'inspection-checklist',
  'areas',
  'for-agents',
  'ai-assistants',
  'about',
  'about/hugo-goncalves',
  'contact',
  'contact/property-assessment',
  'contact/thank-you',
  'blog',
  'privacy-policy',
  'cookie-policy',
  'terms',
  'property-handover-algarve',
  'arrival-preparation-algarve',
  'storm-property-checks-algarve',
  'contractor-access-algarve',
  'sitemap.xml',
  'llms.txt',
])

export type PublicPathContext = {
  areaSlugs: ReadonlySet<string>
  blogSlugs: ReadonlySet<string>
  blogCategories: ReadonlySet<string>
}

export function barePath(pathname: string) {
  if (pathname.length > 1 && pathname.endsWith('/')) return pathname.slice(0, -1)
  return pathname
}

function englishKnown(slug: string, context: PublicPathContext) {
  if (staticEnglish.has(slug)) return true
  if (slug.startsWith('areas/')) return context.areaSlugs.has(slug.slice('areas/'.length))
  if (slug.startsWith('blog/category/')) return context.blogCategories.has(slug.slice('blog/category/'.length))
  if (slug.startsWith('blog/')) {
    const post = slug.slice('blog/'.length)
    return context.blogSlugs.has(post) && !redirectedBlogSlugs.has(post)
  }
  return false
}

export function isKnownPublicPath(pathname: string, context: PublicPathContext) {
  const slug = barePath(pathname).replace(/^\//, '')
  const locale = locales.find((code) => slug === code || slug.startsWith(`${code}/`))
  if (locale) {
    const rest = slug === locale ? '' : slug.slice(locale.length + 1)
    if (rest === '' || (translatedSlugs as readonly string[]).includes(rest)) return true
    if (rest.startsWith('areas/')) return context.areaSlugs.has(rest.slice('areas/'.length))
    return false
  }
  return englishKnown(slug, context)
}
