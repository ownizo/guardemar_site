import { createFileRoute, notFound } from '@tanstack/react-router'

import { AreaView } from '@/components/marketing/pages'
import { areas } from '@/config/site'
import { catalogue, fillArea } from '@/i18n'
import { localizedHead } from '@/lib/seo'

export const Route = createFileRoute('/areas/$area')({
  loader: ({ params }) => {
    const area = areas[params.area as keyof typeof areas]
    if (!area) throw notFound()
    return { slug: params.area, name: area.name }
  },
  head: ({ loaderData }) => {
    const template = catalogue('en').areaPage
    const name = loaderData?.name ?? ''
    return localizedHead('en', fillArea(template.metaTitle, name), fillArea(template.metaDescription, name), `/areas/${loaderData?.slug}/`)
  },
  component: () => <AreaView locale="en" slug={Route.useLoaderData().slug} />,
})
