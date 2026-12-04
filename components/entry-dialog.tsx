"use client"

import * as React from "react"
import {
  ArrowDownIcon,
  ArrowUpIcon,
  BotIcon,
  Code2Icon,
  FileCode2Icon,
  FileTextIcon,
  GitBranchIcon,
  LayersIcon,
  PlusIcon,
  ShieldCheckIcon,
  SparklesIcon,
  Trash2Icon,
  WrenchIcon,
} from "lucide-react"
import { toast } from "sonner"

import {
  FLOWCHART_PHASE_META,
  inferFlowchartStepsFromMarkdown,
} from "@/components/entry-visual-guide"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  CATEGORY_META,
  TARGET_TOOL_PRESETS,
  type CreateEntryInput,
  type EntryCategory,
  type EntryFormat,
  type EntrySubtype,
  type FlowchartPhase,
  type FlowchartStep,
  type HarnessEntry,
} from "@/lib/types"

export interface CreateDialogOptions {
  category?: EntryCategory
  subtype?: EntrySubtype
  lockCategory?: boolean
  lockSubtype?: boolean
  defaultPinned?: boolean
}

interface EntryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialEntry?: HarnessEntry | null
  createOptions?: CreateDialogOptions
  initialTab?: "details" | "visual"
  onSave: (
    data: CreateEntryInput,
    existingId?: string
  ) => Promise<void> | void
}

const FLOWCHART_PHASE_OPTIONS: { value: FlowchartPhase; label: string }[] = [
  { value: "input", label: FLOWCHART_PHASE_META.input.label },
  { value: "action", label: FLOWCHART_PHASE_META.action.label },
  { value: "check", label: FLOWCHART_PHASE_META.check.label },
  { value: "output", label: FLOWCHART_PHASE_META.output.label },
]

const FORMAT_OPTIONS: { value: EntryFormat; label: string }[] = [
  { value: "markdown", label: "Markdown (.md)" },
  { value: "json", label: "JSON (.json)" },
  { value: "yaml", label: "YAML (.yaml)" },
  { value: "text", label: "Plain Text (.txt)" },
]

interface SectionSpec {
  badgeLabel: string
  modalTitle: string
  modalDescription: string
  submitLabel: string
  titlePlaceholder: string
  summaryPlaceholder: string
  tagsPlaceholder: string
  contentPlaceholder: string
  defaultFileName: string
  defaultFormat: EntryFormat
  starterTemplate: string
  Icon: React.ComponentType<{ className?: string }>
}

