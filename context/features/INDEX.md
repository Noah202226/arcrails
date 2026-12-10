# Feature & Change Tracker

Use this index to see what ArcRails already supports, what is actively being built, and what is planned next. For any non-trivial feature, copy [`_template.md`](_template.md) into `context/features/<feature-slug>.md`, add it here, and track live progress in [`../current-feature.md`](../current-feature.md).

- **Timestamp format:** `MM-DD-YYYY hh:mm AM/PM` (local time).
- **`(git)`** = backfilled from commit history (approximate). **`(uncommitted)`** = work exists locally but is not yet committed.

---

## Shipped

| # | Feature | Summary | Created | Implemented | Key Files | Spec |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | **App Shell & Navigation** | Collapsible inset sidebar, sticky top breadcrumb header, Light/Dark/System theme toggle (`D` hotkey), global toast & tooltip providers | 12-01-2026 09:18 PM (git) | 12-02-2026 04:21 PM (git) | `app/layout.tsx`, `components/app-sidebar.tsx`, `components/site-header.tsx`, `components/theme-toggle.tsx` | - |
| 2 | **AI Harness Library CRUD** | Section-specific create modals, edit, pin, search, filter by category/subtype (`system-prompt`, `persona`, `workflow`, `skill`, `rule`, `setup`, `snippet`), Grid/List view toggle, 1-click copy, wide 2-column formatted Markdown/Frontmatter reader drawer (`Readable` / `Raw`), single-file download | 12-02-2026 04:21 PM (git) | 12-04-2026 12:44 AM (git) | `components/library-workspace.tsx`, `components/entry-content-viewer.tsx`, `components/entry-dialog.tsx`, `lib/types.ts` | - |
| 3 | **Dual-Mode Convex Backend** | Works with Convex Cloud, Self-Hosted Convex (Docker/VPS), or offline Local Browser fallback with live WebSocket status, `/version` probe, and starter seeding | 12-02-2026 04:21 PM (git) | 12-04-2026 12:44 AM (git) | `convex/schema.ts`, `convex/entries.ts`, `components/convex-client-provider.tsx`, `components/entries-provider.tsx`, `components/convex-settings.tsx` | - |
| 4 | **Portable JSON Backup** | Full-library JSON export and import directly from the library toolbar alongside CLI snapshot migration | 12-02-2026 04:21 PM (git) | 12-02-2026 04:21 PM (git) | `components/library-workspace.tsx`, `context/convex-backend.md` | - |
| 5 | **Modular AI Context System** | Progressive-disclosure `context/` directory routed from `AGENTS.md` (and `CLAUDE.md`) | 12-03-2026 11:19 PM (git) | 12-03-2026 11:19 PM (git) | `AGENTS.md`, `context/*` | - |
| 6 | **Project-Scoped Agent Skills** | Workspace-only `arcrails-feature-workflow` (with two-tier `verify.cmd`) and `arcrails-git-push` (interactive review-and-approve Git push flow) | 12-03-2026 11:19 PM (git) | 12-03-2026 11:19 PM (git) | `.agents/skills/arcrails-feature-workflow/SKILL.md`, `.agents/skills/arcrails-feature-workflow/scripts/verify.cmd`, `.agents/skills/arcrails-git-push/SKILL.md` | - |
| 7 | **Stack Templates & CRUD** | 100% Convex-backed `/stacks` directory (offline/local-first DB options, hide Next.js devIndicators option, near-fullscreen 3-column Template Details & Create/Edit modals, inline prompt/command editing, duplicate, pin, and permanent delete) | 12-04-2026 02:16 AM (git) | 12-04-2026 02:16 AM (git) + CRUD (uncommitted) | `app/stacks/page.tsx`, `components/stack-builder.tsx`, `components/stack-template-dialog.tsx`, `lib/stacks.ts` | [spec](tech-stack-picker.md) |
| 8 | **AI Harness Context v2** | Added `ai-rules.md`, `tech-stack.md`, `ai-interaction.md`, `current-feature.md` resume tracker, timestamped feature index, and resume-aware feature workflow skill | 12-04-2026 02:22 PM | 12-04-2026 02:30 PM | `AGENTS.md`, `context/ai-rules.md`, `context/tech-stack.md`, `context/ai-interaction.md`, `context/current-feature.md`, `context/features/*`, `.agents/skills/arcrails-feature-workflow/SKILL.md` | - |
| 9 | **Self-Hosted Fonts** | Inter + Geist Mono bundled as variable `.woff2` in `app/fonts/` via `next/font/local`, so `next build` works offline / behind proxies | 12-04-2026 02:48 PM | 12-04-2026 02:50 PM | `app/layout.tsx`, `app/fonts/*` | - |
| 10 | **Entry Visual Guides** | Side-by-side Before/After Setup cards, native step-by-step Project Impact Flowchart (with auto-infer from Markdown `##` headings), client-side Mermaid diagram support, and 2-tab Create/Edit modal across all entry types | 12-04-2026 03:22 PM | 12-04-2026 03:26 PM | `components/entry-visual-guide.tsx`, `components/mermaid-diagram.tsx`, `components/entry-content-viewer.tsx`, `components/entry-dialog.tsx`, `convex/schema.ts`, `lib/types.ts` | [spec](entry-visual-guide.md) |
| 11 | **Client Usage Guides (`/guides`)** | Dedicated Convex-backed directory of reusable client app instructions (PWA install, login, troubleshooting, offline/backup) with live `{{App Name}}`/`{{App URL}}`/`{{Support Contact}}` quick-fill, Copy for Chat/Email & Markdown, and Print/Save as PDF | 12-05-2026 10:18 AM | 12-05-2026 10:22 AM | `app/guides/page.tsx`, `components/client-guides-workspace.tsx`, `components/client-guide-dialog.tsx`, `lib/client-guides.ts` | [spec](client-guides.md) |
| 12 | **ArcRails Brand Icon & Logo** | Wired custom SVG app icon (`app/icon.svg`, `app/manifest.ts`, `app/layout.tsx`, sidebar header) and URL-safe `public/arcrails-logo.svg` in `README.md` | 12-05-2026 11:21 AM | 12-05-2026 11:22 AM | `app/icon.svg`, `app/manifest.ts`, `app/layout.tsx`, `components/app-sidebar.tsx`, `public/arcrails-app-icon.svg`, `public/arcrails-logo.svg` | - |
| 13 | **Blueprint Rail UI Redesign** | Brand-matched Light/Dark palette (`#0B121E` / `#F5F7FB` / `#286BFF` / `#55B8FF`), self-hosted Space Grotesk + IBM Plex Sans + Geist Mono typography, active `2px` left-rail indicators, `<76ch` readable prose width, and sentence-case cleanup across all pages | 12-11-2026 02:35 AM | 12-11-2026 02:39 AM | `app/globals.css`, `app/layout.tsx`, `app/fonts/*`, `components/app-sidebar.tsx`, `components/site-header.tsx`, `components/library-workspace.tsx`, `components/client-guides-workspace.tsx`, `components/stack-builder.tsx`, `components/entry-content-viewer.tsx`, `components/entry-visual-guide.tsx` | - |
| 14 | **Swiss `@container` Layout & Command Bar** | Centered `max-w-[1440px]` `@container` shell, compact 4-cell Vault Overview Strip on All Library, Unified Command Bar with `/` keyboard search shortcut across Library/Guides/Stacks, and grouped Pinned vs All sections | 12-11-2026 02:53 AM | 12-11-2026 02:56 AM | `app/layout.tsx`, `hooks/use-search-shortcut.ts`, `components/library-workspace.tsx`, `components/client-guides-workspace.tsx`, `components/stack-builder.tsx`, `eslint.config.mjs` | - |

