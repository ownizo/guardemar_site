import { allPosts } from 'content-collections'

import { redirectedBlogSlugs } from './public-redirects.ts'

// Selected articles about stand-alone watch, vehicle checks and insurance are
// archived rather than deleted. Existing links remain readable with noindex.
import { archivedEditorialSlugs } from './editorial-policy.ts'
export { archivedEditorialSlugs } from './editorial-policy.ts'

export function isListedPost(post: { slug: string; noindex?: boolean }) {
  return !post.noindex && !redirectedBlogSlugs.has(post.slug) && !archivedEditorialSlugs.has(post.slug)
}
export const listedPosts = allPosts.filter(isListedPost)
