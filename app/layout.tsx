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

// Google Fonts (Inter + Geist Mono) are self-hosted from app/fonts so builds
// never depend on fonts.googleapis.com (offline, proxy, CI, or AI sandboxes).
const inter = localFont({
  src: "./fonts/Inter-Variable.woff2",
  variable: "--font-sans",
  weight: "100 900",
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
        fontMono.variable,
        "font-sans",
        inter.variable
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
                    <main className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                      {children}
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
