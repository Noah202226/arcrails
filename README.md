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

## Documentation

- **[docs/AI_SETUP.md](docs/AI_SETUP.md)** — Full architecture map, Base UI / React 19 gotchas, Convex Cloud & Self-Hosted setup, multi-account CLI switching, and Cloud-to-VPS data migration guide.
- **[AGENTS.md](AGENTS.md)** — Concise AI agent bootstrap guide (auto-loaded by Antigravity, Claude Code via `CLAUDE.md`, Codex, and Cursor).

## Scripts

```powershell
npm.cmd run dev         # Start Next.js dev server
npm.cmd run typecheck   # TypeScript type checking
npm.cmd run lint        # ESLint
npm.cmd run build       # Production build
```
