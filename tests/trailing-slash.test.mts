import assert from 'node:assert/strict'
import test from 'node:test'

import { canonicalTrailingSlashPath } from '../src/lib/trailing-slash.ts'
import { publicRedirect } from '../src/lib/public-redirects.ts'

const context = {
  areaSlugs: new Set(['praia-da-luz']),
  blogSlugs: new Set(['humidity-mould-algarve-holiday-homes']),
  blogCategories: new Set(['maintenance']),
}

test('public pages without a trailing slash redirect to the canonical form', () => {
  assert.equal(canonicalTrailingSlashPath('/hosting', context), '/hosting/')
  assert.equal(canonicalTrailingSlashPath('/blog/humidity-mould-algarve-holiday-homes', context), '/blog/humidity-mould-algarve-holiday-homes/')
  assert.equal(canonicalTrailingSlashPath('/areas/praia-da-luz', context), '/areas/praia-da-luz/')
})

test('unknown slashless addresses are not redirected before the 404', () => {
  assert.equal(canonicalTrailingSlashPath('/not-a-real-page', context), null)
  assert.equal(canonicalTrailingSlashPath('/blog/this-article-does-not-exist', context), null)
})

test('retired home-watch addresses redirect straight to the new page', () => {
  assert.equal(publicRedirect('/home-watch'), '/property-management-algarve/')
  assert.equal(publicRedirect('/home-watch/'), '/property-management-algarve/')
  assert.equal(publicRedirect('/blog/small-water-leaks-vacant-homes'), '/property-management-algarve/')
  assert.equal(canonicalTrailingSlashPath('/home-watch', context), null)
})

test('canonical, private, API and static paths are left alone', () => {
  for (const path of ['/', '/plans/', '/portal', '/portal/login', '/admin/clients', '/auth/callback', '/reset-password', '/i', '/api/contact', '/_serverFn/abc', '/.netlify/functions/x', '/sitemap.xml', '/favicon.svg']) {
    assert.equal(canonicalTrailingSlashPath(path), null, path)
  }
})

test('paths that merely start like a private prefix still redirect', () => {
  assert.equal(canonicalTrailingSlashPath('/inspections-overview'), '/inspections-overview/')
  assert.equal(canonicalTrailingSlashPath('/about'), '/about/')
})
