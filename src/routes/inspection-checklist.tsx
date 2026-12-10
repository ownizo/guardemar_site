import { createFileRoute } from '@tanstack/react-router'
import { ArticleView, pageSchema } from '@/components/marketing/pages'
import { articleFor } from '@/i18n'
import { localizedHead } from '@/lib/seo'
export const Route = createFileRoute('/inspection-checklist')({
  head: () => { const article = articleFor('en', 'checklist'); return localizedHead('en', article.metaTitle, article.metaDescription, '/inspection-checklist/') },
  component: () => <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema('en', 'checklist')) }} /><ArticleView locale="en" page="checklist" /></>,
})
