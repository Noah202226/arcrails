"use client"

import * as React from "react"
import {
  ArrowDownIcon,
  ArrowUpIcon,
  BookOpenCheckIcon,
  FileTextIcon,
  GitBranchIcon,
  PlusIcon,
  SparklesIcon,
  Trash2Icon,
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
  CLIENT_GUIDE_TAG,
  CLIENT_PLACEHOLDERS,
  GUIDE_TOPIC_META,
  GUIDE_TOPIC_OPTIONS,
  getGuideDisplayTags,
  getGuideTopic,
  type GuideTopic,
} from "@/lib/client-guides"
import type {
  CreateEntryInput,
  FlowchartPhase,
  FlowchartStep,
  HarnessEntry,
} from "@/lib/types"

interface ClientGuideDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialEntry?: HarnessEntry | null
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

const DEVICE_PRESETS = ["Android", "iOS", "Desktop", "Web", "PWA"] as const

const GUIDE_STARTER_TEMPLATE = `# How to Use {{App Name}}

Follow these simple steps to get started with **{{App Name}}**.

## 1. Open the App
1. Open your browser and go to **{{App URL}}** (or tap the **{{App Name}}** icon on your Home Screen).
2. Sign in with your registered email and password.

## 2. Main Daily Steps
1. ...
2. ...

## 3. Need Help?
If you have any questions, contact **{{Support Contact}}**.`

