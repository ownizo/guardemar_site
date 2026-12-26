import { createFileRoute } from '@tanstack/react-router'
import { ArrowRight, Check, LoaderCircle, ShieldCheck } from 'lucide-react'
import { type FormEvent, useEffect, useState } from 'react'

import { PrivatePageFrame } from '@/components/portal/auth'
import { portalApi } from '@/lib/portal/api'
import { getPortalSupabase } from '@/lib/portal/supabase'

// OAuth 2.1 consent page for AI assistants (ChatGPT, Claude…) connecting to the
// Guardemar MCP server. Owners sign in with their Guardemar client portal account.
export const Route = createFileRoute('/oauth/authorize')({
  head: () => ({ meta: [{ title: 'Connect an AI assistant | GUARDEMAR' }, { name: 'robots', content: 'noindex, nofollow' }] }),
  component: AuthorizePage,
})

type Request = { client_id: string; redirect_uri: string; response_type: string; code_challenge: string; code_challenge_method: string; state?: string; scope?: string; resource?: string }
type Stage = 'loading' | 'invalid' | 'signin' | 'consent' | 'redirecting'

const permissions = ['See your Guardemar properties and their Alojamento Local status', 'Read your published visit reports', 'Send service requests and report issues on your behalf', 'See holiday-let bookings and income, and block dates for your own stays']

function AuthorizePage() {
  const [stage, setStage] = useState<Stage>('loading')
  const [request, setRequest] = useState<Request | null>(null)
  const [clientName, setClientName] = useState('An AI assistant')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [signedInAs, setSignedInAs] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const params = Object.fromEntries(new URLSearchParams(window.location.search)) as Partial<Request>
    if (params.response_type !== 'code' || !params.client_id || !params.redirect_uri || !params.code_challenge || params.code_challenge_method !== 'S256') {
      setError('This connection link is incomplete. Start the connection again from your AI assistant.'); setStage('invalid'); return
    }
    setRequest(params as Request)
    void (async () => {
      const response = await fetch(`/api/oauth/client?${new URLSearchParams({ client_id: params.client_id!, redirect_uri: params.redirect_uri! })}`)
      const body = await response.json().catch(() => ({}))
      if (!response.ok) { setError(body.error_description ?? 'This application is not registered with Guardemar.'); setStage('invalid'); return }
      setClientName(body.clientName)
      const supabase = await getPortalSupabase()
      const { data } = await supabase.auth.getSession()
      if (data.session) { setSignedInAs(data.session.user.email ?? ''); setStage('consent') } else setStage('signin')
    })().catch(() => { setError('Guardemar could not open this connection. Please try again.'); setStage('invalid') })
  }, [])

  async function signIn(event: FormEvent) {
    event.preventDefault()
    setBusy(true); setError('')
    try {
      const supabase = await getPortalSupabase()
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password })
      if (authError || !data.session) { setError('The email or password was not recognised.'); return }
      await portalApi('session/initialise', { method: 'POST' }).catch(() => undefined)
      setSignedInAs(data.session.user.email ?? email); setStage('consent')
    } finally { setBusy(false) }
  }

  async function signOut() {
    const supabase = await getPortalSupabase()
    await supabase.auth.signOut()
    setSignedInAs(''); setStage('signin')
  }

  async function decide(decision: 'allow' | 'deny') {
    if (!request) return
    setBusy(true); setError('')
    try {
      const supabase = await getPortalSupabase()
      const { data } = await supabase.auth.getSession()
      if (!data.session) { setStage('signin'); return }
      const response = await fetch('/api/oauth/authorize', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session.access_token}` }, body: JSON.stringify({ ...request, decision }) })
      const body = await response.json().catch(() => ({}))
      if (!response.ok || !body.redirect) { setError(body.error_description ?? 'The connection could not be completed.'); return }
      setStage('redirecting')
      window.location.assign(body.redirect)
    } finally { setBusy(false) }
  }

  return <PrivatePageFrame>
    <section className="auth-card oauth-card" aria-labelledby="oauth-title">
      <div className="auth-emblem"><ShieldCheck aria-hidden="true" /></div>
      <p className="private-eyebrow">GUARDEMAR · AI assistant access</p>
      {stage === 'loading' && <p><LoaderCircle className="spin" /> Checking the connection…</p>}
      {stage === 'invalid' && <><h1 id="oauth-title">Connection not available</h1><p className="form-error" role="alert">{error}</p></>}
      {stage === 'signin' && <>
        <h1 id="oauth-title">Sign in to connect {clientName}</h1>
        <p>Use your Guardemar client portal account. Your password stays with Guardemar and is never shared with {clientName}.</p>
        <form onSubmit={signIn} className="private-form">
          <label>Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="private-primary" disabled={busy}>{busy ? <><LoaderCircle className="spin" /> Signing in…</> : <>Sign in <ArrowRight /></>}</button>
        </form>
        <a className="quiet-link" href="/portal/forgot-password">Forgotten your password?</a>
      </>}
      {stage === 'consent' && <>
        <h1 id="oauth-title">Allow {clientName} to access your Guardemar account?</h1>
        <p>Signed in as <strong>{signedInAs}</strong>. <button type="button" className="link-button" onClick={() => void signOut()}>Not you?</button></p>
        <ul className="oauth-permissions">{permissions.map((item) => <li key={item}><Check aria-hidden="true" />{item}</li>)}</ul>
        <p className="auth-footnote">{clientName} never receives door or alarm codes, your password or payment details. You can disconnect it at any time from the assistant's settings.</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="oauth-actions"><button type="button" className="private-secondary" disabled={busy} onClick={() => void decide('deny')}>Cancel</button><button type="button" className="private-primary" disabled={busy} onClick={() => void decide('allow')}>{busy ? <LoaderCircle className="spin" /> : 'Allow access'}</button></div>
      </>}
      {stage === 'redirecting' && <><h1 id="oauth-title">Connected</h1><p>Returning you to {clientName}…</p></>}
    </section>
  </PrivatePageFrame>
}
