import { createFileRoute, Link } from '@tanstack/react-router'
import { BedDouble, Plus } from 'lucide-react'
import { type FormEvent, useEffect, useState } from 'react'

import { PrivateGuard } from '@/components/portal/auth'
import { EmptyState, PrivateShell } from '@/components/portal/shell'
import { formatStayDate, hostingApi, hostingChannelLabels, type HostingListingSummary } from '@/lib/portal/hosting'
import type { PortalProfile } from '@/lib/portal/types'

export const Route = createFileRoute('/admin/hosting')({ head: () => ({ meta: [{ title: 'AL listings | GUARDEMAR' }, { name: 'robots', content: 'noindex, nofollow' }] }), component: Page })
function Page() { return <PrivateGuard area="admin">{(profile) => <HostingListings profile={profile} />}</PrivateGuard> }

type AvailableProperty = { id: string; displayName: string; locality: string; bedrooms: number | null; propertyType: string; ownerName: string | null }
type Notice = { kind: 'success' | 'error'; message: string }

function HostingListings({ profile }: { profile: PortalProfile }) {
  const [listings, setListings] = useState<HostingListingSummary[] | null>(null)
  const [available, setAvailable] = useState<AvailableProperty[]>([])
  const [showForm, setShowForm] = useState(false)
  const [pending, setPending] = useState(false)
  const [notice, setNotice] = useState<Notice | null>(null)

  async function load() {
    const [listingData, propertyData] = await Promise.all([
      hostingApi<{ listings: HostingListingSummary[] }>('listings'),
      hostingApi<{ properties: AvailableProperty[] }>('listings/available-properties'),
    ])
    setListings(listingData.listings)
    setAvailable(propertyData.properties)
  }
  useEffect(() => { load().catch((error) => setNotice({ kind: 'error', message: error.message })) }, [])

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const form = new FormData(event.currentTarget)
    const number = (name: string) => { const value = String(form.get(name) ?? '').trim(); return value ? Number(value) : null }
    setPending(true)
    try {
      await hostingApi('listings', { method: 'POST', body: JSON.stringify({
        propertyId: form.get('propertyId'), code: form.get('code'), status: form.get('status'),
        alRegistration: form.get('alRegistration'), maxGuests: number('maxGuests'),
        checkinTime: form.get('checkinTime'), checkoutTime: form.get('checkoutTime'),
        managementFeePct: number('managementFeePct'), channexPropertyId: form.get('channexPropertyId'), internalNotes: form.get('internalNotes'),
      }) })
      setShowForm(false)
      setNotice({ kind: 'success', message: `Listing ${String(form.get('code')).toUpperCase()} created.` })
      await load()
    } catch (error) {
      setNotice({ kind: 'error', message: error instanceof Error ? error.message : 'The listing could not be created.' })
    } finally { setPending(false) }
  }

  return <PrivateShell area="admin" profile={profile} title="AL listings" eyebrow="Alojamento Local management" action={<button className="private-primary" onClick={() => setShowForm(!showForm)}><Plus />New listing</button>}>
    {notice && <div className={`portal-notice ${notice.kind}`} role={notice.kind === 'error' ? 'alert' : 'status'}>{notice.message}</div>}
    {showForm && <section className="private-panel">
      <div className="panel-heading"><div><h2>Add a villa to Alojamento Local management</h2><p>The property must already exist under its owner in Properties. Give it a short code that will identify it on every booking.</p></div></div>
      {available.length === 0 ? <p className="panel-empty">Every active property is already an AL listing. <Link to="/admin/properties">Create the property first</Link>.</p> :
      <form className="admin-form hosting-form" onSubmit={create}>
        <label>Property<select name="propertyId" required>{available.map((property) => <option key={property.id} value={property.id}>{property.displayName} — {property.locality}{property.ownerName ? ` (${property.ownerName})` : ''}</option>)}</select></label>
        <label>Listing code<input name="code" required placeholder="GM-LAG-01" pattern="[A-Za-z0-9][A-Za-z0-9-]{1,19}" /></label>
        <label>Status<select name="status" defaultValue="onboarding"><option value="onboarding">Onboarding</option><option value="active">Active</option><option value="paused">Paused</option></select></label>
        <label>AL registration number<input name="alRegistration" placeholder="12345/AL" /></label>
        <label>Maximum guests<input name="maxGuests" type="number" min="1" max="60" /></label>
        <label>Management fee (%)<input name="managementFeePct" type="number" min="0" max="100" step="0.5" /></label>
        <label>Check-in time<input name="checkinTime" type="time" defaultValue="16:00" required /></label>
        <label>Check-out time<input name="checkoutTime" type="time" defaultValue="10:00" required /></label>
        <label>Channex property ID <span>optional</span><input name="channexPropertyId" placeholder="Filled in once the listing is mapped in Channex" /></label>
        <label className="span-2">Internal notes<textarea name="internalNotes" rows={3} /></label>
        <div className="form-actions span-2"><button type="button" className="private-secondary" onClick={() => setShowForm(false)}>Cancel</button><button className="private-primary" disabled={pending}>{pending ? 'Creating…' : 'Create listing'}</button></div>
      </form>}
    </section>}
    {listings === null ? <div className="private-panel">Loading listings…</div> : listings.length === 0 ? <EmptyState title="No AL listings yet">Add a villa or quinta to start receiving bookings from its channels.</EmptyState> :
      <div className="private-list">{listings.map((listing) => <Link to="/admin/hosting/$id" params={{ id: listing.id }} key={listing.id}>
        <div className="list-icon"><BedDouble /></div>
        <div><h2>{listing.code} · {listing.property?.displayName ?? 'Property'}</h2><p>{listing.property?.locality}{listing.property?.bedrooms ? ` · ${listing.property.bedrooms} bedrooms` : ''}{listing.ownerName ? ` · Owner: ${listing.ownerName}` : ''}<br /><span>{listing.channels?.length ? listing.channels.map((channel) => hostingChannelLabels[channel]).join(', ') : 'No channels connected'}{listing.nextArrival ? ` · Next arrival ${formatStayDate(listing.nextArrival)}` : ''}</span></p></div>
        <span className="private-pill">{listing.status}</span>
      </Link>)}</div>}
  </PrivateShell>
}
