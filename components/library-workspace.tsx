"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  BookOpenIcon,
  CheckIcon,
  CopyIcon,
  DatabaseIcon,
  DownloadIcon,
  FileCode2Icon,
  LayoutGridIcon,
  ListIcon,
  PencilIcon,
  PinIcon,
  PlusIcon,
  SearchIcon,
  SparklesIcon,
  Trash2Icon,
  UploadIcon,
} from "lucide-react"
import { toast } from "sonner"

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
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const selectedEntry = React.useMemo(
    () => entries.find((item) => item._id === selectedEntryId) ?? null,
    [entries, selectedEntryId]
  )

  const filteredEntries = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    return entries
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
  }, [entries, pinnedOnly, activeCategory, activeSubtype, query])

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

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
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
          <p className="text-sm text-muted-foreground">{headingDescription}</p>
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
          <Button
            size="sm"
            onClick={() => openCreateDialog(activeCategory ?? "instruction")}
          >
            <PlusIcon data-icon="inline-start" />
            Save Entry
          </Button>
        </div>
      </div>

      {mode === "local" && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border bg-muted/35 px-4 py-3 sm:flex-row sm:items-center">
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

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search prompts, rules, tags, filenames..."
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
            className="inline-flex items-center rounded-full border border-border bg-muted/40 p-0.5"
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
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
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
              <Button
                size="sm"
                onClick={() =>
                  openCreateDialog(activeCategory ?? "instruction")
                }
              >
                <PlusIcon data-icon="inline-start" />
                Save New Entry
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
        <div
          className={
            viewMode === "grid"
              ? "grid gap-4 md:grid-cols-2 2xl:grid-cols-3"
              : "flex flex-col gap-4"
          }
        >
          {filteredEntries.map((entry) => {
            const isCopied = copiedId === entry._id
            const excerpt = getReadableExcerpt(entry.content, entry.format)
            const lines = countLines(entry.content)

            return (
              <Card
                key={entry._id}
                size="sm"
                className="flex flex-col justify-between transition-shadow hover:shadow-sm"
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
                    className="group relative block w-full overflow-hidden rounded-xl border border-border/80 bg-muted/35 p-3.5 text-left transition-colors hover:border-primary/40 hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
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
                        Click to read full instructions →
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
                  </div>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      )}

      <Sheet
        open={selectedEntry !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedEntryId(null)
        }}
      >
        <SheetContent
          side="right"
          className="h-dvh w-full overflow-hidden sm:w-[90vw] data-[side=right]:sm:max-w-3xl"
        >
          {selectedEntry && (
            <>
              <SheetHeader className="shrink-0 border-b">
                <div className="flex flex-wrap items-center gap-1.5 pr-8">
                  <Badge variant="secondary">
                    {CATEGORY_META[selectedEntry.category].shortLabel}
                  </Badge>
                  <Badge variant="outline">
                    {SUBTYPE_LABELS[selectedEntry.subtype] ??
                      selectedEntry.subtype}
                  </Badge>
                  {selectedEntry.fileName && (
                    <Badge variant="outline" className="font-mono text-[11px]">
                      <FileCode2Icon className="size-3" />
                      {selectedEntry.fileName}
                    </Badge>
                  )}
                </div>
                <SheetTitle className="pt-1 text-xl">
                  {selectedEntry.title}
                </SheetTitle>
                <SheetDescription className="text-sm leading-relaxed">
                  {selectedEntry.summary}
                </SheetDescription>
              </SheetHeader>

              <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
                <div className="space-y-5">
                  {(selectedEntry.targetTools.length > 0 ||
                    selectedEntry.tags.length > 0) && (
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                      {selectedEntry.targetTools.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-xs font-medium text-muted-foreground">
                            Target AI Tools
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {selectedEntry.targetTools.map((tool) => (
                              <Badge key={tool} variant="outline">
                                {tool}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {selectedEntry.tags.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-xs font-medium text-muted-foreground">
                            Tags
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {selectedEntry.tags.map((tag) => (
                              <Badge key={tag} variant="secondary">
                                #{tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <Separator />

                  <EntryContentViewer
                    key={selectedEntry._id}
                    content={selectedEntry.content}
                    format={selectedEntry.format}
                  />
                </div>
              </div>

              <SheetFooter className="shrink-0 flex-row flex-wrap items-center justify-between gap-2 border-t">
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
                  onClick={() => {
                    void deleteEntry(selectedEntry._id)
                    setSelectedEntryId(null)
                  }}
                >
                  <Trash2Icon data-icon="inline-start" />
                  Delete
                </Button>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
