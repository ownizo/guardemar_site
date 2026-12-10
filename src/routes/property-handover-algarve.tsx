import { createFileRoute } from '@tanstack/react-router'
import { ArticleView, pageSchema } from '@/components/marketing/pages'
import { articleFor } from '@/i18n'
import { localizedHead } from '@/lib/seo'
export const Route = createFileRoute('/property-handover-algarve')({
  head: () => { const article = articleFor('en', 'handover'); return localizedHead('en', article.metaTitle, article.metaDescription, '/property-handover-algarve/') },
  component: () => <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema('en', 'handover')) }} /><ArticleView locale="en" page="handover" /></>,
})
