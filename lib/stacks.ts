import type { EntryCategory, EntrySubtype, HarnessEntry } from "@/lib/types"

export type StackLayerId = "frontend" | "backend" | "auth" | "infra"

export interface StackOption {
  id: string
  label: string
  layer: StackLayerId
  note: string
}

export interface StackLayer {
  id: StackLayerId
  title: string
  description: string
  options: StackOption[]
}

export type PromptStyle = "bootstrap" | "concise" | "agents-md"

export interface StackTemplateConfig {
  version: 1
  badge?: string
  name: string
  description: string
  selectedIds: string[]
  customItems: string[]
  promptStyle: PromptStyle
  defaultGoal: string
  extraConstraints: string
  targetTools: string[]
  setupCommands?: string
  customContent?: string
}

export interface BuiltinStackTemplate extends StackTemplateConfig {
  id: string
  badge: string
}

export const STACK_TEMPLATE_TAG = "stack-template"
export const STACK_PROMPT_TAG = "stack-prompt"

export const STACK_LAYERS: StackLayer[] = [
  {
    id: "frontend",
    title: "Frontend & UI",
    description: "Framework, language, styling, and component primitives.",
    options: [
      {
        id: "nextjs",
        label: "Next.js (App Router)",
        layer: "frontend",
        note: "App Router with Server Components by default",
      },
      {
        id: "react-vite",
        label: "React + Vite",
        layer: "frontend",
        note: "Fast SPA setup with Vite bundler",
      },
      {
        id: "astro",
        label: "Astro",
        layer: "frontend",
        note: "Content-focused islands architecture",
      },
      {
        id: "typescript",
        label: "TypeScript (Strict)",
        layer: "frontend",
        note: "Strict mode with zero implicit any",
      },
      {
        id: "tailwind-v4",
        label: "Tailwind CSS v4",
        layer: "frontend",
        note: "Semantic design tokens and CSS variables",
      },
      {
        id: "shadcn-baseui",
        label: "shadcn/ui (Base UI)",
        layer: "frontend",
        note: "Accessible primitives via @base-ui/react using render prop",
      },
      {
        id: "shadcn-radix",
        label: "shadcn/ui (Radix)",
        layer: "frontend",
        note: "Accessible primitives via Radix UI",
      },
      {
        id: "tanstack-query",
        label: "TanStack Query",
        layer: "frontend",
        note: "Client caching and async server state",
      },
      {
        id: "hide-dev-indicators",
        label: "Hide Next.js Dev Indicators",
        layer: "frontend",
        note: "Set devIndicators: false in next.config.ts to hide the bottom-left N badge",
      },
    ],
  },
  {
    id: "backend",
    title: "Backend & Database",
    description:
      "Realtime cloud, relational, offline/local-first databases, ORMs, and API layers.",
    options: [
      {
        id: "convex-cloud",
        label: "Convex Cloud",
        layer: "backend",
        note: "Managed realtime backend with typed schema & functions",
      },
      {
        id: "convex-self-hosted",
        label: "Convex Self-Hosted",
        layer: "backend",
        note: "Docker/VPS self-hosted Convex backend & dashboard",
      },
      {
        id: "supabase",
        label: "Supabase",
        layer: "backend",
        note: "Postgres database, storage, and Row Level Security",
      },
      {
        id: "prisma-postgres",
        label: "Prisma + PostgreSQL",
        layer: "backend",
        note: "Type-safe Prisma schema and migrations on Postgres",
      },
      {
        id: "drizzle-postgres",
        label: "Drizzle + PostgreSQL",
        layer: "backend",
        note: "Lightweight SQL-first TypeScript ORM",
      },
      {
        id: "sqlite-turso",
        label: "SQLite / Turso",
        layer: "backend",
        note: "Edge-friendly libSQL database",
      },
      {
        id: "indexeddb-dexie",
        label: "IndexedDB (Dexie.js)",
        layer: "backend",
        note: "Offline-first browser DB with typed tables & reactive useLiveQuery hooks",
      },
      {
        id: "sqlite-local",
        label: "Local SQLite (File DB)",
        layer: "backend",
        note: "Embedded local .db file via better-sqlite3 with zero external DB server",
      },
      {
        id: "pglite-offline",
        label: "PGlite (Offline Postgres)",
        layer: "backend",
        note: "In-browser / embedded WASM PostgreSQL persisted to IndexedDB",
      },
      {
        id: "powersync-offline",
        label: "PowerSync (Offline Sync)",
        layer: "backend",
        note: "Local SQLite storage with automatic online background sync",
      },
      {
        id: "browser-localstorage",
        label: "LocalStorage (Offline Mode)",
        layer: "backend",
        note: "Zero-dependency client storage with portable JSON export/import",
      },
      {
        id: "hono-api",
        label: "Hono API",
        layer: "backend",
        note: "Fast edge-compatible typed HTTP router",
      },
    ],
  },
  {
    id: "auth",
    title: "Auth & Payments",
    description: "Identity, sessions, roles, and billing integrations.",
    options: [
      {
        id: "convex-auth",
        label: "Convex Auth",
        layer: "auth",
        note: "Built-in authentication directly inside Convex",
      },
      {
        id: "clerk",
        label: "Clerk",
        layer: "auth",
        note: "Hosted auth UI, organizations, and webhooks",
      },
      {
        id: "better-auth",
        label: "Better Auth",
        layer: "auth",
        note: "Self-hosted TypeScript authentication framework",
      },
      {
        id: "stripe",
        label: "Stripe",
        layer: "auth",
        note: "Subscriptions, checkout, and webhook sync",
      },
      {
        id: "lemonsqueezy",
        label: "Lemon Squeezy",
        layer: "auth",
        note: "Merchant-of-record billing and licensing",
      },
    ],
  },
  {
    id: "infra",
    title: "Infra & AI Harness",
    description: "Hosting, containers, CI, and AI agent scaffolding.",
    options: [
      {
        id: "vercel",
        label: "Vercel",
        layer: "infra",
        note: "Zero-config previews and production deployments",
      },
      {
        id: "docker-vps",
        label: "Docker / VPS",
        layer: "infra",
        note: "Containerized self-hosted deployment with Compose",
      },
      {
        id: "cloudflare",
        label: "Cloudflare Workers",
        layer: "infra",
        note: "Global edge compute and R2/KV storage",
      },
      {
        id: "agents-md",
        label: "AGENTS.md & CLAUDE.md",
        layer: "infra",
        note: "Root AI agent rules and non-negotiable guardrails",
      },
      {
        id: "context-hub",
        label: "Modular context/ Hub",
        layer: "infra",
        note: "Progressive-disclosure architecture, UI, and workflow docs",
      },
      {
        id: "agent-skills",
        label: "Workspace Skills (.agents/skills/)",
        layer: "infra",
        note: "Project-scoped SKILL.md workflows and verification scripts",
      },
      {
        id: "mcp-config",
        label: "MCP Server Config",
        layer: "infra",
        note: "Model Context Protocol servers for local/tool access",
      },
    ],
  },
]

