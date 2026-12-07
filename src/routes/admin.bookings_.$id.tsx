import { createFileRoute, Link } from '@tanstack/react-router'
import { ChevronLeft, LockKeyhole, Users } from 'lucide-react'
import { type FormEvent, useEffect, useState } from 'react'

import { BookingAgentRequests } from '@/components/portal/agent-requests'
import { PrivateGuard } from '@/components/portal/auth'
import { PrivateShell } from '@/components/portal/shell'
import { formatMoney, formatStayDate, guestName, hostingApi, hostingChannelLabels, hostingMethodLabels, type HostingChannel, type HostingMethod } from '@/lib/portal/hosting'
import type { PortalProfile } from '@/lib/portal/types'

export const Route = createFileRoute('/admin/bookings_/$id')({ head: () => ({ meta: [{ title: 'Booking | GUARDEMAR' }, { name: 'robots', content: 'noindex, nofollow' }] }), component: Page })
function Page() { return <PrivateGuard area="admin">{(profile) => <BookingDetail profile={profile} />}</PrivateGuard> }

type Booking = {
  id: string; booking_reference: string; listing_id: string; listingCode: string; propertyName: string; locality: string; checkinTime: string; checkoutTime: string
  channel: HostingChannel; source: HostingMethod; status: string; ota_reservation_code: string | null
  arrival_date: string; departure_date: string; nights: number; arrival_time: string | null
  adults: number; children: number; infants: number; children_ages: number[]
  currency: string; total_amount: number | null; nightly_rates: Record<string, string | number>; services: { name?: string; total_price?: string }[]; taxes: { name?: string; total_price?: string; is_inclusive?: boolean }[]
  ota_commission: number | null; payment_collect: string | null
  guest_first_name: string | null; guest_last_name: string | null; guest_email: string | null; guest_phone: string | null; guest_country: string | null; guest_language: string | null
  guest_notes: string | null; internal_notes: string | null; guest_access_code: string | null; siba_reported: boolean; created_at: string
}
type Guest = { id: string; first_name: string | null; last_name: string | null; age: number | null }
type Revision = { revision_id: string; source: string; status: string | null; received_at: string; processed_at: string | null; acknowledged_at: string | null; error: string | null }
type Notice = { kind: 'success' | 'error'; message: string }

const dateTime = (value: string) => new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Lisbon' }).format(new Date(value))

