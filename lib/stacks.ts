import type { EntryCategory, EntrySubtype } from "@/lib/types"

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

export interface StackPreset {
  id: string
  name: string
  description: string
  items: string[]
}

export type PromptStyle = "bootstrap" | "concise" | "agents-md"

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
    ],
  },
  {
    id: "backend",
    title: "Backend & Database",
    description: "Realtime backend, relational DB, ORM, and API layer.",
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

export const STACK_PRESETS: StackPreset[] = [
  {
    id: "arcrails-default",
    name: "ArcRails Stack",
    description: "Next.js + Tailwind v4 + shadcn Base UI + Convex Cloud + AI Harness",
    items: [
      "nextjs",
      "typescript",
      "tailwind-v4",
      "shadcn-baseui",
      "convex-cloud",
      "vercel",
      "agents-md",
      "context-hub",
      "agent-skills",
    ],
  },
  {
    id: "self-hosted-saas",
    name: "Self-Hosted VPS SaaS",
    description: "Next.js + Convex Self-Hosted + Better Auth + Stripe + Docker/VPS",
    items: [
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
  },
  {
    id: "supabase-saas",
    name: "Supabase + Clerk SaaS",
    description: "Next.js + Drizzle/Supabase + Clerk + Stripe + Vercel",
    items: [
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
  },
  {
    id: "content-edge",
    name: "Fast Edge Site",
    description: "Astro + TypeScript + Tailwind v4 + Cloudflare Workers",
    items: [
      "astro",
      "typescript",
      "tailwind-v4",
      "cloudflare",
      "agents-md",
    ],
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

export interface GenerateStackPromptInput {
  projectName: string
  projectGoal: string
  selectedIds: string[]
  customItems: string[]
  style: PromptStyle
  extraConstraints: string
}

export function generateStackPrompt(input: GenerateStackPromptInput): string {
  const name = input.projectName.trim() || "New App"
  const goal =
    input.projectGoal.trim() ||
    "Build a clean, maintainable, production-ready web application."
  const constraints = input.extraConstraints.trim()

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

  if (input.style === "concise") {
    const lines = [
      `# Scaffold Prompt — ${name}`,
      "",
      `Create **${name}**: ${goal}`,
      "",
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
      `- Scaffold a clean project structure with strict TypeScript, semantic Tailwind tokens, and `.concat(
        `".env.example"`
      ) + ` for all required environment variables (never commit secrets).`,
      `- Keep server and client boundaries explicit and type-safe.`,
      `- Verify with typecheck, lint, and build before finishing.`,
    ]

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
      `- Keep strict TypeScript types with zero \`any\` leaks and zero lint errors.`,
      `- Never commit \`.env.local\`, secret keys, or tokens; document env vars in \`.env.example\`.`,
    ]

    if (hasNext) {
      lines.push(
        `- Default to Next.js Server Components; add \`"use client"\` only where hooks or interactivity are required, and wrap \`useSearchParams()\` in \`<Suspense>\`.`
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
    `# Project Bootstrap Prompt — ${name}`,
    "",
    `You are scaffolding **${name}** from scratch using the exact stack below.`,
    "",
    `## 1. Product Goal`,
    goal,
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
    `3. Wire the database/backend schema, environment template (\`.env.example\`), and safe local/dev fallbacks.`,
    `4. Build the initial vertical slice end-to-end with responsive light/dark UI and clear error handling.`
  )

  if (
    input.selectedIds.includes("agents-md") ||
    input.selectedIds.includes("context-hub") ||
    input.selectedIds.includes("agent-skills")
  ) {
    lines.push(
      `5. Set up the AI harness files (\`AGENTS.md\`, \`context/\` routing docs, and/or \`.agents/skills/\`) so future AI sessions stay aligned without scanning the whole repo.`
    )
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
