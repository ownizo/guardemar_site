import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

import { AgentRequestCard, type AgentRequest } from '@/components/portal/agent-requests'
import { PrivateGuard } from '@/components/portal/auth'
import { EmptyState, PrivateShell } from '@/components/portal/shell'
import { hostingApi } from '@/lib/portal/hosting'
import type { PortalProfile } from '@/lib/portal/types'

export const Route = createFileRoute('/admin/agent-requests')({ head: () => ({ meta: [{ title: 'Agent requests | GUARDEMAR' }, { name: 'robots', content: 'noindex, nofollow' }] }), component: Page })
function Page() { return <PrivateGuard area="admin">{(profile) => <Inbox profile={profile} />}</PrivateGuard> }

function Inbox({ profile }: { profile: PortalProfile }) {
  const [status, setStatus] = useState<'open' | 'closed' | 'all'>('open')
  const [origin, setOrigin] = useState<'' | AgentRequest['origin']>('')
  const [requests, setRequests] = useState<AgentRequest[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function load() { setRequests((await hostingApi<{ requests: AgentRequest[] }>(`agent-requests?status=${status}`)).requests) }
  useEffect(() => { load().catch((reason) => setError(reason.message)) }, [status])

  const visible = (requests ?? []).filter((request) => !origin || request.origin === origin)
  return <PrivateShell area="admin" profile={profile} title="Agent requests" eyebrow="Prospects, owners and guests via AI assistants">
    {error && <div className="portal-notice error" role="alert">{error}</div>}
    <div className="hosting-toolbar">
      <label>Show<select value={status} onChange={(event) => setStatus(event.target.value as typeof status)}><option value="open">Open</option><option value="closed">Closed</option><option value="all">All</option></select></label>
      <label>From<select value={origin} onChange={(event) => setOrigin(event.target.value as typeof origin)}><option value="">Everyone</option><option value="public">Prospects</option><option value="owner">Owners</option><option value="guest">Guests</option></select></label>
    </div>
    {requests === null ? <div className="private-panel">Loading requests…</div> : visible.length === 0 ? <EmptyState title="Nothing waiting">Requests sent through the Guardemar agent appear here, and you are alerted by email (and WhatsApp once configured).</EmptyState> :
      <div className="agent-request-list">{visible.map((request) => <AgentRequestCard key={request.id} request={request} onChanged={load} />)}</div>}
  </PrivateShell>
}
