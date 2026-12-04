"use client"

import * as React from "react"
import {
  CheckIcon,
  PlusIcon,
  RotateCcwIcon,
  SparklesIcon,
  TerminalIcon,
  XIcon,
} from "lucide-react"
import { toast } from "sonner"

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
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  PROMPT_STYLE_META,
  STACK_LAYERS,
  generateStackPrompt,
  getDefaultSetupCommands,
  type PromptStyle,
  type StackTemplateConfig,
} from "@/lib/stacks"
import { TARGET_TOOL_PRESETS } from "@/lib/types"

export interface StackTemplateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: "create" | "edit"
  initialConfig?: StackTemplateConfig | null
  initialPinned?: boolean
  onSave: (
    config: StackTemplateConfig,
    pinned: boolean
  ) => Promise<void> | void
}

export function StackTemplateDialog({
  open,
  onOpenChange,
  mode,
  initialConfig,
  initialPinned = true,
  onSave,
}: StackTemplateDialogProps) {
  const defaultIds = initialConfig?.selectedIds ?? [
    "nextjs",
    "typescript",
    "tailwind-v4",
    "shadcn-baseui",
  ]
  const initialAutoCommands = getDefaultSetupCommands(defaultIds)
  const initialHasCustomCommands = Boolean(
    initialConfig?.setupCommands?.trim() &&
      initialConfig.setupCommands.trim() !== initialAutoCommands.trim()
  )

  const [name, setName] = React.useState(initialConfig?.name ?? "")
  const [description, setDescription] = React.useState(
    initialConfig?.description ?? ""
  )
  const [promptStyle, setPromptStyle] = React.useState<PromptStyle>(
    initialConfig?.promptStyle ?? "bootstrap"
  )
  const [defaultGoal, setDefaultGoal] = React.useState(
    initialConfig?.defaultGoal ?? ""
  )
  const [extraConstraints, setExtraConstraints] = React.useState(
    initialConfig?.extraConstraints ?? ""
  )
  const [selectedIds, setSelectedIds] = React.useState<string[]>(defaultIds)
  const [customItems, setCustomItems] = React.useState<string[]>(
    initialConfig?.customItems ?? []
  )
  const [customInput, setCustomInput] = React.useState("")
  const [targetTools, setTargetTools] = React.useState<string[]>(
    initialConfig?.targetTools ?? ["Antigravity", "Claude Code", "Cursor"]
  )
  const [setupCommands, setSetupCommands] = React.useState(
    initialHasCustomCommands
      ? (initialConfig?.setupCommands ?? initialAutoCommands)
      : initialAutoCommands
  )
  const [commandsCustomized, setCommandsCustomized] = React.useState(
    initialHasCustomCommands
  )
  const [customContent, setCustomContent] = React.useState(
    initialConfig?.customContent ?? ""
  )
  const [previewGenerated, setPreviewGenerated] = React.useState(false)
  const [pinned, setPinned] = React.useState(initialPinned)
  const [saving, setSaving] = React.useState(false)

  const totalSelected = selectedIds.length + customItems.length

  const generatedPromptPreview = React.useMemo(
    () =>
      generateStackPrompt({
        templateName: name.trim() || undefined,
        projectName: "",
        projectGoal: defaultGoal,
        selectedIds,
        customItems,
        style: promptStyle,
        extraConstraints,
        setupCommands,
        askDiscovery: true,
      }),
    [
      name,
      defaultGoal,
      selectedIds,
      customItems,
      promptStyle,
      extraConstraints,
      setupCommands,
    ]
  )

  const displayedCustomContent = previewGenerated
    ? generatedPromptPreview
    : customContent

  const toggleStackOption = (id: string) => {
    const nextSelectedIds = selectedIds.includes(id)
      ? selectedIds.filter((item) => item !== id)
      : [...selectedIds, id]

    setSelectedIds(nextSelectedIds)

    if (!commandsCustomized) {
      setSetupCommands(getDefaultSetupCommands(nextSelectedIds))
    }
  }

  const toggleTargetTool = (tool: string) => {
    setTargetTools((prev) =>
      prev.includes(tool) ? prev.filter((t) => t !== tool) : [...prev, tool]
    )
  }

  const handleAddCustomItem = () => {
    const trimmed = customInput.trim()
    if (!trimmed) return
    if (
      customItems.some((item) => item.toLowerCase() === trimmed.toLowerCase())
    ) {
      toast.info(`"${trimmed}" is already added`)
      return
    }
    setCustomItems((prev) => [...prev, trimmed])
    setCustomInput("")
  }

  const handleGenerateIntoEditor = () => {
    setPreviewGenerated(true)
    toast.info("Generated live preview from your stack selection")
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!name.trim()) {
      toast.error("Template name is required")
      return
    }
    if (totalSelected === 0) {
      toast.error("Select at least one tech stack item")
      return
    }

    const config: StackTemplateConfig = {
      version: 1,
      name: name.trim(),
      description:
        description.trim() ||
        `Reusable stack template (${totalSelected} technologies).`,
      selectedIds,
      customItems,
      promptStyle,
      defaultGoal: defaultGoal.trim(),
      extraConstraints: extraConstraints.trim(),
      targetTools,
      setupCommands: setupCommands.trim(),
      customContent: previewGenerated
        ? undefined
        : customContent.trim() || undefined,
    }

    try {
      setSaving(true)
      await onSave(config, pinned)
      onOpenChange(false)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to save template"
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[calc(100dvh-1.5rem)] w-[calc(100vw-1.5rem)] max-w-none flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-[calc(100vw-1.5rem)]">
        <DialogHeader className="shrink-0 border-b px-6 py-4 pr-14">
          <div className="flex flex-wrap items-center gap-2">
            <DialogTitle>
              {mode === "edit"
                ? "Edit Stack Template"
                : "Create Stack Template"}
            </DialogTitle>
            <Badge variant="secondary">{totalSelected} techs selected</Badge>
          </div>
          <DialogDescription>
            Configure template details on the left, pick tech stack layers in
            the center, and edit setup commands or custom instructions on the
            right.
          </DialogDescription>
        </DialogHeader>

        <form
          id="stack-template-form"
          onSubmit={handleSubmit}
          className="grid min-h-0 flex-1 grid-cols-1 divide-y overflow-hidden lg:grid-cols-[320px_1fr] lg:divide-x lg:divide-y-0 xl:grid-cols-[320px_1fr_1fr]"
        >
          {/* Column 1 (Left): Template Metadata & Defaults */}
          <div className="min-h-0 space-y-4 overflow-y-auto bg-muted/15 px-5 py-5">
            <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              Template Info
            </p>
            <div className="grid gap-1.5">
              <Label htmlFor="tpl-name">Template Name</Label>
              <Input
                id="tpl-name"
                placeholder="e.g. My Go-To SaaS Stack"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-1.5">
              <Label>Default Prompt Style</Label>
              <Select
                value={promptStyle}
                onValueChange={(value) => {
                  if (value) setPromptStyle(value as PromptStyle)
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
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="tpl-description">Short Description</Label>
              <Textarea
                id="tpl-description"
                rows={2}
                placeholder="When to use this stack template..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="tpl-goal">
                Default Goal{" "}
                <span className="text-muted-foreground">(optional)</span>
              </Label>
              <Textarea
                id="tpl-goal"
                rows={3}
                placeholder="e.g. Build a multi-tenant SaaS with realtime sync..."
                value={defaultGoal}
                onChange={(e) => setDefaultGoal(e.target.value)}
              />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="tpl-constraints">
                Extra Constraints{" "}
                <span className="text-muted-foreground">(optional)</span>
              </Label>
              <Textarea
                id="tpl-constraints"
                rows={3}
                placeholder="e.g. Strict TS, dark mode, .env.example..."
                value={extraConstraints}
                onChange={(e) => setExtraConstraints(e.target.value)}
              />
            </div>

            <Separator />

            <div className="grid gap-1.5">
              <Label>Target AI Tools</Label>
              <div className="flex flex-wrap gap-1.5">
                {TARGET_TOOL_PRESETS.map((tool) => {
                  const active = targetTools.includes(tool)
                  return (
                    <button
                      key={tool}
                      type="button"
                      onClick={() => toggleTargetTool(tool)}
                      className="focus:outline-none"
                    >
                      <Badge variant={active ? "default" : "outline"}>
                        {tool}
                      </Badge>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border bg-card/70 px-3.5 py-2.5">
              <div>
                <Label htmlFor="tpl-pin" className="text-xs font-medium">
                  Pin in library
                </Label>
                <p className="text-[11px] text-muted-foreground">
                  Keep pinned for fast access.
                </p>
              </div>
              <Switch
                id="tpl-pin"
                checked={pinned}
                onCheckedChange={setPinned}
              />
            </div>
          </div>

          {/* Column 2 (Center): Interactive Tech Stack Layers */}
          <div className="min-h-0 space-y-3.5 overflow-y-auto px-5 py-5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                Tech Stack Layers
              </p>
              <Badge variant="secondary" className="text-[11px]">
                {totalSelected} selected
              </Badge>
            </div>

            {STACK_LAYERS.map((layer) => {
              const count = layer.options.filter((opt) =>
                selectedIds.includes(opt.id)
              ).length
              return (
                <div
                  key={layer.id}
                  className="space-y-2.5 rounded-xl border bg-muted/20 p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-foreground">
                        {layer.title}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {layer.description}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-[11px]">
                      {count}
                    </Badge>
                  </div>
                  <div className="grid gap-1.5 sm:grid-cols-2">
                    {layer.options.map((option) => {
                      const active = selectedIds.includes(option.id)
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => toggleStackOption(option.id)}
                          aria-pressed={active}
                          className={
                            active
                              ? "flex items-start gap-2 rounded-lg border border-primary bg-primary/10 px-2.5 py-2 text-left transition-colors"
                              : "flex items-start gap-2 rounded-lg border border-border bg-card px-2.5 py-2 text-left transition-colors hover:border-primary/40"
                          }
                        >
                          <span
                            className={
                              active
                                ? "mt-0.5 flex size-3.5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
                                : "mt-0.5 flex size-3.5 shrink-0 items-center justify-center rounded-full border border-muted-foreground/40"
                            }
                          >
                            {active && <CheckIcon className="size-2.5" />}
                          </span>
                          <span className="min-w-0">
                            <span className="block text-xs font-medium text-foreground">
                              {option.label}
                            </span>
                            <span className="block line-clamp-1 text-[10px] text-muted-foreground">
                              {option.note}
                            </span>
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })}

            <div className="space-y-2 rounded-xl border bg-muted/20 p-3.5">
              <p className="text-xs font-semibold text-foreground">
                Custom Stack Items
              </p>
              <div className="flex gap-2">
                <Input
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      handleAddCustomItem()
                    }
                  }}
                  placeholder="e.g. Resend, Redis, Playwright..."
                />
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={handleAddCustomItem}
                >
                  <PlusIcon data-icon="inline-start" />
                  Add
                </Button>
              </div>
              {customItems.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {customItems.map((item) => (
                    <Badge
                      key={item}
                      variant="secondary"
                      className="gap-1 pr-1"
                    >
                      {item}
                      <button
                        type="button"
                        aria-label={`Remove ${item}`}
                        onClick={() =>
                          setCustomItems((prev) =>
                            prev.filter((existing) => existing !== item)
                          )
                        }
                        className="rounded-full p-0.5 hover:bg-foreground/10"
                      >
                        <XIcon className="size-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Column 3 (Right): Editable Setup Commands + Custom Prompt/Instructions */}
          <div className="flex min-h-0 flex-col gap-4 overflow-y-auto px-5 py-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Label
                    htmlFor="tpl-commands"
                    className="flex items-center gap-1.5"
                  >
                    <TerminalIcon className="size-3.5 text-muted-foreground" />
                    Setup Commands
                  </Label>
                  <Badge
                    variant={commandsCustomized ? "outline" : "secondary"}
                    className="text-[10px]"
                  >
                    {commandsCustomized ? "Custom" : "Auto-Synced"}
                  </Badge>
                </div>
                {commandsCustomized && (
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    onClick={() => {
                      setSetupCommands(getDefaultSetupCommands(selectedIds))
                      setCommandsCustomized(false)
                      toast.info("Reset commands to match selected stack")
                    }}
                  >
                    <RotateCcwIcon data-icon="inline-start" />
                    Reset to Auto
                  </Button>
                )}
              </div>
              <Textarea
                id="tpl-commands"
                rows={5}
                placeholder="npx create-next-app@latest my-app&#10;npm install convex&#10;npx shadcn@latest init"
                value={setupCommands}
                onChange={(e) => {
                  const nextCommands = e.target.value
                  const isCustom =
                    nextCommands.trim() !==
                    getDefaultSetupCommands(selectedIds).trim()
                  setSetupCommands(nextCommands)
                  setCommandsCustomized(isCustom)
                }}
                className="font-mono text-xs leading-relaxed"
              />
            </div>

            <div className="flex min-h-0 flex-1 flex-col space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="tpl-custom-content">
                    Custom Instructions / Prompt Override
                  </Label>
                  {displayedCustomContent.trim() && (
                    <Badge variant="outline" className="text-[10px]">
                      {previewGenerated ? "Auto-Synced Preview" : "Custom"}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    size="xs"
                    variant="secondary"
                    onClick={handleGenerateIntoEditor}
                  >
                    <SparklesIcon data-icon="inline-start" />
                    Generate from Stack
                  </Button>
                  {displayedCustomContent.trim() && (
                    <Button
                      type="button"
                      size="xs"
                      variant="ghost"
                      onClick={() => {
                        setCustomContent("")
                        setPreviewGenerated(false)
                      }}
                    >
                      Clear
                    </Button>
                  )}
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Leave blank to auto-generate dynamically from your stack and
                commands, or click{" "}
                <span className="font-medium text-foreground">
                  Generate from Stack
                </span>{" "}
                to preview and customize every line.
              </p>
              <Textarea
                id="tpl-custom-content"
                rows={14}
                placeholder="Optional: paste or edit custom Markdown instructions & CLI steps for this template..."
                value={displayedCustomContent}
                onChange={(e) => {
                  setCustomContent(e.target.value)
                  setPreviewGenerated(false)
                }}
                className="min-h-[260px] flex-1 font-mono text-xs leading-6"
              />
            </div>
          </div>
        </form>

        <DialogFooter className="shrink-0 border-t px-6 py-3.5">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="stack-template-form"
            disabled={saving || totalSelected === 0}
          >
            {saving
              ? "Saving..."
              : mode === "edit"
                ? "Save Changes"
                : "Create Template"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
