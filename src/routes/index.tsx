import { createFileRoute } from '@tanstack/react-router'
import { ArrowRight, ClipboardCheck, House, KeyRound } from 'lucide-react'

import { AssessmentCta, ButtonLink, PageIntro, ReportPreview, SectionHeading, TrustSection } from '@/components/site'
import { PlanCards, PrivateEstateCard } from '@/components/plan-cards'
import { business, documentedVisitDefinition, vatNote } from '@/config/site'
import { pageHead } from '@/lib/seo'

export const Route = createFileRoute('/')({
  head: () => pageHead({ title: 'Property & Holiday Let Management Algarve | Guardemar', description: 'Home Watch, property management, full Alojamento Local management, booking-only management and on-demand concierge services in the Western Algarve.', path: '/' }),
  component: HomePage,
})

function HomePage() {
  const microServicesWhatsApp = new URL(business.whatsapp)
  microServicesWhatsApp.searchParams.set('text', 'Hello Guardemar, I would like to enquire about a Micro-Service.')

  return (
    <>
      <section className="hero shell">
        <div className="hero-copy reveal">
          <p className="eyebrow">Property care & hosting · Western Algarve</p>
          <h1>Property care and holiday letting in the Western Algarve.</h1>
          <p className="hero-lede">We look after private homes, manage holiday lets, run online bookings for owners with their own local team and arrange extras for guests.</p>
          <div className="button-row">
            <ButtonLink to="/contact/" event="assessment_form_start">Discuss your property</ButtonLink>
            <ButtonLink href={business.whatsapp} variant="text" event="whatsapp_click">Message Guardemar <ArrowRight size={16} /></ButtonLink>
          </div>
          <p className="territory-line">Property care from Carvoeiro to Sagres · Full-service hosting from Lagos to Sagres</p>
        </div>
        <div className="hero-visual">
          <picture>
            <source
              type="image/avif"
              srcSet="/images/guardemar-pool-hero-720.avif 720w, /images/guardemar-pool-hero-1200.avif 1200w, /images/guardemar-pool-hero-1600.avif 1600w"
              sizes="(max-width: 640px) 100vw, (max-width: 980px) calc(100vw - 40px), (min-width: 1220px) 578px, 49vw"
            />
            <source
              type="image/webp"
              srcSet="/images/guardemar-pool-hero-720.webp 720w, /images/guardemar-pool-hero-1200.webp 1200w, /images/guardemar-pool-hero-1600.webp 1600w"
              sizes="(max-width: 640px) 100vw, (max-width: 980px) calc(100vw - 40px), (min-width: 1220px) 578px, 49vw"
            />
            <img
              className="hero-image hero-image-pool"
              src="/images/guardemar-pool-hero-1200.webp"
              alt="Infinity pool beside a white wall with an opening framing the sea"
              width="1600"
              height="2133"
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          </picture>
        </div>
      </section>

      <section className="section warm-section" aria-labelledby="property-services">
        <div className="shell">
          <h2 className="list-title" id="property-services">Care for your home and management for your holiday let</h2>
          <div className="checklist-grid">
            <article>
              <ClipboardCheck aria-hidden="true" />
              <h3>Home Watch</h3>
              <p>Scheduled visual inspections while you are away. After every visit, you receive a dated photo report with what we checked, what we found and any next steps.</p>
              <ButtonLink to="/home-watch-algarve/" variant="text">Explore Home Watch <ArrowRight size={16} /></ButtonLink>
            </article>
            <article>
              <House aria-hidden="true" />
              <h3>Property Management</h3>
              <p>Day-to-day oversight for your private home. We hold keys securely, coordinate approved maintenance, arrange contractor access and prepare the property for your return.</p>
              <ButtonLink to="/property-management-algarve/" variant="text">Explore property management <ArrowRight size={16} /></ButtonLink>
            </article>
            <article>
              <KeyRound aria-hidden="true" />
              <h3>Alojamento Local Management</h3>
              <p>GUARDEMAR HOSTING manages holiday letting for selected villas and quintas between Lagos and Sagres. We handle bookings, guest communication, in-person check-in and check-out, and coordinate cleaning between stays.</p>
              <ButtonLink to="/hosting/" variant="text">Explore full-service hosting <ArrowRight size={16} /></ButtonLink>
            </article>
          </div>
        </div>
      </section>

      <section className="section shell split-section" id="booking-management">
        <SectionHeading eyebrow="For owners with an on-site team" title="AL Booking Management Only" />
        <div className="editorial-copy">
          <p>We manage online reservations through a channel manager connected to major online travel agencies (OTAs) such as Airbnb, Booking.com and Vrbo. We keep availability in sync and manage reservations, amendments and cancellations across the connected channels.</p>
          <p>Your local team handles guest arrivals, housekeeping and on-site support. Guardemar charges a percentage of each booking, negotiated case by case based on the property’s estimated annual booking revenue.</p>
          <ButtonLink to="/contact/" variant="outline" event="assessment_form_start">Enquire about booking management <ArrowRight size={16} /></ButtonLink>
        </div>
      </section>

      <section className="section warm-section" id="micro-services">
        <div className="shell">
          <PageIntro eyebrow="On-demand concierge" title="Micro-Services" text="Arrange extras before arrival or during your stay. Guardemar coordinates each request with local providers, subject to availability." />
          <ul className="service-list">
            <li><strong>Bike hire.</strong> Tell us the riders’ heights, preferred bike types and delivery location.</li>
            <li><strong>Boat trips.</strong> Share your group size and preferred dates. We confirm weather, rescheduling and cancellation terms with the operator.</li>
            <li><strong>Private chef.</strong> Share the occasion, guest count and dietary requirements so the chef can confirm a suitable menu.</li>
            <li><strong>Babysitting.</strong> Share the children’s ages and the hours you need. We check availability and confirm the provider’s experience and references.</li>
            <li><strong>Pre-arrival groceries.</strong> Send your shopping list, budget and substitution preferences so we can arrange delivery before you arrive.</li>
          </ul>
          <p className="section-text">Send your dates, location and preferences. We confirm the provider’s availability, the total price, what is included and any cancellation terms before you approve the booking. Request in advance for the widest choice.</p>
          <ButtonLink href={microServicesWhatsApp.toString()} variant="outline" event="whatsapp_click">Request a Micro-Service <ArrowRight size={16} /></ButtonLink>
        </div>
      </section>

      <section className="section shell report-section">
        <div>
          <SectionHeading eyebrow="Digital reporting" title="What your Home Watch report includes" />
          <p className="section-text">Owners receive a clear digital record with the visit date, checklist status, observations, photographs, issues detected and recommended next steps.</p>
          <ButtonLink to="/home-watch-algarve/" variant="outline">See what an inspection includes</ButtonLink>
        </div>
        <ReportPreview />
      </section>

      <section className="section warm-section">
        <div className="shell">
          <PageIntro eyebrow="Care plans" title="Home Watch plans and private estate care" text="Each plan sets how often we visit: once a month, twice a month or at least once a week. Repairs are carried out by your trades, and only after you have approved the quote." />
          <PlanCards linkTo="/plans/" buttonLabel="View plan details" />
          <PrivateEstateCard />
          <p className="pricing-note">{documentedVisitDefinition} {vatNote} The plan is confirmed after an initial assessment of the house.</p>
        </div>
      </section>

      <section className="section warm-section">
        <div className="shell founder-story">
          <div>
            <p className="eyebrow">Buying agents and lawyers</p>
            <h2>The useful moment is the week after completion.</h2>
          </div>
          <div>
            <p>If you have just sold a house to someone who lives abroad, and they do not want guests in it, introduce them here. We will not ask them to list it.</p>
            <ButtonLink to="/for-agents/" variant="outline">For agents and lawyers</ButtonLink>
          </div>
        </div>
      </section>

      <TrustSection />
      <AssessmentCta />
    </>
  )
}
