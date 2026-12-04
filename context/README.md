# ArcRails Context Hub

This folder is the **single source of truth** for how ArcRails is structured, styled, wired to Convex, developed, and extended. [AGENTS.md](../AGENTS.md) acts as the lightweight router that directs AI agents (Antigravity, Claude Code via `CLAUDE.md`, Codex, Cursor) to the specific file needed for a task.

## Directory Map

```text
context/
├── README.md              # This map & maintenance rules
├── current-feature.md     # Live resume tracker for the active feature (read first!)
├── ai-interaction.md      # Agent protocol: plan, checkpoint, verify, finish
├── ai-rules.md            # Guardrails, coding conventions, Do/Don't, secrets
├── tech-stack.md          # Exact dependency versions & commands
├── architecture.md        # App overview, HarnessEntry model, provider tree & file map
├── ui-guidelines.md       # shadcn/ui (base-maia / Base UI), Tailwind v4, React 19 & Next.js 16 rules
├── convex-backend.md      # Schema, dual-mode provider, Cloud & Self-Hosted setup, accounts, VPS migration
├── workflows.md           # Dev commands, Git/TLS setup, verification suite & feature delivery process
└── features/
    ├── INDEX.md           # Shipped, In Progress, and Planned features/changes
    └── _template.md       # Copyable 1-page spec template for scoping new features
```

## When to Read What

| Working on... | Open |
| --- | --- |
| Starting any session / resuming interrupted work | [`current-feature.md`](current-feature.md) |
| How to plan, checkpoint, verify, and finish a task | [`ai-interaction.md`](ai-interaction.md) |
| Guardrails, conventions, Do/Don't | [`ai-rules.md`](ai-rules.md) |
| Dependency versions or commands | [`tech-stack.md`](tech-stack.md) |
| Routes, providers, state flow, or `HarnessEntry` fields | [`architecture.md`](architecture.md) |
| Components, layouts, forms, shadcn/ui, React 19, or Next.js 16 | [`ui-guidelines.md`](ui-guidelines.md) |
| Convex tables, queries/mutations, Cloud/Self-Hosted, accounts, or VPS migration | [`convex-backend.md`](convex-backend.md) |
| Commands, verification, Git workflow, or doc upkeep | [`workflows.md`](workflows.md) |
| Planning, tracking, or building a new feature or major change | [`features/INDEX.md`](features/INDEX.md) |

## Maintenance Rules

1. **Keep files focused** — Add details to the matching topic file instead of bloating `AGENTS.md`.
2. **Update alongside code** — When adding a feature, route, Convex table/index, or guardrail, update the matching `context/` file and `context/features/INDEX.md` in the same change.
3. **Timestamp features** — Record **Created** / **Implemented** in `features/INDEX.md` using `MM-DD-YYYY hh:mm AM/PM`, and append a Change Log line.
4. **Checkpoint progress** — Keep `current-feature.md` updated during work so any agent can resume; reset to `Idle` on ship.
5. **Never commit secrets** — Keep all deployment slugs, tokens, and admin keys as generic placeholders.

## Project-Scoped Agent Skills

Reusable multi-step procedures live under `.agents/skills/` (auto-discovered by Antigravity via progressive disclosure and linked from `AGENTS.md`):

- [`arcrails-feature-workflow`](../.agents/skills/arcrails-feature-workflow/SKILL.md) — End-to-end feature scoping, guardrail checks, verification (`scripts/verify.cmd`), and context sync.
- [`arcrails-git-push`](../.agents/skills/arcrails-git-push/SKILL.md) — Guided Git workflow: inspect changes, run pre-push build gate, propose commit message for approval, then `git add -A`, `git commit`, and `git push`.
