# Feature: Client Usage Guides (`/guides`)

- **Status:** Shipped
- **Created:** 12-05-2026 10:18 AM
- **Started:** 12-05-2026 10:18 AM
- **Implemented:** 12-05-2026 10:22 AM
- **Relevant Context:**
  - [x] [`context/ai-rules.md`](../ai-rules.md)
  - [x] [`context/architecture.md`](../architecture.md)
  - [x] [`context/ui-guidelines.md`](../ui-guidelines.md)
  - [x] [`context/convex-backend.md`](../convex-backend.md)

## 1. Goal & User Value
Provide a dedicated `/guides` workspace in ArcRails for saving, customizing, and delivering non-technical app operation guides to clients (e.g., installing a PWA on Android/iOS/Desktop, first-time sign-in, troubleshooting, and offline/backup workflows), with live `{{App Name}}` / `{{App URL}}` / `{{Support Contact}}` placeholder substitution, 1-click Copy (Plain Text for chat/email & Markdown), and Print / Save as PDF.

## 2. Scope
- **In scope:**
  - `lib/client-guides.ts` domain helpers, placeholder substitution, Markdown-to-plain-text formatter, clean client-ready Print/PDF generator, and 4 starter client guides.
  - `components/client-guide-dialog.tsx` Create/Edit modal with placeholder insertion chips and Visual Guide tab.
  - `components/client-guides-workspace.tsx` & `app/guides/page.tsx` directory with Client Quick-Fill bar, topic filters, Grid/List toggle, and wide 2-column reader drawer.
  - Sidebar navigation link (`/guides`), breadcrumb, and Library isolation (`!tags.includes("client-guide")`).
- **Out of scope:**
  - Public unauthenticated `/guides/[id]` shareable links (can be added later).

## 3. Data Model & Convex Changes
- Zero schema changes: stored in existing `entries` table tagged with `"client-guide"` and `"topic:<topic>"`, keeping full parity across Convex Cloud, Self-Hosted, Local Mode, and JSON Export/Import.

## 4. UI & Route Changes
- New route: `app/guides/page.tsx`
- New components: `components/client-guides-workspace.tsx`, `components/client-guide-dialog.tsx`
- Modified components: `components/app-sidebar.tsx`, `components/site-header.tsx`, `components/library-workspace.tsx`

## 5. Task Breakdown
- [x] Create `lib/client-guides.ts` with helpers & 4 starter client guides
- [x] Create `components/client-guide-dialog.tsx`
- [x] Create `components/client-guides-workspace.tsx` and `app/guides/page.tsx`
- [x] Update `components/app-sidebar.tsx`, `components/site-header.tsx`, and `components/library-workspace.tsx`
- [x] Run `typecheck`, `lint`, and `build`
- [x] Sync `context/` docs and reset `current-feature.md`

## 6. Acceptance Criteria & Verification
- [x] `/guides` renders starter guides, live placeholder substitution, Copy Plain Text/Markdown, and Print/PDF sheet
- [x] Client guides stay isolated from AI Harness Library cards & counts
- [x] **Dev checks:** `npm.cmd run typecheck` (0 errors) and `npm.cmd run lint` (0 errors, 0 warnings)
- [x] **Pre-push gate:** `npm.cmd run build` passes
- [x] `context/features/INDEX.md` and `context/architecture.md` updated
- [x] `context/current-feature.md` reset to `Idle`
