import { createFileRoute } from '@tanstack/react-router'

import { ArticleView } from '@/components/marketing/pages'
import { founder } from '@/config/site'
import { articleFor } from '@/i18n'
import { localizedHead } from '@/lib/seo'

export const Route = createFileRoute('/about/hugo-goncalves')({
  head: () => {
    const article = articleFor('en', 'hugo')
    return localizedHead('en', article.metaTitle, article.metaDescription, '/about/hugo-goncalves/')
  },
  component: () => <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(founder.schema) }} /><ArticleView locale="en" page="hugo" /></>,
})
