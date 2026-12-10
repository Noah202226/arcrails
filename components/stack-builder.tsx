"use client"

import * as React from "react"
import {
  BookmarkPlusIcon,
  CheckIcon,
  CodeIcon,
  CopyIcon,
  CopyPlusIcon,
  DownloadIcon,
  EyeIcon,
  FilePenLineIcon,
  FileTextIcon,
  LayersIcon,
  PencilIcon,
  PinIcon,
  PlusIcon,
  RotateCcwIcon,
  SaveIcon,
  SearchIcon,
  SparklesIcon,
  TerminalIcon,
  Trash2Icon,
} from "lucide-react"
import { toast } from "sonner"

import { useEntries } from "@/components/entries-provider"
import { FormattedMarkdown } from "@/components/entry-content-viewer"
import { StackTemplateDialog } from "@/components/stack-template-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { useSearchShortcut } from "@/hooks/use-search-shortcut"
import {
  BUILTIN_STACK_TEMPLATES,
  PROMPT_STYLE_META,
  STACK_LAYERS,
  STACK_PROMPT_TAG,
  STACK_TEMPLATE_TAG,
  generateStackPrompt,
  getDefaultSetupCommands,
  getOptionLabel,
  parseStackTemplateEntry,
  serializeStackTemplate,
  type PromptStyle,
  type StackTemplateConfig,
} from "@/lib/stacks"
import type { CreateEntryInput, HarnessEntry } from "@/lib/types"

type TemplateFilter = "all" | "pinned"

interface SavedTemplateItem {
  entry: HarnessEntry
  config: StackTemplateConfig
  badge: string
}

