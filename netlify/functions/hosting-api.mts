// GUARDEMAR HOSTING — Operations API for listings, channel connections, bookings and blocks.
import type { Config } from '@netlify/functions'
import { z } from 'zod'

import { alertBooking, guestAccessCode, hostingChannels, syncIcalChannel } from './_hosting-shared.mts'
import { authenticate, environment, HttpError, json, type AuthContext } from './_subscription-shared.mts'

const optionalText = (max: number) => z.string().trim().max(max).optional().or(z.literal('')).transform((value) => value || null)
const time = z.string().regex(/^\d{2}:\d{2}$/)
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)

const listingInput = z.object({
  propertyId: z.string().uuid(),
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9][A-Z0-9-]{1,19}$/, 'Use 2–20 letters, numbers or hyphens.'),
  status: z.enum(['onboarding', 'active', 'paused', 'archived']).default('onboarding'),
  alRegistration: optionalText(60),
  maxGuests: z.number().int().min(1).max(60).nullable().optional(),
  checkinTime: time.default('16:00'),
  checkoutTime: time.default('10:00'),
  managementFeePct: z.number().min(0).max(100).nullable().optional(),
  channexPropertyId: optionalText(80),
  internalNotes: optionalText(4000),
})
const listingPatch = listingInput.omit({ propertyId: true }).partial()

const channelInput = z.object({
  channel: z.enum(hostingChannels),
  method: z.enum(['channex', 'ical', 'manual']),
  externalListingId: optionalText(120),
  icalUrl: z.string().trim().url().startsWith('https://').optional().or(z.literal('')).transform((value) => value || null),
  active: z.boolean().optional(),
}).refine((value) => value.method !== 'ical' || value.icalUrl, { message: 'An https iCal link is required.', path: ['icalUrl'] })

const bookingInput = z.object({
  listingId: z.string().uuid(),
  channel: z.enum(hostingChannels).default('direct'),
  arrivalDate: date,
  departureDate: date,
  arrivalTime: time.optional().or(z.literal('')).transform((value) => value || null),
  adults: z.number().int().min(1).max(60),
  children: z.number().int().min(0).max(60).default(0),
  infants: z.number().int().min(0).max(20).default(0),
  childrenAges: z.array(z.number().int().min(0).max(17)).max(60).default([]),
  totalAmount: z.number().min(0).max(10_000_000).nullable().optional(),
  currency: z.string().regex(/^[A-Z]{3}$/).default('EUR'),
  otaReservationCode: optionalText(80),
  guestFirstName: z.string().trim().min(1).max(100),
  guestLastName: z.string().trim().min(1).max(100),
  guestEmail: z.string().trim().email().max(254).optional().or(z.literal('')).transform((value) => value || null),
  guestPhone: optionalText(50),
  guestCountry: optionalText(80),
  guestLanguage: optionalText(40),
  guestNotes: optionalText(4000),
  internalNotes: optionalText(4000),
  guests: z.array(z.object({ firstName: optionalText(100), lastName: optionalText(100), age: z.number().int().min(0).max(120).nullable().optional() })).max(60).default([]),
}).refine((value) => value.departureDate > value.arrivalDate, { message: 'Departure must be after arrival.', path: ['departureDate'] })

const bookingPatch = z.object({
  internalNotes: optionalText(4000),
  sibaReported: z.boolean().optional(),
  arrivalTime: time.optional().or(z.literal('')).transform((value) => value || null),
  cancel: z.literal(true).optional(),
}).strict()

const blockInput = z.object({
  startDate: date, endDate: date, reason: z.enum(['owner', 'maintenance', 'other']).default('owner'), notes: optionalText(1000),
}).refine((value) => value.endDate > value.startDate, { message: 'End date must be after start date.', path: ['endDate'] })

const recommendation = z.object({ name: z.string().trim().min(1).max(160), category: z.string().trim().min(1).max(60), description: z.string().trim().max(600).optional().default(''), url: z.string().trim().url().startsWith('https://').optional().or(z.literal('')) })
const guideText = (max: number) => z.string().trim().max(max).nullable().optional().transform((value) => value || null)
const guideInput = z.object({
  welcome_message: guideText(4000), meeting_point: guideText(2000), directions: guideText(4000),
  directions_url: z.string().trim().url().startsWith('https://').nullable().optional().or(z.literal('')).transform((value) => value || null),
  parking: guideText(2000), wifi_network: guideText(120), wifi_password: guideText(120), house_guide: guideText(12000), house_rules: guideText(6000),
  pool_and_outdoor: guideText(4000), waste_and_recycling: guideText(2000), checkout_instructions: guideText(4000), emergency_notes: guideText(2000),
  recommendations: z.array(recommendation).max(60).default([]),
}).strict()

