import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

import { plans } from '../src/config/site.ts'
import { catalogue } from '../src/i18n/index.ts'

const locales = ['en', 'pt', 'fr', 'de'] as const

test('the homepage states three villa services, the published prices, and no lock-in', () => {
  assert.deepEqual(plans.map((plan) => plan.price), [70, 130, 250])
  for (const locale of locales) {
    const home = catalogue(locale).home
    assert.equal(home.cards.length, 3, locale)
    assert.deepEqual(home.cards.map((card) => card.href), ['/property-management-algarve/', '/hosting/', '/renovations-interiors-algarve/'])
    assert.equal(home.howSteps.length, 3, locale)
    const blob = JSON.stringify(home)
    assert.doesNotMatch(blob, /four ways|quatro formas|quatre façons|vier wege/i)
    assert.doesNotMatch(blob, /client portal|espace client|kundenportal|portal do cliente/i)
    assert.doesNotMatch(blob, /trusted by|testimonial|years of experience|card fee|home watch|apartment/i)
    assert.match(blob, /70/)
    assert.match(blob, /130/)
    assert.match(blob, /250/)
    assert.notEqual(home.servicesTitle, home.pricesTitle)
  }
  assert.match(catalogue('en').home.pricesText, /Not a subscription/)
  assert.match(catalogue('en').home.pricesText, /no lock-in/)
  assert.match(catalogue('en').home.pricesText, /no surcharge/)
  assert.match(catalogue('pt').home.pricesText, /Não é uma subscrição/)
  assert.match(catalogue('pt').home.pricesText, /não há fidelização/)
  assert.match(catalogue('pt').home.pricesText, /sem agravamento/)
  assert.match(catalogue('fr').home.pricesText, /pas un abonnement/)
  assert.match(catalogue('fr').home.pricesText, /pas d[’']engagement/)
  assert.match(catalogue('fr').home.pricesText, /sans majoration/)
  assert.match(catalogue('de').home.pricesText, /Kein Abonnement/)
  assert.match(catalogue('de').home.pricesText, /keine Bindung/)
  assert.match(catalogue('de').home.pricesText, /ohne Aufschlag/)
  for (const locale of ['pt', 'fr', 'de'] as const) {
    const blob = JSON.stringify(catalogue(locale).home)
    assert.doesNotMatch(blob, /What we do|See what is included|Request an assessment|Property management|Booking management|On demand|How it works|Four ways/)
    assert.notEqual(catalogue(locale).home.heading, catalogue('en').home.heading)
    assert.notEqual(catalogue(locale).home.lede, catalogue('en').home.lede)
  }
})

test('the homepage is ordered as offer, price, method, then proof and the enquiry', async () => {
  const source = await readFile(new URL('../src/components/marketing/pages.tsx', import.meta.url), 'utf8')
  const home = source.slice(source.indexOf('export function HomeView'), source.indexOf('export function ArticleView'))
  const markers = ['property-services', 'home-prices', 'pricesCta', 'home-how', 'home-complement', 'booking-management', 'micro-services', 'home-area', 'founderTitle', 'TrustSection', 'FAQSection', 'agentsTitle', 'AssessmentCta']
  let at = -1
  for (const marker of markers) {
    const next = home.indexOf(marker)
    assert.ok(next > at, `${marker} is out of order`)
    at = next
  }
  assert.doesNotMatch(home, /reportTitle|report-section|home\.booking\.map|home\.micro\.map|copy\.planCta/)
  assert.match(home, /localePath\(locale, '\/plans\/'\)/)
  assert.match(home, /localePath\(locale, '\/how-it-works\/'\)/)
  assert.match(home, /localePath\(locale, '\/services\/'\)/)
  assert.match(home, /localePath\(locale, '\/contact\/'\)/)
})
