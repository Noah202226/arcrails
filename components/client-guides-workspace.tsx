"use client"

import * as React from "react"
import {
  BookOpenCheckIcon,
  BookOpenIcon,
  CheckIcon,
  CopyIcon,
  FileTextIcon,
  GitBranchIcon,
  GlobeIcon,
  HeadphonesIcon,
  LayoutGridIcon,
  ListIcon,
  PencilIcon,
  PinIcon,
  PlusIcon,
  PrinterIcon,
  RotateCcwIcon,
  SearchIcon,
  SmartphoneIcon,
  SparklesIcon,
  Trash2Icon,
} from "lucide-react"
import { toast } from "sonner"

import { ClientGuideDialog } from "@/components/client-guide-dialog"
import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog"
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
import {
  CLIENT_GUIDE_TAG,
  DEFAULT_CLIENT_FILL,
  GUIDE_TOPIC_META,
  GUIDE_TOPIC_OPTIONS,
  STARTER_CLIENT_GUIDES,
  applyClientPlaceholders,
  getGuideDisplayTags,
  getGuideTopic,
  markdownToClientPlainText,
  openPrintableClientGuide,
  type ClientFillValues,
  type GuideTopic,
} from "@/lib/client-guides"
import type { CreateEntryInput, FlowchartStep, HarnessEntry } from "@/lib/types"

type ViewMode = "grid" | "list"

const CLIENT_FILL_STORAGE_KEY = "arcrails.clientGuideFill.v1"
const CLIENT_FILL_EVENT = "arcrails:client-guide-fill-change"
const DEFAULT_CLIENT_FILL_JSON = JSON.stringify(DEFAULT_CLIENT_FILL)

function subscribeClientFill(callback: () => void) {
  if (typeof window === "undefined") return () => {}
  const handler = () => callback()
  window.addEventListener("storage", handler)
  window.addEventListener(CLIENT_FILL_EVENT, handler)
  return () => {
    window.removeEventListener("storage", handler)
    window.removeEventListener(CLIENT_FILL_EVENT, handler)
  }
}

function getClientFillSnapshot(): string {
  if (typeof window === "undefined") return DEFAULT_CLIENT_FILL_JSON
  try {
    return (
      window.localStorage.getItem(CLIENT_FILL_STORAGE_KEY) ||
      DEFAULT_CLIENT_FILL_JSON
    )
  } catch {
    return DEFAULT_CLIENT_FILL_JSON
  }
}

function getServerClientFillSnapshot(): string {
  return DEFAULT_CLIENT_FILL_JSON
}

function writeClientFill(next: ClientFillValues) {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(CLIENT_FILL_STORAGE_KEY, JSON.stringify(next))
    window.dispatchEvent(new Event(CLIENT_FILL_EVENT))
  } catch {
    // Ignore storage quota errors
  }
}

function fillFlowchartSteps(
  steps: FlowchartStep[] | undefined,
  values: ClientFillValues
): FlowchartStep[] | undefined {
  if (!steps || steps.length === 0) return undefined
  return steps.map((step) => ({
    ...step,
    title: applyClientPlaceholders(step.title, values),
    detail: step.detail
      ? applyClientPlaceholders(step.detail, values)
      : undefined,
  }))
}