function staff(auth: AuthContext) {
  if (auth.role !== 'staff' && auth.role !== 'admin') throw new HttpError(403, 'Staff access is required.', 'AUTHORIZATION_ERROR')
}

// The Supabase client is untyped in this project; callers check for missing rows.
function ok(result: { data: any; error: { code?: string; message?: string } | null }): any {
  if (!result.error) return result.data
  if (result.error.code === '23P01') throw new HttpError(409, 'These dates overlap an existing active stay on this listing.', 'OVERLAP')
  if (result.error.code === '23505') throw new HttpError(409, 'This record already exists (code, property or channel is already in use).', 'DUPLICATE')
  if (result.error.code === '42501') throw new HttpError(403, 'You do not have access to this record.', 'AUTHORIZATION_ERROR')
  console.error('hosting_database_error', result.error)
  throw new HttpError(500, 'The hosting record could not be saved.', 'DATABASE_ERROR')
}

const one = <T,>(value: T | T[] | null | undefined) => (Array.isArray(value) ? value[0] ?? null : value ?? null)
const listingColumns = 'id,code,status,al_registration,max_guests,checkin_time,checkout_time,management_fee_pct,channex_property_id,internal_notes,created_at,properties(id,display_name,locality,municipality,bedrooms,bathrooms,has_pool,clients(first_name,last_name))'
const bookingColumns = 'id,booking_reference,listing_id,channel,source,status,arrival_date,departure_date,nights,adults,children,infants,total_amount,currency,guest_first_name,guest_last_name,ota_reservation_code,siba_reported,created_at,hosting_listings(code,properties(display_name))'

function shapeListing(row: any) {
  const property = one(row.properties) as any
  const client = one(property?.clients) as any
  return { ...row, properties: undefined, property: property ? { id: property.id, displayName: property.display_name, locality: property.locality, municipality: property.municipality, bedrooms: property.bedrooms, bathrooms: property.bathrooms, hasPool: property.has_pool } : null, ownerName: client ? `${client.first_name} ${client.last_name}`.trim() : null }
}
function shapeBooking(row: any) {
  const listing = one(row.hosting_listings) as any
  return { ...row, hosting_listings: undefined, listingCode: listing?.code ?? null, propertyName: (one(listing?.properties) as any)?.display_name ?? null }
}

