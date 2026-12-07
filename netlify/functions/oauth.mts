// GUARDEMAR OAuth 2.1 authorization server for AI assistants (MCP owner tools).
//   /.well-known/oauth-authorization-server   (RFC 8414) — also served as openid-configuration
//   /.well-known/oauth-protected-resource[/mcp|/mcp/owners]  (RFC 9728)
//   POST /api/oauth/register    dynamic client registration (RFC 7591), public clients only
//   GET  /api/oauth/client      client details for the consent page
//   POST /api/oauth/authorize   issues an authorization code for the signed-in portal user
//   POST /api/oauth/token       authorization_code (+PKCE S256) and refresh_token grants
//   POST /api/oauth/revoke      token revocation (RFC 7009)
import { randomBytes } from 'node:crypto'

import type { Config } from '@netlify/functions'
import { z } from 'zod'

import { ACCESS_TOKEN_SECONDS, CODE_SECONDS, ISSUER, MCP_RESOURCE, OWNER_SCOPE, OWNERS_RESOURCE, REFRESH_TOKEN_SECONDS, authorizationServerMetadata, hashToken, protectedResourceMetadata, randomToken, validRedirectUri, verifyPkce } from './_oauth-shared.mts'
import { authenticate, HttpError, serviceDatabase } from './_subscription-shared.mts'

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization, MCP-Protocol-Version' }
const reply = (body: unknown, status = 200, extra: Record<string, string> = {}) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Pragma: 'no-cache', ...cors, ...extra } })
const oauthError = (error: string, description: string, status = 400) => reply({ error, error_description: description }, status)
const allowedResources = [MCP_RESOURCE, OWNERS_RESOURCE, `${MCP_RESOURCE}/`, `${OWNERS_RESOURCE}/`]

async function readParams(req: Request): Promise<Record<string, string>> {
  const type = req.headers.get('content-type') ?? ''
  if (type.includes('application/json')) return await req.json()
  return Object.fromEntries(new URLSearchParams(await req.text()))
}

async function issueTokens(database: ReturnType<typeof serviceDatabase>, clientId: string, userId: string, resource: string | null, scope: string | null) {
  const access = randomToken('gmat')
  const refresh = randomToken('gmrt')
  const now = Date.now()
  const { error } = await database.from('oauth_tokens').insert({
    client_id: clientId, user_id: userId, access_hash: hashToken(access), access_expires_at: new Date(now + ACCESS_TOKEN_SECONDS * 1000).toISOString(),
    refresh_hash: hashToken(refresh), refresh_expires_at: new Date(now + REFRESH_TOKEN_SECONDS * 1000).toISOString(), resource, scope,
  })
  if (error) throw error
  return reply({ access_token: access, token_type: 'Bearer', expires_in: ACCESS_TOKEN_SECONDS, refresh_token: refresh, scope: scope ?? OWNER_SCOPE })
}

