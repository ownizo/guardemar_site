import { createFileRoute } from '@tanstack/react-router'
import { ArticleView, pageSchema } from '@/components/marketing/pages'
import { articleFor } from '@/i18n'
import { localizedHead } from '@/lib/seo'
export const Route = createFileRoute('/services')({
  head: () => { const article = articleFor('en', 'services'); return localizedHead('en', article.metaTitle, article.metaDescription, '/services/') },
  component: () => <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema('en', 'services')) }} /><ArticleView locale="en" page="services" /></>,
})
