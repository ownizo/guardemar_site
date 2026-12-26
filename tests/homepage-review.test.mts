import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import test from 'node:test'
import { catalogue } from '../src/i18n/index.ts'
import { enquiryServices } from '../src/i18n/enquiry.ts'
import { publicRedirect } from '../src/lib/public-redirects.ts'
import { buildSitemap } from '../src/lib/sitemap-document.ts'

const locales = ['en', 'pt', 'fr', 'de'] as const
const services = ['/property-management-algarve/', '/hosting/', '/renovations-interiors-algarve/']
const read = (path: string) => readFile(new URL(path, import.meta.url), 'utf8')

test('the homepage and the menu present exactly three services in every language', () => {
  for (const locale of locales) {
    const { home, chrome } = catalogue(locale)
    assert.deepEqual(home.cards.map((card) => card.href), services)
    assert.deepEqual(chrome.nav.map((item) => item.href), [...services, '/areas/'])
    assert.equal(home.howSteps.length, 3)
  }
  assert.deepEqual([...enquiryServices], ['Property management', 'Alojamento Local management', 'Renovation works', 'Not sure yet'])
})

test('public copy no longer sells interior design, home watch, plans or on-demand extras', async () => {
  for (const locale of locales) {
    assert.doesNotMatch(JSON.stringify(catalogue(locale)), /interior design|design de interiores|décoration intérieure|Inneneinrichtung|home.?staging|home.?watch|CARE\+/i, locale)
  }
  for (const file of ['../src/config/site.ts', '../src/config/pages.ts', '../src/config/legal.ts', '../src/routes/llms[.]txt.ts', '../netlify/functions/_agent-tools.mts', '../server.json']) {
    assert.doesNotMatch(await read(file), /interior design|Renovations & Interiors|home.?watch|CARE\+|GUARDEMAR HOSTING/i, file)
  }
})

test('retired pages and articles redirect once, straight to a page that exists', () => {
  const sitemap = buildSitemap([])
  for (const prefix of ['', '/pt', '/fr', '/de']) {
    for (const page of ['plans', 'services']) assert.equal(publicRedirect(`${prefix}/${page}/`), `${prefix}/property-management-algarve/`)
  }
  for (const slug of ['leaving-car-portugal-while-abroad', 'keeping-home-presentable-while-for-sale', 'insurance-holiday-let-villa-portugal']) {
    const target = publicRedirect(`/blog/${slug}/`)
    assert.ok(target && sitemap.includes(`<loc>https://guardemar.com${target}</loc>`), slug)
    assert.equal(publicRedirect(target), null)
  }
})

test('every redirect in the site is also served by Netlify', async () => {
  const { publicRedirects } = await import('../src/lib/public-redirects.ts')
  const netlify = await read('../netlify.toml')
  for (const [from, to] of Object.entries(publicRedirects)) {
    for (const source of [from, `${from}/`]) assert.ok(netlify.includes(`from = "${source}"\n  to = "${to}"`), source)
  }
})

test('the article folder holds only articles that are published', async () => {
  for (const file of await readdir(new URL('../content/posts/', import.meta.url))) {
    const slug = (await read(`../content/posts/${file}`)).match(/^slug: "?([^"\n]+)"?/m)![1]
    assert.equal(publicRedirect(`/blog/${slug}/`), null, slug)
  }
})
