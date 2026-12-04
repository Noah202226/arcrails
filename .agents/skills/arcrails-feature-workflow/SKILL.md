---
name: arcrails-feature-workflow
description: >-
  End-to-end workflow for scoping, implementing, verifying, and documenting
  new features or major changes in the ArcRails repository. Use when the user
  asks to add a new feature, extend the Convex schema, add routes or UI
  workflows, or ship a planned item from context/features/INDEX.md. Do not use
  for trivial one-line fixes or pure Q&A questions.
---

# ArcRails Feature Delivery Workflow

Follow this procedure to scope, implement, verify, and document any new feature or major change in ArcRails while keeping the `context/` hub strictly in sync.

Timestamp format: `MM-DD-YYYY hh:mm AM/PM` (real local time).

## 0. Resume Check (always first)

1. Read [`context/current-feature.md`](../../../context/current-feature.md).
2. If `Status` is not `Idle`, read its **Files Touched** and **Relevant Context**, then continue from **Next Step** without redoing checked items. Append `<timestamp> - Resumed by <agent>` to its Session Log.
3. If `Idle`, continue with Step 1.

## 1. Context Discovery

Read only the context files relevant to the request instead of scanning the whole repository:

1. Check [`context/features/INDEX.md`](../../../context/features/INDEX.md) to see shipped capabilities and planned backlog items.
2. Read the matching topic file(s):
   - Routes, providers, or `HarnessEntry` fields → [`context/architecture.md`](../../../context/architecture.md)
   - Components, forms, shadcn/ui (`base-maia`), React 19, or Next.js 16 → [`context/ui-guidelines.md`](../../../context/ui-guidelines.md)
   - Convex schema, queries/mutations, or Local/Cloud/Self-Hosted behavior → [`context/convex-backend.md`](../../../context/convex-backend.md)

## 2. Scope the Feature

For non-trivial features or multi-file changes:

1. Copy [`context/features/_template.md`](../../../context/features/_template.md) to `context/features/<feature-slug>.md`.
2. Fill in **Goal & User Value**, **Scope**, **Data Model & Convex Changes**, **UI & Route Changes**, and **Acceptance Criteria**.
3. Set `Status: In Progress`, **Created**, and **Started** timestamps in the new spec, register it under **In Progress** in [`context/features/INDEX.md`](../../../context/features/INDEX.md) with the same timestamps, and add a Change Log line.
4. Fill [`context/current-feature.md`](../../../context/current-feature.md): Status, feature + spec link, goal, checklist (from the spec's Task Breakdown), Next Step, relevant context.
5. Clarify ambiguous product or data-model decisions with the user before writing code.

### Checkpoints during implementation

Update `context/current-feature.md` (checklist, **Next Step**, **Files Touched**, **Last Updated**, Session Log) after each completed checklist item, before long-running commands, when blocked, and before stopping. **Next Step** must let a fresh agent with no chat history continue.

## 3. Implementation Pre-Flight

Before writing or editing code, verify your implementation obeys ArcRails's core guardrails:

- **Base UI (`@base-ui/react`), not Radix:** Use `render={<Element />}` instead of `asChild`. Always pass `nativeButton={false}` when rendering a non-`<button>` (like `<Link>`) inside `<Button render={...}>`.
- **React 19 strict ESLint:** Never call `setState` synchronously inside `useEffect` (use `React.useSyncExternalStore` for external stores) and never read/write `ref.current` during render (reset dialog state with a changing `key` prop).
- **Next.js 16:** Wrap components calling `useSearchParams()` in `<React.Suspense>` and check `node_modules/next/dist/docs/` before using framework APIs.
- **Dual-mode Convex parity:** Keep `convex/schema.ts`, `convex/*.ts`, `lib/convex-api.ts`, `lib/types.ts`, and `LocalEntriesProvider` (`components/entries-provider.tsx`) aligned so both Convex (Cloud / Self-Hosted) and Local Browser Mode work cleanly.
- **Adding shadcn components:** Run `.\node_modules\.bin\shadcn.cmd add <component> --yes`.
- **Secrets hygiene:** Never commit `.env.local`, keys, or tokens.

## 4. Verification Gate

ArcRails uses a two-tier verification flow so nothing runs redundantly:

- **During active development (default):** run `typecheck` + `lint` only:
  ```powershell
  .\.agents\skills\arcrails-feature-workflow\scripts\verify.cmd
  ```
  Confirm `npm.cmd run typecheck` passes with **0 errors** and `npm.cmd run lint` passes with **0 errors and 0 warnings**.
- **Before committing & pushing to GitHub (`main`) or deploying:** run `build` only (no need to re-run `typecheck` and `lint` if already verified with no new edits):
  ```powershell
  .\.agents\skills\arcrails-feature-workflow\scripts\verify.cmd --build
  # or directly: npm.cmd run build
  ```
- Also confirm feature behavior in the UI (and `npx.cmd convex dev` sync if backend files changed).

## 5. Context Sync & Closure

Before reporting completion:

1. Check off acceptance criteria, set `Status: Shipped`, and record the **Implemented** timestamp in `context/features/<feature-slug>.md`.
2. Move the feature from **In Progress** to **Shipped** in [`context/features/INDEX.md`](../../../context/features/INDEX.md) with the **Implemented** timestamp and add a Change Log line.
3. Update any affected `context/*.md` files (`architecture.md`, `ui-guidelines.md`, `convex-backend.md`, `tech-stack.md`, `ai-rules.md`, `workflows.md`) in the same change so repository context never drifts.
4. Reset [`context/current-feature.md`](../../../context/current-feature.md) to `Status: Idle` (keep the template structure).
