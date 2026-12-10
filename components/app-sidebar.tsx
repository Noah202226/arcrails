"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import {
  BookOpenCheckIcon,
  BotIcon,
  ChevronRightIcon,
  CloudIcon,
  Code2Icon,
  DatabaseIcon,
  FileCode2Icon,
  GitBranchIcon,
  HardDriveIcon,
  LayersIcon,
  PinIcon,
  ServerIcon,
  ShieldCheckIcon,
  SparklesIcon,
  WandSparklesIcon,
  WrenchIcon,
} from "lucide-react"

import { useConvexConnection } from "@/components/convex-client-provider"
import { useEntries } from "@/components/entries-provider"
import { CLIENT_GUIDE_TAG } from "@/lib/client-guides"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from "@/components/ui/sidebar"

const INSTRUCTION_SUBTYPES = [
  {
    title: "System Prompts",
    subtype: "system-prompt",
    icon: SparklesIcon,
  },
  {
    title: "Personas",
    subtype: "persona",
    icon: BotIcon,
  },
  {
    title: "Workflows",
    subtype: "workflow",
    icon: GitBranchIcon,
  },
  {
    title: "Skills",
    subtype: "skill",
    icon: LayersIcon,
  },
] as const

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { entries } = useEntries()
  const { mode, activeUrl, connectionStatus } = useConvexConnection()

  const activeCategory = searchParams.get("category")
  const activeSubtype = searchParams.get("subtype")
  const pinnedOnly = searchParams.get("pinned") === "1"

  const counts = React.useMemo(() => {
    let total = 0
    let pinned = 0
    let instruction = 0
    let rule = 0
    let setup = 0
    let snippet = 0
    let stackTemplates = 0
    let clientGuides = 0
    for (const entry of entries) {
      if (entry.tags.includes("stack-template")) {
        stackTemplates++
        continue
      }
      if (entry.tags.includes(CLIENT_GUIDE_TAG)) {
        clientGuides++
        continue
      }
      total++
      if (entry.pinned) pinned++
      if (entry.category === "instruction") instruction++
      else if (entry.category === "rule") rule++
      else if (entry.category === "setup") setup++
      else if (entry.category === "snippet") snippet++
    }
    return {
      total,
      pinned,
      instruction,
      rule,
      setup,
      snippet,
      stackTemplates,
      clientGuides,
    }
  }, [entries])

  const modeLabel =
    mode === "local"
      ? "Local Mode"
      : connectionStatus === "connected"
        ? mode === "cloud"
          ? "Convex Cloud"
          : "Self-Hosted"
        : connectionStatus === "unreachable"
          ? "Convex Unreachable"
          : "Connecting..."

  const statusDotClass =
    connectionStatus === "connected"
      ? "size-1.5 rounded-full bg-emerald-500"
      : connectionStatus === "unreachable"
        ? "size-1.5 rounded-full bg-destructive"
        : connectionStatus === "connecting"
          ? "size-1.5 animate-pulse rounded-full bg-amber-500"
          : "size-1.5 rounded-full bg-amber-500"

  const ModeIcon =
    mode === "cloud"
      ? CloudIcon
      : mode === "self-hosted"
        ? ServerIcon
        : HardDriveIcon

  return (
    <Sidebar collapsible="icon" variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/" />}>
              <Image
                src="/arcrails-app-icon.svg"
                alt="ArcRails"
                width={32}
                height={32}
                priority
                className="size-8 shrink-0 rounded-lg shadow-xs"
              />
              <div className="grid flex-1 text-left leading-tight">
                <span className="truncate font-heading text-sm font-semibold tracking-tight text-foreground">
                  ArcRails
                </span>
                <span className="truncate text-[11px] text-muted-foreground">
                  AI harness vault
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Library</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip="All Library"
                isActive={pathname === "/" && !activeCategory && !pinnedOnly}
                className="data-active:border-l-2 data-active:border-l-primary data-active:font-medium"
                render={<Link href="/" />}
              >
                <FileCode2Icon />
                <span>All Library</span>
              </SidebarMenuButton>
              <SidebarMenuBadge>{counts.total}</SidebarMenuBadge>
            </SidebarMenuItem>

            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip="Pinned"
                isActive={pathname === "/" && pinnedOnly}
                className="data-active:border-l-2 data-active:border-l-primary data-active:font-medium"
                render={<Link href="/?pinned=1" />}
              >
                <PinIcon />
                <span>Pinned</span>
              </SidebarMenuButton>
              <SidebarMenuBadge>{counts.pinned}</SidebarMenuBadge>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Harness</SidebarGroupLabel>
          <SidebarMenu>
            <Collapsible
              defaultOpen
              className="group/collapsible"
              render={<SidebarMenuItem />}
            >
              <SidebarMenuButton
                tooltip="Instructions & Prompts"
                isActive={
                  pathname === "/" &&
                  activeCategory === "instruction" &&
                  !activeSubtype
                }
                render={<CollapsibleTrigger />}
              >
                <SparklesIcon />
                <span>Instructions</span>
                <ChevronRightIcon className="ml-auto transition-transform duration-200 group-data-open/collapsible:rotate-90" />
              </SidebarMenuButton>
              <CollapsibleContent>
                <SidebarMenuSub>
                  <SidebarMenuSubItem>
                    <SidebarMenuSubButton
                      isActive={
                        pathname === "/" &&
                        activeCategory === "instruction" &&
                        !activeSubtype
                      }
                      render={<Link href="/?category=instruction" />}
                    >
                      <span>All Instructions ({counts.instruction})</span>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                  {INSTRUCTION_SUBTYPES.map((item) => (
                    <SidebarMenuSubItem key={item.subtype}>
                      <SidebarMenuSubButton
                        isActive={
                          pathname === "/" &&
                          activeCategory === "instruction" &&
                          activeSubtype === item.subtype
                        }
                        render={
                          <Link
                            href={`/?category=instruction&subtype=${item.subtype}`}
                          />
                        }
                      >
                        <item.icon className="size-3.5" />
                        <span>{item.title}</span>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuSub>
              </CollapsibleContent>
            </Collapsible>

            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip="Rules & Guardrails"
                isActive={pathname === "/" && activeCategory === "rule"}
                className="data-active:border-l-2 data-active:border-l-primary data-active:font-medium"
                render={<Link href="/?category=rule" />}
              >
                <ShieldCheckIcon />
                <span>Rules &amp; Guardrails</span>
              </SidebarMenuButton>
              <SidebarMenuBadge>{counts.rule}</SidebarMenuBadge>
            </SidebarMenuItem>

            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip="Harness Setups"
                isActive={pathname === "/" && activeCategory === "setup"}
                className="data-active:border-l-2 data-active:border-l-primary data-active:font-medium"
                render={<Link href="/?category=setup" />}
              >
                <WrenchIcon />
                <span>Harness Setups</span>
              </SidebarMenuButton>
              <SidebarMenuBadge>{counts.setup}</SidebarMenuBadge>
            </SidebarMenuItem>

            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip="Snippets"
                isActive={pathname === "/" && activeCategory === "snippet"}
                className="data-active:border-l-2 data-active:border-l-primary data-active:font-medium"
                render={<Link href="/?category=snippet" />}
              >
                <Code2Icon />
                <span>Snippets</span>
              </SidebarMenuButton>
              <SidebarMenuBadge>{counts.snippet}</SidebarMenuBadge>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Delivery</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip="Stack Templates"
                isActive={pathname === "/stacks"}
                className="data-active:border-l-2 data-active:border-l-primary data-active:font-medium"
                render={<Link href="/stacks" />}
              >
                <WandSparklesIcon />
                <span>Stack Templates</span>
              </SidebarMenuButton>
              {counts.stackTemplates > 0 && (
                <SidebarMenuBadge>{counts.stackTemplates}</SidebarMenuBadge>
              )}
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip="Client Usage Guides"
                isActive={pathname === "/guides"}
                className="data-active:border-l-2 data-active:border-l-primary data-active:font-medium"
                render={<Link href="/guides" />}
              >
                <BookOpenCheckIcon />
                <span>Client Guides</span>
              </SidebarMenuButton>
              {counts.clientGuides > 0 && (
                <SidebarMenuBadge>{counts.clientGuides}</SidebarMenuBadge>
              )}
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Backend</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip="Convex Server Setup"
                isActive={pathname === "/settings/convex"}
                className="data-active:border-l-2 data-active:border-l-primary data-active:font-medium"
                render={<Link href="/settings/convex" />}
              >
                <DatabaseIcon />
                <span>Convex Server</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip={`Backend: ${modeLabel}`}
              render={<Link href="/settings/convex" />}
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg border bg-background">
                <ModeIcon className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-xs leading-tight">
                <span className="flex items-center gap-1.5 font-medium">
                  <span className={statusDotClass} />
                  {modeLabel}
                </span>
                <span className="truncate text-[11px] text-muted-foreground">
                  {activeUrl || "Configure Cloud / Self-Hosted"}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
