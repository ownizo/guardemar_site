import { createFileRoute } from '@tanstack/react-router'
import { listedPosts as allPosts } from '@/lib/posts'

import { areas, business, coordinationBilling, formatEuro, hosting, legalEntity, plans, vatNote } from '@/config/site'

const siteUrl = 'https://guardemar.com'

// Plain-text guide for AI assistants and LLM crawlers (llmstxt.org format).
// Generated from the same config and posts as the site, so it never drifts.
const keyPages: Array<[string, string, string]> = [
  ['/property-management-algarve/', 'Property management', 'Garden, pool, cleaning and repair coordination for villas, with a photo report after each visit.'],
  ['/hosting/', 'Alojamento Local', hosting.description],
  ['/renovations-interiors-algarve/', 'Renovations & Interiors', 'Painting, tiling, small works, kitchen and bathroom upgrades, interior design and furnishings, coordinated with qualified contractors. Individual written proposal.'],
  ['/booking-management/', 'Booking management only', 'Online reservations for owners who already have a local team. A percentage of each booking, agreed case by case.'],
  ['/plans/', 'Property management prices', `Monthly coordination fees of ${plans.map((plan) => `${formatEuro(plan.grossPrice)} incl. VAT (${formatEuro(plan.price)} + VAT)`).join(', ')}.`],
  ['/services/', 'On-demand services', 'Contractor access, arrival preparation, storm checks and concierge. Mail care and vehicle care are on demand, not subscriptions.'],
  ['/contractor-access-algarve/', 'Contractor access', 'Meeting plumbers, electricians, gardeners, pool and cleaning providers at the villa.'],
  ['/how-it-works/', 'How it works', 'From the first visit to a monthly coordination fee paid by transfer or card.'],
  ['/areas/', 'Service areas', 'Villas from Carvoeiro to Sagres. The same area for property management and Alojamento Local.'],
  ['/about/hugo-goncalves/', 'About Hugo Gonçalves', 'Founder.'],
  ['/contact/', 'Contact', 'Assessment form for villas.'],
  ['/pt/', 'Português', 'The same site in European Portuguese.'],
  ['/fr/', 'Français', 'The same site in French.'],
  ['/de/', 'Deutsch', 'The same site in German.'],
]

export function buildLlmsTxt() {
  const lines: Array<string> = []
  lines.push('# GUARDEMAR')
  lines.push('')
  lines.push('> GUARDEMAR maintains villas in the Western Algarve, from Carvoeiro to Sagres, and manages Alojamento Local for villas on the same coast. It also coordinates renovations and interior design, and offers booking-only management and on-demand concierge. It does not sell home-watch subscriptions.')
  lines.push('')
  lines.push('Important facts:')
  lines.push('')
  lines.push(`- Operated by ${legalEntity.legalName} (NIPC ${legalEntity.taxId}), trading as GUARDEMAR. Operational base: Lagos, Algarve.`)
  lines.push('- GUARDEMAR carries out visual observation, authorised access and coordination. It does not carry out plumbing, electrical, building, pool or garden work itself; qualified contractors do, and remain responsible for their work.')
  lines.push('- It is not a security company, does not monitor alarms and is not a 24-hour emergency service. It is not an insurer and does not give legal, tax or insurance advice.')
  lines.push(`- Contact: ${business.email}, ${business.phone} (WhatsApp available).`)
  lines.push(`- Property management: ${plans.map((plan) => `${plan.name} ${formatEuro(plan.grossPrice)}/month incl. VAT (${formatEuro(plan.price)} + VAT, ${plan.visits.toLowerCase()})`).join('; ')}. ${vatNote} ${coordinationBilling}`)
  lines.push(`- Alojamento Local: ${hosting.pricing}. Territory: ${hosting.territory}. No annual cap on new villas.`)
  lines.push('- Booking management only: a percentage of each booking, negotiated case by case.')
  lines.push('- Renovations & Interiors: Refresh, Renovation, Interiors and Turnkey projects, by individual written proposal. Guardemar coordinates qualified contractors; technical work remains their responsibility.')
  lines.push('- Villas and quintas only.')
  lines.push('')
  lines.push('## Key pages')
  lines.push('')
  for (const [path, title, description] of keyPages) lines.push(`- [${title}](${siteUrl}${path}): ${description}`)
  lines.push('')
  lines.push('## Service areas')
  lines.push('')
  for (const [slug, area] of Object.entries(areas)) lines.push(`- [${area.name}](${siteUrl}/areas/${slug}/): ${area.profile}`)
  lines.push('')
  lines.push('## Guides for second-home owners')
  lines.push('')
  const posts = [...allPosts].sort((a, b) => a.title.localeCompare(b.title))
  for (const post of posts) lines.push(`- [${post.title}](${siteUrl}/blog/${post.slug}/): ${post.summary}`)
  lines.push('')
  return `${lines.join('\n')}`
}

export const Route = createFileRoute('/llms.txt')({
  server: {
    handlers: {
      GET: () => new Response(buildLlmsTxt(), { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } }),
    },
  },
})
