# Architecture & Domain Model

## Product Overview

**ArcRails** is an **AI Harnessing, Rules & Instructions Vault** for saving, organizing, copying, and exporting system prompts, personas, workflows, skills (`SKILL.md`), project rules (`AGENTS.md`, `CLAUDE.md`, `.cursorrules`), MCP setups, and reusable snippets.

- **Frontend:** Next.js `16.4` (App Router + Turbopack), React `19.3`, TypeScript `5`, Tailwind CSS `4`, shadcn/ui (`base-maia` on `@base-ui/react`)
- **Backend:** Convex (supports **Convex Cloud**, **Self-Hosted Convex**, and an offline **Local Browser Mode** fallback)
- **Exact versions & commands:** see [`tech-stack.md`](tech-stack.md)

---

## Core Domain Model (`HarnessEntry`)

Defined in `lib/types.ts` and persisted in Convex's `entries` table (`convex/schema.ts`):

| Field | Type | Purpose |
| --- | --- | --- |
| `title` | `string` | Display title of the entry |
| `category` | `"instruction" \| "rule" \| "setup" \| "snippet"` | Primary sidebar navigation bucket |
| `subtype` | `EntrySubtype` | `system-prompt`, `persona`, `workflow`, `skill`, `agents-md`, `cursorrules`, `guardrail`, `mcp-config`, `hook`, `agent-preset`, `prompt-block`, `cli-command` |
| `summary` | `string` | Short usage description shown on cards and in the inspector |
| `content` | `string` | Prompt, rule, config, or snippet body |
| `format` | `"markdown" \| "json" \| "yaml" \| "text"` | Display metadata and single-file download extension |
| `fileName` | `string?` | Optional target filename (e.g. `AGENTS.md`, `SKILL.md`, `mcp.json`) |
| `targetTools` | `string[]` | Target tools (e.g. `Claude Code`, `Cursor`, `Antigravity`, `Codex`, `Windsurf`, `OpenCode`, `MCP`) |
| `tags` | `string[]` | Freeform search tags |
| `pinned` | `boolean` | Surfaces entry in Pinned view (`/?pinned=1`) and top of library |
| `beforeSetup` | `string?` | Optional Markdown explaining project state/pain points before applying this entry |
| `afterSetup` | `string?` | Optional Markdown explaining files/outcomes after applying this entry |
| `flowchartSteps` | `FlowchartStep[]?` | Optional structured flowchart nodes (`title`, `detail?`, `phase?`) rendered in the Visual Guide |
| `flowchartMermaid` | `string?` | Optional custom Mermaid flowchart code rendered in the Visual Guide |
| `updatedAt` | `number` | Epoch ms timestamp |

---

## Root Provider Hierarchy (`app/layout.tsx`)

```text
ThemeProvider (next-themes + "D" dark-mode hotkey)
 └─ ConvexClientProvider (Cloud / Self-Hosted / Local detection + live WebSocket status)
     └─ EntriesProvider (Convex live queries/mutations OR localStorage fallback + global EntryDialog)
         └─ TooltipProvider
             └─ SidebarProvider (Ctrl/Cmd+B collapse)
                 ├─ <Suspense> -> AppSidebar (collapsible="icon", variant="inset")
                 └─ SidebarInset
                     ├─ <Suspense> -> SiteHeader (breadcrumbs, Convex status pill, + New Entry, ThemeToggle)
                     └─ <main>{children}</main>
             └─ Toaster (sonner)
```

---

## Key File Map

