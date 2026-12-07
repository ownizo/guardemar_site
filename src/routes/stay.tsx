import { createFileRoute } from '@tanstack/react-router'
import { ArrowRight, KeyRound, LoaderCircle, MessageSquare, Siren, Sparkles } from 'lucide-react'
import { type FormEvent, useState } from 'react'

import { PrivatePageFrame } from '@/components/portal/auth'
import { business } from '@/config/site'

// Guest stay page for villas managed by GUARDEMAR HOSTING. Guests sign in here with the
// booking access code and surname, so these details never pass through an AI assistant.
export const Route = createFileRoute('/stay')({
  head: () => ({ meta: [{ title: 'Your stay | GUARDEMAR' }, { name: 'robots', content: 'noindex, nofollow' }] }),
  component: StayPage,
})

type Recommendation = { name: string; category: string; description?: string; url?: string }
type StayData = {
  stay: { property: string; area: string; arrival: string; departure: string; nights: number; checkInFrom: string; checkOutBy: string; expectedArrivalTime: string | null; guestName: string | null; adults: number; children: number; infants: number }
  guide: null | { welcome?: string; meetingPoint?: string; directions?: string; mapLink?: string; parking?: string; houseGuide?: string; houseRules?: string; poolAndOutdoor?: string; waste?: string; checkOut?: string; wifi: { network?: string; password?: string } | null; recommendations: Recommendation[]; emergencyNotes?: string }
}
type Kind = 'arrival_time' | 'issue' | 'extra' | 'message'

