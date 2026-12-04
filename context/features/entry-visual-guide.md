# Feature: Entry Visual Guides (Before / After Setup & Project Flowchart)

- **Status:** Shipped
- **Created:** 12-04-2026 03:22 PM
- **Started:** 12-04-2026 03:22 PM
- **Implemented:** 12-04-2026 03:26 PM
- **Relevant Context:**
  - [x] [`context/ai-rules.md`](../ai-rules.md)
  - [x] [`context/architecture.md`](../architecture.md)
  - [x] [`context/tech-stack.md`](../tech-stack.md)
  - [x] [`context/ui-guidelines.md`](../ui-guidelines.md)
  - [x] [`context/convex-backend.md`](../convex-backend.md)
  - [x] [`context/workflows.md`](../workflows.md)

## 1. Goal & User Value
Make every ArcRails entry (Workflows, Skills, System Prompts, Personas, Rules, Setups, Snippets) immediately understandable at a glance by adding side-by-side **Before / After Setup** comparisons, a native **Project Impact Flowchart** illustration, and offline-safe **Mermaid diagram** support.

## 2. Scope
- **In scope:**
  - Optional `beforeSetup`, `afterSetup`, `flowchartSteps`, and `flowchartMermaid` fields on `HarnessEntry` (Convex + Local Browser Mode + JSON Export/Import).
  - Dedicated **Visual Guide** tab in `EntryContentViewer` alongside **Readable** and **Raw Source** (default when populated, with auto-inferred flowchart preview from Markdown `##` headings).
  - `components/mermaid-diagram.tsx` for theme-aware client-side Mermaid rendering inside Markdown ` ```mermaid ` blocks and Visual Guide.
  - 2-tab `EntryDialog` (`Details & Content` | `Visual Guide`) with interactive step builder and 1-click "Auto-generate from Content".
  - Subtle `Visual Guide` badge on library cards and populated visual guides on all `STARTER_ENTRIES`.
- **Out of scope:**
  - Drag-and-drop canvas node editor (using fast, accessible move up/down step controls instead).

## 3. Data Model & Convex Changes
- Add optional `beforeSetup`, `afterSetup`, `flowchartSteps`, `flowchartMermaid` to `convex/schema.ts`, `convex/entries.ts`, and `lib/types.ts`.
- Keep JSON export/import and Local Browser Mode aligned.

## 4. UI & Route Changes
- New components: `components/mermaid-diagram.tsx`, `components/entry-visual-guide.tsx`.
- Modified components: `components/entry-content-viewer.tsx`, `components/entry-dialog.tsx`, `components/entries-provider.tsx`, `components/library-workspace.tsx`.
- Guardrails: Base UI `render`/`SelectValue`, React 19 ESLint (no sync `setState` in `useEffect`), Tailwind v4 semantic tokens.

## 5. Task Breakdown
- [x] Install `mermaid` dependency
- [x] Extend `lib/types.ts`, `convex/schema.ts`, `convex/entries.ts`, and `STARTER_ENTRIES`
- [x] Create `components/mermaid-diagram.tsx` and `components/entry-visual-guide.tsx`
- [x] Update `components/entry-content-viewer.tsx`, `components/entry-dialog.tsx`, `components/entries-provider.tsx`, and `components/library-workspace.tsx`
- [x] Run `verify.cmd` (`typecheck` + `lint`) and `npm.cmd run build`
- [x] Sync `context/` docs and reset `current-feature.md`

## 6. Acceptance Criteria & Verification
- [x] Visual Guide tab renders Before/After cards, Flowchart steps, and Mermaid diagrams in light & dark mode
- [x] Create/Edit dialog supports editing Before/After, Flowchart steps, Auto-generate from Content, and Mermaid
- [x] **Dev checks:** `npm.cmd run typecheck` (0 errors) and `npm.cmd run lint` (0 errors, 0 warnings) pass (`verify.cmd`)
- [x] **Pre-push gate:** `npm.cmd run build` passes
- [x] `context/features/INDEX.md` and affected `context/*.md` files updated
- [x] `context/current-feature.md` reset to `Idle`
