import * as React from "react"
import type { Metadata } from "next"
import { Geist_Mono, Inter } from "next/font/google"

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

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  title: {
    default: "ArcRails — AI Harnessing, Rules & Instructions Vault",
    template: "%s | ArcRails",
  },
  description:
    "Save and organize AI system prompts, personas, workflows, skills, AGENTS.md rules, MCP setups, and snippets backed by Convex Cloud or Self-Hosted Convex.",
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
