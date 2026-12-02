"use client"

import * as React from "react"
import {
  AlertTriangleIcon,
  CheckIcon,
  CloudIcon,
  CopyIcon,
  DatabaseIcon,
  HardDriveIcon,
  Loader2Icon,
  RotateCcwIcon,
  ServerIcon,
  SparklesIcon,
} from "lucide-react"
import { toast } from "sonner"

import { useConvexConnection } from "@/components/convex-client-provider"
import { useEntries } from "@/components/entries-provider"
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
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { isValidConvexUrl } from "@/lib/convex-api"

const SELF_HOSTED_ENV = `# .env.local (Self-Hosted Convex)
CONVEX_SELF_HOSTED_URL=http://127.0.0.1:3210
CONVEX_SELF_HOSTED_ADMIN_KEY=convex-self-hosted|<your-generated-admin-key>
NEXT_PUBLIC_CONVEX_URL=http://127.0.0.1:3210`

const SELF_HOSTED_DOCKER = `# 1. Start Self-Hosted Convex backend & dashboard
docker compose -f docker-compose.convex.yml up -d

# 2. Generate your self-hosted admin key
docker compose -f docker-compose.convex.yml exec backend ./generate_admin_key.sh

# 3. Push convex/schema.ts & convex/entries.ts to your server
npx convex dev`

const CLOUD_ENV = `# .env.local (Convex Cloud)
CONVEX_DEPLOYMENT=dev:your-deployment-slug
NEXT_PUBLIC_CONVEX_URL=https://your-deployment-slug.convex.cloud`

const CLOUD_CLI = `# 1. Link or create a Convex Cloud deployment
npx convex dev

# 2. Deploy functions to production when ready
npx convex deploy`

function CodeSnippet({ title, code }: { title: string; code: string }) {
  const [copied, setCopied] = React.useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      toast.success(`Copied ${title}`)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      toast.error("Failed to copy to clipboard")
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">
          {title}
        </span>
        <Button size="xs" variant="ghost" onClick={() => void handleCopy()}>
          {copied ? (
            <CheckIcon data-icon="inline-start" />
          ) : (
            <CopyIcon data-icon="inline-start" />
          )}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <pre className="overflow-x-auto rounded-xl border bg-muted/40 p-3.5 font-mono text-xs leading-relaxed">
        {code}
      </pre>
    </div>
  )
}

async function probeConvexHealth(url: string): Promise<boolean> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 3000)
  try {
    const cleanUrl = url.trim().replace(/\/+$/, "")
    const response = await fetch(`${cleanUrl}/version`, {
      method: "GET",
      signal: controller.signal,
    })
    return response.ok
  } catch {
    return false
  } finally {
    window.clearTimeout(timer)
  }
}

