import { createFileRoute } from '@tanstack/react-router'
import { ArticleView, pageSchema } from '@/components/marketing/pages'
import { articleFor } from '@/i18n'
import { localizedHead } from '@/lib/seo'
export const Route = createFileRoute('/plans')({
  head: () => { const article = articleFor('en', 'plans'); return localizedHead('en', article.metaTitle, article.metaDescription, '/plans/') },
  component: () => <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema('en', 'plans')) }} /><ArticleView locale="en" page="plans" /></>,
})