const formatDate = (value: string) => new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`))

function Section({ title, text }: { title: string; text?: string | null }) {
  if (!text) return null
  return <div className="stay-section"><h3>{title}</h3><p>{text}</p></div>
}

function StayPage() {
  const [code, setCode] = useState('')
  const [surname, setSurname] = useState('')
  const [data, setData] = useState<StayData | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [kind, setKind] = useState<Kind>('issue')
  const [notice, setNotice] = useState('')

  async function post(path: string, body: Record<string, unknown>) {
    const response = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ access_code: code, last_name: surname, ...body }) })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(result.error ?? 'The request could not be completed.')
    return result
  }

  async function open(event: FormEvent) {
    event.preventDefault()
    setBusy(true); setError('')
    try { setData(await post('/api/stay', {})) } catch (reason) { setError(reason instanceof Error ? reason.message : 'The stay could not be opened.') } finally { setBusy(false) }
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const fields: Record<string, unknown> = { kind }
    if (kind === 'arrival_time') { fields.arrival_time = form.get('arrival_time'); fields.flight_or_notes = form.get('details') || undefined }
    if (kind === 'issue') { fields.description = form.get('details'); fields.urgency = form.get('urgency'); fields.where_in_house = form.get('where') || undefined }
    if (kind === 'extra') { fields.extra = form.get('extra'); fields.details = form.get('details'); fields.preferred_time = form.get('when') || undefined }
    if (kind === 'message') fields.message = form.get('details')
    setBusy(true); setNotice(''); setError('')
    try { const result = await post('/api/stay/request', fields); setNotice(result.message); event.currentTarget.reset() } catch (reason) { setError(reason instanceof Error ? reason.message : 'The request could not be sent.') } finally { setBusy(false) }
  }

  if (!data) return <PrivatePageFrame>
    <section className="auth-card" aria-labelledby="stay-title">
      <div className="auth-emblem"><KeyRound aria-hidden="true" /></div>
      <p className="private-eyebrow">GUARDEMAR HOSTING · Your stay</p>
      <h1 id="stay-title">Open your stay</h1>
      <p>Enter the access code Guardemar sent you and the surname on your booking.</p>
      <form className="private-form" onSubmit={open}>
        <label>Access code<input value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} autoComplete="off" autoCapitalize="characters" required minLength={6} maxLength={20} /></label>
        <label>Surname<input value={surname} onChange={(event) => setSurname(event.target.value)} autoComplete="family-name" required /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="private-primary" disabled={busy}>{busy ? <><LoaderCircle className="spin" /> Opening…</> : <>Open my stay <ArrowRight /></>}</button>
      </form>
      <p className="auth-footnote">In an emergency call 112. Guardemar: {business.phone} · {business.email}</p>
    </section>
  </PrivatePageFrame>

  const { stay, guide } = data
  return <PrivatePageFrame>
    <section className="auth-card stay-card" aria-labelledby="stay-title">
      <p className="private-eyebrow">GUARDEMAR HOSTING · Your stay</p>
      <h1 id="stay-title">{stay.guestName ? `Welcome, ${stay.guestName}` : 'Welcome'} — {stay.property}</h1>
      <p>{stay.area} · {formatDate(stay.arrival)} → {formatDate(stay.departure)} · {stay.nights} nights</p>
      <p><strong>Check-in</strong> from {stay.checkInFrom}, in person with Guardemar{stay.expectedArrivalTime ? ` (your arrival time: ${stay.expectedArrivalTime})` : ''}. <strong>Check-out</strong> by {stay.checkOutBy}.</p>
      {guide ? <>
        <Section title="Welcome" text={guide.welcome} />
        <Section title="Meeting point" text={guide.meetingPoint} />
        <Section title="Directions" text={guide.directions} />
        {guide.mapLink && <p><a href={guide.mapLink} target="_blank" rel="noopener noreferrer">Open map</a></p>}
        <Section title="Parking" text={guide.parking} />
        {guide.wifi?.network && <div className="stay-section"><h3>Wifi</h3><p>{guide.wifi.network} · {guide.wifi.password}</p></div>}
        <Section title="House guide" text={guide.houseGuide} />
        <Section title="House rules" text={guide.houseRules} />
        <Section title="Pool and outdoor areas" text={guide.poolAndOutdoor} />
        <Section title="Rubbish and recycling" text={guide.waste} />
        <Section title="Check-out" text={guide.checkOut} />
        {guide.recommendations.length > 0 && <div className="stay-section"><h3>Guardemar recommends</h3><ul>{guide.recommendations.map((item) => <li key={`${item.category}-${item.name}`}><strong>{item.name}</strong> ({item.category}){item.description ? ` — ${item.description}` : ''}{item.url ? <> · <a href={item.url} target="_blank" rel="noopener noreferrer">link</a></> : null}</li>)}</ul></div>}
        <Section title="Emergency notes" text={guide.emergencyNotes} />
      </> : <p>Guardemar will walk you through the villa at check-in.</p>}

      <div className="stay-section">
        <h3><MessageSquare aria-hidden="true" /> Contact Guardemar</h3>
        <p className="stay-emergency"><Siren aria-hidden="true" /> Fire, gas, injury or any danger: call <a href="tel:112">112</a> first.</p>
        <div className="stay-tabs" role="tablist">{([['issue', 'Report a problem'], ['extra', 'Request an extra'], ['arrival_time', 'Arrival time'], ['message', 'Message']] as [Kind, string][]).map(([value, label]) => <button key={value} type="button" role="tab" aria-selected={kind === value} className={kind === value ? 'active' : ''} onClick={() => { setKind(value); setNotice(''); setError('') }}>{label}</button>)}</div>
        <form className="private-form" onSubmit={send} key={kind}>
          {kind === 'issue' && <><label>How urgent?<select name="urgency" defaultValue="normal"><option value="normal">Can wait</option><option value="urgent">Needs attention today</option><option value="emergency">Emergency (major damage, flooding, no power at night)</option></select></label><label>Where in the house? <span>optional</span><input name="where" maxLength={120} /></label><label>What happened?<textarea name="details" rows={4} required minLength={5} maxLength={4000} /></label></>}
          {kind === 'extra' && <><label>Extra<select name="extra"><option value="late_checkout">Late check-out</option><option value="early_checkin">Early check-in</option><option value="extra_cleaning">Extra cleaning</option><option value="private_chef">Private chef</option><option value="airport_transfer">Airport transfer</option><option value="grocery_delivery">Grocery delivery before arrival</option><option value="other">Something else</option></select></label><label>When? <span>optional</span><input name="when" maxLength={200} /></label><label>Details<textarea name="details" rows={3} required minLength={3} maxLength={4000} /></label><p className="auth-footnote">Extras are subject to availability; Guardemar confirms them and any cost with you first.</p></>}
          {kind === 'arrival_time' && <><label>Expected arrival time at the villa<input name="arrival_time" type="time" required /></label><label>Flight or notes <span>optional</span><input name="details" maxLength={500} /></label></>}
          {kind === 'message' && <label>Your message<textarea name="details" rows={4} required minLength={2} maxLength={4000} /></label>}
          {error && <p className="form-error" role="alert">{error}</p>}
          {notice && <p className="form-success" role="status"><Sparkles aria-hidden="true" /> {notice}</p>}
          <button className="private-primary" disabled={busy}>{busy ? <LoaderCircle className="spin" /> : 'Send to Guardemar'}</button>
        </form>
      </div>
    </section>
  </PrivatePageFrame>
}
