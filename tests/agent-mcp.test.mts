import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'

import { agentTools, currentArguments, normaliseName, serviceAreaFor } from '../netlify/functions/_agent-tools.mts'
import { handleRpc, toolList } from '../netlify/functions/mcp.mts'

const noDatabase = () => { throw new Error('database must not be used') }

test('initialize negotiates a supported protocol version and advertises tools', async () => {
  const reply: any = await handleRpc({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } }, noDatabase)
  assert.equal(reply.result.protocolVersion, '2025-06-18')
  assert.deepEqual(reply.result.capabilities, { tools: { listChanged: false } })
  const fallback: any = await handleRpc({ jsonrpc: '2.0', id: 2, method: 'initialize', params: { protocolVersion: '1999-01-01' } }, noDatabase)
  assert.equal(fallback.result.protocolVersion, '2025-06-18')
})

test('official registry metadata fits the registry description limit and matches runtime version', async () => {
  const metadata = JSON.parse(await readFile(new URL('../server.json', import.meta.url), 'utf8'))
  assert.ok(metadata.description.length > 0 && metadata.description.length <= 100)
  const reply: any = await handleRpc({ jsonrpc: '2.0', id: 3, method: 'initialize', params: { protocolVersion: '2025-06-18' } }, noDatabase)
  assert.equal(reply.result.serverInfo.version, metadata.version)
  assert.equal(reply.result.serverInfo.title, metadata.title)
})

test('notifications get no response body', async () => {
  assert.equal(await handleRpc({ jsonrpc: '2.0', method: 'notifications/initialized' }, noDatabase), null)
})

test('every tool has an object input schema, annotations and a unique name', () => {
  const tools = toolList()
  assert.equal(new Set(tools.map((tool) => tool.name)).size, tools.length)
  for (const tool of tools) {
    assert.equal(tool.inputSchema.type, 'object')
    assert.equal(typeof tool.annotations.readOnlyHint, 'boolean')
    assert.ok(tool.description.length > 40, tool.name)
  }
  for (const name of ['get_guardemar_services', 'check_service_area', 'request_proposal', 'get_guest_stay_link', 'owner_list_properties', 'owner_get_visit_reports']) assert.ok(tools.some((tool) => tool.name === name), name)
})

test('listed endpoints never take booking codes; guest tools only on /mcp/guests', () => {
  for (const endpoint of ['main', 'public', 'owners'] as const) {
    for (const tool of toolList(endpoint)) {
      assert.ok(!tool.name.startsWith('guest_'), `${endpoint}: ${tool.name}`)
      assert.ok(!/access_code|last_name/.test(JSON.stringify(tool.inputSchema)), `${endpoint}: ${tool.name}`)
    }
  }
  assert.ok(toolList('public').every((tool) => !tool.name.startsWith('owner_')))
  assert.deepEqual(toolList('public').map((tool) => tool.name).sort(), ['check_service_area', 'get_emergency_contacts', 'get_guardemar_services', 'get_guest_stay_link', 'request_proposal'])
})

test('guest tools always require the access code and surname', () => {
  for (const tool of agentTools.filter((item) => item.audience === 'guest')) {
    const schema: any = toolList('guests').find((item) => item.name === tool.name)!.inputSchema
    assert.deepEqual(['access_code', 'last_name'].filter((key) => schema.required?.includes(key)), ['access_code', 'last_name'], tool.name)
  }
})

test('owner tools use OAuth security schemes and are the only tools on /mcp/owners', () => {
  for (const tool of toolList('main')) {
    const owner = tool.name.startsWith('owner_')
    assert.deepEqual(tool.securitySchemes, owner ? [{ type: 'oauth2', scopes: ['owner'] }] : [{ type: 'noauth' }], tool.name)
    assert.ok(!JSON.stringify(tool.inputSchema).includes('owner_token'), tool.name)
  }
  const owners = toolList('owners')
  assert.ok(owners.length > 0 && owners.every((tool) => tool.name.startsWith('owner_')))
  assert.ok(!toolList('main').some((tool) => tool.name === 'owner_sign_in' || tool.name === 'owner_verify_code'))
})

