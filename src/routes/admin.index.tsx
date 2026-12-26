import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight, BedDouble, Building2, ClipboardCheck, MessageSquare, PaintRoller, Users } from 'lucide-react'
import { type ReactNode, useEffect, useState } from 'react'

import { agentKindLabels, serviceLineOf, type AgentRequest } from '@/components/portal/agent-requests'
import { PrivateGuard } from '@/components/portal/auth'
import { statusLabel } from '@/components/portal/inspection-report'
import { PrivateShell } from '@/components/portal/shell'
import { portalApi } from '@/lib/portal/api'
import { formatStayDate, guestName, hostingApi, type HostingBookingSummary } from '@/lib/portal/hosting'
import type { InspectionListItem, PortalProfile } from '@/lib/portal/types'

export const Route = createFileRoute('/admin/')({ head: () => ({ meta: [{ title: 'Operations | GUARDEMAR' }, { name: 'robots', content: 'noindex, nofollow' }] }), component: AdminDashboard })

function AdminDashboard() {
  return <PrivateGuard area="admin">{(profile) => <Dashboard profile={profile} />}</PrivateGuard>
}

const lisbonDate = (offset = 0) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon' }).format(new Date(Date.now() + offset * 86_400_000))
const openVisitStatuses = ['scheduled', 'in_progress', 'completed', 'awaiting_review']

// Each source loads on its own, so one failure never blanks the whole page.
function useSource<T>(load: () => Promise<T>) {
  const [state, setState] = useState<{ data: T | null; failed: boolean }>({ data: null, failed: false })
  useEffect(() => { load().then((data) => setState({ data, failed: false })).catch(() => setState({ data: null, failed: true })) }, [])
  return state
}

function ServicePanel<T>({ icon, title, source, empty, children, link }: { icon: ReactNode; title: string; source: { data: T[] | null; failed: boolean }; empty: string; children: (items: T[]) => ReactNode; link: ReactNode }) {
  return <section className="private-panel">
    <div className="panel-heading"><h2>{icon}{title}</h2>{link}</div>
    {source.failed ? <p className="portal-notice error" role="alert">This list could not be loaded. Refresh the page.</p> : !source.data ? <p className="panel-empty">Loading…</p> : source.data.length === 0 ? <p className="panel-empty">{empty}</p> : <ul className="service-line-list">{children(source.data.slice(0, 6))}</ul>}
  </section>
}

function Dashboard({ profile }: { profile: PortalProfile }) {
  const counts = useSource(() => portalApi<{ counts: { clients: number; properties: number } }>('admin/dashboard').then((data) => data.counts))
  const visits = useSource(() => portalApi<{ inspections: InspectionListItem[] }>('admin/inspections').then((data) => data.inspections.filter((visit) => openVisitStatuses.includes(visit.status)).sort((a, b) => a.scheduled_for.localeCompare(b.scheduled_for))))
  const stays = useSource(() => hostingApi<{ bookings: HostingBookingSummary[] }>(`bookings?${new URLSearchParams({ from: lisbonDate(), to: lisbonDate(30), status: 'active' })}`).then((data) => [...data.bookings].sort((a, b) => a.arrival_date.localeCompare(b.arrival_date))))
  const requests = useSource(() => hostingApi<{ requests: AgentRequest[] }>('agent-requests?status=open').then((data) => data.requests))
  const renovations = { failed: requests.failed, data: requests.data?.filter((request) => serviceLineOf(request) === 'renovations') ?? null }
  const today = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Lisbon' }).format(new Date())
  const shortDate = (value: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'Europe/Lisbon' }).format(new Date(value))

  return <PrivateShell area="admin" profile={profile} title="Operations dashboard" eyebrow={today}>
    <div className="operations-summary">
      <Link to="/admin/clients"><Users /><span><strong>{counts.data?.clients ?? '–'}</strong>Active clients</span><ArrowRight /></Link>
      <Link to="/admin/properties"><Building2 /><span><strong>{counts.data?.properties ?? '–'}</strong>Active properties</span><ArrowRight /></Link>
      <Link to="/admin/agent-requests" search={{}}><MessageSquare /><span><strong>{requests.data?.length ?? '–'}</strong>Open requests</span><ArrowRight /></Link>
    </div>
    <div className="operations-grid three">
      <ServicePanel icon={<ClipboardCheck />} title="Property management" source={visits} empty="No visits scheduled or waiting for review." link={<Link to="/admin/inspections">Visits</Link>}>
        {(items) => items.map((visit) => <li key={visit.id}><Link to="/admin/inspections/$id" params={{ id: visit.id }}><span>{visit.property_name}</span><small>{shortDate(visit.scheduled_for)} · {statusLabel(visit.status)}</small></Link></li>)}
      </ServicePanel>
      <ServicePanel icon={<BedDouble />} title="Alojamento Local" source={stays} empty="No stays in the next 30 days." link={<Link to="/admin/bookings">Bookings</Link>}>
        {(items) => items.map((stay) => <li key={stay.id}><Link to="/admin/bookings/$id" params={{ id: stay.id }}><span>{stay.listingCode} · {guestName(stay)}</span><small>{formatStayDate(stay.arrival_date)} → {formatStayDate(stay.departure_date)}</small></Link></li>)}
      </ServicePanel>
      <ServicePanel icon={<PaintRoller />} title="Renovations" source={renovations} empty="No open renovation requests." link={<Link to="/admin/agent-requests" search={{ service: 'renovations' }}>Requests</Link>}>
        {(items) => items.map((request) => <li key={request.id}><Link to="/admin/agent-requests" search={{ service: 'renovations' }}><span>{request.contact_name ?? request.reference}</span><small>{agentKindLabels[request.kind] ?? request.kind} · {shortDate(request.created_at)}</small></Link></li>)}
      </ServicePanel>
    </div>
  </PrivateShell>
}
