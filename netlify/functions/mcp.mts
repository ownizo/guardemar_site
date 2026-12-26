// GUARDEMAR MCP server — stateless Streamable HTTP transport (JSON responses).
//   https://guardemar.com/mcp         public + guest tools without sign-in; owner tools
//                                     declare OAuth per tool (securitySchemes) and ask
//                                     the client to link the account when called.
//   https://guardemar.com/mcp/owners  owner tools only; every request needs an OAuth
//                                     access token (401 + WWW-Authenticate otherwise).
//   https://guardemar.com/mcp/public  public tools only (directory listing without sign-in).
//   https://guardemar.com/mcp/guests  guest tools (booking access code + surname); not listed
//                                     in directories, given to guests by Guardemar.
import type { Config } from '@netlify/functions'
import { z } from 'zod'

import { AgentError, agentTools, currentArguments, AuthRequiredError, serverInstructions, type AgentTool, type ToolContext } from './_agent-tools.mts'
import { MCP_RESOURCE, OWNER_SCOPE, OWNERS_RESOURCE, resourceMetadataUrl, verifyAccessToken } from './_oauth-shared.mts'
import { serviceDatabase } from './_subscription-shared.mts'

const SUPPORTED_VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05']
const SERVER_INFO = { name: 'guardemar', title: 'GUARDEMAR — Property management, AL & renovations', version: '1.7.0', websiteUrl: 'https://guardemar.com/' }

type JsonRpcRequest = { jsonrpc: '2.0'; id?: string | number | null; method: string; params?: Record<string, any> }
export type Endpoint = 'main' | 'public' | 'owners' | 'guests'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, DELETE',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization, Mcp-Session-Id, Mcp-Protocol-Version, Last-Event-ID',
  'Access-Control-Expose-Headers': 'Mcp-Session-Id, Mcp-Protocol-Version, WWW-Authenticate',
}

function respond(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(body === null ? null : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors, ...headers } })
}
const result = (id: JsonRpcRequest['id'], value: unknown) => ({ jsonrpc: '2.0', id: id ?? null, result: value })
const failure = (id: JsonRpcRequest['id'], code: number, message: string) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message } })

const isOwnerTool = (tool: AgentTool) => tool.audience === 'owner'
const isGuestTool = (tool: AgentTool) => tool.audience === 'guest'
export const toolsFor = (endpoint: Endpoint) => {
  if (endpoint === 'owners') return agentTools.filter(isOwnerTool)
  if (endpoint === 'guests') return agentTools.filter((tool) => isGuestTool(tool) || tool.name === 'get_emergency_contacts')
  // The directory listing takes no reference, email or code that looks up a record.
  if (endpoint === 'public') return agentTools.filter((tool) => tool.audience === 'public' && tool.name !== 'get_request_status')
  return agentTools.filter((tool) => !isGuestTool(tool))
}

function challenge(endpoint: Endpoint, error = 'invalid_token', description = 'Sign in to Guardemar to continue') {
  const resource = endpoint === 'owners' ? OWNERS_RESOURCE : MCP_RESOURCE
  return `Bearer resource_metadata="${resourceMetadataUrl(resource)}", scope="${OWNER_SCOPE}", error="${error}", error_description="${description}"`
}

export function toolList(endpoint: Endpoint = 'main') {
  return toolsFor(endpoint).map((tool) => {
    const schema = z.toJSONSchema(tool.input, { io: 'input' }) as Record<string, unknown>
    delete schema.$schema
    const securitySchemes = isOwnerTool(tool) ? [{ type: 'oauth2', scopes: [OWNER_SCOPE] }] : [{ type: 'noauth' }]
    return {
      name: tool.name,
      title: tool.title,
      description: tool.description,
      inputSchema: { ...schema, type: 'object' },
      annotations: { title: tool.title, readOnlyHint: tool.readOnly, destructiveHint: tool.destructive ?? false, idempotentHint: tool.readOnly, openWorldHint: tool.openWorld ?? false },
      securitySchemes,
      _meta: { securitySchemes },
    }
  })
}

