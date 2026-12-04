<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# ArcRails Agent Router

**ArcRails** is an AI Harnessing, Rules & Instructions Vault built with Next.js `16.4`, React `19.3`, TypeScript `5`, Tailwind CSS `4`, shadcn/ui (`base-maia` / `@base-ui/react`), and Convex (Cloud + Self-Hosted + Local fallback).

> **How to use this repo's context:** Don't scan the entire codebase first. Use the routing table below to read only the `context/` file(s) relevant to your task.

> **Start here - every session:** Read [`context/current-feature.md`](context/current-feature.md) first. If its `Status` is not `Idle`, resume from its **Next Step** (work may have stopped mid-task or hit an AI quota limit). Then follow [`context/ai-interaction.md`](context/ai-interaction.md).

## Context Routing Table

| If your task involves... | Read this first |
| --- | --- |
| Resuming unfinished work / live progress of the active feature | [`context/current-feature.md`](context/current-feature.md) |
| How agents must plan, checkpoint, verify, and finish tasks | [`context/ai-interaction.md`](context/ai-interaction.md) |
| Full guardrails, coding conventions, Do/Don't, secrets hygiene | [`context/ai-rules.md`](context/ai-rules.md) |
| Dependency versions and dev/build/verify commands | [`context/tech-stack.md`](context/tech-stack.md) |
| Overall structure, routes, providers, file map, or `HarnessEntry` data model | [`context/architecture.md`](context/architecture.md) |
| UI components, layouts, shadcn/ui (`base-maia` / Base UI), forms, React 19, or Next.js 16 | [`context/ui-guidelines.md`](context/ui-guidelines.md) |
| Convex schema, queries/mutations, Cloud/Self-Hosted setup, accounts, or Cloud-to-VPS migration | [`context/convex-backend.md`](context/convex-backend.md) |
| Dev commands, Windows `.cmd`, Git/TLS setup, verification, or doc maintenance | [`context/workflows.md`](context/workflows.md) |
| Scoping, tracking, or implementing new features or upcoming changes | [`context/features/INDEX.md`](context/features/INDEX.md) & [`context/features/_template.md`](context/features/_template.md) |
| End-to-end feature delivery skill (scope → implement → verify → sync context) | [`.agents/skills/arcrails-feature-workflow/SKILL.md`](.agents/skills/arcrails-feature-workflow/SKILL.md) |
| Guided Git commit & push workflow (inspect → approve message → build gate → push) | [`.agents/skills/arcrails-git-push/SKILL.md`](.agents/skills/arcrails-git-push/SKILL.md) |
| Full map of this context system | [`context/README.md`](context/README.md) |

## Non-Negotiable Guardrails
1. **Base UI (`@base-ui/react`), not Radix:** Use `render={<Element />}` instead of `asChild`. When passing a non-`<button>` (like `<Link>`) into `<Button render={...}>`, always include `nativeButton={false}`.
2. **React 19 ESLint Rules:** Never call `setState` synchronously inside `useEffect` (use `React.useSyncExternalStore` for external stores like `localStorage`/`matchMedia`) and never read/write `ref.current` during render (reset dialog state via a changing `key` prop).
3. **Next.js 16 Suspense:** Wrap components using `useSearchParams()` in `<React.Suspense>` so static prerendering passes.
4. **Windows Commands:** PowerShell execution policy may block `npm.ps1`/`npx.ps1`; prefer `npm.cmd`, `npx.cmd`, and `.\node_modules\.bin\shadcn.cmd`.
5. **Secrets Hygiene:** Never commit `.env.local`, admin keys, or deployment tokens. Keep placeholders generic.

## Context Maintenance
When shipping a new feature, route, Convex schema change, or architectural guardrail, update `context/features/INDEX.md` (with **Created** / **Implemented** timestamps in `MM-DD-YYYY hh:mm AM/PM` format) and the matching `context/*.md` file in the same change so context never drifts. Keep `context/current-feature.md` updated at every checkpoint and reset it to `Idle` when the feature ships.

## Verification
- **During development** (after meaningful code changes):
  ```powershell
  npm.cmd run typecheck
  npm.cmd run lint
  # or: .\.agents\skills\arcrails-feature-workflow\scripts\verify.cmd
  ```
- **Before committing & pushing to GitHub (`main`) or deploying** (`build` only — assumes dev `typecheck` + `lint` already passed):
  ```powershell
  npm.cmd run build
  # or: .\.agents\skills\arcrails-feature-workflow\scripts\verify.cmd --build
  ```
