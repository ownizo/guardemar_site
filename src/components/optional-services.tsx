import { Car, CloudRain, KeyRound, Mail, Package, PhoneCall, Plane, Shirt, ShoppingBasket, Sparkles, Trees, Wrench, type LucideIcon } from 'lucide-react'
import { withVat } from '@/config/site'
import { optionalServiceGroups, optionalServicesInGroup, type OptionalService, type OptionalServiceIcon } from '@/config/optional-services'
import { uiCopy } from '@/i18n/ui-copy'
import { formatMoney, type Locale } from '@/lib/i18n'

const icons = {
  mail: Mail,
  shopping: ShoppingBasket,
  plane: Plane,
  sparkles: Sparkles,
  shirt: Shirt,
  wrench: Wrench,
  package: Package,
  car: Car,
  trees: Trees,
  key: KeyRound,
  phone: PhoneCall,
  storm: CloudRain,
} satisfies Record<OptionalServiceIcon, LucideIcon>

export function ServiceIcon({ name }: { name: OptionalServiceIcon }) {
  const Icon = icons[name]
  return <Icon size={22} strokeWidth={1.6} aria-hidden="true" />
}

// Fees are stored net ("€60 + VAT"). Public pages show the VAT-inclusive
// consumer price first, with the net fee alongside.
export function publicFee(fee: string, locale: Locale = 'en') {
  const labels = uiCopy(locale)
  const match = fee.match(/^€(\d+(?:\.\d+)?)(\/month)?\s*\+\s*VAT$/)
  if (!match) return { gross: fee.startsWith('On request') ? labels.onRequestFee : fee, net: null as string | null }
  const net = Number(match[1])
  return { gross: `${formatMoney(withVat(net), locale)} ${labels.inclVat}`, net: `${formatMoney(net, locale)} ${labels.plusVat}` }
}

function OptionalServiceCard({ service, showPrice, locale }: { service: OptionalService; showPrice: boolean; locale: Locale }) {
  const labels = uiCopy(locale)
  const translated = labels.services[service.id]
  const name = translated?.name ?? service.name
  const description = translated?.description ?? service.description
  const price = publicFee(service.fee, locale)
  const extra = service.extraCost ? labels.extras[service.extraCost] ?? service.extraCost : null
  return (
    <article className="optional-card">
      <span className="optional-card-icon"><ServiceIcon name={service.icon} /></span>
      <h4>{name}</h4>
      <p>{description}</p>
      {showPrice ? (
        <p className="optional-price">
          <strong>{price.gross}</strong>
          {price.net ? <span>({price.net})</span> : null}
          {extra ? <span>{extra}</span> : null}
        </p>
      ) : null}
    </article>
  )
}

export function OptionalServicesCatalogue({
  showPrice,
  eyebrow,
  title,
  intro,
  headingId,
  locale = 'en',
}: {
  showPrice: boolean
  eyebrow?: string
  title?: string
  intro?: string
  headingId?: string
  locale?: Locale
}) {
  const labels = uiCopy(locale)
  return (
    <div className="optional-catalogue">
      <header className="optional-services-intro">
        <p className="eyebrow">{eyebrow ?? labels.servicesEyebrow}</p>
        <h2 id={headingId}>{title ?? labels.servicesTitle}</h2>
        {intro ? <p>{intro}</p> : null}
      </header>
      {optionalServiceGroups.map((group) => {
        const groupCopy = labels.groups[group.id]
        return (
        <section className="optional-group" key={group.id} aria-labelledby={`optional-group-${group.id}`}>
          <h3 id={`optional-group-${group.id}`}>{groupCopy?.heading ?? group.heading}</h3>
          <p className="optional-group-text">{groupCopy?.text ?? group.text}</p>
          <div className={`optional-grid optional-grid-${group.serviceIds.length}`}>
            {optionalServicesInGroup(group).map((service) => (
              <OptionalServiceCard key={service.id} service={service} showPrice={showPrice} locale={locale} />
            ))}
          </div>
        </section>
        )
      })}
    </div>
  )
}
