// OAuth 2.1 helpers shared by the authorization server (oauth.mts) and the MCP server.
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

import type { SupabaseClient } from '@supabase/supabase-js'

import { environment } from './_subscription-shared.mts'

export const ISSUER = 'https://guardemar.com'
export const MCP_RESOURCE = `${ISSUER}/mcp`
export const OWNERS_RESOURCE = `${ISSUER}/mcp/owners`
export const OWNER_SCOPE = 'owner'
export const ACCESS_TOKEN_SECONDS = 60 * 60
export const REFRESH_TOKEN_SECONDS = 30 * 24 * 60 * 60
export const CODE_SECONDS = 10 * 60

export function resourceMetadataUrl(resource: string) {
  return resource === OWNERS_RESOURCE ? `${ISSUER}/.well-known/oauth-protected-resource/mcp/owners` : `${ISSUER}/.well-known/oauth-protected-resource`
}

export function authorizationServerMetadata() {
  return {
    issuer: ISSUER,
    authorization_endpoint: `${ISSUER}/oauth/authorize/`,
    token_endpoint: `${ISSUER}/api/oauth/token`,
    registration_endpoint: `${ISSUER}/api/oauth/register`,
    revocation_endpoint: `${ISSUER}/api/oauth/revoke`,
    response_types_supported: ['code'],
    authorization_response_iss_parameter_supported: true,
    grant_types_supported: ['authorization_code', 'refresh_token'],
    code_challenge_methods_supported: ['S256'],
    token_endpoint_auth_methods_supported: ['none'],
    revocation_endpoint_auth_methods_supported: ['none'],
    scopes_supported: [OWNER_SCOPE],
    service_documentation: `${ISSUER}/ai-assistants/`,
  }
}

export function protectedResourceMetadata(resource: string) {
  return {
    resource,
    authorization_servers: [ISSUER],
    scopes_supported: [OWNER_SCOPE],
    bearer_methods_supported: ['header'],
    resource_name: 'GUARDEMAR',
    resource_documentation: `${ISSUER}/ai-assistants/`,
  }
}

function secret() {
  const value = environment('AGENT_TOKEN_SECRET') || environment('SUPABASE_SERVICE_ROLE_KEY')
  if (!value) throw new Error('Token secret is not configured.')
  return value
}
export const hashToken = (value: string) => createHmac('sha256', secret()).update(`oauth:${value}`).digest('hex')
export const randomToken = (prefix: string) => `${prefix}_${randomBytes(32).toString('base64url')}`

export function verifyPkce(verifier: string, challenge: string) {
  if (!/^[A-Za-z0-9\-._~]{43,128}$/.test(verifier)) return false
  const computed = createHash('sha256').update(verifier).digest('base64url')
  return computed.length === challenge.length && timingSafeEqual(Buffer.from(computed), Buffer.from(challenge))
}

export function validRedirectUri(value: string) {
  try {
    const url = new URL(value)
    if (url.hash) return false
    if (url.protocol === 'https:') return true
    return url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  } catch { return false }
}

export type OwnerAuth = { userId: string; tokenId: string }

/** Validates a bearer access token for one of the Guardemar MCP resources. */
export async function verifyAccessToken(database: SupabaseClient, bearer: string | null | undefined): Promise<OwnerAuth | null> {
  const token = bearer?.replace(/^Bearer\s+/i, '').trim()
  if (!token || !token.startsWith('gmat_')) return null
  const { data } = await database.from('oauth_tokens').select('id,user_id,access_expires_at,revoked_at,resource').eq('access_hash', hashToken(token)).maybeSingle()
  if (!data || data.revoked_at || Date.parse(data.access_expires_at) < Date.now()) return null
  if (data.resource && ![MCP_RESOURCE, OWNERS_RESOURCE, `${MCP_RESOURCE}/`, `${OWNERS_RESOURCE}/`].includes(data.resource)) return null
  void database.from('oauth_tokens').update({ last_used_at: new Date().toISOString() }).eq('id', data.id)
  return { userId: data.user_id, tokenId: data.id }
}