function BookingDetail({ profile }: { profile: PortalProfile }) {
  const { id } = Route.useParams()
  const [data, setData] = useState<{ booking: Booking; guests: Guest[]; revisions: Revision[] } | null>(null)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [busy, setBusy] = useState(false)

  async function load() { setData(await hostingApi(`bookings/${id}`)) }
  useEffect(() => { load().catch((error) => setNotice({ kind: 'error', message: error.message })) }, [id])

  async function patch(body: Record<string, unknown>, success: string) {
    if (busy) return
    setBusy(true)
    try { await hostingApi(`bookings/${id}`, { method: 'PATCH', body: JSON.stringify(body) }); setNotice({ kind: 'success', message: success }); await load() }
    catch (error) { setNotice({ kind: 'error', message: error instanceof Error ? error.message : 'The booking could not be updated.' }) }
    finally { setBusy(false) }
  }

  function saveNotes(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    void patch({ internalNotes: form.get('internalNotes'), arrivalTime: String(form.get('arrivalTime') ?? '').slice(0, 5) }, 'Booking notes saved.')
  }

  if (!data) return <PrivateShell area="admin" profile={profile} title="Booking">{notice ? <div className="portal-notice error" role="alert">{notice.message}</div> : <div className="private-panel">Loading booking…</div>}</PrivateShell>
  const { booking, guests, revisions } = data
  const nights = Object.entries(booking.nightly_rates ?? {}).sort(([a], [b]) => a.localeCompare(b))

  return <PrivateShell area="admin" profile={profile} title={`${guestName(booking)} · ${booking.listingCode}`} eyebrow={`${booking.booking_reference} · ${hostingChannelLabels[booking.channel]}`} action={<Link className="private-secondary" to="/admin/bookings"><ChevronLeft />Bookings</Link>}>
    {notice && <div className={`portal-notice ${notice.kind}`} role={notice.kind === 'error' ? 'alert' : 'status'}>{notice.message}</div>}
    {booking.status === 'cancelled' && <div className="portal-notice warning" role="status">This booking is cancelled.</div>}

    <div className="record-grid">
      <section className="private-panel">
        <div className="panel-heading"><h2>Stay</h2><span className="private-pill">{booking.status}</span></div>
        <dl className="details-list">
          <div><dt>Property</dt><dd><Link to="/admin/hosting/$id" params={{ id: booking.listing_id }}>{booking.listingCode} · {booking.propertyName}</Link><br />{booking.locality}</dd></div>
          <div><dt>Arrival</dt><dd>{formatStayDate(booking.arrival_date)} · check-in {booking.checkinTime?.slice(0, 5)}{booking.arrival_time ? ` (guest expects ${booking.arrival_time.slice(0, 5)})` : ''}</dd></div>
          <div><dt>Departure</dt><dd>{formatStayDate(booking.departure_date)} · check-out {booking.checkoutTime?.slice(0, 5)}</dd></div>
          <div><dt>Nights</dt><dd>{booking.nights}</dd></div>
          <div><dt>Party</dt><dd>{booking.adults} adults · {booking.children} children{booking.children_ages?.length ? ` (ages ${booking.children_ages.join(', ')})` : ''} · {booking.infants} infants</dd></div>
          <div><dt>Channel</dt><dd>{hostingChannelLabels[booking.channel]} · {hostingMethodLabels[booking.source]}{booking.ota_reservation_code ? <><br />Reservation {booking.ota_reservation_code}</> : null}</dd></div>
          <div><dt>Received</dt><dd>{dateTime(booking.created_at)}</dd></div>
        </dl>
      </section>

      <section className="private-panel">
        <div className="panel-heading"><h2><Users />Guests</h2></div>
        <dl className="details-list">
          <div><dt>Lead guest</dt><dd>{guestName(booking)}</dd></div>
          <div><dt>Email</dt><dd>{booking.guest_email ? <a href={`mailto:${booking.guest_email}`}>{booking.guest_email}</a> : '—'}</dd></div>
          <div><dt>Phone</dt><dd>{booking.guest_phone ? <a href={`tel:${booking.guest_phone.replace(/\s/g, '')}`}>{booking.guest_phone}</a> : '—'}</dd></div>
          <div><dt>Country / language</dt><dd>{booking.guest_country || '—'} / {booking.guest_language || '—'}</dd></div>
          {guests.length > 0 && <div><dt>Named guests</dt><dd>{guests.map((guest) => <span key={guest.id} className="hosting-guest">{[guest.first_name, guest.last_name].filter(Boolean).join(' ') || 'Unnamed'}{guest.age !== null ? ` (${guest.age})` : ''}</span>)}</dd></div>}
          {booking.guest_notes && <div><dt>Guest requests</dt><dd>{booking.guest_notes}</dd></div>}
        </dl>
      </section>
    </div>

    <div className="record-grid">
      <section className="private-panel">
        <div className="panel-heading"><h2>Rates</h2></div>
        <dl className="details-list">
          <div><dt>Total stay</dt><dd>{formatMoney(booking.total_amount, booking.currency)}</dd></div>
          {booking.ota_commission !== null && <div><dt>Channel commission</dt><dd>{formatMoney(booking.ota_commission, booking.currency)}</dd></div>}
          <div><dt>Payment collected by</dt><dd>{booking.payment_collect === 'ota' ? 'Channel' : booking.payment_collect === 'property' ? 'Guardemar' : '—'}</dd></div>
          {booking.services?.map((service, index) => <div key={`service-${index}`}><dt>{service.name ?? 'Service'}</dt><dd>{service.total_price ? formatMoney(Number(service.total_price), booking.currency) : '—'}</dd></div>)}
          {booking.taxes?.map((tax, index) => <div key={`tax-${index}`}><dt>{tax.name ?? 'Tax'}{tax.is_inclusive ? ' (included)' : ''}</dt><dd>{tax.total_price ? formatMoney(Number(tax.total_price), booking.currency) : '—'}</dd></div>)}
        </dl>
        {nights.length > 0 && <table className="hosting-rates"><thead><tr><th>Night</th><th>Rate</th></tr></thead><tbody>{nights.map(([night, rate]) => <tr key={night}><td>{formatStayDate(night)}</td><td>{formatMoney(Number(rate), booking.currency)}</td></tr>)}</tbody></table>}
      </section>

      <section className="private-panel staff-only-panel">
        <div className="panel-heading"><h2><LockKeyhole />Operations</h2><span>Staff only</span></div>
        <dl className="details-list">
          <div><dt>Guest access code</dt><dd><code>{booking.guest_access_code ?? '—'}</code><br /><small>Guests use this code with their surname to talk to the Guardemar agent.</small></dd></div>
          <div><dt>Foreign guest registration (SIBA)</dt><dd><label className="hosting-check"><input type="checkbox" checked={booking.siba_reported} disabled={busy} onChange={(event) => void patch({ sibaReported: event.target.checked }, event.target.checked ? 'Marked as reported.' : 'Marked as not reported.')} /> Reported</label></dd></div>
        </dl>
        <form className="admin-form" onSubmit={saveNotes}>
          <label>Expected arrival time<input name="arrivalTime" type="time" defaultValue={booking.arrival_time?.slice(0, 5) ?? ''} /></label>
          <label>Internal notes<textarea name="internalNotes" rows={4} defaultValue={booking.internal_notes ?? ''} /></label>
          <button className="private-primary" disabled={busy}>Save</button>
        </form>
        {booking.source === 'manual' && booking.status !== 'cancelled' && <button className="private-danger" disabled={busy} onClick={() => { if (window.confirm('Cancel this direct booking? The dates become available again.')) void patch({ cancel: true }, 'Booking cancelled.') }}>Cancel booking</button>}
        {booking.source !== 'manual' && <p className="panel-empty">Changes and cancellations for channel bookings are made on the channel and arrive here automatically.</p>}
      </section>
    </div>

    <BookingAgentRequests bookingId={booking.id} />

    {revisions.length > 0 && <section className="private-panel">
      <div className="panel-heading"><h2>Channel messages</h2></div>
      <div className="private-list compact">{revisions.map((revision) => <article key={revision.revision_id}><div /><div><h3>{revision.status ?? 'update'} · {dateTime(revision.received_at)}</h3><p>{revision.source} · {revision.acknowledged_at ? 'Acknowledged' : 'Not acknowledged'}{revision.error ? <><br /><span className="hosting-error">{revision.error}</span></> : null}</p></div><span className="private-pill">{revision.processed_at ? 'processed' : 'pending'}</span></article>)}</div>
    </section>}
  </PrivateShell>
}
