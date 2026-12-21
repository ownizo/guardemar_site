import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { plans } from '../src/config/site.ts'
import { catalogue } from '../src/i18n/index.ts'
import { staticPages, buildSitemap } from '../src/lib/sitemap-document.ts'
import { localizedHead } from '../src/lib/seo.ts'
import { archivedEditorialSlugs } from '../src/lib/editorial-policy.ts'
const locales = ['en','pt','fr','de'] as const
test('two core premium service paths in every locale, preserving original contracted price data', () => {
  assert.deepEqual(plans.map(plan => plan.price), [70,130,250])
  for (const locale of locales) {
    const { home, chrome } = catalogue(locale)
    assert.deepEqual(home.cards.map(card=>card.href), ['/property-management-algarve/','/renovations-interiors-algarve/'])
    assert.equal(home.howSteps.length, 3)
    assert.ok(chrome.nav.some(item=>item.href==='/hosting/'))
    assert.ok(!chrome.nav.some(item=>['/plans/','/services/','/booking-management/'].includes(item.href)))
    assert.doesNotMatch(JSON.stringify(home), /70 €|€70|250 €|€250|home.watch|micro.services|vehicle care/i)
    assert.ok(home.metaTitle.length<=60)
    assert.ok(home.metaDescription.length>=120&&home.metaDescription.length<=160)
  }
})
test('homepage leads with the two services and a clear enquiry, not plans and micro-services', async () => {
  const page=await readFile(new URL('../src/components/marketing/pages.tsx',import.meta.url),'utf8')
  const home=page.slice(page.indexOf('export function HomeView'),page.indexOf('export function ArticleView'))
  assert.match(home,/property-services/)
  assert.match(home,/AssessmentCta/)
  assert.match(home,/localePath\(locale, '\/contact\/'\)/)
  assert.doesNotMatch(home,/PlanCards|home-prices|home-complement|micro-services|inspection-checklist/)
})
test('low-intent support destinations are unlisted and noindex, with core services still indexed', () => {
  for (const locale of locales) {
    for(const path of ['/plans/','/services/','/inspection-checklist/']){
      assert.ok(!staticPages.includes(path))
      assert.ok(localizedHead(locale,'Title','Description',path).meta.some(m=>m.name==='robots'&&m.content==='noindex, follow'))
    }
  }
  assert.ok(buildSitemap([]).includes('/renovations-interiors-algarve/'))
  assert.ok(archivedEditorialSlugs.has('leaving-car-portugal-while-abroad'))
})
