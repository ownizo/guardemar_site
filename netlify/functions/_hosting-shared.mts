// GUARDEMAR HOSTING — shared booking ingestion.
// Best practice for channel-manager integrations:
//  * webhook for immediate delivery + scheduled feed sweep as a safety net;
//  * idempotency on the revision id, booking identity on the channel manager's unique id;
//  * persist BEFORE acknowledging (Channex strips guest contact data after ack);
//  * never persist payment card data (the `guarantee` object is discarded).
import { randomBytes } from 'node:crypto'

import type { SupabaseClient } from '@supabase/supabase-js'
import { Resend } from 'resend'

import { business } from '../../src/config/site.ts'
import { environment } from './_subscription-shared.mts'

export const hostingChannels = ['booking', 'airbnb', 'expedia', 'vrbo', 'hotelbeds', 'direct', 'other'] as const
export type HostingChannel = (typeof hostingChannels)[number]

type Database = SupabaseClient

// Callers using maybeSingle() still check for a missing row themselves.
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the Supabase client is untyped in this project
function must(result: { data: any; error: { message: string; code?: string } | null }, stage: string): any {
  if (result.error) throw Object.assign(new Error(`${stage}: ${result.error.message}`), { code: result.error.code })
  return result.data
}

export function guestAccessCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from(randomBytes(8), (byte) => alphabet[byte % alphabet.length]).join('')
}

// ---------------------------------------------------------------------------
// Channex
// ---------------------------------------------------------------------------
function channexBase() { return environment('CHANNEX_API_URL') || 'https://app.channex.io/api/v1' }

async function channex<T>(path: string, init: RequestInit = {}): Promise<T> {
  const key = environment('CHANNEX_API_KEY')
  if (!key) throw new Error('CHANNEX_API_KEY is not configured.')
  const response = await fetch(`${channexBase()}${path}`, { ...init, headers: { 'user-api-key': key, 'Content-Type': 'application/json', Accept: 'application/json', ...init.headers } })
  if (!response.ok) throw new Error(`Channex ${path} returned ${response.status}`)
  return response.json() as Promise<T>
}

const otaChannels: Record<string, HostingChannel> = { 'booking.com': 'booking', bookingcom: 'booking', booking: 'booking', airbnb: 'airbnb', expedia: 'expedia', vrbo: 'vrbo', homeaway: 'vrbo', hotelbeds: 'hotelbeds' }
export function channelFromOta(ota: unknown): HostingChannel {
  return otaChannels[String(ota ?? '').toLowerCase().replace(/\s+/g, '')] ?? 'other'
}
const revisionStatus: Record<string, 'confirmed' | 'modified' | 'cancelled'> = { new: 'confirmed', modified: 'modified', cancelled: 'cancelled' }
const amount = (value: unknown) => (value === null || value === undefined || value === '' ? null : Number(value))

export type IngestResult = { revisionId: string; bookingId?: string; status?: string; isNew?: boolean; skipped?: boolean }

