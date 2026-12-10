import * as React from "react"
import type { Metadata } from "next"
import localFont from "next/font/local"

import { AppSidebar } from "@/components/app-sidebar"
import { ConvexClientProvider } from "@/components/convex-client-provider"
import { EntriesProvider } from "@/components/entries-provider"
import { SiteHeader } from "@/components/site-header"
import { ThemeProvider } from "@/components/theme-provider"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

import "./globals.css"

// Self-hosted variable fonts in app/fonts so builds never depend on external
// font CDNs (offline, proxy, CI, or AI sandboxes).
const fontHeading = localFont({
  src: "./fonts/SpaceGrotesk-Variable.woff2",
  variable: "--font-heading",
  weight: "300 700",
  display: "swap",
})

const fontSans = localFont({
  src: "./fonts/IBMPlexSans-Variable.woff2",
  variable: "--font-sans",
  weight: "300 700",
  display: "swap",
})

const fontMono = localFont({
  src: "./fonts/GeistMono-Variable.woff2",
  variable: "--font-mono",
  weight: "100 900",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: "ArcRails — AI Harnessing, Rules & Instructions Vault",
    template: "%s | ArcRails",
  },
  description:
    "Save and organize AI system prompts, personas, workflows, skills, AGENTS.md rules, MCP setups, and snippets backed by Convex Cloud or Self-Hosted Convex.",
  icons: {
    icon: [{ url: "/arcrails-app-icon.svg", type: "image/svg+xml" }],
    shortcut: ["/arcrails-app-icon.svg"],
    apple: [{ url: "/arcrails-app-icon.svg", type: "image/svg+xml" }],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontHeading.variable,
        fontSans.variable,
        fontMono.variable,
        "font-sans"
      )}
    >
      <body>
        <ThemeProvider>
          <ConvexClientProvider>
            <EntriesProvider>
              <TooltipProvider>
                <SidebarProvider>
                  <React.Suspense fallback={null}>
                    <AppSidebar />
                  </React.Suspense>
                  <SidebarInset>
                    <React.Suspense fallback={<div className="h-14 border-b" />}>
                      <SiteHeader />
                    </React.Suspense>
                    <main className="@container flex flex-1 flex-col">
                      <div className="flex w-full flex-1 flex-col gap-6 px-4 py-5 sm:px-6 lg:px-7">
                        {children}
                      </div>
                    </main>
                  </SidebarInset>
                </SidebarProvider>
                <Toaster richColors position="bottom-right" />
              </TooltipProvider>
            </EntriesProvider>
          </ConvexClientProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
