import { createFileRoute } from '@tanstack/react-router'
import { ArticleView, pageSchema } from '@/components/marketing/pages'
import { articleFor } from '@/i18n'
import { localizedHead } from '@/lib/seo'
export const Route = createFileRoute('/for-agents')({
  head: () => { const article = articleFor('en', 'agents'); return localizedHead('en', article.metaTitle, article.metaDescription, '/for-agents/') },
  component: () => <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema('en', 'agents')) }} /><ArticleView locale="en" page="agents" /></>,
})
