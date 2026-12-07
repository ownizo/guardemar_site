import { createFileRoute } from '@tanstack/react-router'

import { StandardPageView } from '@/components/standard-page'
import { pageHead } from '@/lib/seo'

export const Route = createFileRoute('/ai-assistants')({
  head: () => pageHead({
    title: 'Guardemar for AI Assistants (MCP) | Guardemar',
    description: 'Connect Claude, ChatGPT or another AI assistant to Guardemar through our MCP server: services, proposals, customer reports and guest support.',
    path: '/ai-assistants/',
  }),
  component: () => <StandardPageView pageKey="ai-assistants" />,
})
