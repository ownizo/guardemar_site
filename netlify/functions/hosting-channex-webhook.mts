// Channex → GUARDEMAR HOSTING webhook.
// In Channex, create a webhook to https://guardemar.com/api/hosting-webhooks/channex with
// events booking_new, booking_modification, booking_cancellation, booking_unmapped_room,
// booking_unmapped_rate, non_acked_booking, and a custom header
// `x-guardemar-secret: <CHANNEX_WEBHOOK_SECRET>`.
import { timingSafeEqual } from 'node:crypto'

import type { Config } from '@netlify/functions'

import { alertBooking, alertProblem, ingestChannexRevision } from './_hosting-shared.mts'
import { environment, serviceDatabase } from './_subscription-shared.mts'

function validSecret(received: string | null) {
  const expected = environment('CHANNEX_WEBHOOK_SECRET')
  if (!expected || !received || received.length !== expected.length) return false
  return timingSafeEqual(Buffer.from(received), Buffer.from(expected))
}

export default async (req: Request) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 })
  if (!validSecret(req.headers.get('x-guardemar-secret'))) return new Response('Unauthorized', { status: 401 })
  const event = await req.json().catch(() => null) as { event?: string; property_id?: string; payload?: { revision_id?: string } } | null
  if (!event?.event) return new Response('Bad request', { status: 400 })

  if (['booking_unmapped_room', 'booking_unmapped_rate', 'non_acked_booking'].includes(event.event)) {
    await alertProblem(`Channex: ${event.event} (Channex property ${event.property_id ?? 'unknown'}). Check the mapping in Channex and the Hosting listing.`)
  }
  const revisionId = event.payload?.revision_id
  if (!revisionId) return new Response('ok')

  const database = serviceDatabase()
  try {
    const result = await ingestChannexRevision(database, revisionId)
    if (!result.skipped && result.bookingId) await alertBooking(database, result.bookingId, revisionId)
    return new Response('ok')
  } catch (error) {
    await alertProblem(`A reserva da revisão Channex ${revisionId} não foi gravada: ${error instanceof Error ? error.message : String(error)}`)
    // 5xx makes Channex retry (up to ~24h); the scheduled feed sweep also picks it up.
    return new Response('retry', { status: 500 })
  }
}

export const config: Config = { path: '/api/hosting-webhooks/channex', method: 'POST' }
