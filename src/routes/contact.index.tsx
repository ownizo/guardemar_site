import { createFileRoute } from '@tanstack/react-router'
import { ArticleView, pageSchema } from '@/components/marketing/pages'
import { articleFor } from '@/i18n'
import { localizedHead } from '@/lib/seo'

export const Route = createFileRoute('/contact/')({
  head: () => { const article = articleFor('en', 'contact'); return localizedHead('en', article.metaTitle, article.metaDescription, '/contact/') },
  component: () => <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema('en', 'contact')) }} /><ArticleView locale="en" page="contact" /></>,
})
