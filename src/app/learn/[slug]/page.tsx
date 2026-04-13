import Link from 'next/link'
import { Sidebar } from '@/components/layout/Sidebar'
import { TopBar } from '@/components/layout/TopBar'

const ARTICLES: Record<string, { title: string; time: number; content: string }> = {
  'what-are-agents-skills-instructions': {
    title: 'What are Agents, Skills & Instructions?',
    time: 8,
    content: `## Overview

The AI asset ecosystem has evolved well beyond simple chatbot prompts. Today's AI tools work with a rich taxonomy of specialized asset types, each serving a distinct purpose in how AI models are configured, extended, and deployed.

## System Prompts

A **system prompt** is the foundational instruction set given to an AI model before any user interaction begins. It establishes the model's persona, behavioral constraints, knowledge scope, and response format. Every AI tool you've ever used — ChatGPT, Claude, Cursor, Copilot — has a system prompt running invisibly beneath the surface.

**Key characteristics:**
- Applied at the start of every conversation
- Sets tone, persona, and behavioral guardrails
- Defines what the model can and cannot do
- Usually invisible to end users

## Agents

An **agent** goes beyond a passive responder — it's an AI system configured to autonomously take sequences of actions toward a goal. Agents have access to tools (file systems, web browsers, terminals) and can plan multi-step workflows, retry on failure, and coordinate with other agents.

**Key characteristics:**
- Tool access (read/write files, execute commands, browse web)
- Autonomous decision-making and planning
- Multi-step task execution
- Error recovery and adaptation

## Skills

A **skill** is a modular, reusable capability package that extends what an agent can do. Skills are self-contained — they include a prompt, any required templates or data files, and clear instructions on when and how to invoke them.

**Example:** A "Write Technical Documentation" skill might include the prompt, a documentation template, and style guidelines — everything an agent needs to produce consistent docs.

## Instructions

**Instructions** (also called coding instructions or custom instructions) are project-specific or context-specific rules injected into the AI's context. They encode conventions, standards, and preferences that apply to a particular codebase, team, or workflow.

**Example:** "Always use TypeScript. Never use any. All functions must have JSDoc comments. Use the existing error handling pattern in lib/errors.ts."

## Hooks

**Hooks** are event-triggered instructions that fire at specific points in the agent's lifecycle. The most common hook type is \`preToolUse\` — it runs before the agent executes a tool, allowing you to add guardrails, safety checks, or transformations.

**Example:** A security hook that prevents the agent from reading files outside the project directory, or modifying files in \`/prod\` without explicit confirmation.

## Workflows

**Workflows** are structured, multi-step automation sequences, often defined as GitHub Actions or similar CI/CD pipeline definitions. They orchestrate AI actions in response to external events (code push, PR creation, scheduled trigger).

## Putting It Together

The most powerful AI configurations layer all of these together: a strong system prompt establishing persona, skills providing domain expertise, instructions encoding project conventions, hooks enforcing safety, and workflows automating repetitive tasks.

PromptVault gives you the building blocks — from 73+ production AI platforms — to compose exactly the configuration you need.`,
  },
  'understanding-mcp-servers': {
    title: 'Understanding MCP Servers',
    time: 15,
    content: `## What is MCP?

The **Model Context Protocol (MCP)** is an open standard that defines how AI models communicate with external tools and data sources. Developed by Anthropic and adopted across the industry, MCP enables AI editors, agents, and assistants to interact with file systems, databases, APIs, and services through a consistent interface.

## Why MCP Matters

Before MCP, every AI tool invented its own proprietary way to call external tools. Cursor had its own tool format, Claude had another, GPT had yet another. This fragmentation meant that a tool built for one AI couldn't be used by another.

MCP solves this with a universal protocol. An MCP server built once works with Claude, Cursor, Windsurf, VS Code Copilot, and any other MCP-compatible client.

## How MCP Works

\`\`\`
AI Client (Claude, Cursor, etc.)
       ↓ MCP Protocol
  MCP Server
       ↓ Standard API calls
External Service (GitHub, Supabase, filesystem, etc.)
\`\`\`

The MCP server acts as a translator — it exposes a set of **tools** to the AI client using the MCP schema, and implements those tools by calling the underlying service.

## MCP Tool Definition

\`\`\`json
{
  "name": "search_assets",
  "description": "Search PromptVault for AI assets by keyword or type",
  "inputSchema": {
    "type": "object",
    "properties": {
      "query": { "type": "string" },
      "type": { "type": "string", "enum": ["Agent", "Skill", "Tool Definition"] }
    },
    "required": ["query"]
  }
}
\`\`\`

## PromptVault's MCP Server

PromptVault exposes its asset library as an MCP server. Once connected, any MCP-compatible AI editor can:

- **Search assets** by keyword, type, or platform
- **Get full asset content** for any asset ID
- **List platforms and types** in the library
- **Install assets** directly into the editor

### Connecting to PromptVault MCP

\`\`\`bash
# Install globally
npm install -g @promptvault/mcp-server

# Run the server
promptvault-mcp --api-key YOUR_KEY
\`\`\`

Then add to your editor's MCP configuration:
\`\`\`json
{
  "mcpServers": {
    "promptvault": {
      "command": "promptvault-mcp",
      "args": ["--api-key", "YOUR_KEY"]
    }
  }
}
\`\`\`

## Transport Types

MCP supports two transport mechanisms:

- **stdio**: Local process communication. Best for CLI tools and local servers.
- **HTTP/SSE**: Remote server communication. Best for cloud-hosted MCP servers like PromptVault.

PromptVault's MCP server supports both — use HTTP for cloud access, stdio for the local npm package.`,
  },
  'building-custom-agents': {
    title: 'Building Custom Agents',
    time: 20,
    content: `## What Makes a Great Agent?

A custom agent is more than a prompt with a job title. The best agents are architected systems with clear scope, thoughtful tool selection, well-defined escalation behavior, and explicit quality standards.

## The Agent Architecture

\`\`\`
[Persona & Identity]
       ↓
[Core Capabilities]
       ↓
[Tool Access & Permissions]
       ↓
[Behavioral Rules]
       ↓
[Quality Standards]
       ↓
[Escalation & Limits]
\`\`\`

## Step 1: Define the Persona

The persona establishes trust, expectations, and behavioral baseline. Be specific:

\`\`\`
You are a Senior Federal Construction Project Manager Agent 
specialized in SDVOSB and 8(a) federal contracting. You have 
20 years of experience with VA, NAVFAC, USACE, and GSA projects.
\`\`\`

Not:
\`\`\`
You are a helpful construction assistant.
\`\`\`

## Step 2: Define Core Capabilities

Be explicit about what the agent excels at:

\`\`\`
You excel at:
1. Analyzing federal solicitations (SAM.gov, PIEE)
2. Preparing bid/no-bid recommendations with risk analysis
3. Drafting technical volumes for design-build submissions
4. Subcontractor ITB preparation and scope leveling
5. Davis-Bacon wage compliance verification
\`\`\`

## Step 3: Tool Selection

Only give agents the tools they actually need. Unnecessary tool access increases risk and confuses the model:

\`\`\`json
{
  "tools": ["read_file", "write_file", "web_search", "code_execute"]
}
\`\`\`

For a document analysis agent, \`code_execute\` is probably unnecessary. For a data analysis agent, it's essential.

## Step 4: Behavioral Rules

Define explicit rules for how the agent makes decisions:

\`\`\`
Decision Rules:
- Never commit to a bid without explicit human approval
- Flag any solicitation with unusual bonding requirements
- Escalate to human when federal clauses conflict
- Always verify prevailing wage rates from official sources
- Never include subcontractor pricing in responses visible to clients
\`\`\`

## Step 5: Quality Standards

\`\`\`
Output Standards:
- All document references include page/section numbers
- All cost estimates include ±confidence intervals
- All schedule recommendations include float analysis
- All compliance statements reference specific clause numbers
\`\`\`

## Testing Your Agent

Before deploying, test against:
1. **Happy path**: Standard tasks the agent should handle easily
2. **Edge cases**: Unusual inputs that reveal decision-making gaps
3. **Adversarial inputs**: Attempts to push the agent outside its scope
4. **Escalation triggers**: Ensure it correctly identifies when to escalate

The agents in PromptVault's library are real production examples from tools like Cursor, Devin, Manus, and Lovable — study how they balance capability with constraint.`,
  },
}