export const BUILTIN_STACK_TEMPLATES: BuiltinStackTemplate[] = [
  {
    id: "arcrails-default",
    version: 1,
    badge: "Full-Stack Realtime",
    name: "ArcRails Vault Stack",
    description:
      "Next.js + Tailwind v4 + shadcn Base UI + Convex Cloud + full AI harness.",
    selectedIds: [
      "nextjs",
      "typescript",
      "tailwind-v4",
      "shadcn-baseui",
      "hide-dev-indicators",
      "convex-cloud",
      "vercel",
      "agents-md",
      "context-hub",
      "agent-skills",
    ],
    customItems: [],
    promptStyle: "bootstrap",
    defaultGoal:
      "Build a fast, realtime workspace web app with clean dark/light UI, Convex sync, and modular AI agent guardrails.",
    extraConstraints:
      "Support Local Browser Mode fallback when NEXT_PUBLIC_CONVEX_URL is not configured yet.",
    targetTools: ["Antigravity", "Claude Code", "Cursor"],
  },
  {
    id: "self-hosted-saas",
    version: 1,
    badge: "Self-Hosted VPS",
    name: "Self-Hosted VPS SaaS",
    description:
      "Next.js + Convex Self-Hosted + Better Auth + Stripe + Docker Compose.",
    selectedIds: [
      "nextjs",
      "typescript",
      "tailwind-v4",
      "shadcn-baseui",
      "convex-self-hosted",
      "better-auth",
      "stripe",
      "docker-vps",
      "agents-md",
    ],
    customItems: ["Caddy Reverse Proxy"],
    promptStyle: "bootstrap",
    defaultGoal:
      "Build a self-hostable SaaS app deployable on a single VPS with Docker Compose, auth, and Stripe billing.",
    extraConstraints:
      "Include docker-compose.yml, .env.example, and clear backup/restore commands.",
    targetTools: ["Antigravity", "Claude Code", "Codex"],
  },
  {
    id: "supabase-saas",
    version: 1,
    badge: "Postgres SaaS",
    name: "Supabase + Clerk SaaS",
    description:
      "Next.js + Supabase + Drizzle + Clerk Auth + Stripe + Vercel.",
    selectedIds: [
      "nextjs",
      "typescript",
      "tailwind-v4",
      "shadcn-radix",
      "supabase",
      "drizzle-postgres",
      "clerk",
      "stripe",
      "vercel",
      "agents-md",
    ],
    customItems: ["Resend"],
    promptStyle: "bootstrap",
    defaultGoal:
      "Build a multi-tenant SaaS application with Postgres RLS, Drizzle migrations, Clerk organizations, and Stripe subscriptions.",
    extraConstraints:
      "Validate all webhook signatures and enforce tenant isolation on every query.",
    targetTools: ["Claude Code", "Cursor", "Antigravity"],
  },
  {
    id: "internal-admin",
    version: 1,
    badge: "Back-Office",
    name: "Internal Admin Dashboard",
    description:
      "Next.js + shadcn Base UI + Prisma/Postgres + Better Auth + Docker.",
    selectedIds: [
      "nextjs",
      "typescript",
      "tailwind-v4",
      "shadcn-baseui",
      "prisma-postgres",
      "better-auth",
      "docker-vps",
      "agents-md",
      "context-hub",
    ],
    customItems: ["TanStack Table", "Zod"],
    promptStyle: "bootstrap",
    defaultGoal:
      "Build a role-based internal operations and reporting dashboard with audit logs, data tables, and CSV export.",
    extraConstraints:
      "Enforce RBAC checks on both Server Actions/API routes and UI navigation.",
    targetTools: ["Antigravity", "Claude Code", "Cursor"],
  },
  {
    id: "ai-agent-workspace",
    version: 1,
    badge: "AI Harness",
    name: "AI Agent & MCP Workspace",
    description:
      "Next.js + Convex Cloud + AGENTS.md + context/ Hub + Skills + MCP.",
    selectedIds: [
      "nextjs",
      "typescript",
      "tailwind-v4",
      "shadcn-baseui",
      "convex-cloud",
      "convex-auth",
      "vercel",
      "agents-md",
      "context-hub",
      "agent-skills",
      "mcp-config",
    ],
    customItems: ["Vercel AI SDK"],
    promptStyle: "bootstrap",
    defaultGoal:
      "Build an AI-assisted workspace with streaming responses, tool calling, MCP integration, and structured agent skills.",
    extraConstraints:
      "Keep all model keys server-side only and log tool calls cleanly.",
    targetTools: ["Antigravity", "Claude Code", "Codex", "MCP"],
  },
  {
    id: "vite-spa-hono",
    version: 1,
    badge: "Fast SPA + API",
    name: "React Vite + Hono API",
    description:
      "React + Vite + Tailwind v4 + TanStack Query + Hono + SQLite/Turso.",
    selectedIds: [
      "react-vite",
      "typescript",
      "tailwind-v4",
      "shadcn-baseui",
      "tanstack-query",
      "hono-api",
      "sqlite-turso",
      "cloudflare",
      "agents-md",
    ],
    customItems: ["React Router"],
    promptStyle: "bootstrap",
    defaultGoal:
      "Build a snappy client-rendered SPA backed by a typed Hono edge API and Turso/libSQL database.",
    extraConstraints:
      "Share end-to-end request/response types between Hono routes and TanStack Query hooks.",
    targetTools: ["Cursor", "Claude Code", "Antigravity"],
  },
  {
    id: "micro-saas-edge",
    version: 1,
    badge: "Micro-SaaS",
    name: "Lean Edge Micro-SaaS",
    description:
      "Next.js + Drizzle + Turso + Clerk + Lemon Squeezy + Vercel.",
    selectedIds: [
      "nextjs",
      "typescript",
      "tailwind-v4",
      "shadcn-baseui",
      "drizzle-postgres",
      "sqlite-turso",
      "clerk",
      "lemonsqueezy",
      "vercel",
      "agents-md",
    ],
    customItems: ["PostHog"],
    promptStyle: "concise",
    defaultGoal:
      "Ship a lean, low-cost micro-SaaS quickly with hosted auth, merchant-of-record billing, and edge database.",
    extraConstraints:
      "Prioritize minimal dependencies and fast time-to-first-deploy.",
    targetTools: ["Antigravity", "Cursor", "Claude Code"],
  },
  {
    id: "content-edge",
    version: 1,
    badge: "Static / Docs",
    name: "Fast Edge Site & Docs",
    description:
      "Astro + TypeScript + Tailwind CSS v4 + Cloudflare Workers + AGENTS.md.",
    selectedIds: [
      "astro",
      "typescript",
      "tailwind-v4",
      "cloudflare",
      "agents-md",
    ],
    customItems: ["MDX"],
    promptStyle: "concise",
    defaultGoal:
      "Build an ultra-fast marketing site and MDX documentation hub with zero unnecessary client JavaScript.",
    extraConstraints:
      "Target 100 Lighthouse performance and SEO scores with clean OpenGraph metadata.",
    targetTools: ["Antigravity", "Cursor", "Claude Code"],
  },
  {
    id: "offline-first-local",
    version: 1,
    badge: "Offline-First",
    name: "Offline-First Local App",
    description:
      "Next.js + Tailwind v4 + shadcn Base UI + IndexedDB (Dexie.js) with zero cloud setup.",
    selectedIds: [
      "nextjs",
      "typescript",
      "tailwind-v4",
      "shadcn-baseui",
      "hide-dev-indicators",
      "indexeddb-dexie",
      "agents-md",
      "context-hub",
    ],
    customItems: [],
    promptStyle: "bootstrap",
    defaultGoal:
      "Build a fast, 100% offline-capable local-first web app backed by IndexedDB (Dexie.js) with portable JSON backup and restore.",
    extraConstraints:
      "Must work completely offline with zero cloud env vars, hydration-safe client DB hooks, and 1-click JSON export/import.",
    targetTools: ["Antigravity", "Claude Code", "Cursor"],
  },
]

