import { createFileRoute } from '@tanstack/react-router'
import { ArticleView, pageSchema } from '@/components/marketing/pages'
import { articleFor } from '@/i18n'
import { localizedHead } from '@/lib/seo'
export const Route = createFileRoute('/hosting')({
  head: () => { const article = articleFor('en', 'hosting'); return localizedHead('en', article.metaTitle, article.metaDescription, '/hosting/') },
  component: () => <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema('en', 'hosting')) }} /><ArticleView locale="en" page="hosting" /></>,
})