| Path | Responsibility |
| --- | --- |
| `app/layout.tsx` | Root shell, `Inter` & `Geist_Mono` fonts, metadata/icons, global providers, `<Suspense>` wrappers |
| `app/icon.svg` / `app/manifest.ts` | ArcRails SVG app icon (favicon) and PWA Web App Manifest (`/manifest.webmanifest`) |
| `app/page.tsx` | Main library route rendering `<LibraryWorkspace />` inside `<Suspense>` |
| `app/stacks/page.tsx` | Dedicated Tech Stack Builder route rendering `<StackBuilder />` |
| `app/guides/page.tsx` | Dedicated Client Usage Guides route rendering `<ClientGuidesWorkspace />` |
| `app/settings/convex/page.tsx` | Dedicated route for configuring Convex Cloud / Self-Hosted connections |
| `app/globals.css` | Tailwind CSS v4 `mist` theme tokens and sidebar/chart CSS variables |
| `components/app-sidebar.tsx` | Collapsible navigation with live counts, Instructions tree, and Convex status footer |
| `components/site-header.tsx` | Path/query-driven breadcrumbs, live Convex badge, global `+ New Entry` button, `ThemeToggle` |
| `components/library-workspace.tsx` | Search, category/subtype filters, Grid/List view toggle, readable card previews, 1-click copy, wide scrolling `Sheet` reader, single-file download, JSON export/import |
| `components/entry-content-viewer.tsx` | YAML frontmatter parser, GFM Markdown reader (`react-markdown` + `remark-gfm`), copyable code blocks, and Readable / Raw source toggle |
| `components/stack-builder.tsx` | Clean `/stacks` Stack Templates directory (search, All/My Saved/Built-in tabs) + Template Details & Live Prompt Modal (`EntryContentViewer`) |
| `components/stack-template-dialog.tsx` | Full Create/Edit CRUD modal for custom reusable stack templates (4 stack layers, custom items, prompt style, default goal/constraints) |
| `components/client-guides-workspace.tsx` | `/guides` Client Usage Guides directory with live client quick-fill placeholders, topic filters, Copy Plain Text/Markdown, Print/PDF export, and wide 2-column reader |
| `components/client-guide-dialog.tsx` | Create/Edit CRUD modal for Client Usage Guides with placeholder chips & Visual Guide tab |
| `components/entry-dialog.tsx` | Create/edit modal for `HarnessEntry` records |
| `components/convex-client-provider.tsx` | Dual-mode Convex client (`NEXT_PUBLIC_CONVEX_URL` + browser override + live `subscribeToConnectionState`) |
| `components/entries-provider.tsx` | Unified `useEntries()` store switching between `ConvexBackedEntriesProvider` (with error boundary) and `LocalEntriesProvider` |
| `components/convex-settings.tsx` | `/settings/convex` UI: `/version` health probe, live URL switcher, starter seeding, copyable setup guides |
| `components/theme-provider.tsx` | `next-themes` provider with global `D` hotkey |
| `components/theme-toggle.tsx` | Header Light / Dark / System menu |
| `components/ui/*` | Installed shadcn/ui primitives (`base-maia` / `@base-ui/react`) |
| `convex/schema.ts` | Convex `entries` schema + indexes (`by_updatedAt`, `by_category`, `by_pinned`, `search_entries`) |
| `convex/entries.ts` | Convex queries & mutations (`list`, `create`, `update`, `togglePin`, `remove`, `seed`) |
| `lib/convex-api.ts` | Typed `makeFunctionReference` wrappers + URL/mode detection |
| `lib/types.ts` | Interfaces, category/subtype metadata, target tool presets, starter entries |
| `lib/stacks.ts` | Stack layers, starter presets, prompt styles (`bootstrap`, `concise`, `agents-md`), and Markdown prompt generator |
| `lib/client-guides.ts` | Client guide topics, placeholder substitution, Markdown-to-plain-text formatter, printable PDF generator, and 4 starter client guides |
| `hooks/use-mobile.ts` | Responsive breakpoint hook using `React.useSyncExternalStore` |
| `docker-compose.convex.yml` | Self-Hosted Convex backend (`:3210`, `:3211`) + dashboard (`:6791`) |
| `.env.example` | Commented environment variable template for Convex Cloud and Self-Hosted |
