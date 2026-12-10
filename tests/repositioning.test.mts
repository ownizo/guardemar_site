import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

import { catalogue } from '../src/i18n/index.ts'
import { buildSitemap } from '../src/lib/sitemap-document.ts'
import { draftFeeSchedule, draftServiceTerms, legacyPlanSalesOpen } from '../src/config/subscriptions.ts'
import { areas } from '../src/config/site.ts'
import { redirectedBlogSlugs } from '../src/lib/public-redirects.ts'
import { agentTools } from '../netlify/functions/_agent-tools.mts'

const read = (path: string) => readFile(new URL(path, import.meta.url), 'utf8')

test('draft terms and fee schedule hashes match the files marked for lawyer review', async () => {
  const terms = await read('../legal/guardemar-general-terms-v3.0-draft.md')
  const fees = await read('../legal/guardemar-fee-schedule-2026-12-10-draft.md')
  assert.match(terms, /DRAFT — not in force/)
  assert.match(fees, /DRAFT — not in force/)
  assert.equal(createHash('sha256').update(terms).digest('hex'), draftServiceTerms.sha256)
  assert.equal(createHash('sha256').update(fees).digest('hex'), draftFeeSchedule.sha256)
  assert.equal(draftServiceTerms.lawyerReviewRequired, true)
  assert.equal(legacyPlanSalesOpen, false)
})

test('new plan checkout is closed in the subscription API while existing orders stay readable', async () => {
  const api = await read('../netlify/functions/subscription-api.mts')
  assert.match(api, /PLAN_SALES_CLOSED/)
  assert.match(api, /\['accept', 'checkout'\]\.includes\(path\)/)
  assert.match(api, /req\.method === 'GET' && path === ''/)
})

test('home-watch essays redirect and stay out of the sitemap', async () => {
  assert.ok(redirectedBlogSlugs.size >= 30)
  const sitemap = buildSitemap([{ slug: 'humidity-mould-algarve-holiday-homes', date: '2026-06-01' }])
  assert.doesNotMatch(sitemap, /home-watch-algarve/)
  assert.doesNotMatch(sitemap, /small-water-leaks-vacant-homes/)
  const postsSource = await read('../src/lib/posts.ts')
  assert.match(postsSource, /redirectedBlogSlugs/)
  assert.match(sitemap, /hreflang="pt-PT"/)
  assert.match(sitemap, /hreflang="fr"/)
  assert.match(sitemap, /hreflang="de"/)
  assert.match(sitemap, /hreflang="en-GB"/)
  assert.match(sitemap, /\/about\/hugo-goncalves\//)
  for (const slug of Object.keys(areas)) assert.match(sitemap, new RegExp(`/pt/areas/${slug}/`))
})

test('marketing metadata stays within the title and description limits', () => {
  const problems: string[] = []
  for (const locale of ['en', 'pt', 'fr', 'de'] as const) {
    const copy = catalogue(locale)
    const pages = [copy.home, ...Object.values(copy.pages), copy.areaPage]
    for (const page of pages) {
      if (page.metaTitle.length > 60) problems.push(`${locale} title ${page.metaTitle.length}: ${page.metaTitle}`)
      const description = page.metaDescription.replaceAll('{name}', 'Praia da Luz')
      if (description.length < 120 || description.length > 160) problems.push(`${locale} description ${description.length}: ${description}`)
    }
  }
  assert.deepEqual(problems, [])
})

test('public copy, the enquiry form and the MCP catalogue do not offer apartments or home-watch plans', async () => {
  const site = await read('../src/config/site.ts')
  const form = await read('../src/components/assessment-form.tsx')
  const proposal = agentTools.find((tool) => tool.name === 'request_proposal')!
  assert.doesNotMatch(site, /apartment/i)
  assert.doesNotMatch(site, /CARE\+/)
  assert.doesNotMatch(form, /Apartment/)
  assert.equal(proposal.input.safeParse({
    service: 'property_management', name: 'Ana Silva', email: 'ana@example.com',
    property_locality: 'Lagos', property_type: 'apartment', message: 'A villa in Lagos',
  }).success, false)
  assert.equal(proposal.input.safeParse({
    service: 'alojamento_local', name: 'Ana Silva', email: 'ana@example.com',
    property_locality: 'Carvoeiro', property_type: 'villa', message: 'Please propose AL management',
  }).success, true)
})

test('the published site does not carry the retired €97.17 figure', async () => {
  const site = await read('../src/config/site.ts')
  const plans = await read('../src/routes/plans.tsx')
  assert.doesNotMatch(`${site}\n${plans}`, /97\.17/)
})
