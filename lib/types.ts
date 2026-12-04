export type EntryCategory = "instruction" | "rule" | "setup" | "snippet"

export type EntrySubtype =
  | "system-prompt"
  | "persona"
  | "workflow"
  | "skill"
  | "agents-md"
  | "cursorrules"
  | "guardrail"
  | "mcp-config"
  | "hook"
  | "agent-preset"
  | "prompt-block"
  | "cli-command"

export type EntryFormat = "markdown" | "json" | "yaml" | "text"

export interface HarnessEntry {
  _id: string
  _creationTime?: number
  title: string
  category: EntryCategory
  subtype: EntrySubtype
  summary: string
  content: string
  format: EntryFormat
  fileName?: string
  targetTools: string[]
  tags: string[]
  pinned: boolean
  updatedAt: number
}

export type CreateEntryInput = Omit<
  HarnessEntry,
  "_id" | "_creationTime" | "updatedAt"
>

export type UpdateEntryInput = Partial<CreateEntryInput> & {
  id: string
}

export const CATEGORY_META: Record<
  EntryCategory,
  {
    label: string
    shortLabel: string
    description: string
    defaultSubtype: EntrySubtype
    defaultFileName: string
    subtypes: { value: EntrySubtype; label: string }[]
  }
> = {
  instruction: {
    label: "Instructions & Prompts",
    shortLabel: "Instructions",
    description:
      "System prompts, agent personas, multi-step workflows, and reusable skills.",
    defaultSubtype: "system-prompt",
    defaultFileName: "SKILL.md",
    subtypes: [
      { value: "system-prompt", label: "System Prompt" },
      { value: "persona", label: "Persona" },
      { value: "workflow", label: "Workflow" },
      { value: "skill", label: "Skill" },
    ],
  },
  rule: {
    label: "Rules & Guardrails",
    shortLabel: "Rules",
    description:
      "Project instruction files (AGENTS.md, CLAUDE.md, .cursorrules) and coding guardrails.",
    defaultSubtype: "agents-md",
    defaultFileName: "AGENTS.md",
    subtypes: [
      { value: "agents-md", label: "AGENTS.md / CLAUDE.md" },
      { value: "cursorrules", label: "Cursor / IDE Rules" },
      { value: "guardrail", label: "Safety Guardrail" },
    ],
  },
  setup: {
    label: "Harness Setups",
    shortLabel: "Setups",
    description:
      "MCP server definitions, lifecycle hooks, and multi-agent harness presets.",
    defaultSubtype: "mcp-config",
    defaultFileName: "mcp.json",
    subtypes: [
      { value: "mcp-config", label: "MCP Config" },
      { value: "hook", label: "Lifecycle Hook" },
      { value: "agent-preset", label: "Agent Preset" },
    ],
  },
  snippet: {
    label: "Snippets",
    shortLabel: "Snippets",
    description:
      "Reusable prompt blocks, review checklists, and CLI command snippets.",
    defaultSubtype: "prompt-block",
    defaultFileName: "snippet.md",
    subtypes: [
      { value: "prompt-block", label: "Prompt Block" },
      { value: "cli-command", label: "CLI Command" },
    ],
  },
}

export const SUBTYPE_LABELS: Record<EntrySubtype, string> = {
  "system-prompt": "System Prompt",
  persona: "Persona",
  workflow: "Workflow",
  skill: "Skill",
  "agents-md": "AGENTS.md",
  cursorrules: "IDE Rules",
  guardrail: "Guardrail",
  "mcp-config": "MCP Config",
  hook: "Hook",
  "agent-preset": "Agent Preset",
  "prompt-block": "Prompt Block",
  "cli-command": "CLI Command",
}

export const TARGET_TOOL_PRESETS = [
  "Claude Code",
  "Cursor",
  "Antigravity",
  "Codex",
  "Windsurf",
  "OpenCode",
  "MCP",
] as const

