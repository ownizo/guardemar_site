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
  descriptor: 'Property management, holiday letting & renovations',
  // Base locality only. Guardemar holds client keys, so no street address
  // for the operational base is ever published on the site or in schema.
  address: {
    city: 'Lagos',
    region: 'Algarve',
    country: 'Portugal',
    addressLines: ['Lagos, Algarve', 'Portugal'],
  },
} as const

export const legalLastUpdated = '26 December 2026'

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

// Services are quoted in writing, so the catalogue carries no prices.
const serviceCatalogue = [
  { name: 'Property management', path: '/property-management-algarve/' },
  { name: 'Alojamento Local management', path: '/hosting/' },
  { name: 'Renovation works', path: '/renovations-interiors-algarve/' },
] as const

// Emitted on every page so the author, founder and employee references resolve.
const people = [
  { '@type': 'Person', '@id': 'https://guardemar.com/about/hugo-goncalves/#person', name: 'Hugo Gonçalves', url: 'https://guardemar.com/about/hugo-goncalves/', image: 'https://guardemar.com/hugo-goncalves.webp', jobTitle: 'Founder, operations and risk', worksFor: { '@id': 'https://guardemar.com/#business' } },
  { '@type': 'Person', '@id': 'https://guardemar.com/about/#rita-quintino', name: 'Rita Quintino', url: 'https://guardemar.com/about/', image: 'https://guardemar.com/rita-quintino.webp', jobTitle: 'Manager, owner and guest experience', description: 'Luxury hospitality background at Martinhal and VILA VITA Parc, and real-estate experience in Lagos.', worksFor: { '@id': 'https://guardemar.com/#business' } },
] as const