export async function handleRpc(message: JsonRpcRequest, context: () => ToolContext, endpoint: Endpoint = 'main') {
  if (!message || message.jsonrpc !== '2.0' || typeof message.method !== 'string') return failure(null, -32600, 'Invalid request')
  const isNotification = message.id === undefined
  switch (message.method) {
    case 'initialize': {
      const requested = String(message.params?.protocolVersion ?? '')
      return result(message.id, { protocolVersion: SUPPORTED_VERSIONS.includes(requested) ? requested : SUPPORTED_VERSIONS[0], capabilities: { tools: { listChanged: false } }, serverInfo: SERVER_INFO, instructions: serverInstructions })
    }
    case 'ping':
      return result(message.id, {})
    case 'tools/list':
      return result(message.id, { tools: toolList(endpoint) })
    case 'tools/call': {
      const tool = toolsFor(endpoint).find((item) => item.name === message.params?.name)
      if (!tool) return failure(message.id, -32602, `Unknown tool: ${message.params?.name}`)
      const parsed = tool.input.safeParse(currentArguments(tool.name, message.params?.arguments ?? {}))
      if (!parsed.success) {
        const issues = parsed.error.issues.map((issue) => `${issue.path.join('.') || 'input'}: ${issue.message}`).join('; ')
        return result(message.id, { content: [{ type: 'text', text: `Invalid arguments — ${issues}` }], isError: true })
      }
      try {
        // The database client is only created when a tool actually needs it.
        const lazyContext = { get database() { return context().database }, get ownerUserId() { return context().ownerUserId } } as ToolContext
        const output = await tool.handler(parsed.data, lazyContext)
        return result(message.id, { content: [{ type: 'text', text: output.data ? `${output.text}\n\n${JSON.stringify(output.data, null, 2)}` : output.text }], ...(output.data ? { structuredContent: output.data } : {}), isError: false })
      } catch (error) {
        if (error instanceof AuthRequiredError) return result(message.id, { content: [{ type: 'text', text: error.message }], isError: true, _meta: { 'mcp/www_authenticate': [challenge(endpoint, 'insufficient_scope', 'Sign in with your Guardemar client account to continue')] } })
        if (error instanceof AgentError) return result(message.id, { content: [{ type: 'text', text: error.message }], isError: true })
        console.error('mcp_tool_error', tool.name, error)
        return result(message.id, { content: [{ type: 'text', text: 'Guardemar could not complete this request just now. Please try again shortly, or contact info@guardemar.com.' }], isError: true })
      }
    }
    case 'resources/list':
      return result(message.id, { resources: [] })
    case 'prompts/list':
      return result(message.id, { prompts: [] })
    default:
      if (isNotification || message.method.startsWith('notifications/')) return null
      return failure(message.id, -32601, `Method not found: ${message.method}`)
  }
}

export default async (req: Request) => {
  const last = new URL(req.url).pathname.replace(/\/$/, '').split('/').pop()
  const endpoint: Endpoint = last === 'owners' || last === 'public' || last === 'guests' ? last : 'main'
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
  if (req.method === 'GET') return new Response('This MCP server does not offer a server-sent event stream. Send JSON-RPC requests with POST.', { status: 405, headers: { Allow: 'POST, OPTIONS', ...cors } })
  if (req.method === 'DELETE') return new Response(null, { status: 204, headers: cors })
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: cors })
  if (Number(req.headers.get('content-length') ?? 0) > 64_000) return respond(failure(null, -32600, 'Request too large'), 413)

  let message: JsonRpcRequest
  try { message = await req.json() } catch { return respond(failure(null, -32700, 'Parse error'), 400) }
  if (Array.isArray(message)) return respond(failure(null, -32600, 'Batch requests are not supported'), 400)

  const authorization = req.headers.get('authorization')
  let database: ToolContext['database'] | null = null
  const db = () => (database ??= serviceDatabase())
  let ownerUserId: string | null = null
  if (authorization) {
    const auth = await verifyAccessToken(db(), authorization)
    // A token that is present but invalid or expired is rejected at HTTP level so the client refreshes it.
    if (!auth) return respond(failure(message?.id, -32001, 'Invalid or expired access token'), 401, { 'WWW-Authenticate': challenge(endpoint) })
    ownerUserId = auth.userId
  } else if (endpoint === 'owners') {
    return respond(failure(message?.id, -32001, 'Sign-in required'), 401, { 'WWW-Authenticate': challenge(endpoint, 'invalid_request', 'Sign in with your Guardemar client account') })
  }

  const reply = await handleRpc(message, () => ({ database: db(), ownerUserId }), endpoint)
  if (reply === null) return new Response(null, { status: 202, headers: cors })
  return respond(reply)
}

export const config: Config = { path: ['/mcp', '/mcp/', '/mcp/owners', '/mcp/owners/', '/mcp/public', '/mcp/public/', '/mcp/guests', '/mcp/guests/'], rateLimit: { action: 'rate_limit', aggregateBy: ['ip'], windowLimit: 120, windowSize: 60 } }
