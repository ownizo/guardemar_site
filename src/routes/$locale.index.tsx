import { createFileRoute, notFound } from '@tanstack/react-router'

import { HomeView } from '@/components/marketing/pages'
import { catalogue } from '@/i18n'
import { isLocale, type Locale } from '@/lib/i18n'
import { localizedHead } from '@/lib/seo'

export const Route = createFileRoute('/$locale/')({
  loader: ({ params }) => {
    if (!isLocale(params.locale) || params.locale === 'en') throw notFound()
    return { locale: params.locale as Locale }
  },
  head: ({ loaderData }) => {
    const locale = loaderData?.locale ?? 'pt'
    const home = catalogue(locale).home
    return localizedHead(locale, home.metaTitle, home.metaDescription, '/')
  },
  component: () => <HomeView locale={Route.useLoaderData().locale} />,
})
