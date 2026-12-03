# Convex Backend Operations (Cloud, Self-Hosted & Migration)

Read this file when working on `convex/`, `lib/convex-api.ts`, `components/convex-client-provider.tsx`, `components/entries-provider.tsx`, `components/convex-settings.tsx`, or backend deployment/migration.

---

## 1. Dual-Mode Architecture

ArcRails works in three modes automatically without code changes:

1. **Browser Runtime Override** (`localStorage` key `arcrails.convex.url`, configurable at `/settings/convex`)
2. **Environment Variable** (`NEXT_PUBLIC_CONVEX_URL` in `.env.local`)
3. **Local Browser Mode Fallback** (when no valid URL is set — stores entries in `localStorage` key `arcrails.entries.v1`, seeded with starter templates)

### Detection & Live Diagnostics
- `lib/convex-api.ts` detects mode from the URL:
  - `*.convex.cloud` / `*.convex.site` → `cloud`
  - Any other valid `http(s)://` URL → `self-hosted` (creates `ConvexReactClient` with `skipConvexDeploymentUrlCheck: true` so custom VPS domains work)
- `components/convex-client-provider.tsx` subscribes to `client.subscribeToConnectionState(...)` to report real states: `local`, `connecting`, `connected`, or `unreachable` (with retry count).
- **Test & Connect** in `components/convex-settings.tsx` probes `<url>/version` (3s timeout) before saving a runtime override so unreachable servers are never falsely marked connected.
- `convex/entries.ts` uses `queryGeneric` / `mutationGeneric` and `lib/convex-api.ts` uses `makeFunctionReference(...)`, keeping builds type-safe even before `convex/_generated/` exists.
- `eslint.config.mjs` ignores `convex/_generated/**` so auto-generated Convex files never produce lint warnings.

---

## 2. Schema & Functions

- **Schema (`convex/schema.ts`):** `entries` table with indexes:
  - `by_updatedAt` (`["updatedAt"]`)
  - `by_category` (`["category", "updatedAt"]`)
  - `by_pinned` (`["pinned", "updatedAt"]`)
  - `search_entries` (full-text search on `content`, filter fields `category`, `subtype`, `pinned`)
- **Functions (`convex/entries.ts`):**
  - `entries:list` (query, optional `category`)
  - `entries:create` (mutation)
  - `entries:update` (mutation)
  - `entries:togglePin` (mutation)
  - `entries:remove` (mutation)
  - `entries:seed` (mutation — idempotent; skips if `entries` already has a document)

When adding a new table or function, keep `convex/schema.ts`, `convex/entries.ts` (or new `convex/<module>.ts`), `lib/convex-api.ts`, and `lib/types.ts` aligned.

---

## 3. Setup Option A: Convex Cloud

> **Note:** Do not add `NEXT_PUBLIC_CONVEX_URL` to the Convex Dashboard's *Environment Variables* tab — that tab is only for backend secrets accessed inside Convex actions.

1. **Link project & push schema/functions:**
   ```powershell
   npx.cmd convex dev
   ```
   - Sign in, pick your team and project.
   - Automatically writes `.env.local` with:
     ```env
     CONVEX_DEPLOYMENT=dev:<your-deployment-slug>
     NEXT_PUBLIC_CONVEX_URL=https://<your-deployment-slug>.convex.cloud
     ```
   - Keep `npx.cmd convex dev` running while developing (or run `npx.cmd convex dev --once` for a one-time push).
2. **Restart Next.js** (`npm.cmd run dev`) so it reads `.env.local`.
3. **Clear any browser override:** Open `/settings/convex` and click **Clear Override** if a previous localhost URL was saved.
4. **Seed & verify:** Click **Seed Starter Templates** and verify documents appear in the Convex Dashboard **Data** tab.
5. **Deploy to production:**
   ```powershell
   npx.cmd convex deploy
   ```

---

## 4. Setup Option B: Self-Hosted Convex (Docker / VPS)

1. **Start backend & dashboard:**
   ```powershell
   docker compose -f docker-compose.convex.yml up -d
   ```
   - Backend: `http://127.0.0.1:3210` (or your VPS domain)
   - Dashboard: `http://127.0.0.1:6791`
2. **Generate admin key:**
   ```powershell
   docker compose -f docker-compose.convex.yml exec backend ./generate_admin_key.sh
   ```
3. **Configure `.env.local`** (template in `.env.example`):
   ```env
   CONVEX_SELF_HOSTED_URL=http://127.0.0.1:3210
   CONVEX_SELF_HOSTED_ADMIN_KEY=convex-self-hosted|<your-generated-admin-key>
   NEXT_PUBLIC_CONVEX_URL=http://127.0.0.1:3210
   ```
   *(Replace `http://127.0.0.1:3210` with your public VPS URL when hosting remotely.)*
4. **Push schema & functions:**
   ```powershell
   npx.cmd convex dev
   # Or for production VPS push:
   npx.cmd convex deploy
   ```
5. **Restart Next.js** (`npm.cmd run dev`) or paste the URL in `/settings/convex` and click **Test & Connect**.

---

## 5. Migrating Data: Convex Cloud → Self-Hosted VPS

### Method 1: Full Convex Snapshot via CLI (Recommended)
Preserves all tables, original `_id`s, `_creationTime`, and optional file storage.

```powershell
# 1. While .env.local points to Convex Cloud, export a snapshot ZIP:
npx.cmd convex export --path arcrails-backup.zip
# (Add --prod for production, or --include-file-storage if using file storage)

# 2. Switch .env.local to Self-Hosted VPS credentials, deploy schema, and import:
npx.cmd convex deploy
npx.cmd convex import arcrails-backup.zip
# (Add --replace if overwriting existing table data)
```
*(Snapshots can also be downloaded from **Settings → Backup & Restore** in the Convex Cloud Dashboard.)*

### Method 2: App UI JSON Export / Import
1. Click **Export JSON** in the ArcRails library toolbar to download `arcrails-library.json`.
2. Switch ArcRails to the target Convex deployment (or Local Mode) and click **Import**.

---

## 6. Switching or Managing Multiple Convex Accounts

- **Simple switch:**
  1. Sign out of `dashboard.convex.dev` in your browser first (otherwise browser auth reuses the existing session).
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

  # Management commands:
  npx.cmd convex account list
  npx.cmd convex account select <account-name>
  npx.cmd convex account default <account-name>
  ```
