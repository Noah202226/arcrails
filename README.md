<p align="left">
  <img src="./public/arcrails-logo.svg" alt="ArcRails — AI Harness Vault" width="280" />
</p>

# ArcRails

**AI Harnessing, Rules & Instructions Vault** — save, organize, copy, and export system prompts, personas, workflows, skills (`SKILL.md`), project rules (`AGENTS.md`, `CLAUDE.md`, `.cursorrules`), MCP setups, and reusable snippets.

Built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, **shadcn/ui (`base-maia` / Base UI)**, and **Convex** (supporting both **Convex Cloud** and **Self-Hosted Convex**, plus an offline **Local Browser Mode** fallback).

## Quickstart

```powershell
# 1. Install dependencies
npm.cmd install

# 2. Run the Next.js dev server (works immediately in Local Mode)
npm.cmd run dev
```

### Connect Convex (Cloud or Self-Hosted)

- **Convex Cloud:** Run `npx.cmd convex dev`, link your project, then restart `npm.cmd run dev`.
- **Self-Hosted Convex (Docker / VPS):** Start `docker compose -f docker-compose.convex.yml up -d`, configure `.env.local` from [`.env.example`](.env.example), and run `npx.cmd convex dev`.
- **In-App Switcher:** Visit `/settings/convex` to test/switch endpoints or seed starter templates.

## AI Rules & Context Hub

- **[AGENTS.md](AGENTS.md)** — Lightweight AI agent router & non-negotiable guardrails (auto-loaded by Antigravity, Claude Code via `CLAUDE.md`, Codex, and Cursor).
- **[context/README.md](context/README.md)** — Modular context hub:
  - [`context/architecture.md`](context/architecture.md) — System architecture, provider tree, domain model, and file map
  - [`context/ui-guidelines.md`](context/ui-guidelines.md) — shadcn/ui (`base-maia` / Base UI), Tailwind v4, React 19 & Next.js 16 rules
  - [`context/convex-backend.md`](context/convex-backend.md) — Convex Cloud & Self-Hosted setup, accounts, and Cloud-to-VPS migration
  - [`context/workflows.md`](context/workflows.md) — Dev commands, Git conventions, and feature delivery workflow
  - [`context/features/INDEX.md`](context/features/INDEX.md) — Shipped, In Progress, and Planned features + spec template

## Scripts

```powershell
npm.cmd run dev         # Start Next.js dev server
npm.cmd run typecheck   # TypeScript type checking
npm.cmd run lint        # ESLint
npm.cmd run build       # Production build
```
