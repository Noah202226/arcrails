import { defineSchema, defineTable } from "convex/server"
import { v } from "convex/values"

export default defineSchema({
  entries: defineTable({
    title: v.string(),
    category: v.union(
      v.literal("instruction"),
      v.literal("rule"),
      v.literal("setup"),
      v.literal("snippet")
    ),
    subtype: v.string(),
    summary: v.string(),
    content: v.string(),
    format: v.union(
      v.literal("markdown"),
      v.literal("json"),
      v.literal("yaml"),
      v.literal("text")
    ),
    fileName: v.optional(v.string()),
    targetTools: v.array(v.string()),
    tags: v.array(v.string()),
    pinned: v.boolean(),
    beforeSetup: v.optional(v.string()),
    afterSetup: v.optional(v.string()),
    flowchartSteps: v.optional(
      v.array(
        v.object({
          title: v.string(),
          detail: v.optional(v.string()),
          phase: v.optional(
            v.union(
              v.literal("input"),
              v.literal("action"),
              v.literal("check"),
              v.literal("output")
            )
          ),
        })
      )
    ),
    flowchartMermaid: v.optional(v.string()),
    updatedAt: v.number(),
  })
    .index("by_updatedAt", ["updatedAt"])
    .index("by_category", ["category", "updatedAt"])
    .index("by_pinned", ["pinned", "updatedAt"])
    .searchIndex("search_entries", {
      searchField: "content",
      filterFields: ["category", "subtype", "pinned"],
    }),
})