/** Maps one Channex booking revision into hosting_bookings and acknowledges it. */
export async function ingestChannexRevision(database: Database, revisionId: string): Promise<IngestResult> {
  const seen = must(await database.from('hosting_booking_revisions').select('processed_at').eq('revision_id', revisionId).maybeSingle(), 'revision lookup')
  if (seen?.processed_at) { await acknowledgeChannex(database, revisionId); return { revisionId, skipped: true } }

  const { data } = await channex<{ data: { id: string; attributes: Record<string, any> } }>(`/booking_revisions/${encodeURIComponent(revisionId)}`)
  const { guarantee: _discardedCardData, ...revision } = data.attributes
  must(await database.from('hosting_booking_revisions').upsert({ revision_id: revisionId, source: 'channex', status: revision.status, payload: revision }), 'revision store')

  try {
    const listing = must(await database.from('hosting_listings').select('id').eq('channex_property_id', revision.property_id).maybeSingle(), 'listing lookup')
    if (!listing) throw new Error(`Channex property ${revision.property_id} is not linked to any hosting listing.`)

    const rooms: any[] = Array.isArray(revision.rooms) ? revision.rooms : []
    const nightly: Record<string, number> = {}
    for (const room of rooms) for (const [day, price] of Object.entries(room.days ?? {})) nightly[day] = Math.round(((nightly[day] ?? 0) + Number(price)) * 100) / 100

    const existing = must(await database.from('hosting_bookings').select('id,guest_access_code').eq('external_unique_id', revision.unique_id).maybeSingle(), 'booking lookup')
    const status = revisionStatus[revision.status] ?? 'confirmed'
    const row = {
      listing_id: listing.id,
      channel: channelFromOta(revision.ota_name),
      source: 'channex',
      external_unique_id: String(revision.unique_id),
      ota_reservation_code: revision.ota_reservation_code ?? null,
      channex_booking_id: revision.booking_id ?? null,
      status,
      arrival_date: revision.arrival_date,
      departure_date: revision.departure_date,
      arrival_time: revision.arrival_hour || null,
      adults: revision.occupancy?.adults ?? 0,
      children: revision.occupancy?.children ?? 0,
      infants: revision.occupancy?.infants ?? 0,
      children_ages: rooms.flatMap((room) => room.occupancy?.ages ?? []),
      currency: revision.currency ?? 'EUR',
      total_amount: amount(revision.amount),
      nightly_rates: nightly,
      services: revision.services ?? [],
      taxes: rooms.flatMap((room) => room.taxes ?? []),
      ota_commission: amount(revision.ota_commission),
      payment_collect: revision.payment_collect ?? null,
      payment_type: revision.payment_type ?? null,
      guest_first_name: revision.customer?.name ?? null,
      guest_last_name: revision.customer?.surname ?? null,
      guest_email: revision.customer?.mail ?? null,
      guest_phone: revision.customer?.phone ?? null,
      guest_country: revision.customer?.country ?? null,
      guest_language: revision.customer?.language ?? null,
      guest_notes: revision.notes ?? null,
      last_revision_id: revisionId,
      guest_access_code: existing?.guest_access_code ?? guestAccessCode(),
      cancelled_at: status === 'cancelled' ? new Date().toISOString() : null,
    }
    const saved = must(await database.from('hosting_bookings').upsert(row, { onConflict: 'external_unique_id' }).select('id').single(), 'booking store')

    const guests = rooms.flatMap((room) => Array.isArray(room.guests) ? room.guests : [])
    if (guests.length) {
      must(await database.from('hosting_booking_guests').delete().eq('booking_id', saved.id), 'guest reset')
      must(await database.from('hosting_booking_guests').insert(guests.map((guest: any) => ({ booking_id: saved.id, first_name: guest.name ?? null, last_name: guest.surname ?? null }))), 'guest store')
    }
    must(await database.from('hosting_booking_revisions').update({ booking_id: saved.id, processed_at: new Date().toISOString(), error: null }).eq('revision_id', revisionId), 'revision processed')
    await acknowledgeChannex(database, revisionId)
    return { revisionId, bookingId: saved.id, status, isNew: !existing }
  } catch (error) {
    const message = (error as { code?: string }).code === '23P01' ? 'Overlaps an existing active stay on this listing (possible overbooking).' : error instanceof Error ? error.message : String(error)
    await database.from('hosting_booking_revisions').update({ error: message }).eq('revision_id', revisionId)
    throw new Error(message)
  }
}

async function acknowledgeChannex(database: Database, revisionId: string) {
  await channex(`/booking_revisions/${encodeURIComponent(revisionId)}/ack`, { method: 'POST' })
  await database.from('hosting_booking_revisions').update({ acknowledged_at: new Date().toISOString() }).eq('revision_id', revisionId)
}