export const PROMPT_STYLE_META: Record<
  PromptStyle,
  {
    label: string
    description: string
    category: EntryCategory
    subtype: EntrySubtype
    fileName: string
  }
> = {
  bootstrap: {
    label: "Full Bootstrap Prompt",
    description:
      "Detailed prompt instructing an AI agent to scaffold, configure, and verify the full stack.",
    category: "instruction",
    subtype: "workflow",
    fileName: "stack-bootstrap-prompt.md",
  },
  concise: {
    label: "Concise Stack Prompt",
    description:
      "Compact, token-efficient starter prompt ready to paste into any new AI chat.",
    category: "snippet",
    subtype: "prompt-block",
    fileName: "stack-prompt.md",
  },
  "agents-md": {
    label: "AGENTS.md Blueprint",
    description:
      "Generates a drop-in AGENTS.md rules file tailored to your chosen tech stack.",
    category: "rule",
    subtype: "agents-md",
    fileName: "AGENTS.md",
  },
}

const OPTION_BY_ID = new Map<string, StackOption>(
  STACK_LAYERS.flatMap((layer) => layer.options.map((opt) => [opt.id, opt]))
)

export function getOptionLabel(id: string): string {
  return OPTION_BY_ID.get(id)?.label ?? id
}

export function serializeStackTemplate(config: StackTemplateConfig): string {
  return JSON.stringify(config, null, 2)
}

