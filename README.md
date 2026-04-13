# PromptVault — AI Asset Intelligence Platform

The world's most comprehensive collection of real system prompts, agents, tools, skills, and workflows — extracted from 73+ production AI platforms. God-tier AI search, industry personalization, VS Code install deep-links, MCP Server.

## Tech Stack

- **Frontend:** Next.js 16, TypeScript, Tailwind CSS
- **Backend:** Next.js API Routes (serverless)
- **Database:** Supabase (PostgreSQL with RLS)
- **Auth:** Supabase Auth
- **AI:** Anthropic Claude (Haiku → Sonnet → Opus by tier)
- **Payments:** Stripe (subscription billing)
- **Deployment:** Vercel
- **MCP Server:** `@promptvault/mcp-server` (npm package)

## Routes

| Route | Description |
|-------|-------------|
| `/` | Landing page |
| `/login` | Sign in |
| `/signup` | Create account + plan selection |
| `/onboarding` | Industry questionnaire |
| `/library` | Browse all assets |
| `/saved` | Saved assets |
| `/upload` | Upload new asset |
| `/learn` | Learning Hub |
| `/learn/[slug]` | Individual articles |
| `/settings` | Profile, subscription, industries, API |

## API Routes

| Route | Method | Description |
|-------|--------|-------------|
| `/api/assets` | GET | List/filter assets with pagination |
| `/api/assets` | POST | Create new asset |
| `/api/ai-search` | POST | AI semantic search + asset analysis |
| `/api/upload` | POST | Upload asset via form |
| `/api/stripe/checkout` | POST | Create Stripe checkout session |
| `/api/stripe/webhook` | POST | Handle Stripe webhook events |
| `/api/auth/callback` | GET | Supabase auth callback |
| `/api/mcp` | GET/POST | MCP Server HTTP endpoint |

## Setup Instructions

### 1. Clone and install
```bash
git clone <your-repo>
cd promptvault
npm install
```

### 2. Set up Supabase
1. Create project at supabase.com
2. Run `supabase/schema.sql` in the SQL editor
3. Copy your project URL and anon key

### 3. Set up Anthropic
1. Get API key from console.anthropic.com
2. Add to environment variables

### 4. Set up Stripe
1. Create account at stripe.com
2. Create two products: Pro ($19/mo) and Elite ($49/mo)
3. Copy the price IDs
4. Set up webhook pointing to `/api/stripe/webhook`
5. Add webhook secret to env

### 5. Environment variables
```bash
cp .env.example .env.local
# Fill in all values
```

### 6. Seed the database
```bash
npx ts-node scripts/seed.ts
```

### 7. Run locally
```bash
npm run dev
# Open http://localhost:3000
```

### 8. Deploy to Vercel
```bash
npm i -g vercel
vercel --prod
```

## Subscription Tiers

| Tier | Price | Access | AI Model |
|------|-------|--------|----------|
| Starter | Free | Tier 1 assets, keyword search | Claude Haiku |
| Pro | $19/mo | Tier 1-2 assets, AI search, upload | Claude Sonnet |
| Elite | $49/mo | All assets, God-tier AI, MCP access | Claude Opus |

## MCP Server

Connect PromptVault to Claude Desktop, Cursor, Windsurf, or any MCP-compatible editor:

```bash
# Install
npm install -g @promptvault/mcp-server

# Claude Desktop config (~/.claude/claude_desktop_config.json)
{
  "mcpServers": {
    "promptvault": {
      "command": "promptvault-mcp",
      "args": ["--api-key", "YOUR_API_KEY"]
    }
  }
}
```

### Available MCP Tools
- `search_assets` — Search by keyword, type, platform
- `get_asset` — Get full content by ID
- `list_platforms` — All 73+ platforms
- `list_asset_types` — All 10 asset types
- `get_stats` — Library statistics

## VS Code Install Deep-Links

Compatible assets (Agents, Instructions, Skills) include a one-click install button that opens directly in VS Code:
```
https://aka.ms/promptvault/install/{type}?url={encoded-raw-url}
```

## Architecture

```
promptvault/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/             # Login, Signup, Onboarding
│   │   ├── api/                # API routes
│   │   ├── library/            # Main browse page
│   │   ├── learn/              # Learning Hub
│   │   ├── settings/           # User settings
│   │   ├── upload/             # Asset upload
│   │   └── saved/              # Saved assets
│   ├── components/
│   │   ├── assets/             # AssetCard, AssetModal
│   │   ├── layout/             # Sidebar, TopBar
│   │   └── ui/                 # Button, Badge, Input, Card
│   ├── lib/
│   │   ├── anthropic/          # AI client (tier-based models)
│   │   ├── stripe/             # Subscription management
│   │   ├── supabase/           # DB client (browser + server)
│   │   └── utils/              # Constants, helpers, seed data
│   └── types/                  # TypeScript type definitions
├── mcp-server/                 # Standalone MCP npm package
├── supabase/                   # Database schema SQL
├── scripts/                    # Seed script
└── vercel.json                 # Deployment config
```