export function ClientGuideDialog({
  open,
  onOpenChange,
  initialEntry,
  initialTab = "details",
  onSave,
}: ClientGuideDialogProps) {
  const isEditing = Boolean(initialEntry)

  const [title, setTitle] = React.useState(initialEntry?.title ?? "")
  const [topic, setTopic] = React.useState<GuideTopic>(
    initialEntry ? getGuideTopic(initialEntry) : "pwa-install"
  )
  const [summary, setSummary] = React.useState(initialEntry?.summary ?? "")
  const [content, setContent] = React.useState(initialEntry?.content ?? "")
  const [extraTagsText, setExtraTagsText] = React.useState(
    initialEntry ? getGuideDisplayTags(initialEntry).join(", ") : ""
  )
  const [devices, setDevices] = React.useState<string[]>(
    initialEntry?.targetTools ?? ["Android", "iOS", "Desktop"]
  )
  const [pinned, setPinned] = React.useState(initialEntry?.pinned ?? false)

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

  const toggleDevice = (device: string) => {
    setDevices((prev) =>
      prev.includes(device)
        ? prev.filter((d) => d !== device)
        : [...prev, device]
    )
  }

  const insertPlaceholder = (token: string) => {
    setContent((prev) => (prev ? `${prev} ${token}` : token))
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
      toast.info("Add Markdown instructions with ## headings first")
      return
    }
    const inferred = inferFlowchartStepsFromMarkdown(content)
    if (inferred.length === 0) {
      toast.info("No ## headings found to generate steps from")
      return
    }
    setFlowchartSteps(inferred)
    toast.success(`Generated ${inferred.length} flowchart steps`)
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!title.trim() || !content.trim()) {
      toast.error("Title and instructions are required")
      setActiveTab("details")
      return
    }

    const extraTags = extraTagsText
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t && t !== CLIENT_GUIDE_TAG && !t.startsWith("topic:"))

    const tags = Array.from(
      new Set([CLIENT_GUIDE_TAG, GUIDE_TOPIC_META[topic].tag, ...extraTags])
    )

    const cleanedSteps: FlowchartStep[] = flowchartSteps
      .map((step) => ({
        title: step.title.trim(),
        detail: step.detail?.trim() || undefined,
        phase: step.phase ?? "action",
      }))
      .filter((step) => step.title.length > 0)

    const slug = title
      .toLowerCase()
      .replace(/\{\{[^}]+\}\}/g, "app")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")

    const payload: CreateEntryInput = {
      title: title.trim(),
      category: "instruction",
      subtype: "workflow",
      summary:
        summary.trim() ||
        `Client operation guide (${GUIDE_TOPIC_META[topic].label}).`,
      content: content.trim(),
      format: "markdown",
      fileName: initialEntry?.fileName || `${slug || "client-guide"}.md`,
      targetTools: devices,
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
        error instanceof Error ? error.message : "Failed to save client guide"
      )
    } finally {
      setSaving(false)
    }
  }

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
            <Badge variant="default">
              <BookOpenCheckIcon className="size-3" />
              {isEditing ? "Editing Client Guide" : "New Client Guide"}
            </Badge>
            <Badge variant="outline" className="text-[11px]">
              {GUIDE_TOPIC_META[topic].label}
            </Badge>
          </div>
          <DialogTitle className="pt-1 text-lg">
            {isEditing ? `Edit ${initialEntry?.title}` : "Create Client Usage Guide"}
          </DialogTitle>
          <DialogDescription>
            Write reusable, client-friendly app instructions. Use{" "}
            <code className="font-mono text-xs">{"{{App Name}}"}</code>,{" "}
            <code className="font-mono text-xs">{"{{App URL}}"}</code>, and{" "}
            <code className="font-mono text-xs">{"{{Support Contact}}"}</code>{" "}
            so you can reuse this guide for any client app.
          </DialogDescription>
        </DialogHeader>

        <form
          id="client-guide-form"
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
                  Guide &amp; Instructions
                </TabsTrigger>
                <TabsTrigger value="visual">
                  <GitBranchIcon />
                  Visual Guide (Flowchart &amp; Before / After)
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
              <div className="grid gap-4 sm:grid-cols-[1fr_220px]">
                <div className="grid gap-2">
                  <Label htmlFor="guide-title">Guide Title</Label>
                  <Input
                    id="guide-title"
                    placeholder="e.g. How to Install {{App Name}} on Your Phone (PWA)"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="grid gap-2">
                  <Label>Topic</Label>
                  <Select
                    value={topic}
                    onValueChange={(value) => {
                      if (value) setTopic(value as GuideTopic)
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue>
                        {GUIDE_TOPIC_META[topic].label}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {GUIDE_TOPIC_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="guide-summary">Short Summary</Label>
                  <Input
                    id="guide-summary"
                    placeholder="What this guide helps your client do..."
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="guide-tags">
                    Tags{" "}
                    <span className="font-normal text-muted-foreground">
                      (comma-separated)
                    </span>
                  </Label>
                  <Input
                    id="guide-tags"
                    placeholder="pwa, install, mobile, onboarding"
                    value={extraTagsText}
                    onChange={(e) => setExtraTagsText(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-2">
                <Label>Applies to Devices / Platforms</Label>
                <div className="flex flex-wrap gap-1.5">
                  {DEVICE_PRESETS.map((device) => {
                    const selected = devices.includes(device)
                    return (
                      <button
                        key={device}
                        type="button"
                        onClick={() => toggleDevice(device)}
                        className="focus:outline-none"
                      >
                        <Badge variant={selected ? "default" : "outline"}>
                          {device}
                        </Badge>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="grid gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Label htmlFor="guide-content">
                    Step-by-Step Instructions (Markdown)
                  </Label>
                  <div className="flex flex-wrap items-center gap-1">
                    {CLIENT_PLACEHOLDERS.map((item) => (
                      <Button
                        key={item.token}
                        type="button"
                        size="xs"
                        variant="outline"
                        onClick={() => insertPlaceholder(item.token)}
                        className="font-mono text-[10px]"
                      >
                        + {item.token}
                      </Button>
                    ))}
                    {!isEditing && !content.trim() && (
                      <Button
                        type="button"
                        size="xs"
                        variant="ghost"
                        onClick={() => setContent(GUIDE_STARTER_TEMPLATE)}
                      >
                        <SparklesIcon data-icon="inline-start" />
                        Starter Template
                      </Button>
                    )}
                  </div>
                </div>
                <Textarea
                  id="guide-content"
                  rows={12}
                  placeholder={
                    "# How to Use {{App Name}}\n\n## 1. Open the App\n1. Visit {{App URL}}..."
                  }
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="font-mono text-xs leading-relaxed"
                  required
                />
              </div>

              <div className="flex items-center justify-between rounded-xl border bg-muted/30 px-3.5 py-2.5">
                <div>
                  <Label htmlFor="guide-pinned" className="text-sm font-medium">
                    Pin guide to top
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Keep your most frequently sent client guides at the top of the list.
                  </p>
                </div>
                <Switch
                  id="guide-pinned"
                  checked={pinned}
                  onCheckedChange={setPinned}
                />
              </div>
            </TabsContent>

            <TabsContent
              value="visual"
              className="mt-0 min-h-0 flex-1 space-y-6 overflow-y-auto px-6 py-5"
            >
              <div className="space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    Before &amp; After (Optional)
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Show clients the benefit of following this guide (e.g. before vs after installing the PWA).
                  </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label
                      htmlFor="guide-before"
                      className="text-amber-700 dark:text-amber-300"
                    >
                      Before
                    </Label>
                    <Textarea
                      id="guide-before"
                      rows={5}
                      placeholder="- Opening browser & typing {{App URL}} manually..."
                      value={beforeSetup}
                      onChange={(e) => setBeforeSetup(e.target.value)}
                      className="font-mono text-xs leading-relaxed"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label
                      htmlFor="guide-after"
                      className="text-emerald-700 dark:text-emerald-300"
                    >
                      After
                    </Label>
                    <Textarea
                      id="guide-after"
                      rows={5}
                      placeholder="- Dedicated {{App Name}} icon right on the Home Screen..."
                      value={afterSetup}
                      onChange={(e) => setAfterSetup(e.target.value)}
                      className="font-mono text-xs leading-relaxed"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">
                      Visual Flowchart Steps
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Rendered as a flowchart diagram and step cards in the Visual Guide tab.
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

                {flowchartSteps.length > 0 && (
                  <div className="space-y-2.5">
                    {flowchartSteps.map((step, index) => {
                      const phase: FlowchartPhase = step.phase ?? "action"
                      const phaseLabel =
                        FLOWCHART_PHASE_OPTIONS.find((p) => p.value === phase)
                          ?.label ?? phase

                      return (
                        <div
                          key={index}
                          className="space-y-2.5 rounded-xl border border-border bg-card/70 p-3"
                        >
                          <div className="flex items-center justify-between gap-2">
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
                              placeholder="Step title (e.g. Tap Add to Home Screen)"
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
                            placeholder="Short explanation for the client (optional)"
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

              <div className="grid gap-2">
                <Label htmlFor="guide-mermaid">
                  Custom Mermaid Diagram{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional — leave empty to auto-generate from steps)
                  </span>
                </Label>
                <Textarea
                  id="guide-mermaid"
                  rows={4}
                  placeholder={
                    "flowchart LR\n  A[Open App URL] --> B[Install App]\n  B --> C([Ready on Home Screen])"
                  }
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
          <Button type="submit" form="client-guide-form" disabled={saving}>
            {saving
              ? "Saving..."
              : isEditing
                ? "Save Guide"
                : "Create Client Guide"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
