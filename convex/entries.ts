import { mutationGeneric, queryGeneric } from "convex/server"
import { v } from "convex/values"

const categoryValidator = v.union(
  v.literal("instruction"),
  v.literal("rule"),
  v.literal("setup"),
  v.literal("snippet")
)

const formatValidator = v.union(
  v.literal("markdown"),
  v.literal("json"),
  v.literal("yaml"),
  v.literal("text")
)

const flowchartStepValidator = v.object({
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

const entryInputValidator = {
  title: v.string(),
  category: categoryValidator,
  subtype: v.string(),
  summary: v.string(),
  content: v.string(),
  format: formatValidator,
  fileName: v.optional(v.string()),
  targetTools: v.array(v.string()),
  tags: v.array(v.string()),
  pinned: v.boolean(),
  beforeSetup: v.optional(v.string()),
  afterSetup: v.optional(v.string()),
  flowchartSteps: v.optional(v.array(flowchartStepValidator)),
  flowchartMermaid: v.optional(v.string()),
}

export const list = queryGeneric({
  args: {
    category: v.optional(categoryValidator),
  },
  handler: async (ctx, args) => {
    const docs = args.category
      ? await ctx.db
          .query("entries")
          .withIndex("by_category", (q) => q.eq("category", args.category!))
          .order("desc")
          .collect()
      : await ctx.db
          .query("entries")
          .withIndex("by_updatedAt")
          .order("desc")
          .collect()

    return docs
  },
})

export const create = mutationGeneric({
  args: entryInputValidator,
  handler: async (ctx, args) => {
    const now = Date.now()
    const id = await ctx.db.insert("entries", {
      ...args,
      updatedAt: now,
    })
    return id
  },
})

export const update = mutationGeneric({
  args: {
    id: v.id("entries"),
    title: v.optional(v.string()),
    category: v.optional(categoryValidator),
    subtype: v.optional(v.string()),
    summary: v.optional(v.string()),
    content: v.optional(v.string()),
    format: v.optional(formatValidator),
    fileName: v.optional(v.string()),
    targetTools: v.optional(v.array(v.string())),
    tags: v.optional(v.array(v.string())),
    pinned: v.optional(v.boolean()),
    beforeSetup: v.optional(v.string()),
    afterSetup: v.optional(v.string()),
    flowchartSteps: v.optional(v.array(flowchartStepValidator)),
    flowchartMermaid: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...patch } = args
    await ctx.db.patch(id, {
      ...patch,
      updatedAt: Date.now(),
    })
    return id
  },
})

export const togglePin = mutationGeneric({
  args: {
    id: v.id("entries"),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.get(args.id)
    if (!existing) {
      throw new Error("Entry not found")
    }
    await ctx.db.patch(args.id, {
      pinned: !existing.pinned,
      updatedAt: Date.now(),
    })
    return !existing.pinned
  },
})

export const remove = mutationGeneric({
  args: {
    id: v.id("entries"),
  },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id)
    return args.id
  },
})

export const seed = mutationGeneric({
  args: {
    entries: v.array(v.object(entryInputValidator)),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("entries").first()
    if (existing) {
      return { inserted: 0, skipped: true }
    }

    const baseTime = Date.now()
    for (let i = 0; i < args.entries.length; i++) {
      await ctx.db.insert("entries", {
        ...args.entries[i],
        updatedAt: baseTime - i * 1000,
      })
    }

    return { inserted: args.entries.length, skipped: false }
  },
})
