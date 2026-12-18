export const legalEntity = {
  legalName: 'Ownizo Unipessoal Lda',
  tradingName: 'GUARDEMAR',
  taxId: '517169029',
  registeredAddress: {
    street: 'Avenida do Atlântico 16',
    unit: 'Escritório 5.07',
    postalCode: '1990-019',
    city: 'Lisboa',
    country: 'Portugal',
    addressLines: ['Avenida do Atlântico 16', 'Escritório 5.07', '1990-019 Lisboa', 'Portugal'],
  },
  contactEmail: 'info@guardemar.com',
  phone: '+351 928 316 913',
} as const

export const operationalContact = {
  name: 'GUARDEMAR',
  descriptor: 'Property care, Alojamento Local and renovations',
  // Base locality only. Guardemar holds client keys, so no street address
  // for the operational base is ever published on the site or in schema.
  address: {
    city: 'Lagos',
    region: 'Algarve',
    country: 'Portugal',
    addressLines: ['Lagos, Algarve', 'Portugal'],
  },
} as const

// Consumer prices must be shown inclusive of VAT. Net amounts stay the
// commercial source of truth (Stripe, fee schedule); public pages display
// the gross figure with the net amount alongside.
export const vatRate = 0.23
export const withVat = (net: number) => Math.round(net * (1 + vatRate) * 100) / 100
export const formatEuro = (amount: number) => `€${amount.toLocaleString('en-IE', { minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 })}`
export const vatNote = 'Prices include VAT at 23%.'

export const legalLastUpdated = '10 December 2026'

