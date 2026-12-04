"use client"

import * as React from "react"
import { useMutation, useQuery } from "convex/react"
import { toast } from "sonner"

import { useConvexConnection } from "@/components/convex-client-provider"
import {
  EntryDialog,
  type CreateDialogOptions,
} from "@/components/entry-dialog"
import { Button } from "@/components/ui/button"
import { convexEntriesApi } from "@/lib/convex-api"
import {
  STARTER_ENTRIES,
  type CreateEntryInput,
  type HarnessEntry,
} from "@/lib/types"

const LOCAL_ENTRIES_KEY = "arcrails.entries.v1"

interface EntriesContextValue {
  entries: HarnessEntry[]
  isLoading: boolean
  source: "convex" | "local"
  createEntry: (input: CreateEntryInput) => Promise<void>
  updateEntry: (id: string, input: CreateEntryInput) => Promise<void>
  togglePin: (id: string) => Promise<void>
  deleteEntry: (id: string) => Promise<void>
  seedStarters: () => Promise<void>
  importEntries: (items: CreateEntryInput[]) => Promise<void>
  openCreateDialog: (options?: CreateDialogOptions) => void
  openEditDialog: (
    entry: HarnessEntry,
    initialTab?: "details" | "visual"
  ) => void
}

const EntriesContext = React.createContext<EntriesContextValue | null>(null)

function buildStarterLocalEntries(): HarnessEntry[] {
  const now = Date.now()
  return STARTER_ENTRIES.map((item, idx) => ({
    ...item,
    _id: `local-${idx + 1}`,
    updatedAt: now - idx * 60_000,
  }))
}

function readLocalEntries(): HarnessEntry[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_ENTRIES_KEY)
    if (!raw) {
      const seeded = buildStarterLocalEntries()
      window.localStorage.setItem(LOCAL_ENTRIES_KEY, JSON.stringify(seeded))
      return seeded
    }
    const parsed = JSON.parse(raw) as HarnessEntry[]
    return Array.isArray(parsed) ? parsed : buildStarterLocalEntries()
  } catch {
    return buildStarterLocalEntries()
  }
}

function writeLocalEntries(entries: HarnessEntry[]) {
  try {
    window.localStorage.setItem(LOCAL_ENTRIES_KEY, JSON.stringify(entries))
  } catch {
    // Ignore storage quota errors
  }
}

function EntriesShell({
  value,
  children,
}: {
  value: Omit<EntriesContextValue, "openCreateDialog" | "openEditDialog">
  children: React.ReactNode
}) {
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [dialogSession, setDialogSession] = React.useState(0)
  const [editingEntry, setEditingEntry] = React.useState<HarnessEntry | null>(
    null
  )
  const [createOptions, setCreateOptions] = React.useState<CreateDialogOptions>(
    {}
  )
  const [initialTab, setInitialTab] = React.useState<"details" | "visual">(
    "details"
  )

  const openCreateDialog = React.useCallback((options?: CreateDialogOptions) => {
    setEditingEntry(null)
    setCreateOptions(options ?? {})
    setInitialTab("details")
    setDialogSession((n) => n + 1)
    setDialogOpen(true)
  }, [])

  const openEditDialog = React.useCallback(
    (entry: HarnessEntry, tab: "details" | "visual" = "details") => {
      setEditingEntry(entry)
      setCreateOptions({})
      setInitialTab(tab)
      setDialogSession((n) => n + 1)
      setDialogOpen(true)
    },
    []
  )

  const handleSave = React.useCallback(
    async (data: CreateEntryInput, existingId?: string) => {
      if (existingId) {
        await value.updateEntry(existingId, data)
      } else {
        await value.createEntry(data)
      }
    },
    [value]
  )

  const contextValue = React.useMemo<EntriesContextValue>(
    () => ({
      ...value,
      openCreateDialog,
      openEditDialog,
    }),
    [value, openCreateDialog, openEditDialog]
  )

  return (
    <EntriesContext.Provider value={contextValue}>
      {children}
      <EntryDialog
        key={dialogSession}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initialEntry={editingEntry}
        createOptions={createOptions}
        initialTab={initialTab}
        onSave={handleSave}
      />
    </EntriesContext.Provider>
  )
}

function LocalEntriesProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = React.useState<HarnessEntry[]>(() => {
    if (typeof window === "undefined") {
      return buildStarterLocalEntries()
    }
    return readLocalEntries()
  })

  const createEntry = React.useCallback(async (input: CreateEntryInput) => {
    const created: HarnessEntry = {
      ...input,
      _id: `local-${crypto.randomUUID()}`,
      updatedAt: Date.now(),
    }
    setEntries((prev) => {
      const next = [created, ...prev]
      writeLocalEntries(next)
      return next
    })
    toast.success(`Saved "${input.title}"`)
  }, [])

  const updateEntry = React.useCallback(
    async (id: string, input: CreateEntryInput) => {
      setEntries((prev) => {
        const next = prev.map((entry) =>
          entry._id === id
            ? { ...entry, ...input, updatedAt: Date.now() }
            : entry
        )
        writeLocalEntries(next)
        return next
      })
      toast.success(`Updated "${input.title}"`)
    },
    []
  )

  const togglePin = React.useCallback(async (id: string) => {
    setEntries((prev) => {
      const next = prev.map((entry) =>
        entry._id === id
          ? { ...entry, pinned: !entry.pinned, updatedAt: Date.now() }
          : entry
      )
      writeLocalEntries(next)
      return next
    })
  }, [])

  const deleteEntry = React.useCallback(async (id: string) => {
    setEntries((prev) => {
      const next = prev.filter((entry) => entry._id !== id)
      writeLocalEntries(next)
      return next
    })
    toast.success("Entry deleted")
  }, [])

  const seedStarters = React.useCallback(async () => {
    const seeded = buildStarterLocalEntries()
    setEntries(seeded)
    writeLocalEntries(seeded)
    toast.success("Restored starter templates")
  }, [])

  const importEntries = React.useCallback(async (items: CreateEntryInput[]) => {
    const now = Date.now()
    const created: HarnessEntry[] = items.map((item, idx) => ({
      ...item,
      _id: `local-${crypto.randomUUID()}`,
      updatedAt: now - idx * 1000,
    }))
    setEntries((prev) => {
      const next = [...created, ...prev]
      writeLocalEntries(next)
      return next
    })
    toast.success(`Imported ${created.length} entries`)
  }, [])

  const value = React.useMemo(
    () => ({
      entries,
      isLoading: false,
      source: "local" as const,
      createEntry,
      updateEntry,
      togglePin,
      deleteEntry,
      seedStarters,
      importEntries,
    }),
    [
      entries,
      createEntry,
      updateEntry,
      togglePin,
      deleteEntry,
      seedStarters,
      importEntries,
    ]
  )

  return <EntriesShell value={value}>{children}</EntriesShell>
}

function ConvexBackedEntriesProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const data = useQuery(convexEntriesApi.list, {})
  const createMutation = useMutation(convexEntriesApi.create)
  const updateMutation = useMutation(convexEntriesApi.update)
  const togglePinMutation = useMutation(convexEntriesApi.togglePin)
  const removeMutation = useMutation(convexEntriesApi.remove)
  const seedMutation = useMutation(convexEntriesApi.seed)

  const createEntry = React.useCallback(
    async (input: CreateEntryInput) => {
      await createMutation(input)
      toast.success(`Saved "${input.title}" to Convex`)
    },
    [createMutation]
  )

  const updateEntry = React.useCallback(
    async (id: string, input: CreateEntryInput) => {
      await updateMutation({ id, ...input })
      toast.success(`Updated "${input.title}"`)
    },
    [updateMutation]
  )

  const togglePin = React.useCallback(
    async (id: string) => {
      await togglePinMutation({ id })
    },
    [togglePinMutation]
  )

  const deleteEntry = React.useCallback(
    async (id: string) => {
      await removeMutation({ id })
      toast.success("Entry deleted from Convex")
    },
    [removeMutation]
  )

  const seedStarters = React.useCallback(async () => {
    const result = await seedMutation({ entries: STARTER_ENTRIES })
    if (result.skipped) {
      toast.info("Convex already contains entries")
    } else {
      toast.success(`Seeded ${result.inserted} starter entries to Convex`)
    }
  }, [seedMutation])

  const importEntries = React.useCallback(
    async (items: CreateEntryInput[]) => {
      for (const item of items) {
        await createMutation(item)
      }
      toast.success(`Imported ${items.length} entries to Convex`)
    },
    [createMutation]
  )

  const value = React.useMemo(
    () => ({
      entries: data ?? [],
      isLoading: data === undefined,
      source: "convex" as const,
      createEntry,
      updateEntry,
      togglePin,
      deleteEntry,
      seedStarters,
      importEntries,
    }),
    [
      data,
      createEntry,
      updateEntry,
      togglePin,
      deleteEntry,
      seedStarters,
      importEntries,
    ]
  )

  return <EntriesShell value={value}>{children}</EntriesShell>
}

class ConvexErrorBoundary extends React.Component<
  {
    onResetToLocal: () => void
    activeUrl: string
    children: React.ReactNode
  },
  { hasError: boolean; message: string }
> {
  constructor(props: {
    onResetToLocal: () => void
    activeUrl: string
    children: React.ReactNode
  }) {
    super(props)
    this.state = { hasError: false, message: "" }
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-svh items-center justify-center p-6">
          <div className="max-w-lg space-y-4 rounded-2xl border bg-card p-6 shadow-sm">
            <h2 className="text-lg font-semibold">
              Convex backend not ready yet
            </h2>
            <p className="text-sm text-muted-foreground">
              Connected to <code className="font-mono">{this.props.activeUrl}</code>,
              but the <code className="font-mono">entries</code> functions returned
              an error. Make sure you have run{" "}
              <code className="font-mono">npx convex dev</code> to push{" "}
              <code className="font-mono">convex/schema.ts</code> and{" "}
              <code className="font-mono">convex/entries.ts</code>.
            </p>
            {this.state.message && (
              <pre className="overflow-x-auto rounded-lg bg-muted p-3 font-mono text-xs text-muted-foreground">
                {this.state.message}
              </pre>
            )}
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  this.props.onResetToLocal()
                  this.setState({ hasError: false, message: "" })
                }}
              >
                Switch to Local Mode
              </Button>
              <Button
                onClick={() => this.setState({ hasError: false, message: "" })}
              >
                Retry Connection
              </Button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export function EntriesProvider({ children }: { children: React.ReactNode }) {
  const { isConvexActive, activeUrl, clearRuntimeUrl } = useConvexConnection()

  if (isConvexActive) {
    return (
      <ConvexErrorBoundary
        activeUrl={activeUrl}
        onResetToLocal={clearRuntimeUrl}
      >
        <ConvexBackedEntriesProvider>{children}</ConvexBackedEntriesProvider>
      </ConvexErrorBoundary>
    )
  }

  return <LocalEntriesProvider>{children}</LocalEntriesProvider>
}

export function useEntries() {
  const ctx = React.useContext(EntriesContext)
  if (!ctx) {
    throw new Error("useEntries must be used within an EntriesProvider")
  }
  return ctx
}
