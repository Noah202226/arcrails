"use client"

import * as React from "react"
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
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  CATEGORY_META,
  TARGET_TOOL_PRESETS,
  type CreateEntryInput,
  type EntryCategory,
  type EntryFormat,
  type EntrySubtype,
  type HarnessEntry,
} from "@/lib/types"

interface EntryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialEntry?: HarnessEntry | null
  defaultCategory?: EntryCategory
  onSave: (
    data: CreateEntryInput,
    existingId?: string
  ) => Promise<void> | void
}

const FORMAT_OPTIONS: { value: EntryFormat; label: string }[] = [
  { value: "markdown", label: "Markdown (.md)" },
  { value: "json", label: "JSON (.json)" },
  { value: "yaml", label: "YAML (.yaml)" },
  { value: "text", label: "Plain Text (.txt)" },
]

export function EntryDialog({
  open,
  onOpenChange,
  initialEntry,
  defaultCategory = "instruction",
  onSave,
}: EntryDialogProps) {
  const initialMeta = CATEGORY_META[initialEntry?.category ?? defaultCategory]
  const [title, setTitle] = React.useState(initialEntry?.title ?? "")
  const [category, setCategory] = React.useState<EntryCategory>(
    initialEntry?.category ?? defaultCategory
  )
  const [subtype, setSubtype] = React.useState<EntrySubtype>(
    initialEntry?.subtype ?? initialMeta.defaultSubtype
  )
  const [format, setFormat] = React.useState<EntryFormat>(
    initialEntry?.format ??
      (defaultCategory === "setup" ? "json" : "markdown")
  )
  const [fileName, setFileName] = React.useState(
    initialEntry?.fileName ?? initialMeta.defaultFileName
  )
  const [summary, setSummary] = React.useState(initialEntry?.summary ?? "")
  const [content, setContent] = React.useState(initialEntry?.content ?? "")
  const [tagsText, setTagsText] = React.useState(
    initialEntry?.tags.join(", ") ?? ""
  )
  const [targetTools, setTargetTools] = React.useState<string[]>(
    initialEntry?.targetTools ?? ["Claude Code", "Cursor", "Antigravity"]
  )
  const [pinned, setPinned] = React.useState(initialEntry?.pinned ?? false)
  const [saving, setSaving] = React.useState(false)

  const handleCategoryChange = (value: string | null) => {
    if (!value) return
    const nextCategory = value as EntryCategory
    const meta = CATEGORY_META[nextCategory]
    setCategory(nextCategory)
    setSubtype(meta.defaultSubtype)
    if (!initialEntry) {
      setFileName(meta.defaultFileName)
      setFormat(nextCategory === "setup" ? "json" : "markdown")
    }
  }

  const toggleTool = (tool: string) => {
    setTargetTools((prev) =>
      prev.includes(tool) ? prev.filter((t) => t !== tool) : [...prev, tool]
    )
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!title.trim() || !content.trim()) {
      toast.error("Title and content are required")
      return
    }

    const tags = tagsText
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean)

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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {initialEntry ? "Edit Harness Entry" : "Save AI Harness Entry"}
          </DialogTitle>
          <DialogDescription>
            Store reusable instructions, system prompts, personas, workflows,
            skills, rules, or MCP setups.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="entry-title">Title</Label>
            <Input
              id="entry-title"
              placeholder="e.g. Strict PR Reviewer Persona or Next.js AGENTS.md"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="grid gap-2">
              <Label>Category</Label>
              <Select value={category} onValueChange={handleCategoryChange}>
                <SelectTrigger className="w-full">
                  <SelectValue />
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

            <div className="grid gap-2">
              <Label>Type</Label>
              <Select
                value={subtype}
                onValueChange={(value) => {
                  if (value) setSubtype(value as EntrySubtype)
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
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

            <div className="grid gap-2">
              <Label>Format</Label>
              <Select
                value={format}
                onValueChange={(value) => {
                  if (value) setFormat(value as EntryFormat)
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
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
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="entry-filename">
                Target Filename <span className="text-muted-foreground">(optional)</span>
              </Label>
              <Input
                id="entry-filename"
                placeholder="AGENTS.md, SKILL.md, mcp.json..."
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                className="font-mono text-xs"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="entry-tags">
                Tags <span className="text-muted-foreground">(comma-separated)</span>
              </Label>
              <Input
                id="entry-tags"
                placeholder="persona, nextjs, review"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="entry-summary">Short Summary</Label>
            <Input
              id="entry-summary"
              placeholder="When and why to use this prompt, rule, or setup..."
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
            <Label htmlFor="entry-content">Content</Label>
            <Textarea
              id="entry-content"
              rows={10}
              placeholder="Paste your system prompt, workflow instructions, AGENTS.md rules, SKILL.md, or MCP JSON config..."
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

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : initialEntry
                  ? "Save Changes"
                  : "Save Entry"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
