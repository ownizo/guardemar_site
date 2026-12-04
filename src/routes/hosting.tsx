import { createFileRoute } from '@tanstack/react-router'
import { Check, Minus } from 'lucide-react'

import { Breadcrumbs, ButtonLink, FAQSection, PageHero, SectionHeading } from '@/components/site'
import BlogPosts from '@/components/blog-posts'
import { business, hosting } from '@/config/site'
import { listedPosts } from '@/lib/posts'
import { pageHead } from '@/lib/seo'

export const Route = createFileRoute('/hosting')({
  head: () => pageHead({
    title: 'Luxury Villa Hosting, Lagos to Sagres | Guardemar',
    description: 'GUARDEMAR HOSTING: holiday-letting management for a few luxury villas and rural quintas between Lagos and Sagres. In-person check-in and check-out. Fees by proposal.',
    path: hosting.path,
  }),
  component: HostingPage,
})

const schema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: hosting.name,
  serviceType: 'Holiday rental management',
  description: hosting.description,
  url: `https://guardemar.com${hosting.path}`,
  provider: { '@id': 'https://guardemar.com/#business' },
  areaServed: ['Lagos', 'Praia da Luz', 'Burgau', 'Salema', 'Vila do Bispo', 'Sagres'].map((name) => ({ '@type': 'Place', name })),
}

const process = [
  ['Tell us about the property', 'Location, bedrooms, pool, current use and Alojamento Local status.'],
  ['On-site survey', 'We visit the villa or quinta and look at condition, finish, equipment, access and outdoor areas.'],
  ['Commercial assessment', 'We review the property’s letting potential, the work needed and how it fits our small portfolio.'],
  ['Acceptance and proposal', 'If we accept the property, you receive a written proposal with the scope and fees for that house.'],
  ['Preparation and launch', 'Photography, listings, house manual and our own checklists, before the first guest arrives.'],
] as const

// Owner guides for investors considering holiday letting, shown in order.
const ownerGuideSlugs = [
  'villa-holiday-letting-returns-western-algarve',
  'let-or-keep-private-villa-algarve',
  'alojamento-local-villa-lagos-vila-do-bispo',
  'holiday-letting-tax-non-resident-owners-portugal',
  'insurance-holiday-let-villa-portugal',
  'preparing-luxury-villa-holiday-letting',
  'protecting-villa-from-guest-wear',
  'choosing-villa-letting-manager-algarve',
]
const ownerGuides = ownerGuideSlugs.flatMap((slug) => listedPosts.filter((post) => post.slug === slug))

const hostingFaqs = [
  ['Which properties do you accept?', 'Luxury detached villas and rural quintas between Lagos and Sagres, with a minimum of three bedrooms. We do not take apartments, townhouses or semi-detached homes.'],
  ['Why so few properties?', 'We add three to five properties a year. Every check-in and check-out is done in person, and that only works with a small portfolio we know in detail.'],
  ['How are fees set?', 'Case by case. After the on-site survey and commercial assessment, accepted properties receive a written proposal. There is no published price list.'],
  ['Is every property accepted?', 'No. Every property is subject to acceptance by Guardemar following an on-site survey and a commercial assessment. We will tell you plainly if the house is not the right fit.'],
  ['Who meets the guests?', 'A member of the Guardemar team, in person, at every check-in and check-out. Guests are welcomed, shown the house and handed the keys; at departure the house is walked through before they leave.'],
  ['Can we still use the house ourselves?', 'Yes. Your own stays are blocked in the calendar, and outside the letting periods the house can move to one of our CARE plans with the same team.'],
  ['Does the property need an Alojamento Local registration?', 'Yes. Holiday letting in Portugal requires a valid Alojamento Local registration. We review the registration, or the route to obtaining one, as part of the assessment.'],
] as const

function HostingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Hosting' }]} />
      <PageHero
        eyebrow={`${hosting.name} · ${hosting.territory}`}
        title="Holiday letting for luxury villas and quintas, run with the care of a private home."
        text={hosting.description}
        aside="In-person check-in and check-out. Three to five new properties a year. Fees by private proposal."
      />
      <section className="section warm-section">
        <div className="shell">
          <article className="plan-card popular private-estate-card">
            <div>
              <p className="eyebrow">{hosting.name}</p>
              <p className="plan-visits"><strong>{hosting.capacity}</strong><span>{hosting.pricing}</span></p>
              <p>A complete hosting service for owners who want their villa or quinta to earn without being worn down. The house is prepared, presented, priced and cared for by the same people who would look after it if it stood empty.</p>
              <p><strong>{hosting.acceptance}</strong></p>
              <ButtonLink to="/contact/" event="plan_cta_click">Request a hosting assessment</ButtonLink>
            </div>
            <ul>{hosting.highlights.map((item) => <li key={item}><Check size={15} />{item}</li>)}</ul>
          </article>
        </div>
      </section>
      <section className="section shell service-depth">
        <div className="content-block">
          <p className="eyebrow">Which properties</p>
          <h2>A small portfolio, chosen one house at a time.</h2>
          <p>GUARDEMAR HOSTING is for owners of significant homes in the far west of the Algarve: villas with private pools and rural quintas with space, privacy and character. Guests who book them expect a level of service closer to a five-star hotel than a holiday let.</p>
          <p>Because every arrival and departure is handled in person, we keep the portfolio deliberately small and stay close to Lagos.</p>
        </div>
        <div className="scope-card">
          <div><p className="eyebrow">Properties we consider</p><ul>{hosting.criteria.map((item) => <li key={item}><Check size={16} />{item}</li>)}</ul></div>
          <div><p className="eyebrow">Not included</p><ul>{hosting.notIncluded.map((item) => <li key={item}><Minus size={16} />{item}</li>)}</ul></div>
        </div>
      </section>
      <section className="section shell process-preview">
        <SectionHeading eyebrow="From enquiry to first guest" title="Every property is surveyed and assessed before we accept it." />
        <ol className="steps">
          {process.map(([step, text], index) => <li key={step}><span>0{index + 1}</span><div><strong>{step}</strong><p>{text}</p></div></li>)}
        </ol>
      </section>
      <section className="section warm-section">
        <div className="shell founder-story">
          <div>
            <p className="eyebrow">Why Guardemar</p>
            <h2>Hosting that starts with the house, not the booking.</h2>
          </div>
          <div>
            <p>Guardemar began as a private care service for villas and estates whose owners live abroad: documented visits, coded key holding and one accountable person on the ground. GUARDEMAR HOSTING applies the same discipline to letting.</p>
            <p>Every stay ends with an inspection and a dated photo report, so you can see the condition of the house after each guest. Repairs are coordinated with your approval, and regulated technical work stays with licensed tradespeople.</p>
            <p>When the house is not let, or when you are in residence, it can move to a <a href="/plans/">CARE plan</a> with the same team, so nobody new needs to learn the property.</p>
          </div>
        </div>
      </section>
      <section className="section shell">
        <SectionHeading eyebrow="Owner guides" title="Before you let a villa in the western Algarve." />
        <p>Returns, Alojamento Local rules, tax, insurance and how to protect the house: practical reading for owners weighing whether their villa or quinta should earn while they are away.</p>
        <BlogPosts posts={ownerGuides} />
      </section>
      <FAQSection items={hostingFaqs} withSchema />
      <section className="assessment-cta">
        <div className="shell">
          <p className="eyebrow">Hosting assessment</p>
          <h2>Tell us about your villa or quinta.</h2>
          <p>{hosting.acceptance} Fees are set case by case, in a written proposal.</p>
          <div className="button-row">
            <ButtonLink to="/contact/" variant="light" event="assessment_form_start">Request a hosting assessment</ButtonLink>
            <ButtonLink href={business.whatsapp} variant="text">WhatsApp us</ButtonLink>
          </div>
        </div>
      </section>
    </>
  )
}