export function ClientGuidesWorkspace() {
  const {
    entries,
    isLoading,
    createEntry,
    updateEntry,
    togglePin,
    deleteEntry,
    importEntries,
  } = useEntries()

  const rawFillJson = React.useSyncExternalStore(
    subscribeClientFill,
    getClientFillSnapshot,
    getServerClientFillSnapshot
  )

  const fillValues = React.useMemo<ClientFillValues>(() => {
    try {
      const parsed = JSON.parse(rawFillJson) as Partial<ClientFillValues>
      return {
        appName: typeof parsed.appName === "string" ? parsed.appName : "",
        appUrl: typeof parsed.appUrl === "string" ? parsed.appUrl : "",
        supportContact:
          typeof parsed.supportContact === "string"
            ? parsed.supportContact
            : "",
      }
    } catch {
      return DEFAULT_CLIENT_FILL
    }
  }, [rawFillJson])

  const updateFillField = (field: keyof ClientFillValues, value: string) => {
    writeClientFill({ ...fillValues, [field]: value })
  }

  const hasFillValues = Boolean(
    fillValues.appName.trim() ||
      fillValues.appUrl.trim() ||
      fillValues.supportContact.trim()
  )

  const [query, setQuery] = React.useState("")
  const [topicFilter, setTopicFilter] = React.useState<GuideTopic | "all">(
    "all"
  )
  const [viewMode, setViewMode] = React.useState<ViewMode>("grid")
  const [copiedId, setCopiedId] = React.useState<string | null>(null)
  const [selectedGuideId, setSelectedGuideId] = React.useState<string | null>(
    null
  )
  const [pendingDelete, setPendingDelete] = React.useState<HarnessEntry | null>(
    null
  )
  const [deleting, setDeleting] = React.useState(false)
  const [seeding, setSeeding] = React.useState(false)
  const searchInputRef = React.useRef<HTMLInputElement>(null)
  useSearchShortcut(searchInputRef)

  // Local dialog state for ClientGuideDialog
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [dialogSession, setDialogSession] = React.useState(0)
  const [editingGuide, setEditingGuide] = React.useState<HarnessEntry | null>(
    null
  )
  const [dialogInitialTab, setDialogInitialTab] = React.useState<
    "details" | "visual"
  >("details")

  const openCreateGuide = () => {
    setEditingGuide(null)
    setDialogInitialTab("details")
    setDialogSession((n) => n + 1)
    setDialogOpen(true)
  }

  const openEditGuide = (
    guide: HarnessEntry,
    tab: "details" | "visual" = "details"
  ) => {
    setEditingGuide(guide)
    setDialogInitialTab(tab)
    setDialogSession((n) => n + 1)
    setDialogOpen(true)
  }

  const handleSaveGuide = async (
    data: CreateEntryInput,
    existingId?: string
  ) => {
    if (existingId) {
      await updateEntry(existingId, data)
    } else {
      await createEntry(data)
    }
  }

  const clientGuides = React.useMemo(
    () => entries.filter((entry) => entry.tags.includes(CLIENT_GUIDE_TAG)),
    [entries]
  )

  const selectedGuide = React.useMemo(
    () => clientGuides.find((item) => item._id === selectedGuideId) ?? null,
    [clientGuides, selectedGuideId]
  )

  const filteredGuides = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    return clientGuides
      .filter((entry) => {
        if (topicFilter !== "all" && getGuideTopic(entry) !== topicFilter) {
          return false
        }
        if (!q) return true
        return (
          entry.title.toLowerCase().includes(q) ||
          entry.summary.toLowerCase().includes(q) ||
          entry.content.toLowerCase().includes(q) ||
          entry.tags.some((t) => t.toLowerCase().includes(q)) ||
          entry.targetTools.some((t) => t.toLowerCase().includes(q))
        )
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
        return b.updatedAt - a.updatedAt
      })
  }, [clientGuides, topicFilter, query])

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return
    try {
      setDeleting(true)
      const targetId = pendingDelete._id
      await deleteEntry(targetId)
      if (selectedGuideId === targetId) {
        setSelectedGuideId(null)
      }
      setPendingDelete(null)
    } finally {
      setDeleting(false)
    }
  }

  const handleSeedStarters = async () => {
    try {
      setSeeding(true)
      const existingTitles = new Set(
        clientGuides.map((g) => g.title.trim().toLowerCase())
      )
      const toInsert = STARTER_CLIENT_GUIDES.filter(
        (g) => !existingTitles.has(g.title.trim().toLowerCase())
      )
      if (toInsert.length === 0) {
        toast.info("All starter client guides are already in your library")
        return
      }
      await importEntries(toInsert)
    } finally {
      setSeeding(false)
    }
  }

  const handleCopyPlainText = async (guide: HarnessEntry) => {
    const filledTitle = applyClientPlaceholders(guide.title, fillValues)
    const filledContent = applyClientPlaceholders(guide.content, fillValues)
    const plain = markdownToClientPlainText(filledTitle, filledContent)
    try {
      await navigator.clipboard.writeText(plain)
      setCopiedId(`${guide._id}:plain`)
      toast.success("Copied client-ready text (great for WhatsApp / Email)")
      window.setTimeout(() => {
        setCopiedId((current) =>
          current === `${guide._id}:plain` ? null : current
        )
      }, 1500)
    } catch {
      toast.error("Could not access clipboard")
    }
  }

  const handleCopyMarkdown = async (guide: HarnessEntry) => {
    const filledContent = applyClientPlaceholders(guide.content, fillValues)
    try {
      await navigator.clipboard.writeText(filledContent)
      setCopiedId(`${guide._id}:md`)
      toast.success("Copied Markdown guide")
      window.setTimeout(() => {
        setCopiedId((current) =>
          current === `${guide._id}:md` ? null : current
        )
      }, 1500)
    } catch {
      toast.error("Could not access clipboard")
    }
  }

  const handlePrintPdf = (guide: HarnessEntry) => {
    const opened = openPrintableClientGuide({
      title: guide.title,
      summary: guide.summary,
      values: fillValues,
      markdown: guide.content,
    })
    if (!opened) {
      toast.error(
        "Pop-up blocked — please allow pop-ups to open the Print / Save as PDF sheet"
      )
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header Toolbar (Single Primary CTA) */}
      <div className="flex flex-col gap-4 border-b pb-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">
              Client Usage Guides
            </h1>
            <Badge variant="secondary">
              {filteredGuides.length}{" "}
              {filteredGuides.length === 1 ? "guide" : "guides"}
            </Badge>
          </div>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Reusable step-by-step instructions to hand off to your clients (PWA installation, sign-in, troubleshooting, backups). Fill in their app details once to copy or print as PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {clientGuides.length < STARTER_CLIENT_GUIDES.length && (
            <Button
              size="sm"
              variant="outline"
              disabled={seeding}
              onClick={() => void handleSeedStarters()}
            >
              <SparklesIcon data-icon="inline-start" />
              {seeding ? "Loading..." : "Seed Starter Guides"}
            </Button>
          )}
          <Button size="sm" onClick={openCreateGuide}>
            <PlusIcon data-icon="inline-start" />
            New Client Guide
          </Button>
        </div>
      </div>

      {/* Live Client Quick-Fill Bar */}
      <Card size="sm" className="rounded-lg border-l-2 border-l-primary bg-card">
        <CardContent className="space-y-3 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookOpenCheckIcon className="size-4 text-primary" />
              <span className="font-heading text-xs font-semibold text-foreground">
                Client app quick-fill
              </span>
              <span className="hidden text-xs text-muted-foreground sm:inline">
                Fills{" "}
                <code className="font-mono text-[11px]">{"{{App Name}}"}</code>,{" "}
                <code className="font-mono text-[11px]">{"{{App URL}}"}</code>,
                and{" "}
                <code className="font-mono text-[11px]">
                  {"{{Support Contact}}"}
                </code>{" "}
                live across previews, copies, and PDFs.
              </span>
            </div>
            {hasFillValues && (
              <Button
                type="button"
                size="xs"
                variant="ghost"
                onClick={() => writeClientFill(DEFAULT_CLIENT_FILL)}
              >
                <RotateCcwIcon data-icon="inline-start" />
                Clear
              </Button>
            )}
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="relative">
              <SmartphoneIcon className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={fillValues.appName}
                onChange={(e) => updateFillField("appName", e.target.value)}
                placeholder="Client App Name (e.g. Pill Core)"
                className="bg-background pl-8 text-xs"
                aria-label="Client App Name"
              />
            </div>
            <div className="relative">
              <GlobeIcon className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={fillValues.appUrl}
                onChange={(e) => updateFillField("appUrl", e.target.value)}
                placeholder="App URL (e.g. https://app.pillcore.com)"
                className="bg-background pl-8 text-xs"
                aria-label="Client App URL"
              />
            </div>
            <div className="relative">
              <HeadphonesIcon className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={fillValues.supportContact}
                onChange={(e) =>
                  updateFillField("supportContact", e.target.value)
                }
                placeholder="Support Email / Phone (e.g. support@client.com)"
                className="bg-background pl-8 text-xs"
                aria-label="Client Support Contact"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Unified Command Bar */}
      <div className="flex flex-col gap-3 rounded-lg border bg-card p-2.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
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
            placeholder="Search client guides..."
            className="bg-background pr-10 pl-8 text-sm"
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
            <Button
              type="button"
              size="xs"
              variant={topicFilter === "all" ? "default" : "outline"}
              onClick={() => setTopicFilter("all")}
            >
              All
            </Button>
            {GUIDE_TOPIC_OPTIONS.map((option) => (
              <Button
                key={option.value}
                type="button"
                size="xs"
                variant={topicFilter === option.value ? "default" : "outline"}
                onClick={() => setTopicFilter(option.value)}
              >
                {GUIDE_TOPIC_META[option.value].shortLabel}
              </Button>
            ))}
          </div>

          <Separator
            orientation="vertical"
            className="hidden data-vertical:h-5 data-vertical:self-center sm:block"
          />

          <div
            className="inline-flex items-center rounded-md border border-border bg-muted/50 p-0.5"
            role="group"
            aria-label="Client guides view mode"
          >
            <Button
              type="button"
              size="icon-xs"
              variant={viewMode === "grid" ? "secondary" : "ghost"}
              aria-label="Grid view"
              aria-pressed={viewMode === "grid"}
              onClick={() => setViewMode("grid")}
            >
              <LayoutGridIcon />
            </Button>
            <Button
              type="button"
              size="icon-xs"
              variant={viewMode === "list" ? "secondary" : "ghost"}
              aria-label="List view"
              aria-pressed={viewMode === "list"}
              onClick={() => setViewMode("list")}
            >
              <ListIcon />
            </Button>
          </div>
        </div>
      </div>

      {/* Guide Directory */}
      {isLoading ? (
        <div className="grid gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-56 rounded-lg" />
          ))}
        </div>
      ) : filteredGuides.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
            <div className="flex size-10 items-center justify-center rounded-xl bg-muted">
              <BookOpenCheckIcon className="size-5 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <p className="font-medium">
                {clientGuides.length === 0
                  ? "No client guides yet"
                  : "No matching client guides"}
              </p>
              <p className="max-w-md text-xs text-muted-foreground">
                {clientGuides.length === 0
                  ? "Seed the 4 ready-to-use client guides (PWA installation, first-time login, troubleshooting, offline/backup) or create your own."
                  : "Try clearing your search filter or create a new client guide."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {clientGuides.length === 0 && (
                <Button
                  size="sm"
                  disabled={seeding}
                  onClick={() => void handleSeedStarters()}
                >
                  <SparklesIcon data-icon="inline-start" />
                  {seeding ? "Loading..." : "Seed 4 Starter Guides"}
                </Button>
              )}
              <Button
                size="sm"
                variant={clientGuides.length === 0 ? "outline" : "default"}
                onClick={openCreateGuide}
              >
                <PlusIcon data-icon="inline-start" />
                New Client Guide
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div
          className={
            viewMode === "grid"
              ? "grid gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3"
              : "flex flex-col gap-4"
          }
        >
          {filteredGuides.map((guide) => {
            const topic = getGuideTopic(guide)
            const displayTags = getGuideDisplayTags(guide)
            const filledTitle = applyClientPlaceholders(guide.title, fillValues)
            const filledSummary = applyClientPlaceholders(
              guide.summary,
              fillValues
            )
            const filledContent = applyClientPlaceholders(
              guide.content,
              fillValues
            )
            const excerpt = getReadableExcerpt(filledContent, "markdown")
            const isCopiedPlain = copiedId === `${guide._id}:plain`
            const hasVisualGuide = Boolean(
              guide.beforeSetup?.trim() ||
                guide.afterSetup?.trim() ||
                (guide.flowchartSteps && guide.flowchartSteps.length > 0) ||
                guide.flowchartMermaid?.trim()
            )

            return (
              <Card
                key={guide._id}
                size="sm"
                className={`flex flex-col justify-between rounded-lg transition-colors hover:border-primary/40 ${
                  guide.pinned ? "border-l-2 border-l-primary" : ""
                }`}
              >
                <CardHeader>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="secondary">
                      {GUIDE_TOPIC_META[topic].label}
                    </Badge>
                    {hasVisualGuide && (
                      <Badge
                        variant="outline"
                        className="border-primary/30 bg-primary/5 text-[10px] text-primary"
                      >
                        <GitBranchIcon className="size-2.5" />
                        Flowchart
                      </Badge>
                    )}
                  </div>
                  <CardAction>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      aria-label={guide.pinned ? "Unpin guide" : "Pin guide"}
                      onClick={() => void togglePin(guide._id)}
                    >
                      <PinIcon
                        className={
                          guide.pinned
                            ? "fill-primary text-primary"
                            : "text-muted-foreground"
                        }
                      />
                    </Button>
                  </CardAction>
                  <CardTitle className="pt-1">
                    <button
                      type="button"
                      onClick={() => setSelectedGuideId(guide._id)}
                      className="line-clamp-2 text-left transition-colors hover:text-primary focus-visible:underline focus-visible:outline-none"
                    >
                      {filledTitle}
                    </button>
                  </CardTitle>
                  <CardDescription
                    className={
                      viewMode === "list"
                        ? "text-sm leading-relaxed"
                        : "line-clamp-2 text-xs leading-relaxed"
                    }
                  >
                    {filledSummary}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-3">
                  <button
                    type="button"
                    onClick={() => setSelectedGuideId(guide._id)}
                    className="group relative block w-full overflow-hidden rounded-md border border-border/80 bg-muted/50 p-3.5 text-left transition-colors hover:border-primary/40 hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    <pre
                      className={
                        viewMode === "list"
                          ? "line-clamp-7 font-mono text-xs leading-6 whitespace-pre-wrap text-foreground/85"
                          : "line-clamp-5 font-mono text-xs leading-6 whitespace-pre-wrap text-foreground/85"
                      }
                    >
                      {excerpt}
                    </pre>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-end bg-gradient-to-t from-card/95 via-card/70 to-transparent px-3 pt-6 pb-2">
                      <span className="text-[11px] font-medium text-primary opacity-80 transition-opacity group-hover:opacity-100">
                        Open guide &amp; PDF
                      </span>
                    </div>
                  </button>

                  {(guide.targetTools.length > 0 || displayTags.length > 0) && (
                    <div className="flex flex-wrap gap-1">
                      {guide.targetTools.map((device) => (
                        <Badge
                          key={device}
                          variant="outline"
                          className="text-[11px]"
                        >
                          {device}
                        </Badge>
                      ))}
                      {displayTags.slice(0, 4).map((tag) => (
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
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                      size="xs"
                      variant="secondary"
                      onClick={() => void handleCopyPlainText(guide)}
                    >
                      {isCopiedPlain ? (
                        <CheckIcon data-icon="inline-start" />
                      ) : (
                        <CopyIcon data-icon="inline-start" />
                      )}
                      {isCopiedPlain ? "Copied" : "Copy Text"}
                    </Button>
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => handlePrintPdf(guide)}
                    >
                      <PrinterIcon data-icon="inline-start" />
                      PDF
                    </Button>
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => setSelectedGuideId(guide._id)}
                    >
                      <BookOpenIcon data-icon="inline-start" />
                      Read
                    </Button>
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      aria-label="Edit client guide"
                      onClick={() => openEditGuide(guide)}
                    >
                      <PencilIcon />
                    </Button>
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      aria-label="Delete client guide"
                      onClick={() => setPendingDelete(guide)}
                    >
                      <Trash2Icon className="text-muted-foreground hover:text-destructive" />
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      )}

      {/* Wide 2-Column Client Guide Reader Sheet */}
      <Sheet
        open={selectedGuide !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedGuideId(null)
        }}
      >
        <SheetContent
          side="right"
          className="h-dvh overflow-hidden data-[side=right]:w-[calc(100vw-0.75rem)] data-[side=right]:max-w-none data-[side=right]:sm:w-[calc(100vw-2rem)] data-[side=right]:sm:max-w-none"
        >
          {selectedGuide &&
            (() => {
              const topic = getGuideTopic(selectedGuide)
              const filledTitle = applyClientPlaceholders(
                selectedGuide.title,
                fillValues
              )
              const filledSummary = applyClientPlaceholders(
                selectedGuide.summary,
                fillValues
              )
              const filledContent = applyClientPlaceholders(
                selectedGuide.content,
                fillValues
              )
              const filledBefore = selectedGuide.beforeSetup
                ? applyClientPlaceholders(selectedGuide.beforeSetup, fillValues)
                : undefined
              const filledAfter = selectedGuide.afterSetup
                ? applyClientPlaceholders(selectedGuide.afterSetup, fillValues)
                : undefined
              const filledSteps = fillFlowchartSteps(
                selectedGuide.flowchartSteps,
                fillValues
              )
              const filledMermaid = selectedGuide.flowchartMermaid
                ? applyClientPlaceholders(
                    selectedGuide.flowchartMermaid,
                    fillValues
                  )
                : undefined

              const isCopiedPlain = copiedId === `${selectedGuide._id}:plain`
              const isCopiedMd = copiedId === `${selectedGuide._id}:md`

              return (
                <>
                  <SheetHeader className="shrink-0 border-b px-6 py-4 pr-14">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="default">
                        <BookOpenCheckIcon className="size-3" />
                        Client Guide
                      </Badge>
                      <Badge variant="secondary">
                        {GUIDE_TOPIC_META[topic].label}
                      </Badge>
                      {selectedGuide.targetTools.map((device) => (
                        <Badge
                          key={device}
                          variant="outline"
                          className="text-[11px]"
                        >
                          {device}
                        </Badge>
                      ))}
                    </div>
                    <SheetTitle className="pt-1 text-xl">
                      {filledTitle}
                    </SheetTitle>
                    <SheetDescription className="text-sm leading-relaxed">
                      {filledSummary}
                    </SheetDescription>
                  </SheetHeader>

                  <div className="grid min-h-0 flex-1 grid-cols-1 divide-y overflow-hidden lg:grid-cols-[270px_1fr] lg:divide-x lg:divide-y-0">
                    {/* Left Client Personalization Pane */}
                    <div className="min-h-0 space-y-5 overflow-y-auto bg-muted/20 px-5 py-5">
                      <div className="space-y-2.5">
                        <p className="text-xs font-medium text-muted-foreground">
                          Personalize for client
                        </p>
                        <div className="space-y-2.5 rounded-lg border bg-card p-3.5">
                          <div className="space-y-1">
                            <label className="text-[11px] font-medium text-muted-foreground">
                              App Name
                            </label>
                            <Input
                              value={fillValues.appName}
                              onChange={(e) =>
                                updateFillField("appName", e.target.value)
                              }
                              placeholder="e.g. Pill Core"
                              className="h-8 text-xs"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[11px] font-medium text-muted-foreground">
                              App URL
                            </label>
                            <Input
                              value={fillValues.appUrl}
                              onChange={(e) =>
                                updateFillField("appUrl", e.target.value)
                              }
                              placeholder="https://app.client.com"
                              className="h-8 text-xs"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[11px] font-medium text-muted-foreground">
                              Support Contact
                            </label>
                            <Input
                              value={fillValues.supportContact}
                              onChange={(e) =>
                                updateFillField(
                                  "supportContact",
                                  e.target.value
                                )
                              }
                              placeholder="support@client.com"
                              className="h-8 text-xs"
                            />
                          </div>
                        </div>
                      </div>

                      <Separator />

                      <div className="space-y-2">
                        <p className="text-xs font-medium text-muted-foreground">
                          Deliver
                        </p>
                        <div className="flex flex-col gap-2">
                          <Button
                            size="xs"
                            className="w-full justify-start"
                            onClick={() =>
                              void handleCopyPlainText(selectedGuide)
                            }
                          >
                            {isCopiedPlain ? (
                              <CheckIcon data-icon="inline-start" />
                            ) : (
                              <CopyIcon data-icon="inline-start" />
                            )}
                            {isCopiedPlain
                              ? "Copied for Chat / Email"
                              : "Copy for Chat / Email"}
                          </Button>
                          <Button
                            size="xs"
                            variant="outline"
                            className="w-full justify-start"
                            onClick={() => handlePrintPdf(selectedGuide)}
                          >
                            <PrinterIcon data-icon="inline-start" />
                            Print / Save as PDF
                          </Button>
                          <Button
                            size="xs"
                            variant="outline"
                            className="w-full justify-start"
                            onClick={() =>
                              void handleCopyMarkdown(selectedGuide)
                            }
                          >
                            {isCopiedMd ? (
                              <CheckIcon data-icon="inline-start" />
                            ) : (
                              <FileTextIcon data-icon="inline-start" />
                            )}
                            {isCopiedMd ? "Copied Markdown" : "Copy Markdown"}
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Right Spacious Reading Pane */}
                    <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
                      <EntryContentViewer
                        key={selectedGuide._id}
                        content={filledContent}
                        format="markdown"
                        beforeSetup={filledBefore}
                        afterSetup={filledAfter}
                        flowchartSteps={filledSteps}
                        flowchartMermaid={filledMermaid}
                        onEditVisualGuide={() => {
                          openEditGuide(selectedGuide, "visual")
                          setSelectedGuideId(null)
                        }}
                      />
                    </div>
                  </div>

                  <SheetFooter className="shrink-0 flex-row flex-wrap items-center justify-between gap-2 border-t px-6 py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        onClick={() => void handleCopyPlainText(selectedGuide)}
                      >
                        <CopyIcon data-icon="inline-start" />
                        Copy for Chat / Email
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handlePrintPdf(selectedGuide)}
                      >
                        <PrinterIcon data-icon="inline-start" />
                        Print / Save PDF
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          openEditGuide(selectedGuide, "details")
                          setSelectedGuideId(null)
                        }}
                      >
                        <PencilIcon data-icon="inline-start" />
                        Edit
                      </Button>
                    </div>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setPendingDelete(selectedGuide)}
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
        itemType="Client Guide"
        itemTitle={
          pendingDelete
            ? applyClientPlaceholders(pendingDelete.title, fillValues)
            : ""
        }
        deleting={deleting}
        onConfirm={handleConfirmDelete}
      />

      <ClientGuideDialog
        key={dialogSession}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initialEntry={editingGuide}
        initialTab={dialogInitialTab}
        onSave={handleSaveGuide}
      />
    </div>
  )
}
