# ArcRails — AI Setup & Architecture Reference

> **For AI Agents:** Read this file first before scanning the repository when handling project setup, Convex configuration, UI component additions, or architecture questions.

## 1. Project Overview

**ArcRails** is an **AI Harnessing, Rules & Instructions Vault** built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, **shadcn/ui (`base-maia` / `@base-ui/react`)**, and **Convex** (supporting both **Convex Cloud** and **Self-Hosted Convex**, plus an offline **Local Browser Mode** fallback).

### Core Domain Model (`HarnessEntry`)

Defined in `lib/types.ts` and persisted in Convex `entries` table (`convex/schema.ts`):

| Field | Type | Notes |
| --- | --- | --- |
| `title` | `string` | Display title of the entry |
| `category` | `"instruction" \| "rule" \| "setup" \| "snippet"` | Primary navigation bucket |
| `subtype` | `EntrySubtype` | e.g. `system-prompt`, `persona`, `workflow`, `skill`, `agents-md`, `cursorrules`, `guardrail`, `mcp-config`, `hook`, `agent-preset`, `prompt-block`, `cli-command` |
| `summary` | `string` | Short usage description |
| `content` | `string` | Prompt, rule, config, or snippet body |
| `format` | `"markdown" \| "json" \| "yaml" \| "text"` | Used for display and single-file download extension |
| `fileName` | `string?` | Optional target filename (e.g. `AGENTS.md`, `SKILL.md`, `mcp.json`) |
| `targetTools` | `string[]` | e.g. `Claude Code`, `Cursor`, `Antigravity`, `Codex`, `Windsurf`, `OpenCode`, `MCP` |
| `tags` | `string[]` | Freeform search tags |
| `pinned` | `boolean` | Surfaces entry in Pinned view and top of library |
| `updatedAt` | `number` | Epoch ms timestamp |

---

## 2. Architecture & File Map

### Provider Hierarchy (`app/layout.tsx`)

```text
ThemeProvider (next-themes + "d" dark-mode hotkey)
 └─ ConvexClientProvider (auto-detects Cloud / Self-Hosted / Local + live WebSocket status)
     └─ EntriesProvider (Convex live queries/mutations OR localStorage fallback + global EntryDialog)
         └─ TooltipProvider
             └─ SidebarProvider (Ctrl/Cmd+B collapse)
                 ├─ AppSidebar (collapsible="icon", variant="inset")
                 └─ SidebarInset
                     ├─ SiteHeader (breadcrumbs, live Convex status pill, + New Entry, ThemeToggle)
                     └─ <main>{children}</main>
             └─ Toaster (sonner)
```

### Key Files

| Path | Responsibility |
| --- | --- |
| `app/layout.tsx` | Root layout, fonts (`Inter`, `Geist_Mono`), metadata, global provider tree, `<Suspense>` wrappers for search-param consumers |
| `app/page.tsx` | Main library route rendering `<LibraryWorkspace />` inside `<Suspense>` |
| `app/settings/convex/page.tsx` | Dedicated route for managing Convex Cloud / Self-Hosted connections |
| `app/globals.css` | Tailwind v4 theme tokens (`mist` base color, sidebar/chart CSS variables) |
| `components/app-sidebar.tsx` | Left navigation with live category counts, collapsible Instructions tree, and live Convex status footer |
| `components/site-header.tsx` | Breadcrumbs driven by pathname + query params, Convex status badge, global `+ New Entry` button, `ThemeToggle` |
| `components/library-workspace.tsx` | Search, category/subtype filters, card grid, 1-click copy, slide-over `Sheet` inspector, single-file download, JSON import/export |
| `components/entry-dialog.tsx` | Create/edit modal for `HarnessEntry` records |
| `components/convex-client-provider.tsx` | Dual-mode Convex client manager (`NEXT_PUBLIC_CONVEX_URL` + browser `localStorage` override + live `subscribeToConnectionState`) |
| `components/entries-provider.tsx` | Unified `useEntries()` hook switching cleanly between `ConvexBackedEntriesProvider` (with error boundary) and `LocalEntriesProvider` |
| `components/convex-settings.tsx` | `/settings/convex` UI: `/version` health probe, live URL switcher, starter seeding, copyable Cloud & Self-Hosted setup guides |
| `components/theme-provider.tsx` | `next-themes` wrapper with `D` keyboard shortcut |
| `components/theme-toggle.tsx` | Header Light / Dark / System dropdown |
| `components/ui/*` | Installed shadcn/ui primitives (`base-maia` style, `@base-ui/react`) |
| `convex/schema.ts` | Convex `entries` table schema + indexes (`by_updatedAt`, `by_category`, `by_pinned`, `search_entries`) |
| `convex/entries.ts` | Convex queries & mutations (`list`, `create`, `update`, `togglePin`, `remove`, `seed`) |
| `lib/convex-api.ts` | Typed `makeFunctionReference` wrappers + URL/mode detection (`cloud` / `self-hosted` / `local`) |
| `lib/types.ts` | TypeScript interfaces, category/subtype metadata, target tool presets, starter templates |
| `hooks/use-mobile.ts` | Responsive breakpoint hook using `React.useSyncExternalStore` |
| `docker-compose.convex.yml` | One-command Self-Hosted Convex backend (`:3210`, `:3211`) + dashboard (`:6791`) |
| `.env.example` | Commented environment variable templates for both Convex Cloud and Self-Hosted Convex |

