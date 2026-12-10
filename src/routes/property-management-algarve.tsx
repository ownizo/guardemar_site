import { createFileRoute } from '@tanstack/react-router'
import { ArticleView, pageSchema } from '@/components/marketing/pages'
import { articleFor } from '@/i18n'
import { localizedHead } from '@/lib/seo'
export const Route = createFileRoute('/property-management-algarve')({
  head: () => { const article = articleFor('en', 'property'); return localizedHead('en', article.metaTitle, article.metaDescription, '/property-management-algarve/') },
  component: () => <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema('en', 'property')) }} /><ArticleView locale="en" page="property" /></>,
})
