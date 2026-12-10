# Tech Stack & Commands

Exact versions come from `package.json`. Update this file whenever a dependency's major version changes.

---

## 1. Stack

| Layer | Technology | Version | Notes |
| --- | --- | --- | --- |
| Framework | Next.js (App Router + Turbopack) | `16.4.6` | Breaking changes vs. training data - read `node_modules/next/dist/docs/` |
| UI Runtime | React / React DOM | `19.3.1` | Strict React 19 ESLint rules (see [`ai-rules.md`](ai-rules.md)) |
| Language | TypeScript | `^5` | `npm.cmd run typecheck` = `tsc --noEmit` |
| Styling | Tailwind CSS (`@tailwindcss/postcss`) | `^4` | + `tw-animate-css`, `class-variance-authority`, `cn` |
| Components | shadcn/ui (`base-maia`) on `@base-ui/react` | shadcn `^4.23.1`, Base UI `^1.9.0` | Base UI, **not Radix** |
| Icons | `lucide-react` | `^1.85.0` | |
| Fonts | Space Grotesk (headings), IBM Plex Sans (body/UI), Geist Mono (code) via `next/font/local` | Fontsource variable `.woff2` files | Self-hosted in `app/fonts/` - no network needed at build time |
| Theming | `next-themes` | `^0.4.6` | Light / Dark / System (`D` hotkey) |
| Toasts | `sonner` | `^2.0.8` | |
| Markdown | `react-markdown` + `remark-gfm` | `^10.1.0` / `^4.0.1` | Readable entry viewer |
| Diagrams | `mermaid` | `^12.4.1` | Dynamically imported client-side for ` ```mermaid ` blocks & custom flowcharts |
| Backend | Convex | `^1.51.0` | Cloud, Self-Hosted, or Local Browser fallback ([`convex-backend.md`](convex-backend.md)) |
| Linting | ESLint + `eslint-config-next` | `^9` / `16.4.6` | Must pass with 0 errors, 0 warnings |
| Formatting | Prettier + `prettier-plugin-tailwindcss` | `^3.10.1` / `^0.8.1` | |

## 2. Commands (Windows-safe)

| Purpose | Command |
| --- | --- |
| Dev server | `npm.cmd run dev` |
| Convex sync (watch) | `npx.cmd convex dev` |
| Typecheck | `npm.cmd run typecheck` |
| Lint | `npm.cmd run lint` |
| Format | `npm.cmd run format` |
| Production build (pre-push gate) | `npm.cmd run build` |
| Dev verification helper | `.\.agents\skills\arcrails-feature-workflow\scripts\verify.cmd` |
| Pre-push verification helper | `.\.agents\skills\arcrails-feature-workflow\scripts\verify.cmd --build` |
| Add shadcn component | `.\node_modules\.bin\shadcn.cmd add <component> --yes` |

See [`workflows.md`](workflows.md) for Git/TLS setup and the full delivery process.