function downloadMarkdown(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

function slugifyTag(label: string): string {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

function buildEntryPayloadFromConfig(
  config: StackTemplateConfig,
  pinned: boolean
): CreateEntryInput {
  const slug = slugifyTag(config.name) || "custom-stack"
  const tags = Array.from(
    new Set([
      STACK_TEMPLATE_TAG,
      ...config.selectedIds.slice(0, 5),
      ...config.customItems.map(slugifyTag).filter(Boolean).slice(0, 2),
    ])
  )
  return {
    title: config.name,
    category: "setup",
    subtype: "agent-preset",
    summary: config.description,
    content: serializeStackTemplate(config),
    format: "json",
    fileName: `${slug}.stack.json`,
    targetTools: config.targetTools,
    tags,
    pinned,
  }
}

function resolveTemplatePrompt(
  config: StackTemplateConfig,
  projectName: string,
  style: PromptStyle
): string {
  if (
    config.customContent &&
    !projectName.trim() &&
    style === config.promptStyle
  ) {
    return config.customContent
  }
  return generateStackPrompt({
    templateName: config.name,
    projectName: projectName.trim(),
    projectGoal: config.defaultGoal,
    selectedIds: config.selectedIds,
    customItems: config.customItems,
    style,
    extraConstraints: config.extraConstraints,
    setupCommands: config.setupCommands,
    askDiscovery: true,
  })
}

function TemplateDetailsModal({
  template,
  open,
  onOpenChange,
  onEditStack,
  onDuplicateWithContent,
  onSaveInlineUpdate,
  onDelete,
  onSavePrompt,
}: {
  template: SavedTemplateItem
  open: boolean
  onOpenChange: (open: boolean) => void
  onEditStack: () => void
  onDuplicateWithContent: (editedText: string, style: PromptStyle) => void
  onSaveInlineUpdate: (
    editedText: string,
    style: PromptStyle
  ) => Promise<void>
  onDelete: () => void
  onSavePrompt: (
    promptText: string,
    projectName: string,
    style: PromptStyle
  ) => Promise<void>
}) {
  const [projectName, setProjectName] = React.useState("")
  const [projectGoal, setProjectGoal] = React.useState("")
  const [askDiscovery, setAskDiscovery] = React.useState(true)
  const [promptStyle, setPromptStyle] = React.useState<PromptStyle>(
    template.config.promptStyle
  )
  const [editedContent, setEditedContent] = React.useState<string | null>(
    template.config.customContent ?? null
  )
  const [activeTab, setActiveTab] = React.useState<"readable" | "edit" | "raw">(
    "readable"
  )
  const [copied, setCopied] = React.useState(false)
  const [copiedCommands, setCopiedCommands] = React.useState(false)
  const [savingPrompt, setSavingPrompt] = React.useState(false)
  const [savingTemplate, setSavingTemplate] = React.useState(false)

  const groupedLayers = React.useMemo(
    () =>
      STACK_LAYERS.map((layer) => ({
        title: layer.title,
        items: layer.options.filter((opt) =>
          template.config.selectedIds.includes(opt.id)
        ),
      })).filter((group) => group.items.length > 0),
    [template.config.selectedIds]
  )

  const setupCommandsText = React.useMemo(
    () =>
      (
        template.config.setupCommands?.trim() ||
        getDefaultSetupCommands(template.config.selectedIds)
      ).trim(),
    [template.config.setupCommands, template.config.selectedIds]
  )

  const autoGeneratedPrompt = React.useMemo(
    () =>
      generateStackPrompt({
        templateName: template.config.name,
        projectName: projectName.trim(),
        projectGoal: projectGoal.trim() || template.config.defaultGoal,
        selectedIds: template.config.selectedIds,
        customItems: template.config.customItems,
        style: promptStyle,
        extraConstraints: template.config.extraConstraints,
        setupCommands: template.config.setupCommands,
        askDiscovery,
      }),
    [projectName, projectGoal, askDiscovery, promptStyle, template.config]
  )

  const activeContent = editedContent ?? autoGeneratedPrompt
  const isDirtyCustom =
    editedContent !== null &&
    editedContent !== (template.config.customContent ?? autoGeneratedPrompt)
  const lineCount = React.useMemo(
    () => activeContent.split(/\r?\n/).length,
    [activeContent]
  )
  const wordCount = React.useMemo(
    () => activeContent.trim().split(/\s+/).filter(Boolean).length,
    [activeContent]
  )

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeContent)
      setCopied(true)
      toast.success(`Copied "${template.config.name}" instructions`)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      toast.error("Could not access clipboard")
    }
  }

  const handleCopyCommands = async () => {
    if (!setupCommandsText) return
    try {
      await navigator.clipboard.writeText(setupCommandsText)
      setCopiedCommands(true)
      toast.success("Copied setup commands")
      window.setTimeout(() => setCopiedCommands(false), 1500)
    } catch {
      toast.error("Could not access clipboard")
    }
  }

  const handleDownload = () => {
    const meta = PROMPT_STYLE_META[promptStyle]
    const prefix = slugifyTag(projectName.trim() || template.config.name)
    const filename =
      promptStyle === "agents-md" ? "AGENTS.md" : `${prefix}-${meta.fileName}`
    downloadMarkdown(filename, activeContent)
    toast.success(`Downloaded ${filename}`)
  }

  const handleSavePromptClick = async () => {
    try {
      setSavingPrompt(true)
      await onSavePrompt(activeContent, projectName, promptStyle)
    } finally {
      setSavingPrompt(false)
    }
  }

  const handleSaveInlineTemplate = async () => {
    try {
      setSavingTemplate(true)
      await onSaveInlineUpdate(activeContent, promptStyle)
    } finally {
      setSavingTemplate(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[calc(100dvh-1.5rem)] w-[calc(100vw-1.5rem)] max-w-none flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-[calc(100vw-1.5rem)]">
        <DialogHeader className="shrink-0 border-b px-6 py-4 pr-14">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{template.badge}</Badge>
            <Badge variant="outline">
              {template.config.selectedIds.length +
                template.config.customItems.length}{" "}
              technologies
            </Badge>
            <Badge variant="outline" className="font-mono text-[11px]">
              {PROMPT_STYLE_META[promptStyle].fileName}
            </Badge>
            <Badge variant="outline" className="text-[11px]">
              {lineCount} lines
            </Badge>
            <Badge variant="outline" className="text-[11px]">
              {wordCount} words
            </Badge>
            {editedContent !== null && (
              <Badge variant="default" className="text-[11px]">
                Customized Instructions
              </Badge>
            )}
          </div>
          <DialogTitle className="pt-1 text-xl">
            {template.config.name}
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed">
            {template.config.description}
          </DialogDescription>
        </DialogHeader>

        {/* Clean 3-Column Full-Viewport Workbench */}
        <div className="grid min-h-0 flex-1 grid-cols-1 divide-y overflow-hidden lg:grid-cols-[290px_1fr] lg:divide-x lg:divide-y-0 xl:grid-cols-[290px_1fr_360px]">
          {/* Column 1 (Left): Quick Setup, Goal, Constraints & Target AI Tools */}
          <div className="min-h-0 space-y-5 overflow-y-auto bg-muted/15 px-5 py-5">
            <div className="space-y-3">
              <p className="text-xs font-medium text-muted-foreground">
                Project Configuration
              </p>
              <div className="grid gap-1.5">
                <Label htmlFor="detail-project-name" className="text-xs">
                  New Project Name{" "}
                  <span className="text-muted-foreground">(optional)</span>
                </Label>
                <Input
                  id="detail-project-name"
                  placeholder="Leave blank to ask in AI modal"
                  value={projectName}
                  onChange={(e) => {
                    setProjectName(e.target.value)
                    if (editedContent !== null) {
                      setEditedContent(null)
                    }
                  }}
                />
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="detail-project-goal" className="text-xs">
                  Problem &amp; Goal{" "}
                  <span className="text-muted-foreground">(optional)</span>
                </Label>
                <Textarea
                  id="detail-project-goal"
                  rows={2}
                  placeholder="What problem will it solve? Leave blank to ask first..."
                  value={projectGoal}
                  onChange={(e) => {
                    setProjectGoal(e.target.value)
                    if (editedContent !== null) {
                      setEditedContent(null)
                    }
                  }}
                  className="text-xs"
                />
              </div>

              <div className="flex items-start justify-between gap-3 rounded-lg border bg-background/60 px-3 py-2.5">
                <div className="space-y-0.5">
                  <Label
                    htmlFor="detail-ask-discovery"
                    className="text-xs font-medium"
                  >
                    Ask Discovery Modal First
                  </Label>
                  <p className="text-[11px] leading-snug text-muted-foreground">
                    Instructs AI to ask project goals &amp; build an interactive
                    initial draft layout before coding.
                  </p>
                </div>
                <Switch
                  id="detail-ask-discovery"
                  checked={askDiscovery}
                  onCheckedChange={(checked) => {
                    setAskDiscovery(Boolean(checked))
                    if (editedContent !== null) {
                      setEditedContent(null)
                    }
                  }}
                />
              </div>

              <div className="grid gap-1.5">
                <Label className="text-xs">Prompt Output Style</Label>
                <Select
                  value={promptStyle}
                  onValueChange={(value) => {
                    if (!value) return
                    setPromptStyle(value as PromptStyle)
                    setEditedContent(null)
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue>
                      {PROMPT_STYLE_META[promptStyle].label}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(PROMPT_STYLE_META) as PromptStyle[]).map(
                      (key) => (
                        <SelectItem key={key} value={key}>
                          {PROMPT_STYLE_META[key].label}
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  {PROMPT_STYLE_META[promptStyle].description}
                </p>
              </div>
            </div>

            {template.config.defaultGoal && (
              <>
                <Separator />
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-muted-foreground">
                    Default Goal
                  </p>
                  <p className="text-xs leading-relaxed text-foreground/85">
                    {template.config.defaultGoal}
                  </p>
                </div>
              </>
            )}

            {template.config.extraConstraints && (
              <>
                <Separator />
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-muted-foreground">
                    Constraints &amp; Guardrails
                  </p>
                  <p className="text-xs leading-relaxed text-foreground/85">
                    {template.config.extraConstraints}
                  </p>
                </div>
              </>
            )}

            {template.config.targetTools.length > 0 && (
              <>
                <Separator />
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">
                    Target AI Tools
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {template.config.targetTools.map((tool) => (
                      <Badge
                        key={tool}
                        variant="secondary"
                        className="text-[11px]"
                      >
                        {tool}
                      </Badge>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className="space-y-3 xl:hidden">
              <Separator />
              <p className="text-xs font-medium text-muted-foreground">
                Tech Stack
              </p>
              {groupedLayers.map((group) => (
                <div key={group.title} className="space-y-1.5">
                  <p className="text-xs font-medium text-foreground">
                    {group.title}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {group.items.map((item) => (
                      <Badge
                        key={item.id}
                        variant="outline"
                        className="bg-background text-[11px]"
                      >
                        {item.label}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Column 2 (Center): Spacious Readable / Edit Instructions / Raw Canvas */}
          <div className="flex min-h-0 flex-col overflow-hidden px-6 py-5">
            <Tabs
              value={activeTab}
              onValueChange={(value) => {
                if (value)
                  setActiveTab(value as "readable" | "edit" | "raw")
              }}
              className="flex min-h-0 flex-1 flex-col gap-3"
            >
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
                <TabsList>
                  <TabsTrigger value="readable">
                    <FileTextIcon />
                    Readable
                  </TabsTrigger>
                  <TabsTrigger value="edit">
                    <FilePenLineIcon />
                    Edit Instructions
                  </TabsTrigger>
                  <TabsTrigger value="raw">
                    <CodeIcon />
                    Raw Source
                  </TabsTrigger>
                </TabsList>

                <div className="flex items-center gap-2">
                  {editedContent !== null && (
                    <Button
                      type="button"
                      size="xs"
                      variant="ghost"
                      onClick={() => {
                        setEditedContent(null)
                        toast.info("Reset instructions to auto-generated")
                      }}
                    >
                      <RotateCcwIcon data-icon="inline-start" />
                      Reset to Auto
                    </Button>
                  )}
                  <span className="text-xs text-muted-foreground">
                    {lineCount} lines
                  </span>
                </div>
              </div>

              <TabsContent
                value="readable"
                className="min-h-0 flex-1 overflow-y-auto rounded-2xl border border-border bg-card/60 p-6"
              >
                <FormattedMarkdown content={activeContent} />
              </TabsContent>

              <TabsContent
                value="edit"
                className="flex min-h-0 flex-1 flex-col gap-2"
              >
                <p className="text-xs text-muted-foreground">
                  Edit CLI commands, scaffolding steps, or rules directly. Click{" "}
                  <span className="font-medium text-foreground">
                    Save Template Changes
                  </span>{" "}
                  below to update this template permanently in Convex.
                </p>
                <Textarea
                  value={activeContent}
                  onChange={(e) => setEditedContent(e.target.value)}
                  className="min-h-0 flex-1 resize-none rounded-2xl font-mono text-xs leading-6"
                  placeholder="Edit prompt instructions and setup commands..."
                />
              </TabsContent>

              <TabsContent
                value="raw"
                className="min-h-0 flex-1 overflow-y-auto"
              >
                <pre className="overflow-x-auto rounded-2xl border border-border bg-muted/40 p-5 font-mono text-[13px] leading-6 whitespace-pre-wrap text-foreground/90">
                  {activeContent}
                </pre>
              </TabsContent>
            </Tabs>
          </div>

          {/* Column 3 (Right, xl+): Quick CLI Commands + Detailed Tech Stack Roles */}
          <div className="hidden min-h-0 space-y-5 overflow-y-auto bg-muted/15 px-5 py-5 xl:block">
            {setupCommandsText && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <TerminalIcon className="size-3.5" />
                    Quick Setup Commands
                  </p>
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    onClick={() => void handleCopyCommands()}
                  >
                    {copiedCommands ? (
                      <CheckIcon data-icon="inline-start" />
                    ) : (
                      <CopyIcon data-icon="inline-start" />
                    )}
                    {copiedCommands ? "Copied" : "Copy"}
                  </Button>
                </div>
                <pre className="overflow-x-auto rounded-xl border border-border bg-card p-3 font-mono text-[11px] leading-5 whitespace-pre-wrap text-foreground/90">
                  {setupCommandsText}
                </pre>
              </div>
            )}

            <div className="space-y-3">
              <p className="text-xs font-medium text-muted-foreground">
                Tech Stack Details
              </p>

              <div className="space-y-3">
                {groupedLayers.map((group) => (
                  <div
                    key={group.title}
                    className="space-y-2 rounded-xl border border-border/80 bg-card/70 p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-foreground">
                        {group.title}
                      </p>
                      <Badge variant="outline" className="text-[10px]">
                        {group.items.length}
                      </Badge>
                    </div>
                    <ul className="space-y-2">
                      {group.items.map((item) => (
                        <li key={item.id} className="space-y-0.5">
                          <p className="text-xs font-medium text-foreground">
                            {item.label}
                          </p>
                          <p className="text-[11px] leading-snug text-muted-foreground">
                            {item.note}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}

                {template.config.customItems.length > 0 && (
                  <div className="space-y-2 rounded-xl border border-border/80 bg-card/70 p-3.5">
                    <p className="text-xs font-semibold text-foreground">
                      Additional Tools
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {template.config.customItems.map((item) => (
                        <Badge
                          key={item}
                          variant="secondary"
                          className="text-[11px]"
                        >
                          {item}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="shrink-0 flex-wrap items-center justify-between gap-2 border-t px-6 py-3.5 sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" onClick={() => void handleCopy()}>
              {copied ? (
                <CheckIcon data-icon="inline-start" />
              ) : (
                <CopyIcon data-icon="inline-start" />
              )}
              {copied ? "Copied" : "Copy Prompt"}
            </Button>
            <Button size="sm" variant="outline" onClick={handleDownload}>
              <DownloadIcon data-icon="inline-start" />
              Download .md
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => void handleSavePromptClick()}
              disabled={savingPrompt}
            >
              <BookmarkPlusIcon data-icon="inline-start" />
              {savingPrompt ? "Saving..." : "Save Prompt"}
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isDirtyCustom && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => void handleSaveInlineTemplate()}
                disabled={savingTemplate}
              >
                <SaveIcon data-icon="inline-start" />
                {savingTemplate ? "Updating..." : "Save Template Changes"}
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                onDuplicateWithContent(activeContent, promptStyle)
              }
            >
              <CopyPlusIcon data-icon="inline-start" />
              Duplicate
            </Button>
            <Button size="sm" variant="outline" onClick={onEditStack}>
              <PencilIcon data-icon="inline-start" />
              Edit Stack
            </Button>
            <Button size="sm" variant="destructive" onClick={onDelete}>
              <Trash2Icon data-icon="inline-start" />
              Delete
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function StackBuilder() {
  const {
    entries,
    isLoading,
    createEntry,
    updateEntry,
    togglePin,
    deleteEntry,
    importEntries,
  } = useEntries()

  const [filter, setFilter] = React.useState<TemplateFilter>("all")
  const [query, setQuery] = React.useState("")
  const [copiedId, setCopiedId] = React.useState<string | null>(null)
  const [seeding, setSeeding] = React.useState(false)
  const searchInputRef = React.useRef<HTMLInputElement>(null)
  useSearchShortcut(searchInputRef)

  // Details modal state
  const [selectedId, setSelectedId] = React.useState<string | null>(null)

  // Delete confirmation modal state
  const [pendingDelete, setPendingDelete] =
    React.useState<SavedTemplateItem | null>(null)
  const [deleting, setDeleting] = React.useState(false)

  // Create / Edit CRUD modal state
  const [editorOpen, setEditorOpen] = React.useState(false)
  const [editorSession, setEditorSession] = React.useState(0)
  const [editorMode, setEditorMode] = React.useState<"create" | "edit">(
    "create"
  )
  const [editingEntry, setEditingEntry] = React.useState<HarnessEntry | null>(
    null
  )
  const [editorInitialConfig, setEditorInitialConfig] =
    React.useState<StackTemplateConfig | null>(null)

  const templates = React.useMemo<SavedTemplateItem[]>(() => {
    const list: SavedTemplateItem[] = []
    for (const entry of entries) {
      const config = parseStackTemplateEntry(entry)
      if (config) {
        list.push({
          entry,
          config,
          badge: config.badge || "Stack Template",
        })
      }
    }
    return list.sort((a, b) => {
      if (a.entry.pinned !== b.entry.pinned) return a.entry.pinned ? -1 : 1
      return b.entry.updatedAt - a.entry.updatedAt
    })
  }, [entries])

  const pinnedCount = React.useMemo(
    () => templates.filter((item) => item.entry.pinned).length,
    [templates]
  )

  const selectedTemplate = React.useMemo(
    () => templates.find((item) => item.entry._id === selectedId) ?? null,
    [templates, selectedId]
  )

  const filteredTemplates = React.useMemo(() => {
    const base =
      filter === "pinned"
        ? templates.filter((item) => item.entry.pinned)
        : templates

    const q = query.trim().toLowerCase()
    if (!q) return base

    return base.filter((item) => {
      const techLabels = [
        ...item.config.selectedIds.map(getOptionLabel),
        ...item.config.customItems,
      ]
      return (
        item.config.name.toLowerCase().includes(q) ||
        item.config.description.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q) ||
        techLabels.some((label) => label.toLowerCase().includes(q))
      )
    })
  }, [filter, query, templates])

  const openCreateModal = (prefill?: StackTemplateConfig | null) => {
    setEditorMode("create")
    setEditingEntry(null)
    setEditorInitialConfig(prefill ?? null)
    setEditorSession((n) => n + 1)
    setEditorOpen(true)
  }

  const openEditModal = (item: SavedTemplateItem) => {
    setEditorMode("edit")
    setEditingEntry(item.entry)
    setEditorInitialConfig(item.config)
    setEditorSession((n) => n + 1)
    setEditorOpen(true)
  }

  const handleSaveTemplate = async (
    config: StackTemplateConfig,
    pinned: boolean
  ) => {
    const payload = buildEntryPayloadFromConfig(
      {
        ...config,
        badge: config.badge || "Custom Stack",
      },
      pinned
    )
    if (editorMode === "edit" && editingEntry) {
      await updateEntry(editingEntry._id, payload)
    } else {
      await createEntry(payload)
    }
  }

  const handleInlineTemplateUpdate = async (
    item: SavedTemplateItem,
    editedText: string,
    style: PromptStyle
  ) => {
    const nextConfig: StackTemplateConfig = {
      ...item.config,
      promptStyle: style,
      customContent: editedText.trim() || undefined,
    }
    const payload = buildEntryPayloadFromConfig(nextConfig, item.entry.pinned)
    await updateEntry(item.entry._id, payload)
  }

  const handleQuickCopy = async (item: SavedTemplateItem) => {
    const promptText = resolveTemplatePrompt(
      item.config,
      "",
      item.config.promptStyle
    )

    try {
      await navigator.clipboard.writeText(promptText)
      setCopiedId(item.entry._id)
      toast.success(`Copied "${item.config.name}" prompt`)
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === item.entry._id ? null : curr))
      }, 1500)
    } catch {
      toast.error("Could not access clipboard")
    }
  }

  const handleSavePromptFromDetails = async (
    item: SavedTemplateItem,
    promptText: string,
    projectName: string,
    style: PromptStyle
  ) => {
    const styleMeta = PROMPT_STYLE_META[style]
    const title = projectName.trim()
      ? `${projectName.trim()} — ${styleMeta.label}`
      : `${item.config.name} — ${styleMeta.label}`
    const tags = Array.from(
      new Set([
        STACK_PROMPT_TAG,
        ...item.config.selectedIds.slice(0, 5),
        ...item.config.customItems.map(slugifyTag).filter(Boolean).slice(0, 2),
      ])
    )

    await createEntry({
      title,
      category: styleMeta.category,
      subtype: styleMeta.subtype,
      summary: item.config.defaultGoal || item.config.description,
      content: promptText,
      format: "markdown",
      fileName: styleMeta.fileName,
      targetTools: item.config.targetTools,
      tags,
      pinned: true,
    })
  }

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return
    try {
      setDeleting(true)
      await deleteEntry(pendingDelete.entry._id)
      if (selectedId === pendingDelete.entry._id) {
        setSelectedId(null)
      }
      setPendingDelete(null)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete template"
      )
    } finally {
      setDeleting(false)
    }
  }

  const handleSeedStarters = async () => {
    try {
      setSeeding(true)
      const payloads: CreateEntryInput[] = BUILTIN_STACK_TEMPLATES.map((tpl) =>
        buildEntryPayloadFromConfig(
          {
            version: 1,
            badge: tpl.badge,
            name: tpl.name,
            description: tpl.description,
            selectedIds: tpl.selectedIds,
            customItems: tpl.customItems,
            promptStyle: tpl.promptStyle,
            defaultGoal: tpl.defaultGoal,
            extraConstraints: tpl.extraConstraints,
            targetTools: tpl.targetTools,
          },
          tpl.id === "arcrails-default"
        )
      )
      await importEntries(payloads)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to add starter templates"
      )
    } finally {
      setSeeding(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">
              Stack Templates
            </h1>
            <Badge variant="secondary">
              {filteredTemplates.length}{" "}
              {filteredTemplates.length === 1 ? "template" : "templates"}
            </Badge>
          </div>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Click any stack template to view, edit commands or instructions, and
            copy its setup prompt—or create, edit, and permanently delete
            templates in Convex.
          </p>
        </div>

        <Button size="sm" onClick={() => openCreateModal()}>
          <PlusIcon data-icon="inline-start" />
          New Template
        </Button>
      </div>

      {/* Unified Command Bar */}
      <div className="flex flex-col gap-3 rounded-lg border bg-card p-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            ref={searchInputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setQuery("")
                e.currentTarget.blur()
              }
            }}
            placeholder="Search templates or technologies..."
            className="bg-background pr-10 pl-9"
          />
          <kbd
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline-block"
          >
            /
          </kbd>
        </div>

        <Tabs
          value={filter}
          onValueChange={(value) => {
            if (value) setFilter(value as TemplateFilter)
          }}
        >
          <TabsList>
            <TabsTrigger value="all">All ({templates.length})</TabsTrigger>
            <TabsTrigger value="pinned">Pinned ({pinnedCount})</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {isLoading ? (
        <div className="grid gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} size="sm">
              <CardHeader>
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-full" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-16 w-full rounded-xl" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredTemplates.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
            <div className="flex size-10 items-center justify-center rounded-xl bg-muted">
              <LayersIcon className="size-5 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <p className="font-medium">No matching stack templates</p>
              <p className="max-w-md text-xs text-muted-foreground">
                {templates.length === 0
                  ? "Your Stack Templates collection is empty. Create a custom template or load starter templates into your database."
                  : "Try a different search term or create a new template."}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={() => openCreateModal()}>
                <PlusIcon data-icon="inline-start" />
                Create Template
              </Button>
              {templates.length === 0 && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => void handleSeedStarters()}
                  disabled={seeding}
                >
                  <SparklesIcon data-icon="inline-start" />
                  {seeding ? "Adding Starters..." : "Load Starter Templates"}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
          {filteredTemplates.map((item) => {
            const techLabels = [
              ...item.config.selectedIds.map(getOptionLabel),
              ...item.config.customItems,
            ]
            const isCopied = copiedId === item.entry._id

            return (
              <Card
                key={item.entry._id}
                size="sm"
                className={`flex flex-col justify-between rounded-lg transition-colors hover:border-primary/40 ${
                  item.entry.pinned ? "border-l-2 border-l-primary" : ""
                }`}
              >
                <CardHeader>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="secondary">{item.badge}</Badge>
                    <Badge variant="outline" className="text-[11px]">
                      {techLabels.length} techs
                    </Badge>
                  </div>
                  <CardAction>
                    <div className="flex items-center gap-0.5">
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        aria-label={
                          item.entry.pinned ? "Unpin template" : "Pin template"
                        }
                        onClick={() => void togglePin(item.entry._id)}
                      >
                        <PinIcon
                          className={
                            item.entry.pinned
                              ? "fill-primary text-primary"
                              : "text-muted-foreground"
                          }
                        />
                      </Button>
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        aria-label={`Edit ${item.config.name}`}
                        onClick={() => openEditModal(item)}
                      >
                        <PencilIcon />
                      </Button>
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        aria-label={`Delete ${item.config.name}`}
                        onClick={() => setPendingDelete(item)}
                      >
                        <Trash2Icon className="text-muted-foreground hover:text-destructive" />
                      </Button>
                    </div>
                  </CardAction>

                  <CardTitle className="pt-1">
                    <button
                      type="button"
                      onClick={() => setSelectedId(item.entry._id)}
                      className="line-clamp-1 text-left transition-colors hover:text-primary focus-visible:underline focus-visible:outline-none"
                    >
                      {item.config.name}
                    </button>
                  </CardTitle>
                  <CardDescription className="line-clamp-2 text-xs leading-relaxed">
                    {item.config.description}
                  </CardDescription>
                </CardHeader>

                <CardContent>
                  <button
                    type="button"
                    onClick={() => setSelectedId(item.entry._id)}
                    className="flex w-full flex-wrap gap-1.5 rounded-xl border border-border/70 bg-muted/25 p-3 text-left transition-colors hover:border-primary/35 hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    {techLabels.slice(0, 6).map((label) => (
                      <Badge
                        key={label}
                        variant="outline"
                        className="bg-background/70 text-[11px]"
                      >
                        {label}
                      </Badge>
                    ))}
                    {techLabels.length > 6 && (
                      <Badge
                        variant="ghost"
                        className="text-[11px] text-muted-foreground"
                      >
                        +{techLabels.length - 6} more
                      </Badge>
                    )}
                  </button>
                </CardContent>

                <CardFooter className="justify-between gap-2 border-t">
                  <Button
                    size="xs"
                    variant="default"
                    onClick={() => setSelectedId(item.entry._id)}
                  >
                    <EyeIcon data-icon="inline-start" />
                    View Details
                  </Button>
                  <Button
                    size="xs"
                    variant="secondary"
                    onClick={() => void handleQuickCopy(item)}
                  >
                    {isCopied ? (
                      <CheckIcon data-icon="inline-start" />
                    ) : (
                      <CopyIcon data-icon="inline-start" />
                    )}
                    {isCopied ? "Copied" : "Copy Prompt"}
                  </Button>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      )}

      {/* Wide 3-Column Template Details & Editable Instructions Modal */}
      {selectedTemplate && (
        <TemplateDetailsModal
          key={`${selectedTemplate.entry._id}-${selectedTemplate.entry.updatedAt}`}
          template={selectedTemplate}
          open={selectedTemplate !== null}
          onOpenChange={(open) => {
            if (!open) setSelectedId(null)
          }}
          onEditStack={() => {
            const target = selectedTemplate
            setSelectedId(null)
            openEditModal(target)
          }}
          onDuplicateWithContent={(editedText, style) => {
            const target = selectedTemplate
            setSelectedId(null)
            openCreateModal({
              ...target.config,
              name: `${target.config.name} (Copy)`,
              promptStyle: style,
              customContent: editedText,
            })
          }}
          onSaveInlineUpdate={(editedText, style) =>
            handleInlineTemplateUpdate(selectedTemplate, editedText, style)
          }
          onDelete={() => setPendingDelete(selectedTemplate)}
          onSavePrompt={(promptText, projectName, style) =>
            handleSavePromptFromDetails(
              selectedTemplate,
              promptText,
              projectName,
              style
            )
          }
        />
      )}

      {/* Confirm Permanent Delete Template Dialog */}
      <Dialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Stack Template Permanently?</DialogTitle>
            <DialogDescription>
              This will permanently delete &ldquo;
              {pendingDelete?.config.name ?? ""}&rdquo; from your database. This
              action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPendingDelete(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => void handleConfirmDelete()}
              disabled={deleting}
            >
              <Trash2Icon data-icon="inline-start" />
              {deleting ? "Deleting..." : "Delete Permanently"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Wide 3-Column Create / Edit Template CRUD Modal */}
      <StackTemplateDialog
        key={editorSession}
        open={editorOpen}
        onOpenChange={setEditorOpen}
        mode={editorMode}
        initialConfig={editorInitialConfig}
        initialPinned={editingEntry?.pinned ?? false}
        onSave={handleSaveTemplate}
      />
    </div>
  )
}
