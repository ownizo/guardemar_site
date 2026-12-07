import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import test from 'node:test'

import { authorizationServerMetadata, protectedResourceMetadata, validRedirectUri, verifyPkce, OWNERS_RESOURCE } from '../netlify/functions/_oauth-shared.mts'

test('authorization server metadata advertises PKCE S256, DCR and public clients', () => {
  const metadata = authorizationServerMetadata()
  assert.equal(metadata.issuer, 'https://guardemar.com')
  assert.deepEqual(metadata.code_challenge_methods_supported, ['S256'])
  assert.deepEqual(metadata.token_endpoint_auth_methods_supported, ['none'])
  assert.ok(metadata.registration_endpoint.endsWith('/api/oauth/register'))
})

test('protected resource metadata names the resource and authorization server', () => {
  assert.deepEqual(protectedResourceMetadata(OWNERS_RESOURCE).authorization_servers, ['https://guardemar.com'])
  assert.equal(protectedResourceMetadata(OWNERS_RESOURCE).resource, 'https://guardemar.com/mcp/owners')
})

test('PKCE S256 verification', () => {
  const verifier = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk'
  const challenge = createHash('sha256').update(verifier).digest('base64url')
  assert.equal(verifyPkce(verifier, challenge), true)
  assert.equal(verifyPkce(`${verifier}x`, challenge), false)
  assert.equal(verifyPkce('short', challenge), false)
})

test('redirect URIs: https, or http only for localhost', () => {
  assert.equal(validRedirectUri('https://chatgpt.com/connector_platform_oauth_redirect'), true)
  assert.equal(validRedirectUri('https://claude.ai/api/mcp/auth_callback'), true)
  assert.equal(validRedirectUri('http://localhost:6274/callback'), true)
  assert.equal(validRedirectUri('http://evil.example/cb'), false)
  assert.equal(validRedirectUri('javascript:alert(1)'), false)
  assert.equal(validRedirectUri('https://example.com/cb#fragment'), false)
})
