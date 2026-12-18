// GUARDEMAR agent — tools exposed through the MCP server (netlify/functions/mcp.mts).
// Three audiences:
//   * public  — prospects (services, area check, proposal requests);
//   * owners  — OAuth 2.1 sign-in with their Guardemar portal account (see oauth.mts);
//   * guests  — identify with the booking's guest access code and their surname.
// Everything an agent returns is treated as leaving Guardemar's systems: no door or
// alarm codes, no other guests' data, no owner data to guests.
import type { SupabaseClient } from '@supabase/supabase-js'
import { z } from 'zod'

import { addonServiceCatalogue } from '../../src/config/optional-services.ts'
import { bookingManagement, business, coordinationBilling, documentedVisitDefinition, formatEuro, hosting, plans } from '../../src/config/site.ts'
import { subscriptionTerms } from '../../src/config/subscriptions.ts'
import { notifyStaff } from './_hosting-shared.mts'

type Database = SupabaseClient
export type ToolContext = { database: Database; ownerUserId?: string | null }
export type ToolResult = { text: string; data?: Record<string, unknown> }
export class AgentError extends Error {}
/** Raised when an owner tool is called without a valid OAuth access token. */
export class AuthRequiredError extends AgentError {}

type Audience = 'public' | 'owner' | 'guest'
export type AgentTool = {
  name: string
  title: string
  audience: Audience
  description: string
  input: z.ZodObject
  readOnly: boolean
  destructive?: boolean
  /** True when the tool reaches people or services outside this server (emails, WhatsApp alerts). */
  openWorld?: boolean
  handler: (args: any, context: ToolContext) => Promise<ToolResult>
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const one = <T,>(value: T | T[] | null | undefined): T | null => (Array.isArray(value) ? value[0] ?? null : value ?? null)
const todayLisbon = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon' }).format(new Date())
const addDays = (date: string, days: number) => new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10)
export const normaliseName = (value: string | null | undefined) => (value ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '')
const hhmm = (value: string | null | undefined) => (value ? value.slice(0, 5) : null)

function must(result: { data: any; error: { message: string } | null }, stage: string): any {
  if (result.error) { console.error('agent_database_error', stage, result.error.message); throw new AgentError('Guardemar could not complete this request just now. Please try again shortly.') }
  return result.data
}


async function recordRequest(database: Database, row: Record<string, unknown>) {
  return must(await database.from('agent_requests').insert(row).select('id,reference').single(), 'agent request')
}

const contactLine = `Guardemar: ${business.email} · ${business.phone}`
const email = z.string().trim().email().max(254)

const bookingManagementCommission = 'A percentage of each booking, negotiated case by case based on estimated annual booking revenue.'
const microServices = [
  { id: 'bike_hire', name: 'Bike hire' },
  { id: 'boat_trip', name: 'Boat trips' },
  { id: 'private_chef', name: 'Private chef' },
  { id: 'babysitting', name: 'Babysitting' },
  { id: 'grocery_delivery', name: 'Pre-arrival groceries' },
] as const

// ---------------------------------------------------------------------------
// Service area
// ---------------------------------------------------------------------------
const careLocalities = ['carvoeiro', 'ferragudo', 'lagoa', 'portimao', 'praiadarocha', 'alvor', 'mexilhoeiragrande', 'lagos', 'portodemos', 'meiapraia', 'odiaxere', 'bensafrim', 'praiadaluz', 'luz', 'espiche', 'almadena', 'burgau', 'baraodesaomiguel', 'baraodesaojoao', 'budens', 'salema', 'figueira', 'raposeira', 'hortasdotabual', 'viladobispo', 'sagres']
const hostingLocalities = careLocalities

export function serviceAreaFor(locality: string) {
  const key = normaliseName(locality)
  const match = (list: string[]) => list.some((item) => key === item || key.includes(item))
  const propertyCare = match(careLocalities)
  return { propertyCare, hosting: match(hostingLocalities), renovationsInteriors: propertyCare }
}

// ---------------------------------------------------------------------------
// Owner authentication
// ---------------------------------------------------------------------------
async function requireOwner(context: ToolContext) {
  if (!context.ownerUserId) throw new AuthRequiredError('Sign in to Guardemar to use the owner tools. Owners sign in with their Guardemar client portal account.')
  const links = must(await context.database.from('client_users').select('clients!inner(id,first_name,last_name,email,active)').eq('user_id', context.ownerUserId).eq('clients.active', true), 'owner clients') ?? []
  const clients = links.map((link: any) => one(link.clients)).filter(Boolean) as { id: string; first_name: string; last_name: string; email: string }[]
  if (!clients.length) throw new AgentError('This Guardemar account is not linked to a customer record. Please contact Guardemar.')
  return { ids: clients.map((client) => client.id), first_name: clients[0].first_name, last_name: clients[0].last_name, email: clients[0].email, id: clients[0].id }
}

async function requireOwnerProperty(database: Database, clientIds: string[], propertyId: string) {
  const property = must(await database.from('properties').select('id,display_name,locality,client_id').eq('id', propertyId).in('client_id', clientIds).maybeSingle(), 'owner property')
  if (!property) throw new AgentError('This property is not linked to your Guardemar account.')
  return property as { id: string; display_name: string; locality: string; client_id: string }
}

