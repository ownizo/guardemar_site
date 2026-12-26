import { useEffect, useState } from 'react'

import { hostingApi } from '@/lib/portal/hosting'

export type AgentRequest = {
  id: string; reference: string; origin: 'public' | 'owner' | 'guest'; kind: string; category: string | null; urgency: 'normal' | 'urgent' | 'emergency'
  status: 'new' | 'acknowledged' | 'in_progress' | 'closed'; booking_id: string | null; contact_name: string | null; contact_email: string | null; contact_phone: string | null
  details: string; payload: Record<string, unknown>; staff_notes: string | null; created_at: string; propertyName: string | null; listingCode: string | null
}

export type ServiceLine = 'property_management' | 'alojamento_local' | 'renovations' | 'other'
export const serviceLineLabels: Record<ServiceLine, string> = { property_management: 'Property management', alojamento_local: 'Alojamento Local', renovations: 'Renovations', other: 'To be sorted' }

// Which of the three services a request belongs to. Older records use the
// earlier category names, so those are mapped as well.
export function serviceLineOf(request: Pick<AgentRequest, 'origin' | 'kind' | 'category' | 'booking_id' | 'listingCode'>): ServiceLine {
  const category = (request.category ?? '').toLowerCase()
  if (/renova|remodel|refurb|obra/.test(category)) return 'renovations'
  if (request.origin === 'guest' || request.booking_id || request.kind === 'block' || ['alojamento_local', 'hosting', 'booking_management'].includes(category)) return 'alojamento_local'
  if (request.origin === 'owner' || category === 'property_management') return 'property_management'
  return 'other'
}

export const agentOriginLabels = { public: 'Prospect', owner: 'Owner', guest: 'Guest' } as const
export const agentKindLabels: Record<string, string> = { proposal: 'Proposal request', service: 'Service request', issue: 'Problem reported', extra: 'Extra requested', message: 'Message', arrival_time: 'Arrival time', block: 'Owner dates blocked' }
const statusLabels = { new: 'New', acknowledged: 'Acknowledged', in_progress: 'In progress', closed: 'Closed' }

export function AgentRequestCard({ request, onChanged }: { request: AgentRequest; onChanged: () => Promise<void> }) {
  const [busy, setBusy] = useState(false)
  async function update(status: AgentRequest['status']) {
    setBusy(true)
    try { await hostingApi(`agent-requests/${request.id}`, { method: 'PATCH', body: JSON.stringify({ status }) }); await onChanged() } finally { setBusy(false) }
  }
  const extra = Object.entries(request.payload ?? {}).filter(([, value]) => value !== null && value !== '' && typeof value !== 'object')
  return <article className={`agent-request ${request.urgency}`}>
    <div className="agent-request-head">
      <div><strong>{agentKindLabels[request.kind] ?? request.kind}{request.category ? ` · ${request.category.replaceAll('_', ' ')}` : ''}</strong><small>{serviceLineLabels[serviceLineOf(request)]} · {request.reference} · {agentOriginLabels[request.origin]}{request.listingCode ? ` · ${request.listingCode}` : request.propertyName ? ` · ${request.propertyName}` : ''} · {new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Lisbon' }).format(new Date(request.created_at))}</small></div>
      {request.urgency !== 'normal' && <span className={`agent-urgency ${request.urgency}`}>{request.urgency}</span>}
    </div>
    <p className="agent-request-details">{request.details}</p>
    {extra.length > 0 && <p className="agent-request-meta">{extra.map(([key, value]) => `${key}: ${String(value)}`).join(' · ')}</p>}
    <p className="agent-request-meta">{[request.contact_name, request.contact_email, request.contact_phone].filter(Boolean).join(' · ')}</p>
    <div className="agent-request-actions"><span className="private-pill">{statusLabels[request.status]}</span>{request.status !== 'closed' && <>{request.status === 'new' && <button className="private-secondary compact" disabled={busy} onClick={() => void update('acknowledged')}>Acknowledge</button>}{request.status !== 'in_progress' && <button className="private-secondary compact" disabled={busy} onClick={() => void update('in_progress')}>In progress</button>}<button className="private-primary compact" disabled={busy} onClick={() => void update('closed')}>Close</button></>}{request.status === 'closed' && <button className="private-secondary compact" disabled={busy} onClick={() => void update('in_progress')}>Reopen</button>}</div>
  </article>
}

export function BookingAgentRequests({ bookingId }: { bookingId: string }) {
  const [requests, setRequests] = useState<AgentRequest[]>([])
  async function load() { setRequests((await hostingApi<{ requests: AgentRequest[] }>(`agent-requests?status=all&bookingId=${bookingId}`)).requests) }
  useEffect(() => { void load().catch(() => undefined) }, [bookingId])
  if (requests.length === 0) return null
  return <section className="private-panel"><div className="panel-heading"><h2>Guest requests</h2></div><div className="agent-request-list">{requests.map((request) => <AgentRequestCard key={request.id} request={request} onChanged={load} />)}</div></section>
}
