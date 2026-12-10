# AI Rules & Guardrails

Non-negotiable rules every AI agent must follow when editing ArcRails. Detailed UI patterns live in [`ui-guidelines.md`](ui-guidelines.md); backend parity rules live in [`convex-backend.md`](convex-backend.md).

---

## 1. Framework Guardrails

| Area | Rule |
| --- | --- |
| **Next.js 16.4** | This is NOT the Next.js in your training data. Read the relevant guide in `node_modules/next/dist/docs/` before using framework APIs and heed deprecation notices. |
| **Suspense** | Wrap any component calling `useSearchParams()` in `<React.Suspense>` so static prerendering passes. |
| **Base UI, not Radix** | shadcn/ui here uses `base-maia` on `@base-ui/react`. Use `render={<Element />}` instead of `asChild`. Pass `nativeButton={false}` when rendering a non-`<button>` (e.g. `<Link>`) inside `<Button render={...}>`. |
| **React 19 ESLint** | Never call `setState` synchronously inside `useEffect` (use `React.useSyncExternalStore` for `localStorage` / `matchMedia`). Never read/write `ref.current` during render (reset dialog state with a changing `key` prop). |
| **Dual-mode Convex parity** | Keep `convex/schema.ts`, `convex/*.ts`, `lib/convex-api.ts`, `lib/types.ts`, and `LocalEntriesProvider` (`components/entries-provider.tsx`) aligned so Convex Cloud, Self-Hosted, and Local Browser Mode all work. |
| **shadcn components** | Add via `.\node_modules\.bin\shadcn.cmd add <component> --yes`. Do not hand-copy Radix-based snippets. |
| **Fonts (self-hosted)** | Inter + Geist Mono are bundled in `app/fonts/*.woff2` and loaded with `next/font/local` in `app/layout.tsx`. **Do not switch back to `next/font/google`** - builds must not depend on `fonts.googleapis.com` (offline, proxy, CI, AI sandboxes). Add new fonts the same way (download `.woff2` + license into `app/fonts/`). |

## 2. Coding Conventions

- **Language:** TypeScript strict; no `any` unless unavoidable and commented.
- **Files:** Routes in `app/`, reusable UI in `components/`, shadcn primitives in `components/ui/`, shared logic/types in `lib/`, Convex functions in `convex/`.
- **Naming:** `kebab-case.tsx` filenames, `PascalCase` components, `camelCase` functions/variables.
- **Styling:** Tailwind CSS v4 utility classes + `cn()`; no new CSS files unless required.
- **Formatting:** Prettier (`npm.cmd run format`) with `prettier-plugin-tailwindcss`.

## 3. Windows / Shell & Workspace Skills

- PowerShell may block `npm.ps1` / `npx.ps1` - always use `npm.cmd`, `npx.cmd`, and `.\node_modules\.bin\*.cmd`.
- Do not chain with `&&` in Windows PowerShell 5.1; use `;` and check `$LASTEXITCODE`.
- Use PowerShell `Invoke-WebRequest` instead of `curl.exe` when fetching HTTPS URLs (Windows `curl.exe` can hit Schannel `SEC_E_UNTRUSTED_ROOT`); never disable TLS verification.
- Use the Windows `py` launcher (`py --version`, `py scripts/search.py ...`) for Python 3 scripts when `python` points to the Microsoft Store alias.
- When running `convex run` with JSON arguments containing `<`, `>`, or `|`, invoke `node .\node_modules\convex\bin\main.js run ...` with `shell: false` (never through `cmd.exe` shell redirection).
- Keep third-party skill bundles organized under `.agents/skills/<parent>/companions/` registered via `.agents/skills.json`, and keep `.agents/**` ignored in `eslint.config.mjs`.

## 4. Secrets Hygiene

- Never commit `.env.local`, Convex admin keys, deployment URLs/slugs, or tokens.
- Keep placeholders generic in docs (e.g. `https://<your-deployment>.convex.cloud`).

## 5. Do / Don't

| Do | Don't |
| --- | --- |
| Read `AGENTS.md` → `context/current-feature.md` → routed context files first | Scan the whole repo before checking the routing table |
| Update `context/current-feature.md` at every checkpoint | Leave work half-done without a **Next Step** recorded |
| Update `context/features/INDEX.md` + affected `context/*.md` in the same change | Let context docs drift from code |
| Run `typecheck` + `lint` after edits, `build` before push | Claim success without verification |
| Ask the user when requirements are ambiguous | Invent product or data-model decisions |
| Get explicit approval for commit messages | Commit or push without the user's OK |
