import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import test from 'node:test'

import { areas, business } from '../src/config/site.ts'
import { areaGuides, areaLocal, guides, renovationGuides } from '../src/i18n/area-local.ts'
import { archivedEditorialSlugs } from '../src/lib/editorial-policy.ts'
import { translatedSlugs } from '../src/lib/public-paths.ts'
import { publicRedirect } from '../src/lib/public-redirects.ts'

const directory = new URL('../content/posts/', import.meta.url)
const posts = new Map<string, string>()
for (const file of await readdir(directory)) {
  const source = await readFile(new URL(file, directory), 'utf8')
  posts.set(source.match(/^slug: "?([^"\n]+)"?/m)![1], source)
}

test('area and renovation guides point to live, indexed posts', () => {
  for (const key of [...renovationGuides, ...Object.keys(areas).flatMap((slug) => [...areaGuides(slug)])]) {
    const { slug } = guides[key]
    assert.ok(posts.has(slug), slug)
    assert.ok(!archivedEditorialSlugs.has(slug), slug)
    assert.equal(publicRedirect(`/blog/${slug}/`), null)
  }
})

const unlistedPages = new Set(['plans', 'services', 'booking-management', 'property-handover-algarve', 'arrival-preparation-algarve', 'storm-property-checks-algarve', 'contractor-access-algarve', 'inspection-checklist'])

test('listed posts never link to a redirect, an archived post or a noindex page, or sell retired services', () => {
  for (const [slug, source] of posts) {
    if (archivedEditorialSlugs.has(slug) || publicRedirect(`/blog/${slug}/`)) continue
    assert.doesNotMatch(source, /home.watch|CARE\+|CARE plan|GUARDEMAR HOSTING|holiday home checks/i, slug)
    for (const [, path] of source.matchAll(/\]\((\/[^)]*)\)/g)) {
      assert.ok(path.endsWith('/'), `${slug}: ${path}`)
      assert.equal(publicRedirect(path), null, `${slug}: ${path}`)
      const bare = path.slice(1, -1)
      if (bare.startsWith('blog/')) {
        assert.ok(posts.has(bare.slice(5)), `${slug}: ${path}`)
        assert.ok(!archivedEditorialSlugs.has(bare.slice(5)), `${slug}: ${path}`)
      } else if (bare.startsWith('areas/')) assert.ok(bare.slice(6) in areas, `${slug}: ${path}`)
      else assert.ok((translatedSlugs as readonly string[]).includes(bare) && !unlistedPages.has(bare), `${slug}: ${path}`)
    }
  }
})

test('the three municipal blocks exist and differ in every locale', () => {
  for (const locale of ['en', 'pt', 'fr', 'de'] as const) {
    const texts = ['lagos', 'portimao', 'vila-do-bispo'].map((slug) => JSON.stringify(areaLocal(locale, slug)))
    assert.ok(texts.every(Boolean))
    assert.equal(new Set(texts).size, 3)
  }
})

test('sitewide schema references resolve and carry no price or street address', () => {
  const graph = business.schema['@graph'] as ReadonlyArray<Record<string, unknown>>
  const ids = new Set(graph.map((node) => node['@id']))
  const organisation = graph[0] as Record<string, any>
  assert.ok(ids.has(organisation.founder['@id']))
  assert.ok(ids.has(organisation.employee['@id']))
  assert.doesNotMatch(JSON.stringify(graph), /"price|streetAddress/)
})

test('retired care pages redirect in every language and the old tagline is gone', async () => {
  for (const prefix of ['', '/pt', '/fr', '/de']) {
    assert.equal(publicRedirect(`${prefix}/booking-management/`), `${prefix}/hosting/`)
    for (const page of ['property-handover-algarve', 'arrival-preparation-algarve', 'storm-property-checks-algarve', 'contractor-access-algarve', 'inspection-checklist']) {
      assert.equal(publicRedirect(`${prefix}/${page}/`), `${prefix}/property-management-algarve/`)
    }
  }
  const netlify = await readFile(new URL('../netlify.toml', import.meta.url), 'utf8')
  assert.ok(netlify.includes('from = "/pt/storm-property-checks-algarve/"'))
  const { uiCopy } = await import('../src/i18n/ui-copy.ts')
  for (const locale of ['en', 'pt', 'fr', 'de'] as const) {
    const copy = uiCopy(locale)
    assert.equal(copy.trust.length, 4)
    assert.doesNotMatch(JSON.stringify([copy.trust, copy.trustText, copy.faqTitle]), /coded|codificad|codées|Kodierte|keys|chaves|clés|Schlüssel/i)
  }
})
