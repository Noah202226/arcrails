"use client"

import * as React from "react"
import { ConvexProvider, ConvexReactClient } from "convex/react"

import {
  CONVEX_STORAGE_URL_KEY,
  detectConvexMode,
  isValidConvexUrl,
  type ConvexMode,
} from "@/lib/convex-api"

const ENV_CONVEX_URL = process.env.NEXT_PUBLIC_CONVEX_URL?.trim() ?? ""
const URL_CHANGE_EVENT = "arcrails:convex-url-change"

export type ConvexConnectionStatus =
  | "local"
  | "connecting"
  | "connected"
  | "unreachable"

interface ConvexConnectionContextValue {
  mode: ConvexMode
  activeUrl: string
  envUrl: string
  runtimeUrl: string
  isConvexActive: boolean
  connectionStatus: ConvexConnectionStatus
  connectionRetries: number
  setRuntimeUrl: (url: string) => void
  clearRuntimeUrl: () => void
}

const ConvexConnectionContext =
  React.createContext<ConvexConnectionContextValue | null>(null)

function subscribeRuntimeUrl(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === CONVEX_STORAGE_URL_KEY || event.key === null) {
      callback()
    }
  }
  window.addEventListener("storage", onStorage)
  window.addEventListener(URL_CHANGE_EVENT, callback)
  return () => {
    window.removeEventListener("storage", onStorage)
    window.removeEventListener(URL_CHANGE_EVENT, callback)
  }
}

function getRuntimeUrlSnapshot(): string {
  try {
    return window.localStorage.getItem(CONVEX_STORAGE_URL_KEY)?.trim() ?? ""
  } catch {
    return ""
  }
}

function getServerRuntimeUrlSnapshot(): string {
  return ""
}

function readClientStatus(
  client: ConvexReactClient | null
): { status: ConvexConnectionStatus; retries: number } {
  if (!client) {
    return { status: "local", retries: 0 }
  }
  const state = client.connectionState()
  if (state.isWebSocketConnected) {
    return { status: "connected", retries: state.connectionRetries }
  }
  if (state.connectionRetries > 0) {
    return { status: "unreachable", retries: state.connectionRetries }
  }
  return { status: "connecting", retries: 0 }
}

export function ConvexClientProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const runtimeUrl = React.useSyncExternalStore(
    subscribeRuntimeUrl,
    getRuntimeUrlSnapshot,
    getServerRuntimeUrlSnapshot
  )

  const activeUrl = React.useMemo(() => {
    if (runtimeUrl && isValidConvexUrl(runtimeUrl)) {
      return runtimeUrl
    }
    if (ENV_CONVEX_URL && isValidConvexUrl(ENV_CONVEX_URL)) {
      return ENV_CONVEX_URL
    }
    return ""
  }, [runtimeUrl])

  const mode = detectConvexMode(activeUrl)

  const client = React.useMemo(() => {
    if (!activeUrl) {
      return null
    }
    return new ConvexReactClient(activeUrl, {
      skipConvexDeploymentUrlCheck: mode === "self-hosted",
    })
  }, [activeUrl, mode])

  const [connInfo, setConnInfo] = React.useState<{
    url: string
    status: ConvexConnectionStatus
    retries: number
  }>({
    url: "",
    status: "local",
    retries: 0,
  })

  React.useEffect(() => {
    if (!client) {
      return
    }
    const unsubscribe = client.subscribeToConnectionState((state) => {
      const nextStatus: ConvexConnectionStatus = state.isWebSocketConnected
        ? "connected"
        : state.connectionRetries > 0
          ? "unreachable"
          : "connecting"
      setConnInfo({
        url: activeUrl,
        status: nextStatus,
        retries: state.connectionRetries,
      })
    })
    return () => {
      unsubscribe()
      void client.close()
    }
  }, [client, activeUrl])

  const liveInfo =
    !client
      ? { status: "local" as const, retries: 0 }
      : connInfo.url === activeUrl
        ? { status: connInfo.status, retries: connInfo.retries }
        : readClientStatus(client)

  const setRuntimeUrl = React.useCallback((url: string) => {
    const trimmed = url.trim().replace(/\/+$/, "")
    try {
      if (trimmed) {
        window.localStorage.setItem(CONVEX_STORAGE_URL_KEY, trimmed)
      } else {
        window.localStorage.removeItem(CONVEX_STORAGE_URL_KEY)
      }
      window.dispatchEvent(new Event(URL_CHANGE_EVENT))
    } catch {
      // Ignore storage write errors in restricted environments
    }
  }, [])

  const clearRuntimeUrl = React.useCallback(() => {
    try {
      window.localStorage.removeItem(CONVEX_STORAGE_URL_KEY)
      window.dispatchEvent(new Event(URL_CHANGE_EVENT))
    } catch {
      // Ignore storage errors
    }
  }, [])

  const value = React.useMemo<ConvexConnectionContextValue>(
    () => ({
      mode,
      activeUrl,
      envUrl: ENV_CONVEX_URL,
      runtimeUrl,
      isConvexActive: client !== null,
      connectionStatus: liveInfo.status,
      connectionRetries: liveInfo.retries,
      setRuntimeUrl,
      clearRuntimeUrl,
    }),
    [
      mode,
      activeUrl,
      runtimeUrl,
      client,
      liveInfo.status,
      liveInfo.retries,
      setRuntimeUrl,
      clearRuntimeUrl,
    ]
  )

  return (
    <ConvexConnectionContext.Provider value={value}>
      {client ? (
        <ConvexProvider client={client}>{children}</ConvexProvider>
      ) : (
        children
      )}
    </ConvexConnectionContext.Provider>
  )
}

export function useConvexConnection() {
  const ctx = React.useContext(ConvexConnectionContext)
  if (!ctx) {
    throw new Error(
      "useConvexConnection must be used within a ConvexClientProvider"
    )
  }
  return ctx
}
