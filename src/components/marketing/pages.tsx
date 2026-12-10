import { ArrowRight, ClipboardCheck, House, KeyRound } from 'lucide-react'

import { PlanCards } from '@/components/plan-cards'
import { AssessmentForm } from '@/components/assessment-form'
import { OptionalServicesCatalogue } from '@/components/optional-services'
import { AssessmentCta, Breadcrumbs, ButtonLink, FAQSection, PageHero, SectionHeading, TrustSection } from '@/components/site'
import { areas, business, faqs, legalEntity, operationalContact } from '@/config/site'
import { areaBody } from '@/i18n/area-bodies'
import { articleFor, catalogue, fillArea, pagePaths, type PageKey } from '@/i18n/index'
import { localePath, type Locale } from '@/lib/i18n'

const icons = [ClipboardCheck, House, KeyRound]

export function HomeView({ locale }: { locale: Locale }) {
  const copy = catalogue(locale)
  const home = copy.home
  const whatsapp = new URL(business.whatsapp)
  whatsapp.searchParams.set('text', home.microCta)
  return (
    <>
      <section className="hero shell">
        <div className="hero-copy reveal">
          <p className="eyebrow">{home.eyebrow}</p>
          <h1>{home.heading}</h1>
          <p className="hero-lede">{home.lede}</p>
          <div className="button-row">
            <ButtonLink to={localePath(locale, '/contact/')} event="assessment_form_start">{home.primaryCta}</ButtonLink>
            <ButtonLink href={business.whatsapp} variant="text" event="whatsapp_click">{home.secondaryCta} <ArrowRight size={16} /></ButtonLink>
          </div>
          <p className="territory-line">{home.territory}</p>
        </div>
        <div className="hero-visual">
          <picture>
            <source type="image/avif" srcSet="/images/guardemar-pool-hero-720.avif 720w, /images/guardemar-pool-hero-1200.avif 1200w, /images/guardemar-pool-hero-1600.avif 1600w" sizes="(max-width: 640px) 100vw, (max-width: 980px) calc(100vw - 40px), (min-width: 1220px) 578px, 49vw" />
            <source type="image/webp" srcSet="/images/guardemar-pool-hero-720.webp 720w, /images/guardemar-pool-hero-1200.webp 1200w, /images/guardemar-pool-hero-1600.webp 1600w" sizes="(max-width: 640px) 100vw, (max-width: 980px) calc(100vw - 40px), (min-width: 1220px) 578px, 49vw" />
            <img className="hero-image hero-image-pool" src="/images/guardemar-pool-hero-1200.webp" alt="Infinity pool beside a white wall with an opening framing the sea" width="1600" height="2133" loading="eager" fetchPriority="high" decoding="async" />
          </picture>
        </div>
      </section>
      <section className="section warm-section" aria-labelledby="property-services">
        <div className="shell">
          <h2 className="list-title" id="property-services">{home.servicesTitle}</h2>
          <div className="checklist-grid">
            {home.cards.map((card, index) => {
              const Icon = icons[index] ?? House
              return (
                <article key={card.href}>
                  <Icon aria-hidden="true" />
                  <h3>{card.title}</h3>
                  <p>{card.text}</p>
                  <ButtonLink to={localePath(locale, card.href)} variant="text">{card.cta} <ArrowRight size={16} /></ButtonLink>
                </article>
              )
            })}
          </div>
        </div>
      </section>
      <section className="section shell split-section" id="booking-management">
        <SectionHeading eyebrow={home.bookingEyebrow} title={home.bookingTitle} />
        <div className="editorial-copy">
          {home.booking.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <ButtonLink to={localePath(locale, '/booking-management/')} variant="outline" event="assessment_form_start">{home.bookingCta} <ArrowRight size={16} /></ButtonLink>
        </div>
      </section>
      <section className="section warm-section" id="micro-services">
        <div className="shell">
          <p className="eyebrow">{home.microEyebrow}</p>
          <h2>{home.microTitle}</h2>
          <p>{home.microIntro}</p>
          <ul className="service-list">{home.micro.map((item) => <li key={item.title}><strong>{item.title}</strong> {item.text}</li>)}</ul>
          <p className="section-text">{home.microNote}</p>
          <ButtonLink href={whatsapp.toString()} variant="outline" event="whatsapp_click">{home.microCta} <ArrowRight size={16} /></ButtonLink>
        </div>
      </section>
      <section className="section shell report-section">
        <div>
          <SectionHeading eyebrow={home.reportEyebrow} title={home.reportTitle} />
          <p className="section-text">{home.reportText}</p>
          <ButtonLink to={localePath(locale, '/inspection-checklist/')} variant="outline">{home.reportCta}</ButtonLink>
        </div>
      </section>
      <section className="section warm-section">
        <div className="shell">
          <p className="eyebrow">{home.pricesEyebrow}</p>
          <h2>{home.pricesTitle}</h2>
          <p>{home.pricesText}</p>
          <PlanCards locale={locale} linkTo={localePath(locale, '/plans/')} buttonLabel={copy.planCta} />
        </div>
      </section>
      <section className="section shell founder-story">
        <div>
          <p className="eyebrow">{home.agentsEyebrow}</p>
          <h2>{home.agentsTitle}</h2>
        </div>
        <div>
          <p>{home.agentsText}</p>
          <ButtonLink to={localePath(locale, '/for-agents/')} variant="outline">{home.agentsCta}</ButtonLink>
        </div>
      </section>
      <TrustSection locale={locale} />
      <AssessmentCta locale={locale} />
    </>
  )
}

export function ArticleView({ locale, page }: { locale: Locale; page: PageKey }) {
  const copy = catalogue(locale)
  const article = articleFor(locale, page)
  const homeLabel = locale === 'pt' ? 'Início' : locale === 'fr' ? 'Accueil' : locale === 'de' ? 'Start' : 'Home'
  return (
    <>
      <Breadcrumbs items={[{ label: homeLabel, to: localePath(locale, '/') }, { label: article.eyebrow }]} />
      <PageHero locale={locale} eyebrow={article.eyebrow} title={article.heading} text={article.lede} aside={article.aside} />
      {page === 'plans' && (
        <section className="section warm-section">
          <div className="shell">
            <PlanCards detailed locale={locale} linkTo={localePath(locale, '/contact/')} buttonLabel={copy.planCta} billingNote={copy.billingNote} />
          </div>
        </section>
      )}
      {article.blocks.length > 0 && (
        <section className="section shell content-wrap">
          {article.blocks.map((block) => (
            <div className="content-block" key={block.title}>
              <h2>{block.title}</h2>
              {block.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {block.bullets && <ul>{block.bullets.map((item) => <li key={item}>{item}</li>)}</ul>}
            </div>
          ))}
        </section>
      )}
      {page === 'services' && <section className="section warm-section"><div className="shell"><OptionalServicesCatalogue showPrice locale={locale} /></div></section>}
      {page === 'areas' && (
        <section className="section shell">
          <div className="area-grid">
            {Object.entries(areas).map(([slug, area]) => (
              <a className="area-card" key={slug} href={localePath(locale, `/areas/${slug}/`)}><span>{catalogue(locale).chrome.serviceAreaLabel}</span><h2>{area.name}</h2><p>{areaBody(locale, slug, { profile: area.profile, propertyTypes: area.propertyTypes, risks: area.risks, absence: area.absence, nearby: area.nearby }).profile}</p></a>
            ))}
          </div>
        </section>
      )}
      {page === 'contact' && (
        <section className="section shell contact-layout">
          <AssessmentForm locale={locale} />
          <aside className="contact-card">
            <div>
              <p className="eyebrow">{copy.chrome.contact}</p>
              <h2>{operationalContact.name}</h2>
              <p>{copy.chrome.brandLine}<br />{business.territory}</p>
              <a href={business.phoneHref}>{business.phone}</a>
              <a href={business.emailHref}>{business.email}</a>
              <a href={business.whatsapp}>WhatsApp</a>
              <address>{operationalContact.address.addressLines.map((line) => <span key={line}>{line}</span>)}</address>
            </div>
            <div className="contact-legal-card">
              <h3>{legalEntity.legalName}</h3>
              <p>{legalEntity.registeredAddress.addressLines.join(', ')} · NIPC {legalEntity.taxId}</p>
            </div>
          </aside>
        </section>
      )}
      {page === 'thanks' && (
        <div className="shell button-row">
          <ButtonLink to={localePath(locale, '/contact/property-assessment/')}>{copy.form.submit}</ButtonLink>
          <ButtonLink href={business.whatsapp} variant="outline">WhatsApp</ButtonLink>
        </div>
      )}
      {page === 'hugo' && <section className="section shell"><img className="author-photo large" src="/hugo-goncalves.webp" alt="Hugo Gonçalves" width="792" height="1056" /></section>}
      {(page === 'plans' || page === 'property' || page === 'hosting') && <FAQSection locale={locale} items={locale === 'en' ? faqs : copy.faqs} />}
      {page !== 'thanks' && page !== 'contact' && <AssessmentCta locale={locale} />}
    </>
  )
}

export function AreaView({ locale, slug }: { locale: Locale; slug: string }) {
  const area = areas[slug as keyof typeof areas]
  const copy = catalogue(locale).areaPage
  const body = areaBody(locale, slug, { profile: area.profile, propertyTypes: area.propertyTypes, risks: area.risks, absence: area.absence, nearby: area.nearby })
  const homeLabel = locale === 'pt' ? 'Início' : locale === 'fr' ? 'Accueil' : locale === 'de' ? 'Start' : 'Home'
  const name = area.name
  return (
    <>
      <Breadcrumbs items={[{ label: homeLabel, to: localePath(locale, '/') }, { label: catalogue(locale).pages.areas.eyebrow, to: localePath(locale, '/areas/') }, { label: name }]} />
      <PageHero locale={locale} eyebrow={fillArea(copy.eyebrow, name)} title={fillArea(copy.heading, name)} text={fillArea(copy.lede, name)} aside={copy.aside} />
      <section className="section shell content-wrap">
        <div className="content-block"><h2>{copy.propertyHeading}</h2><p>{body.profile}</p><p>{body.propertyTypes}</p></div>
        <div className="content-block"><h2>{copy.risksHeading}</h2><p>{body.risks}</p></div>
        <div className="content-block"><h2>{copy.absenceHeading}</h2><p>{body.absence}</p></div>
        <div className="content-block"><h2>{copy.nearbyHeading}</h2><p>{body.nearby}</p>{listedGuide(area.guide) && <p><a href={`/blog/${area.guide.slug}/`}>{area.guide.title}</a></p>}</div>
      </section>
      <AssessmentCta locale={locale} />
    </>
  )
}

function listedGuide(guide: { slug: string; title: string }) {
  return !['home-watch-burgau-salema', 'property-care-praia-da-luz-guide', 'property-care-sagres-west-coast', 'caring-for-second-home-alvor', 'looking-after-second-home-carvoeiro', 'second-home-lagos-maintenance-guide', 'rural-village-homes-vila-do-bispo', 'empty-apartments-portimao-praia-da-rocha', 'ferragudo-riverside-hillside-villas'].includes(guide.slug)
}

export function pageSchema(locale: Locale, page: PageKey) {
  const article = articleFor(locale, page)
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: article.heading,
    description: article.metaDescription,
    url: `https://guardemar.com${localePath(locale, pagePaths[page])}`,
    provider: { '@id': 'https://guardemar.com/#business' },
    areaServed: { '@type': 'Place', name: 'Western Algarve, Portugal' },
    inLanguage: locale === 'en' ? 'en-GB' : locale === 'pt' ? 'pt-PT' : locale === 'fr' ? 'fr' : 'de',
  }
}
