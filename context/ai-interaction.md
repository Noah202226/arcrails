# AI Interaction Protocol

How every AI agent (Antigravity, Claude Code, Codex, Cursor, Windsurf, OpenCode) must work in this repository.

Timestamp format everywhere: `MM-DD-YYYY hh:mm AM/PM` (e.g. `12-04-2026 02:16 PM`). Use the real local system time - never guess.

---

## 1. Before Any Task

1. Read [`AGENTS.md`](../AGENTS.md) (router + top guardrails).
2. Read [`current-feature.md`](current-feature.md). If `Status` is not `Idle`, **resume from its "Next Step"** - do not restart completed checklist items. Log `<timestamp> - Resumed by <agent>` in its Session Log.
3. Read only the `context/*.md` files the routing table points to for this task, plus [`ai-rules.md`](ai-rules.md).

## 2. Clarify & Plan

- If requirements, UX, or data-model decisions are ambiguous, **ask the user before coding**.
- For non-trivial or multi-file work, propose a plan and wait for approval.
- Trivial fixes (typos, one-liners) can skip scoping but must still respect guardrails.

## 3. Scope a Feature

1. Copy [`features/_template.md`](features/_template.md) → `features/<feature-slug>.md` and set **Created** to the current timestamp.
2. Add a row under **In Progress** in [`features/INDEX.md`](features/INDEX.md) with **Created** and **Started** timestamps, and append a Change Log line.
3. Fill [`current-feature.md`](current-feature.md): Status `In Progress`, goal, checklist (from the spec's Task Breakdown), Next Step, relevant context.

## 4. While Working (checkpoint rules)

Update `current-feature.md` (and **Last Updated**) when you:
- start the task,
- finish any checklist item,
- are about to run a long command (build, install, migration),
- hit a blocker, or
- are about to stop / sense you may run out of quota.

**Next Step** must be precise enough for a brand-new agent with zero chat history to continue.

## 5. Verify

- After code edits: `npm.cmd run typecheck` and `npm.cmd run lint` (0 errors, 0 warnings).
- Before commit/push/deploy: `npm.cmd run build`.
- Confirm behavior in the UI when UI changed; run `npx.cmd convex dev` when backend files changed.

## 6. Finish

1. Set the spec's `Status: Shipped` and **Implemented** timestamp; check off acceptance criteria.
2. Move the row from **In Progress** to **Shipped** in `features/INDEX.md` with the **Implemented** timestamp; append a Change Log line.
3. Update affected `context/*.md` files (architecture, ui-guidelines, convex-backend, tech-stack, workflows).
4. Reset `current-feature.md` to `Status: Idle` (keep the template structure).

## 7. Communication & Git

- Be concise; link files you changed; never claim success without verification output.
- Never commit or push without explicit user approval of the commit message - use [`arcrails-git-push`](../.agents/skills/arcrails-git-push/SKILL.md).
- For full feature delivery, follow [`arcrails-feature-workflow`](../.agents/skills/arcrails-feature-workflow/SKILL.md).
