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

## Modal tab reset bug (tracked in `qc/modal-tabs`)

**Symptom:** clicking the AI Analysis or Install tab in `AssetModal` silently fails — the active-tab indicator and panel content stay on Content. Reported in initial QC and confirmed via fiber-state probing (tab transitions to the clicked value for ~50–100 ms, then is forcibly reset to `content`).

**Root cause:** the state-reset `useEffect` in `src/components/assets/AssetModal.tsx` was originally written with the dep array `[asset, onClose]`. The parent (`LibraryContent` in `src/app/library/page.tsx`) passes `onClose` as an inline arrow:

```tsx
<AssetModal asset={selectedAsset} onClose={() => setSelectedAsset(null)} ... />
```

That arrow is a fresh function reference on every parent render, and the parent re-renders frequently (Clerk's `useUser()` and Next's `useSearchParams()` both tick the parent on subscription updates). Each parent re-render → new `onClose` ref → effect re-fires → `setTab('content')` runs → user is trapped on Content.

**Fix (applied in `qc/modal-tabs`):** narrow the dep array to `[asset?.id]`, which only changes when the user actually navigates to a different asset. Asset object identity and `onClose` reference are intentionally **not** in the dep array.

**Do not** re-add `asset` (full object) or `onClose` to this dep array, even if `react-hooks/exhaustive-deps` flags it. If you need new state to reset on asset change, add it inside the same effect — do **not** spawn a second effect with a wider dep array. The inline comment on the effect points to this NOTES.md entry; keep that comment in sync if the reasoning changes.
