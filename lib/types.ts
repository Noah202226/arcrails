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

export type FlowchartPhase = "input" | "action" | "check" | "output"

export interface FlowchartStep {
  title: string
  detail?: string
  phase?: FlowchartPhase
}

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
  beforeSetup?: string
  afterSetup?: string
  flowchartSteps?: FlowchartStep[]
  flowchartMermaid?: string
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
    beforeSetup: `- Agent jumps straight into editing files without checking existing conventions
- Introduces speculative abstractions or inconsistent patterns
- Reports completion without running typecheck or tests`,
    afterSetup: `- Reads existing types, conventions, and tests before proposing edits
- Summarizes trade-offs in 2–3 concise bullets when multiple options exist
- Ships minimal, verified diffs backed by typecheck, lint, and build`,
    flowchartSteps: [
      {
        title: "Inspect Codebase",
        detail: "Read existing conventions, types, and tests before touching code",
        phase: "input",
      },
      {
        title: "Weigh Trade-offs",
        detail: "Compare architectural options in 2–3 concise bullets",
        phase: "action",
      },
      {
        title: "Ship Minimal Diff",
        detail: "Implement direct, maintainable code without speculative abstractions",
        phase: "action",
      },
      {
        title: "Verify End-to-End",
        detail: "Run typecheck, lint, and build; cite exact files & assumptions",
        phase: "check",
      },
    ],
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
    beforeSetup: `- Ad-hoc prompts lead to half-finished features and surprise regressions
- Version-specific framework rules (Next.js 16, React 19) get overlooked
- Ambiguous requirements are guessed instead of clarified upfront`,
    afterSetup: `- Every non-trivial feature follows a repeatable 4-phase delivery loop
- Touched files, schemas, and framework constraints are mapped before coding
- Zero lint/typecheck errors before reporting completion`,
    flowchartSteps: [
      {
        title: "1. Discovery",
        detail: "Locate touched files, schemas, tests, and framework constraints",
        phase: "input",
      },
      {
        title: "2. Design & Plan",
        detail: "List exact file changes and confirm ambiguous product decisions",
        phase: "action",
      },
      {
        title: "3. Implementation",
        detail: "Write cohesive, type-safe changes matching repo conventions",
        phase: "action",
      },
      {
        title: "4. Verification",
        detail: "Run typecheck, lint, and build; fix all warnings before finishing",
        phase: "check",
      },
    ],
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
    beforeSetup: `\`\`\`text
project/
└── (no reusable agent skill folders; prompts pasted manually each chat)
\`\`\``,
    afterSetup: `\`\`\`text
project/
└── .agents/skills/my-custom-skill/
    ├── SKILL.md       # YAML frontmatter triggers + step-by-step runbook
    └── scripts/       # Optional deterministic helper scripts
\`\`\``,
    flowchartSteps: [
      {
        title: "Trigger Match",
        detail: "Agent reads YAML frontmatter description and loads SKILL.md on demand",
        phase: "input",
      },
      {
        title: "Check Prerequisites",
        detail: "Inspect target workspace files and confirm required inputs",
        phase: "input",
      },
      {
        title: "Run Procedure",
        detail: "Execute deterministic steps or helper scripts safely",
        phase: "action",
      },
      {
        title: "Validate Output",
        detail: "Verify acceptance criteria and report exact outputs",
        phase: "output",
      },
    ],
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
    beforeSetup: `- Easy to accidentally commit \`.env.local\`, keys, or broken builds
- Vague commit messages like \`update\` or \`fix stuff\`
- Agents run \`git push\` without confirming the message or target branch`,
    afterSetup: `- Every push runs a read-only diff + secrets audit first
- Interactive modal lets you pick or customize a Conventional Commit message
- Pre-push build gate verifies the code before staging, committing, and pushing`,
    flowchartSteps: [
      {
        title: "Inspect & Secrets Audit",
        detail: "Run git status/diff and verify no .env, keys, or tokens are exposed",
        phase: "input",
      },
      {
        title: "Approve Commit Modal",
        detail: "Choose Conventional Commit message and confirm build/push action",
        phase: "check",
      },
      {
        title: "Pre-Push Build Gate",
        detail: "Run production build; stop immediately if code or type errors occur",
        phase: "check",
      },
      {
        title: "Stage, Commit & Push",
        detail: "Run git add -A, git commit, git push and report commit SHA",
        phase: "output",
      },
    ],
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
    title: "Frontend Design (Anthropic) Skill (SKILL.md)",
    category: "instruction",
    subtype: "skill",
    summary:
      "Guidance for distinctive, intentional visual design when building or reshaping UI — replaces generic SaaS defaults with deliberate palette, typography, layout, and copywriting.",
    fileName: "SKILL.md",
    format: "markdown",
    targetTools: ["Antigravity", "Claude Code", "Cursor", "Codex"],
    tags: ["skill", "frontend-design", "ui-design", "typography", "anthropic"],
    pinned: true,
    beforeSetup: `- Interfaces default to generic SaaS cards, uniform radii, and recycled gray/indigo palettes
- AI UI tells creep in: ALL-CAPS tracked labels, middle-dot metadata strings, trailing \`→\` arrows
- Design choices feel detached from the product's actual subject matter`,
    afterSetup: `- Two-pass design workflow: named hex palette + deliberate font pairing + ASCII wireframe + self-critique
- Boldness spent in one memorable architectural detail while surrounding chrome stays quiet
- Clean, active-voice, sentence-case microcopy grounded in the real product`,
    flowchartSteps: [
      {
        title: "Ground in Subject Matter",
        detail: "Identify the product's real domain, audience, and visual materials before choosing colors or fonts",
        phase: "input",
      },
      {
        title: "Pass 1: Token System & Wireframe",
        detail: "Define 4–6 named hex colors, deliberate typography roles, and an ASCII layout concept",
        phase: "action",
      },
      {
        title: "Pass 2: Critique Against AI Tells",
        detail: "Audit and cut generic defaults (all-caps labels, middle-dot soup, uniform SaaS cards, filler copy)",
        phase: "check",
      },
      {
        title: "Build with Restraint & Verify",
        detail: "Implement cohesive theme tokens, crisp hierarchy, and verify light/dark contrast & responsiveness",
        phase: "output",
      },
    ],
    flowchartMermaid: `flowchart LR
  A["Ground in Product Subject"] --> B["Pass 1: Palette, Type & Wireframe"]
  B --> C{"Reads like a<br/>generic default?"}
  C -->|Yes: Revise| B
  C -->|No: Distinctive| D["Build UI with Restraint"]
  D --> E(["Verify Light/Dark & Copy"])`,
    content: `---
name: frontend-design
description: >-
  Guidance for distinctive, intentional visual design when building new UI or
  reshaping an existing one. Helps with aesthetic direction, typography, and
  making choices that don't read as templated defaults.
---

# Frontend Design (Anthropic)

Source: https://github.com/anthropics/skills/tree/main/skills/frontend-design  
Antigravity install guide: https://files.antigravityskills.org/install/frontend-design.md

## Install into Any Project (\`.agents/skills/frontend-design/\`)
\`\`\`powershell
git clone --depth 1 https://github.com/anthropics/skills "$env:TEMP\\anthropic-skills"
New-Item -ItemType Directory -Force ".agents\\skills" | Out-Null
Copy-Item -Recurse -Force "$env:TEMP\\anthropic-skills\\skills\\frontend-design" ".agents\\skills\\frontend-design"
Remove-Item -Recurse -Force "$env:TEMP\\anthropic-skills"
\`\`\`

## Core Workflow
1. **Ground in the subject matter:** Derive color, typography, and layout choices from the product's real domain and brand assets rather than generic templates.
2. **Pass 1 — Compact design plan:** Specify 4–6 named hex colors, 1–2 deliberate typefaces with clear roles, left/center alignment guidance, and an ASCII layout wireframe.
3. **Pass 2 — Self-critique before coding:** Strip common AI tells (all-caps tracked eyebrow labels, middle-dot metadata strings, trailing \`→\` suffixes, identical rounded SaaS cards, decorative hover animations).
4. **Spend boldness in one place:** Let one signature detail carry the identity while keeping everything around it calm, accessible, and legible (< 80ch prose line length, active-voice sentence-case copy).`,
  },
  {
    title: "UI/UX Pro Max Design Intelligence Skill (SKILL.md)",
    category: "instruction",
    subtype: "skill",
    summary:
      "Searchable offline Python 3 UI/UX database (79 styles, 192 palettes, 74 font pairings, 119 UX guidelines, 22 stacks) with 6 companion skills organized in companions/.",
    fileName: "SKILL.md",
    format: "markdown",
    targetTools: ["Antigravity", "Claude Code", "Cursor", "Codex"],
    tags: ["skill", "ui-ux", "design-system", "layout", "accessibility", "python"],
    pinned: true,
    beforeSetup: `- Guessing spacing scales, responsive grid rules, and WCAG accessibility criteria from memory
- Inconsistent layout density across dashboards, landing pages, and modals`,
    afterSetup: `\`\`\`text
.agents/
├── skills.json
└── skills/
    └── ui-ux-pro-max/
        ├── SKILL.md
        ├── scripts/search.py    # Offline Python 3 design intelligence CLI
        └── companions/          # banner-design, brand, design, design-system, slides, ui-styling
\`\`\``,
    flowchartSteps: [
      {
        title: "Analyze Product & Stack",
        detail: "Identify product type, audience, target platform, and detected framework stack",
        phase: "input",
      },
      {
        title: "Run --design-system",
        detail: "Query scripts/search.py with optional --variance, --motion, and --density dials",
        phase: "action",
      },
      {
        title: "Run --domain & --stack",
        detail: "Fetch targeted UX/accessibility outcomes (--domain ux) and Tailwind/Next.js stack rules",
        phase: "check",
      },
      {
        title: "Implement & Verify Layout",
        detail: "Apply @container grids, responsive spacing, keyboard focus, and contrast checks",
        phase: "output",
      },
    ],
    flowchartMermaid: `flowchart LR
  A["Analyze Product & Stack"] --> B["py search.py --design-system"]
  B --> C["Query --domain ux & --stack"]
  C --> D{"Match verified?"}
  D -->|No: Narrow query| C
  D -->|Yes| E["Apply Layout & UX Rules"]
  E --> F(["Verify Accessibility & Build"])`,
    content: `---
name: ui-ux-pro-max
description: >-
  UI/UX design intelligence for web, mobile, and desktop. Searchable offline
  Python 3 database of styles, product palettes, font pairings, UX guidelines,
  icons, charts, and stack-specific layout rules.
---

# UI/UX Pro Max

Source: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill  
Antigravity install guide: https://files.antigravityskills.org/install/ui-ux-pro-max.md

## Install & Organize into Any Project
\`\`\`powershell
npm.cmd install -g ui-ux-pro-max-cli
uipro.cmd init --ai antigravity
\`\`\`

Keep \`.agents/skills/\` tidy by moving the 6 companion folders (\`banner-design\`, \`brand\`, \`design\`, \`design-system\`, \`slides\`, \`ui-styling\`) into \`.agents/skills/ui-ux-pro-max/companions/\` and registering them in \`.agents/skills.json\`:
\`\`\`json
{
  "entries": [
    { "path": ".agents/skills/ui-ux-pro-max/companions" }
  ]
}
\`\`\`

## Quick Search Commands (Windows \`py\` Launcher)
\`\`\`powershell
# Generate a design system with density/variance dials
py .agents/skills/ui-ux-pro-max/scripts/search.py "developer workspace dashboard" --design-system --density 7 --variance 5 -p "MyApp"

# Targeted UX & stack queries
py .agents/skills/ui-ux-pro-max/scripts/search.py "dashboard sidebar layout hierarchy" --domain ux -n 5
py .agents/skills/ui-ux-pro-max/scripts/search.py "layout responsive grid" --stack html-tailwind -n 5
\`\`\`

## Notes
- Requires Python 3 (standard library only, offline). On Windows use \`py\` if \`python\` opens the Microsoft Store alias.
- Add \`.agents/**\` to \`eslint.config.mjs\` \`globalIgnores\` so third-party companion \`.cjs\` scripts don't trigger app lint errors.`,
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
    beforeSetup: `- Agents default to outdated Next.js patterns or hardcoded hex colors
- Convex schema edits risk breaking existing documents
- Loose \`any\` types slip into components and mutations`,
    afterSetup: `\`\`\`text
project/
├── AGENTS.md    # Drop-in Next.js + Tailwind v4 + Convex rules
└── CLAUDE.md    # Points directly to @AGENTS.md
\`\`\`
- Every session enforces Server Components, design tokens, and strict validators`,
    flowchartSteps: [
      {
        title: "Load AGENTS.md",
        detail: "Agent reads workspace guardrails automatically at session start",
        phase: "input",
      },
      {
        title: "Enforce Stack Rules",
        detail: "Use App Router, Tailwind v4 tokens, and backward-compatible Convex v.* validators",
        phase: "action",
      },
      {
        title: "Quality Gate",
        detail: "Pass tsc --noEmit and ESLint with zero errors and no untyped any",
        phase: "check",
      },
    ],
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
    beforeSetup: `- Duplicate "+ New" buttons cluttered across sidebar, header, and toolbar
- Long Markdown instructions cramped inside tiny raw \`<pre>\` boxes
- Dense CRUD forms stacked awkwardly beneath directory lists`,
    afterSetup: `- One context-aware primary CTA per page header toolbar
- Section-specific create modals with pre-filled defaults & destination badges
- Wide 2–3 column detail modals with Readable / Raw toggles`,
    flowchartSteps: [
      {
        title: "Audit Layout Chrome",
        detail: "Keep sidebar for nav, header for status/theme, toolbar for single primary CTA",
        phase: "input",
      },
      {
        title: "Scope Modals",
        detail: "Tailor create/edit dialogs to the active section and hide redundant pickers",
        phase: "action",
      },
      {
        title: "Polish Previews",
        detail: "Render formatted Markdown with Raw toggle and strip frontmatter from excerpts",
        phase: "output",
      },
    ],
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
    beforeSetup: `- AI agent cannot query Convex tables or browse project files via MCP
- Manual copy-pasting of schema and database state into chat`,
    afterSetup: `- Drop \`mcp.json\` into your IDE/CLI harness config
- Agent gains live Filesystem and Convex MCP tools automatically`,
    flowchartSteps: [
      {
        title: "Add mcp.json",
        detail: "Save MCP server definitions into your AI tool configuration",
        phase: "input",
      },
      {
        title: "Boot MCP Servers",
        detail: "Launch filesystem and Convex MCP servers via npx on demand",
        phase: "action",
      },
      {
        title: "Live Tool Access",
        detail: "Agent inspects files and Convex backend state directly during tasks",
        phase: "output",
      },
    ],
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
    beforeSetup: `- Code reviews get bogged down in formatting nitpicks
- Subtle race conditions, unhandled errors, or secret leaks get missed`,
    afterSetup: `- Focused staff-engineer diff audit highlighting real bugs & security risks
- Actionable output with exact file/line ranges, failure scenario, and minimal fix`,
    flowchartSteps: [
      {
        title: "Feed Git Diff",
        detail: "Paste or attach the current PR / staged diff with this snippet",
        phase: "input",
      },
      {
        title: "Audit Critical Paths",
        detail: "Scan for logic bugs, race conditions, security flaws, and perf regressions",
        phase: "check",
      },
      {
        title: "Actionable Report",
        detail: "Output file/line ranges, concrete failure scenarios, and minimal fixes",
        phase: "output",
      },
    ],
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
