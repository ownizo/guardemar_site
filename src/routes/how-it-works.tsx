import { createFileRoute } from '@tanstack/react-router'
import { ArticleView, pageSchema } from '@/components/marketing/pages'
import { articleFor } from '@/i18n'
import { localizedHead } from '@/lib/seo'
export const Route = createFileRoute('/how-it-works')({
  head: () => { const article = articleFor('en', 'how'); return localizedHead('en', article.metaTitle, article.metaDescription, '/how-it-works/') },
  component: () => <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema('en', 'how')) }} /><ArticleView locale="en" page="how" /></>,
})
