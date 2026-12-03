"use client"

import * as React from "react"
import Link from "next/link"
import {
  BookmarkPlusIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  LayersIcon,
  PencilIcon,
  PlusIcon,
  RotateCcwIcon,
  SparklesIcon,
  WandSparklesIcon,
  XIcon,
} from "lucide-react"
import { toast } from "sonner"

import { useEntries } from "@/components/entries-provider"
import { EntryContentViewer } from "@/components/entry-content-viewer"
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
  STACK_PRESETS,
  generateStackPrompt,
  getOptionLabel,
  type PromptStyle,
} from "@/lib/stacks"
import { TARGET_TOOL_PRESETS } from "@/lib/types"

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

export function StackBuilder() {
  const { entries, createEntry, openEditDialog } = useEntries()

  const [projectName, setProjectName] = React.useState("")
  const [projectGoal, setProjectGoal] = React.useState("")
  const [extraConstraints, setExtraConstraints] = React.useState("")
  const [promptStyle, setPromptStyle] = React.useState<PromptStyle>("bootstrap")
  const [selectedIds, setSelectedIds] = React.useState<string[]>(
    STACK_PRESETS[0].items
  )
  const [customItems, setCustomItems] = React.useState<string[]>([])
  const [customInput, setCustomInput] = React.useState("")
  const [targetTools, setTargetTools] = React.useState<string[]>([
    "Antigravity",
    "Claude Code",
    "Cursor",
  ])
  const [pinOnSave, setPinOnSave] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [copiedPrompt, setCopiedPrompt] = React.useState(false)
  const [copiedSavedId, setCopiedSavedId] = React.useState<string | null>(null)

  const totalSelected = selectedIds.length + customItems.length

  const generatedPrompt = React.useMemo(
    () =>
      generateStackPrompt({
        projectName,
        projectGoal,
        selectedIds,
        customItems,
        style: promptStyle,
        extraConstraints,
      }),
    [
      projectName,
      projectGoal,
      selectedIds,
      customItems,
      promptStyle,
      extraConstraints,
    ]
  )

  const savedStackPrompts = React.useMemo(
    () =>
      entries
        .filter((entry) => entry.tags.includes("stack-prompt"))
        .sort((a, b) => b.updatedAt - a.updatedAt),
    [entries]
  )

  const toggleStackOption = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const toggleTargetTool = (tool: string) => {
    setTargetTools((prev) =>
      prev.includes(tool) ? prev.filter((t) => t !== tool) : [...prev, tool]
    )
  }

  const handleAddCustomItem = (event: React.FormEvent) => {
    event.preventDefault()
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

  const handleApplyPreset = (presetId: string) => {
    const preset = STACK_PRESETS.find((item) => item.id === presetId)
    if (!preset) return
    setSelectedIds(preset.items)
    setCustomItems([])
    toast.info(`Applied "${preset.name}" preset`)
  }

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt)
      setCopiedPrompt(true)
      toast.success("Copied stack prompt to clipboard")
      window.setTimeout(() => setCopiedPrompt(false), 1500)
    } catch {
      toast.error("Could not access clipboard")
    }
  }

  const handleDownloadPrompt = () => {
    const styleMeta = PROMPT_STYLE_META[promptStyle]
    const prefix = projectName.trim() ? `${slugifyTag(projectName)}-` : ""
    const filename =
      promptStyle === "agents-md"
        ? "AGENTS.md"
        : `${prefix}${styleMeta.fileName}`
    downloadMarkdown(filename, generatedPrompt)
    toast.success(`Downloaded ${filename}`)
  }

  const handleSaveToLibrary = async () => {
    if (totalSelected === 0) {
      toast.error("Select at least one stack item before saving")
      return
    }

    const styleMeta = PROMPT_STYLE_META[promptStyle]
    const stackLabels = [
      ...selectedIds.map(getOptionLabel),
      ...customItems,
    ]
    const displayName = projectName.trim()
      ? `${projectName.trim()} — ${styleMeta.label}`
      : `${stackLabels.slice(0, 3).join(" + ")} Stack Prompt`

    const tags = Array.from(
      new Set([
        "stack-prompt",
        ...selectedIds.slice(0, 5),
        ...customItems.map(slugifyTag).filter(Boolean).slice(0, 3),
      ])
    )

    try {
      setSaving(true)
      await createEntry({
        title: displayName,
        category: styleMeta.category,
        subtype: styleMeta.subtype,
        summary:
          projectGoal.trim() ||
          `Generated ${styleMeta.label.toLowerCase()} for ${stackLabels.join(", ")}.`,
        content: generatedPrompt,
        format: "markdown",
        fileName: styleMeta.fileName,
        targetTools,
        tags,
        pinned: pinOnSave,
      })
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to save stack prompt"
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">
              Tech Stack Builder
            </h1>
            <Badge variant="secondary">
              {totalSelected} {totalSelected === 1 ? "tech" : "selected"}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Pick your stack across Frontend, Backend, Auth, and Infra &amp; AI
            Harness to generate a ready-to-paste scaffold prompt and save it to
            your library.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setSelectedIds([])
              setCustomItems([])
              toast.info("Cleared stack selection")
            }}
            disabled={totalSelected === 0}
          >
            <RotateCcwIcon data-icon="inline-start" />
            Clear Selection
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => void handleCopyPrompt()}
          >
            {copiedPrompt ? (
              <CheckIcon data-icon="inline-start" />
            ) : (
              <CopyIcon data-icon="inline-start" />
            )}
            {copiedPrompt ? "Copied" : "Copy Prompt"}
          </Button>
          <Button
            size="sm"
            onClick={() => void handleSaveToLibrary()}
            disabled={saving || totalSelected === 0}
          >
            <BookmarkPlusIcon data-icon="inline-start" />
            {saving ? "Saving..." : "Save to Library"}
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border bg-muted/30 px-4 py-3">
        <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <SparklesIcon className="size-3.5 text-primary" />
          Quick Presets:
        </span>
        {STACK_PRESETS.map((preset) => (
          <Button
            key={preset.id}
            size="xs"
            variant="outline"
            onClick={() => handleApplyPreset(preset.id)}
          >
            {preset.name}
          </Button>
        ))}
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        {/* Left: Brief + Stack Layers Picker */}
        <div className="flex flex-col gap-5">
          <Card size="sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <WandSparklesIcon className="size-4" />
                Project Brief &amp; Output Style
              </CardTitle>
              <CardDescription>
                Customize the generated prompt for your project before copying
                or saving.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="stack-project-name">
                    Project Name{" "}
                    <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="stack-project-name"
                    placeholder="e.g. ArcRails, PulseCRM..."
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                  />
                </div>

                <div className="grid gap-2">
                  <Label>Prompt Output Style</Label>
                  <Select
                    value={promptStyle}
                    onValueChange={(value) => {
                      if (value) setPromptStyle(value as PromptStyle)
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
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
              </div>

              <div className="grid gap-2">
                <Label htmlFor="stack-project-goal">
                  What are you building?
                </Label>
                <Input
                  id="stack-project-goal"
                  placeholder="e.g. Multi-tenant SaaS dashboard with real-time notifications and billing..."
                  value={projectGoal}
                  onChange={(e) => setProjectGoal(e.target.value)}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="stack-constraints">
                  Extra Constraints / Notes{" "}
                  <span className="text-muted-foreground">(optional)</span>
                </Label>
                <Textarea
                  id="stack-constraints"
                  rows={2}
                  placeholder="e.g. Mobile-first dark UI, role-based access, Windows PowerShell safe scripts..."
                  value={extraConstraints}
                  onChange={(e) => setExtraConstraints(e.target.value)}
                />
              </div>

              <div className="grid gap-2">
                <Label>Target AI Tools (saved with entry)</Label>
                <div className="flex flex-wrap gap-1.5">
                  {TARGET_TOOL_PRESETS.map((tool) => {
                    const selected = targetTools.includes(tool)
                    return (
                      <button
                        key={tool}
                        type="button"
                        onClick={() => toggleTargetTool(tool)}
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
            </CardContent>
          </Card>

          {STACK_LAYERS.map((layer) => {
            const layerSelectedCount = layer.options.filter((opt) =>
              selectedIds.includes(opt.id)
            ).length

            return (
              <Card key={layer.id} size="sm">
                <CardHeader>
                  <CardTitle className="text-sm">{layer.title}</CardTitle>
                  <CardDescription className="text-xs">
                    {layer.description}
                  </CardDescription>
                  <CardAction>
                    <Badge
                      variant={layerSelectedCount > 0 ? "secondary" : "outline"}
                    >
                      {layerSelectedCount} selected
                    </Badge>
                  </CardAction>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-2 sm:grid-cols-2">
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
                              ? "flex items-start gap-2.5 rounded-xl border border-primary bg-primary/10 p-3 text-left transition-colors"
                              : "flex items-start gap-2.5 rounded-xl border border-border bg-card p-3 text-left transition-colors hover:border-primary/40 hover:bg-muted/40"
                          }
                        >
                          <span
                            className={
                              active
                                ? "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
                                : "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border border-muted-foreground/40"
                            }
                          >
                            {active && <CheckIcon className="size-2.5" />}
                          </span>
                          <span className="min-w-0 space-y-0.5">
                            <span className="block text-xs font-medium text-foreground">
                              {option.label}
                            </span>
                            <span className="block line-clamp-2 text-[11px] leading-snug text-muted-foreground">
                              {option.note}
                            </span>
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            )
          })}

          <Card size="sm">
            <CardHeader>
              <CardTitle className="text-sm">Custom Stack Items</CardTitle>
              <CardDescription className="text-xs">
                Add any extra library, service, or tool (e.g. Resend, Redis,
                Playwright, Zustand).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <form onSubmit={handleAddCustomItem} className="flex gap-2">
                <Input
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  placeholder="Add custom package or service..."
                />
                <Button type="submit" variant="secondary">
                  <PlusIcon data-icon="inline-start" />
                  Add
                </Button>
              </form>

              {customItems.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {customItems.map((item) => (
                    <Badge key={item} variant="secondary" className="gap-1 pr-1">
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
            </CardContent>
          </Card>
        </div>

        {/* Right: Sticky Live Generated Prompt Preview */}
        <div className="xl:sticky xl:top-6">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="secondary">
                  {PROMPT_STYLE_META[promptStyle].label}
                </Badge>
                <Badge variant="outline" className="font-mono text-[11px]">
                  {PROMPT_STYLE_META[promptStyle].fileName}
                </Badge>
              </div>
              <CardTitle className="pt-1">Generated Stack Prompt</CardTitle>
              <CardDescription>
                Updates live as you select technologies. Copy directly or save
                to your Convex library.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="max-h-[58vh] overflow-y-auto pr-1">
                <EntryContentViewer
                  content={generatedPrompt}
                  format="markdown"
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between rounded-xl border bg-muted/30 px-3.5 py-2.5">
                <div>
                  <Label htmlFor="stack-pin-save" className="text-xs font-medium">
                    Pin when saved to library
                  </Label>
                  <p className="text-[11px] text-muted-foreground">
                    Keeps this stack prompt in Pinned and top of your library.
                  </p>
                </div>
                <Switch
                  id="stack-pin-save"
                  checked={pinOnSave}
                  onCheckedChange={setPinOnSave}
                />
              </div>
            </CardContent>

            <CardFooter className="flex-wrap justify-between gap-2 border-t">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => void handleCopyPrompt()}
                >
                  {copiedPrompt ? (
                    <CheckIcon data-icon="inline-start" />
                  ) : (
                    <CopyIcon data-icon="inline-start" />
                  )}
                  {copiedPrompt ? "Copied" : "Copy"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleDownloadPrompt}
                >
                  <DownloadIcon data-icon="inline-start" />
                  Download .md
                </Button>
              </div>
              <Button
                size="sm"
                onClick={() => void handleSaveToLibrary()}
                disabled={saving || totalSelected === 0}
              >
                <BookmarkPlusIcon data-icon="inline-start" />
                {saving ? "Saving..." : "Save to Library"}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>

      {/* Saved Stack Prompts from Convex / Local Library */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LayersIcon className="size-4" />
            Saved Stack Prompts
          </CardTitle>
          <CardDescription>
            Prompts saved from Stack Builder (tagged{" "}
            <code className="font-mono">#stack-prompt</code> in your library).
          </CardDescription>
          <CardAction>
            <Button
              size="xs"
              variant="outline"
              nativeButton={false}
              render={<Link href="/" />}
            >
              Open Full Library
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          {savedStackPrompts.length === 0 ? (
            <p className="rounded-xl border border-dashed p-6 text-center text-xs text-muted-foreground">
              No stack prompts saved yet. Pick your stack above and click{" "}
              <span className="font-medium text-foreground">
                Save to Library
              </span>{" "}
              to store it in Convex.
            </p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {savedStackPrompts.map((entry) => {
                const isCopied = copiedSavedId === entry._id
                return (
                  <div
                    key={entry._id}
                    className="flex flex-col justify-between gap-3 rounded-xl border bg-muted/25 p-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="secondary" className="text-[11px]">
                          {entry.fileName || "stack-prompt.md"}
                        </Badge>
                        {entry.tags
                          .filter((t) => t !== "stack-prompt")
                          .slice(0, 4)
                          .map((tag) => (
                            <Badge
                              key={tag}
                              variant="outline"
                              className="text-[11px]"
                            >
                              {tag}
                            </Badge>
                          ))}
                      </div>
                      <p className="font-medium text-sm">{entry.title}</p>
                      <p className="line-clamp-2 text-xs text-muted-foreground">
                        {entry.summary}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="xs"
                        variant="secondary"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(entry.content)
                            setCopiedSavedId(entry._id)
                            toast.success(`Copied "${entry.title}"`)
                            window.setTimeout(() => {
                              setCopiedSavedId((curr) =>
                                curr === entry._id ? null : curr
                              )
                            }, 1500)
                          } catch {
                            toast.error("Could not access clipboard")
                          }
                        }}
                      >
                        {isCopied ? (
                          <CheckIcon data-icon="inline-start" />
                        ) : (
                          <CopyIcon data-icon="inline-start" />
                        )}
                        {isCopied ? "Copied" : "Copy"}
                      </Button>
                      <Button
                        size="xs"
                        variant="ghost"
                        onClick={() => openEditDialog(entry)}
                      >
                        <PencilIcon data-icon="inline-start" />
                        Edit
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
