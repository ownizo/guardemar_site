import { createFileRoute } from '@tanstack/react-router'

import { StandardPageView } from '@/components/standard-page'
import { pageHead } from '@/lib/seo'

export const Route = createFileRoute('/ai-assistants')({
  head: () => pageHead({
    title: 'Guardemar for AI Assistants (MCP) | Guardemar',
    description: 'Connect an AI assistant to Guardemar’s MCP server for property management, Alojamento Local and renovation proposals, owner reports and guest stay links.',
    path: '/ai-assistants/',
  }),
  component: () => <StandardPageView pageKey="ai-assistants" />,
})
