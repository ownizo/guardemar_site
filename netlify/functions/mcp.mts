// GUARDEMAR MCP server — https://guardemar.com/mcp
// Stateless Streamable HTTP transport (JSON responses, no server-initiated streams).
import type { Config } from '@netlify/functions'
import { z } from 'zod'

import { AgentError, agentTools, serverInstructions, type ToolContext } from './_agent-tools.mts'
import { serviceDatabase } from './_subscription-shared.mts'

const SUPPORTED_VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05']
const SERVER_INFO = { name: 'guardemar', title: 'GUARDEMAR — Algarve property care & villa hosting', version: '1.0.3', websiteUrl: 'https://guardemar.com/' }

type JsonRpcRequest = { jsonrpc: '2.0'; id?: string | number | null; method: string; params?: Record<string, any> }

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, DELETE',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization, Mcp-Session-Id, Mcp-Protocol-Version, Last-Event-ID',
  'Access-Control-Expose-Headers': 'Mcp-Session-Id, Mcp-Protocol-Version',
}

function respond(body: unknown, status = 200) {
  return new Response(body === null ? null : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors } })
}
const result = (id: JsonRpcRequest['id'], value: unknown) => ({ jsonrpc: '2.0', id: id ?? null, result: value })
const failure = (id: JsonRpcRequest['id'], code: number, message: string) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message } })

export function toolList() {
  return agentTools.map((tool) => {
    const schema = z.toJSONSchema(tool.input, { io: 'input' }) as Record<string, unknown>
    delete schema.$schema
    return {
      name: tool.name,
      title: tool.title,
      description: tool.description,
      inputSchema: { ...schema, type: 'object' },
      annotations: { title: tool.title, readOnlyHint: tool.readOnly, destructiveHint: tool.destructive ?? false, idempotentHint: tool.readOnly, openWorldHint: tool.openWorld ?? false },
    }
  })
}

export async function handleRpc(message: JsonRpcRequest, context: () => ToolContext) {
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
      return result(message.id, { tools: toolList() })
    case 'tools/call': {
      const tool = agentTools.find((item) => item.name === message.params?.name)
      if (!tool) return failure(message.id, -32602, `Unknown tool: ${message.params?.name}`)
      const parsed = tool.input.safeParse(message.params?.arguments ?? {})
      if (!parsed.success) {
        const issues = parsed.error.issues.map((issue) => `${issue.path.join('.') || 'input'}: ${issue.message}`).join('; ')
        return result(message.id, { content: [{ type: 'text', text: `Invalid arguments — ${issues}` }], isError: true })
      }
      try {
        // The database client is only created when a tool actually needs it.
        const lazyContext = { get database() { return context().database } } as ToolContext
        const output = await tool.handler(parsed.data, lazyContext)
        return result(message.id, { content: [{ type: 'text', text: output.data ? `${output.text}\n\n${JSON.stringify(output.data, null, 2)}` : output.text }], ...(output.data ? { structuredContent: output.data } : {}), isError: false })
      } catch (error) {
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
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
  if (req.method === 'GET') return new Response('This MCP server does not offer a server-sent event stream. Send JSON-RPC requests with POST.', { status: 405, headers: { Allow: 'POST, OPTIONS', ...cors } })
  if (req.method === 'DELETE') return new Response(null, { status: 204, headers: cors })
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: cors })
  if (Number(req.headers.get('content-length') ?? 0) > 64_000) return respond(failure(null, -32600, 'Request too large'), 413)

  let message: JsonRpcRequest
  try { message = await req.json() } catch { return respond(failure(null, -32700, 'Parse error'), 400) }
  if (Array.isArray(message)) return respond(failure(null, -32600, 'Batch requests are not supported'), 400)

  let database: ToolContext['database'] | null = null
  const reply = await handleRpc(message, () => ({ database: (database ??= serviceDatabase()) }))
  if (reply === null) return new Response(null, { status: 202, headers: cors })
  return respond(reply)
}

export const config: Config = { path: ['/mcp', '/mcp/'], rateLimit: { action: 'rate_limit', aggregateBy: ['ip'], windowLimit: 120, windowSize: 60 } }
