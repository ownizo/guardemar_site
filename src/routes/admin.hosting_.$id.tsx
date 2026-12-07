import { createFileRoute, Link } from '@tanstack/react-router'
import { CalendarX, ChevronLeft, Plug, Plus, RefreshCw, Trash2 } from 'lucide-react'
import { type FormEvent, useEffect, useState } from 'react'

import { PrivateGuard } from '@/components/portal/auth'
import { HostingGuestGuide } from '@/components/portal/hosting-guest-guide'
import { PrivateShell } from '@/components/portal/shell'
import { formatMoney, formatStayDate, guestName, hostingApi, hostingChannelLabels, hostingMethodLabels, type HostingBlock, type HostingBookingSummary, type HostingChannelConnection, type HostingListingSummary } from '@/lib/portal/hosting'
import type { PortalProfile } from '@/lib/portal/types'

export const Route = createFileRoute('/admin/hosting_/$id')({ head: () => ({ meta: [{ title: 'Hosting listing | GUARDEMAR' }, { name: 'robots', content: 'noindex, nofollow' }] }), component: Page })
function Page() { return <PrivateGuard area="admin">{(profile) => <ListingDetail profile={profile} />}</PrivateGuard> }

type Detail = { listing: HostingListingSummary; channels: HostingChannelConnection[]; bookings: HostingBookingSummary[]; blocks: HostingBlock[] }
type Notice = { kind: 'success' | 'error'; message: string }
const blockReasons = { owner: 'Owner stay', maintenance: 'Maintenance', other: 'Other' }

