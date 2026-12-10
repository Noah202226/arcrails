"use client"

import * as React from "react"
import {
  CheckIcon,
  CodeIcon,
  CopyIcon,
  FileTextIcon,
  GitBranchIcon,
} from "lucide-react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { toast } from "sonner"

import { EntryVisualGuide } from "@/components/entry-visual-guide"
import { MermaidDiagram } from "@/components/mermaid-diagram"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { EntryFormat, FlowchartStep } from "@/lib/types"

export interface ParsedFrontmatter {
  frontmatter: Record<string, string>
  body: string
}

export function parseFrontmatter(raw: string): ParsedFrontmatter {
  const normalized = raw.replace(/\r\n/g, "\n")
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!match) {
    return { frontmatter: {}, body: raw }
  }

  const yamlBlock = match[1]
  const body = match[2].trimStart()
  const frontmatter: Record<string, string> = {}

  const lines = yamlBlock.split("\n")
  let currentKey: string | null = null
  let buffer: string[] = []

  const flush = () => {
    if (currentKey) {
      frontmatter[currentKey] = buffer.join(" ").trim()
    }
    currentKey = null
    buffer = []
  }

  for (const line of lines) {
    const keyMatch = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/)
    if (keyMatch && !line.startsWith(" ") && !line.startsWith("\t")) {
      flush()
      currentKey = keyMatch[1]
      const value = keyMatch[2].trim()
      if (value && value !== ">-" && value !== ">" && value !== "|-" && value !== "|") {
        buffer.push(value.replace(/^["']|["']$/g, ""))
      }
    } else if (currentKey && line.trim()) {
      buffer.push(line.trim())
    }
  }
  flush()

  return { frontmatter, body }
}

export function getReadableExcerpt(content: string, format: EntryFormat): string {
  if (format !== "markdown") {
    return content.trim()
  }
  const { body } = parseFrontmatter(content)
  return (body || content).trim()
}

function CopyableCodeBlock({
  language,
  code,
}: {
  language?: string
  code: string
}) {
  const [copied, setCopied] = React.useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      toast.success("Copied code block")
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      toast.error("Could not access clipboard")
    }
  }

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-border bg-muted/50">
      <div className="flex items-center justify-between border-b border-border/70 bg-muted/60 px-3 py-1.5">
        <span className="font-mono text-[11px] text-muted-foreground">
          {language || "code"}
        </span>
        <Button
          type="button"
          size="xs"
          variant="ghost"
          onClick={() => void handleCopy()}
        >
          {copied ? (
            <CheckIcon data-icon="inline-start" />
          ) : (
            <CopyIcon data-icon="inline-start" />
          )}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-6 text-foreground/90">
        <code>{code}</code>
      </pre>
    </div>
  )
}

