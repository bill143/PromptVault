#!/usr/bin/env node
/**
 * PromptVault MCP Server
 * Exposes PromptVault's AI asset library to any MCP-compatible client.
 * Compatible with: Claude Desktop, Cursor, Windsurf, VS Code Copilot
 *
 * Usage: npx @promptvault/mcp-server --api-key YOUR_KEY
 */

import { createInterface } from 'readline'

const API_BASE = process.env.PROMPTVAULT_API_URL || 'https://promptvault.ai/api'
const API_KEY = process.argv.find(a => a.startsWith('--api-key'))?.split('=')[1]
  || process.argv[process.argv.indexOf('--api-key') + 1]
  || process.env.PROMPTVAULT_API_KEY

const TOOLS = [
  {
    name: 'search_assets',
    description: 'Search PromptVault for AI prompts, agents, tools, skills, workflows, and instructions from 73+ production platforms',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search query — describe what you need' },
        type: {
          type: 'string',
          description: 'Filter by asset type',
          enum: ['System Prompt', 'Agent', 'Agent Loop', 'Tool Definition', 'Skill', 'Workflow', 'Hook', 'Plugin', 'Instruction', 'Rule'],
        },
        platform: { type: 'string', description: 'Filter by platform (e.g. Cursor, Claude, GPT, Windsurf)' },
        limit: { type: 'number', description: 'Max results to return (default: 10, max: 50)' },
      },
      required: ['query'],
    },
  },
  {
    name: 'get_asset',
    description: 'Get the complete content of a specific asset by its ID',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Asset ID from search results' },
      },
      required: ['id'],
    },
  },
  {
    name: 'list_platforms',
    description: 'List all AI platforms with assets in the PromptVault library',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'list_asset_types',
    description: 'List all available asset types in PromptVault',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'get_stats',
    description: 'Get library statistics — total assets, platform count, type breakdown',
    inputSchema: { type: 'object', properties: {} },
  },
]

async function callApi(path: string, body?: object): Promise<any> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(API_KEY ? { Authorization: `Bearer ${API_KEY}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  return res.json()
}

async function handleToolCall(name: string, args: any): Promise<string> {
  switch (name) {
    case 'search_assets': {
      const params = new URLSearchParams()
      if (args.query) params.set('q', args.query)
      if (args.type) params.set('type', args.type)
      if (args.platform) params.set('platform', args.platform)
      if (args.limit) params.set('limit', String(Math.min(args.limit, 50)))

      const data = await callApi(`/assets?${params}`)
      if (!data.success) return `Error: ${data.error}`

      const assets = data.data || []
      if (assets.length === 0) return 'No assets found matching your query.'

      return assets.map((a: any) =>
        `**${a.title}**\nID: ${a.id}\nType: ${a.type} | Platform: ${a.platform} | Tier: ${a.tier} | Rarity: ${a.rarity}\nPreview: ${a.preview?.slice(0, 200)}...\n`
      ).join('\n---\n')
    }

    case 'get_asset': {
      const data = await callApi(`/assets/${args.id}`)
      if (!data.success) return `Asset not found: ${args.id}`
      const a = data.data
      return `# ${a.title}\nType: ${a.type} | Platform: ${a.platform}\n\n## Content\n\`\`\`\n${a.content}\n\`\`\``
    }

    case 'list_platforms': {
      const data = await callApi('/assets?limit=200')
      const platforms = [...new Set((data.data || []).map((a: any) => a.platform))].sort()
      return `Available platforms (${platforms.length}):\n${(platforms as string[]).join(', ')}`
    }

    case 'list_asset_types': {
      const types = ['System Prompt', 'Agent', 'Agent Loop', 'Tool Definition', 'Skill', 'Workflow', 'Hook', 'Plugin', 'Instruction', 'Rule']
      return `Available asset types:\n${types.map(t => `• ${t}`).join('\n')}`
    }

    case 'get_stats': {
      const data = await callApi('/assets?limit=1')
      return `PromptVault Library Stats:\n• Total assets: ${data.meta?.total || '321+'}\n• Platforms: 73+\n• Asset types: 10\n• Source repos: 8`
    }

    default:
      return `Unknown tool: ${name}`
  }
}

// MCP stdio protocol handler
async function main() {
  const rl = createInterface({ input: process.stdin })

  process.stdout.write(JSON.stringify({
    jsonrpc: '2.0',
    method: 'notifications/initialized',
  }) + '\n')

  rl.on('line', async (line) => {
    try {
      const msg = JSON.parse(line)
      const { id, method, params } = msg

      if (method === 'initialize') {
        process.stdout.write(JSON.stringify({
          jsonrpc: '2.0', id,
          result: {
            protocolVersion: '2024-11-05',
            capabilities: { tools: {} },
            serverInfo: { name: 'promptvault', version: '1.0.0' },
          },
        }) + '\n')
      } else if (method === 'tools/list') {
        process.stdout.write(JSON.stringify({
          jsonrpc: '2.0', id,
          result: { tools: TOOLS },
        }) + '\n')
      } else if (method === 'tools/call') {
        const result = await handleToolCall(params.name, params.arguments || {})
        process.stdout.write(JSON.stringify({
          jsonrpc: '2.0', id,
          result: { content: [{ type: 'text', text: result }] },
        }) + '\n')
      } else if (id !== undefined) {
        process.stdout.write(JSON.stringify({
          jsonrpc: '2.0', id,
          error: { code: -32601, message: `Method not found: ${method}` },
        }) + '\n')
      }
    } catch (e) {
      // Ignore parse errors on empty lines
    }
  })
}

main().catch(console.error)