/** Safety net: process every revision Channex still holds as unacknowledged. */
export async function sweepChannexFeed(database: Database) {
  const { data } = await channex<{ data: { id: string }[] }>('/booking_revisions/feed?order[inserted_at]=asc')
  const results: (IngestResult | { revisionId: string; error: string })[] = []
  for (const revision of data ?? []) {
    try { results.push(await ingestChannexRevision(database, revision.id)) } catch (error) { results.push({ revisionId: revision.id, error: error instanceof Error ? error.message : String(error) }) }
  }
  return results
}

// ---------------------------------------------------------------------------
// iCal (fallback for channels without API connection — dates only, no guest data)
// ---------------------------------------------------------------------------
export type IcalEvent = { uid: string; start: string; end: string; summary: string }

function icalDate(value: string) {
  const digits = value.replace(/^.*:/, '').trim().slice(0, 8)
  return /^\d{8}$/.test(digits) ? `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}` : null
}

export function parseIcal(text: string): IcalEvent[] {
  const lines = text.replace(/\r\n[ \t]/g, '').split(/\r?\n/)
  const events: IcalEvent[] = []
  let current: Partial<IcalEvent> | null = null
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') current = {}
    else if (line === 'END:VEVENT') { if (current?.uid && current.start && current.end) events.push({ summary: '', ...current } as IcalEvent); current = null }
    else if (current) {
      const key = line.split(/[;:]/)[0]
      if (key === 'UID') current.uid = line.slice(line.indexOf(':') + 1).trim()
      if (key === 'DTSTART') current.start = icalDate(line) ?? undefined
      if (key === 'DTEND') current.end = icalDate(line) ?? undefined
      if (key === 'SUMMARY') current.summary = line.slice(line.indexOf(':') + 1).trim()
    }
  }
  return events
}

/** Imports one iCal feed. New UIDs become bookings; UIDs that vanish are treated as cancellations. */
export async function syncIcalChannel(database: Database, channel: { id: string; listing_id: string; channel: HostingChannel; ical_url: string }) {
  const response = await fetch(channel.ical_url, { headers: { Accept: 'text/calendar' } })
  if (!response.ok) throw new Error(`iCal feed returned ${response.status}`)
  const today = new Date().toISOString().slice(0, 10)
  const events = parseIcal(await response.text()).filter((event) => event.end > today && event.end > event.start && !/not available|blocked|closed/i.test(event.summary))
  const created: string[] = []
  const cancelled: string[] = []
  const prefix = `ical:${channel.id}:`
  for (const event of events) {
    const externalId = `${prefix}${event.uid}`
    const existing = must(await database.from('hosting_bookings').select('id,status,arrival_date,departure_date').eq('external_unique_id', externalId).maybeSingle(), 'ical lookup')
    if (existing && existing.status !== 'cancelled' && existing.arrival_date === event.start && existing.departure_date === event.end) continue
    const saved = must(await database.from('hosting_bookings').upsert({
      listing_id: channel.listing_id, channel: channel.channel, source: 'ical', external_unique_id: externalId,
      status: existing ? 'modified' : 'confirmed', arrival_date: event.start, departure_date: event.end,
      guest_notes: event.summary || null, cancelled_at: null,
    }, { onConflict: 'external_unique_id' }).select('id').single(), 'ical store')
    if (!existing) {
      must(await database.from('hosting_bookings').update({ guest_access_code: guestAccessCode() }).eq('id', saved.id).is('guest_access_code', null), 'ical access code')
      created.push(saved.id)
    }
  }
  const active = must(await database.from('hosting_bookings').select('id,external_unique_id').like('external_unique_id', `${prefix}%`).neq('status', 'cancelled').gte('departure_date', today), 'ical active') ?? []
  const live = new Set(events.map((event) => `${prefix}${event.uid}`))
  for (const booking of active) if (!live.has(booking.external_unique_id)) {
    must(await database.from('hosting_bookings').update({ status: 'cancelled', cancelled_at: new Date().toISOString() }).eq('id', booking.id), 'ical cancel')
    cancelled.push(booking.id)
  }
  must(await database.from('hosting_channels').update({ last_sync_at: new Date().toISOString(), last_error: null }).eq('id', channel.id), 'ical channel')
  return { created, cancelled }
}

