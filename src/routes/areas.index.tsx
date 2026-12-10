import { createFileRoute } from '@tanstack/react-router'

import { ArticleView } from '@/components/marketing/pages'
import { articleFor } from '@/i18n'
import { localizedHead } from '@/lib/seo'

export const Route = createFileRoute('/areas/')({
  head: () => {
    const article = articleFor('en', 'areas')
    return localizedHead('en', article.metaTitle, article.metaDescription, '/areas/')
  },
  component: () => <ArticleView locale="en" page="areas" />,
})