---

## In Progress

| # | Feature | Summary | Created | Started | Progress | Spec |
| --- | --- | --- | --- | --- | --- | --- |
| - | _No active feature specs right now._ | Add a row here (and fill [`../current-feature.md`](../current-feature.md)) when starting a new feature. | - | - | - | - |

---

## Planned / Backlog

Create a spec from [`_template.md`](_template.md) before implementing any of these:

| # | Feature | Summary | Created | Priority |
| --- | --- | --- | --- | --- |
| B1 | **Authentication & Multi-User Workspaces** | Protect Convex Cloud / Self-Hosted entries behind auth (e.g. Convex Auth / Clerk) and scope entries per user | 12-03-2026 11:19 PM (git) | - |
| B2 | **Prompt Variables & Template Filling** | Support `{{variable}}` placeholders inside prompts/snippets with a quick-fill form before copying | 12-03-2026 11:19 PM (git) | - |
| B3 | **Entry Version History** | Track previous revisions of system prompts and `AGENTS.md` rules with diff & rollback | 12-03-2026 11:19 PM (git) | - |
| B4 | **Collections / Bundles Export** | Bundle multiple rules, skills, and MCP configs into a single downloadable project starter archive | 12-03-2026 11:19 PM (git) | - |

---

## Change Log

Newest first. Format: `<timestamp> - <feature> - <Created | Started | Shipped | Updated> - <note>`

- 12-11-2026 02:56 AM - Swiss `@container` Layout & Command Bar - Shipped - Centered max-w-[1440px] container shell, Vault Overview Strip, Unified Command Bar with `/` shortcut, and grouped Pinned/All sections
- 12-11-2026 02:39 AM - Blueprint Rail UI Redesign - Shipped - Brand-matched Light/Dark palette, Space Grotesk + IBM Plex Sans typography, active rail indicators, and sentence-case UI cleanup
- 12-05-2026 11:22 AM - ArcRails Brand Icon & Logo - Shipped - Replaced default favicon and sidebar placeholder with custom SVG app icon, PWA manifest, and logo
- 12-05-2026 10:22 AM - Client Usage Guides (`/guides`) - Shipped - Dedicated client guides workspace with live placeholders, Plain Text/Markdown copy, Print/PDF export, and 4 starter guides
- 12-04-2026 03:26 PM - Entry Visual Guides - Shipped - Before/After Setup, Project Impact Flowchart, and Mermaid support across all entry types
- 12-04-2026 02:50 PM - Self-Hosted Fonts - Shipped - Replaced `next/font/google` with bundled `next/font/local` to fix offline build failures
- 12-04-2026 02:30 PM - AI Harness Context v2 - Shipped - New context files, resume tracker, timestamped index
- 12-04-2026 02:22 PM - AI Harness Context v2 - Created/Started
- 12-04-2026 02:16 AM - Stack Templates & CRUD - Shipped (git) - `/stacks` builder; CRUD edits still uncommitted
- 12-04-2026 12:44 AM - AI Harness Library CRUD / Dual-Mode Convex - Updated (git) - Markdown reader, list view, hydration-safe client
- 12-03-2026 11:19 PM - Modular AI Context System + Agent Skills - Shipped (git)
- 12-02-2026 04:21 PM - App Shell, Library CRUD, Convex Backend, JSON Backup - Shipped (git) - initial setup
- 12-01-2026 09:18 PM - Project - Created (git) - initial commit