export async function handleOauth(req: Request) {
  const url = new URL(req.url)
  const path = url.pathname.replace(/\/$/, '')
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })

  try {
    // ---------------- Discovery ----------------
    if (req.method === 'GET' && (path === '/.well-known/oauth-authorization-server' || path === '/.well-known/openid-configuration')) return reply(authorizationServerMetadata())
    if (req.method === 'GET' && path === '/.well-known/oauth-protected-resource/mcp/owners') return reply(protectedResourceMetadata(OWNERS_RESOURCE))
    if (req.method === 'GET' && (path === '/.well-known/oauth-protected-resource' || path === '/.well-known/oauth-protected-resource/mcp')) return reply(protectedResourceMetadata(MCP_RESOURCE))

    const database = serviceDatabase()

    // ---------------- Dynamic client registration ----------------
    if (req.method === 'POST' && path === '/api/oauth/register') {
      const body = await req.json().catch(() => null) as Record<string, unknown> | null
      const redirectUris = Array.isArray(body?.redirect_uris) ? (body!.redirect_uris as unknown[]).map(String) : []
      if (!redirectUris.length || redirectUris.length > 10 || !redirectUris.every(validRedirectUri)) return oauthError('invalid_redirect_uri', 'redirect_uris must contain 1 to 10 https URIs (http only for localhost).')
      const method = String(body?.token_endpoint_auth_method ?? 'none')
      if (method !== 'none') return oauthError('invalid_client_metadata', 'Only public clients (token_endpoint_auth_method "none") are supported.')
      const clientName = typeof body?.client_name === 'string' ? body.client_name.slice(0, 200) : null
      const clientId = `gmc_${randomBytes(16).toString('base64url')}`
      const { error } = await database.from('oauth_clients').insert({ client_id: clientId, client_name: clientName, redirect_uris: redirectUris })
      if (error) throw error
      return reply({ client_id: clientId, client_id_issued_at: Math.floor(Date.now() / 1000), client_name: clientName, redirect_uris: redirectUris, grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'], token_endpoint_auth_method: 'none', scope: OWNER_SCOPE }, 201)
    }

    // ---------------- Consent page helpers ----------------
    if (req.method === 'GET' && path === '/api/oauth/client') {
      const clientId = url.searchParams.get('client_id') ?? ''
      const redirectUri = url.searchParams.get('redirect_uri') ?? ''
      const { data: client } = await database.from('oauth_clients').select('client_id,client_name,redirect_uris').eq('client_id', clientId).maybeSingle()
      if (!client) return oauthError('invalid_client', 'This application is not registered with Guardemar.', 404)
      if (!client.redirect_uris.includes(redirectUri)) return oauthError('invalid_request', 'The redirect address does not match the application registration.')
      return reply({ clientName: client.client_name ?? 'An AI assistant', redirectHost: new URL(redirectUri).host })
    }

    if (req.method === 'POST' && path === '/api/oauth/authorize') {
      const auth = await authenticate(req)
      const input = z.object({
        client_id: z.string().min(1).max(200), redirect_uri: z.string().url(), response_type: z.literal('code'),
        code_challenge: z.string().regex(/^[A-Za-z0-9\-_]{43}$/), code_challenge_method: z.literal('S256'),
        state: z.string().max(2000).optional(), scope: z.string().max(200).optional(), resource: z.string().max(300).optional(),
        decision: z.enum(['allow', 'deny']),
      }).parse(await req.json())
      const { data: client } = await database.from('oauth_clients').select('client_id,redirect_uris').eq('client_id', input.client_id).maybeSingle()
      if (!client || !client.redirect_uris.includes(input.redirect_uri)) throw new HttpError(400, 'This application or redirect address is not registered.', 'INVALID_CLIENT')
      const redirect = new URL(input.redirect_uri)
      if (input.state) redirect.searchParams.set('state', input.state)
      redirect.searchParams.set('iss', ISSUER)
      if (input.decision === 'deny') { redirect.searchParams.set('error', 'access_denied'); return reply({ redirect: redirect.toString() }) }
      if (input.resource && !allowedResources.includes(input.resource)) { redirect.searchParams.set('error', 'invalid_target'); return reply({ redirect: redirect.toString() }) }
      const { data: links } = await database.from('client_users').select('client_id,clients!inner(active)').eq('user_id', auth.user.id).eq('clients.active', true)
      if (!links?.length) throw new HttpError(403, 'This Guardemar account is not linked to a customer record, so there is nothing to share with an assistant. Please contact Guardemar.', 'NOT_A_CUSTOMER')
      const code = randomToken('gmcode')
      const { error } = await database.from('oauth_authorization_codes').insert({ code_hash: hashToken(code), client_id: client.client_id, user_id: auth.user.id, redirect_uri: input.redirect_uri, code_challenge: input.code_challenge, resource: input.resource ?? null, scope: OWNER_SCOPE, expires_at: new Date(Date.now() + CODE_SECONDS * 1000).toISOString() })
      if (error) throw error
      await database.from('audit_events').insert({ actor_user_id: auth.user.id, event_type: 'AGENT_ACCESS_GRANTED', entity_type: 'oauth_client', metadata: { clientId: client.client_id } })
      redirect.searchParams.set('code', code)
      return reply({ redirect: redirect.toString() })
    }

    // ---------------- Token endpoint ----------------
    if (req.method === 'POST' && path === '/api/oauth/token') {
      const params = await readParams(req)
      if (params.grant_type === 'authorization_code') {
        if (!params.code || !params.code_verifier || !params.client_id || !params.redirect_uri) return oauthError('invalid_request', 'code, code_verifier, client_id and redirect_uri are required.')
        const { data: record } = await database.from('oauth_authorization_codes').select('*').eq('code_hash', hashToken(params.code)).maybeSingle()
        if (!record || record.used_at || Date.parse(record.expires_at) < Date.now()) return oauthError('invalid_grant', 'The authorization code is invalid or has expired.')
        const { data: claimed } = await database.from('oauth_authorization_codes').update({ used_at: new Date().toISOString() }).eq('code_hash', record.code_hash).is('used_at', null).select('code_hash').maybeSingle()
        if (!claimed) return oauthError('invalid_grant', 'The authorization code has already been used.')
        if (record.client_id !== params.client_id || record.redirect_uri !== params.redirect_uri) return oauthError('invalid_grant', 'The code was issued to a different client or redirect address.')
        if (!verifyPkce(params.code_verifier, record.code_challenge)) return oauthError('invalid_grant', 'PKCE verification failed.')
        if (params.resource && record.resource && params.resource !== record.resource) return oauthError('invalid_target', 'The resource does not match the authorization request.')
        await database.from('oauth_clients').update({ last_used_at: new Date().toISOString() }).eq('client_id', record.client_id)
        return await issueTokens(database, record.client_id, record.user_id, params.resource || record.resource, record.scope)
      }
      if (params.grant_type === 'refresh_token') {
        if (!params.refresh_token || !params.client_id) return oauthError('invalid_request', 'refresh_token and client_id are required.')
        const { data: token } = await database.from('oauth_tokens').select('*').eq('refresh_hash', hashToken(params.refresh_token)).maybeSingle()
        if (!token || token.revoked_at || !token.refresh_expires_at || Date.parse(token.refresh_expires_at) < Date.now() || token.client_id !== params.client_id) return oauthError('invalid_grant', 'The refresh token is invalid or has expired.')
        // Rotation: the old token pair is revoked as soon as a new pair is issued.
        const { data: rotated } = await database.from('oauth_tokens').update({ revoked_at: new Date().toISOString() }).eq('id', token.id).is('revoked_at', null).select('id').maybeSingle()
        if (!rotated) return oauthError('invalid_grant', 'The refresh token has already been used.')
        return await issueTokens(database, token.client_id, token.user_id, token.resource, token.scope)
      }
      return oauthError('unsupported_grant_type', 'Supported grants: authorization_code, refresh_token.')
    }

    if (req.method === 'POST' && path === '/api/oauth/revoke') {
      const params = await readParams(req)
      if (params.token) {
        const hash = hashToken(params.token)
        await database.from('oauth_tokens').update({ revoked_at: new Date().toISOString() }).or(`access_hash.eq.${hash},refresh_hash.eq.${hash}`).is('revoked_at', null)
      }
      return new Response(null, { status: 200, headers: cors })
    }

    return oauthError('not_found', 'Unknown OAuth endpoint.', 404)
  } catch (error) {
    if (error instanceof z.ZodError) return oauthError('invalid_request', error.issues[0]?.message ?? 'Invalid request.')
    if (error instanceof HttpError) return reply({ error: error.code, error_description: error.message }, error.status)
    console.error('oauth_error', error)
    return oauthError('server_error', 'The request could not be completed.', 500)
  }
}

export default (req: Request) => handleOauth(req)
export const config: Config = {
  path: ['/.well-known/oauth-authorization-server', '/.well-known/openid-configuration', '/.well-known/oauth-protected-resource', '/.well-known/oauth-protected-resource/*', '/api/oauth/*'],
  rateLimit: { action: 'rate_limit', aggregateBy: ['ip'], windowLimit: 60, windowSize: 60 },
}