export function ConvexSettings() {
  const {
    mode,
    activeUrl,
    envUrl,
    runtimeUrl,
    connectionStatus,
    connectionRetries,
    setRuntimeUrl,
    clearRuntimeUrl,
  } = useConvexConnection()
  const { entries, seedStarters } = useEntries()

  const [urlInput, setUrlInput] = React.useState(
    runtimeUrl || activeUrl || "http://127.0.0.1:3210"
  )
  const [testing, setTesting] = React.useState(false)

  const handleConnect = async (event: React.FormEvent) => {
    event.preventDefault()
    const trimmed = urlInput.trim().replace(/\/+$/, "")
    if (!isValidConvexUrl(trimmed)) {
      toast.error("Enter a valid http:// or https:// Convex URL")
      return
    }

    setTesting(true)
    const reachable = await probeConvexHealth(trimmed)
    setTesting(false)

    if (!reachable) {
      toast.error(`Cannot reach Convex at ${trimmed}`, {
        description:
          "Start your self-hosted Docker backend or verify your Convex Cloud URL before connecting.",
      })
      return
    }

    setRuntimeUrl(trimmed)
    toast.success(`Connected to Convex at ${trimmed}`)
  }

  const handleReset = () => {
    clearRuntimeUrl()
    setUrlInput(envUrl || "http://127.0.0.1:3210")
    toast.info(
      envUrl
        ? `Reverted to NEXT_PUBLIC_CONVEX_URL (${envUrl})`
        : "Switched back to Local Browser Mode"
    )
  }

  const statusBadge =
    connectionStatus === "connected"
      ? {
          label:
            mode === "cloud"
              ? "Connected · Convex Cloud"
              : "Connected · Self-Hosted",
          variant: "default" as const,
          Icon: mode === "cloud" ? CloudIcon : ServerIcon,
        }
      : connectionStatus === "unreachable"
        ? {
            label: `Unreachable (${connectionRetries} retries)`,
            variant: "destructive" as const,
            Icon: AlertTriangleIcon,
          }
        : connectionStatus === "connecting"
          ? {
              label: "Connecting...",
              variant: "secondary" as const,
              Icon: Loader2Icon,
            }
          : {
              label: "Local Browser Mode",
              variant: "secondary" as const,
              Icon: HardDriveIcon,
            }

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            Convex Server Connection
          </h1>
          <Badge variant={statusBadge.variant}>
            <statusBadge.Icon
              className={
                connectionStatus === "connecting"
                  ? "size-3 animate-spin"
                  : "size-3"
              }
            />
            {statusBadge.label}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Connect ArcRails to either a{" "}
          <span className="font-medium text-foreground">
            Self-Hosted Convex
          </span>{" "}
          server (Docker / VPS / localhost) or{" "}
          <span className="font-medium text-foreground">Convex Cloud</span>.
        </p>
      </div>

      {connectionStatus === "unreachable" && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5 text-xs">
            <AlertTriangleIcon className="mt-0.5 size-4 shrink-0 text-destructive" />
            <div>
              <p className="font-medium text-destructive">
                Convex server at <code className="font-mono">{activeUrl}</code>{" "}
                is not reachable
              </p>
              <p className="mt-0.5 text-muted-foreground">
                No running Convex backend responded. Start your server first, or
                switch back to Local Browser Mode to keep working offline.
              </p>
            </div>
          </div>
          {runtimeUrl && (
            <Button size="xs" variant="outline" onClick={handleReset}>
              <RotateCcwIcon data-icon="inline-start" />
              Return to Local Mode
            </Button>
          )}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DatabaseIcon className="size-4" />
            Active Backend Endpoint
          </CardTitle>
          <CardDescription>
            Test and connect to a Convex URL at runtime, or set{" "}
            <code className="font-mono">NEXT_PUBLIC_CONVEX_URL</code> in{" "}
            <code className="font-mono">.env.local</code>.
          </CardDescription>
          <CardAction>
            <Badge variant="outline">{entries.length} entries loaded</Badge>
          </CardAction>
        </CardHeader>

        <CardContent className="space-y-4">
          <form onSubmit={handleConnect} className="space-y-3">
            <div className="grid gap-2">
              <Label htmlFor="convex-url">Convex Deployment URL</Label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  id="convex-url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="http://127.0.0.1:3210 or https://your-slug.convex.cloud"
                  className="font-mono text-xs"
                />
                <Button type="submit" disabled={testing}>
                  {testing && (
                    <Loader2Icon
                      data-icon="inline-start"
                      className="animate-spin"
                    />
                  )}
                  {testing ? "Checking..." : "Test & Connect"}
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() => setUrlInput("http://127.0.0.1:3210")}
              >
                <ServerIcon data-icon="inline-start" />
                Local Self-Hosted (:3210)
              </Button>
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() =>
                  setUrlInput("https://your-deployment.convex.cloud")
                }
              >
                <CloudIcon data-icon="inline-start" />
                Cloud URL Template
              </Button>
              {runtimeUrl && (
                <Button
                  type="button"
                  size="xs"
                  variant="ghost"
                  onClick={handleReset}
                >
                  <RotateCcwIcon data-icon="inline-start" />
                  Clear Override
                </Button>
              )}
            </div>
          </form>

          <Separator />

          <div className="grid gap-3 text-xs sm:grid-cols-2">
            <div className="rounded-xl border bg-muted/30 p-3">
              <p className="text-muted-foreground">Active URL</p>
              <p className="mt-0.5 truncate font-mono font-medium">
                {activeUrl || "None (Local Browser Storage)"}
              </p>
            </div>
            <div className="rounded-xl border bg-muted/30 p-3">
              <p className="text-muted-foreground">
                Env Variable (NEXT_PUBLIC_CONVEX_URL)
              </p>
              <p className="mt-0.5 truncate font-mono font-medium">
                {envUrl || "Not set in .env.local"}
              </p>
            </div>
          </div>
        </CardContent>

        {connectionStatus === "connected" && (
          <CardFooter className="justify-between gap-2 border-t">
            <p className="text-xs text-muted-foreground">
              Live WebSocket connected to Convex. Seed starter personas,
              workflows, skills, and rules if your table is empty.
            </p>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => void seedStarters()}
            >
              <SparklesIcon data-icon="inline-start" />
              Seed Starter Templates
            </Button>
          </CardFooter>
        )}
      </Card>

      <Tabs defaultValue="self-hosted" className="gap-4">
        <TabsList>
          <TabsTrigger value="self-hosted">
            <ServerIcon />
            Self-Hosted Setup
          </TabsTrigger>
          <TabsTrigger value="cloud">
            <CloudIcon />
            Convex Cloud Setup
          </TabsTrigger>
        </TabsList>

        <TabsContent value="self-hosted">
          <Card>
            <CardHeader>
              <CardTitle>Option A: Self-Hosted Convex</CardTitle>
              <CardDescription>
                Run the open-source Convex backend + dashboard locally or on
                your own VPS using the included{" "}
                <code className="font-mono">docker-compose.convex.yml</code>.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <CodeSnippet
                title="1. Start Docker backend & push schema"
                code={SELF_HOSTED_DOCKER}
              />
              <CodeSnippet
                title="2. Configure .env.local"
                code={SELF_HOSTED_ENV}
              />
              <p className="text-xs text-muted-foreground">
                Dashboard UI runs at{" "}
                <code className="font-mono">http://127.0.0.1:6791</code> by
                default. After starting the server and running{" "}
                <code className="font-mono">npx convex dev</code>, click{" "}
                <span className="font-medium text-foreground">
                  Test &amp; Connect
                </span>{" "}
                above or restart <code className="font-mono">npm run dev</code>.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cloud">
          <Card>
            <CardHeader>
              <CardTitle>Option B: Convex Cloud</CardTitle>
              <CardDescription>
                Use managed Convex hosting with automatic scaling and zero
                Docker setup.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <CodeSnippet
                title="1. Initialize & sync with Convex Cloud"
                code={CLOUD_CLI}
              />
              <CodeSnippet
                title="2. Resulting .env.local variables"
                code={CLOUD_ENV}
              />
              <p className="text-xs text-muted-foreground">
                Running <code className="font-mono">npx convex dev</code> signs
                you into Convex Cloud, writes{" "}
                <code className="font-mono">.env.local</code> automatically, and
                pushes <code className="font-mono">convex/schema.ts</code> and{" "}
                <code className="font-mono">convex/entries.ts</code>.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
