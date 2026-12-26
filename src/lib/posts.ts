import { allPosts } from 'content-collections'

import { redirectedBlogSlugs } from './public-redirects.ts'

export function isListedPost(post: { slug: string; noindex?: boolean }) {
  return !post.noindex && !redirectedBlogSlugs.has(post.slug)
}
export const listedPosts = allPosts.filter(isListedPost)
