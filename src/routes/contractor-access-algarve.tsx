import { createFileRoute } from '@tanstack/react-router'
import { ArticleView, pageSchema } from '@/components/marketing/pages'
import { articleFor } from '@/i18n'
import { localizedHead } from '@/lib/seo'
export const Route = createFileRoute('/contractor-access-algarve')({
  head: () => { const article = articleFor('en', 'contractor'); return localizedHead('en', article.metaTitle, article.metaDescription, '/contractor-access-algarve/') },
  component: () => <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema('en', 'contractor')) }} /><ArticleView locale="en" page="contractor" /></>,
})