// Official social media profiles (footer icons and schema.org sameAs).
export const socialProfiles = [
  { network: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/guardemarcare' },
  { network: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/guardemar.algarve/' },
  { network: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/company/guardemar/' },
] as const

export function whatsappHref(message: string) {
  return `https://wa.me/${legalEntity.phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
}

// The public button stays off the admin CRM, the client portal and checkout.
export function showPublicWhatsApp(pathname: string) {
  return !pathname.startsWith('/admin') && !pathname.startsWith('/portal') && !pathname.startsWith('/reset-password') && !pathname.includes('/checkout')
}

export const business = {
  name: 'GUARDEMAR',
  descriptor: operationalContact.descriptor,
  tagline: 'Villas, properly looked after.',
  phone: legalEntity.phone,
  phoneHref: `tel:${legalEntity.phone.replace(/\s/g, '')}`,
  email: legalEntity.contactEmail,
  emailHref: `mailto:${legalEntity.contactEmail}`,
  addressLines: operationalContact.address.addressLines,
  territory: 'Western Algarve — from Carvoeiro to Sagres.',
  schema: { '@context': 'https://schema.org', '@graph': [
    { '@type': ['ProfessionalService', 'LocalBusiness', 'Organization'], '@id': 'https://guardemar.com/#business', name: 'GUARDEMAR', legalName: legalEntity.legalName, taxID: legalEntity.taxId, brand: { '@type': 'Brand', name: legalEntity.tradingName }, description: 'Property management and Alojamento Local management for villas in the Western Algarve, from Carvoeiro to Sagres: garden, pool, cleaning and repair coordination, plus bookings and guests where the owner lets the villa. Renovations, interior design, booking-only management and on-demand concierge sit alongside.', url: 'https://guardemar.com/', logo: 'https://guardemar.com/guardemar-logo.svg', image: 'https://guardemar.com/guardemar-og.png', priceRange: '€86–€308 per month incl. VAT; letting by proposal', telephone: legalEntity.phone, email: legalEntity.contactEmail, address: { '@type': 'PostalAddress', addressLocality: operationalContact.address.city, addressRegion: 'Faro', addressCountry: 'PT' }, founder: { '@id': 'https://guardemar.com/about/hugo-goncalves/#person' }, sameAs: socialProfiles.map((profile) => profile.href), areaServed: ['Carvoeiro', 'Ferragudo', 'Portimão', 'Alvor', 'Lagos', 'Praia da Luz', 'Burgau', 'Salema', 'Vila do Bispo', 'Sagres'].map((name) => ({ '@type': 'Place', name })) },
    { '@type': 'WebSite', '@id': 'https://guardemar.com/#website', url: 'https://guardemar.com', name: 'GUARDEMAR', publisher: { '@id': 'https://guardemar.com/#business' }, inLanguage: ['en-GB', 'pt-PT', 'fr', 'de'] },
  ] },
}

export const founder = {
  name: 'Hugo Gonçalves',
  role: 'Founder, Guardemar',
  profileUrl: 'https://guardemar.com/about/hugo-goncalves/',
  shortBio: 'Entrepreneur and founder of Guardemar. Hugo has a background in international business, travel technology and risk management, including 20 years in travel, in commercial roles at Hotelbeds / HBX Group, and the founding of Adler & Rochefort in Portugal.',
  schema: {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': 'https://guardemar.com/about/hugo-goncalves/#person',
    name: 'Hugo Gonçalves',
    url: 'https://guardemar.com/about/hugo-goncalves/',
    jobTitle: 'Founder',
    worksFor: { '@id': 'https://guardemar.com/#business' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'University of Hertfordshire' },
    knowsAbout: ['Property management', 'Alojamento Local', 'Risk management', 'International business', 'Travel technology'],
  },
} as const

export const navigation = [
  { label: 'Property care', href: '/property-management-algarve/' },
  { label: 'Alojamento Local', href: '/hosting/' },
  { label: 'Renovations & interiors', href: '/renovations-interiors-algarve/' },
  { label: 'Bookings', href: '/booking-management/' },
  { label: 'Prices', href: '/plans/' },
  { label: 'Areas', href: '/areas/' },
] as const

export const footerLinks = [
  ...navigation,
  { label: 'Services', href: '/services/' },
  { label: 'How it works', href: '/how-it-works/' },
  { label: 'For agents', href: '/for-agents/' },
  { label: 'Insights', href: '/blog/' },
  { label: 'About', href: '/about/' },
  { label: 'Contact', href: '/contact/' },
  { label: 'AI assistants', href: '/ai-assistants/' },
] as const

export const trustPoints = ['Villas only', 'Visits with a photo report', 'Two named managers', 'Trades coordinated, not replaced', 'Quotes approved by you first', 'Carvoeiro to Sagres']

// Launch prices for property management. Net is the commercial figure; public
// pages show the VAT-inclusive amount alongside, as required for consumers.
export const plans = [
  { id: 'monthly', name: 'Monthly visit', visits: '1 visit a month', visitsPerYear: '12 visits a year', price: 70, grossPrice: withVat(70), description: 'A monthly presence for a villa whose garden, pool and house need a steady eye.', highlights: ['One coordination visit a month', 'Dated photo report after the visit', 'Garden, pool and cleaning companies coordinated', 'Repairs arranged only after you approve the quote'], items: ['Scheduled visit and photo report', 'Access for the gardener, pool company and cleaners you use', 'A written note of anything that needs a decision', 'Repair and maintenance coordination after your approval'] },
  { id: 'fortnightly', name: 'Twice monthly', visits: '2 visits a month', visitsPerYear: '24 visits a year', price: 130, grossPrice: withVat(130), description: 'Closer coordination for a villa with a pool, a garden and more people coming and going.', highlights: ['Two coordination visits a month', 'Everything in the monthly visit', 'Follow-up after pool, garden or cleaning visits', 'A pre-arrival check when you are travelling'], items: ['Two scheduled visits and photo reports', 'Follow-up after contractor visits', 'Pre-arrival check of water, power, pool and garden', 'Repair coordination after your approval'] },
  { id: 'weekly', name: 'Weekly visit', visits: '1 visit a week', visitsPerYear: '52 visits a year', price: 250, grossPrice: withVat(250), description: 'A weekly presence for a larger villa with more systems, staff and contractors to keep in step.', highlights: ['A coordination visit every week', 'Everything in the twice-monthly visit', 'Priority after storms, when access is safe', 'A short monthly condition note'], items: ['Weekly visit and photo report', 'Coordination of household staff and contractors', 'Priority post-storm visual check', 'Monthly written condition note'] },
] as const

export const documentedVisitDefinition = 'Each visit is time on the property by Guardemar, followed by a dated photo report sent the same day. The visit is how we coordinate the garden, the pool, the cleaning and any repair you have approved.'

export const coordinationBilling = 'The coordination fee is paid each month by bank transfer or card. It is not a subscription, and there is no lock-in. Gardeners, pool companies, cleaners and other trades are billed separately at their own cost, with no surcharge. The coordination fee covers the cost of taking payment.'

// Alojamento Local management. Property care, plus bookings, guests and the
// legal requirements of AL. Commission is quoted per villa. Villas from
// Carvoeiro to Sagres. No annual intake cap.
export const hosting = {
  name: 'Alojamento Local',
  path: '/hosting/',
  territory: 'From Carvoeiro to Sagres',
  pricing: 'Commission by proposal',
  acceptance: 'Every villa is accepted after an on-site visit and a written proposal.',
  description: 'Property management plus bookings, guests and the legal requirements of Alojamento Local, for villas from Carvoeiro to Sagres.',
  criteria: ['Detached villa or rural quinta', 'Private pool or a garden that needs regular care', 'Located from Carvoeiro to Sagres', 'Alojamento Local registration, or a clear route to obtaining one'],
  highlights: ['Everything in property management', 'Listings, pricing and the calendar', 'Guest messages, check-in and check-out', 'Housekeeping coordinated between stays', 'Alojamento Local requirements followed with you', 'A photo report after each stay', 'Commission agreed in the proposal'],
  notIncluded: ['Regulated technical work, which stays with licensed trades', 'Tax returns, fiscal representation or legal advice', 'A surcharge on gardener, pool or cleaning invoices'],
} as const

export const bookingManagement = {
  name: 'Booking management',
  path: '/booking-management/',
  pricing: 'A percentage of each booking, agreed case by case',
  description: 'We run the online reservations. Your own local team looks after the guests and the house.',
} as const

export const services = [
  'Additional property visit', 'Emergency call-out', 'Contractor access', 'Waiting for tradespeople', 'Delivery attendance', 'Pre-arrival preparation', 'Post-departure check', 'Storm inspection', 'Key holding', 'Mail handling', 'Meter readings', 'Property handover inspection', 'Inventory photography', 'Cleaning coordination', 'Gardening coordination', 'Pool maintenance coordination', 'Air-conditioning servicing coordination', 'Plumbing coordination', 'Electrical contractor coordination', 'Pest-control coordination', 'Painting coordination', 'Pressure washing coordination', 'Solar-panel cleaning coordination',
]

export const faqs = [
  ['What is property management with Guardemar?', 'It is the maintenance of the villa: the garden, the pool, the cleaning, and repairs coordinated with licensed trades. We visit on the agreed rhythm, send a photo report, and let your providers in. We do not do the technical work ourselves.'],
  ['What does Alojamento Local management add?', 'Everything in property management, plus bookings, guests and the legal requirements of Alojamento Local. Commission is set in a proposal for that villa. The area is the same: Carvoeiro to Sagres.'],
  ['How often do you visit?', 'Property management is published at three rhythms: one visit a month, two visits a month, or a weekly visit. The right rhythm is confirmed after we have seen the villa.'],
  ['How do I pay?', 'The coordination fee is paid each month by bank transfer or card. It is not a subscription, and there is no lock-in. Garden, pool, cleaning and repair invoices are paid separately at the provider’s cost, with no surcharge. The coordination fee covers the cost of taking payment.'],
  ['Do you add a fee for paying by card?', 'No. There is no separate charge for the payment method. The coordination fee is the same whether you pay by bank transfer or by card.'],
  ['What happens if you find a leak?', 'We photograph it, tell you straight away, take the first steps you have already authorised, and, with your approval, bring in a qualified plumber.'],
  ['Can you arrange a plumber or electrician?', 'Yes. We coordinate licensed trades, or the people you already trust, and send you their quote before any work starts. The technical work is theirs.'],
  ['Which villas do you take?', 'Villas and rural quintas from Carvoeiro to Sagres. We do not take other property types.'],
  ['Which areas do you cover?', 'The Western Algarve, from Carvoeiro to Sagres, including Ferragudo, Portimão, Alvor, Lagos, Praia da Luz, Burgau, Salema and Vila do Bispo.'],
  ['Can you work with my existing gardener or pool company?', 'Yes. We coordinate access and communication with the people who already know the house. Their invoices are passed on at cost.'],
  ['What is booking management only?', 'We manage the online reservations, changes and cancellations. Your own local team handles arrivals, housekeeping and the property. The fee is a percentage of each booking, agreed for that villa.'],
  ['What are the on-demand services?', 'Help alongside the regular visit: mail care, vehicle care, a contractor visit, and, for guests, bike hire, boat trips, a private chef, babysitting and pre-arrival groceries. We confirm the provider, the price and the cancellation terms before you approve.'],
  ['Is my information kept confidential?', 'Yes. Keys are coded, never labelled with an address. Details are shared only with people you have authorised, and we do not use your home or your name in marketing.'],
  ['Do you give legal or tax advice?', 'No. For Alojamento Local we follow the practical requirements of the registration with you. Tax returns, fiscal representation and legal advice stay with your own advisers.'],
] as const

export const planFaqs = [
  ...faqs,
  ['Who actually enters my property?', 'Guardemar and anyone you have specifically authorised — for example a contractor you approved. Nobody else.'],
  ['What happens if you are ill or away?', 'Visits are planned in advance. If one has to move, we tell you and agree a new date, so the house is never left unchecked without you knowing.'],
  ['Are you insured?', 'Ask us and we will confirm Guardemar’s current liability cover in writing. Our reports do not replace your own home insurance, and Guardemar does not sell insurance or give insurance advice.'],
  ['What happens if something is damaged during a visit?', 'We document it, tell you immediately and review what happened. Any repair or claim then follows the service terms and the relevant insurance policy.'],
] as const

export const areas = {
  carvoeiro: { name: 'Carvoeiro', profile: 'Clifftop villas and landscaped gardens used by owners who live abroad for much of the year.', propertyTypes: 'Detached villas with pools and gardens. Guardemar looks after villas here, not other property types.', risks: 'Pool and irrigation faults, coastal humidity and exterior wear can develop quietly between visits.', absence: 'Many villas are full in holiday weeks and quiet for long stretches afterwards.', nearby: 'Ferragudo, Lagoa, Portimão and the coast between them.', guide: { slug: 'salt-air-shutters-outdoor-metalwork-algarve', title: 'Salt Air, Shutters and Outdoor Metalwork' } },
  ferragudo: { name: 'Ferragudo', profile: 'Hillside villas above the Arade, with gates, terraces, pools and gardens.', propertyTypes: 'Detached and hillside villas. Shared walls and compact village houses are outside the service.', risks: 'Marine air, shutters, external metalwork and visible drainage need a regular look.', absence: 'Summer is busy. The months after are often quiet, which is when the garden and the pool still need someone.', nearby: 'Carvoeiro, Lagoa, Portimão and the Arade.', guide: { slug: 'salt-air-shutters-outdoor-metalwork-algarve', title: 'Salt Air, Shutters and Outdoor Metalwork' } },
  portimao: { name: 'Portimão', profile: 'Villas around Praia da Rocha and the residential edges of Portimão, with pools, shutters and marine exposure.', propertyTypes: 'Detached villas. Guardemar does not manage homes inside shared buildings.', risks: 'Salt air, shutters, balconies on a villa and the coordination of pool and garden companies.', absence: 'Owners often use these villas in shorter stays through the year, with quiet weeks between.', nearby: 'Alvor, Ferragudo, Carvoeiro and Lagos.', guide: { slug: 'exterior-painting-salt-air-algarve', title: 'Exterior Painting and Upkeep in a Salt-Air Climate' } },
  alvor: { name: 'Alvor', profile: 'Villas near the estuary and the coast, many with a pool or a garden and long quiet months outside summer.', propertyTypes: 'Detached villas with pools or gardens.', risks: 'Marine air, humidity, shutters and a pool left between visits.', absence: 'Seasonal use leaves long quiet periods outside summer.', nearby: 'Portimão, Mexilhoeira Grande, Lagos and the coast between them.', guide: { slug: 'leaving-pool-while-away-algarve', title: 'Leaving a Pool While You Are Away' } },
  lagos: { name: 'Lagos', profile: 'Contemporary villas across Porto de Mós, Boavista, Meia Praia, Odiáxere and Bensafrim.', propertyTypes: 'Detached villas with pools, gardens and gates. The historic centre is outside this service.', risks: 'Coastal exposure, pool plant, irrigation and longer periods with nobody in the house.', absence: 'Owners often combine a few longer stays with months abroad.', nearby: 'Porto de Mós, Meia Praia, Praia da Luz, Alvor, Odiáxere, Bensafrim and Burgau.', guide: { slug: 'alojamento-local-villa-lagos-vila-do-bispo', title: 'Alojamento Local for a Villa in Lagos or Vila do Bispo' } },
  'praia-da-luz': { name: 'Praia da Luz', profile: 'An established community of coastal villas, many with pools, irrigation and gates.', propertyTypes: 'Detached villas with outdoor systems. That is the property Guardemar takes on here.', risks: 'Coastal humidity, Atlantic weather, irrigation and pool condition.', absence: 'Villas can be lived in through summer and closed for long stretches afterwards.', nearby: 'Lagos, Porto de Mós, Burgau and Espiche.', guide: { slug: 'leaving-pool-while-away-algarve', title: 'Leaving a Pool While You Are Away' } },
  burgau: { name: 'Burgau', profile: 'Hillside villas above a small coastal village, with terraces, pools and gardens in the salt air.', propertyTypes: 'Hillside and detached villas with outdoor areas.', risks: 'Salt-laden air, shutters and access that has to be arranged before a contractor can work.', absence: 'A small village can feel looked-after, and a villa can still sit closed for months.', nearby: 'Praia da Luz, Salema, Barão de São Miguel and Lagos.', guide: { slug: 'leaving-pool-while-away-algarve', title: 'Leaving a Pool While You Are Away' } },
  salema: { name: 'Salema', profile: 'Elevated villas west of the village, exposed to wind, salt and winter rain.', propertyTypes: 'Detached villas with terraces, pools or gardens.', risks: 'Atlantic exposure, salt, wind-driven rain and exterior drainage.', absence: 'Seasonal use leaves villas quiet through unsettled winter weeks.', nearby: 'Burgau, Figueira, Vila do Bispo and Praia da Luz.', guide: { slug: 'saharan-dust-calima-algarve-homes', title: 'Saharan Dust and Calima on Algarve Homes' } },
  'vila-do-bispo': { name: 'Vila do Bispo', profile: 'Rural quintas and coastal villas spread across a wide municipality, often with land and a longer drive.', propertyTypes: 'Detached rural homes and coastal villas, including quintas.', risks: 'Wind, weather, gardens and the distance between properties.', absence: 'Owners abroad often have fewer informal eyes nearby, so the visit and the contractor access matter more.', nearby: 'Salema, Raposeira, Sagres and the west coast.', guide: { slug: 'alojamento-local-villa-lagos-vila-do-bispo', title: 'Alojamento Local for a Villa in Lagos or Vila do Bispo' } },
  sagres: { name: 'Sagres', profile: 'Detached villas on one of the most Atlantic stretches of the Algarve.', propertyTypes: 'Detached villas with gardens, shutters and exposed external areas.', risks: 'Strong wind, salt, driving rain and drainage after winter weather.', absence: 'Remote ownership and winter weather often coincide with long periods when nobody enters the villa.', nearby: 'Vila do Bispo, Raposeira, Salema and the west coast.', guide: { slug: 'salt-air-shutters-outdoor-metalwork-algarve', title: 'Salt Air, Shutters and Outdoor Metalwork' } },
} as const