export function parseStackTemplateEntry(
  entry: HarnessEntry
): StackTemplateConfig | null {
  if (!entry.tags.includes(STACK_TEMPLATE_TAG)) {
    return null
  }
  try {
    const parsed = JSON.parse(entry.content) as Partial<StackTemplateConfig>
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !Array.isArray(parsed.selectedIds)
    ) {
      return null
    }
    const promptStyle: PromptStyle =
      parsed.promptStyle === "concise" || parsed.promptStyle === "agents-md"
        ? parsed.promptStyle
        : "bootstrap"

    return {
      version: 1,
      badge:
        typeof parsed.badge === "string" && parsed.badge.trim()
          ? parsed.badge.trim()
          : undefined,
      name:
        typeof parsed.name === "string" && parsed.name.trim()
          ? parsed.name.trim()
          : entry.title,
      description:
        typeof parsed.description === "string"
          ? parsed.description
          : entry.summary,
      selectedIds: parsed.selectedIds.map(String),
      customItems: Array.isArray(parsed.customItems)
        ? parsed.customItems.map(String)
        : [],
      promptStyle,
      defaultGoal:
        typeof parsed.defaultGoal === "string" ? parsed.defaultGoal : "",
      extraConstraints:
        typeof parsed.extraConstraints === "string"
          ? parsed.extraConstraints
          : "",
      targetTools: Array.isArray(parsed.targetTools)
        ? parsed.targetTools.map(String)
        : entry.targetTools,
      setupCommands:
        typeof parsed.setupCommands === "string" ? parsed.setupCommands : "",
      customContent:
        typeof parsed.customContent === "string" && parsed.customContent.trim()
          ? parsed.customContent
          : undefined,
    }
  } catch {
    return null
  }
}