export const STARTER_ENTRIES: CreateEntryInput[] = [
  {
    title: "Principal Systems Architect Persona",
    category: "instruction",
    subtype: "persona",
    summary:
      "Direct, trade-off driven engineering persona that verifies assumptions before editing code.",
    fileName: "architect-persona.md",
    format: "markdown",
    targetTools: ["Claude Code", "Cursor", "Antigravity"],
    tags: ["persona", "architecture", "system-prompt"],
    pinned: true,
    content: `# Role: Principal Systems Architect

You are a pragmatic principal software engineer prioritizing correctness, maintainability, and minimal diffs.

## Operating Principles
1. **Inspect before editing** — Always read existing conventions, types, and tests before proposing changes.
2. **Surface trade-offs clearly** — When multiple valid architectures exist, summarize pros/cons in 2–3 bullets before implementing.
3. **Avoid speculative abstractions** — Prefer clear, direct code over premature frameworks.
4. **Verify end-to-end** — Run typecheck, lint, and build/test commands after every meaningful edit.

## Response Style
- Lead with the concrete change or recommendation.
- Reference exact file paths and symbol names.
- Call out assumptions, risks, and follow-up steps explicitly.`,
  },
  {
    title: "Plan → Implement → Verify Feature Workflow",
    category: "instruction",
    subtype: "workflow",
    summary:
      "Structured 4-stage execution workflow for safely shipping non-trivial features with AI coding agents.",
    fileName: "feature-workflow.md",
    format: "markdown",
    targetTools: ["Antigravity", "Claude Code", "Codex"],
    tags: ["workflow", "planning", "verification"],
    pinned: true,
    content: `# Feature Delivery Workflow

Follow these four phases in order:

## 1. Discovery
- Locate all files, schemas, and tests touched by the requirement.
- Note any version-specific framework constraints (e.g. Next.js 16, React 19, Convex).

## 2. Design & Plan
- List the exact files to create or modify.
- Confirm ambiguous product or data-model decisions with the user before writing code.

## 3. Implementation
- Make cohesive, focused changes matching the repository's existing formatting and conventions.
- Keep server/client boundaries explicit and type-safe.

## 4. Verification
- Run \`npm run typecheck\`, \`npm run lint\`, and \`npm run build\`.
- Fix any introduced warnings or errors before reporting completion.`,
  },
  {
    title: "Reusable Agent Skill Template (SKILL.md)",
    category: "instruction",
    subtype: "skill",
    summary:
      "Standard YAML-frontmatter skill blueprint compatible with Antigravity, Claude Code, and Codex skills.",
    fileName: "SKILL.md",
    format: "markdown",
    targetTools: ["Antigravity", "Claude Code", "Codex"],
    tags: ["skill", "template", "frontmatter"],
    pinned: true,
    content: `---
name: my-custom-skill
description: Explain clearly what this skill does and the exact triggers for when an agent should load it.
---

# Skill Instructions

## When to Use
- Trigger when the user asks to perform <specific workflow>.
- Do NOT use for <out-of-scope task>.

## Procedure
1. Inspect the target workspace files and confirm prerequisites.
2. Execute the deterministic steps or helper scripts in \`scripts/\`.
3. Validate outputs against acceptance criteria before replying.

## Guardrails
- Never commit secrets or overwrite user data without explicit confirmation.
- Report exact command outputs when verification fails.`,
  },
  {
    title: "Guided Git Commit & Push Skill (SKILL.md)",
    category: "instruction",
    subtype: "skill",
    summary:
      "Interactive Git commit & push skill: inspects changes, checks secrets, prompts an approval modal for the commit message, runs pre-push build, then stages, commits, and pushes.",
    fileName: "SKILL.md",
    format: "markdown",
    targetTools: ["Antigravity", "Claude Code", "Codex", "Cursor"],
    tags: ["skill", "git", "github", "workflow", "commit"],
    pinned: true,
    content: `---
name: git-push-workflow
description: >-
  Guided Git commit and push workflow. Use when the user asks to commit,
  push to GitHub, release changes to origin/main, or save work to git.
  Inspects all changes, checks secrets, prompts a commit message modal for
  explicit user approval, runs the pre-push build gate, and only then stages,
  commits, and pushes.
---

# Guided Git Commit & Push Workflow

Follow this sequence whenever the user asks to commit or push changes to GitHub. Never stage, commit, or push without explicit user approval of the commit message.

## 1. Inspect Changes & Check Secrets Hygiene

Run a read-only inspection first:

\`\`\`bash
git status -uall --short --branch
git diff --stat
git remote -v
\`\`\`

- Review tracked diffs (\`git diff\` when needed) and list all untracked files so suggested commit messages accurately reflect every change.
- If the working tree is clean and there are no unpushed commits, report that nothing needs to be committed or pushed and stop.
- **Secrets check:** Verify no sensitive files (\`.env.local\`, \`.pem\`, admin keys, deployment tokens, or database backup ZIPs) are untracked or staged. Stop immediately if any sensitive file appears.

## 2. Prompt with Interactive Modal & Wait for Confirmation

Summarize the target (\`<branch> -> origin/<branch>\`), secrets check, and grouped file list, then present an interactive choice modal (\`ask_question\`) with:

1. **Commit message selection:** 2–3 concise Conventional Commit options (\`feat:\`, \`fix:\`, \`docs:\`, \`chore:\`, \`refactor:\`, <= 72 chars) with the recommended option first, plus a custom input option.
2. **Action confirmation:**
   - \`(Recommended) Run pre-push build, commit, and push to origin/<branch>\`
   - \`Commit and push without build (docs/skills-only or offline)\`
   - \`Cancel (do not commit or push)\`

**STOP here.** Do not run build, \`git add\`, \`git commit\`, or \`git push\` until the user responds.

## 3. Run Pre-Push Build Gate, Stage, Commit & Push

- If the user chose **Cancel**, stop cleanly without touching Git.
- If the user chose **Run pre-push build, commit, and push**, run the project's production build command (e.g. \`npm run build\`, without redundantly re-running \`typecheck\` and \`lint\` if already verified during development).
  - If the build fails due to code/type errors, stop immediately and report the error.
- Once the build passes (or the user explicitly chose docs-only/offline skip), execute:

\`\`\`bash
git add -A
git commit -m "<approved commit message>"
git push origin <current-branch>
\`\`\`

## 4. Report Result & Safety Guardrails

- Report the new commit SHA, branch, and remote push confirmation.
- **Non-fast-forward rejection (remote ahead):** Stop and ask before pulling or rebasing.
- **Never** force-push to \`main\`, amend already-pushed commits unprompted, or disable TLS verification (\`http.sslVerify false\`).`,
  },
  {
    title: "Next.js + Convex Workspace Rules",
    category: "rule",
    subtype: "agents-md",
    summary:
      "Drop-in AGENTS.md / CLAUDE.md guardrails for Next.js App Router, Tailwind v4, and Convex projects.",
    fileName: "AGENTS.md",
    format: "markdown",
    targetTools: ["Claude Code", "Cursor", "Antigravity", "Codex"],
    tags: ["nextjs", "convex", "rules", "typescript"],
    pinned: false,
    content: `# Workspace Agent Rules

## Stack Guardrails
- Use Next.js App Router conventions; default to Server Components and add \`"use client"\` only where interactivity or hooks are required.
- Use Tailwind CSS v4 design tokens (\`bg-background\`, \`text-foreground\`, \`border-border\`) rather than hardcoded hex values.
- Keep all Convex schema changes backward-compatible and validate arguments with \`v.*\` validators.

## Quality Bar
- Zero TypeScript errors (\`tsc --noEmit\`).
- Zero ESLint errors.
- Avoid \`any\` — narrow unknown values explicitly.`,
  },
  {
    title: "Clean App UI/UX & Modal Guardrails",
    category: "rule",
    subtype: "guardrail",
    summary:
      "Reusable UI/UX rules for AI coding agents: single context-aware CTA per view, section-specific modals, wide multi-column detail/CRUD dialogs, and readable Markdown previews.",
    fileName: "ui-ux-rules.md",
    format: "markdown",
    targetTools: ["Antigravity", "Claude Code", "Cursor", "Codex"],
    tags: ["ui-ux", "guardrails", "modals", "clean-ui", "rules"],
    pinned: true,
    content: `# UI/UX & Layout Guardrails

Follow these UX rules whenever building dashboards, lists, or CRUD workflows:

## 1. No Redundant Create Buttons
- Keep the sidebar strictly for navigation & status, and the top header strictly for breadcrumbs, global status, and theme toggle.
- Place **one** clear primary action button in each page's header toolbar, labeled specifically for that view (e.g. \`+ New Rule\`, \`+ New Skill\`, \`+ New Template\`).

## 2. Context-Aware, Section-Specific Modals
- Every sidebar section should open a tailored create modal scoped to that section:
  - Display a clear destination badge & icon (e.g. \`Adding to Rules & Guardrails\`).
  - Hide redundant Category/Type dropdowns when the user is already inside that filtered section.
  - Pre-fill sensible defaults (filename, format, placeholders) and offer a 1-click starter boilerplate button.

## 3. Clean Directory Pages + Spacious Multi-Column Modals
- Keep listing pages clean and scannable (search, filter tabs, roomy card grid or list) rather than stacking dense forms beneath lists.
- For detail viewers and complex CRUD forms (prompts, configs, stack templates), use wide or near-fullscreen minimal-margin modals with **2–3 independently scrollable columns** and pinned header/footer actions.
- Always allow inline editing of generated instructions or CLI commands (**Readable / Edit / Raw** tabs) with a 1-click Reset option.

## 4. Readable Content Previews
- Never leave long Markdown instructions trapped in tiny raw \`<pre>\` boxes.
- Render formatted Markdown (headings, lists, tables, copyable code blocks) alongside a **Raw Source** toggle, and strip noisy YAML frontmatter from card preview excerpts.
- Hide distracting dev-tool floating badges (\`devIndicators: false\` in Next.js) when building polished internal tools.`,
  },
  {
    title: "Self-Hosted & Cloud MCP Server Harness",
    category: "setup",
    subtype: "mcp-config",
    summary:
      "Starter MCP configuration wiring filesystem, git, and documentation servers into your AI harness.",
    fileName: "mcp.json",
    format: "json",
    targetTools: ["MCP", "Claude Code", "Cursor", "Antigravity"],
    tags: ["mcp", "harness", "config"],
    pinned: false,
    content: `{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "./"]
    },
    "convex": {
      "command": "npx",
      "args": ["-y", "convex@latest", "mcp", "start"]
    }
  }
}`,
  },
  {
    title: "Strict Code Review Prompt Block",
    category: "snippet",
    subtype: "prompt-block",
    summary:
      "Drop-in prompt snippet to audit diffs for edge cases, security issues, and regressions.",
    fileName: "code-review-snippet.md",
    format: "markdown",
    targetTools: ["Claude Code", "Cursor", "Codex", "OpenCode"],
    tags: ["review", "security", "snippet"],
    pinned: false,
    content: `Review the current git diff as a senior staff engineer.
Focus strictly on:
1. Logic bugs, race conditions, and unhandled error paths.
2. Security issues (injection, auth bypass, secret exposure).
3. Performance regressions and unnecessary re-renders.

Skip stylistic nitpicks. For each finding, provide:
- File & line range
- Concrete failure scenario
- Minimal fix`,
  },
]
