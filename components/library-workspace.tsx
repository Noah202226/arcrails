"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  BookOpenIcon,
  CheckIcon,
  Code2Icon,
  CopyIcon,
  DatabaseIcon,
  DownloadIcon,
  FileCode2Icon,
  GitBranchIcon,
  LayoutGridIcon,
  ListIcon,
  PencilIcon,
  PinIcon,
  PlusIcon,
  SearchIcon,
  ShieldCheckIcon,
  SparklesIcon,
  Trash2Icon,
  UploadIcon,
  WrenchIcon,
} from "lucide-react"
import { toast } from "sonner"

import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog"
import { useConvexConnection } from "@/components/convex-client-provider"
import { useEntries } from "@/components/entries-provider"
import {
  EntryContentViewer,
  getReadableExcerpt,
} from "@/components/entry-content-viewer"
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
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { useSearchShortcut } from "@/hooks/use-search-shortcut"
import { CLIENT_GUIDE_TAG } from "@/lib/client-guides"
import {
  CATEGORY_META,
  SUBTYPE_LABELS,
  type CreateEntryInput,
  type EntryCategory,
  type EntrySubtype,
  type HarnessEntry,
} from "@/lib/types"

type ViewMode = "grid" | "list"

function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

function getDownloadFilename(entry: HarnessEntry): string {
  if (entry.fileName) return entry.fileName
  const ext =
    entry.format === "json"
      ? "json"
      : entry.format === "yaml"
        ? "yaml"
        : entry.format === "text"
          ? "txt"
          : "md"
  const slug = entry.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
  return `${slug || "entry"}.${ext}`
}

function countLines(text: string): number {
  return text.split(/\r?\n/).length
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length
}