---

## 3. Tech Stack & Critical Gotchas

Keep these constraints in mind before writing or modifying code:

1. **shadcn/ui uses `@base-ui/react` (`base-maia`), NOT Radix UI**
   - Composition uses `render={<Element />}` instead of `asChild`.
   - **Button + Link rule:** Whenever rendering a non-`<button>` element (such as Next.js `<Link>`) via `<Button render={...}>`, you **must** pass `nativeButton={false}` or Base UI throws a console error:
     ```tsx
     <Button variant="outline" nativeButton={false} render={<Link href="/settings/convex" />}>
       Configure Convex
     </Button>
     ```
   - **SidebarMenuButton + Tooltip + Trigger:** When `SidebarMenuButton` has a `tooltip` prop, it wraps its `render` inside `<TooltipTrigger>`. Pass `render={<CollapsibleTrigger />}` **into** `SidebarMenuButton`, not the reverse.

2. **Next.js 16.4 (App Router + Turbopack)**
   - Always consult `node_modules/next/dist/docs/` before relying on Next.js APIs that may have changed.
   - Any Client Component using `useSearchParams()` (`AppSidebar`, `SiteHeader`, `LibraryWorkspace`) **must** be wrapped in `<React.Suspense>` so `next build` static prerendering succeeds.

3. **React 19.3 + Strict `eslint-plugin-react-hooks`**
   - Do **not** call `setState` synchronously inside `useEffect` (triggers `react-hooks/set-state-in-effect`). Use `React.useSyncExternalStore` for browser APIs like `matchMedia` or `localStorage` (see `hooks/use-mobile.ts` and `components/convex-client-provider.tsx`).
   - Do **not** read or write `ref.current` during render. To reset form state when opening a dialog for a different item, increment a `key` prop on the dialog component (see `components/entries-provider.tsx`).

4. **Windows PowerShell Execution Policy**
   - Bare `npm` / `npx` may fail in PowerShell due to `npm.ps1` / `npx.ps1` being blocked.
   - Use **`npm.cmd`**, **`npx.cmd`**, and **`.\node_modules\.bin\shadcn.cmd`** (or run from Git Bash / Command Prompt).

5. **TypeScript Incremental Cache (`tsconfig.tsbuildinfo`)**
   - `"incremental": true` is intentionally kept enabled in `tsconfig.json` to speed up `typecheck` and `next build`.
   - `*.tsbuildinfo` is gitignored in `.gitignore` and safe to ignore or delete anytime.

---

## 4. Convex Backend Setup & Operations

### How Dual-Mode Works
- **Priority order for deployment URL:**
  1. Browser runtime override saved in `localStorage` key `arcrails.convex.url` (configurable in `/settings/convex`)
  2. `NEXT_PUBLIC_CONVEX_URL` in `.env.local`
  3. Empty → **Local Browser Mode** (`localStorage` key `arcrails.entries.v1`, pre-seeded with starter templates)
- **Mode detection (`lib/convex-api.ts`):**
  - `*.convex.cloud` / `*.convex.site` → `cloud`
  - Any other valid `http(s)://` URL → `self-hosted` (passes `skipConvexDeploymentUrlCheck: true` to `ConvexReactClient`)
- **Live connection state (`components/convex-client-provider.tsx`):**
  - Subscribes to `client.subscribeToConnectionState(...)` to report real states: `local`, `connecting`, `connected`, or `unreachable`.
  - Clicking **Test & Connect** on `/settings/convex` probes `<url>/version` first before saving an override.
- **Function bindings without tight `_generated` coupling:**
  - `convex/entries.ts` uses `queryGeneric` / `mutationGeneric` and `lib/convex-api.ts` uses `makeFunctionReference(...)`, so `next build` and `tsc --noEmit` succeed cleanly even before `convex/_generated/` exists.

