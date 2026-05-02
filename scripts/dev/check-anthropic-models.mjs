/**
 * check-anthropic-models.mjs
 *
 * What it does
 * ------------
 * Probes the Anthropic API with the configured `ANTHROPIC_API_KEY` from
 * `.env.local` and reports the response status / error type / message for
 * each model the app uses (Haiku/Sonnet/Opus). Confirms in seconds whether
 * the key is valid, whether the account has credits, whether the model
 * IDs are still being served, and whether you're being rate-limited.
 *
 * When to run it
 * --------------
 * - Triaging an `/api/ai-search` 500 in dev or prod (run against the same
 *   key the deployment uses). The catch-handler in the route deliberately
 *   masks upstream Anthropic errors behind a generic UI message; this
 *   script tells you the real reason.
 * - Verifying a freshly-rotated `ANTHROPIC_API_KEY` before deploying.
 * - Checking whether Anthropic has deprecated a model ID the app uses.
 *
 * Cost
 * ----
 * Roughly $0 per run. Three messages × 32-token replies ≈ <$0.001 in
 * total billable usage. Safe to run repeatedly during incident triage.
 *
 * Safety
 * ------
 * - Reads the key from `.env.local` only (via `dotenv/config`).
 *   Never accepts a key on the command line or hardcodes one.
 * - Outputs the key prefix (first 6 chars) and length only — never the
 *   full value. Output is safe to paste into a ticket or share with a
 *   reviewer.
 * - Never commit a key. Never paste full Anthropic error responses
 *   without sanitizing — they can echo request bodies in some edge cases.
 *
 * Run with
 * --------
 *   npm run check:anthropic
 *
 * Manual invocation only. Do NOT add this to CI.
 */

import 'dotenv/config'
import Anthropic from '@anthropic-ai/sdk'

const key = process.env.ANTHROPIC_API_KEY
if (!key) {
  console.log('ANTHROPIC_API_KEY: <missing>')
  process.exit(1)
}
console.log(`ANTHROPIC_API_KEY: present (len=${key.length}, prefix=${key.slice(0, 6)}…)`)

const client = new Anthropic({ apiKey: key })

const models = [
  'claude-haiku-4-5-20251001', // tier 1 default in src/lib/anthropic/client.ts
  'claude-sonnet-4-5',         // tier 2
  'claude-opus-4-5',           // tier 3
]

for (const model of models) {
  try {
    const r = await client.messages.create({
      model,
      max_tokens: 32,
      messages: [{ role: 'user', content: 'reply with the single word ok' }],
    })
    const text = r.content[0]?.type === 'text' ? r.content[0].text : '<non-text>'
    console.log(`OK    ${model.padEnd(34)}  → ${text.trim()}`)
  } catch (e) {
    const status = e.status ?? '?'
    const type = e.error?.error?.type ?? e.error?.type ?? e.name ?? 'Error'
    const msg = e.error?.error?.message ?? e.error?.message ?? e.message ?? '(no message)'
    console.log(`FAIL  ${model.padEnd(34)}  → ${status} ${type}: ${msg}`)
  }
}
