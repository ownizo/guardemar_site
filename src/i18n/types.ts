export type Block = { title: string; paragraphs?: string[]; bullets?: string[] }

export type ArticleCopy = {
  metaTitle: string
  metaDescription: string
  eyebrow: string
  heading: string
  lede: string
  aside: string
  blocks: Block[]
}

export type HomeCopy = {
  metaTitle: string
  metaDescription: string
  eyebrow: string
  heading: string
  lede: string
  primaryCta: string
  secondaryCta: string
  territory: string
  servicesTitle: string
  servicesIntro: string
  cards: Array<{ title: string; text: string; href: string; cta: string }>
  pricesEyebrow: string
  pricesTitle: string
  pricesText: string
  pricesCta: string
  howEyebrow: string
  howTitle: string
  howSteps: Array<{ title: string; text: string }>
  howCta: string
  visitCta: string
  complementEyebrow: string
  complementTitle: string
  bookingTitle: string
  bookingText: string
  bookingCta: string
  microTitle: string
  microText: string
  microCta: string
  areaEyebrow: string
  areaTitle: string
  areaText: string
  areaCta: string
  founderEyebrow: string
  founderTitle: string
  founderText: string
  founderCta: string
  agentsEyebrow: string
  agentsTitle: string
  agentsText: string
  agentsCta: string
}

export type ChromeCopy = {
  nav: Array<{ label: string; href: string }>
  clientLogin: string
  request: string
  explore: string
  serviceAreaLabel: string
  serviceArea: string
  viewAreas: string
  contact: string
  skip: string
  notFoundEyebrow: string
  notFoundTitle: string
  notFoundText: string
  returnHome: string
  rights: string
  privacy: string
  terms: string
  cookies: string
  cookieSettings: string
  brandLine: string
  footerTagline: string
  whatsappLabel: string
  whatsappMessage: string
}

export type FormCopy = {
  required: string
  firstName: string
  lastName: string
  email: string
  phone: string
  location: string
  locationPlaceholder: string
  propertyType: string
  select: string
  villa: string
  quinta: string
  message: string
  messagePlaceholder: string
  privacy: string
  commitment: string
  submit: string
  sending: string
  error: string
}

export type AreaCopy = {
  metaTitle: string
  metaDescription: string
  eyebrow: string
  heading: string
  lede: string
  aside: string
  propertyHeading: string
  risksHeading: string
  absenceHeading: string
  nearbyHeading: string
}

export type Catalogue = {
  chrome: ChromeCopy
  home: HomeCopy
  form: FormCopy
  billingNote: string
  tierNames: [string, string, string]
  planCta: string
  pages: {
    property: ArticleCopy
    hosting: ArticleCopy
    renovations: ArticleCopy
    booking: ArticleCopy
    plans: ArticleCopy
    services: ArticleCopy
    how: ArticleCopy
    areas: ArticleCopy
    about: ArticleCopy
    hugo: ArticleCopy
    contact: ArticleCopy
    thanks: ArticleCopy
    agents: ArticleCopy
    checklist: ArticleCopy
    handover: ArticleCopy
    arrival: ArticleCopy
    storm: ArticleCopy
    contractor: ArticleCopy
  }
  areaPage: AreaCopy
  faqs: Array<[string, string]>
}
