import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { method, params } = body

  switch (method) {
    case 'list_tools': {
      return NextResponse.json({
        tools: [
          { name: 'search_assets', description: 'Search PromptVault for AI prompts, agents, tools, skills, workflows from 73+ platforms',
            inputSchema: { type: 'object', properties: { query: { type: 'string' }, type: { type: 'string' }, platform: { type: 'string' }, limit: { type: 'number' } }, required: ['query'] } },
          { name: 'get_asset', description: 'Get full content of a specific asset by ID',
            inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
          { name: 'list_platforms', description: 'List all platforms in the library',
            inputSchema: { type: 'object', properties: {} } },
          { name: 'get_stats', description: 'Get library statistics',
            inputSchema: { type: 'object', properties: {} } },
        ],
      })
    }
    case 'call_tool': {
      const { name, arguments: args } = params
      if (name === 'search_assets') {
        const rows = await query(
          `SELECT id, title, platform, type, preview, tags, tier, rarity, chars, vscode_installable
           FROM assets WHERE is_approved = true AND tier <= 2
           AND (title ILIKE $1 OR platform ILIKE $1 OR preview ILIKE $1)
           LIMIT $2`,
          [`%${args.query}%`, args.limit || 10]
        )
        return NextResponse.json({ content: [{ type: 'text', text: JSON.stringify(rows, null, 2) }] })
      }
      if (name === 'get_asset') {
        const rows = await query('SELECT * FROM assets WHERE id = $1', [args.id])
        return NextResponse.json({ content: [{ type: 'text', text: rows[0] ? JSON.stringify(rows[0], null, 2) : 'Not found' }] })
      }
      if (name === 'list_platforms') {
        const rows = await query('SELECT DISTINCT platform FROM assets WHERE is_approved = true ORDER BY platform')
        return NextResponse.json({ content: [{ type: 'text', text: rows.map((r: any) => r.platform).join('\n') }] })
      }
      if (name === 'get_stats') {
        const rows = await query('SELECT COUNT(*) as total FROM assets WHERE is_approved = true')
        return NextResponse.json({ content: [{ type: 'text', text: `Total assets: ${rows[0]?.total || '321+'}\nPlatforms: 73+\nAsset types: 10` }] })
      }
      return NextResponse.json({ error: 'Unknown tool' }, { status: 400 })
    }
    default:
      return NextResponse.json({ error: 'Unknown method' }, { status: 400 })
  }
}

export async function GET() {
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(
        `data: ${JSON.stringify({ type: 'connected', server: 'PromptVault MCP v1.0' })}\n\n`
      ))
    },
  })
  return new NextResponse(stream, {
    headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' },
  })
}
