import { Link, useNavigate } from '@tanstack/react-router'
import { BedDouble, Building2, CalendarDays, ClipboardCheck, Home, LayoutDashboard, LogOut, Menu, MessageSquare, PaintRoller, UserRound, Users, X } from 'lucide-react'
import { type ReactNode, useState } from 'react'

import { getPrivateLoginPath, getRoleLabel, type PrivateArea } from '@/lib/portal/access'
import { getPortalSupabase } from '@/lib/portal/supabase'
import type { PortalProfile } from '@/lib/portal/types'

type NavLink = { to: string; label: string; icon: typeof Home; search?: Record<string, string> }
type NavGroup = { heading?: string; links: NavLink[] }

const portalGroups: NavGroup[] = [{ links: [
  { to: '/portal', label: 'Overview', icon: LayoutDashboard },
  { to: '/portal/properties', label: 'Properties', icon: Home },
  { to: '/portal/inspections', label: 'Visit reports', icon: ClipboardCheck },
  { to: '/portal/account', label: 'Account', icon: UserRound },
] }]

// The backoffice follows the three services Guardemar sells. Add a link here
// only if it serves one of them, or the clients and team behind all three.
const adminGroups: NavGroup[] = [
  { links: [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/agent-requests', label: 'Requests', icon: MessageSquare },
    { to: '/admin/clients', label: 'Clients', icon: Users },
    { to: '/admin/properties', label: 'Properties', icon: Building2 },
  ] },
  { heading: 'Property management', links: [
    { to: '/admin/inspections', label: 'Visits', icon: ClipboardCheck },
  ] },
  { heading: 'Alojamento Local', links: [
    { to: '/admin/hosting', label: 'Listings', icon: BedDouble },
    { to: '/admin/bookings', label: 'Bookings', icon: CalendarDays },
  ] },
  { heading: 'Renovations', links: [
    { to: '/admin/agent-requests', label: 'Renovation requests', icon: PaintRoller, search: { service: 'renovations' } },
  ] },
  { heading: 'Settings', links: [
    { to: '/admin/team', label: 'Team', icon: UserRound },
  ] },
]

export function PrivateShell({ area, profile, title, eyebrow, children, action }: { area: PrivateArea; profile: PortalProfile; title: string; eyebrow?: string; children: ReactNode; action?: ReactNode }) {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const groups = area === 'admin' ? adminGroups : portalGroups
  const displayName = [profile.firstName, profile.lastName].filter(Boolean).join(' ') || (area === 'admin' ? 'Guardemar' : 'Guardemar client')
  const roleLabel = getRoleLabel(profile.role)

  async function logout() {
    const supabase = await getPortalSupabase()
    await supabase.auth.signOut({ scope: 'local' })
    await navigate({ to: getPrivateLoginPath(area), replace: true })
  }

  return <div className={`private-app private-app-${area}`}>
    <aside className={open ? 'private-sidebar open' : 'private-sidebar'}>
      <div className="private-sidebar-head"><Link to="/" className="private-app-logo"><img src="/guardemar-logo.svg" alt="GUARDEMAR" /></Link><button className="private-close" onClick={() => setOpen(false)} aria-label="Close navigation"><X /></button></div>
      <div className="private-area-label">{area === 'admin' ? 'Operations' : 'Client portal'}</div>
      <nav aria-label={area === 'admin' ? 'Backoffice navigation' : 'Portal navigation'}>
        {groups.map((group, index) => <div className="private-nav-group" key={group.heading ?? index}>
          {group.heading && <p className="private-nav-heading">{group.heading}</p>}
          {group.links.map(({ to, label, icon: Icon, search }) => <Link key={label} to={to as '/admin'} search={(search ?? {}) as never} activeOptions={{ exact: to === '/admin' || to === '/portal' || to === '/admin/agent-requests', includeSearch: to === '/admin/agent-requests' }} onClick={() => setOpen(false)} activeProps={{ className: 'active' }}><Icon aria-hidden="true" />{label}</Link>)}
        </div>)}
      </nav>
      <div className="private-user"><span>{displayName}</span><small>{roleLabel}</small><button onClick={logout}><LogOut aria-hidden="true" />Log out</button></div>
    </aside>
    {open && <button className="private-scrim" onClick={() => setOpen(false)} aria-label="Close navigation" />}
    <div className="private-main">
      <header className="private-topbar"><button className="private-menu" onClick={() => setOpen(true)} aria-label="Open navigation"><Menu /></button><span>GUARDEMAR</span><span className="private-topbar-area">{area === 'admin' ? 'Operations' : 'Your home'}</span></header>
      <main className="private-content" id="private-main">
        <div className="private-page-heading"><div>{eyebrow && <p className="private-eyebrow">{eyebrow}</p>}<h1>{title}</h1></div>{action}</div>
        {children}
      </main>
    </div>
  </div>
}

export function EmptyState({ title, children }: { title: string; children: ReactNode }) {
  return <div className="private-empty"><Home aria-hidden="true" /><h2>{title}</h2><p>{children}</p></div>
}
