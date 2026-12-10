import { createMiddleware, createStart } from '@tanstack/react-start'

import { areas } from './config/site.ts'
import { listedPosts } from './lib/posts.ts'
import { publicRedirect } from './lib/public-redirects.ts'
import { canonicalTrailingSlashPath } from './lib/trailing-slash.ts'

const publicPathContext = {
  areaSlugs: new Set(Object.keys(areas)),
  blogSlugs: new Set(listedPosts.map((post) => post.slug)),
  blogCategories: new Set(listedPosts.flatMap((post) => post.categories.map((category) => category.toLowerCase().replaceAll(' ', '-')))),
}

const trailingSlashRedirect = createMiddleware({ type: 'request' }).server(({ request, next }) => {
  if (request.method === 'GET' || request.method === 'HEAD') {
    const url = new URL(request.url)
    const redirected = publicRedirect(url.pathname)
    if (redirected) return new Response(null, { status: 301, headers: { Location: `${redirected}${url.search}` } })
    const target = canonicalTrailingSlashPath(url.pathname, publicPathContext)
    if (target) return new Response(null, { status: 301, headers: { Location: `${target}${url.search}` } })
  }
  return next()
})

export const startInstance = createStart(() => ({ requestMiddleware: [trailingSlashRedirect] }))
