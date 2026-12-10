import { createFileRoute } from '@tanstack/react-router'
import { ArticleView, pageSchema } from '@/components/marketing/pages'
import { articleFor } from '@/i18n'
import { localizedHead } from '@/lib/seo'

export const Route = createFileRoute('/about/')({
  head: () => { const article = articleFor('en', 'about'); return localizedHead('en', article.metaTitle, article.metaDescription, '/about/') },
  component: () => <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema('en', 'about')) }} /><ArticleView locale="en" page="about" /></>,
})
