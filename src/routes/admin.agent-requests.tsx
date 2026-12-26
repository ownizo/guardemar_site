import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

import { AgentRequestCard, serviceLineLabels, serviceLineOf, type AgentRequest, type ServiceLine } from '@/components/portal/agent-requests'
import { PrivateGuard } from '@/components/portal/auth'
import { EmptyState, PrivateShell } from '@/components/portal/shell'
import { hostingApi } from '@/lib/portal/hosting'
import type { PortalProfile } from '@/lib/portal/types'

export const Route = createFileRoute('/admin/agent-requests')({ validateSearch: (search: Record<string, unknown>): { service?: ServiceLine } => ({ service: typeof search.service === 'string' && search.service in serviceLineLabels ? search.service as ServiceLine : undefined }), head: () => ({ meta: [{ title: 'Requests | GUARDEMAR' }, { name: 'robots', content: 'noindex, nofollow' }] }), component: Page })
function Page() { return <PrivateGuard area="admin">{(profile) => <Inbox profile={profile} />}</PrivateGuard> }

function Inbox({ profile }: { profile: PortalProfile }) {
  const { service } = Route.useSearch()
  const navigate = Route.useNavigate()
  const [status, setStatus] = useState<'open' | 'closed' | 'all'>('open')
  const [origin, setOrigin] = useState<'' | AgentRequest['origin']>('')
  const [requests, setRequests] = useState<AgentRequest[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function load() { setRequests((await hostingApi<{ requests: AgentRequest[] }>(`agent-requests?status=${status}`)).requests) }
  useEffect(() => { load().catch((reason) => setError(reason.message)) }, [status])

  const visible = (requests ?? []).filter((request) => (!origin || request.origin === origin) && (!service || serviceLineOf(request) === service))
  return <PrivateShell area="admin" profile={profile} title={service ? `Requests · ${serviceLineLabels[service]}` : 'Requests'} eyebrow="From prospects, owners and guests">
    {error && <div className="portal-notice error" role="alert">{error}</div>}
    <div className="hosting-toolbar">
      <label>Service<select value={service ?? ''} onChange={(event) => void navigate({ search: { service: (event.target.value || undefined) as ServiceLine | undefined } })}><option value="">All three</option>{Object.entries(serviceLineLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label>Show<select value={status} onChange={(event) => setStatus(event.target.value as typeof status)}><option value="open">Open</option><option value="closed">Closed</option><option value="all">All</option></select></label>
      <label>From<select value={origin} onChange={(event) => setOrigin(event.target.value as typeof origin)}><option value="">Everyone</option><option value="public">Prospects</option><option value="owner">Owners</option><option value="guest">Guests</option></select></label>
    </div>
    {requests === null ? <div className="private-panel">Loading requests…</div> : visible.length === 0 ? <EmptyState title="Nothing waiting">Requests sent through AI assistants, the owner tools and the guest stay page appear here. Enquiries from the website form arrive by email at info@guardemar.com.</EmptyState> :
      <div className="agent-request-list">{visible.map((request) => <AgentRequestCard key={request.id} request={request} onChanged={load} />)}</div>}
  </PrivateShell>
}