---

### Option A: Convex Cloud Setup

> Note: You do **not** need to configure `NEXT_PUBLIC_CONVEX_URL` inside the Convex Dashboard's *Environment Variables* tab. That tab is only for backend secrets used by Convex actions.

1. **Link project & push schema/functions:**
   ```powershell
   npx.cmd convex dev
   ```
   - Sign in when prompted, pick your team and existing project (or create a new one).
   - This creates `.env.local` automatically with:
     ```env
     CONVEX_DEPLOYMENT=dev:<your-deployment-slug>
     NEXT_PUBLIC_CONVEX_URL=https://<your-deployment-slug>.convex.cloud
     ```
   - Leave `npx.cmd convex dev` running while developing (or run `npx.cmd convex dev --once` for a one-time push).
2. **Restart Next.js:** Run `npm.cmd run dev` so Next.js reads the updated `.env.local`.
3. **Clear any old browser override:** Visit `/settings/convex` and click **Clear Override** if an earlier localhost URL was saved.
4. **Seed data:** Click **Seed Starter Templates** (or create a new entry) and confirm records appear in the Convex Dashboard **Data** tab.
5. **Production deploy:**
   ```powershell
   npx.cmd convex deploy
   ```

---

### Option B: Self-Hosted Convex Setup (Docker / VPS)

1. **Start the self-hosted backend & dashboard:**
   ```powershell
   docker compose -f docker-compose.convex.yml up -d
   ```
   - Backend API: `http://127.0.0.1:3210` (or your VPS domain)
   - Dashboard UI: `http://127.0.0.1:6791`
2. **Generate your admin key:**
   ```powershell
   docker compose -f docker-compose.convex.yml exec backend ./generate_admin_key.sh
   ```
3. **Configure `.env.local`** (see `.env.example`):
   ```env
   CONVEX_SELF_HOSTED_URL=http://127.0.0.1:3210
   CONVEX_SELF_HOSTED_ADMIN_KEY=convex-self-hosted|<your-generated-admin-key>
   NEXT_PUBLIC_CONVEX_URL=http://127.0.0.1:3210
   ```
   *(Replace `http://127.0.0.1:3210` with your public VPS URL when deployed remotely.)*
4. **Push schema & functions:**
   ```powershell
   npx.cmd convex dev
   # Or for production VPS push:
   npx.cmd convex deploy
   ```
5. **Restart Next.js** (`npm.cmd run dev`) or paste your URL in `/settings/convex` and click **Test & Connect**.

---

### Migrating Data: Convex Cloud → Self-Hosted VPS

#### Method 1: Full Convex Snapshot via CLI (Recommended)
Preserves all tables, original `_id`s, `_creationTime`, and optional file storage.

```powershell
# 1. While .env.local points to Convex Cloud, export a snapshot ZIP:
npx.cmd convex export --path arcrails-backup.zip
# (Add --prod for production deployment, or --include-file-storage if using file storage)

# 2. Switch .env.local to your Self-Hosted VPS credentials, push schema/functions, and import:
npx.cmd convex deploy
npx.cmd convex import arcrails-backup.zip
# (Add --replace if overwriting existing table data)
```

*(You can also download a snapshot ZIP from **Settings → Backup & Restore** in the Convex Cloud Dashboard.)*

#### Method 2: App UI JSON Export / Import
1. Click **Export JSON** in the ArcRails library toolbar to download `arcrails-library.json`.
2. Connect ArcRails to the target Convex instance (or Local Mode) and click **Import**.

---

### Switching or Managing Multiple Convex Accounts

- **Simple account switch:**
  1. Sign out of `dashboard.convex.dev` in your browser first (otherwise browser auth reuses the active session).
  2. Run:
     ```powershell
     npx.cmd convex logout
     npx.cmd convex dev
     ```
     *(Use `npx.cmd convex logout --all` to clear all saved CLI credentials.)*

- **Named per-folder accounts (e.g. `personal` vs `work`):**
  ```powershell
  # Sign out of browser dashboard first, then bind a named account to this folder:
  npx.cmd convex account login --account personal --select --force

  # Helpful management commands:
  npx.cmd convex account list
  npx.cmd convex account select <account-name>
  npx.cmd convex account default <account-name>
  ```

---

## 5. Common Development Commands

```powershell
# Run Next.js dev server
npm.cmd run dev

# Sync Convex schema & functions in watch mode
npx.cmd convex dev

# Add new shadcn/ui components (base-maia style)
.\node_modules\.bin\shadcn.cmd add <component-name> --yes

# Full verification suite
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
```
