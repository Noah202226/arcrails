# Feature: Tech Stack Picker & Prompt Generator (`/stacks`)

- **Status:** Shipped
- **Created:** 12-04-2026 02:16 AM (git)
- **Implemented:** 12-04-2026 02:16 AM (git) - Stack Template CRUD follow-up uncommitted
- **Relevant Context:**
  - [x] [`context/architecture.md`](../architecture.md)
  - [x] [`context/ui-guidelines.md`](../ui-guidelines.md)
  - [x] [`context/convex-backend.md`](../convex-backend.md)
  - [x] [`context/workflows.md`](../workflows.md)

## 1. Goal & User Value
Provide a dedicated **Stack Builder** route (`/stacks`) where the user can visually select technologies across Frontend & UI, Backend & Database, Auth & Payments, and Infra & AI Harness (plus custom technologies), preview a live-generated project-creation prompt, and save it directly into the ArcRails library (Convex Cloud, Self-Hosted Convex, or Local Browser Mode) with 1 click.

## 2. Scope
- **In scope:**
  - Dedicated `/stacks` route linked from `AppSidebar` and reflected in `SiteHeader` breadcrumbs.
  - 4 curated stack layers (Frontend & UI, Backend & Database, Auth & Payments, Infra & AI Harness) + custom item input + quick stack presets.
  - Project brief inputs (project name, goal/notes, prompt style: Full Bootstrap Prompt / Concise Stack Spec / `AGENTS.md` Rules Blueprint, target AI tools).
  - Live formatted prompt preview using `EntryContentViewer` (`Readable` / `Raw Source`), 1-click Copy, Download `.md`, and 1-click Save to Library (`useEntries().createEntry`).
  - Live list of previously saved stack prompts (`tags` containing `stack-prompt`) right on `/stacks`.
- **Out of scope:**
  - New Convex tables or schema migrations (reuses existing `entries` table cleanly).

## 3. Data Model & Convex Changes
- No schema changes required — saves directly to existing `entries` table via `useEntries().createEntry(...)` with tag `stack-prompt` plus selected stack slugs.
- Works identically across Convex Cloud, Self-Hosted Convex, and Local Browser Mode.

## 4. UI & Route Changes
- `lib/stacks.ts` — Stack layers, presets, and deterministic Markdown prompt generator.
- `components/stack-builder.tsx` — Interactive stack picker, custom items, live preview (`EntryContentViewer`), and save-to-library flow.
- `app/stacks/page.tsx` — Server Component route with Next.js `Metadata`.
- `components/app-sidebar.tsx` & `components/site-header.tsx` — Add `Stack Builder` nav item and breadcrumb.
- Guardrails: Base UI `render` / `nativeButton={false}`, React 19 clean state (no sync `setState` in `useEffect`), `<Suspense>` unaffected.

## 5. Acceptance Criteria & Verification
- [x] Selecting/deselecting stack pills and custom items updates the live Markdown prompt immediately.
- [x] Clicking **Save to Library** persists the generated prompt into Convex (and Local Mode) and surfaces it in both `/` and the Saved Stack Prompts list on `/stacks`.
- [x] **Dev checks:** `npm.cmd run typecheck` (0 errors) and `npm.cmd run lint` (0 errors, 0 warnings) pass (`verify.cmd`).
- [ ] **Pre-push gate:** `npm.cmd run build` passes before committing & pushing to `main` (`verify.cmd --build`).
- [x] `context/features/INDEX.md` and `context/architecture.md` updated.