function ListingDetail({ profile }: { profile: PortalProfile }) {
  const { id } = Route.useParams()
  const [detail, setDetail] = useState<Detail | null>(null)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [editing, setEditing] = useState(false)
  const [addingChannel, setAddingChannel] = useState(false)
  const [method, setMethod] = useState<'channex' | 'ical' | 'manual'>('channex')
  const [addingBlock, setAddingBlock] = useState(false)
  const [busy, setBusy] = useState(false)

  async function load() { setDetail(await hostingApi<Detail>(`listings/${id}`)) }
  useEffect(() => { load().catch((error) => setNotice({ kind: 'error', message: error.message })) }, [id])

  async function run(action: () => Promise<unknown>, success: string) {
    if (busy) return
    setBusy(true)
    try { await action(); setNotice({ kind: 'success', message: success }); await load() }
    catch (error) { setNotice({ kind: 'error', message: error instanceof Error ? error.message : 'The action could not be completed.' }) }
    finally { setBusy(false) }
  }

  function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const number = (name: string) => { const value = String(form.get(name) ?? '').trim(); return value ? Number(value) : null }
    void run(() => hostingApi(`listings/${id}`, { method: 'PATCH', body: JSON.stringify({ code: form.get('code'), status: form.get('status'), alRegistration: form.get('alRegistration'), maxGuests: number('maxGuests'), managementFeePct: number('managementFeePct'), checkinTime: String(form.get('checkinTime')).slice(0, 5), checkoutTime: String(form.get('checkoutTime')).slice(0, 5), channexPropertyId: form.get('channexPropertyId'), internalNotes: form.get('internalNotes') }) }).then(() => setEditing(false)), 'Listing settings saved.')
  }

  function addChannel(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    void run(() => hostingApi(`listings/${id}/channels`, { method: 'POST', body: JSON.stringify({ channel: form.get('channel'), method: form.get('method'), externalListingId: form.get('externalListingId'), icalUrl: form.get('icalUrl') ?? '' }) }).then(() => setAddingChannel(false)), 'Channel connection added.')
  }

  function addBlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    void run(() => hostingApi(`listings/${id}/blocks`, { method: 'POST', body: JSON.stringify({ startDate: form.get('startDate'), endDate: form.get('endDate'), reason: form.get('reason'), notes: form.get('notes') }) }).then(() => setAddingBlock(false)), 'Dates blocked.')
  }

  if (!detail) return <PrivateShell area="admin" profile={profile} title="Hosting listing">{notice ? <div className="portal-notice error" role="alert">{notice.message}</div> : <div className="private-panel">Loading listing…</div>}</PrivateShell>
  const { listing, channels, bookings, blocks } = detail
  const hhmm = (value: string) => value?.slice(0, 5)

  return <PrivateShell area="admin" profile={profile} title={`${listing.code} · ${listing.property?.displayName ?? ''}`} eyebrow={listing.ownerName ? `Owner: ${listing.ownerName}` : 'GUARDEMAR HOSTING'} action={<Link className="private-secondary" to="/admin/hosting"><ChevronLeft />Hosting</Link>}>
    {notice && <div className={`portal-notice ${notice.kind}`} role={notice.kind === 'error' ? 'alert' : 'status'}>{notice.message}</div>}

    <div className="record-grid">
      <section className="private-panel">
        <div className="panel-heading"><h2>Listing settings</h2><button className="private-secondary compact" onClick={() => setEditing(!editing)}>{editing ? 'Close' : 'Edit'}</button></div>
        {editing ? <form className="admin-form" onSubmit={saveSettings}>
          <label>Listing code<input name="code" defaultValue={listing.code} required /></label>
          <label>Status<select name="status" defaultValue={listing.status}><option value="onboarding">Onboarding</option><option value="active">Active</option><option value="paused">Paused</option><option value="archived">Archived</option></select></label>
          <label>AL registration<input name="alRegistration" defaultValue={listing.al_registration ?? ''} /></label>
          <label>Maximum guests<input name="maxGuests" type="number" min="1" max="60" defaultValue={listing.max_guests ?? ''} /></label>
          <label>Management fee (%)<input name="managementFeePct" type="number" min="0" max="100" step="0.5" defaultValue={listing.management_fee_pct ?? ''} /></label>
          <label>Check-in time<input name="checkinTime" type="time" defaultValue={hhmm(listing.checkin_time)} required /></label>
          <label>Check-out time<input name="checkoutTime" type="time" defaultValue={hhmm(listing.checkout_time)} required /></label>
          <label>Channex property ID<input name="channexPropertyId" defaultValue={listing.channex_property_id ?? ''} /></label>
          <label>Internal notes<textarea name="internalNotes" rows={3} defaultValue={listing.internal_notes ?? ''} /></label>
          <button className="private-primary" disabled={busy}>{busy ? 'Saving…' : 'Save settings'}</button>
        </form> : <dl className="details-list">
          <div><dt>Property</dt><dd>{listing.property ? <Link to="/admin/properties/$id" params={{ id: listing.property.id }}>{listing.property.displayName}</Link> : '—'}<br />{listing.property?.locality}</dd></div>
          <div><dt>Status</dt><dd>{listing.status}</dd></div>
          <div><dt>AL registration</dt><dd>{listing.al_registration || 'Not recorded'}</dd></div>
          <div><dt>Capacity</dt><dd>{listing.property?.bedrooms ?? '—'} bedrooms · up to {listing.max_guests ?? '—'} guests</dd></div>
          <div><dt>Check-in / out</dt><dd>{hhmm(listing.checkin_time)} / {hhmm(listing.checkout_time)} (in person)</dd></div>
          <div><dt>Management fee</dt><dd>{listing.management_fee_pct !== null ? `${listing.management_fee_pct}%` : 'Not recorded'}</dd></div>
          <div><dt>Channex property</dt><dd>{listing.channex_property_id || 'Not mapped yet'}</dd></div>
        </dl>}
      </section>

      <section className="private-panel">
        <div className="panel-heading"><div><h2><Plug />Channel connections</h2><p>Booking.com, Airbnb, Expedia, Vrbo and Hotelbeds connect through Channex. Use iCal only as a fallback: it carries dates, not guest details or prices.</p></div><button className="private-primary compact" onClick={() => setAddingChannel(!addingChannel)}><Plus />Add</button></div>
        {addingChannel && <form className="admin-form" onSubmit={addChannel}>
          <label>Channel<select name="channel">{Object.entries(hostingChannelLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label>Connection method<select name="method" value={method} onChange={(event) => setMethod(event.target.value as typeof method)}>{Object.entries(hostingMethodLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label>Listing ID on the channel <span>optional</span><input name="externalListingId" placeholder="e.g. Booking.com hotel ID or Airbnb listing ID" /></label>
          {method === 'ical' && <label>iCal export link<input name="icalUrl" type="url" required placeholder="https://…" /></label>}
          <button className="private-primary" disabled={busy}>Add connection</button>
        </form>}
        {channels.length === 0 ? <p className="panel-empty">No channels connected.</p> : <div className="private-list compact">{channels.map((channel) => <article key={channel.id}>
          <div className="list-icon"><Plug /></div>
          <div><h3>{hostingChannelLabels[channel.channel]}</h3><p>{hostingMethodLabels[channel.method]}{channel.external_listing_id ? ` · ID ${channel.external_listing_id}` : ''}{channel.last_sync_at ? ` · Last sync ${new Intl.DateTimeFormat('en-GB', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Lisbon' }).format(new Date(channel.last_sync_at))}` : ''}{channel.last_error ? <><br /><span className="hosting-error">{channel.last_error}</span></> : null}</p></div>
          <div className="hosting-actions">
            {channel.method === 'ical' && <button className="private-secondary compact" disabled={busy} onClick={() => void run(() => hostingApi(`channels/${channel.id}/sync`, { method: 'POST' }), 'iCal synchronised.')} aria-label="Synchronise now"><RefreshCw /></button>}
            <button className="private-secondary compact" disabled={busy} onClick={() => void run(() => hostingApi(`channels/${channel.id}`, { method: 'PATCH', body: JSON.stringify({ active: !channel.active }) }), channel.active ? 'Connection paused.' : 'Connection resumed.')}>{channel.active ? 'Pause' : 'Resume'}</button>
            <button className="private-secondary compact" disabled={busy} onClick={() => { if (window.confirm(`Remove the ${hostingChannelLabels[channel.channel]} connection? Existing bookings are kept.`)) void run(() => hostingApi(`channels/${channel.id}`, { method: 'DELETE' }), 'Connection removed.') }} aria-label="Remove connection"><Trash2 /></button>
          </div>
        </article>)}</div>}
      </section>
    </div>

    <HostingGuestGuide listingId={listing.id} onNotice={setNotice} />

    <section className="private-panel">
      <div className="panel-heading"><h2>Upcoming stays</h2><Link className="private-primary compact" to="/admin/bookings" search={{ listingId: listing.id } as never}>Calendar</Link></div>
      {bookings.length === 0 ? <p className="panel-empty">No upcoming bookings.</p> : <div className="private-list compact">{bookings.map((booking) => <Link to="/admin/bookings/$id" params={{ id: booking.id }} key={booking.id}>
        <div className={`hosting-channel-dot ${booking.channel}`} aria-hidden="true" />
        <div><h3>{formatStayDate(booking.arrival_date)} → {formatStayDate(booking.departure_date)} · {booking.nights} nights</h3><p>{guestName(booking)} · {hostingChannelLabels[booking.channel]} · {booking.adults + booking.children} guests{booking.infants ? ` + ${booking.infants} infants` : ''} · {formatMoney(booking.total_amount, booking.currency)}</p></div>
        <span className="private-pill">{booking.status}</span>
      </Link>)}</div>}
    </section>

    <section className="private-panel">
      <div className="panel-heading"><div><h2><CalendarX />Blocked dates</h2><p>Owner stays and maintenance. Close the same dates on each channel (Channex does this automatically once availability sync is enabled).</p></div><button className="private-primary compact" onClick={() => setAddingBlock(!addingBlock)}><Plus />Block dates</button></div>
      {addingBlock && <form className="admin-form hosting-form" onSubmit={addBlock}>
        <label>From<input name="startDate" type="date" required /></label>
        <label>Until (departure day)<input name="endDate" type="date" required /></label>
        <label>Reason<select name="reason">{Object.entries(blockReasons).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label>Notes<input name="notes" /></label>
        <div className="form-actions span-2"><button className="private-primary" disabled={busy}>Save block</button></div>
      </form>}
      {blocks.length === 0 ? <p className="panel-empty">No blocked dates.</p> : <div className="private-list compact">{blocks.map((block) => <article key={block.id}>
        <div className="list-icon"><CalendarX /></div>
        <div><h3>{formatStayDate(block.start_date)} → {formatStayDate(block.end_date)}</h3><p>{blockReasons[block.reason]}{block.notes ? ` · ${block.notes}` : ''}</p></div>
        <button className="private-secondary compact" disabled={busy} onClick={() => void run(() => hostingApi(`blocks/${block.id}`, { method: 'DELETE' }), 'Block removed.')} aria-label="Remove block"><Trash2 /></button>
      </article>)}</div>}
    </section>
  </PrivateShell>
}
