import { getPortalSupabase } from './supabase'

export const hostingChannelLabels = {
  booking: 'Booking.com',
  airbnb: 'Airbnb',
  expedia: 'Expedia',
  vrbo: 'Vrbo',
  hotelbeds: 'Hotelbeds',
  direct: 'Direct',
  other: 'Other',
} as const
export type HostingChannel = keyof typeof hostingChannelLabels

export const hostingMethodLabels = { channex: 'Channel manager (Channex)', ical: 'iCal link (dates only)', manual: 'Manual entry' } as const
export type HostingMethod = keyof typeof hostingMethodLabels

export type HostingListingSummary = {
  id: string
  code: string
  status: 'onboarding' | 'active' | 'paused' | 'archived'
  al_registration: string | null
  max_guests: number | null
  checkin_time: string
  checkout_time: string
  management_fee_pct: number | null
  channex_property_id: string | null
  internal_notes: string | null
  property: { id: string; displayName: string; locality: string; municipality: string; bedrooms: number | null; bathrooms: number | null; hasPool: boolean } | null
  ownerName: string | null
  nextArrival?: string | null
  channels?: HostingChannel[]
}

export type HostingChannelConnection = { id: string; channel: HostingChannel; method: HostingMethod; external_listing_id: string | null; ical_url: string | null; active: boolean; last_sync_at: string | null; last_error: string | null }

export type HostingBookingSummary = {
  id: string
  booking_reference: string
  listing_id: string
  channel: HostingChannel
  source: HostingMethod
  status: 'confirmed' | 'modified' | 'cancelled'
  arrival_date: string
  departure_date: string
  nights: number
  adults: number
  children: number
  infants: number
  total_amount: number | null
  currency: string
  guest_first_name: string | null
  guest_last_name: string | null
  ota_reservation_code: string | null
  siba_reported: boolean
  listingCode: string | null
  propertyName: string | null
}

export type HostingBlock = { id: string; listing_id?: string; start_date: string; end_date: string; reason: 'owner' | 'maintenance' | 'other'; notes?: string | null }

export async function hostingApi<T>(path = '', init?: RequestInit): Promise<T> {
  const supabase = await getPortalSupabase()
  const { data } = await supabase.auth.getSession()
  if (!data.session) throw new Error('Your session has expired. Please sign in again.')
  const response = await fetch(`/api/hosting/${path}`, { ...init, headers: { Accept: 'application/json', Authorization: `Bearer ${data.session.access_token}`, ...(init?.body ? { 'Content-Type': 'application/json' } : {}) } })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(body.error?.message ?? 'The hosting request could not be completed.')
  return body as T
}

export function formatStayDate(value: string) {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`))
}

export function formatMoney(amount: number | null, currency = 'EUR') {
  if (amount === null || amount === undefined) return '—'
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(Number(amount))
}

export function guestName(booking: { guest_first_name: string | null; guest_last_name: string | null }) {
  return [booking.guest_first_name, booking.guest_last_name].filter(Boolean).join(' ') || 'Guest name not supplied'
}
