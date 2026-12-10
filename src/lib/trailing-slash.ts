// Public pages are canonical with a trailing slash (canonical tags, sitemap,
// internal links). Requests without it get a permanent redirect when the page
// exists. Unknown addresses are not redirected: the router returns 404 directly.
// Private areas, API calls, server functions and static files are left untouched.
import { isKnownPublicPath, type PublicPathContext } from './public-paths.ts'
import { publicRedirect } from './public-redirects.ts'

const privatePrefixes = ['/portal', '/admin', '/auth', '/reset-password', '/i', '/api', '/_', '/.netlify', '/oauth']

export function canonicalTrailingSlashPath(pathname: string, context?: PublicPathContext): string | null {
  if (pathname === '/' || pathname.endsWith('/')) return null
  if (/\.[a-z0-9]+$/i.test(pathname)) return null
  if (privatePrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`) || (prefix.endsWith('_') && pathname.startsWith(prefix)))) return null
  if (publicRedirect(pathname)) return null
  if (context && !isKnownPublicPath(pathname, context)) return null
  return `${pathname}/`
}
