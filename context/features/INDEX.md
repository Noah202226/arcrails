# Feature & Change Tracker

Use this index to see what ArcRails already supports, what is actively being built, and what features or changes are planned next. For any non-trivial new feature, copy [`_template.md`](_template.md) into `context/features/<feature-slug>.md` and add it here.

---

## Shipped

| Feature | Summary | Key Files |
| --- | --- | --- |
| **App Shell & Navigation** | Collapsible inset sidebar, dynamic breadcrumbs, Light/Dark/System theme toggle (`D` hotkey), global toast & tooltip providers | `app/layout.tsx`, `components/app-sidebar.tsx`, `components/site-header.tsx`, `components/theme-toggle.tsx` |
| **AI Harness Library CRUD** | Create, edit, pin, search, filter by category/subtype (`system-prompt`, `persona`, `workflow`, `skill`, `rule`, `setup`, `snippet`), Grid/List view toggle, 1-click copy, wide formatted Markdown/Frontmatter reader drawer (`Readable` / `Raw`), single-file download | `components/library-workspace.tsx`, `components/entry-content-viewer.tsx`, `components/entry-dialog.tsx`, `lib/types.ts` |
| **Dual-Mode Convex Backend** | Works with Convex Cloud, Self-Hosted Convex (Docker/VPS), or offline Local Browser fallback with live WebSocket status, `/version` probe, and starter seeding | `convex/schema.ts`, `convex/entries.ts`, `components/convex-client-provider.tsx`, `components/entries-provider.tsx`, `components/convex-settings.tsx` |
| **Portable JSON Backup** | Full-library JSON export and import directly from the library toolbar alongside CLI snapshot migration | `components/library-workspace.tsx`, `context/convex-backend.md` |
| **Modular AI Context System** | Progressive-disclosure `context/` directory routed from `AGENTS.md` (and `CLAUDE.md`) | `AGENTS.md`, `context/*` |
| **Project-Scoped Agent Skills** | Workspace-only `arcrails-feature-workflow` (with two-tier `verify.cmd`) and `arcrails-git-push` (interactive review-and-approve Git push flow) | `.agents/skills/arcrails-feature-workflow/SKILL.md`, `.agents/skills/arcrails-feature-workflow/scripts/verify.cmd`, `.agents/skills/arcrails-git-push/SKILL.md` |
| **Tech Stack Picker & Prompt Generator** | Dedicated `/stacks` builder across Frontend/UI, Backend/DB, Auth/Payments, and Infra/AI Harness layers with presets, custom items, live Markdown preview, and 1-click Save to Library ([spec](tech-stack-picker.md)) | `app/stacks/page.tsx`, `components/stack-builder.tsx`, `lib/stacks.ts` |

---

## In Progress

_No active feature specs right now. Add an entry here when starting a new feature._

---

## Planned / Backlog Ideas

Create a spec from [`_template.md`](_template.md) before implementing any of these:

- **Authentication & Multi-User Workspaces** — Protect Convex Cloud / Self-Hosted entries behind auth (e.g. Convex Auth / Clerk) and scope entries per user.
- **Prompt Variables & Template Filling** — Support `{{variable}}` placeholders inside prompts/snippets with a quick-fill form before copying.
- **Entry Version History** — Track previous revisions of system prompts and `AGENTS.md` rules with diff & rollback.
- **Collections / Bundles Export** — Bundle multiple rules, skills, and MCP configs into a single downloadable project starter archive.
