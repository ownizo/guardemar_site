import assert from 'node:assert/strict'
import test from 'node:test'

import { agentTools, normaliseName, serviceAreaFor } from '../netlify/functions/_agent-tools.mts'
import { handleRpc, toolList } from '../netlify/functions/mcp.mts'

const noDatabase = () => { throw new Error('database must not be used') }

test('initialize negotiates a supported protocol version and advertises tools', async () => {
  const reply: any = await handleRpc({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } }, noDatabase)
  assert.equal(reply.result.protocolVersion, '2025-06-18')
  assert.deepEqual(reply.result.capabilities, { tools: { listChanged: false } })
  const fallback: any = await handleRpc({ jsonrpc: '2.0', id: 2, method: 'initialize', params: { protocolVersion: '1999-01-01' } }, noDatabase)
  assert.equal(fallback.result.protocolVersion, '2025-06-18')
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
  for (const name of ['get_guardemar_services', 'check_service_area', 'request_proposal', 'owner_sign_in', 'owner_get_visit_reports', 'guest_verify_stay', 'guest_report_problem']) assert.ok(tools.some((tool) => tool.name === name), name)
})

test('guest tools always require the access code and surname', () => {
  for (const tool of agentTools.filter((item) => item.audience === 'guest')) {
    const schema: any = toolList().find((item) => item.name === tool.name)!.inputSchema
    assert.deepEqual(['access_code', 'last_name'].filter((key) => schema.required?.includes(key)), ['access_code', 'last_name'], tool.name)
  }
})

test('owner data tools always require an owner token', () => {
  for (const tool of agentTools.filter((item) => item.audience === 'owner' && !['owner_sign_in', 'owner_verify_code'].includes(item.name))) {
    const schema: any = toolList().find((item) => item.name === tool.name)!.inputSchema
    assert.ok(schema.required?.includes('owner_token'), tool.name)
  }
})

test('invalid tool arguments are reported as tool errors, not protocol errors', async () => {
  const reply: any = await handleRpc({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'check_service_area', arguments: {} } }, noDatabase)
  assert.equal(reply.result.isError, true)
})

test('public tools answer without touching the database', async () => {
  const services: any = await handleRpc({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'get_guardemar_services', arguments: {} } }, noDatabase)
  assert.equal(services.result.isError, false)
  assert.equal(services.result.structuredContent.propertyCarePlans.length, 3)
  const area: any = await handleRpc({ jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'check_service_area', arguments: { locality: 'Praia da Luz' } } }, noDatabase)
  assert.deepEqual({ propertyCare: area.result.structuredContent.propertyCare, hosting: area.result.structuredContent.hosting }, { propertyCare: true, hosting: true })
})

test('service areas: hosting only between Lagos and Sagres', () => {
  assert.deepEqual(serviceAreaFor('Carvoeiro'), { propertyCare: true, hosting: false })
  assert.deepEqual(serviceAreaFor('Vila do Bispo'), { propertyCare: true, hosting: true })
  assert.deepEqual(serviceAreaFor('Barão de São João'), { propertyCare: true, hosting: true })
  assert.deepEqual(serviceAreaFor('Lisboa'), { propertyCare: false, hosting: false })
})

test('surname matching ignores accents, case and punctuation', () => {
  assert.equal(normaliseName("O'Brien-Gonçalves"), normaliseName('obrien gonçalves'))
  assert.equal(normaliseName('MÜLLER'), 'muller')
})
