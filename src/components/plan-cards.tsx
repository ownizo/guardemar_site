import { Check } from 'lucide-react'

import { ButtonLink } from '@/components/site'
import { coordinationBilling } from '@/config/site'
import { planPresentation } from '@/i18n/plan-copy'
import type { Locale } from '@/lib/i18n'

// Prices stay in site.ts. The words on the card, and the way the euro amount
// is written, come from the locale so /pt/, /fr/ and /de/ are not left in English.
export function PlanCards({
  detailed = false,
  linkTo = '/contact/',
  buttonLabel = 'Request an assessment',
  billingNote = coordinationBilling,
  locale = 'en',
}: {
  detailed?: boolean
  linkTo?: string
  buttonLabel?: string
  billingNote?: string
  locale?: Locale
}) {
  const cards = planPresentation(locale)
  return (
    <div>
      <div className={`plans-grid ${detailed ? 'detailed-plans' : ''}`}>
        {cards.map((plan) => (
          <article className="plan-card" key={plan.name}>
            <p className="eyebrow">{plan.name}</p>
            <p className="plan-visits"><strong>{plan.visits}</strong><span>{plan.visitsPerYear}</span></p>
            <div className="price"><strong>{plan.gross}</strong><span>{plan.grossSuffix}</span></div>
            <p className="annual-plan-price">{plan.net} {plan.netSuffix}</p>
            <p>{plan.description}</p>
            <ul>{(detailed ? plan.items : plan.highlights).map((item) => <li key={item}><Check size={15} />{item}</li>)}</ul>
            <ButtonLink to={linkTo} variant="outline" event="plan_cta_click">{buttonLabel}</ButtonLink>
          </article>
        ))}
      </div>
      {detailed && <p className="pricing-note">{billingNote}</p>}
    </div>
  )
}
