import { Check } from 'lucide-react'

import { ButtonLink } from '@/components/site'
import { coordinationBilling, formatEuro, plans } from '@/config/site'

// Visit frequency and prices always come from the same configuration.
// The VAT-inclusive figure is shown first; the net amount sits alongside.
export function PlanCards({ detailed = false, linkTo = '/contact/', buttonLabel = 'Request an assessment', names, billingNote = coordinationBilling }: { detailed?: boolean; linkTo?: string; buttonLabel?: string; names?: readonly string[]; billingNote?: string }) {
  return (
    <div>
      <div className={`plans-grid ${detailed ? 'detailed-plans' : ''}`}>
        {plans.map((plan, index) => (
          <article className="plan-card" key={plan.id}>
            <p className="eyebrow">{names?.[index] ?? plan.name}</p>
            <p className="plan-visits"><strong>{plan.visits}</strong><span>{plan.visitsPerYear}</span></p>
            <div className="price"><strong>{formatEuro(plan.grossPrice)}</strong><span>/month incl. VAT</span></div>
            <p className="annual-plan-price">{formatEuro(plan.price)} + VAT at 23%</p>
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
