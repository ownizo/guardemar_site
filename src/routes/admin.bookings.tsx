import { createFileRoute, Link } from '@tanstack/react-router'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { type FormEvent, useEffect, useMemo, useState } from 'react'

import { PrivateGuard } from '@/components/portal/auth'
import { EmptyState, PrivateShell } from '@/components/portal/shell'
import { formatMoney, formatStayDate, guestName, hostingApi, hostingChannelLabels, type HostingBlock, type HostingBookingSummary } from '@/lib/portal/hosting'
import type { PortalProfile } from '@/lib/portal/types'

export const Route = createFileRoute('/admin/bookings')({ head: () => ({ meta: [{ title: 'Bookings | GUARDEMAR' }, { name: 'robots', content: 'noindex, nofollow' }] }), component: Page })
function Page() { return <PrivateGuard area="admin">{(profile) => <Bookings profile={profile} />}</PrivateGuard> }

type ListingOption = { id: string; code: string; propertyName: string | null }
type Notice = { kind: 'success' | 'error'; message: string }

const iso = (date: Date) => date.toISOString().slice(0, 10)
function monthStart(offset: number) { const now = new Date(); return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, 1)) }

function Bookings({ profile }: { profile: PortalProfile }) {
  const search = Route.useSearch() as { listingId?: string }
  const [offset, setOffset] = useState(0)
  const [listingId, setListingId] = useState(search.listingId ?? '')
  const [status, setStatus] = useState<'active' | 'cancelled' | 'all'>('active')
  const [data, setData] = useState<{ bookings: HostingBookingSummary[]; blocks: HostingBlock[]; listings: ListingOption[] } | null>(null)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [creating, setCreating] = useState(false)
  const [pending, setPending] = useState(false)

  const start = monthStart(offset)
  const end = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1))
  const days = useMemo(() => Array.from({ length: Math.round((end.getTime() - start.getTime()) / 86_400_000) }, (_, index) => new Date(start.getTime() + index * 86_400_000)), [offset])

  async function load() {
    const query = new URLSearchParams({ from: iso(start), to: iso(end), status })
    if (listingId) query.set('listingId', listingId)
    setData(await hostingApi(`bookings?${query}`))
  }
  useEffect(() => { load().catch((error) => setNotice({ kind: 'error', message: error.message })) }, [offset, listingId, status])

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const form = new FormData(event.currentTarget)
    const number = (name: string) => Number(form.get(name) || 0)
    const total = String(form.get('totalAmount') ?? '').trim()
    setPending(true)
    try {
      await hostingApi('bookings', { method: 'POST', body: JSON.stringify({
        listingId: form.get('listingId'), channel: form.get('channel'), arrivalDate: form.get('arrivalDate'), departureDate: form.get('departureDate'), arrivalTime: form.get('arrivalTime'),
        adults: number('adults'), children: number('children'), infants: number('infants'),
        childrenAges: String(form.get('childrenAges') ?? '').split(/[,\s]+/).filter(Boolean).map(Number),
        totalAmount: total ? Number(total) : null, currency: 'EUR', otaReservationCode: form.get('otaReservationCode'),
        guestFirstName: form.get('guestFirstName'), guestLastName: form.get('guestLastName'), guestEmail: form.get('guestEmail'), guestPhone: form.get('guestPhone'),
        guestCountry: form.get('guestCountry'), guestLanguage: form.get('guestLanguage'), guestNotes: form.get('guestNotes'), internalNotes: form.get('internalNotes'),
      }) })
      setCreating(false)
      setNotice({ kind: 'success', message: 'Booking created.' })
      await load()
    } catch (error) { setNotice({ kind: 'error', message: error instanceof Error ? error.message : 'The booking could not be created.' }) }
    finally { setPending(false) }
  }

  const listings = data?.listings ?? []
  const visibleListings = listingId ? listings.filter((listing) => listing.id === listingId) : listings
  const monthLabel = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(start)
  const dayIndex = (value: string) => Math.round((new Date(`${value}T00:00:00Z`).getTime() - start.getTime()) / 86_400_000)

  return <PrivateShell area="admin" profile={profile} title="Bookings" eyebrow="GUARDEMAR HOSTING reservations" action={<button className="private-primary" onClick={() => setCreating(!creating)}><Plus />New booking</button>}>
    {notice && <div className={`portal-notice ${notice.kind}`} role={notice.kind === 'error' ? 'alert' : 'status'}>{notice.message}</div>}

    {creating && <section className="private-panel">
      <div className="panel-heading"><div><h2>New direct booking</h2><p>Use this for direct bookings or a channel booking that could not arrive automatically. Channel bookings normally arrive by themselves.</p></div></div>
      {listings.length === 0 ? <p className="panel-empty">Create a hosting listing first.</p> : <form className="admin-form hosting-form" onSubmit={create}>
        <label>Listing<select name="listingId" defaultValue={listingId || listings[0]?.id}>{listings.map((listing) => <option key={listing.id} value={listing.id}>{listing.code} · {listing.propertyName}</option>)}</select></label>
        <label>Channel<select name="channel" defaultValue="direct">{Object.entries(hostingChannelLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label>Arrival<input name="arrivalDate" type="date" required /></label>
        <label>Departure<input name="departureDate" type="date" required /></label>
        <label>Expected arrival time<input name="arrivalTime" type="time" /></label>
        <label>Channel reservation code <span>optional</span><input name="otaReservationCode" /></label>
        <label>Adults<input name="adults" type="number" min="1" max="60" defaultValue={2} required /></label>
        <label>Children<input name="children" type="number" min="0" max="60" defaultValue={0} /></label>
        <label>Children’s ages <span>comma separated</span><input name="childrenAges" placeholder="6, 11" /></label>
        <label>Infants<input name="infants" type="number" min="0" max="20" defaultValue={0} /></label>
        <label>Total stay amount (EUR)<input name="totalAmount" type="number" min="0" step="0.01" /></label>
        <label>Guest first name<input name="guestFirstName" required /></label>
        <label>Guest surname<input name="guestLastName" required /></label>
        <label>Email<input name="guestEmail" type="email" /></label>
        <label>Phone<input name="guestPhone" /></label>
        <label>Country<input name="guestCountry" /></label>
        <label>Language<input name="guestLanguage" placeholder="en" /></label>
        <label className="span-2">Guest requests<textarea name="guestNotes" rows={2} /></label>
        <label className="span-2">Internal notes<textarea name="internalNotes" rows={2} /></label>
        <div className="form-actions span-2"><button type="button" className="private-secondary" onClick={() => setCreating(false)}>Cancel</button><button className="private-primary" disabled={pending}>{pending ? 'Saving…' : 'Create booking'}</button></div>
      </form>}
    </section>}

    <section className="private-panel">
      <div className="hosting-toolbar">
        <div className="hosting-month"><button className="private-secondary compact" onClick={() => setOffset(offset - 1)} aria-label="Previous month"><ChevronLeft /></button><strong>{monthLabel}</strong><button className="private-secondary compact" onClick={() => setOffset(offset + 1)} aria-label="Next month"><ChevronRight /></button>{offset !== 0 && <button className="private-secondary compact" onClick={() => setOffset(0)}>Today</button>}</div>
        <label>Listing<select value={listingId} onChange={(event) => setListingId(event.target.value)}><option value="">All listings</option>{listings.map((listing) => <option key={listing.id} value={listing.id}>{listing.code}</option>)}</select></label>
        <label>Show<select value={status} onChange={(event) => setStatus(event.target.value as typeof status)}><option value="active">Active bookings</option><option value="cancelled">Cancelled</option><option value="all">All</option></select></label>
      </div>
      {!data ? <p>Loading calendar…</p> : visibleListings.length === 0 ? <p className="panel-empty">No hosting listings yet.</p> :
        <div className="hosting-calendar" style={{ ['--days' as string]: days.length }}>
          <div className="hosting-calendar-row head"><span className="hosting-calendar-label" />{days.map((day) => <span key={day.toISOString()} className={`hosting-day ${[0, 6].includes(day.getUTCDay()) ? 'weekend' : ''} ${iso(day) === iso(new Date()) ? 'today' : ''}`}>{day.getUTCDate()}</span>)}</div>
          {visibleListings.map((listing) => <div className="hosting-calendar-row" key={listing.id}>
            <Link className="hosting-calendar-label" to="/admin/hosting/$id" params={{ id: listing.id }}>{listing.code}</Link>
            {days.map((day) => <span key={day.toISOString()} className="hosting-day" />)}
            {data.blocks.filter((block) => block.listing_id === listing.id).map((block) => { const from = Math.max(0, dayIndex(block.start_date)); const to = Math.min(days.length, dayIndex(block.end_date)); return to > from ? <span key={block.id} className="hosting-bar block" style={{ gridColumn: `${from + 2} / ${to + 2}` }} title={`Blocked: ${block.reason}`}>Blocked</span> : null })}
            {data.bookings.filter((booking) => booking.listing_id === listing.id).map((booking) => { const from = Math.max(0, dayIndex(booking.arrival_date)); const to = Math.min(days.length, dayIndex(booking.departure_date)); return to > from ? <Link key={booking.id} to="/admin/bookings/$id" params={{ id: booking.id }} className={`hosting-bar ${booking.channel} ${booking.status}`} style={{ gridColumn: `${from + 2} / ${to + 2}` }} title={`${guestName(booking)} · ${hostingChannelLabels[booking.channel]}`}>{booking.guest_last_name || hostingChannelLabels[booking.channel]}</Link> : null })}
          </div>)}
        </div>}
      <div className="hosting-legend">{Object.entries(hostingChannelLabels).map(([value, label]) => <span key={value}><i className={`hosting-channel-dot ${value}`} />{label}</span>)}</div>
    </section>

    {data && (data.bookings.length === 0 ? <EmptyState title="No bookings this month">Bookings from connected channels appear here automatically.</EmptyState> :
      <div className="private-list">{data.bookings.map((booking) => <Link to="/admin/bookings/$id" params={{ id: booking.id }} key={booking.id}>
        <div className={`hosting-channel-dot ${booking.channel}`} aria-hidden="true" />
        <div><h2>{booking.listingCode} · {formatStayDate(booking.arrival_date)} → {formatStayDate(booking.departure_date)}</h2><p>{guestName(booking)} · {hostingChannelLabels[booking.channel]} · {booking.nights} nights · {booking.adults + booking.children} guests{booking.infants ? ` + ${booking.infants} infants` : ''}<br /><span>{booking.booking_reference}{booking.ota_reservation_code ? ` · ${booking.ota_reservation_code}` : ''} · {formatMoney(booking.total_amount, booking.currency)}</span></p></div>
        <span className="private-pill">{booking.status}</span>
      </Link>)}</div>)}
  </PrivateShell>
}
