import assert from 'node:assert/strict'
import test from 'node:test'

import { plans } from '../src/config/site.ts'
import { catalogue } from '../src/i18n/index.ts'
import { planPresentation } from '../src/i18n/plan-copy.ts'
import { uiCopy } from '../src/i18n/ui-copy.ts'
import { formatMoney } from '../src/lib/i18n.ts'

function textValues(value: unknown): string {
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return value.map(textValues).join('\n')
  if (value && typeof value === 'object') return Object.values(value).map(textValues).join('\n')
  return ''
}

const englishVisits = plans.map((plan) => plan.visits)
const englishDescriptions = plans.map((plan) => plan.description)

test('euro amounts use a decimal comma outside English', () => {
  assert.match(formatMoney(86.1, 'en'), /€86\.10/)
  for (const locale of ['pt', 'fr', 'de'] as const) {
    const formatted = formatMoney(86.1, locale)
    assert.match(formatted, /86,10/, formatted)
    assert.doesNotMatch(formatted, /86\.10/)
  }
})

test('plan cards in Portuguese, French and German are not the English catalogue', () => {
  for (const locale of ['pt', 'fr', 'de'] as const) {
    const cards = planPresentation(locale)
    assert.equal(cards.length, 3)
    const blob = JSON.stringify(cards)
    assert.doesNotMatch(blob, /visit a month|visits a year|incl\. VAT|VAT at 23%/)
    for (const [index, card] of cards.entries()) {
      assert.notEqual(card.visits, englishVisits[index], `${locale} visits`)
      assert.notEqual(card.description, englishDescriptions[index], `${locale} description`)
      assert.notDeepEqual([...card.highlights], [...plans[index].highlights], `${locale} highlights`)
      assert.notDeepEqual([...card.items], [...plans[index].items], `${locale} items`)
      assert.match(card.gross, index === 0 ? /86,10/ : index === 1 ? /159,90/ : /307,50/)
      assert.match(card.net, index === 0 ? /70/ : index === 1 ? /130/ : /250/)
    }
    const ui = uiCopy(locale)
    assert.notEqual(ui.heroAssess, uiCopy('en').heroAssess)
    assert.notEqual(ui.faqTitle, uiCopy('en').faqTitle)
    assert.notEqual(ui.ctaButton, uiCopy('en').ctaButton)
    assert.equal(ui.services['mail-care']?.name.length > 0, true)
    assert.doesNotMatch(ui.onRequestFee, /On request/)
    assert.doesNotMatch(textValues(catalogue(locale)), /\bfee\b/i, `${locale} catalogue`)
    assert.doesNotMatch(textValues(ui), /\bfee\b/i, `${locale} interface`)
  }
})

test('the how-it-works page sends the photo report the same day', () => {
  const sent = {
    en: /sent the same day by email or WhatsApp/,
    pt: /enviado no próprio dia por e-mail ou WhatsApp/,
    fr: /envoyé le jour même par e-mail ou WhatsApp/,
    de: /noch am selben Tag einen Fotobericht per E-Mail oder WhatsApp/,
  } as const
  for (const locale of ['en', 'pt', 'fr', 'de'] as const) {
    const page = textValues(catalogue(locale).pages.how)
    assert.match(page, sent[locale], locale)
    assert.doesNotMatch(page, /client portal|espace client|kundenportal|portal do cliente/i, locale)
  }
})
