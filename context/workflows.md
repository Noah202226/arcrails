# Development Workflows, Commands & Git Conventions

Read this file for day-to-day commands, verification steps, Git/Windows setup notes, and how to ship new features cleanly.

---

## 1. Standard Commands (Windows PowerShell Safe)

PowerShell execution policy on Windows may block `npm.ps1` / `npx.ps1`. Always prefer `.cmd` binaries (or Git Bash):

```powershell
# Start Next.js dev server
npm.cmd run dev

# Sync Convex schema & functions (watch mode)
npx.cmd convex dev

# Add shadcn/ui components (base-maia style)
.\node_modules\.bin\shadcn.cmd add <component-name> --yes

# Format TypeScript/TSX files
npm.cmd run format

# Development verification (run after code edits during development)
npm.cmd run typecheck
npm.cmd run lint
# or: .\.agents\skills\arcrails-feature-workflow\scripts\verify.cmd

# Pre-push / deploy verification (run build only before committing & pushing to main)
npm.cmd run build
# or: .\.agents\skills\arcrails-feature-workflow\scripts\verify.cmd --build
```

---

## 2. Feature Delivery Workflow

For the full executable runbook and verification helper (`scripts/verify.cmd`), use the project-scoped skill [`.agents/skills/arcrails-feature-workflow/SKILL.md`](../.agents/skills/arcrails-feature-workflow/SKILL.md). Summary:

1. **Check Context First** — Use the routing table in `AGENTS.md` to read only the relevant `context/*.md` files and `context/features/INDEX.md`.
2. **Scope the Change** — For non-trivial features, copy `context/features/_template.md` into `context/features/<feature-slug>.md` and list it under **In Progress** in `context/features/INDEX.md`.
3. **Implement Cleanly** — Follow `context/ui-guidelines.md` (Base UI, React 19, Next.js 16 `<Suspense>`) and `context/convex-backend.md` (keep schema, functions, and `lib/convex-api.ts` in sync).
4. **Verify** — During development, run `typecheck` + `lint` (`verify.cmd` — 0 errors, 0 warnings). Right before committing and pushing to `main` (or deploying), run `npm.cmd run build` (`verify.cmd --build`).
5. **Update Context** — Move the feature to **Shipped** in `context/features/INDEX.md` and update `context/architecture.md`, `context/ui-guidelines.md`, or `context/convex-backend.md` if routes, tables, or guardrails changed.

---

## 3. Git, Env Hygiene & Environment Notes

- **Commit & Push Skill:** Follow [`.agents/skills/arcrails-git-push/SKILL.md`](../.agents/skills/arcrails-git-push/SKILL.md) when committing and pushing to GitHub (inspects changes, runs pre-push `build`, proposes a commit message for explicit user approval, then runs `git add -A`, `git commit -m`, and `git push`).
- **Remote:** `origin` → `https://github.com/Noah202226/arcrails.git` (default branch `main`).
- **Secrets Hygiene:**
  - `.env.local` is gitignored via `.env*` in `.gitignore` — **never** commit it or paste keys/tokens into docs.
  - `.env.example` is explicitly tracked via `!.env.example` — keep all values generic placeholders.
- **TypeScript Incremental Cache (`tsconfig.tsbuildinfo`):**
  - `"incremental": true` is intentionally enabled in `tsconfig.json` to speed up `typecheck` and `next build`.
  - `*.tsbuildinfo` is gitignored and safe to leave or delete anytime.
- **Turbopack Dev Cache (`next.config.ts`):**
  - `experimental.turbopackFileSystemCacheForDev` is set to `false` so restarting `npm.cmd run dev` always starts cleanly without stale SSR hydration mismatches on Windows.
- **Windows Git HTTPS Certificate Issue (`schannel: SEC_E_UNTRUSTED_ROOT`):**
  - If `git push` hits a Windows Schannel root-trust error, ensure Git uses OpenSSL's bundled CA store:
    ```powershell
    git config --global http.sslBackend openssl
    ```
  - Never disable TLS verification (`http.sslVerify false`).