// ---------------------------------------------------------------------------
// Guest verification
// ---------------------------------------------------------------------------
const GUEST_ACCESS_DAYS_BEFORE = 14
const GUEST_ACCESS_DAYS_AFTER = 2

export async function requireGuest(database: Database, accessCode: string, lastName: string) {
  const code = accessCode.toUpperCase().replace(/[^A-Z0-9]/g, '')
  const notFound = new AgentError('No active Guardemar stay matches this access code and surname. Check both details, or contact Guardemar directly.')
  if (code.length !== 8) throw notFound
  const booking = must(await database.from('hosting_bookings').select('id,listing_id,status,arrival_date,departure_date,nights,arrival_time,adults,children,infants,guest_first_name,guest_last_name,guest_email,guest_phone,hosting_listings(id,code,checkin_time,checkout_time,max_guests,properties(display_name,locality))').eq('guest_access_code', code).maybeSingle(), 'guest booking')
  if (!booking || booking.status === 'cancelled') throw notFound
  const guests = must(await database.from('hosting_booking_guests').select('last_name').eq('booking_id', booking.id), 'guest names') ?? []
  const surnames = [booking.guest_last_name, ...guests.map((guest: any) => guest.last_name)].map(normaliseName).filter(Boolean)
  const given = normaliseName(lastName)
  if (!given || !surnames.includes(given)) throw notFound
  const today = todayLisbon()
  if (today < addDays(booking.arrival_date, -GUEST_ACCESS_DAYS_BEFORE)) throw new AgentError(`Your stay is confirmed. The Guardemar guest service opens ${GUEST_ACCESS_DAYS_BEFORE} days before arrival (from ${addDays(booking.arrival_date, -GUEST_ACCESS_DAYS_BEFORE)}).`)
  if (today > addDays(booking.departure_date, GUEST_ACCESS_DAYS_AFTER)) throw new AgentError(`This stay has ended. For anything further, please contact Guardemar: ${business.email}.`)
  const listing = one(booking.hosting_listings) as any
  const property = one(listing?.properties) as any
  return { booking, listing, property, today }
}

export async function guideFor(database: Database, listingId: string) {
  return must(await database.from('hosting_guest_guides').select('*').eq('listing_id', listingId).maybeSingle(), 'guest guide') as Record<string, any> | null
}

const guestIdentity = {
  access_code: z.string().trim().min(6).max(20).describe('The 8-character guest access code Guardemar gave the guest for this stay.'),
  last_name: z.string().trim().min(1).max(100).describe('Surname of the lead guest, or of any guest named on the booking.'),
}