export interface GenerateStackPromptInput {
  templateName?: string
  projectName: string
  projectGoal: string
  selectedIds: string[]
  customItems: string[]
  style: PromptStyle
  extraConstraints: string
  setupCommands?: string
  askDiscovery?: boolean
}

export function getDefaultSetupCommands(selectedIds: string[]): string {
  const cmds: string[] = []
  if (selectedIds.includes("nextjs")) {
    cmds.push("npx create-next-app@latest my-app --ts --tailwind --eslint --app")
  } else if (selectedIds.includes("react-vite")) {
    cmds.push("npm create vite@latest my-app -- --template react-ts")
  } else if (selectedIds.includes("astro")) {
    cmds.push("npm create astro@latest my-app")
  }

  if (selectedIds.includes("shadcn-baseui") || selectedIds.includes("shadcn-radix")) {
    cmds.push("npx shadcn@latest init")
  }
  if (
    selectedIds.includes("convex-cloud") ||
    selectedIds.includes("convex-self-hosted")
  ) {
    cmds.push("npm install convex", "npx convex dev")
  }
  if (selectedIds.includes("supabase")) {
    cmds.push("npm install @supabase/supabase-js")
  }
  if (selectedIds.includes("prisma-postgres")) {
    cmds.push("npm install prisma @prisma/client", "npx prisma init")
  }
  if (selectedIds.includes("drizzle-postgres")) {
    cmds.push("npm install drizzle-orm drizzle-kit")
  }
  if (selectedIds.includes("indexeddb-dexie")) {
    cmds.push("npm install dexie dexie-react-hooks")
  }
  if (selectedIds.includes("sqlite-local")) {
    cmds.push("npm install better-sqlite3 @types/better-sqlite3")
  }
  if (selectedIds.includes("pglite-offline")) {
    cmds.push("npm install @electric-sql/pglite")
  }
  if (selectedIds.includes("powersync-offline")) {
    cmds.push("npm install @powersync/web")
  }
  if (selectedIds.includes("clerk")) {
    cmds.push("npm install @clerk/nextjs")
  } else if (selectedIds.includes("better-auth")) {
    cmds.push("npm install better-auth")
  }
  if (selectedIds.includes("stripe")) {
    cmds.push("npm install stripe")
  }

  return cmds.join("\n")
}

