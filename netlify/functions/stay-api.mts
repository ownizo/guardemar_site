// Guest stay page API (guardemar.com/stay/). Guests identify on Guardemar's own site with
// the booking access code and surname, so these values never pass through an AI assistant.
//   POST /api/stay           → stay summary, arrival details, house guide, recommendations
//   POST /api/stay/request   → arrival time, problem, extra or message (same handlers as the guest MCP tools)
import type { Config } from '@netlify/functions'
import { z } from 'zod'

import { AgentError, agentTools, guideFor, requireGuest } from './_agent-tools.mts'
import { serviceDatabase } from './_subscription-shared.mts'

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
const identity = z.object({ access_code: z.string().trim().min(6).max(20), last_name: z.string().trim().min(1).max(100) })
const hhmm = (value: string | null | undefined) => (value ? value.slice(0, 5) : null)

const requestTools = { arrival_time: 'guest_set_arrival_time', issue: 'guest_report_problem', extra: 'guest_request_extra', message: 'guest_send_message' } as const

export async function handleStay(req: Request) {
  if (req.method !== 'POST') return json({ error: 'Method not allowed.' }, 405)
  if (Number(req.headers.get('content-length') ?? 0) > 20_000) return json({ error: 'Request too large.' }, 413)
  const path = new URL(req.url).pathname.replace(/\/$/, '')
  try {
    const body = await req.json()
    const database = serviceDatabase()

    if (path === '/api/stay') {
      const { access_code, last_name } = identity.parse(body)
      const { booking, listing, property, today } = await requireGuest(database, access_code, last_name)
      const guide = await guideFor(database, listing.id)
      return json({
        stay: { property: property?.display_name, area: property?.locality, arrival: booking.arrival_date, departure: booking.departure_date, nights: booking.nights, checkInFrom: hhmm(listing.checkin_time), checkOutBy: hhmm(listing.checkout_time), expectedArrivalTime: hhmm(booking.arrival_time), guestName: booking.guest_first_name, adults: booking.adults, children: booking.children, infants: booking.infants },
        guide: guide ? {
          welcome: guide.welcome_message, meetingPoint: guide.meeting_point, directions: guide.directions, mapLink: guide.directions_url, parking: guide.parking,
          houseGuide: guide.house_guide, houseRules: guide.house_rules, poolAndOutdoor: guide.pool_and_outdoor, waste: guide.waste_and_recycling, checkOut: guide.checkout_instructions,
          wifi: today >= booking.arrival_date ? { network: guide.wifi_network, password: guide.wifi_password } : null,
          recommendations: Array.isArray(guide.recommendations) ? guide.recommendations : [], emergencyNotes: guide.emergency_notes,
        } : null,
      })
    }

    if (path === '/api/stay/request') {
      const kind = z.enum(['arrival_time', 'issue', 'extra', 'message']).parse(body?.kind)
      const tool = agentTools.find((item) => item.name === requestTools[kind])!
      const parsed = tool.input.parse(body)
      const output = await tool.handler(parsed, { database })
      return json({ message: output.text, reference: (output.data as any)?.reference ?? null })
    }

    return json({ error: 'Not found.' }, 404)
  } catch (error) {
    if (error instanceof z.ZodError) return json({ error: 'Please check the details and try again.' }, 400)
    if (error instanceof AgentError) return json({ error: error.message }, 400)
    if (error instanceof SyntaxError) return json({ error: 'The request could not be read.' }, 400)
    console.error('stay_api_error', error)
    return json({ error: 'Guardemar could not complete this request just now. Please try again, or contact info@guardemar.com.' }, 500)
  }
}

export default (req: Request) => handleStay(req)
export const config: Config = { path: ['/api/stay', '/api/stay/request'], rateLimit: { action: 'rate_limit', aggregateBy: ['ip'], windowLimit: 30, windowSize: 60 } }
