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
