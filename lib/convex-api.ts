import { makeFunctionReference } from "convex/server"

import type {
  CreateEntryInput,
  EntryCategory,
  HarnessEntry,
  UpdateEntryInput,
} from "@/lib/types"

export type ConvexMode = "cloud" | "self-hosted" | "local"

export const CONVEX_STORAGE_URL_KEY = "arcrails.convex.url"

export function detectConvexMode(url: string | null | undefined): ConvexMode {
  const trimmed = url?.trim()
  if (!trimmed) {
    return "local"
  }
  try {
    const parsed = new URL(trimmed)
    if (
      parsed.hostname.endsWith(".convex.cloud") ||
      parsed.hostname.endsWith(".convex.site")
    ) {
      return "cloud"
    }
    return "self-hosted"
  } catch {
    return "local"
  }
}

export function isValidConvexUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim())
    return parsed.protocol === "http:" || parsed.protocol === "https:"
  } catch {
    return false
  }
}

export const convexEntriesApi = {
  list: makeFunctionReference<
    "query",
    { category?: EntryCategory },
    HarnessEntry[]
  >("entries:list"),
  create: makeFunctionReference<"mutation", CreateEntryInput, string>(
    "entries:create"
  ),
  update: makeFunctionReference<"mutation", UpdateEntryInput, string>(
    "entries:update"
  ),
  togglePin: makeFunctionReference<"mutation", { id: string }, boolean>(
    "entries:togglePin"
  ),
  remove: makeFunctionReference<"mutation", { id: string }, string>(
    "entries:remove"
  ),
  seed: makeFunctionReference<
    "mutation",
    { entries: CreateEntryInput[] },
    { inserted: number; skipped: boolean }
  >("entries:seed"),
}