export function FormattedMarkdown({ content }: { content: string }) {
  const { frontmatter, body } = React.useMemo(
    () => parseFrontmatter(content),
    [content]
  )
  const frontmatterEntries = Object.entries(frontmatter)

  return (
    <div className="space-y-4">
      {frontmatterEntries.length > 0 && (
        <div className="rounded-xl border border-border bg-muted/35 p-3.5">
          <div className="mb-2 flex items-center gap-2">
            <Badge variant="outline" className="font-mono text-[11px]">
              Frontmatter
            </Badge>
          </div>
          <dl className="space-y-1.5 text-sm">
            {frontmatterEntries.map(([key, value]) => (
              <div
                key={key}
                className="grid gap-1 sm:grid-cols-[110px_1fr] sm:items-baseline"
              >
                <dt className="font-mono text-xs text-muted-foreground">
                  {key}
                </dt>
                <dd className="text-sm leading-relaxed text-foreground">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <div className="max-w-[76ch] break-words">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h1: ({ children }) => (
              <h1 className="mt-5 mb-2.5 border-b border-border pb-1.5 font-heading text-lg font-semibold tracking-tight text-foreground first:mt-0">
                {children}
              </h1>
            ),
            h2: ({ children }) => (
              <h2 className="mt-5 mb-2 font-heading text-base font-semibold tracking-tight text-foreground first:mt-0">
                {children}
              </h2>
            ),
            h3: ({ children }) => (
              <h3 className="mt-4 mb-1.5 font-heading text-sm font-semibold text-foreground first:mt-0">
                {children}
              </h3>
            ),
            p: ({ children }) => (
              <p className="my-2.5 text-sm leading-7 text-foreground/90 first:mt-0 last:mb-0">
                {children}
              </p>
            ),
            ul: ({ children }) => (
              <ul className="my-2.5 list-disc space-y-1.5 pl-5 text-sm leading-6 text-foreground/90">
                {children}
              </ul>
            ),
            ol: ({ children }) => (
              <ol className="my-2.5 list-decimal space-y-1.5 pl-5 text-sm leading-6 text-foreground/90">
                {children}
              </ol>
            ),
            li: ({ children }) => <li className="pl-0.5">{children}</li>,
            strong: ({ children }) => (
              <strong className="font-semibold text-foreground">
                {children}
              </strong>
            ),
            blockquote: ({ children }) => (
              <blockquote className="my-3 border-l-2 border-primary/50 pl-3.5 text-sm text-muted-foreground italic">
                {children}
              </blockquote>
            ),
            hr: () => <hr className="my-4 border-border" />,
            a: ({ href, children }) => (
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-primary underline underline-offset-4 hover:opacity-80"
              >
                {children}
              </a>
            ),
            table: ({ children }) => (
              <div className="my-3 overflow-x-auto rounded-xl border border-border">
                <table className="w-full border-collapse text-left text-xs">
                  {children}
                </table>
              </div>
            ),
            thead: ({ children }) => (
              <thead className="border-b border-border bg-muted/50 text-foreground">
                {children}
              </thead>
            ),
            th: ({ children }) => (
              <th className="px-3 py-2 font-medium">{children}</th>
            ),
            td: ({ children }) => (
              <td className="border-t border-border/60 px-3 py-2 text-foreground/90">
                {children}
              </td>
            ),
            pre: ({ children }) => <>{children}</>,
            code: ({ className, children }) => {
              const langMatch = /language-([\w-]+)/.exec(className || "")
              const rawText = String(children).replace(/\n$/, "")
              const isBlock = Boolean(langMatch) || rawText.includes("\n")

              if (isBlock) {
                if (langMatch?.[1]?.toLowerCase() === "mermaid") {
                  return <MermaidDiagram code={rawText} />
                }
                return (
                  <CopyableCodeBlock
                    language={langMatch?.[1]}
                    code={rawText}
                  />
                )
              }

              return (
                <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[12px] text-foreground">
                  {children}
                </code>
              )
            },
          }}
        >
          {body}
        </ReactMarkdown>
      </div>
    </div>
  )
}

export function EntryContentViewer({
  content,
  format,
  beforeSetup,
  afterSetup,
  flowchartSteps,
  flowchartMermaid,
  onEditVisualGuide,
}: {
  content: string
  format: EntryFormat
  beforeSetup?: string
  afterSetup?: string
  flowchartSteps?: FlowchartStep[]
  flowchartMermaid?: string
  onEditVisualGuide?: () => void
}) {
  const isMarkdown = format === "markdown"
  const lineCount = React.useMemo(
    () => content.split(/\r?\n/).length,
    [content]
  )

  const hasVisualGuideData = Boolean(
    beforeSetup?.trim() ||
      afterSetup?.trim() ||
      (flowchartSteps && flowchartSteps.length > 0) ||
      flowchartMermaid?.trim()
  )

  const defaultTab = hasVisualGuideData
    ? "visual"
    : isMarkdown
      ? "readable"
      : "raw"

  return (
    <Tabs defaultValue={defaultTab} className="gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <TabsList>
          <TabsTrigger value="visual">
            <GitBranchIcon />
            Visual Guide
          </TabsTrigger>
          {isMarkdown && (
            <TabsTrigger value="readable">
              <FileTextIcon />
              Readable
            </TabsTrigger>
          )}
          <TabsTrigger value="raw">
            <CodeIcon />
            Raw Source
          </TabsTrigger>
        </TabsList>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>{isMarkdown ? "Markdown" : format.toUpperCase()}</span>
          <span>{lineCount} lines</span>
        </div>
      </div>

      <TabsContent value="visual" className="pt-1">
        <EntryVisualGuide
          content={content}
          beforeSetup={beforeSetup}
          afterSetup={afterSetup}
          flowchartSteps={flowchartSteps}
          flowchartMermaid={flowchartMermaid}
          renderMarkdown={(md) => <FormattedMarkdown content={md} />}
          onEditVisualGuide={onEditVisualGuide}
        />
      </TabsContent>

      {isMarkdown && (
        <TabsContent
          value="readable"
          className="rounded-lg border border-border bg-card p-6"
        >
          <FormattedMarkdown content={content} />
        </TabsContent>
      )}

      <TabsContent value="raw">
        <pre className="overflow-x-auto rounded-lg border border-border bg-muted/50 p-4 font-mono text-[13px] leading-6 whitespace-pre-wrap text-foreground/90">
          {content}
        </pre>
      </TabsContent>
    </Tabs>
  )
}