export const business = {
  name: 'GUARDEMAR',
  descriptor: operationalContact.descriptor,
  tagline: 'Your villa, thoughtfully managed.',
  phone: legalEntity.phone,
  phoneHref: `tel:${legalEntity.phone.replace(/\s/g, '')}`,
  email: legalEntity.contactEmail,
  emailHref: `mailto:${legalEntity.contactEmail}`,
  addressLines: operationalContact.address.addressLines,
  territory: 'Western Algarve — from Carvoeiro to Sagres.',
  schema: { '@context': 'https://schema.org', '@graph': [
    { '@type': ['ProfessionalService', 'LocalBusiness', 'Organization'], '@id': 'https://guardemar.com/#business', name: 'GUARDEMAR', legalName: legalEntity.legalName, taxID: legalEntity.taxId, brand: { '@type': 'Brand', name: legalEntity.tradingName }, description: 'Property management, Alojamento Local management and renovation works, including interior design, for villas in the Western Algarve, from Carvoeiro to Sagres. Every service by written proposal.', url: 'https://guardemar.com/', logo: 'https://guardemar.com/guardemar-logo.svg', image: 'https://guardemar.com/guardemar-social.png', telephone: legalEntity.phone, email: legalEntity.contactEmail, address: { '@type': 'PostalAddress', addressLocality: operationalContact.address.city, addressRegion: 'Faro', addressCountry: 'PT' }, founder: { '@id': 'https://guardemar.com/about/hugo-goncalves/#person' }, employee: { '@id': 'https://guardemar.com/about/#rita-quintino' }, sameAs: socialProfiles.map((profile) => profile.href), areaServed: [
      ...['Lagoa', 'Portimão', 'Lagos', 'Vila do Bispo'].map((name) => ({ '@type': 'AdministrativeArea', name: `${name}, Algarve` })),
      ...['Carvoeiro', 'Ferragudo', 'Alvor', 'Mexilhoeira Grande', 'Praia da Luz', 'Bensafrim', 'Barão de São João', 'Burgau', 'Salema', 'Sagres'].map((name) => ({ '@type': 'Place', name })),
    ], hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Guardemar services, by written proposal', itemListElement: serviceCatalogue.map(({ name, path }) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name, url: `https://guardemar.com${path}`, provider: { '@id': 'https://guardemar.com/#business' } } })) } },
    { '@type': 'WebSite', '@id': 'https://guardemar.com/#website', url: 'https://guardemar.com', name: 'GUARDEMAR', publisher: { '@id': 'https://guardemar.com/#business' }, inLanguage: ['en-GB', 'pt-PT', 'fr', 'de'] },
    ...people,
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
    knowsAbout: ['Property management', 'Alojamento Local', 'Villa renovation', 'Risk management', 'International business', 'Travel technology'],
  },
} as const

// Alojamento Local management. Property management, plus bookings, guests and the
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

export const faqs = [
  ['Which properties do you manage?', 'Private villas and rural quintas from Carvoeiro to Sagres.'],
  ['Can you manage a villa that I let to guests?', 'Yes. Alojamento Local management is available by proposal for suitable villas.'],
  ['Can you coordinate renovation works while I am abroad?', 'Yes. We agree the work, coordinate qualified contractors and share progress with you.'],
  ['How are costs agreed?', 'The management or renovation scope and applicable fees are confirmed in a written proposal. Additional work requires your approval.'],
  ['Can you work with my existing gardener or pool company?', 'Yes. We coordinate access and communication with the providers you already use.'],
  ['Is my information kept confidential?', 'Yes. Your details are shared only with people you authorise, and we do not use your home or name in marketing.'],
] as const

export const areas = {
  carvoeiro: { name: 'Carvoeiro', profile: 'Clifftop villas and landscaped gardens used by owners who live abroad for much of the year.', propertyTypes: 'Detached villas with pools and gardens. Guardemar works with villas and quintas only.', risks: 'Pool and irrigation faults, coastal humidity and exterior wear can develop unnoticed while the house is empty.', absence: 'Many villas are full in holiday weeks and quiet for long stretches afterwards.', nearby: 'Ferragudo, Lagoa, Portimão and the coast between them.', guide: { slug: 'salt-air-shutters-outdoor-metalwork-algarve', title: 'Salt Air, Shutters and Outdoor Metalwork' } },
  ferragudo: { name: 'Ferragudo', profile: 'Hillside villas above the Arade, with gates, terraces, pools and gardens.', propertyTypes: 'Detached and hillside villas. Shared walls and compact village houses are outside the service.', risks: 'Marine air, shutters, external metalwork and visible drainage need regular maintenance.', absence: 'Summer is busy. The months after are often quiet, which is when the garden and the pool still need someone.', nearby: 'Carvoeiro, Lagoa, Portimão and the Arade.', guide: { slug: 'salt-air-shutters-outdoor-metalwork-algarve', title: 'Salt Air, Shutters and Outdoor Metalwork' } },
  portimao: { name: 'Portimão', profile: 'Villas around Praia da Rocha and the residential edges of Portimão, with pools, shutters and marine exposure.', propertyTypes: 'Detached villas. Guardemar does not manage homes inside shared buildings.', risks: 'Salt air, shutters, balconies on a villa and the coordination of pool and garden companies.', absence: 'Owners often use these villas in shorter stays through the year, with quiet weeks between.', nearby: 'Alvor, Ferragudo, Carvoeiro and Lagos.', guide: { slug: 'exterior-painting-salt-air-algarve', title: 'Exterior Painting and Upkeep in a Salt-Air Climate' } },
  alvor: { name: 'Alvor', profile: 'Villas near the estuary and the coast, many with a pool or a garden and long quiet months outside summer.', propertyTypes: 'Detached villas with pools or gardens.', risks: 'Marine air, humidity, shutters and a pool left unused for weeks.', absence: 'Seasonal use leaves long quiet periods outside summer.', nearby: 'Portimão, Mexilhoeira Grande, Lagos and the coast between them.', guide: { slug: 'leaving-pool-while-away-algarve', title: 'Leaving a Pool While You Are Away' } },
  lagos: { name: 'Lagos', profile: 'Contemporary villas across Porto de Mós, Boavista, Meia Praia, Odiáxere and Bensafrim.', propertyTypes: 'Detached villas with pools, gardens and gates. The historic centre is outside this service.', risks: 'Coastal exposure, pool plant, irrigation and longer periods with nobody in the house.', absence: 'Owners often combine a few longer stays with months abroad.', nearby: 'Porto de Mós, Meia Praia, Praia da Luz, Alvor, Odiáxere, Bensafrim and Burgau.', guide: { slug: 'alojamento-local-villa-lagos-vila-do-bispo', title: 'Alojamento Local for a Villa in Lagos or Vila do Bispo' } },
  'praia-da-luz': { name: 'Praia da Luz', profile: 'An established community of coastal villas, many with pools, irrigation and gates.', propertyTypes: 'Detached villas with outdoor systems. That is the property Guardemar takes on here.', risks: 'Coastal humidity, Atlantic weather, irrigation and pool condition.', absence: 'Villas can be lived in through summer and closed for long stretches afterwards.', nearby: 'Lagos, Porto de Mós, Burgau and Espiche.', guide: { slug: 'leaving-pool-while-away-algarve', title: 'Leaving a Pool While You Are Away' } },
  burgau: { name: 'Burgau', profile: 'Hillside villas above a small coastal village, with terraces, pools and gardens in the salt air.', propertyTypes: 'Hillside and detached villas with outdoor areas.', risks: 'Salt-laden air, shutters and access that has to be arranged before a contractor can work.', absence: 'A small village can feel looked-after, and a villa can still sit closed for months.', nearby: 'Praia da Luz, Salema, Barão de São Miguel and Lagos.', guide: { slug: 'leaving-pool-while-away-algarve', title: 'Leaving a Pool While You Are Away' } },
  salema: { name: 'Salema', profile: 'Elevated villas west of the village, exposed to wind, salt and winter rain.', propertyTypes: 'Detached villas with terraces, pools or gardens.', risks: 'Atlantic exposure, salt, wind-driven rain and exterior drainage.', absence: 'Seasonal use leaves villas quiet through unsettled winter weeks.', nearby: 'Burgau, Figueira, Vila do Bispo and Praia da Luz.', guide: { slug: 'saharan-dust-calima-algarve-homes', title: 'Saharan Dust and Calima on Algarve Homes' } },
  'vila-do-bispo': { name: 'Vila do Bispo', profile: 'Rural quintas and coastal villas spread across a wide municipality, often with land and a longer drive.', propertyTypes: 'Detached rural homes and coastal villas, including quintas.', risks: 'Wind, weather, gardens and the distance between properties.', absence: 'Owners abroad often have fewer informal eyes nearby, so a reliable local contact matters more.', nearby: 'Salema, Raposeira, Sagres and the west coast.', guide: { slug: 'alojamento-local-villa-lagos-vila-do-bispo', title: 'Alojamento Local for a Villa in Lagos or Vila do Bispo' } },
  sagres: { name: 'Sagres', profile: 'Detached villas on one of the most Atlantic stretches of the Algarve.', propertyTypes: 'Detached villas with gardens, shutters and exposed external areas.', risks: 'Strong wind, salt, driving rain and drainage after winter weather.', absence: 'Remote ownership and winter weather often coincide with long periods when nobody enters the villa.', nearby: 'Vila do Bispo, Raposeira, Salema and the west coast.', guide: { slug: 'salt-air-shutters-outdoor-metalwork-algarve', title: 'Salt Air, Shutters and Outdoor Metalwork' } },
} as const