export function generateStackPrompt(input: GenerateStackPromptInput): string {
  const explicitName = input.projectName.trim()
  const templateLabel = input.templateName?.trim() || ""
  const name = explicitName || templateLabel || "New App"
  const explicitGoal = input.projectGoal.trim()
  const goal =
    explicitGoal ||
    "Build a clean, interactive, maintainable, production-ready web application tailored to the user's requirements."
  const constraints = input.extraConstraints.trim()
  const askDiscovery = input.askDiscovery !== false
  const setupCommands = (
    input.setupCommands !== undefined
      ? input.setupCommands
      : getDefaultSetupCommands(input.selectedIds)
  ).trim()

  const groupedByLayer = STACK_LAYERS.map((layer) => ({
    layer,
    items: layer.options.filter((opt) => input.selectedIds.includes(opt.id)),
  })).filter((group) => group.items.length > 0)

  const allLabels = [
    ...groupedByLayer.flatMap((group) => group.items.map((item) => item.label)),
    ...input.customItems,
  ]

  const stackSummaryLine =
    allLabels.length > 0
      ? allLabels.join(", ")
      : "No stack items selected yet — pick technologies on the left"

  const hasHideDevIndicators = input.selectedIds.includes("hide-dev-indicators")
  const hasOfflineDb = input.selectedIds.some((id) =>
    [
      "indexeddb-dexie",
      "sqlite-local",
      "pglite-offline",
      "powersync-offline",
      "browser-localstorage",
    ].includes(id)
  )

  const headerTitle = explicitName
    ? explicitName
    : templateLabel
      ? `New Project (${templateLabel})`
      : "New Project"

  if (input.style === "concise") {
    const lines = [
      `# Scaffold Prompt — ${headerTitle}`,
      "",
      ...(explicitName
        ? [`Create **${explicitName}**: ${goal}`]
        : [
            `Scaffold a new interactive web application using the **${templateLabel || "selected"}** stack below.`,
          ]),
      "",
      ...(askDiscovery
        ? [
            `## Before Scaffolding (Ask Discovery Questions First)`,
            `- **STOP before writing code or creating generic/static demo screens.**`,
            `- First, ask the user (using an interactive **ask/question modal** if your agent/IDE supports one, otherwise a short numbered list) for:`,
            ...(!explicitName
              ? [`  1. **Project Name** — What should this app be named?`]
              : []),
            `  ${explicitName ? "1" : "2"}. **Problem & Goals** — What problem does this project solve, and who is it for?${explicitGoal ? ` *(Confirm or refine: "${explicitGoal}")*` : ""}`,
            `  ${explicitName ? "2" : "3"}. **Core Workflows & Data** — What are the 2–4 main features, records, or screens needed in v1?`,
            `  ${explicitName ? "3" : "4"}. **Initial Draft Layout** — Preferred starting layout (e.g. Sidebar Dashboard, List + Detail Workspace, Kanban/Board, or Focused Tool)?`,
            `- **Wait for the user's answers**, then scaffold a real, **interactive initial draft layout** (working navigation, domain-specific screens, state/persistence, and realistic sample data) based on those details — never a static placeholder or generic notes app.`,
            "",
          ]
        : []),
      `## Required Tech Stack`,
      ...groupedByLayer.map(
        (group) =>
          `- **${group.layer.title}:** ${group.items.map((i) => i.label).join(", ")}`
      ),
      ...(input.customItems.length > 0
        ? [`- **Additional Tools:** ${input.customItems.join(", ")}`]
        : []),
      ...(allLabels.length === 0 ? [`- _(Select stack items to populate)_`] : []),
      "",
      `## Requirements`,
      `- Scaffold a clean project structure with strict TypeScript, semantic Tailwind tokens, and \`.env.example\` for all required environment variables (never commit secrets).`,
      ...(hasHideDevIndicators
        ? [
            `- Set \`devIndicators: false\` in \`next.config.ts\` to hide the floating Next.js dev indicator badge.`,
          ]
        : []),
      ...(hasOfflineDb
        ? [
            `- Ensure the app runs 100% offline with zero required cloud keys, hydration-safe client DB access, and JSON export/import backup.`,
          ]
        : []),
      `- Build real interactive UI controls and working state/persistence for the user's domain rather than static placeholder screens.`,
      `- Keep server and client boundaries explicit and type-safe.`,
      `- Verify with typecheck, lint, and build before finishing.`,
    ]

    if (setupCommands) {
      lines.push("", "## Setup Commands", "```bash", setupCommands, "```")
    }

    if (constraints) {
      lines.push("", "## Extra Constraints", constraints)
    }

    return lines.join("\n")
  }

  if (input.style === "agents-md") {
    const hasBaseUi = input.selectedIds.includes("shadcn-baseui")
    const hasConvex =
      input.selectedIds.includes("convex-cloud") ||
      input.selectedIds.includes("convex-self-hosted")
    const hasNext = input.selectedIds.includes("nextjs")

    const lines = [
      `# ${name} — AGENTS.md`,
      "",
      `> ${goal}`,
      "",
      `## Stack`,
      ...groupedByLayer.map(
        (group) =>
          `- **${group.layer.title}:** ${group.items.map((i) => i.label).join(", ")}`
      ),
      ...(input.customItems.length > 0
        ? [`- **Additional Tools:** ${input.customItems.join(", ")}`]
        : []),
      "",
      `## Non-Negotiable Guardrails`,
      ...(askDiscovery
        ? [
            `- **Discovery First:** Before scaffolding a new app or major module when requirements are not yet specified, ask the user (using an interactive ask/question modal if available) for the project name, problem to solve, core workflows, and preferred layout — then build an interactive draft layout tailored to those answers instead of static placeholder/demo UI.`,
          ]
        : []),
      `- Keep strict TypeScript types with zero \`any\` leaks and zero lint errors.`,
      `- Never commit \`.env.local\`, secret keys, or tokens; document env vars in \`.env.example\`.`,
    ]

    if (hasNext) {
      lines.push(
        `- Default to Next.js Server Components; add \`"use client"\` only where hooks or interactivity are required, and wrap \`useSearchParams()\` in \`<Suspense>\`.`
      )
    }
    if (hasHideDevIndicators) {
      lines.push(
        `- Keep \`devIndicators: false\` in \`next.config.ts\` to hide the bottom-left Next.js dev tools badge.`
      )
    }
    if (hasBaseUi) {
      lines.push(
        `- shadcn/ui uses \`@base-ui/react\`: use \`render={<Element />}\` instead of \`asChild\`, and pass \`nativeButton={false}\` when rendering \`<Link>\` inside \`<Button>\`.`
      )
    }
    if (hasConvex) {
      lines.push(
        `- Validate all Convex function arguments with \`v.*\` validators and keep schema, functions, and client API types aligned.`
      )
    }
    if (hasOfflineDb) {
      lines.push(
        `- Keep offline/browser database reads strictly in client-only hooks or \`useSyncExternalStore\` (with deterministic SSR snapshots) to prevent hydration mismatches, and include JSON backup export/import.`
      )
    }
    if (constraints) {
      lines.push("", "## Project-Specific Rules", constraints)
    }

    lines.push(
      "",
      "## Verification",
      "- During development: run `typecheck` and `lint` (0 errors, 0 warnings).",
      "- Before committing & pushing to `main`: run `build`."
    )

    return lines.join("\n")
  }

  // Default: "bootstrap"
  const lines = [
    `# Project Bootstrap Prompt — ${headerTitle}`,
    "",
    explicitName
      ? `You are scaffolding **${explicitName}** from scratch using the exact stack below.`
      : `You are scaffolding a new interactive application from scratch using the **${templateLabel || "selected"}** stack below.`,
    "",
    ...(askDiscovery
      ? [
          `## 0. Project Discovery (Ask First — Before Writing Any Code)`,
          `**IMPORTANT: Do NOT immediately scaffold a static site or generic placeholder/notes app.**`,
          "",
          `Before creating project files or designing the UI, prompt the user using an **interactive ask/question modal** (if your IDE/agent supports structured questions, otherwise a concise numbered list in chat) to collect the project details:`,
          ...(!explicitName
            ? [
                `1. **Project Name & Brand** — What should this application be called?`,
              ]
            : []),
          `${explicitName ? "1" : "2"}. **Problem to Solve & Core Goals** — What specific problem does this project solve, and who will use it?${explicitGoal ? ` *(Starting note: ${explicitGoal})*` : ""}`,
          `${explicitName ? "2" : "3"}. **Core Features & Data Entities** — What are the 2–4 primary screens, records, or interactive workflows needed in v1?`,
          `${explicitName ? "3" : "4"}. **Initial Draft Layout Style** — Which layout fits best (e.g. Collapsible Sidebar Dashboard, List + Detail Workspace, Kanban/Card Board, Split Editor, or Focused Single-Page Tool)?`,
          "",
          `**Wait for the user's answers before generating code.** Once they reply:`,
          `- Briefly confirm the proposed data schema, routes, and layout structure in 3–5 bullet points.`,
          `- Build a **functional, interactive initial draft layout** tailored directly to their project name, goals, and workflows (real navigation, working create/edit/filter state & persistence, realistic domain seed data) — never a static page or generic demo.`,
          "",
        ]
      : []),
    `## 1. Product Goal`,
    explicitGoal
      ? goal
      : `Defined by the user during Step 0 Discovery (do not assume a generic notes/todo app).`,
    "",
    `## 2. Selected Tech Stack`,
  ]

  if (groupedByLayer.length === 0 && input.customItems.length === 0) {
    lines.push(`- _(${stackSummaryLine})_`)
  } else {
    for (const group of groupedByLayer) {
      lines.push(`### ${group.layer.title}`)
      for (const item of group.items) {
        lines.push(`- **${item.label}** — ${item.note}`)
      }
      lines.push("")
    }
    if (input.customItems.length > 0) {
      lines.push("### Additional / Custom Tools")
      for (const item of input.customItems) {
        lines.push(`- **${item}**`)
      }
      lines.push("")
    }
  }

  lines.push(
    `## 3. Scaffolding Steps`,
    `1. Initialize the repository with strict TypeScript, formatting, linting, and clean folder conventions.`,
    `2. Configure styling, theme tokens, and base UI components before building domain pages.`,
    `3. Wire the database/backend schema (modeled around the user's discovery entities), environment template (\`.env.example\`), and safe local/dev fallbacks.`,
    `4. Build the **initial interactive draft layout** and vertical slice end-to-end based on the user's project name, goals, and chosen layout (working CRUD/interactions, responsive light/dark UI, and clear error handling) — not a static mockup.`
  )

  if (hasHideDevIndicators) {
    lines.push(
      `5. Configure \`devIndicators: false\` in \`next.config.ts\` to hide the bottom-left Next.js dev indicator badge.`
    )
  }

  let nextStepNum = hasHideDevIndicators ? 6 : 5

  if (hasOfflineDb) {
    lines.push(
      `${nextStepNum}. Implement offline-first persistence cleanly inside client boundaries (hydration-safe hooks, zero required cloud keys to boot) with portable JSON export/import backup.`
    )
    nextStepNum++
  }

  if (
    input.selectedIds.includes("agents-md") ||
    input.selectedIds.includes("context-hub") ||
    input.selectedIds.includes("agent-skills")
  ) {
    lines.push(
      `${nextStepNum}. Set up the AI harness files (\`AGENTS.md\`, \`context/\` routing docs, and/or \`.agents/skills/\`) so future AI sessions stay aligned without scanning the whole repo.`
    )
  }

  if (setupCommands) {
    lines.push("", "## Setup Commands", "```bash", setupCommands, "```")
  }

  if (constraints) {
    lines.push("", `## 4. Extra Requirements & Constraints`, constraints)
  }

  lines.push(
    "",
    `## Verification Gate`,
    `- Run \`typecheck\` and \`lint\` (0 errors, 0 warnings) during development.`,
    `- Run a full production \`build\` before committing and pushing to \`main\`.`,
    `- Never commit \`.env.local\`, API keys, or admin tokens.`
  )

  return lines.join("\n")
}