export async function handleHostingRequest(req: Request) {
  try {
    if (!['GET', 'POST', 'PATCH', 'DELETE'].includes(req.method)) throw new HttpError(405, 'Method not allowed.')
    if (Number(req.headers.get('content-length') ?? 0) > 100_000) throw new HttpError(413, 'Request is too large.')
    const auth = await authenticate(req)
    staff(auth)
    const database = auth.database
    const url = new URL(req.url)
    const path = url.pathname.replace(/^\/api\/hosting\/?/, '').replace(/\/$/, '')
    const body = async () => (req.method === 'GET' || req.method === 'DELETE' ? {} : await req.json())
    let match: RegExpMatchArray | null

    if (req.method === 'GET' && path === 'status') {
      return json({ channexConfigured: Boolean(environment('CHANNEX_API_KEY') && environment('CHANNEX_WEBHOOK_SECRET')), whatsappConfigured: Boolean(environment('WHATSAPP_TOKEN') && environment('WHATSAPP_PHONE_NUMBER_ID') && environment('HOSTING_ALERT_WHATSAPP')), emailConfigured: Boolean(environment('RESEND_API_KEY')) })
    }

    // ---------------- Listings ----------------
    if (req.method === 'GET' && path === 'listings') {
      const listings = ok(await database.from('hosting_listings').select(listingColumns).order('code')) ?? []
      const today = new Date().toISOString().slice(0, 10)
      const upcoming = ok(await database.from('hosting_bookings').select('listing_id,arrival_date').neq('status', 'cancelled').gte('departure_date', today).order('arrival_date')) ?? []
      const channels = ok(await database.from('hosting_channels').select('listing_id,channel,active')) ?? []
      return json({ listings: listings.map((row: any) => ({ ...shapeListing(row), nextArrival: upcoming.find((item: any) => item.listing_id === row.id)?.arrival_date ?? null, channels: channels.filter((item: any) => item.listing_id === row.id && item.active).map((item: any) => item.channel) })) })
    }
    if (req.method === 'GET' && path === 'listings/available-properties') {
      const taken = (ok(await database.from('hosting_listings').select('property_id')) ?? []).map((row: any) => row.property_id)
      let query = database.from('properties').select('id,display_name,locality,bedrooms,property_type,clients(first_name,last_name)').eq('active', true).order('display_name')
      if (taken.length) query = query.not('id', 'in', `(${taken.join(',')})`)
      const properties = ok(await query) ?? []
      return json({ properties: properties.map((row: any) => { const client = one(row.clients) as any; return { id: row.id, displayName: row.display_name, locality: row.locality, bedrooms: row.bedrooms, propertyType: row.property_type, ownerName: client ? `${client.first_name} ${client.last_name}`.trim() : null } }) })
    }
    if (req.method === 'POST' && path === 'listings') {
      const input = listingInput.parse(await body())
      const listing = ok(await database.from('hosting_listings').insert({ property_id: input.propertyId, code: input.code, status: input.status, al_registration: input.alRegistration, max_guests: input.maxGuests ?? null, checkin_time: input.checkinTime, checkout_time: input.checkoutTime, management_fee_pct: input.managementFeePct ?? null, channex_property_id: input.channexPropertyId, internal_notes: input.internalNotes }).select('id').single())
      await database.from('audit_events').insert({ actor_user_id: auth.user.id, event_type: 'HOSTING_LISTING_CREATED', entity_type: 'hosting_listing', entity_id: listing.id, metadata: { code: input.code } })
      return json({ listing }, { status: 201 })
    }
    if ((match = path.match(/^listings\/([\w-]+)$/))) {
      const id = z.string().uuid().parse(match[1])
      if (req.method === 'PATCH') {
        const input = listingPatch.parse(await body())
        const patch: Record<string, unknown> = {}
        if (input.code !== undefined) patch.code = input.code
        if (input.status !== undefined) patch.status = input.status
        if (input.alRegistration !== undefined) patch.al_registration = input.alRegistration
        if (input.maxGuests !== undefined) patch.max_guests = input.maxGuests
        if (input.checkinTime !== undefined) patch.checkin_time = input.checkinTime
        if (input.checkoutTime !== undefined) patch.checkout_time = input.checkoutTime
        if (input.managementFeePct !== undefined) patch.management_fee_pct = input.managementFeePct
        if (input.channexPropertyId !== undefined) patch.channex_property_id = input.channexPropertyId
        if (input.internalNotes !== undefined) patch.internal_notes = input.internalNotes
        ok(await database.from('hosting_listings').update(patch).eq('id', id))
        return json({ saved: true })
      }
      if (req.method !== 'GET') throw new HttpError(405, 'Method not allowed.')
      const listing = ok(await database.from('hosting_listings').select(listingColumns).eq('id', id).maybeSingle())
      if (!listing) throw new HttpError(404, 'Listing not found.', 'NOT_FOUND')
      const today = new Date().toISOString().slice(0, 10)
      const [channels, bookings, blocks] = await Promise.all([
        database.from('hosting_channels').select('id,channel,method,external_listing_id,ical_url,active,last_sync_at,last_error').eq('listing_id', id).order('channel'),
        database.from('hosting_bookings').select(bookingColumns).eq('listing_id', id).gte('departure_date', today).order('arrival_date').limit(100),
        database.from('hosting_blocks').select('id,start_date,end_date,reason,notes').eq('listing_id', id).gte('end_date', today).order('start_date'),
      ])
      return json({ listing: shapeListing(listing), channels: ok(channels), bookings: (ok(bookings) ?? []).map(shapeBooking), blocks: ok(blocks) })
    }

    // ---------------- Channels ----------------
    if (req.method === 'POST' && (match = path.match(/^listings\/([\w-]+)\/channels$/))) {
      const listingId = z.string().uuid().parse(match[1])
      const input = channelInput.parse(await body())
      const channel = ok(await database.from('hosting_channels').insert({ listing_id: listingId, channel: input.channel, method: input.method, external_listing_id: input.externalListingId, ical_url: input.method === 'ical' ? input.icalUrl : null, active: input.active ?? true }).select('id').single())
      return json({ channel }, { status: 201 })
    }
    if ((match = path.match(/^channels\/([\w-]+)$/))) {
      const id = z.string().uuid().parse(match[1])
      if (req.method === 'DELETE') { ok(await database.from('hosting_channels').delete().eq('id', id)); return json({ deleted: true }) }
      if (req.method !== 'PATCH') throw new HttpError(405, 'Method not allowed.')
      const input = z.object({ active: z.boolean().optional(), externalListingId: optionalText(120), icalUrl: z.string().trim().url().startsWith('https://').optional() }).strict().parse(await body())
      const patch: Record<string, unknown> = {}
      if (input.active !== undefined) patch.active = input.active
      if (input.externalListingId !== undefined) patch.external_listing_id = input.externalListingId
      if (input.icalUrl !== undefined) patch.ical_url = input.icalUrl
      ok(await database.from('hosting_channels').update(patch).eq('id', id))
      return json({ saved: true })
    }
    if (req.method === 'POST' && (match = path.match(/^channels\/([\w-]+)\/sync$/))) {
      const id = z.string().uuid().parse(match[1])
      const channel = ok(await database.from('hosting_channels').select('id,listing_id,channel,method,ical_url').eq('id', id).maybeSingle())
      if (!channel || channel.method !== 'ical' || !channel.ical_url) throw new HttpError(400, 'Only iCal connections can be synchronised manually.')
      try {
        const result = await syncIcalChannel(database, channel)
        for (const bookingId of [...result.created, ...result.cancelled]) await alertBooking(database, bookingId)
        return json(result)
      } catch (error) {
        await database.from('hosting_channels').update({ last_error: error instanceof Error ? error.message : String(error) }).eq('id', id)
        throw new HttpError(502, 'The iCal link could not be read. Check the link and try again.', 'ICAL_ERROR')
      }
    }

    // ---------------- Blocks ----------------
    if (req.method === 'POST' && (match = path.match(/^listings\/([\w-]+)\/blocks$/))) {
      const listingId = z.string().uuid().parse(match[1])
      const input = blockInput.parse(await body())
      const overlap = ok(await database.from('hosting_bookings').select('id').eq('listing_id', listingId).neq('status', 'cancelled').lt('arrival_date', input.endDate).gt('departure_date', input.startDate).limit(1))
      if (overlap?.length) throw new HttpError(409, 'These dates overlap an existing booking.', 'OVERLAP')
      const block = ok(await database.from('hosting_blocks').insert({ listing_id: listingId, start_date: input.startDate, end_date: input.endDate, reason: input.reason, notes: input.notes, created_by: auth.user.id }).select('id').single())
      return json({ block }, { status: 201 })
    }
    if (req.method === 'DELETE' && (match = path.match(/^blocks\/([\w-]+)$/))) {
      ok(await database.from('hosting_blocks').delete().eq('id', z.string().uuid().parse(match[1])))
      return json({ deleted: true })
    }

    // ---------------- Bookings ----------------
    if (req.method === 'GET' && path === 'bookings') {
      const params = z.object({ from: date.optional(), to: date.optional(), listingId: z.string().uuid().optional(), status: z.enum(['active', 'cancelled', 'all']).default('active') }).parse(Object.fromEntries(url.searchParams))
      let query = database.from('hosting_bookings').select(bookingColumns).order('arrival_date').limit(500)
      if (params.from) query = query.gte('departure_date', params.from)
      if (params.to) query = query.lte('arrival_date', params.to)
      if (params.listingId) query = query.eq('listing_id', params.listingId)
      if (params.status === 'active') query = query.neq('status', 'cancelled')
      if (params.status === 'cancelled') query = query.eq('status', 'cancelled')
      const listings = ok(await database.from('hosting_listings').select('id,code,properties(display_name)').neq('status', 'archived').order('code')) ?? []
      const blocks = ok(await (() => { let q = database.from('hosting_blocks').select('id,listing_id,start_date,end_date,reason'); if (params.from) q = q.gte('end_date', params.from); if (params.to) q = q.lte('start_date', params.to); if (params.listingId) q = q.eq('listing_id', params.listingId); return q })()) ?? []
      return json({ bookings: (ok(await query) ?? []).map(shapeBooking), blocks, listings: listings.map((row: any) => ({ id: row.id, code: row.code, propertyName: (one(row.properties) as any)?.display_name ?? null })) })
    }
    if (req.method === 'POST' && path === 'bookings') {
      const input = bookingInput.parse(await body())
      const blocked = ok(await database.from('hosting_blocks').select('id').eq('listing_id', input.listingId).lt('start_date', input.departureDate).gt('end_date', input.arrivalDate).limit(1))
      if (blocked?.length) throw new HttpError(409, 'These dates overlap a block on this listing.', 'OVERLAP')
      const externalId = `manual:${crypto.randomUUID()}`
      const booking = ok(await database.from('hosting_bookings').insert({
        listing_id: input.listingId, channel: input.channel, source: 'manual', external_unique_id: externalId, status: 'confirmed',
        arrival_date: input.arrivalDate, departure_date: input.departureDate, arrival_time: input.arrivalTime,
        adults: input.adults, children: input.children, infants: input.infants, children_ages: input.childrenAges,
        total_amount: input.totalAmount ?? null, currency: input.currency, ota_reservation_code: input.otaReservationCode,
        guest_first_name: input.guestFirstName, guest_last_name: input.guestLastName, guest_email: input.guestEmail, guest_phone: input.guestPhone,
        guest_country: input.guestCountry, guest_language: input.guestLanguage, guest_notes: input.guestNotes, internal_notes: input.internalNotes,
        guest_access_code: guestAccessCode(),
      }).select('id').single())
      const guests = input.guests.filter((guest: (typeof input.guests)[number]) => guest.firstName || guest.lastName)
      if (guests.length) ok(await database.from('hosting_booking_guests').insert(guests.map((guest) => ({ booking_id: booking.id, first_name: guest.firstName, last_name: guest.lastName, age: guest.age ?? null }))))
      await database.from('audit_events').insert({ actor_user_id: auth.user.id, event_type: 'HOSTING_BOOKING_CREATED', entity_type: 'hosting_booking', entity_id: booking.id, metadata: { source: 'manual' } })
      await alertBooking(database, booking.id)
      return json({ booking }, { status: 201 })
    }
    if ((match = path.match(/^bookings\/([\w-]+)$/))) {
      const id = z.string().uuid().parse(match[1])
      if (req.method === 'PATCH') {
        const input = bookingPatch.parse(await body())
        const current = ok(await database.from('hosting_bookings').select('id,source,status').eq('id', id).maybeSingle())
        if (!current) throw new HttpError(404, 'Booking not found.', 'NOT_FOUND')
        const patch: Record<string, unknown> = {}
        if (input.internalNotes !== undefined) patch.internal_notes = input.internalNotes
        if (input.sibaReported !== undefined) patch.siba_reported = input.sibaReported
        if (input.arrivalTime !== undefined) patch.arrival_time = input.arrivalTime
        if (input.cancel) {
          if (current.source !== 'manual') throw new HttpError(409, 'Channel bookings must be cancelled on the channel; the cancellation will arrive automatically.', 'CHANNEL_BOOKING')
          patch.status = 'cancelled'; patch.cancelled_at = new Date().toISOString()
        }
        ok(await database.from('hosting_bookings').update(patch).eq('id', id))
        if (input.cancel) await alertBooking(database, id)
        return json({ saved: true })
      }
      if (req.method !== 'GET') throw new HttpError(405, 'Method not allowed.')
      const booking = ok(await database.from('hosting_bookings').select('*,hosting_listings(code,checkin_time,checkout_time,properties(display_name,locality))').eq('id', id).maybeSingle()) as any
      if (!booking) throw new HttpError(404, 'Booking not found.', 'NOT_FOUND')
      const [guests, revisions] = await Promise.all([
        database.from('hosting_booking_guests').select('id,first_name,last_name,age').eq('booking_id', id).order('created_at'),
        database.from('hosting_booking_revisions').select('revision_id,source,status,received_at,processed_at,acknowledged_at,error').eq('booking_id', id).order('received_at', { ascending: false }),
      ])
      const listing = one(booking.hosting_listings) as any
      return json({ booking: { ...booking, hosting_listings: undefined, listingCode: listing?.code, checkinTime: listing?.checkin_time, checkoutTime: listing?.checkout_time, propertyName: (one(listing?.properties) as any)?.display_name, locality: (one(listing?.properties) as any)?.locality }, guests: ok(guests), revisions: ok(revisions) })
    }

    // ---------------- Guest guide ----------------
    if ((match = path.match(/^listings\/([\w-]+)\/guide$/))) {
      const listingId = z.string().uuid().parse(match[1])
      if (req.method === 'GET') return json({ guide: ok(await database.from('hosting_guest_guides').select('*').eq('listing_id', listingId).maybeSingle()) })
      if (req.method !== 'PATCH') throw new HttpError(405, 'Method not allowed.')
      const input = guideInput.parse(await body())
      ok(await database.from('hosting_guest_guides').upsert({ listing_id: listingId, ...input }, { onConflict: 'listing_id' }))
      return json({ saved: true })
    }

    // ---------------- Agent requests ----------------
    if (req.method === 'GET' && path === 'agent-requests') {
      const params = z.object({ status: z.enum(['open', 'closed', 'all']).default('open'), bookingId: z.string().uuid().optional() }).parse(Object.fromEntries(url.searchParams))
      let query = database.from('agent_requests').select('id,reference,origin,kind,category,urgency,status,booking_id,listing_id,property_id,contact_name,contact_email,contact_phone,details,payload,staff_notes,created_at,updated_at,properties(display_name),hosting_listings(code)').order('created_at', { ascending: false }).limit(200)
      if (params.status === 'open') query = query.neq('status', 'closed')
      if (params.status === 'closed') query = query.eq('status', 'closed')
      if (params.bookingId) query = query.eq('booking_id', params.bookingId)
      const rows = ok(await query) ?? []
      return json({ requests: rows.map((row: any) => ({ ...row, properties: undefined, hosting_listings: undefined, propertyName: (one(row.properties) as any)?.display_name ?? null, listingCode: (one(row.hosting_listings) as any)?.code ?? null })) })
    }
    if (req.method === 'PATCH' && (match = path.match(/^agent-requests\/([\w-]+)$/))) {
      const id = z.string().uuid().parse(match[1])
      const input = z.object({ status: z.enum(['new', 'acknowledged', 'in_progress', 'closed']).optional(), staffNotes: optionalText(4000) }).strict().parse(await body())
      const patch: Record<string, unknown> = {}
      if (input.status) { patch.status = input.status; patch.closed_at = input.status === 'closed' ? new Date().toISOString() : null }
      if (input.staffNotes !== undefined) patch.staff_notes = input.staffNotes
      ok(await database.from('agent_requests').update(patch).eq('id', id))
      return json({ saved: true })
    }

    if (req.method === 'GET' && path === 'sync-issues') {
      return json({ issues: ok(await database.from('hosting_booking_revisions').select('revision_id,source,status,received_at,error').not('error', 'is', null).is('processed_at', null).order('received_at', { ascending: false }).limit(50)) })
    }

    throw new HttpError(404, 'Not found.', 'NOT_FOUND')
  } catch (error) {
    if (error instanceof z.ZodError) return json({ error: { code: 'VALIDATION_ERROR', message: error.issues[0]?.message ?? 'Check the details and try again.' } }, { status: 400 })
    if (error instanceof SyntaxError) return json({ error: { code: 'VALIDATION_ERROR', message: 'The request could not be read.' } }, { status: 400 })
    const status = error instanceof HttpError ? error.status : 500
    if (!(error instanceof HttpError)) console.error('hosting_api_error', error)
    return json({ error: { code: error instanceof HttpError ? error.code : 'REQUEST_ERROR', message: error instanceof HttpError ? error.message : 'The hosting request could not be completed.' } }, { status })
  }
}

export default (req: Request) => handleHostingRequest(req)
export const config: Config = { path: ['/api/hosting', '/api/hosting/*'], rateLimit: { action: 'rate_limit', aggregateBy: ['ip'], windowLimit: 120, windowSize: 60 } }
