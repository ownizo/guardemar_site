import { createFileRoute } from '@tanstack/react-router'
import { ArticleView, pageSchema } from '@/components/marketing/pages'
import { articleFor } from '@/i18n'
import { localizedHead } from '@/lib/seo'
export const Route = createFileRoute('/storm-property-checks-algarve')({
  head: () => { const article = articleFor('en', 'storm'); return localizedHead('en', article.metaTitle, article.metaDescription, '/storm-property-checks-algarve/') },
  component: () => <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema('en', 'storm')) }} /><ArticleView locale="en" page="storm" /></>,
})