test('an owner tool called without sign-in asks the client to link the account', async () => {
  const reply: any = await handleRpc({ jsonrpc: '2.0', id: 9, method: 'tools/call', params: { name: 'owner_list_properties', arguments: {} } }, () => ({ database: null as never, ownerUserId: null }))
  assert.equal(reply.result.isError, true)
  const challenge = reply.result._meta['mcp/www_authenticate'][0]
  assert.match(challenge, /^Bearer resource_metadata="https:\/\/guardemar\.com\/\.well-known\/oauth-protected-resource"/)
  assert.match(challenge, /error="insufficient_scope"/)
  assert.match(challenge, /error_description="/)
})

test('invalid tool arguments are reported as tool errors, not protocol errors', async () => {
  const reply: any = await handleRpc({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'check_service_area', arguments: {} } }, noDatabase)
  assert.equal(reply.result.isError, true)
})

test('public tools answer without touching the database', async () => {
  const services: any = await handleRpc({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'get_guardemar_services', arguments: {} } }, noDatabase)
  assert.equal(services.result.isError, false)
  const catalog = services.result.structuredContent
  assert.match(catalog.propertyManagement.pricing, /written proposal/i)
  assert.ok(!JSON.stringify(catalog).includes('monthlyPriceNet'))
  assert.deepEqual(catalog.services.map((service: { id: string }) => service.id), [
    'property_management', 'alojamento_local', 'renovations',
  ])
  assert.equal(JSON.stringify(catalog).includes('apartment'), false)
  assert.equal(JSON.stringify(catalog).includes('home_watch'), false)
  const guestExtra = agentTools.find((tool) => tool.name === 'guest_request_extra')!
  for (const id of ['bike_hire', 'boat_trip', 'private_chef', 'babysitting', 'grocery_delivery']) {
    assert.equal(guestExtra.input.safeParse({
      access_code: 'TESTCODE', last_name: 'Example', extra: id, details: 'Test request',
    }).success, true, id)
  }
  const proposal = agentTools.find((tool) => tool.name === 'request_proposal')!
  assert.deepEqual((toolList('main').find((tool) => tool.name === 'request_proposal')!.inputSchema as any).properties.service.enum, ['property_management', 'alojamento_local', 'renovations', 'other'])
  // Assistants keep a copy of the tool schema, so an old service name must still reach Guardemar.
  assert.deepEqual(currentArguments('request_proposal', { service: 'renovations_interiors' }), { service: 'renovations' })
  assert.deepEqual(currentArguments('request_proposal', { service: 'booking_management' }), { service: 'alojamento_local' })
  for (const service of ['property_management', 'alojamento_local', 'renovations']) {
    assert.equal(proposal.input.safeParse({
      service, name: 'Example Owner', email: 'owner@example.com',
      property_locality: 'Lagos', message: 'Test proposal request',
    }).success, true, service)
  }
  const area: any = await handleRpc({ jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'check_service_area', arguments: { locality: 'Praia da Luz' } } }, noDatabase)
  assert.deepEqual({ propertyManagement: area.result.structuredContent.propertyManagement, hosting: area.result.structuredContent.hosting }, { propertyManagement: true, hosting: true })
})

test('service areas: property management and Alojamento Local both run from Carvoeiro to Sagres', () => {
  assert.deepEqual(serviceAreaFor('Carvoeiro'), { propertyManagement: true, hosting: true, renovations: true })
  assert.deepEqual(serviceAreaFor('Vila do Bispo'), { propertyManagement: true, hosting: true, renovations: true })
  assert.deepEqual(serviceAreaFor('Barão de São João'), { propertyManagement: true, hosting: true, renovations: true })
  assert.deepEqual(serviceAreaFor('Lisboa'), { propertyManagement: false, hosting: false, renovations: false })
})

test('surname matching ignores accents, case and punctuation', () => {
  assert.equal(normaliseName("O'Brien-Gonçalves"), normaliseName('obrien gonçalves'))
  assert.equal(normaliseName('MÜLLER'), 'muller')
})