const SUBTYPE_SPECS: Partial<Record<EntrySubtype, SectionSpec>> = {
  "system-prompt": {
    badgeLabel: "Adding to System Prompts",
    modalTitle: "New System Prompt",
    modalDescription:
      "Save a reusable system instruction prompt to steer AI behavior consistently.",
    submitLabel: "Save System Prompt",
    titlePlaceholder: "e.g. Strict TypeScript Reviewer System Prompt",
    summaryPlaceholder: "When and where to apply this system prompt...",
    tagsPlaceholder: "system-prompt, review, coding",
    contentPlaceholder: "You are a senior software engineer...\n\n## Core Rules\n1. ...",
    defaultFileName: "system-prompt.md",
    defaultFormat: "markdown",
    starterTemplate: `# System Prompt\n\nYou are an expert software engineer focused on clarity, correctness, and minimal diffs.\n\n## Core Instructions\n1. Inspect existing patterns before writing code.\n2. Keep responses concise and grounded in verified file paths.\n3. Run verification checks before finishing.`,
    Icon: SparklesIcon,
  },
  persona: {
    badgeLabel: "Adding to Personas",
    modalTitle: "New Agent Persona",
    modalDescription:
      "Define a specialized role, voice, and decision-making style for AI agents.",
    submitLabel: "Save Persona",
    titlePlaceholder: "e.g. Principal Security Auditor Persona",
    summaryPlaceholder: "What role and perspective this persona brings...",
    tagsPlaceholder: "persona, architecture, security",
    contentPlaceholder: "# Role: ...\n\n## Operating Principles\n1. ...",
    defaultFileName: "persona.md",
    defaultFormat: "markdown",
    starterTemplate: `# Role: <Role Title>\n\nYou operate as a pragmatic specialist focused on <domain>.\n\n## Operating Principles\n1. Verify assumptions against actual code before recommending changes.\n2. Highlight trade-offs and edge cases clearly.\n3. Prefer simple, maintainable solutions over over-engineering.`,
    Icon: BotIcon,
  },
  workflow: {
    badgeLabel: "Adding to Workflows",
    modalTitle: "New Workflow",
    modalDescription:
      "Document a repeatable multi-step procedure for AI agents to execute in order.",
    submitLabel: "Save Workflow",
    titlePlaceholder: "e.g. Feature Scope → Implement → Verify Workflow",
    summaryPlaceholder: "What multi-step task this workflow standardizes...",
    tagsPlaceholder: "workflow, delivery, checklist",
    contentPlaceholder: "# Workflow\n\n## Step 1: Discover\n...\n\n## Step 2: Execute\n...",
    defaultFileName: "workflow.md",
    defaultFormat: "markdown",
    starterTemplate: `# <Workflow Name>\n\n## 1. Discovery\n- Inspect relevant files and constraints.\n\n## 2. Plan\n- Outline files to create or update and confirm ambiguities.\n\n## 3. Execute\n- Implement minimal, clean changes matching repo conventions.\n\n## 4. Verify\n- Run typecheck, lint, and tests before reporting completion.`,
    Icon: GitBranchIcon,
  },
  skill: {
    badgeLabel: "Adding to Skills",
    modalTitle: "New Agent Skill (SKILL.md)",
    modalDescription:
      "Create a reusable SKILL.md package with YAML frontmatter for Antigravity, Claude Code, or Codex.",
    submitLabel: "Save Skill",
    titlePlaceholder: "e.g. Guided Git Commit & Push Skill (SKILL.md)",
    summaryPlaceholder: "What this skill automates and when agents should trigger it...",
    tagsPlaceholder: "skill, workflow, frontmatter",
    contentPlaceholder: "---\nname: my-skill\ndescription: When to activate this skill...\n---\n\n# Instructions\n...",
    defaultFileName: "SKILL.md",
    defaultFormat: "markdown",
    starterTemplate: `---\nname: my-custom-skill\ndescription: >-\n  Clearly describe what this skill does and when an agent should activate it.\n---\n\n# Skill Instructions\n\n## Steps\n1. Inspect workspace prerequisites.\n2. Execute the deterministic steps.\n3. Verify outputs before reporting completion.\n\n## Guardrails\n- Never commit secrets or run destructive commands without approval.`,
    Icon: LayersIcon,
  },
}

const CATEGORY_SPECS: Record<EntryCategory, SectionSpec> = {
  instruction: {
    badgeLabel: "Adding to Instructions & Prompts",
    modalTitle: "New Instruction & Prompt",
    modalDescription:
      "Save a system prompt, agent persona, multi-step workflow, or reusable skill.",
    submitLabel: "Save Instruction",
    titlePlaceholder: "e.g. Senior Code Reviewer Persona or Release Workflow",
    summaryPlaceholder: "When and how to use this instruction...",
    tagsPlaceholder: "instruction, prompt, workflow",
    contentPlaceholder: "Write your system prompt, persona, workflow, or SKILL.md...",
    defaultFileName: "instruction.md",
    defaultFormat: "markdown",
    starterTemplate: `# Instruction Title\n\n## Goal\nDescribe the exact objective.\n\n## Steps\n1. ...\n2. ...`,
    Icon: SparklesIcon,
  },
  rule: {
    badgeLabel: "Adding to Rules & Guardrails",
    modalTitle: "New Rule & Guardrail",
    modalDescription:
      "Save drop-in project rules (AGENTS.md, CLAUDE.md, .cursorrules) or safety guardrails.",
    submitLabel: "Save Rule",
    titlePlaceholder: "e.g. Next.js 16 + Convex AGENTS.md Rules",
    summaryPlaceholder: "Which repo stack or safety policy these rules enforce...",
    tagsPlaceholder: "rules, agents-md, guardrails",
    contentPlaceholder: "# Workspace Rules\n\n## Non-Negotiable Guardrails\n- ...",
    defaultFileName: "AGENTS.md",
    defaultFormat: "markdown",
    starterTemplate: `# Workspace Agent Rules\n\n## Non-Negotiable Guardrails\n1. Inspect existing conventions before modifying files.\n2. Keep TypeScript strict with zero lint warnings.\n3. Never commit \`.env.local\`, keys, or secrets.\n\n## Verification\n- Run \`typecheck\` and \`lint\` during development.\n- Run \`build\` before pushing to \`main\`.`,
    Icon: ShieldCheckIcon,
  },
  setup: {
    badgeLabel: "Adding to Harness Setups",
    modalTitle: "New Harness Setup",
    modalDescription:
      "Save MCP server configurations, lifecycle hooks, or reusable agent harness presets.",
    submitLabel: "Save Setup",
    titlePlaceholder: "e.g. Filesystem + Convex MCP Server Config",
    summaryPlaceholder: "What tools, servers, or hooks this setup configures...",
    tagsPlaceholder: "mcp, harness, config, hooks",
    contentPlaceholder: '{\n  "mcpServers": {\n    ...\n  }\n}',
    defaultFileName: "mcp.json",
    defaultFormat: "json",
    starterTemplate: `{\n  "mcpServers": {\n    "filesystem": {\n      "command": "npx",\n      "args": ["-y", "@modelcontextprotocol/server-filesystem", "./"]\n    }\n  }\n}`,
    Icon: WrenchIcon,
  },
  snippet: {
    badgeLabel: "Adding to Snippets",
    modalTitle: "New Snippet",
    modalDescription:
      "Save reusable prompt blocks, review checklists, or handy CLI commands.",
    submitLabel: "Save Snippet",
    titlePlaceholder: "e.g. Security Diff Audit Prompt or Convex Export CLI",
    summaryPlaceholder: "Quick description of what this snippet does...",
    tagsPlaceholder: "snippet, cli, review",
    contentPlaceholder: "Paste your reusable prompt block or CLI command snippet...",
    defaultFileName: "snippet.md",
    defaultFormat: "markdown",
    starterTemplate: `Review the current diff for:\n1. Logic bugs and edge cases\n2. Security or secret-exposure risks\n3. Performance regressions\n\nReturn concrete file paths, line ranges, and minimal fixes.`,
    Icon: Code2Icon,
  },
}

