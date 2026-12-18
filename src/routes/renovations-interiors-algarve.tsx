import { createFileRoute } from '@tanstack/react-router'
import { ArticleView, pageSchema } from '@/components/marketing/pages'
import { articleFor } from '@/i18n'
import { localizedHead } from '@/lib/seo'
export const Route = createFileRoute('/renovations-interiors-algarve')({
  head: () => { const article = articleFor('en', 'renovations'); return localizedHead('en', article.metaTitle, article.metaDescription, '/renovations-interiors-algarve/') },
  component: () => <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema('en', 'renovations')) }} /><ArticleView locale="en" page="renovations" /></>,
})