// ---------------------------------------------------------------------------
// Tools
// ---------------------------------------------------------------------------
export const agentTools: AgentTool[] = [
  // ------------------------------ Public ------------------------------
  {
    name: 'get_guardemar_services', title: 'Guardemar services and prices', audience: 'public', readOnly: true,
    description: 'Lists Guardemar’s services for villas in the Western Algarve: property management with VAT-inclusive prices, Alojamento Local, renovations and interior design, booking-only management and on-demand concierge.',
    input: z.object({}),
    async handler() {
      const data = {
        company: { name: 'GUARDEMAR', territory: business.territory, contact: { email: business.email, phone: business.phone }, website: 'https://guardemar.com/' },
        services: [
          { id: 'property_management', name: 'Property Management', description: 'Maintenance of the villa: garden, pool, cleaning and repair coordination, with a photo report after each visit. Villas only, from Carvoeiro to Sagres.', url: 'https://guardemar.com/property-management-algarve/' },
          { id: 'alojamento_local', name: 'Alojamento Local', description: hosting.description, url: `https://guardemar.com${hosting.path}` },
          { id: 'renovations_interiors', name: 'Renovations & Interiors', description: 'Painting, tiling and ceramics, minor building works, kitchens, bathrooms, outdoor spaces, interior design and furnishings. Guardemar coordinates suitably qualified contractors from initial assessment to handover; contractors remain responsible for technical work.', pricing: 'Individual written proposal based on the scope, design and coordination fees, supplier costs and applicable VAT.', options: ['Guardemar Refresh', 'Guardemar Renovation', 'Guardemar Interiors', 'Guardemar Turnkey'], url: 'https://guardemar.com/renovations-interiors-algarve/' },
          {
            id: 'booking_management',
            name: 'AL Booking Management Only',
            description: 'Management of online reservations, amendments and cancellations through a channel manager that synchronises availability across major OTAs such as Airbnb, Booking.com and Vrbo. The owner’s local team handles guest arrivals, housekeeping and on-site support.',
            pricing: bookingManagementCommission,
            url: 'https://guardemar.com/#booking-management',
          },
          {
            id: 'micro_services',
            name: 'On-demand services',
            description: 'On-demand concierge before arrival or during a stay. Guardemar checks availability with local providers and confirms the total price, inclusions and cancellation terms before the guest approves the booking.',
            options: microServices,
            url: 'https://guardemar.com/#micro-services',
          },
        ],
        propertyManagement: plans.map((plan) => ({ name: plan.name, visits: plan.visits, monthlyPriceInclVat: plan.grossPrice, monthlyPriceNet: plan.price, description: plan.description, includes: plan.items })),
        billing: { summary: coordinationBilling, documentedVisit: documentedVisitDefinition, currency: 'EUR', vat: 'Prices are shown including VAT at 23%. The net amount is published alongside. Payment is a monthly coordination fee by bank transfer or card, not a subscription and with no lock-in. Third-party providers are billed at cost with no surcharge. The price is the same by bank transfer or by card.' },
        legacyTerms: { note: 'Service orders already accepted remain on General Terms version 2.5. New property-management agreements are not sold as Stripe subscriptions.', terms: `${subscriptionTerms.title}, version ${subscriptionTerms.version}` },
        alojamentoLocal: { name: hosting.name, territory: hosting.territory, pricing: hosting.pricing, acceptance: hosting.acceptance, description: hosting.description, criteria: hosting.criteria, includes: hosting.highlights, notIncluded: hosting.notIncluded },
        bookingManagement: { name: bookingManagement.name, pricing: bookingManagement.pricing, description: bookingManagement.description, url: `https://guardemar.com${bookingManagement.path}` },
        optionalServices: addonServiceCatalogue.filter((service: any) => !service.adminOnly).map((service: any) => ({ id: service.id, name: service.name, fee: service.fee, description: service.description })),
      }
      return { text: `GUARDEMAR looks after villas from Carvoeiro to Sagres: property management from ${formatEuro(plans[0].grossPrice)} a month including VAT (${formatEuro(plans[0].price)} + VAT), Alojamento Local and renovations/interiors by proposal, booking-only management and on-demand services.`, data }
    },
  },
  {
    name: 'check_service_area', title: 'Check service area', audience: 'public', readOnly: true,
    description: 'Checks whether a town or village is inside the Guardemar area for villas, from Carvoeiro to Sagres, for property management, Alojamento Local and renovations/interiors.',
    input: z.object({ locality: z.string().trim().min(2).max(120).describe('Town, village or area where the property is, e.g. "Praia da Luz".') }),
    async handler({ locality }) {
      const area = serviceAreaFor(locality)
      const text = `${locality}: property management ${area.propertyCare ? 'is available' : 'is outside the published area'}; Alojamento Local ${area.hosting ? 'is available for villas there' : 'is not offered there'}. Renovations & Interiors ${area.renovationsInteriors ? 'is available by proposal' : 'is outside the published area'}. Guardemar takes villas and quintas only.`
      return { text, data: { locality, ...area } }
    },
  },
  {
    name: 'request_proposal', openWorld: true, title: 'Request a proposal', audience: 'public', readOnly: false,
    description: 'Sends a proposal or assessment request to Guardemar on behalf of a property owner (property management, Alojamento Local management, renovations and interior design, booking-only management, an on-demand service, or another optional service). Guardemar replies by email. Requires the owner\'s name, email and a short description of the need.',
    input: z.object({
      service: z.enum(['property_management', 'alojamento_local', 'renovations_interiors', 'booking_management', 'micro_services', 'optional_service', 'other']),
      name: z.string().trim().min(2).max(200),
      email,
      phone: z.string().trim().max(50).optional(),
      property_locality: z.string().trim().min(2).max(120),
      property_type: z.enum(['villa', 'quinta']).optional(),
      bedrooms: z.number().int().min(0).max(50).optional(),
      message: z.string().trim().min(5).max(4000).describe('What the owner needs. For renovations and interiors, include the requested works, room/area, preferred timeframe and indicative budget if known. For booking-only management, include estimated annual booking revenue if known. For on-demand services, include the requested service, dates and preferences.'),
      preferred_language: z.string().trim().max(40).optional(),
    }),
    async handler(args, { database }) {
      const request = await recordRequest(database, { origin: 'public', kind: 'proposal', category: args.service, contact_name: args.name, contact_email: args.email, contact_phone: args.phone ?? null, details: args.message, payload: { locality: args.property_locality, propertyType: args.property_type ?? null, bedrooms: args.bedrooms ?? null, language: args.preferred_language ?? null, area: serviceAreaFor(args.property_locality) } })
      await notifyStaff(`Pedido de proposta (${args.service}) — ${request.reference}`, `${args.name} <${args.email}>${args.phone ? ` · ${args.phone}` : ''}\n${args.property_locality}${args.property_type ? ` · ${args.property_type}` : ''}${args.bedrooms !== undefined ? ` · ${args.bedrooms} quartos` : ''}\n\n${args.message}\n\nhttps://guardemar.com/admin/agent-requests`, `agent-${request.id}`)
      return { text: `Request ${request.reference} has been sent to Guardemar. Guardemar will reply to ${args.email}. Keep the reference to check its status with get_request_status.`, data: { reference: request.reference } }
    },
  },
  {
    name: 'get_request_status', title: 'Check a request', audience: 'public', readOnly: true,
    description: 'Returns the status of a request previously sent to Guardemar through an agent, using its reference (GAR-…) and the email address used for it.',
    input: z.object({ reference: z.string().trim().min(6).max(20), email }),
    async handler({ reference, email: address }, { database }) {
      const request = must(await database.from('agent_requests').select('reference,status,kind,category,created_at,updated_at,contact_email').eq('reference', reference.toUpperCase()).maybeSingle(), 'request status')
      if (!request || (request.contact_email ?? '').toLowerCase() !== address.toLowerCase()) throw new AgentError('No request matches this reference and email.')
      const labels: Record<string, string> = { new: 'received, not yet reviewed', acknowledged: 'reviewed by Guardemar', in_progress: 'being handled', closed: 'closed' }
      return { text: `Request ${request.reference} is ${labels[request.status]}.`, data: { reference: request.reference, status: request.status, kind: request.kind, category: request.category, createdAt: request.created_at, updatedAt: request.updated_at } }
    },
  },
  {
    name: 'get_guest_stay_link', title: 'Guest stay page', audience: 'public', readOnly: true,
    description: 'For guests staying at, or about to stay at, a villa whose Alojamento Local Guardemar manages. Returns the link to the Guardemar guest stay page, where the guest signs in with the details Guardemar sent them and sees check-in details, the house guide and local recommendations, and can report a problem, request extras or message Guardemar. No booking details are taken or returned by this tool.',
    input: z.object({}),
    async handler() {
      const data = { url: 'https://guardemar.com/stay/', contact: { email: business.email, phone: business.phone }, emergency: '112' }
      return { text: `Guests can open their stay page at ${data.url} and sign in there with the details Guardemar sent them. For anything urgent, Guardemar is on ${business.phone}; in an emergency, call 112.`, data }
    },
  },
  {
    name: 'get_emergency_contacts', title: 'Emergency contacts in Portugal', audience: 'public', readOnly: true,
    description: 'Emergency and health contacts in Portugal and how to reach Guardemar. 112 is the number for any danger to life, fire, gas leak or serious injury.',
    input: z.object({}),
    async handler() {
      const data = { emergency: { number: '112', use: 'Police, fire, ambulance — any danger to life, fire, gas leak or serious injury.' }, healthAdvice: { name: 'SNS 24 (Portuguese national health line)', number: '808 24 24 24' }, guardemar: { email: business.email, phone: business.phone } }
      return { text: 'In an emergency call 112 first. Non-urgent health advice: SNS 24 on 808 24 24 24. Then let Guardemar know.', data }
    },
  },

  // ------------------------------ Owners ------------------------------
  {
    name: 'owner_list_properties', title: 'My properties', audience: 'owner', readOnly: true,
    description: 'Lists the owner\'s properties cared for by Guardemar, with the care plan status and, for holiday-let villas, the Alojamento Local listing status.',
    input: z.object({}),
    async handler(_args, context) {
      const { database } = context
      const client = await requireOwner(context)
      const properties = must(await database.from('properties').select('id,display_name,locality,property_type,bedrooms,active').in('client_id', client.ids).order('display_name'), 'owner properties') ?? []
      const ids = properties.map((property: any) => property.id)
      const [subscriptions, listings] = ids.length ? await Promise.all([
        database.from('service_subscriptions').select('property_id,plan_code,billing_interval,local_status').in('property_id', ids),
        database.from('hosting_listings').select('property_id,code,status').in('property_id', ids),
      ]) : [{ data: [] }, { data: [] }] as any
      const data = properties.map((property: any) => ({ id: property.id, name: property.display_name, locality: property.locality, type: property.property_type, bedrooms: property.bedrooms, active: property.active, carePlans: (subscriptions.data ?? []).filter((item: any) => item.property_id === property.id).map((item: any) => ({ plan: item.plan_code, billing: item.billing_interval, status: item.local_status })), hosting: (listings.data ?? []).find((item: any) => item.property_id === property.id) ?? null }))
      return { text: data.length ? `${client.first_name}, Guardemar looks after ${data.length} propert${data.length === 1 ? 'y' : 'ies'} for you.` : 'No properties are linked to this account yet.', data: { properties: data } }
    },
  },
  {
    name: 'owner_get_visit_reports', title: 'Visit reports', audience: 'owner', readOnly: true,
    description: 'Returns the owner\'s published Guardemar visit (inspection) reports: date, overall condition (good / attention / urgent) and summary, with a link to the full photo report in the client portal.',
    input: z.object({ property_id: z.string().uuid().optional(), limit: z.number().int().min(1).max(20).optional() }),
    async handler({ property_id, limit }, context) {
      const { database } = context
      const client = await requireOwner(context)
      let propertyIds: string[]
      if (property_id) propertyIds = [(await requireOwnerProperty(database, client.ids, property_id)).id]
      else propertyIds = (must(await database.from('properties').select('id').in('client_id', client.ids), 'owner properties') ?? []).map((row: any) => row.id)
      if (!propertyIds.length) return { text: 'No properties are linked to this account.', data: { reports: [] } }
      const reports = must(await database.from('inspections').select('id,property_id,scheduled_for,published_at,final_condition,client_summary,properties(display_name)').in('property_id', propertyIds).eq('status', 'published').order('scheduled_for', { ascending: false }).limit(limit ?? 5), 'owner reports') ?? []
      const data = reports.map((report: any) => ({ property: (one(report.properties) as any)?.display_name, visitDate: report.scheduled_for?.slice(0, 10), condition: report.final_condition, summary: report.client_summary, fullReport: `https://guardemar.com/portal/inspections/${report.id}/` }))
      return { text: data.length ? `Latest report: ${data[0].property}, ${data[0].visitDate}, condition ${data[0].condition}.` : 'No published visit reports yet.', data: { reports: data } }
    },
  },
  {
    name: 'owner_request_service', openWorld: true, title: 'Request a service', audience: 'owner', readOnly: false,
    description: 'Asks Guardemar for a service at one of the owner\'s properties: an extra visit, arrival preparation, contractor access, cleaning, key handover or any optional service. Guardemar confirms scope and any cost by email before doing anything.',
    input: z.object({ property_id: z.string().uuid(), service: z.string().trim().min(2).max(80).describe('Optional service id from get_guardemar_services, or a short description such as "extra visit" or "arrival preparation".'), details: z.string().trim().min(5).max(4000), preferred_dates: z.string().trim().max(200).optional() }),
    async handler(args, context) {
      const { database } = context
      const client = await requireOwner(context)
      const property = await requireOwnerProperty(database, client.ids, args.property_id)
      const request = await recordRequest(database, { origin: 'owner', kind: 'service', category: args.service, property_id: property.id, client_id: property.client_id, contact_name: `${client.first_name} ${client.last_name}`, contact_email: client.email, details: args.details, payload: { preferredDates: args.preferred_dates ?? null } })
      await notifyStaff(`Pedido de serviço de proprietário — ${request.reference}`, `${client.first_name} ${client.last_name} · ${property.display_name}\nServiço: ${args.service}${args.preferred_dates ? `\nDatas: ${args.preferred_dates}` : ''}\n\n${args.details}\n\nhttps://guardemar.com/admin/agent-requests`, `agent-${request.id}`)
      return { text: `Request ${request.reference} sent. Guardemar will confirm scope and any cost by email (${client.email}) before carrying it out.`, data: { reference: request.reference } }
    },
  },
  {
    name: 'owner_report_issue', openWorld: true, title: 'Report an issue at my property', audience: 'owner', readOnly: false,
    description: 'Reports a problem at one of the owner\'s properties (e.g. alarm alert, leak seen by a neighbour, storm damage). Urgent issues alert Guardemar immediately by email and WhatsApp. Emergency reports include a reminder that 112 is the number for danger to life.',
    input: z.object({ property_id: z.string().uuid(), description: z.string().trim().min(5).max(4000), urgency: z.enum(['normal', 'urgent', 'emergency']) }),
    async handler(args, context) {
      const { database } = context
      const client = await requireOwner(context)
      const property = await requireOwnerProperty(database, client.ids, args.property_id)
      const request = await recordRequest(database, { origin: 'owner', kind: 'issue', urgency: args.urgency, property_id: property.id, client_id: property.client_id, contact_name: `${client.first_name} ${client.last_name}`, contact_email: client.email, details: args.description })
      await notifyStaff(`${args.urgency === 'normal' ? 'Problema' : 'URGENTE'} reportado por proprietário — ${property.display_name}`, `${client.first_name} ${client.last_name} · ${request.reference}\n\n${args.description}\n\nhttps://guardemar.com/admin/agent-requests`, `agent-${request.id}`)
      return { text: `${args.urgency === 'emergency' ? 'If anyone is in danger, call 112 now. ' : ''}Issue ${request.reference} reported to Guardemar${args.urgency === 'normal' ? '' : ' and flagged as urgent'}. Guardemar will contact ${client.email}.`, data: { reference: request.reference } }
    },
  },
  {
    name: 'owner_get_hosting_calendar', title: 'Holiday-let calendar and income', audience: 'owner', readOnly: true,
    description: 'For an owner whose villa Guardemar manages as Alojamento Local: bookings (dates, nights, channel, number of guests, stay amount) and blocked dates for a date range. Guest identities are not shared.',
    input: z.object({ property_id: z.string().uuid(), from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(), to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional() }),
    async handler(args, context) {
      const { database } = context
      const client = await requireOwner(context)
      const property = await requireOwnerProperty(database, client.ids, args.property_id)
      const listing = must(await database.from('hosting_listings').select('id,code,status').eq('property_id', property.id).maybeSingle(), 'owner listing')
      if (!listing) throw new AgentError('Guardemar does not manage Alojamento Local for this property.')
      const from = args.from ?? todayLisbon()
      const to = args.to ?? addDays(from, 180)
      const [bookings, blocks] = await Promise.all([
        database.from('hosting_bookings').select('arrival_date,departure_date,nights,channel,adults,children,infants,total_amount,ota_commission,currency').eq('listing_id', listing.id).neq('status', 'cancelled').lte('arrival_date', to).gte('departure_date', from).order('arrival_date'),
        database.from('hosting_blocks').select('start_date,end_date,reason').eq('listing_id', listing.id).lte('start_date', to).gte('end_date', from).order('start_date'),
      ])
      const stays = must(bookings, 'owner bookings') ?? []
      const nights = stays.reduce((sum: number, stay: any) => sum + stay.nights, 0)
      return { text: `${property.display_name}: ${stays.length} booking${stays.length === 1 ? '' : 's'} (${nights} nights) between ${from} and ${to}.`, data: { listing: listing.code, status: listing.status, from, to, bookings: stays.map((stay: any) => ({ arrival: stay.arrival_date, departure: stay.departure_date, nights: stay.nights, channel: stay.channel, guests: stay.adults + stay.children, infants: stay.infants, stayAmount: stay.total_amount, channelCommission: stay.ota_commission, currency: stay.currency })), blockedDates: must(blocks, 'owner blocks') ?? [] } }
    },
  },
  {
    name: 'owner_block_dates', openWorld: true, title: 'Block dates for my own stay', audience: 'owner', readOnly: false,
    description: 'Blocks dates on an Alojamento Local villa managed by Guardemar for the owner\'s own use. Fails if the dates overlap an existing guest booking. Guardemar is alerted to close the same dates on every booking channel.',
    input: z.object({ property_id: z.string().uuid(), start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).describe('Departure day (the night before is the last blocked night).'), notes: z.string().trim().max(500).optional() }),
    async handler(args, context) {
      const { database } = context
      if (args.end_date <= args.start_date) throw new AgentError('The end date must be after the start date.')
      if (args.start_date < todayLisbon()) throw new AgentError('Dates in the past cannot be blocked.')
      const client = await requireOwner(context)
      const property = await requireOwnerProperty(database, client.ids, args.property_id)
      const listing = must(await database.from('hosting_listings').select('id,code').eq('property_id', property.id).maybeSingle(), 'owner listing')
      if (!listing) throw new AgentError('Guardemar does not manage Alojamento Local for this property.')
      const overlap = must(await database.from('hosting_bookings').select('arrival_date,departure_date').eq('listing_id', listing.id).neq('status', 'cancelled').lt('arrival_date', args.end_date).gt('departure_date', args.start_date).limit(1), 'owner overlap') ?? []
      if (overlap.length) throw new AgentError(`These dates overlap a guest booking (${overlap[0].arrival_date} to ${overlap[0].departure_date}). Contact Guardemar to discuss.`)
      must(await database.from('hosting_blocks').insert({ listing_id: listing.id, start_date: args.start_date, end_date: args.end_date, reason: 'owner', notes: args.notes ?? 'Requested by the owner through the Guardemar agent' }), 'owner block')
      const request = await recordRequest(database, { origin: 'owner', kind: 'block', listing_id: listing.id, property_id: property.id, client_id: property.client_id, contact_name: `${client.first_name} ${client.last_name}`, contact_email: client.email, details: `Owner stay ${args.start_date} → ${args.end_date}${args.notes ? ` — ${args.notes}` : ''}` })
      await notifyStaff(`Proprietário bloqueou datas — ${listing.code}`, `${client.first_name} ${client.last_name}: ${args.start_date} → ${args.end_date}\nFechar estas datas em todos os canais.\n\nhttps://guardemar.com/admin/bookings`, `agent-${request.id}`)
      return { text: `Dates ${args.start_date} to ${args.end_date} are blocked for your own use at ${property.display_name}. Guardemar will close them on every booking channel.`, data: { reference: request.reference } }
    },
  },

  // ------------------------------ Guests ------------------------------
  {
    name: 'guest_verify_stay', title: 'Find my stay', audience: 'guest', readOnly: true,
    description: 'For guests staying at a villa whose Alojamento Local Guardemar manages. Confirms the stay using the guest access code and surname, and returns the property, dates and check-in/check-out times. The other guest_ tools take the same two details.',
    input: z.object(guestIdentity),
    async handler({ access_code, last_name }, { database }) {
      const { booking, listing, property } = await requireGuest(database, access_code, last_name)
      const data = { property: property?.display_name, area: property?.locality, arrival: booking.arrival_date, departure: booking.departure_date, nights: booking.nights, checkInFrom: hhmm(listing?.checkin_time), checkOutBy: hhmm(listing?.checkout_time), expectedArrivalTime: hhmm(booking.arrival_time), guests: { adults: booking.adults, children: booking.children, infants: booking.infants }, checkInIsInPerson: true }
      return { text: `Stay found: ${data.property}, ${data.arrival} to ${data.departure} (${data.nights} nights). Check-in from ${data.checkInFrom}, in person with Guardemar; check-out by ${data.checkOutBy}.`, data }
    },
  },
  {
    name: 'guest_get_arrival_info', title: 'Arrival information', audience: 'guest', readOnly: true,
    description: 'Where and when to meet Guardemar for the in-person check-in, directions and parking for the guest\'s villa.',
    input: z.object(guestIdentity),
    async handler({ access_code, last_name }, { database }) {
      const { booking, listing } = await requireGuest(database, access_code, last_name)
      const guide = await guideFor(database, listing.id)
      const data = { checkInFrom: hhmm(listing.checkin_time), arrivalDate: booking.arrival_date, expectedArrivalTime: hhmm(booking.arrival_time), meetingPoint: guide?.meeting_point ?? null, directions: guide?.directions ?? null, mapLink: guide?.directions_url ?? null, parking: guide?.parking ?? null, welcome: guide?.welcome_message ?? null, contact: { email: business.email, phone: business.phone } }
      return { text: guide?.meeting_point ? `Check-in is in person from ${data.checkInFrom} on ${data.arrivalDate}. Meeting point: ${guide.meeting_point}` : `Check-in is in person from ${data.checkInFrom} on ${data.arrivalDate}. Guardemar will confirm the meeting point; let them know your arrival time with guest_set_arrival_time.`, data }
    },
  },
  {
    name: 'guest_set_arrival_time', openWorld: true, title: 'Tell Guardemar my arrival time', audience: 'guest', readOnly: false,
    description: 'Records the guest\'s expected arrival time at the villa so Guardemar can meet them for the in-person check-in, and alerts Guardemar.',
    input: z.object({ ...guestIdentity, arrival_time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).describe('24-hour time, e.g. 17:30'), flight_or_notes: z.string().trim().max(500).optional() }),
    async handler(args, { database }) {
      const { booking, listing } = await requireGuest(database, args.access_code, args.last_name)
      must(await database.from('hosting_bookings').update({ arrival_time: args.arrival_time }).eq('id', booking.id), 'arrival time')
      const request = await recordRequest(database, { origin: 'guest', kind: 'arrival_time', booking_id: booking.id, listing_id: listing.id, contact_name: [booking.guest_first_name, booking.guest_last_name].filter(Boolean).join(' '), contact_email: booking.guest_email, details: `Arrival ${booking.arrival_date} at ${args.arrival_time}${args.flight_or_notes ? ` — ${args.flight_or_notes}` : ''}` })
      await notifyStaff(`Hora de chegada — ${listing.code}`, `${booking.guest_last_name ?? 'Hóspede'}: chegada ${booking.arrival_date} às ${args.arrival_time}${args.flight_or_notes ? `\n${args.flight_or_notes}` : ''}\n\nhttps://guardemar.com/admin/bookings/${booking.id}`, `agent-${request.id}`)
      return { text: `Thank you. Guardemar has your arrival time (${args.arrival_time} on ${booking.arrival_date}) and will meet you for check-in.` }
    },
  },
  {
    name: 'guest_get_house_guide', title: 'House guide', audience: 'guest', readOnly: true,
    description: 'The villa\'s house guide: how things work, house rules, pool and outdoor areas, rubbish and recycling, check-out instructions, and the wifi details (available from the arrival day).',
    input: z.object(guestIdentity),
    async handler({ access_code, last_name }, { database }) {
      const { booking, listing, today } = await requireGuest(database, access_code, last_name)
      const guide = await guideFor(database, listing.id)
      if (!guide) return { text: 'Guardemar is preparing the house guide for this villa and will walk you through everything at check-in.', data: {} }
      const wifiAvailable = today >= booking.arrival_date
      const data = { houseGuide: guide.house_guide, houseRules: guide.house_rules, poolAndOutdoor: guide.pool_and_outdoor, wasteAndRecycling: guide.waste_and_recycling, checkOut: { by: hhmm(listing.checkout_time), instructions: guide.checkout_instructions }, wifi: wifiAvailable ? { network: guide.wifi_network, password: guide.wifi_password } : 'Available from the arrival day.', emergencyNotes: guide.emergency_notes }
      return { text: 'House guide for your stay is in the structured data.', data }
    },
  },
  {
    name: 'guest_get_local_recommendations', title: 'Local recommendations', audience: 'guest', readOnly: true,
    description: 'Guardemar\'s own recommendations near the guest\'s villa: restaurants, beaches, shops, activities and services.',
    input: z.object({ ...guestIdentity, category: z.string().trim().max(60).optional().describe('Optional filter, e.g. "restaurant", "beach", "supermarket".') }),
    async handler({ access_code, last_name, category }, { database }) {
      const { listing } = await requireGuest(database, access_code, last_name)
      const guide = await guideFor(database, listing.id)
      const all = Array.isArray(guide?.recommendations) ? guide!.recommendations : []
      const items = category ? all.filter((item: any) => normaliseName(item.category).includes(normaliseName(category))) : all
      return { text: items.length ? `${items.length} recommendation${items.length === 1 ? '' : 's'} from Guardemar.` : 'Guardemar has not published recommendations for this category yet; ask through guest_send_message.', data: { recommendations: items } }
    },
  },
  {
    name: 'guest_report_problem', openWorld: true, title: 'Report a problem in the villa', audience: 'guest', readOnly: false,
    description: 'Reports a problem during the stay (e.g. no hot water, power cut, pool issue, something broken). Urgent and emergency problems alert Guardemar immediately by email and WhatsApp. Emergency reports include a reminder that 112 is the number for fire, gas, injury or any danger to life.',
    input: z.object({ ...guestIdentity, description: z.string().trim().min(5).max(4000), urgency: z.enum(['normal', 'urgent', 'emergency']).describe('emergency = danger or major damage (water flooding, no power at night); urgent = needs attention today; normal = can wait.'), where_in_house: z.string().trim().max(120).optional() }),
    async handler(args, { database }) {
      const { booking, listing, property } = await requireGuest(database, args.access_code, args.last_name)
      const request = await recordRequest(database, { origin: 'guest', kind: 'issue', urgency: args.urgency, booking_id: booking.id, listing_id: listing.id, contact_name: [booking.guest_first_name, booking.guest_last_name].filter(Boolean).join(' '), contact_email: booking.guest_email, contact_phone: booking.guest_phone, details: args.description, payload: { where: args.where_in_house ?? null } })
      await notifyStaff(`${args.urgency === 'normal' ? 'Problema' : args.urgency === 'urgent' ? 'URGENTE' : 'EMERGÊNCIA'} hóspede — ${listing.code}`, `${property?.display_name} · ${booking.guest_last_name ?? ''} ${booking.guest_phone ?? ''}\n${args.where_in_house ? `Local: ${args.where_in_house}\n` : ''}\n${args.description}\n\nhttps://guardemar.com/admin/bookings/${booking.id}`, `agent-${request.id}`)
      const prefix = args.urgency === 'emergency' ? 'If anyone is in danger, call 112 now. ' : ''
      return { text: `${prefix}Problem ${request.reference} reported to Guardemar${args.urgency === 'normal' ? '' : ' as ' + args.urgency}. Guardemar will contact you. You can also reach Guardemar on ${business.phone}.`, data: { reference: request.reference } }
    },
  },
  {
    name: 'guest_request_extra', openWorld: true, title: 'Request an extra', audience: 'guest', readOnly: false,
    description: 'Requests a guest extra before arrival or during the stay, including bike hire, boat trips, private chef, babysitting and pre-arrival groceries. Guardemar checks availability and confirms the price and terms before the guest approves.',
    input: z.object({ ...guestIdentity, extra: z.enum(['late_checkout', 'early_checkin', 'extra_cleaning', 'airport_transfer', ...microServices.map(({ id }) => id), 'other']), details: z.string().trim().min(3).max(4000), preferred_time: z.string().trim().max(200).optional() }),
    async handler(args, { database }) {
      const { booking, listing } = await requireGuest(database, args.access_code, args.last_name)
      const request = await recordRequest(database, { origin: 'guest', kind: 'extra', category: args.extra, booking_id: booking.id, listing_id: listing.id, contact_name: [booking.guest_first_name, booking.guest_last_name].filter(Boolean).join(' '), contact_email: booking.guest_email, contact_phone: booking.guest_phone, details: args.details, payload: { preferredTime: args.preferred_time ?? null } })
      await notifyStaff(`Pedido de extra (${args.extra}) — ${listing.code}`, `${booking.guest_last_name ?? 'Hóspede'} · estadia ${booking.arrival_date} → ${booking.departure_date}${args.preferred_time ? `\nQuando: ${args.preferred_time}` : ''}\n\n${args.details}\n\nhttps://guardemar.com/admin/bookings/${booking.id}`, `agent-${request.id}`)
      return { text: `Request ${request.reference} sent. It is not confirmed yet: Guardemar will check availability and confirm any cost with you first.`, data: { reference: request.reference } }
    },
  },
  {
    name: 'guest_send_message', openWorld: true, title: 'Message Guardemar', audience: 'guest', readOnly: false,
    description: 'Sends a free-text message from the guest to Guardemar about their stay.',
    input: z.object({ ...guestIdentity, message: z.string().trim().min(2).max(4000) }),
    async handler(args, { database }) {
      const { booking, listing } = await requireGuest(database, args.access_code, args.last_name)
      const request = await recordRequest(database, { origin: 'guest', kind: 'message', booking_id: booking.id, listing_id: listing.id, contact_name: [booking.guest_first_name, booking.guest_last_name].filter(Boolean).join(' '), contact_email: booking.guest_email, contact_phone: booking.guest_phone, details: args.message })
      await notifyStaff(`Mensagem de hóspede — ${listing.code}`, `${booking.guest_last_name ?? 'Hóspede'}:\n\n${args.message}\n\nhttps://guardemar.com/admin/bookings/${booking.id}`, `agent-${request.id}`)
      return { text: `Message sent to Guardemar (${request.reference}). They will reply by email${booking.guest_phone ? ' or phone' : ''}.`, data: { reference: request.reference } }
    },
  },
]

export const serverInstructions = `GUARDEMAR maintains villas and runs Alojamento Local from Carvoeiro to Sagres. It also coordinates renovations and interior design, and offers booking-only management and on-demand concierge. Villas and quintas only.
- Use get_guardemar_services for property management, Alojamento Local, renovations and interior design, booking-only management and on-demand services. Villas and quintas only, from Carvoeiro to Sagres. Use request_proposal for owner enquiries. Use check_service_area before suggesting a town.
- Owner tools (owner_*) require the Guardemar customer to be signed in through OAuth with their Guardemar client portal account. They are also available on https://guardemar.com/mcp/owners, which asks for sign-in when connecting.
- Guests of Guardemar villas: get_guest_stay_link returns the link to the guest stay page on guardemar.com.
- 112 is the emergency number in Portugal. Prices, extras and bookings are confirmed by Guardemar by email. ${contactLine}`