const GENERIC_SPEC: SectionSpec = {
  badgeLabel: "All Library",
  modalTitle: "New Library Entry",
  modalDescription:
    "Choose a category and save a prompt, rule, harness setup, or snippet to your vault.",
  submitLabel: "Save Entry",
  titlePlaceholder: "e.g. Strict PR Reviewer Persona or Next.js AGENTS.md",
  summaryPlaceholder: "When and why to use this entry...",
  tagsPlaceholder: "persona, nextjs, rules",
  contentPlaceholder:
    "Paste your system prompt, workflow instructions, AGENTS.md rules, SKILL.md, or MCP JSON config...",
  defaultFileName: "entry.md",
  defaultFormat: "markdown",
  starterTemplate: "",
  Icon: FileCode2Icon,
}

function getActiveSpec(
  category: EntryCategory,
  subtype: EntrySubtype,
  lockCategory: boolean,
  lockSubtype: boolean
): SectionSpec {
  if (lockSubtype && SUBTYPE_SPECS[subtype]) {
    return SUBTYPE_SPECS[subtype]!
  }
  if (lockCategory) {
    return CATEGORY_SPECS[category]
  }
  return GENERIC_SPEC
}

export function EntryDialog({
  open,
  onOpenChange,
  initialEntry,
  createOptions,
  initialTab = "details",
  onSave,
}: EntryDialogProps) {
  const isEditing = Boolean(initialEntry)
  const lockCategory = !isEditing && Boolean(createOptions?.lockCategory)
  const lockSubtype = !isEditing && Boolean(createOptions?.lockSubtype)

  const initialCategory: EntryCategory =
    initialEntry?.category ?? createOptions?.category ?? "instruction"
  const initialMeta = CATEGORY_META[initialCategory]
  const initialSubtype: EntrySubtype =
    initialEntry?.subtype ??
    createOptions?.subtype ??
    initialMeta.defaultSubtype

  const initialSpec = getActiveSpec(
    initialCategory,
    initialSubtype,
    lockCategory,
    lockSubtype
  )

  const [title, setTitle] = React.useState(initialEntry?.title ?? "")
  const [category, setCategory] = React.useState<EntryCategory>(initialCategory)
  const [subtype, setSubtype] = React.useState<EntrySubtype>(initialSubtype)
  const [format, setFormat] = React.useState<EntryFormat>(
    initialEntry?.format ?? initialSpec.defaultFormat
  )
  const [fileName, setFileName] = React.useState(
    initialEntry?.fileName ?? initialSpec.defaultFileName
  )
  const [summary, setSummary] = React.useState(initialEntry?.summary ?? "")
  const [content, setContent] = React.useState(initialEntry?.content ?? "")
  const [tagsText, setTagsText] = React.useState(
    initialEntry?.tags.join(", ") ?? ""
  )
  const [targetTools, setTargetTools] = React.useState<string[]>(
    initialEntry?.targetTools ?? ["Claude Code", "Cursor", "Antigravity"]
  )
  const [pinned, setPinned] = React.useState(
    initialEntry?.pinned ?? Boolean(createOptions?.defaultPinned)
  )
  const [beforeSetup, setBeforeSetup] = React.useState(
    initialEntry?.beforeSetup ?? ""
  )
  const [afterSetup, setAfterSetup] = React.useState(
    initialEntry?.afterSetup ?? ""
  )
  const [flowchartSteps, setFlowchartSteps] = React.useState<FlowchartStep[]>(
    initialEntry?.flowchartSteps ?? []
  )
  const [flowchartMermaid, setFlowchartMermaid] = React.useState(
    initialEntry?.flowchartMermaid ?? ""
  )
  const [activeTab, setActiveTab] = React.useState<string>(initialTab)
  const [saving, setSaving] = React.useState(false)

  const activeSpec = getActiveSpec(
    category,
    subtype,
    lockCategory,
    lockSubtype
  )
  const SpecIcon = activeSpec.Icon

  const handleCategoryChange = (value: string | null) => {
    if (!value) return
    const nextCategory = value as EntryCategory
    const meta = CATEGORY_META[nextCategory]
    setCategory(nextCategory)
    setSubtype(meta.defaultSubtype)
    if (!isEditing) {
      setFileName(meta.defaultFileName)
      setFormat(nextCategory === "setup" ? "json" : "markdown")
    }
  }

  const handleSubtypeChange = (value: string | null) => {
    if (!value) return
    const nextSubtype = value as EntrySubtype
    setSubtype(nextSubtype)
    if (!isEditing && SUBTYPE_SPECS[nextSubtype]) {
      setFileName(SUBTYPE_SPECS[nextSubtype]!.defaultFileName)
    }
  }

  const toggleTool = (tool: string) => {
    setTargetTools((prev) =>
      prev.includes(tool) ? prev.filter((t) => t !== tool) : [...prev, tool]
    )
  }

  const addFlowchartStep = () => {
    setFlowchartSteps((prev) => [
      ...prev,
      {
        title: "",
        detail: "",
        phase: prev.length === 0 ? "input" : "action",
      },
    ])
  }

  const updateFlowchartStep = (
    index: number,
    patch: Partial<FlowchartStep>
  ) => {
    setFlowchartSteps((prev) =>
      prev.map((step, i) => (i === index ? { ...step, ...patch } : step))
    )
  }

  const removeFlowchartStep = (index: number) => {
    setFlowchartSteps((prev) => prev.filter((_, i) => i !== index))
  }

  const moveFlowchartStep = (index: number, direction: -1 | 1) => {
    setFlowchartSteps((prev) => {
      const target = index + direction
      if (target < 0 || target >= prev.length) return prev
      const copy = [...prev]
      const [item] = copy.splice(index, 1)
      copy.splice(target, 0, item)
      return copy
    })
  }

  const handleAutoGenerateSteps = () => {
    if (!content.trim()) {
      toast.info("Add Markdown content with ## headings first")
      return
    }
    const inferred = inferFlowchartStepsFromMarkdown(content)
    if (inferred.length === 0) {
      toast.info("No ## headings found in Content to generate steps from")
      return
    }
    setFlowchartSteps(inferred)
    toast.success(`Generated ${inferred.length} flowchart steps from Content`)
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!title.trim() || !content.trim()) {
      toast.error("Title and content are required")
      setActiveTab("details")
      return
    }

    const tags = tagsText
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean)

    const cleanedSteps: FlowchartStep[] = flowchartSteps
      .map((step) => ({
        title: step.title.trim(),
        detail: step.detail?.trim() || undefined,
        phase: step.phase ?? "action",
      }))
      .filter((step) => step.title.length > 0)

    const payload: CreateEntryInput = {
      title: title.trim(),
      category,
      subtype,
      summary:
        summary.trim() ||
        `${CATEGORY_META[category].shortLabel} entry for ${targetTools.join(", ") || "AI agents"}`,
      content: content.trim(),
      format,
      fileName: fileName.trim() || undefined,
      targetTools,
      tags,
      pinned,
      beforeSetup: beforeSetup.trim() || undefined,
      afterSetup: afterSetup.trim() || undefined,
      flowchartSteps: cleanedSteps.length > 0 ? cleanedSteps : undefined,
      flowchartMermaid: flowchartMermaid.trim() || undefined,
    }

    try {
      setSaving(true)
      await onSave(payload, initialEntry?._id)
      onOpenChange(false)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to save entry"
      )
    } finally {
      setSaving(false)
    }
  }

  const subtypeOptions = CATEGORY_META[category].subtypes
  const activeSubtypeLabel =
    subtypeOptions.find((option) => option.value === subtype)?.label ?? subtype
  const activeFormatLabel =
    FORMAT_OPTIONS.find((option) => option.value === format)?.label ?? format

  const starterSnippet =
    SUBTYPE_SPECS[subtype]?.starterTemplate ||
    CATEGORY_SPECS[category].starterTemplate

  const visualGuideItemCount =
    (beforeSetup.trim() ? 1 : 0) +
    (afterSetup.trim() ? 1 : 0) +
    (flowchartSteps.some((s) => s.title.trim()) ? 1 : 0) +
    (flowchartMermaid.trim() ? 1 : 0)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92vh] w-[96vw] max-w-[96vw] flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-4xl">
        <DialogHeader className="shrink-0 border-b px-6 py-4 pr-12">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={lockCategory || lockSubtype ? "default" : "secondary"}>
              <SpecIcon className="size-3" />
              {isEditing
                ? `Editing · ${CATEGORY_META[category].shortLabel}`
                : activeSpec.badgeLabel}
            </Badge>
            {lockSubtype && (
              <Badge variant="outline" className="font-mono text-[11px]">
                {activeSpec.defaultFileName}
              </Badge>
            )}
          </div>
          <DialogTitle className="pt-1 text-lg">
            {isEditing ? `Edit ${initialEntry?.title}` : activeSpec.modalTitle}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update this entry's details, content, or Before/After visual guide."
              : activeSpec.modalDescription}
          </DialogDescription>
        </DialogHeader>

        <form
          id="entry-dialog-form"
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="flex min-h-0 flex-1 flex-col gap-0 overflow-hidden"
          >
            <div className="shrink-0 border-b bg-muted/20 px-6 py-2.5">
              <TabsList>
                <TabsTrigger value="details">
                  <FileTextIcon />
                  Details &amp; Content
                </TabsTrigger>
                <TabsTrigger value="visual">
                  <GitBranchIcon />
                  Visual Guide (Before / After &amp; Flowchart)
                  {visualGuideItemCount > 0 && (
                    <Badge variant="secondary" className="ml-1 px-1.5 text-[10px]">
                      {visualGuideItemCount}
                    </Badge>
                  )}
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent
              value="details"
              className="mt-0 min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-5"
            >
          <div className="grid gap-2">
            <Label htmlFor="entry-title">Title</Label>
            <Input
              id="entry-title"
              placeholder={activeSpec.titlePlaceholder}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div
            className={
              !lockCategory
                ? "grid gap-4 sm:grid-cols-3"
                : !lockSubtype
                  ? "grid gap-4 sm:grid-cols-2"
                  : "grid gap-4 sm:grid-cols-2"
            }
          >
            {!lockCategory && (
              <div className="grid gap-2">
                <Label>Category</Label>
                <Select value={category} onValueChange={handleCategoryChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue>
                      {CATEGORY_META[category].shortLabel}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(CATEGORY_META) as EntryCategory[]).map(
                      (key) => (
                        <SelectItem key={key} value={key}>
                          {CATEGORY_META[key].shortLabel}
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
              </div>
            )}

            {!lockSubtype && (
              <div className="grid gap-2">
                <Label>
                  {category === "rule"
                    ? "Rule Type"
                    : category === "setup"
                      ? "Setup Type"
                      : category === "snippet"
                        ? "Snippet Type"
                        : "Instruction Type"}
                </Label>
                <Select value={subtype} onValueChange={handleSubtypeChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue>{activeSubtypeLabel}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {subtypeOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="grid gap-2">
              <Label>Format</Label>
              <Select
                value={format}
                onValueChange={(value) => {
                  if (value) setFormat(value as EntryFormat)
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>{activeFormatLabel}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {FORMAT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {lockSubtype && (
              <div className="grid gap-2">
                <Label htmlFor="entry-filename">
                  Target Filename{" "}
                  <span className="text-muted-foreground">(optional)</span>
                </Label>
                <Input
                  id="entry-filename"
                  placeholder={activeSpec.defaultFileName}
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  className="font-mono text-xs"
                />
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {!lockSubtype && (
              <div className="grid gap-2">
                <Label htmlFor="entry-filename">
                  Target Filename{" "}
                  <span className="text-muted-foreground">(optional)</span>
                </Label>
                <Input
                  id="entry-filename"
                  placeholder={activeSpec.defaultFileName}
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  className="font-mono text-xs"
                />
              </div>
            )}

            <div className={lockSubtype ? "grid gap-2 sm:col-span-2" : "grid gap-2"}>
              <Label htmlFor="entry-tags">
                Tags{" "}
                <span className="text-muted-foreground">(comma-separated)</span>
              </Label>
              <Input
                id="entry-tags"
                placeholder={activeSpec.tagsPlaceholder}
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="entry-summary">Short Summary</Label>
            <Input
              id="entry-summary"
              placeholder={activeSpec.summaryPlaceholder}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <Label>Target AI Tools</Label>
            <div className="flex flex-wrap gap-1.5">
              {TARGET_TOOL_PRESETS.map((tool) => {
                const selected = targetTools.includes(tool)
                return (
                  <button
                    key={tool}
                    type="button"
                    onClick={() => toggleTool(tool)}
                    className="focus:outline-none"
                  >
                    <Badge variant={selected ? "default" : "outline"}>
                      {tool}
                    </Badge>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid gap-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="entry-content">Content</Label>
              {!isEditing && starterSnippet && !content.trim() && (
                <Button
                  type="button"
                  size="xs"
                  variant="ghost"
                  onClick={() => setContent(starterSnippet)}
                >
                  <SparklesIcon data-icon="inline-start" />
                  Insert Starter Boilerplate
                </Button>
              )}
            </div>
            <Textarea
              id="entry-content"
              rows={11}
              placeholder={activeSpec.contentPlaceholder}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="font-mono text-xs leading-relaxed"
              required
            />
          </div>

          <div className="flex items-center justify-between rounded-xl border bg-muted/30 px-3.5 py-2.5">
            <div>
              <Label htmlFor="entry-pinned" className="text-sm font-medium">
                Pin to quick access
              </Label>
              <p className="text-xs text-muted-foreground">
                Keep this entry at the top of your library and Pinned view.
              </p>
            </div>
            <Switch
              id="entry-pinned"
              checked={pinned}
              onCheckedChange={setPinned}
            />
          </div>
            </TabsContent>

            <TabsContent
              value="visual"
              className="mt-0 min-h-0 flex-1 space-y-6 overflow-y-auto px-6 py-5"
            >
              {/* Before & After Setup */}
              <div className="space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    Before &amp; After Setup
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Explain what a project looks like before and after applying this entry. Markdown bullets and directory trees are supported.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label
                      htmlFor="entry-before-setup"
                      className="text-amber-700 dark:text-amber-300"
                    >
                      Before Setup{" "}
                      <span className="font-normal text-muted-foreground">
                        (optional)
                      </span>
                    </Label>
                    <Textarea
                      id="entry-before-setup"
                      rows={6}
                      placeholder={"- Pain point or missing structure before setup...\n- e.g. No AGENTS.md or context tracking"}
                      value={beforeSetup}
                      onChange={(e) => setBeforeSetup(e.target.value)}
                      className="font-mono text-xs leading-relaxed"
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label
                      htmlFor="entry-after-setup"
                      className="text-emerald-700 dark:text-emerald-300"
                    >
                      After Setup{" "}
                      <span className="font-normal text-muted-foreground">
                        (optional)
                      </span>
                    </Label>
                    <Textarea
                      id="entry-after-setup"
                      rows={6}
                      placeholder={"- Clear files, rules, or outcomes after setup...\n- e.g. context/ hub + resumable current-feature.md"}
                      value={afterSetup}
                      onChange={(e) => setAfterSetup(e.target.value)}
                      className="font-mono text-xs leading-relaxed"
                    />
                  </div>
                </div>
              </div>

              {/* Project Impact Flowchart Builder */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">
                      Project Impact Flowchart Steps
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Define the step-by-step flow illustrated in the Visual Guide tab. Leave empty to auto-infer from Markdown ## headings.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      onClick={handleAutoGenerateSteps}
                    >
                      <SparklesIcon data-icon="inline-start" />
                      Auto-generate from Content
                    </Button>
                    <Button
                      type="button"
                      size="xs"
                      variant="secondary"
                      onClick={addFlowchartStep}
                    >
                      <PlusIcon data-icon="inline-start" />
                      Add Step
                    </Button>
                  </div>
                </div>

                {flowchartSteps.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border bg-muted/20 p-4 text-center text-xs text-muted-foreground">
                    No custom steps yet. Click{" "}
                    <span className="font-medium text-foreground">
                      Auto-generate from Content
                    </span>{" "}
                    or{" "}
                    <span className="font-medium text-foreground">
                      Add Step
                    </span>{" "}
                    to build a custom visual flowchart.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {flowchartSteps.map((step, index) => {
                      const phase: FlowchartPhase = step.phase ?? "action"
                      const phaseLabel =
                        FLOWCHART_PHASE_OPTIONS.find((p) => p.value === phase)
                          ?.label ?? phase

                      return (
                        <div
                          key={index}
                          className="rounded-xl border border-border bg-card/70 p-3 space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-xs font-semibold text-muted-foreground">
                              Step {index + 1}
                            </span>
                            <div className="flex items-center gap-1">
                              <Button
                                type="button"
                                size="icon-xs"
                                variant="ghost"
                                aria-label="Move step up"
                                disabled={index === 0}
                                onClick={() => moveFlowchartStep(index, -1)}
                              >
                                <ArrowUpIcon />
                              </Button>
                              <Button
                                type="button"
                                size="icon-xs"
                                variant="ghost"
                                aria-label="Move step down"
                                disabled={index === flowchartSteps.length - 1}
                                onClick={() => moveFlowchartStep(index, 1)}
                              >
                                <ArrowDownIcon />
                              </Button>
                              <Button
                                type="button"
                                size="icon-xs"
                                variant="ghost"
                                aria-label="Remove step"
                                onClick={() => removeFlowchartStep(index)}
                              >
                                <Trash2Icon className="text-destructive" />
                              </Button>
                            </div>
                          </div>

                          <div className="grid gap-2.5 sm:grid-cols-[1fr_170px]">
                            <Input
                              placeholder="Step title (e.g. Discover Project Context)"
                              value={step.title}
                              onChange={(e) =>
                                updateFlowchartStep(index, {
                                  title: e.target.value,
                                })
                              }
                            />
                            <Select
                              value={phase}
                              onValueChange={(value) => {
                                if (value) {
                                  updateFlowchartStep(index, {
                                    phase: value as FlowchartPhase,
                                  })
                                }
                              }}
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue>{phaseLabel}</SelectValue>
                              </SelectTrigger>
                              <SelectContent>
                                {FLOWCHART_PHASE_OPTIONS.map((option) => (
                                  <SelectItem
                                    key={option.value}
                                    value={option.value}
                                  >
                                    {option.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <Input
                            placeholder="Short detail of what happens in the project (optional)"
                            value={step.detail ?? ""}
                            onChange={(e) =>
                              updateFlowchartStep(index, {
                                detail: e.target.value,
                              })
                            }
                            className="text-xs"
                          />
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Optional Mermaid Diagram */}
              <div className="grid gap-2">
                <Label htmlFor="entry-mermaid">
                  Custom Mermaid Diagram{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional — for branching flowcharts)
                  </span>
                </Label>
                <Textarea
                  id="entry-mermaid"
                  rows={5}
                  placeholder={"flowchart LR\n  A[Start] --> B{Check State}\n  B -->|Ready| C[Run Setup]\n  B -->|Resume| D[Continue Next Step]"}
                  value={flowchartMermaid}
                  onChange={(e) => setFlowchartMermaid(e.target.value)}
                  className="font-mono text-xs leading-relaxed"
                />
              </div>
            </TabsContent>
          </Tabs>
        </form>

        <DialogFooter className="shrink-0 border-t px-6 py-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="submit" form="entry-dialog-form" disabled={saving}>
            {saving
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : activeSpec.submitLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
