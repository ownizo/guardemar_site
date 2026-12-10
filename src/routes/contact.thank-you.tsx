import { createFileRoute } from '@tanstack/react-router'
import { ArticleView, pageSchema } from '@/components/marketing/pages'
import { articleFor } from '@/i18n'
import { localizedHead } from '@/lib/seo'
export const Route = createFileRoute('/contact/thank-you')({
  head: () => { const article = articleFor('en', 'thanks'); return localizedHead('en', article.metaTitle, article.metaDescription, '/contact/thank-you/') },
  component: () => <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema('en', 'thanks')) }} /><ArticleView locale="en" page="thanks" /></>,
})
