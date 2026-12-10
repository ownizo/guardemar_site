import { createFileRoute } from '@tanstack/react-router'
import { ArticleView, pageSchema } from '@/components/marketing/pages'
import { articleFor } from '@/i18n'
import { localizedHead } from '@/lib/seo'
export const Route = createFileRoute('/booking-management')({
  head: () => { const article = articleFor('en', 'booking'); return localizedHead('en', article.metaTitle, article.metaDescription, '/booking-management/') },
  component: () => <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema('en', 'booking')) }} /><ArticleView locale="en" page="booking" /></>,
})
