"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { CloudIcon, HardDriveIcon, PlusIcon, ServerIcon } from "lucide-react"

import { useConvexConnection } from "@/components/convex-client-provider"
import { useEntries } from "@/components/entries-provider"
import { ThemeToggle } from "@/components/theme-toggle"
import { Badge } from "@/components/ui/badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import {
  CATEGORY_META,
  SUBTYPE_LABELS,
  type EntryCategory,
  type EntrySubtype,
} from "@/lib/types"

export function SiteHeader() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { openCreateDialog } = useEntries()
  const { mode, connectionStatus } = useConvexConnection()

  const category = searchParams.get("category") as EntryCategory | null
  const subtype = searchParams.get("subtype") as EntrySubtype | null
  const pinnedOnly = searchParams.get("pinned") === "1"

  const modeBadge =
    mode === "local"
      ? {
          label: "Local Mode",
          Icon: HardDriveIcon,
          dotClass: "size-1.5 rounded-full bg-amber-500",
        }
      : connectionStatus === "connected"
        ? {
            label: mode === "cloud" ? "Convex Cloud" : "Self-Hosted Convex",
            Icon: mode === "cloud" ? CloudIcon : ServerIcon,
            dotClass: "size-1.5 rounded-full bg-emerald-500",
          }
        : connectionStatus === "unreachable"
          ? {
              label: "Convex Unreachable",
              Icon: mode === "cloud" ? CloudIcon : ServerIcon,
              dotClass: "size-1.5 rounded-full bg-destructive",
            }
          : {
              label: "Connecting...",
              Icon: mode === "cloud" ? CloudIcon : ServerIcon,
              dotClass: "size-1.5 animate-pulse rounded-full bg-amber-500",
            }

  const isConvexSettings = pathname === "/settings/convex"
  const isStackBuilder = pathname === "/stacks"

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b px-4 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
      <div className="flex min-w-0 items-center gap-2">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mr-2 data-vertical:h-4 data-vertical:self-center"
        />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem className="hidden md:inline-flex">
              <BreadcrumbLink render={<Link href="/" />}>
                ArcRails
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="hidden md:inline-flex" />

            {isConvexSettings ? (
              <BreadcrumbItem>
                <BreadcrumbPage>Convex Server</BreadcrumbPage>
              </BreadcrumbItem>
            ) : isStackBuilder ? (
              <BreadcrumbItem>
                <BreadcrumbPage>Stack Builder</BreadcrumbPage>
              </BreadcrumbItem>
            ) : pinnedOnly ? (
              <BreadcrumbItem>
                <BreadcrumbPage>Pinned</BreadcrumbPage>
              </BreadcrumbItem>
            ) : category && CATEGORY_META[category] ? (
              <>
                <BreadcrumbItem>
                  {subtype ? (
                    <BreadcrumbLink
                      render={<Link href={`/?category=${category}`} />}
                    >
                      {CATEGORY_META[category].shortLabel}
                    </BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage>
                      {CATEGORY_META[category].label}
                    </BreadcrumbPage>
                  )}
                </BreadcrumbItem>
                {subtype && SUBTYPE_LABELS[subtype] && (
                  <>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage>{SUBTYPE_LABELS[subtype]}</BreadcrumbPage>
                    </BreadcrumbItem>
                  </>
                )}
              </>
            ) : (
              <BreadcrumbItem>
                <BreadcrumbPage>All Library</BreadcrumbPage>
              </BreadcrumbItem>
            )}
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex items-center gap-2">
        <Badge
          variant="outline"
          className="hidden cursor-pointer gap-1.5 sm:inline-flex"
          render={<Link href="/settings/convex" />}
        >
          <span className={modeBadge.dotClass} />
          <modeBadge.Icon className="size-3" />
          {modeBadge.label}
        </Badge>

        <Button
          size="sm"
          onClick={() => openCreateDialog(category ?? "instruction")}
        >
          <PlusIcon data-icon="inline-start" />
          <span className="hidden sm:inline">New Entry</span>
        </Button>

        <ThemeToggle />
      </div>
    </header>
  )
}
