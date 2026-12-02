<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# ArcRails Agent Guide

> **Read First:** Before scanning the whole repository for setup, architecture, Convex configuration, account switching, or Cloud-to-VPS migration details, read [`docs/AI_SETUP.md`](docs/AI_SETUP.md).

## Project Snapshot
- **App:** ArcRails — AI Harnessing, Rules & Instructions Vault (`system-prompt`, `persona`, `workflow`, `skill`, `AGENTS.md` rules, MCP setups, snippets).
- **Stack:** Next.js `16.4` (App Router + Turbopack), React `19.3`, TypeScript `5`, Tailwind CSS `4`, shadcn/ui (`base-maia` on `@base-ui/react`), Convex (Cloud + Self-Hosted + Local Browser fallback).
- **Key Paths:**
  - Root shell & providers: `app/layout.tsx`, `components/convex-client-provider.tsx`, `components/entries-provider.tsx`
  - Navigation & pages: `components/app-sidebar.tsx`, `components/site-header.tsx`, `components/library-workspace.tsx`, `components/convex-settings.tsx`
  - Convex backend & types: `convex/schema.ts`, `convex/entries.ts`, `lib/convex-api.ts`, `lib/types.ts`
  - Self-hosted Docker & env template: `docker-compose.convex.yml`, `.env.example`

## Non-Negotiable Guardrails
1. **Base UI (`@base-ui/react`), not Radix:** Use `render={<Element />}` instead of `asChild`. When passing a non-`<button>` (like `<Link>`) into `<Button render={...}>`, always include `nativeButton={false}`.
2. **React 19 ESLint Rules:** Never call `setState` synchronously inside `useEffect` (use `React.useSyncExternalStore` for external stores like `localStorage`/`matchMedia`) and never read/write `ref.current` during render (reset dialog form state via a changing `key` prop).
3. **Next.js 16 Suspense:** Wrap components using `useSearchParams()` in `<React.Suspense>` so static prerendering passes.
4. **Windows Commands:** PowerShell execution policy may block `npm.ps1`/`npx.ps1`; prefer `npm.cmd`, `npx.cmd`, and `.\node_modules\.bin\shadcn.cmd`.
5. **Secrets Hygiene:** Never commit `.env.local`, admin keys, or deployment tokens. Keep documentation placeholders generic.

## Verification
Run after meaningful code changes:
```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
```
