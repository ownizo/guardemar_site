import { createFileRoute } from '@tanstack/react-router'
import { listedPosts as allPosts } from '@/lib/posts'
import { buildSitemap } from '@/lib/sitemap-document'

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: () => new Response(buildSitemap(allPosts), { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } }),
    },
  },
})
