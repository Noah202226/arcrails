"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { CloudIcon, HardDriveIcon, ServerIcon } from "lucide-react"

import { useConvexConnection } from "@/components/convex-client-provider"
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
  const isClientGuides = pathname === "/guides"

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-2 border-b bg-background/95 px-4 backdrop-blur-md transition-[width,height] ease-linear supports-[backdrop-filter]:bg-background/80 group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:rounded-t-xl">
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
                <BreadcrumbPage className="font-heading font-medium">
                  Convex Server
                </BreadcrumbPage>
              </BreadcrumbItem>
            ) : isStackBuilder ? (
              <BreadcrumbItem>
                <BreadcrumbPage className="font-heading font-medium">
                  Stack Templates
                </BreadcrumbPage>
              </BreadcrumbItem>
            ) : isClientGuides ? (
              <BreadcrumbItem>
                <BreadcrumbPage className="font-heading font-medium">
                  Client Guides
                </BreadcrumbPage>
              </BreadcrumbItem>
            ) : pinnedOnly ? (
              <BreadcrumbItem>
                <BreadcrumbPage className="font-heading font-medium">
                  Pinned
                </BreadcrumbPage>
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
                      <BreadcrumbPage className="font-heading font-medium">
                        {SUBTYPE_LABELS[subtype]}
                      </BreadcrumbPage>
                    </BreadcrumbItem>
                  </>
                )}
              </>
            ) : (
              <BreadcrumbItem>
                <BreadcrumbPage className="font-heading font-medium">
                  All Library
                </BreadcrumbPage>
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

        <ThemeToggle />
      </div>
    </header>
  )
}
