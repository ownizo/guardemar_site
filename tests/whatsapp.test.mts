import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

import { legalEntity, showPublicWhatsApp, whatsappHref } from '../src/config/site.ts'
import { catalogue } from '../src/i18n/index.ts'

const messages = {
  en: "Hello Guardemar, I'd like to know more about managing my villa.",
  pt: 'Olá Guardemar, gostaria de saber mais sobre a gestão da minha villa.',
  fr: 'Bonjour Guardemar, j’aimerais en savoir plus sur la gestion de ma villa.',
  de: 'Hallo Guardemar, ich möchte mehr über die Betreuung meiner Villa erfahren.',
} as const

test('WhatsApp links use +351 928 316 913 and a message in the page language', () => {
  assert.equal(legalEntity.phone.replace(/\D/g, ''), '351928316913')
  for (const locale of ['en', 'pt', 'fr', 'de'] as const) {
    const href = whatsappHref(catalogue(locale).chrome.whatsappMessage)
    const url = new URL(href)
    assert.equal(url.origin + url.pathname, 'https://wa.me/351928316913')
    assert.equal(url.searchParams.get('text'), messages[locale])
    assert.equal(catalogue(locale).chrome.whatsappMessage, messages[locale])
    if (locale !== 'en') assert.notEqual(catalogue(locale).chrome.whatsappLabel, catalogue('en').chrome.whatsappLabel)
  }
})

test('the floating button stays off admin, the client portal and checkout', () => {
  for (const path of ['/', '/pt/', '/fr/plans/', '/de/contact/', '/blog/', '/services/']) {
    assert.equal(showPublicWhatsApp(path), true, path)
  }
  for (const path of ['/admin', '/admin/clients/', '/portal', '/portal/login', '/portal/subscriptions/new', '/reset-password', '/checkout', '/pt/checkout/']) {
    assert.equal(showPublicWhatsApp(path), false, path)
  }
})

test('the floating button is the WhatsApp glyph, opens in a new tab, and records the page language', async () => {
  const source = await readFile(new URL('../src/components/whatsapp-button.tsx', import.meta.url), 'utf8')
  const styles = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8')
  assert.match(source, /viewBox="0 0 24 24"/)
  assert.match(source, /page_language: locale/)
  assert.match(source, /whatsappHref\(chrome\.whatsappMessage\)/)
  assert.match(source, /aria-label=\{chrome\.whatsappLabel\}/)
  assert.doesNotMatch(source, /MessageCircle/)
  assert.match(styles, /background:#25D366/)
  assert.match(styles, /body:has\(\.cookie-banner\) \.whatsapp-float/)
  const link = await readFile(new URL('../src/components/site.tsx', import.meta.url), 'utf8')
  const analytics = await readFile(new URL('../src/lib/analytics.ts', import.meta.url), 'utf8')
  const gtag = await readFile(new URL('../src/lib/gtag.ts', import.meta.url), 'utf8')
  assert.match(link, /rel: 'noopener'/)
  assert.match(analytics, /hasConsent\('analytics'\)/)
  assert.match(gtag, /gtag\?\.\('event'/)
})