// ---------------------------------------------------------------------------
// Alerts — email (Resend) and WhatsApp (WhatsApp Business Cloud API, approved template)
// ---------------------------------------------------------------------------
async function sendEmail(subject: string, text: string, idempotencyKey?: string) {
  const apiKey = environment('RESEND_API_KEY')
  if (!apiKey) return
  const to = environment('HOSTING_ALERT_EMAIL') || business.email
  await new Resend(apiKey).emails.send({ from: `GUARDEMAR HOSTING <${business.email}>`, to: [to], subject, text }, idempotencyKey ? { idempotencyKey } : undefined)
}

async function sendWhatsapp(text: string) {
  const token = environment('WHATSAPP_TOKEN')
  const phoneId = environment('WHATSAPP_PHONE_NUMBER_ID')
  const to = environment('HOSTING_ALERT_WHATSAPP')
  if (!token || !phoneId || !to) return
  const template = environment('WHATSAPP_ALERT_TEMPLATE') || 'guardemar_alert'
  await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', to, type: 'template', template: { name: template, language: { code: environment('WHATSAPP_ALERT_LANGUAGE') || 'pt_PT' }, components: [{ type: 'body', parameters: [{ type: 'text', text: text.replace(/\n+/g, ' · ').slice(0, 900) }] }] } }),
  })
}

export async function alertBooking(database: Database, bookingId: string, revisionId?: string) {
  const booking = must(await database.from('hosting_bookings').select('booking_reference,status,channel,arrival_date,departure_date,nights,adults,children,infants,total_amount,currency,guest_first_name,guest_last_name,hosting_listings(code,properties(display_name))').eq('id', bookingId).maybeSingle(), 'alert lookup') as any
  if (!booking) return
  const listing = Array.isArray(booking.hosting_listings) ? booking.hosting_listings[0] : booking.hosting_listings
  const property = Array.isArray(listing?.properties) ? listing.properties[0] : listing?.properties
  const label = booking.status === 'cancelled' ? 'Reserva cancelada' : booking.status === 'modified' ? 'Reserva alterada' : 'Nova reserva'
  const guest = [booking.guest_first_name, booking.guest_last_name].filter(Boolean).join(' ') || 'Hóspede sem nome (iCal)'
  const text = `${label} — ${listing?.code ?? ''} ${property?.display_name ?? ''}\n${booking.channel} · ${guest} · ${booking.booking_reference}\n${booking.arrival_date} → ${booking.departure_date} (${booking.nights} noites)\n${booking.adults} adultos, ${booking.children} crianças, ${booking.infants} bebés\nTotal: ${booking.total_amount ?? '—'} ${booking.currency}\nhttps://guardemar.com/admin/bookings/${bookingId}`
  await Promise.allSettled([sendEmail(`[Guardemar Hosting] ${label} · ${listing?.code ?? ''}`, text, revisionId ? `hosting-booking-${revisionId}` : undefined), sendWhatsapp(text)])
}

export async function alertProblem(text: string) {
  await Promise.allSettled([sendEmail('[Guardemar Hosting] Alerta de reservas', text), sendWhatsapp(`Alerta: ${text}`)])
}

/** Alert Guardemar staff by email and WhatsApp (WhatsApp only once the Business API is configured). */
export async function notifyStaff(subject: string, text: string, idempotencyKey?: string) {
  await Promise.allSettled([sendEmail(`[Guardemar] ${subject}`, text, idempotencyKey), sendWhatsapp(`${subject}\n${text}`)])
}

/** Sends a transactional email to a client (e.g. an agent sign-in code). Throws if delivery fails. */
export async function sendClientEmail(to: string, subject: string, text: string) {
  const apiKey = environment('RESEND_API_KEY')
  if (!apiKey) throw new Error('Email is not configured.')
  const result = await new Resend(apiKey).emails.send({ from: `GUARDEMAR <${business.email}>`, to: [to], replyTo: business.email, subject, text })
  if (result.error) throw new Error('Email delivery failed.')
}
