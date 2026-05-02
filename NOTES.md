# Notes for Future Agents

This file documents non-obvious aspects of this codebase. Update as you discover more.

## Next.js 16 divergences

This project runs on **Next 16.2.3** (with React 19.2.4). Several conventions changed from Next 14/15. Read `node_modules/next/dist/docs/` (especially `01-app/02-guides/upgrading/version-16.md`) before making structural changes.

Confirmed differences relevant to this codebase:

- **Middleware renamed to `proxy.ts`.** The Clerk auth wrapper lives at `src/proxy.ts`, not `src/middleware.ts`. Editing `middleware.ts` will be a no-op.
- **Smooth scroll opt-in.** Setting `html { scroll-behavior: smooth }` in CSS no longer makes Next override scroll behavior on navigation. To opt back in, add `data-scroll-behavior="smooth"` to the `<html>` element in `src/app/layout.tsx`.
- **`global-not-found.js` is experimental** (gated behind `experimental.globalNotFound`). For unmatched URLs, the standard `app/not-found.tsx` at the root of the App Router catches them — that is what this project uses.
- **`next lint` was removed.** `package.json` still has `"lint": "next lint"` which now errors with `Invalid project directory provided, no such directory: <cwd>/lint` because `next` interprets `lint` as a positional arg. Migrate to ESLint CLI (e.g. `"lint": "eslint ."`) or Biome. A Next codemod can do this automatically.

## Project layout

- App Router code lives under `src/app/`, not `app/`. The `tsconfig.json` `@/*` alias points at `src/*`.
- Auth: Clerk via `@clerk/nextjs`. Protected routes are configured in `src/proxy.ts` via `createRouteMatcher`. Public routes must be listed explicitly there or Clerk's middleware will require auth.
- DB: Neon Postgres via `@neondatabase/serverless`. Use `query(sql, params)` from `src/lib/db/index.ts` — parameterized SQL only.
- LLM: Anthropic SDK in `src/lib/anthropic/client.ts`. The `/api/ai-search` route delegates here.

## Conventions

- Client components must declare `'use client'` at top. Most page-level components in this repo are client components because they read Clerk's user state via hooks.
- Toast notifications: project uses a homegrown lightweight toast (`src/components/ui/Toast.tsx`) — `@radix-ui/react-toast` is in deps but not currently used.
- Tailwind: uses CSS variables defined in `globals.css` for theme tokens. Prefer the existing palette (`#7c6aff` accent, `#0a0a0f` bg, etc.) over inventing new colors.

## Asset catalog count

The catalog total is the source of truth in the DB (`SELECT COUNT(*) FROM assets WHERE is_approved = true`). Do not hardcode counts in marketing copy — surface them from the API.

## Local dev environment quirks

- **`python3` is not on PATH** in this Windows dev environment; only `python` works. Browser-automation libraries (`playwright`, `selenium`, `browser-use`) are not installed. Don't assume Python-based browser tooling is available without verifying first. For UI repro work, the human at the keyboard is the browser — surface a request for a manual repro rather than installing 200MB of tooling on a one-off basis.
- **Stray annotation line in `.env.local`** at line 53 (as of investigation): `Z.AI: 61e49836964b4b898bb538e74021e473.KbbQDJuh4Ilevm5G`. It has no `=` sign, so dotenv ignores it — looks like a personal note about an alternate API provider that ended up at the top level of the file instead of behind a `#` comment marker. **Do not touch this line.** `.env.local` is the user's personal file (not in the repo), and the user has signaled they'll clean it up themselves.

## Operational scripts

`scripts/dev/` holds manual-invocation diagnostic scripts. They are not part of CI and not part of the build. Each script begins with a header block describing what it does, when to run it, cost, and safety considerations.

- **`scripts/dev/check-anthropic-models.mjs`** — probes Anthropic with the configured `ANTHROPIC_API_KEY` and reports per-model status (Haiku/Sonnet/Opus). First-line triage for any `/api/ai-search` 500. Run via `npm run check:anthropic`. Costs ~$0 per run. Output is safe to share (key prefix only, no full key).

## Modal tab reset bug (tracked in `qc/modal-tabs`)

