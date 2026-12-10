import { createFileRoute } from '@tanstack/react-router'
import { HomeView } from '@/components/marketing/pages'
import { catalogue } from '@/i18n'
import { localizedHead } from '@/lib/seo'
export const Route = createFileRoute('/')({
  head: () => { const home = catalogue('en').home; return localizedHead('en', home.metaTitle, home.metaDescription, '/') },
  component: () => <HomeView locale="en" />,
})
