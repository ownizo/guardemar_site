import { ArrowRight, ClipboardCheck, House, PaintRoller } from 'lucide-react'

import { PlanCards } from '@/components/plan-cards'
import { AssessmentForm } from '@/components/assessment-form'
import { OptionalServicesCatalogue } from '@/components/optional-services'
import { AnalyticsLink, AssessmentCta, Breadcrumbs, ButtonLink, FAQSection, PageHero, TrustSection } from '@/components/site'
import { areas, business, faqs, legalEntity, operationalContact, whatsappHref } from '@/config/site'
import { areaBody } from '@/i18n/area-bodies'
import { articleFor, catalogue, fillArea, pagePaths, type PageKey } from '@/i18n/index'
import { renovationFormCopy } from '@/i18n/renovations'
import { localePath, type Locale } from '@/lib/i18n'

const icons = [ClipboardCheck, House, PaintRoller]

export function HomeView({ locale }: { locale: Locale }) {
  const copy = catalogue(locale)
  const home = copy.home
  return (
    <>
      <section className="hero shell">
        <div className="hero-copy reveal">
          <p className="eyebrow">{home.eyebrow}</p>
          <h1>{home.heading}</h1>
          <p className="hero-lede">{home.lede}</p>
          <div className="button-row">
            <ButtonLink to={localePath(locale, '/contact/')} event="assessment_form_start">{home.primaryCta}</ButtonLink>
            <ButtonLink href={whatsappHref(copy.chrome.whatsappMessage)} variant="text" event="whatsapp_click" parameters={{ page_language: locale }}>{home.secondaryCta} <ArrowRight size={16} /></ButtonLink>
          </div>
          <p className="territory-line">{home.territory}</p>
        </div>
        <div className="hero-visual">
          <picture>
            <source type="image/avif" srcSet="/images/guardemar-pool-hero-720.avif 720w, /images/guardemar-pool-hero-1200.avif 1200w, /images/guardemar-pool-hero-1600.avif 1600w" sizes="(max-width: 640px) 100vw, (max-width: 980px) calc(100vw - 40px), (min-width: 1220px) 578px, 49vw" />
            <source type="image/webp" srcSet="/images/guardemar-pool-hero-720.webp 720w, /images/guardemar-pool-hero-1200.webp 1200w, /images/guardemar-pool-hero-1600.webp 1600w" sizes="(max-width: 640px) 100vw, (max-width: 980px) calc(100vw - 40px), (min-width: 1220px) 578px, 49vw" />
            <img className="hero-image hero-image-pool" src="/images/guardemar-pool-hero-1200.webp" alt="" width="1600" height="2133" loading="eager" fetchPriority="high" decoding="async" />
          </picture>
        </div>
      </section>
      <section className="section warm-section" aria-labelledby="property-services">
        <div className="shell">
          <h2 className="list-title" id="property-services">{home.servicesTitle}</h2>
          <p className="section-text">{home.servicesIntro}</p>
          <div className="offer-grid">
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
      <section className="section" aria-labelledby="home-prices">
        <div className="shell">
          <p className="eyebrow">{home.pricesEyebrow}</p>
          <h2 id="home-prices">{home.pricesTitle}</h2>
          <p className="section-text">{home.pricesText}</p>
          <PlanCards locale={locale} linkTo={localePath(locale, '/plans/')} buttonLabel={home.pricesCta} />
        </div>
      </section>
      <section className="section warm-section" aria-labelledby="home-how">
        <div className="shell">
          <p className="eyebrow">{home.howEyebrow}</p>
          <h2 id="home-how">{home.howTitle}</h2>
          <ol className="how-steps">
            {home.howSteps.map((step, index) => (
              <li key={step.title}><span>0{index + 1}</span><strong>{step.title}</strong><p>{step.text}</p></li>
            ))}
          </ol>
          <div className="button-row">
            <ButtonLink to={localePath(locale, '/how-it-works/')} variant="outline">{home.howCta}</ButtonLink>
            <ButtonLink to={localePath(locale, '/inspection-checklist/')} variant="text">{home.visitCta} <ArrowRight size={16} /></ButtonLink>
          </div>
        </div>
      </section>
      <section className="section shell" aria-labelledby="home-complement">
        <p className="eyebrow">{home.complementEyebrow}</p>
        <h2 id="home-complement">{home.complementTitle}</h2>
        <div className="complement-grid">
          <article id="booking-management">
            <h3>{home.bookingTitle}</h3>
            <p>{home.bookingText}</p>
            <ButtonLink to={localePath(locale, '/booking-management/')} variant="text">{home.bookingCta} <ArrowRight size={16} /></ButtonLink>
          </article>
          <article id="micro-services">
            <h3>{home.microTitle}</h3>
            <p>{home.microText}</p>
            <ButtonLink to={localePath(locale, '/services/')} variant="text">{home.microCta} <ArrowRight size={16} /></ButtonLink>
          </article>
        </div>
      </section>
      <section className="section warm-section" aria-labelledby="home-area">
        <div className="shell">
          <p className="eyebrow">{home.areaEyebrow}</p>
          <h2 id="home-area">{home.areaTitle}</h2>
          <p className="section-text">{home.areaText}</p>
          <div className="area-chips">
            {Object.entries(areas).map(([slug, area]) => (
              <a key={slug} href={localePath(locale, `/areas/${slug}/`)}>{area.name}</a>
            ))}
          </div>
          <div className="button-row">
            <ButtonLink to={localePath(locale, '/areas/')} variant="outline">{home.areaCta}</ButtonLink>
          </div>
        </div>
      </section>
      <section className="section shell founder-story">
        <div>
          <p className="eyebrow">{home.founderEyebrow}</p>
          <h2>{home.founderTitle}</h2>
        </div>
        <div>
          <p>{home.founderText}</p>
          <ButtonLink to={localePath(locale, '/about/')} variant="text">{home.founderCta} <ArrowRight size={16} /></ButtonLink>
        </div>
      </section>
      <TrustSection locale={locale} />
      <FAQSection locale={locale} items={locale === 'en' ? faqs : copy.faqs} />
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
      <PageHero locale={locale} eyebrow={article.eyebrow} title={article.heading} text={article.lede} aside={article.aside} {...(page === 'renovations' ? { ctaTo: '#renovation-enquiry', ctaLabel: renovationFormCopy[locale].cta, whatsappMessage: renovationFormCopy[locale].whatsapp } : {})} />
      {page === 'plans' && (
        <section className="section warm-section">
          <div className="shell">
            <PlanCards detailed locale={locale} linkTo={localePath(locale, '/contact/')} buttonLabel={copy.planCta} billingNote={copy.billingNote} />
          </div>
        </section>
      )}
      {page === 'about' && (
        <section className="section shell team-photos">
          {[
            { src: '/rita-quintino.webp', name: 'Rita Quintino', width: 320, height: 400, role: { en: 'Guest and owner experience', pt: 'Experiência de hóspedes e proprietários', fr: 'Expérience voyageurs et propriétaires', de: 'Gäste- und Eigentümerbetreuung' } },
            { src: '/hugo-goncalves.webp', name: 'Hugo Gonçalves', width: 792, height: 1056, role: { en: 'Operations and risk', pt: 'Operações e risco', fr: 'Opérations et risque', de: 'Betrieb und Risiko' } },
          ].map((person) => (
            <figure key={person.name}>
              <img className="author-photo large" src={person.src} alt={person.name} width={person.width} height={person.height} loading="lazy" />
              <figcaption><strong>{person.name}</strong><span>{person.role[locale]}</span></figcaption>
            </figure>
          ))}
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
      {page === 'renovations' && (
        <section className="section warm-section" id="renovation-enquiry">
          <div className="shell renovation-enquiry">
            <h2>{renovationFormCopy[locale].title}</h2>
            <AssessmentForm locale={locale} renovation />
          </div>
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
              <AnalyticsLink href={whatsappHref(copy.chrome.whatsappMessage)} event="whatsapp_click" parameters={{ page_language: locale }}>{`WhatsApp ${business.phone}`}</AnalyticsLink>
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
          <ButtonLink href={whatsappHref(copy.chrome.whatsappMessage)} variant="outline" parameters={{ page_language: locale }}>{`WhatsApp ${business.phone}`}</ButtonLink>
        </div>
      )}
      {page === 'hugo' && <section className="section shell"><img className="author-photo large" src="/hugo-goncalves.webp" alt="Hugo Gonçalves" width="792" height="1056" /></section>}
      {(page === 'plans' || page === 'property' || page === 'hosting') && <FAQSection locale={locale} items={locale === 'en' ? faqs : copy.faqs} />}
      {page !== 'thanks' && page !== 'contact' && page !== 'renovations' && <AssessmentCta locale={locale} />}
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
