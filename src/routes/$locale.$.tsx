import { createFileRoute, notFound } from '@tanstack/react-router'

import { AreaView, ArticleView, pageSchema } from '@/components/marketing/pages'
import { areas } from '@/config/site'
import { articleFor, catalogue, fillArea, pagePaths, type PageKey } from '@/i18n'
import { isLocale, type Locale } from '@/lib/i18n'
import { localizedHead } from '@/lib/seo'

const pages: Record<string, PageKey> = {
  'property-management-algarve': 'property',
  hosting: 'hosting',
  'renovations-interiors-algarve': 'renovations',
  'booking-management': 'booking',
  plans: 'plans',
  services: 'services',
  'how-it-works': 'how',
  areas: 'areas',
  about: 'about',
  'about/hugo-goncalves': 'hugo',
  contact: 'contact',
  'contact/thank-you': 'thanks',
  'for-agents': 'agents',
  'inspection-checklist': 'checklist',
  'property-handover-algarve': 'handover',
  'arrival-preparation-algarve': 'arrival',
  'storm-property-checks-algarve': 'storm',
  'contractor-access-algarve': 'contractor',
}

export const Route = createFileRoute('/$locale/$')({
  loader: ({ params }) => {
    if (!isLocale(params.locale) || params.locale === 'en') throw notFound()
    const splat = (params._splat ?? '').replace(/\/$/, '')
    if (splat.startsWith('areas/') && splat !== 'areas') {
      const slug = splat.slice('areas/'.length)
      if (!(slug in areas)) throw notFound()
      return { kind: 'area' as const, locale: params.locale as Locale, slug }
    }
    const page = pages[splat]
    if (!page) throw notFound()
    return { kind: 'page' as const, locale: params.locale as Locale, page }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}
    if (loaderData.kind === 'area') {
      const area = areas[loaderData.slug as keyof typeof areas]
      const template = catalogue(loaderData.locale).areaPage
      return localizedHead(loaderData.locale, fillArea(template.metaTitle, area.name), fillArea(template.metaDescription, area.name), `/areas/${loaderData.slug}/`)
    }
    const article = articleFor(loaderData.locale, loaderData.page)
    return localizedHead(loaderData.locale, article.metaTitle, article.metaDescription, pagePaths[loaderData.page])
  },
  component: function LocalizedPage() {
    const data = Route.useLoaderData()
    if (data.kind === 'area') return <AreaView locale={data.locale} slug={data.slug} />
    return <>{data.page === 'renovations' && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema(data.locale, data.page)) }} />}<ArticleView locale={data.locale} page={data.page} /></>
  },
})