function extractMarkdownHeadings(
  content: string
): { level: number; text: string }[] {
  const withoutFrontmatter = content
    .replace(/\r\n/g, "\n")
    .replace(/^---\n[\s\S]*?\n---\n?/, "")
  const headings: { level: number; text: string }[] = []
  let inCodeFence = false
  for (const line of withoutFrontmatter.split("\n")) {
    if (line.trim().startsWith("```")) {
      inCodeFence = !inCodeFence
      continue
    }
    if (inCodeFence) continue
    const match = line.match(/^(#{1,3})\s+(.+)$/)
    if (match) {
      headings.push({
        level: match[1].length,
        text: match[2].replace(/[`*_]/g, "").trim(),
      })
    }
  }
  return headings
}

function formatUpdatedDate(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(timestamp))
  } catch {
    return ""
  }
}

export function LibraryWorkspace() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const {
    entries,
    isLoading,
    source,
    togglePin,
    deleteEntry,
    seedStarters,
    importEntries,
    openCreateDialog,
    openEditDialog,
  } = useEntries()
  const { mode } = useConvexConnection()

  const activeCategory = searchParams.get("category") as EntryCategory | null
  const activeSubtype = searchParams.get("subtype") as EntrySubtype | null
  const pinnedOnly = searchParams.get("pinned") === "1"

  const [query, setQuery] = React.useState("")
  const [viewMode, setViewMode] = React.useState<ViewMode>("grid")
  const [copiedId, setCopiedId] = React.useState<string | null>(null)
  const [selectedEntryId, setSelectedEntryId] = React.useState<string | null>(
    null
  )
  const [pendingDelete, setPendingDelete] = React.useState<HarnessEntry | null>(
    null
  )
  const [deleting, setDeleting] = React.useState(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const searchInputRef = React.useRef<HTMLInputElement>(null)
  useSearchShortcut(searchInputRef)

  const selectedEntry = React.useMemo(
    () => entries.find((item) => item._id === selectedEntryId) ?? null,
    [entries, selectedEntryId]
  )

  const libraryEntries = React.useMemo(
    () =>
      entries.filter(
        (entry) =>
          !entry.tags.includes("stack-template") &&
          !entry.tags.includes(CLIENT_GUIDE_TAG)
      ),
    [entries]
  )

  const filteredEntries = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    return libraryEntries
      .filter((entry) => {
        if (pinnedOnly && !entry.pinned) return false
        if (activeCategory && entry.category !== activeCategory) return false
        if (activeSubtype && entry.subtype !== activeSubtype) return false
        if (!q) return true
        return (
          entry.title.toLowerCase().includes(q) ||
          entry.summary.toLowerCase().includes(q) ||
          entry.content.toLowerCase().includes(q) ||
          (entry.fileName?.toLowerCase().includes(q) ?? false) ||
          entry.tags.some((t) => t.toLowerCase().includes(q)) ||
          entry.targetTools.some((t) => t.toLowerCase().includes(q))
        )
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
        return b.updatedAt - a.updatedAt
      })
  }, [libraryEntries, pinnedOnly, activeCategory, activeSubtype, query])

  const handleCopy = async (entry: HarnessEntry) => {
    try {
      await navigator.clipboard.writeText(entry.content)
      setCopiedId(entry._id)
      toast.success(`Copied "${entry.title}" to clipboard`)
      window.setTimeout(() => {
        setCopiedId((current) => (current === entry._id ? null : current))
      }, 1500)
    } catch {
      toast.error("Could not access clipboard")
    }
  }

  const handleExportJson = () => {
    const exportData: CreateEntryInput[] = entries.map((entry) => ({
      title: entry.title,
      category: entry.category,
      subtype: entry.subtype,
      summary: entry.summary,
      content: entry.content,
      format: entry.format,
      fileName: entry.fileName,
      targetTools: entry.targetTools,
      tags: entry.tags,
      pinned: entry.pinned,
      beforeSetup: entry.beforeSetup,
      afterSetup: entry.afterSetup,
      flowchartSteps: entry.flowchartSteps,
      flowchartMermaid: entry.flowchartMermaid,
    }))
    downloadTextFile(
      "arcrails-library.json",
      JSON.stringify(exportData, null, 2)
    )
    toast.success(`Exported ${exportData.length} entries`)
  }

  const handleImportFile = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    try {
      const text = await file.text()
      const parsed = JSON.parse(text) as unknown
      if (!Array.isArray(parsed)) {
        throw new Error("Expected a JSON array of entries")
      }
      const valid: CreateEntryInput[] = parsed
        .filter(
          (item): item is Record<string, unknown> =>
            typeof item === "object" &&
            item !== null &&
            typeof (item as Record<string, unknown>).title === "string" &&
            typeof (item as Record<string, unknown>).content === "string"
        )
        .map((item) => ({
          title: String(item.title),
          category: (["instruction", "rule", "setup", "snippet"].includes(
            String(item.category)
          )
            ? item.category
            : "instruction") as EntryCategory,
          subtype: String(item.subtype || "system-prompt") as EntrySubtype,
          summary: String(item.summary || ""),
          content: String(item.content),
          format: (["markdown", "json", "yaml", "text"].includes(
            String(item.format)
          )
            ? item.format
            : "markdown") as HarnessEntry["format"],
          fileName: item.fileName ? String(item.fileName) : undefined,
          targetTools: Array.isArray(item.targetTools)
            ? item.targetTools.map(String)
            : [],
          tags: Array.isArray(item.tags) ? item.tags.map(String) : [],
          pinned: Boolean(item.pinned),
          beforeSetup:
            typeof item.beforeSetup === "string" && item.beforeSetup.trim()
              ? item.beforeSetup
              : undefined,
          afterSetup:
            typeof item.afterSetup === "string" && item.afterSetup.trim()
              ? item.afterSetup
              : undefined,
          flowchartSteps: Array.isArray(item.flowchartSteps)
            ? item.flowchartSteps
                .filter(
                  (s): s is Record<string, unknown> =>
                    typeof s === "object" &&
                    s !== null &&
                    typeof (s as Record<string, unknown>).title === "string"
                )
                .map((s) => ({
                  title: String(s.title),
                  detail:
                    typeof s.detail === "string" && s.detail.trim()
                      ? s.detail
                      : undefined,
                  phase: (["input", "action", "check", "output"].includes(
                    String(s.phase)
                  )
                    ? s.phase
                    : "action") as "input" | "action" | "check" | "output",
                }))
            : undefined,
          flowchartMermaid:
            typeof item.flowchartMermaid === "string" &&
            item.flowchartMermaid.trim()
              ? item.flowchartMermaid
              : undefined,
        }))

      if (valid.length === 0) {
        toast.error("No valid entries found in file")
        return
      }
      await importEntries(valid)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to import JSON"
      )
    }
  }

  const headingTitle = pinnedOnly
    ? "Pinned Entries"
    : activeSubtype && SUBTYPE_LABELS[activeSubtype]
      ? `${SUBTYPE_LABELS[activeSubtype]}s`
      : activeCategory && CATEGORY_META[activeCategory]
        ? CATEGORY_META[activeCategory].label
        : "AI Harness Library"

  const headingDescription = pinnedOnly
    ? "Your highest-priority prompts, rules, and setups kept one click away."
    : activeCategory && CATEGORY_META[activeCategory]
      ? CATEGORY_META[activeCategory].description
      : "Save, organize, copy, and export system prompts, personas, workflows, skills, AGENTS.md rules, and MCP setups."

  const createButtonLabel = pinnedOnly
    ? "New Pinned Entry"
    : activeSubtype && SUBTYPE_LABELS[activeSubtype]
      ? `New ${SUBTYPE_LABELS[activeSubtype]}`
      : activeCategory === "rule"
        ? "New Rule"
        : activeCategory === "setup"
          ? "New Setup"
          : activeCategory === "snippet"
            ? "New Snippet"
            : activeCategory === "instruction"
              ? "New Instruction"
              : "New Entry"

  const vaultStats = React.useMemo(() => {
    let instructions = 0
    let rules = 0
    let setupsAndSnippets = 0
    let pinned = 0
    for (const entry of libraryEntries) {
      if (entry.pinned) pinned++
      if (entry.category === "instruction") instructions++
      else if (entry.category === "rule") rules++
      else setupsAndSnippets++
    }
    return { instructions, rules, setupsAndSnippets, pinned }
  }, [libraryEntries])

  const isAllLibraryHome =
    !activeCategory && !activeSubtype && !pinnedOnly && !query.trim()

  const pinnedEntries = React.useMemo(
    () => filteredEntries.filter((entry) => entry.pinned),
    [filteredEntries]
  )
  const unpinnedEntries = React.useMemo(
    () => filteredEntries.filter((entry) => !entry.pinned),
    [filteredEntries]
  )
  const showGroupedSections =
    isAllLibraryHome && pinnedEntries.length > 0 && unpinnedEntries.length > 0

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return
    try {
      setDeleting(true)
      const targetId = pendingDelete._id
      await deleteEntry(targetId)
      if (selectedEntryId === targetId) {
        setSelectedEntryId(null)
      }
      setPendingDelete(null)
    } finally {
      setDeleting(false)
    }
  }

  const handleOpenSectionCreate = () => {
    openCreateDialog({
      category: activeCategory ?? "instruction",
      subtype: activeSubtype ?? undefined,
      lockCategory: Boolean(activeCategory),
      lockSubtype: Boolean(activeSubtype),
      defaultPinned: pinnedOnly,
    })
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header Band */}
      <div className="flex flex-col gap-4 border-b pb-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">
              {headingTitle}
            </h1>
            <Badge variant="secondary">
              {filteredEntries.length}{" "}
              {filteredEntries.length === 1 ? "item" : "items"}
            </Badge>
          </div>
          <p className="max-w-2xl text-sm text-muted-foreground">
            {headingDescription}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <UploadIcon data-icon="inline-start" />
            Import
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportJson}
            disabled={entries.length === 0}
          >
            <DownloadIcon data-icon="inline-start" />
            Export JSON
          </Button>
          <Button size="sm" onClick={handleOpenSectionCreate}>
            <PlusIcon data-icon="inline-start" />
            {createButtonLabel}
          </Button>
        </div>
      </div>

      {/* Compact Vault Overview Strip (All Library Home Only) */}
      {isAllLibraryHome && !isLoading && libraryEntries.length > 0 && (
        <div className="grid grid-cols-2 gap-3 @2xl:grid-cols-4">
          <Link
            href="/?category=instruction"
            className="group flex items-center justify-between rounded-lg border bg-card px-4 py-3 transition-colors hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <div className="space-y-0.5">
              <p className="text-xs text-muted-foreground">Instructions</p>
              <p className="font-heading text-xl font-semibold tabular-nums text-foreground">
                {vaultStats.instructions}
              </p>
            </div>
            <SparklesIcon className="size-4 text-muted-foreground transition-colors group-hover:text-primary" />
          </Link>

          <Link
            href="/?category=rule"
            className="group flex items-center justify-between rounded-lg border bg-card px-4 py-3 transition-colors hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <div className="space-y-0.5">
              <p className="text-xs text-muted-foreground">Rules</p>
              <p className="font-heading text-xl font-semibold tabular-nums text-foreground">
                {vaultStats.rules}
              </p>
            </div>
            <ShieldCheckIcon className="size-4 text-muted-foreground transition-colors group-hover:text-primary" />
          </Link>

          <Link
            href="/?category=setup"
            className="group flex items-center justify-between rounded-lg border bg-card px-4 py-3 transition-colors hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <div className="space-y-0.5">
              <p className="text-xs text-muted-foreground">Setups &amp; snippets</p>
              <p className="font-heading text-xl font-semibold tabular-nums text-foreground">
                {vaultStats.setupsAndSnippets}
              </p>
            </div>
            <div className="flex items-center gap-1 text-muted-foreground transition-colors group-hover:text-primary">
              <WrenchIcon className="size-4" />
              <Code2Icon className="size-4" />
            </div>
          </Link>

          <Link
            href="/?pinned=1"
            className="group flex items-center justify-between rounded-lg border border-l-2 border-l-primary bg-card px-4 py-3 transition-colors hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <div className="space-y-0.5">
              <p className="text-xs text-muted-foreground">Pinned</p>
              <p className="font-heading text-xl font-semibold tabular-nums text-foreground">
                {vaultStats.pinned}
              </p>
            </div>
            <PinIcon className="size-4 text-primary" />
          </Link>
        </div>
      )}

      {mode === "local" && (
        <div className="flex flex-col justify-between gap-3 rounded-lg border bg-muted/40 px-4 py-3 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <DatabaseIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div className="text-xs leading-relaxed text-muted-foreground">
              <span className="font-medium text-foreground">
                Running in Local Browser Mode.
              </span>{" "}
              Entries are saved in <code className="font-mono">localStorage</code>{" "}
              until you connect a{" "}
              <span className="font-medium text-foreground">Convex Cloud</span>{" "}
              or{" "}
              <span className="font-medium text-foreground">
                Self-Hosted Convex
              </span>{" "}
              server.
            </div>
          </div>
          <Button
            size="xs"
            variant="outline"
            nativeButton={false}
            render={<Link href="/settings/convex" />}
          >
            Configure Convex
          </Button>
        </div>
      )}

      {/* Unified Command Bar */}
      <div className="flex flex-col gap-3 rounded-lg border bg-card p-2.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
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
            placeholder="Search prompts, rules, tags, filenames..."
            className="bg-background pr-10 pl-9"
          />
          <kbd
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline-block"
          >
            /
          </kbd>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 lg:justify-end">
          <div className="flex flex-wrap items-center gap-1.5">
            {activeCategory === "instruction" ? (
              <>
                <Button
                  size="xs"
                  variant={!activeSubtype ? "default" : "outline"}
                  onClick={() => router.push("/?category=instruction")}
                >
                  All
                </Button>
                {CATEGORY_META.instruction.subtypes.map((sub) => (
                  <Button
                    key={sub.value}
                    size="xs"
                    variant={activeSubtype === sub.value ? "default" : "outline"}
                    onClick={() =>
                      router.push(
                        `/?category=instruction&subtype=${sub.value}`
                      )
                    }
                  >
                    {sub.label}
                  </Button>
                ))}
              </>
            ) : (
              <>
                <Button
                  size="xs"
                  variant={!activeCategory && !pinnedOnly ? "default" : "outline"}
                  onClick={() => router.push("/")}
                >
                  All
                </Button>
                {(Object.keys(CATEGORY_META) as EntryCategory[]).map((cat) => (
                  <Button
                    key={cat}
                    size="xs"
                    variant={activeCategory === cat ? "default" : "outline"}
                    onClick={() => router.push(`/?category=${cat}`)}
                  >
                    {CATEGORY_META[cat].shortLabel}
                  </Button>
                ))}
              </>
            )}
          </div>

          <Separator
            orientation="vertical"
            className="hidden data-vertical:h-5 data-vertical:self-center sm:block"
          />

          <div
            className="inline-flex items-center rounded-md border border-border bg-muted/50 p-0.5"
            role="group"
            aria-label="Library view mode"
          >
            <Button
              size="icon-xs"
              variant={viewMode === "grid" ? "secondary" : "ghost"}
              aria-label="Card grid view"
              aria-pressed={viewMode === "grid"}
              onClick={() => setViewMode("grid")}
            >
              <LayoutGridIcon />
            </Button>
            <Button
              size="icon-xs"
              variant={viewMode === "list" ? "secondary" : "ghost"}
              aria-label="Readable list view"
              aria-pressed={viewMode === "list"}
              onClick={() => setViewMode("list")}
            >
              <ListIcon />
            </Button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} size="sm">
              <CardHeader>
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-28 w-full rounded-xl" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredEntries.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
            <div className="flex size-10 items-center justify-center rounded-xl bg-muted">
              <SparklesIcon className="size-5 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <p className="font-medium">No matching entries</p>
              <p className="max-w-md text-xs text-muted-foreground">
                {entries.length === 0 && source === "convex"
                  ? "Your connected Convex database is empty. Save your first entry or seed the starter templates."
                  : "Try adjusting your search query or create a new prompt, rule, or setup."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button size="sm" onClick={handleOpenSectionCreate}>
                <PlusIcon data-icon="inline-start" />
                {createButtonLabel}
              </Button>
              {entries.length === 0 && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => void seedStarters()}
                >
                  Seed Starter Templates
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        (() => {
          const gridClass =
            viewMode === "grid"
              ? "grid gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3"
              : "flex flex-col gap-4"

          const renderEntryCard = (entry: HarnessEntry) => {
            const isCopied = copiedId === entry._id
            const excerpt = getReadableExcerpt(entry.content, entry.format)
            const lines = countLines(entry.content)
            const hasVisualGuide = Boolean(
              entry.beforeSetup?.trim() ||
                entry.afterSetup?.trim() ||
                (entry.flowchartSteps && entry.flowchartSteps.length > 0) ||
                entry.flowchartMermaid?.trim()
            )

            return (
              <Card
                key={entry._id}
                size="sm"
                className={`flex flex-col justify-between rounded-lg transition-colors hover:border-primary/40 ${
                  entry.pinned ? "border-l-2 border-l-primary" : ""
                }`}
              >
                <CardHeader>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="secondary">
                      {SUBTYPE_LABELS[entry.subtype] ?? entry.subtype}
                    </Badge>
                    {entry.fileName && (
                      <Badge
                        variant="outline"
                        className="font-mono text-[11px]"
                      >
                        <FileCode2Icon className="size-3" />
                        {entry.fileName}
                      </Badge>
                    )}
                    {hasVisualGuide && (
                      <Badge
                        variant="outline"
                        className="border-primary/30 bg-primary/5 text-[10px] text-primary"
                      >
                        <GitBranchIcon className="size-2.5" />
                        Visual Guide
                      </Badge>
                    )}
                    <span className="text-[11px] text-muted-foreground">
                      {lines} lines
                    </span>
                  </div>
                  <CardAction>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      aria-label={entry.pinned ? "Unpin entry" : "Pin entry"}
                      onClick={() => void togglePin(entry._id)}
                    >
                      <PinIcon
                        className={
                          entry.pinned
                            ? "fill-primary text-primary"
                            : "text-muted-foreground"
                        }
                      />
                    </Button>
                  </CardAction>
                  <CardTitle className="pt-1">
                    <button
                      type="button"
                      onClick={() => setSelectedEntryId(entry._id)}
                      className="line-clamp-1 text-left transition-colors hover:text-primary focus-visible:underline focus-visible:outline-none"
                    >
                      {entry.title}
                    </button>
                  </CardTitle>
                  <CardDescription
                    className={
                      viewMode === "list"
                        ? "text-sm leading-relaxed"
                        : "line-clamp-2 text-xs leading-relaxed"
                    }
                  >
                    {entry.summary}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-3">
                  <button
                    type="button"
                    onClick={() => setSelectedEntryId(entry._id)}
                    className="group relative block w-full overflow-hidden rounded-md border border-border/80 bg-muted/50 p-3.5 text-left transition-colors hover:border-primary/40 hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    <pre
                      className={
                        viewMode === "list"
                          ? "line-clamp-8 font-mono text-xs leading-6 whitespace-pre-wrap text-foreground/85"
                          : "line-clamp-6 font-mono text-xs leading-6 whitespace-pre-wrap text-foreground/85"
                      }
                    >
                      {excerpt}
                    </pre>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-end bg-gradient-to-t from-card/95 via-card/70 to-transparent px-3 pt-6 pb-2">
                      <span className="text-[11px] font-medium text-primary opacity-80 transition-opacity group-hover:opacity-100">
                        Open instructions
                      </span>
                    </div>
                  </button>

                  {(entry.targetTools.length > 0 || entry.tags.length > 0) && (
                    <div className="flex flex-wrap gap-1">
                      {(viewMode === "list"
                        ? entry.targetTools
                        : entry.targetTools.slice(0, 4)
                      ).map((tool) => (
                        <Badge
                          key={tool}
                          variant="outline"
                          className="text-[11px]"
                        >
                          {tool}
                        </Badge>
                      ))}
                      {(viewMode === "list"
                        ? entry.tags
                        : entry.tags.slice(0, 4)
                      ).map((tag) => (
                        <Badge
                          key={tag}
                          variant="ghost"
                          className="text-[11px] text-muted-foreground"
                        >
                          #{tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>

                <CardFooter className="justify-between gap-2 border-t">
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="xs"
                      variant="secondary"
                      onClick={() => void handleCopy(entry)}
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
                      variant="outline"
                      onClick={() => setSelectedEntryId(entry._id)}
                    >
                      <BookOpenIcon data-icon="inline-start" />
                      Read
                    </Button>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      aria-label="Edit entry"
                      onClick={() => openEditDialog(entry)}
                    >
                      <PencilIcon />
                    </Button>
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      aria-label="Download file"
                      onClick={() => {
                        downloadTextFile(
                          getDownloadFilename(entry),
                          entry.content
                        )
                        toast.success(
                          `Downloaded ${getDownloadFilename(entry)}`
                        )
                      }}
                    >
                      <DownloadIcon />
                    </Button>
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      aria-label="Delete entry"
                      onClick={() => setPendingDelete(entry)}
                    >
                      <Trash2Icon className="text-muted-foreground hover:text-destructive" />
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            )
          }

          if (showGroupedSections) {
            return (
              <div className="space-y-8">
                <section className="space-y-3">
                  <div className="flex items-center gap-2">
                    <PinIcon className="size-3.5 text-primary" />
                    <h2 className="font-heading text-sm font-semibold text-foreground">
                      Pinned
                    </h2>
                    <Badge variant="secondary" className="text-[11px]">
                      {pinnedEntries.length}
                    </Badge>
                  </div>
                  <div className={gridClass}>
                    {pinnedEntries.map(renderEntryCard)}
                  </div>
                </section>

                <section className="space-y-3">
                  <div className="flex items-center gap-2">
                    <h2 className="font-heading text-sm font-semibold text-foreground">
                      All entries
                    </h2>
                    <Badge variant="outline" className="text-[11px]">
                      {unpinnedEntries.length}
                    </Badge>
                  </div>
                  <div className={gridClass}>
                    {unpinnedEntries.map(renderEntryCard)}
                  </div>
                </section>
              </div>
            )
          }

          return <div className={gridClass}>{filteredEntries.map(renderEntryCard)}</div>
        })()
      )}

      <Sheet
        open={selectedEntry !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedEntryId(null)
        }}
      >
        <SheetContent
          side="right"
          className="h-dvh overflow-hidden data-[side=right]:w-[calc(100vw-0.75rem)] data-[side=right]:max-w-none data-[side=right]:sm:w-[calc(100vw-2rem)] data-[side=right]:sm:max-w-none"
        >
          {selectedEntry &&
            (() => {
              const lines = countLines(selectedEntry.content)
              const words = countWords(selectedEntry.content)
              const chars = selectedEntry.content.length
              const headings =
                selectedEntry.format === "markdown"
                  ? extractMarkdownHeadings(selectedEntry.content)
                  : []
              const updatedLabel = formatUpdatedDate(selectedEntry.updatedAt)

              return (
                <>
                  <SheetHeader className="shrink-0 border-b px-6 py-4 pr-14">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="secondary">
                        {CATEGORY_META[selectedEntry.category].shortLabel}
                      </Badge>
                      <Badge variant="outline">
                        {SUBTYPE_LABELS[selectedEntry.subtype] ??
                          selectedEntry.subtype}
                      </Badge>
                      {selectedEntry.fileName && (
                        <Badge
                          variant="outline"
                          className="font-mono text-[11px]"
                        >
                          <FileCode2Icon className="size-3" />
                          {selectedEntry.fileName}
                        </Badge>
                      )}
                      <Badge variant="outline" className="text-[11px]">
                        {lines} lines
                      </Badge>
                      <Badge variant="outline" className="text-[11px]">
                        {words} words
                      </Badge>
                    </div>
                    <SheetTitle className="pt-1 text-xl">
                      {selectedEntry.title}
                    </SheetTitle>
                    <SheetDescription className="text-sm leading-relaxed">
                      {selectedEntry.summary}
                    </SheetDescription>
                  </SheetHeader>

                  {/* Clean 2-Column Reader Body */}
                  <div className="grid min-h-0 flex-1 grid-cols-1 divide-y overflow-hidden lg:grid-cols-[255px_1fr] lg:divide-x lg:divide-y-0">
                    {/* Left Metadata & Outline Pane */}
                    <div className="min-h-0 space-y-5 overflow-y-auto bg-muted/20 px-5 py-5">
                      <div className="space-y-2.5">
                        <p className="text-xs font-medium text-muted-foreground">
                          Details
                        </p>
                        <dl className="space-y-2 rounded-lg border bg-card p-3.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-muted-foreground">Section</dt>
                            <dd className="font-medium text-foreground">
                              {CATEGORY_META[selectedEntry.category].shortLabel}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-muted-foreground">Type</dt>
                            <dd className="font-medium text-foreground">
                              {SUBTYPE_LABELS[selectedEntry.subtype] ??
                                selectedEntry.subtype}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-muted-foreground">Format</dt>
                            <dd className="font-mono text-[11px] font-medium text-foreground">
                              {selectedEntry.format}
                            </dd>
                          </div>
                          {selectedEntry.fileName && (
                            <div className="flex items-center justify-between gap-2">
                              <dt className="text-muted-foreground">File</dt>
                              <dd className="truncate font-mono text-[11px] font-medium text-foreground">
                                {selectedEntry.fileName}
                              </dd>
                            </div>
                          )}
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-muted-foreground">Length</dt>
                            <dd className="font-medium text-foreground">
                              {lines} lines, {words} words ({chars} chars)
                            </dd>
                          </div>
                          {updatedLabel && (
                            <div className="flex items-center justify-between gap-2">
                              <dt className="text-muted-foreground">Updated</dt>
                              <dd className="font-medium text-foreground">
                                {updatedLabel}
                              </dd>
                            </div>
                          )}
                        </dl>

                        <Button
                          size="xs"
                          variant={selectedEntry.pinned ? "secondary" : "outline"}
                          className="w-full"
                          onClick={() => void togglePin(selectedEntry._id)}
                        >
                          <PinIcon
                            data-icon="inline-start"
                            className={
                              selectedEntry.pinned ? "fill-primary text-primary" : ""
                            }
                          />
                          {selectedEntry.pinned
                            ? "Pinned in Quick Access"
                            : "Pin to Quick Access"}
                        </Button>
                      </div>

                      {selectedEntry.targetTools.length > 0 && (
                        <>
                          <Separator />
                          <div className="space-y-2">
                            <p className="text-xs font-medium text-muted-foreground">
                              Target tools
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {selectedEntry.targetTools.map((tool) => (
                                <Badge
                                  key={tool}
                                  variant="outline"
                                  className="bg-background text-[11px]"
                                >
                                  {tool}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </>
                      )}

                      {selectedEntry.tags.length > 0 && (
                        <>
                          <Separator />
                          <div className="space-y-2">
                            <p className="text-xs font-medium text-muted-foreground">
                              Tags
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {selectedEntry.tags.map((tag) => (
                                <Badge
                                  key={tag}
                                  variant="secondary"
                                  className="text-[11px]"
                                >
                                  #{tag}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </>
                      )}

                      {headings.length > 0 && (
                        <>
                          <Separator />
                          <div className="space-y-2">
                            <p className="text-xs font-medium text-muted-foreground">
                              Outline
                            </p>
                            <ul className="space-y-1.5 text-xs">
                              {headings.map((h, idx) => (
                                <li
                                  key={`${h.text}-${idx}`}
                                  className={
                                    h.level === 1
                                      ? "font-medium text-foreground"
                                      : h.level === 2
                                        ? "pl-2.5 text-muted-foreground"
                                        : "pl-5 text-[11px] text-muted-foreground"
                                  }
                                >
                                  {h.text}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </>
                      )}
                    </div>

                    {/* Right Spacious Reading Pane */}
                    <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
                      <EntryContentViewer
                        key={selectedEntry._id}
                        content={selectedEntry.content}
                        format={selectedEntry.format}
                        beforeSetup={selectedEntry.beforeSetup}
                        afterSetup={selectedEntry.afterSetup}
                        flowchartSteps={selectedEntry.flowchartSteps}
                        flowchartMermaid={selectedEntry.flowchartMermaid}
                        onEditVisualGuide={() => {
                          openEditDialog(selectedEntry, "visual")
                          setSelectedEntryId(null)
                        }}
                      />
                    </div>
                  </div>

                  <SheetFooter className="shrink-0 flex-row flex-wrap items-center justify-between gap-2 border-t px-6 py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        onClick={() => void handleCopy(selectedEntry)}
                      >
                        <CopyIcon data-icon="inline-start" />
                        Copy Content
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          downloadTextFile(
                            getDownloadFilename(selectedEntry),
                            selectedEntry.content
                          )
                          toast.success(
                            `Downloaded ${getDownloadFilename(selectedEntry)}`
                          )
                        }}
                      >
                        <DownloadIcon data-icon="inline-start" />
                        Download
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          openEditDialog(selectedEntry)
                          setSelectedEntryId(null)
                        }}
                      >
                        <PencilIcon data-icon="inline-start" />
                        Edit
                      </Button>
                    </div>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setPendingDelete(selectedEntry)}
                    >
                      <Trash2Icon data-icon="inline-start" />
                      Delete
                    </Button>
                  </SheetFooter>
                </>
              )
            })()}
        </SheetContent>
      </Sheet>

      <ConfirmDeleteDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null)
        }}
        itemType={
          pendingDelete
            ? (SUBTYPE_LABELS[pendingDelete.subtype] ??
              CATEGORY_META[pendingDelete.category].shortLabel)
            : "entry"
        }
        itemTitle={pendingDelete?.title ?? ""}
        deleting={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
