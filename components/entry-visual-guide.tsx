"use client"

import * as React from "react"
import {
  AlertCircleIcon,
  ArrowDownIcon,
  CheckCircle2Icon,
  GitBranchIcon,
  PencilIcon,
  PlayIcon,
  RocketIcon,
  SearchIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "lucide-react"

import { MermaidDiagram } from "@/components/mermaid-diagram"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { FlowchartPhase, FlowchartStep } from "@/lib/types"

export const FLOWCHART_PHASE_META: Record<
  FlowchartPhase,
  {
    label: string
    badgeClass: string
    ringClass: string
    Icon: React.ComponentType<{ className?: string }>
  }
> = {
  input: {
    label: "Discover / Input",
    badgeClass:
      "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
    ringClass: "border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-300",
    Icon: SearchIcon,
  },
  action: {
    label: "Execute",
    badgeClass:
      "border-primary/30 bg-primary/10 text-primary",
    ringClass: "border-primary/30 bg-primary/10 text-primary",
    Icon: PlayIcon,
  },
  check: {
    label: "Verify / Gate",
    badgeClass:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    ringClass:
      "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300",
    Icon: ShieldCheckIcon,
  },
  output: {
    label: "Outcome",
    badgeClass:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    ringClass:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
    Icon: RocketIcon,
  },
}

function guessPhase(heading: string, index: number, total: number): FlowchartPhase {
  const lower = heading.toLowerCase()
  if (
    /discover|inspect|read|audit|context|resume|input|prerequisite|trigger|check/.test(
      lower
    ) &&
    index < total - 1
  ) {
    return /verify|gate|lint|test|approve|confirm|audit/.test(lower)
      ? "check"
      : "input"
  }
  if (/verify|test|lint|build|gate|approve|confirm|guardrail|review/.test(lower)) {
    return "check"
  }
  if (/report|ship|push|output|closure|finish|deploy|outcome|result/.test(lower)) {
    return "output"
  }
  if (index === 0) return "input"
  if (index === total - 1 && total > 1) return "output"
  return "action"
}

/**
 * Extracts a clean step-by-step flowchart preview from Markdown `##` / `###` headings.
 */
export function inferFlowchartStepsFromMarkdown(content: string): FlowchartStep[] {
  const withoutFrontmatter = content
    .replace(/\r\n/g, "\n")
    .replace(/^---\n[\s\S]*?\n---\n?/, "")

  const lines = withoutFrontmatter.split("\n")
  const rawSteps: { title: string; detailLines: string[] }[] = []
  let inCodeFence = false

  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed.startsWith("```") || trimmed.startsWith("~~~~")) {
      inCodeFence = !inCodeFence
      continue
    }
    if (inCodeFence) continue

    const h2Match = trimmed.match(/^##\s+(.+)$/)
    if (h2Match) {
      rawSteps.push({
        title: h2Match[1].replace(/[`*_]/g, "").trim(),
        detailLines: [],
      })
      continue
    }

    if (
      rawSteps.length > 0 &&
      rawSteps[rawSteps.length - 1].detailLines.length < 2 &&
      trimmed &&
      !trimmed.startsWith("#") &&
      !trimmed.startsWith("|") &&
      !trimmed.startsWith("---")
    ) {
      const cleaned = trimmed
        .replace(/^[-*+]\s+/, "")
        .replace(/^\d+\.\s+/, "")
        .replace(/^\[[ xX]\]\s+/, "")
        .replace(/[`*_]/g, "")
        .trim()
      if (cleaned) {
        rawSteps[rawSteps.length - 1].detailLines.push(cleaned)
      }
    }
  }

  return rawSteps.slice(0, 8).map((step, idx, arr) => ({
    title: step.title,
    detail: step.detailLines[0] || undefined,
    phase: guessPhase(step.title, idx, arr.length),
  }))
}

/**
 * Builds a safe horizontal Mermaid flowchart (`flowchart LR`) from structured steps
 * when an entry does not define a custom `flowchartMermaid` diagram.
 */
export function buildMermaidFromSteps(steps: FlowchartStep[]): string {
  if (steps.length === 0) return ""

  const sanitize = (text: string) =>
    text
      .replace(/["`<>]/g, "")
      .replace(/[\r\n]+/g, " ")
      .trim()

  const lines = ["flowchart LR"]
  const nodes = steps.map((step, index) => {
    const id = `S${index + 1}`
    const label = sanitize(step.title)
    if (step.phase === "check") {
      return `${id}{"${label}"}`
    }
    if (step.phase === "output") {
      return `${id}(["${label}"])`
    }
    return `${id}["${label}"]`
  })

  if (nodes.length === 1) {
    lines.push(`  ${nodes[0]}`)
  } else {
    for (let i = 0; i < nodes.length - 1; i++) {
      lines.push(`  ${nodes[i]} --> ${nodes[i + 1]}`)
    }
  }

  return lines.join("\n")
}

interface EntryVisualGuideProps {
  content: string
  beforeSetup?: string
  afterSetup?: string
  flowchartSteps?: FlowchartStep[]
  flowchartMermaid?: string
  renderMarkdown: (markdown: string) => React.ReactNode
  onEditVisualGuide?: () => void
}

export function EntryVisualGuide({
  content,
  beforeSetup,
  afterSetup,
  flowchartSteps,
  flowchartMermaid,
  renderMarkdown,
  onEditVisualGuide,
}: EntryVisualGuideProps) {
  const hasBefore = Boolean(beforeSetup?.trim())
  const hasAfter = Boolean(afterSetup?.trim())
  const hasBeforeAfter = hasBefore || hasAfter

  const hasCustomSteps = Boolean(flowchartSteps && flowchartSteps.length > 0)
  const inferredSteps = React.useMemo(
    () => (hasCustomSteps ? [] : inferFlowchartStepsFromMarkdown(content)),
    [content, hasCustomSteps]
  )

  const displaySteps = hasCustomSteps ? flowchartSteps! : inferredSteps
  const isAutoInferred = !hasCustomSteps && inferredSteps.length > 0
  const hasCustomMermaid = Boolean(flowchartMermaid?.trim())
  const effectiveMermaid = React.useMemo(
    () =>
      hasCustomMermaid
        ? flowchartMermaid!.trim()
        : buildMermaidFromSteps(displaySteps),
    [displaySteps, flowchartMermaid, hasCustomMermaid]
  )

  return (
    <div className="space-y-6">
      {/* 1. Mermaid Flowchart Diagram (Always on Top) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold tracking-tight text-foreground">
              Project Impact Flowchart
            </h3>
            {!hasCustomMermaid && effectiveMermaid && (
              <Badge variant="outline" className="text-[10px] text-muted-foreground">
                <SparklesIcon className="size-3" />
                {isAutoInferred
                  ? "Auto-generated from headings"
                  : "Auto-generated from steps"}
              </Badge>
            )}
          </div>
          {onEditVisualGuide && (
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={onEditVisualGuide}
            >
              <GitBranchIcon data-icon="inline-start" />
              {hasCustomMermaid || hasCustomSteps
                ? "Edit Flowchart"
                : "Customize Flowchart"}
            </Button>
          )}
        </div>

        {effectiveMermaid ? (
          <MermaidDiagram
            code={effectiveMermaid}
            title={
              hasCustomMermaid
                ? "Custom Mermaid Flowchart"
                : "Project Impact Flowchart"
            }
          />
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-5 text-center">
            <p className="text-xs text-muted-foreground">
              Add structured flowchart steps or a Mermaid diagram in Edit → Visual Guide to illustrate how this runs in a project.
            </p>
          </div>
        )}
      </section>

      {/* 2. Before & After Setup Comparison */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold tracking-tight text-foreground">
              Before &amp; After Setup
            </h3>
            <p className="text-xs text-muted-foreground">
              See what changes in your project before and after applying this entry.
            </p>
          </div>
          {onEditVisualGuide && (
            <Button
              type="button"
              size="xs"
              variant="ghost"
              onClick={onEditVisualGuide}
            >
              <PencilIcon data-icon="inline-start" />
              {hasBeforeAfter ? "Edit Guide" : "Add Before & After"}
            </Button>
          )}
        </div>

        {hasBeforeAfter ? (
          <div className="grid gap-4 xl:grid-cols-2">
            {/* Before Setup Card */}
            <div className="flex flex-col overflow-hidden rounded-2xl border border-amber-500/25 bg-card/70">
              <div className="flex items-center justify-between gap-2 border-b border-amber-500/20 bg-amber-500/8 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <AlertCircleIcon className="size-4 text-amber-600 dark:text-amber-400" />
                  <span className="text-xs font-semibold tracking-wide text-amber-800 uppercase dark:text-amber-300">
                    Before Setup
                  </span>
                </div>
                <Badge
                  variant="outline"
                  className="border-amber-500/30 bg-background/70 text-[10px] text-amber-700 dark:text-amber-300"
                >
                  Without this
                </Badge>
              </div>
              <div className="flex-1 p-4 text-sm">
                {hasBefore ? (
                  renderMarkdown(beforeSetup!)
                ) : (
                  <p className="text-xs text-muted-foreground italic">
                    No &ldquo;Before Setup&rdquo; notes added yet.
                  </p>
                )}
              </div>
            </div>

            {/* After Setup Card */}
            <div className="flex flex-col overflow-hidden rounded-2xl border border-emerald-500/25 bg-card/70">
              <div className="flex items-center justify-between gap-2 border-b border-emerald-500/20 bg-emerald-500/8 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <CheckCircle2Icon className="size-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-xs font-semibold tracking-wide text-emerald-800 uppercase dark:text-emerald-300">
                    After Setup
                  </span>
                </div>
                <Badge
                  variant="outline"
                  className="border-emerald-500/30 bg-background/70 text-[10px] text-emerald-700 dark:text-emerald-300"
                >
                  With this active
                </Badge>
              </div>
              <div className="flex-1 p-4 text-sm">
                {hasAfter ? (
                  renderMarkdown(afterSetup!)
                ) : (
                  <p className="text-xs text-muted-foreground italic">
                    No &ldquo;After Setup&rdquo; notes added yet.
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-dashed border-border bg-muted/20 p-5 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">
                No Before / After comparison yet
              </p>
              <p className="text-xs text-muted-foreground">
                Document what a project looks like before and after setup so anyone can immediately understand its impact.
              </p>
            </div>
            {onEditVisualGuide && (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={onEditVisualGuide}
              >
                <SparklesIcon data-icon="inline-start" />
                Add Before &amp; After
              </Button>
            )}
          </div>
        )}
      </section>

      {/* 3. Step-by-Step Breakdown */}
      {displaySteps.length > 0 && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold tracking-tight text-foreground">
                Step-by-Step Execution
              </h3>
              <p className="text-xs text-muted-foreground">
                Detailed breakdown of each phase in your project.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-muted/20 p-5">
            <div className="mx-auto flex max-w-2xl flex-col items-stretch">
              {displaySteps.map((step, index) => {
                const phase: FlowchartPhase = step.phase ?? "action"
                const meta = FLOWCHART_PHASE_META[phase]
                const PhaseIcon = meta.Icon
                const isLast = index === displaySteps.length - 1

                return (
                  <React.Fragment key={`${step.title}-${index}`}>
                    <div className="relative flex items-start gap-3.5 rounded-xl border border-border bg-card p-3.5 shadow-xs transition-colors hover:border-primary/40">
                      {/* Step Number & Icon Node */}
                      <div
                        className={`flex size-9 shrink-0 items-center justify-center rounded-xl border font-mono text-xs font-semibold ${meta.ringClass}`}
                      >
                        <PhaseIcon className="size-4" />
                      </div>

                      {/* Step Content */}
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] font-semibold text-muted-foreground">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <h4 className="text-sm font-semibold text-foreground">
                              {step.title}
                            </h4>
                          </div>
                          <Badge
                            variant="outline"
                            className={`text-[10px] ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </Badge>
                        </div>
                        {step.detail && (
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            {step.detail}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Connector Arrow */}
                    {!isLast && (
                      <div
                        className="flex flex-col items-center py-1 text-muted-foreground/70"
                        aria-hidden="true"
                      >
                        <div className="h-3 w-px bg-border" />
                        <ArrowDownIcon className="size-3.5 -mt-0.5" />
                      </div>
                    )}
                  </React.Fragment>
                )
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
