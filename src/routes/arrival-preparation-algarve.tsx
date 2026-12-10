import { createFileRoute } from '@tanstack/react-router'
import { ArticleView, pageSchema } from '@/components/marketing/pages'
import { articleFor } from '@/i18n'
import { localizedHead } from '@/lib/seo'
export const Route = createFileRoute('/arrival-preparation-algarve')({
  head: () => { const article = articleFor('en', 'arrival'); return localizedHead('en', article.metaTitle, article.metaDescription, '/arrival-preparation-algarve/') },
  component: () => <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema('en', 'arrival')) }} /><ArticleView locale="en" page="arrival" /></>,
})
