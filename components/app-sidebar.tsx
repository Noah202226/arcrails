"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import {
  BotIcon,
  ChevronRightIcon,
  CloudIcon,
  Code2Icon,
  CompassIcon,
  DatabaseIcon,
  FileCode2Icon,
  GitBranchIcon,
  HardDriveIcon,
  LayersIcon,
  PinIcon,
  PlusIcon,
  ServerIcon,
  ShieldCheckIcon,
  SparklesIcon,
  WandSparklesIcon,
  WrenchIcon,
} from "lucide-react"

import { useConvexConnection } from "@/components/convex-client-provider"
import { useEntries } from "@/components/entries-provider"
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
  const { entries, openCreateDialog } = useEntries()
  const { mode, activeUrl, connectionStatus } = useConvexConnection()

  const activeCategory = searchParams.get("category")
  const activeSubtype = searchParams.get("subtype")
  const pinnedOnly = searchParams.get("pinned") === "1"

  const counts = React.useMemo(() => {
    let pinned = 0
    let instruction = 0
    let rule = 0
    let setup = 0
    let snippet = 0
    let stackPrompts = 0
    for (const entry of entries) {
      if (entry.pinned) pinned++
      if (entry.tags.includes("stack-prompt")) stackPrompts++
      if (entry.category === "instruction") instruction++
      else if (entry.category === "rule") rule++
      else if (entry.category === "setup") setup++
      else if (entry.category === "snippet") snippet++
    }
    return {
      total: entries.length,
      pinned,
      instruction,
      rule,
      setup,
      snippet,
      stackPrompts,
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
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <CompassIcon className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">ArcRails</span>
                <span className="truncate text-xs text-muted-foreground">
                  AI Harness Vault
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              variant="outline"
              tooltip="New Harness Entry"
              onClick={() => openCreateDialog("instruction")}
            >
              <PlusIcon />
              <span>New Entry</span>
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
          <SidebarGroupLabel>AI Harnessing</SidebarGroupLabel>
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
          <SidebarGroupLabel>Builders</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip="Tech Stack Builder"
                isActive={pathname === "/stacks"}
                render={<Link href="/stacks" />}
              >
                <WandSparklesIcon />
                <span>Stack Builder</span>
              </SidebarMenuButton>
              {counts.stackPrompts > 0 && (
                <SidebarMenuBadge>{counts.stackPrompts}</SidebarMenuBadge>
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
