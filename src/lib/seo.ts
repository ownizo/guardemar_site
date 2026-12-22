import { alternatesFor, localeMeta, localePath, type Locale } from './i18n.ts'

const siteUrl = 'https://guardemar.com'
const defaultImage = `${siteUrl}/guardemar-social.png`

type PageHeadOptions = {
  title: string
  description: string
  path: string
  image?: string
  type?: 'website' | 'article'
  noindex?: boolean
  canonicalPath?: string
  alternates?: Array<{ hrefLang: string; path: string }>
  ogLocale?: string
}

export function pageHead({ title, description, path, image = defaultImage, type = 'website', noindex = false, canonicalPath, alternates = [], ogLocale = 'en_GB' }: PageHeadOptions) {
  const canonical = `${siteUrl}${canonicalPath ?? path}`
  const imageUrl = image.startsWith('http') ? image : `${siteUrl}${image}`

  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { name: 'robots', content: noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large' },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: canonical },
      { property: 'og:type', content: type },
      { property: 'og:image', content: imageUrl },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:locale', content: ogLocale },
      { property: 'og:image:alt', content: 'GUARDEMAR villas in the Western Algarve' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: imageUrl },
    ],
    links: [
      { rel: 'canonical', href: canonical },
      ...alternates.map(({ hrefLang, path: alternatePath }) => ({ rel: 'alternate', hrefLang, href: `${siteUrl}${alternatePath}` })),
    ],
  }
}

const supportPaths = new Set(["/plans/","/services/","/booking-management/","/property-handover-algarve/","/arrival-preparation-algarve/","/storm-property-checks-algarve/","/contractor-access-algarve/","/inspection-checklist/"])
export function localizedHead(locale: Locale, title: string, description: string, englishPath: string) {
  return pageHead({
    title,
    description,
    path: localePath(locale, englishPath),
    noindex: supportPaths.has(englishPath),
    alternates: supportPaths.has(englishPath) ? [] : alternatesFor(englishPath),
    ogLocale: localeMeta[locale].ogLocale,
  })
}
