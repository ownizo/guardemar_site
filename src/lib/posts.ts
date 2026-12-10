import { allPosts } from 'content-collections'

import { redirectedBlogSlugs } from './public-redirects.ts'

// Articles kept online for existing links but excluded from the index,
// category pages, related articles and the sitemap (marked noindex).
// Home-watch essays are redirected and are not listed.
export const listedPosts = allPosts.filter((post) => !post.noindex && !redirectedBlogSlugs.has(post.slug))