interface Props {
  params: Promise<{ slug: string }>
}

export default async function LearnArticlePage({ params }: Props) {
  const { slug } = await params
  const article = ARTICLES[slug]

  if (!article) {
    return (
      <div className="flex h-screen bg-[#0a0a0f]">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <TopBar />
          <main className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="text-4xl mb-4 opacity-40">📄</div>
              <div className="font-display text-xl font-bold text-[#9d9bc4] mb-2">Article not found</div>
              <Link href="/learn" className="text-[#7c6aff] hover:underline text-sm">← Back to Learning Hub</Link>
            </div>
          </main>
        </div>
      </div>
    )
  }

  // Convert markdown-ish content to HTML-friendly display
  const sections = article.content.split('\n\n')

  return (
    <div className="flex h-screen bg-[#0a0a0f]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-3xl">
            <div className="mb-2">
              <Link href="/learn" className="text-xs text-[#5a5880] hover:text-[#7c6aff] transition-colors">
                ← Learning Hub
              </Link>
            </div>
            <div className="flex items-center gap-3 mb-6">
              <span className="text-xs text-[#5a5880]">{article.time} min read</span>
            </div>
            <h1 className="font-display text-3xl font-black mb-8">{article.title}</h1>
            <div className="prose-vault">
              {article.content.split('\n').map((line, i) => {
                if (line.startsWith('## ')) return <h2 key={i}>{line.slice(3)}</h2>
                if (line.startsWith('### ')) return <h3 key={i}>{line.slice(4)}</h3>
                if (line.startsWith('**') && line.endsWith('**')) return <p key={i}><strong>{line.slice(2, -2)}</strong></p>
                if (line.startsWith('- ')) return <li key={i} style={{ marginLeft: '1.5rem' }}>{line.slice(2)}</li>
                if (line.startsWith('```')) return null
                if (line === '') return <br key={i} />
                return <p key={i}>{line}</p>
              })}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export function generateStaticParams() {
  return Object.keys(ARTICLES).map(slug => ({ slug }))
}