**Symptom:** clicking the AI Analysis or Install tab in `AssetModal` silently fails — the active-tab indicator and panel content stay on Content. Reported in initial QC and confirmed via fiber-state probing (tab transitions to the clicked value for ~50–100 ms, then is forcibly reset to `content`).

**Root cause:** the state-reset `useEffect` in `src/components/assets/AssetModal.tsx` was originally written with the dep array `[asset, onClose]`. The parent (`LibraryContent` in `src/app/library/page.tsx`) passes `onClose` as an inline arrow:

```tsx
<AssetModal asset={selectedAsset} onClose={() => setSelectedAsset(null)} ... />
```

That arrow is a fresh function reference on every parent render, and the parent re-renders frequently (Clerk's `useUser()` and Next's `useSearchParams()` both tick the parent on subscription updates). Each parent re-render → new `onClose` ref → effect re-fires → `setTab('content')` runs → user is trapped on Content.

**Fix (applied in `qc/modal-tabs`):** narrow the dep array to `[asset?.id]`, which only changes when the user actually navigates to a different asset. Asset object identity and `onClose` reference are intentionally **not** in the dep array.

**Do not** re-add `asset` (full object) or `onClose` to this dep array, even if `react-hooks/exhaustive-deps` flags it. If you need new state to reset on asset change, add it inside the same effect — do **not** spawn a second effect with a wider dep array. The inline comment on the effect points to this NOTES.md entry; keep that comment in sync if the reasoning changes.

## AI Search error mapping

`/api/ai-search` calls Anthropic via `src/lib/anthropic/client.ts`. The route's catch handler maps upstream Anthropic API errors to actionable HTTP statuses and UI messages. **Do not regress this to a generic 500 / "AI service error" catch-all** — the masked-error footgun caused a real incident in initial QC where users saw "AI search temporarily unavailable" when the actual problem was a depleted credit balance.

### Mapping table

| Upstream Anthropic error | Detection | HTTP status returned | UI message |
|---|---|---|---|
| Out of credits | `type === 'invalid_request_error'` AND message matches `/credit balance/i` | **503** | "AI search is temporarily over its budget. Please try again later." |
| Rate limited | `type === 'rate_limit_error'` | **429** | "AI search is busy right now — please try again in a moment." |
| Anthropic overloaded | `type === 'overloaded_error'` | **503** | "AI search is busy right now — please try again in a moment." |
| API key invalid / missing | `type === 'authentication_error'` | **500** | "AI search is misconfigured. Please contact support." |
| Anything else | (catch-all) | **502** | "AI search encountered an unexpected error. Please try again." |

### Server-side logging

The catch handler logs `{ status, type, message: <first 240 chars> }` to `console.error`. **Do not log the full error object** — Anthropic responses can echo request bodies in some edge cases, and request bodies contain user prompts (and theoretically asset content for the `analyze` mode). Stick to the allowlist.

### Operational recovery checklist

When a 5xx hits AI Search in production, work this list top-to-bottom:

1. **Check credits.** Most common cause. Run `npm run check:anthropic` (or visit https://console.anthropic.com/settings/billing). Look for "credit balance is too low" in the per-model output. If found → top up at the console; the UI recovers automatically once the next request succeeds.
2. **Check key validity.** Same script. If all three models return `authentication_error`, the key is bad/expired/rotated. Rotate via Anthropic console, update `.env.local` (dev) or the deployment env (prod), redeploy.
3. **Check rate-limit headroom.** All three models returning `rate_limit_error` suggests we're hitting account limits. Currently no per-user rate limiting in the app (tracked separately as a feature request) — under abuse, a single user can drain the limit. Short term: throttle at the edge (Vercel/Cloudflare) or rotate to a higher-tier Anthropic plan.
4. **Check model availability.** If Haiku works but Sonnet/Opus return `not_found` or 404, Anthropic has deprecated those model IDs. Update the IDs in `src/lib/anthropic/client.ts` → `getModelForTier()`. The current SDK type union (`@anthropic-ai/sdk@0.88.0`) lists the live IDs.
5. **Catch-all `502`.** If none of the above match, read the `[ai-search] upstream error:` line in the server logs for the upstream type/message. Cross-reference with Anthropic's API errors page if it's a type the table above doesn't cover, and extend the mapping.
