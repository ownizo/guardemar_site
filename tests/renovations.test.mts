import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { catalogue, pagePaths } from '../src/i18n/index.ts'
import { renovationArticles, renovationFormCopy } from '../src/i18n/renovations.ts'
import { alternatesFor, hasTranslation } from '../src/lib/i18n.ts'
import { buildSitemap } from '../src/lib/sitemap-document.ts'

test('renovations and interiors is linked and translated in every language', () => {
  const path = pagePaths.renovations
  assert.ok(hasTranslation(path))
  const sitemap = buildSitemap([])
  for (const locale of ['en', 'pt', 'fr', 'de'] as const) {
    const copy = catalogue(locale)
    assert.ok(copy.chrome.nav.some((entry) => entry.href === path))
    assert.ok(copy.home.cards.some((entry) => entry.href === path))
    assert.equal(copy.pages.renovations, renovationArticles[locale])
    for (const name of ['Refresh', 'Renovation', 'Interiors', 'Turnkey']) assert.match(JSON.stringify(copy.pages.renovations), new RegExp('Guardemar ' + name))
    assert.equal(renovationFormCopy[locale].options.length, 5)
  }
  for (const alternate of alternatesFor(path)) assert.ok(sitemap.includes('https://guardemar.com' + alternate.path))
})

test('the renovation form sends all fields registered in the Netlify form backup', async () => {
  const form = await readFile(new URL('../src/components/assessment-form.tsx', import.meta.url), 'utf8')
  const backup = await readFile(new URL('../public/__forms.html', import.meta.url), 'utf8')
  for (const field of ['services', 'project_type', 'project_timing', 'project_budget', 'property_size', 'message']) {
    assert.ok(form.includes('name="' + field + '"'))
    assert.ok(backup.split('</form>')[0].includes('name="' + field + '"'))
  }
})
