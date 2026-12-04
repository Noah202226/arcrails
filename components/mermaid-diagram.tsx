"use client"

import * as React from "react"
import {
  AlertTriangleIcon,
  CheckIcon,
  CodeIcon,
  CopyIcon,
  GitBranchIcon,
  Maximize2Icon,
  RotateCcwIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface MermaidRenderState {
  svg: string | null
  naturalWidth: number
  naturalHeight: number
  error: string | null
  renderedKey: string
}

function extractSvgDimensions(svg: string): { width: number; height: number } {
  const viewBoxMatch = svg.match(
    /viewBox=["'][\s]*([-\d.]+)[\s,]+([-\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)[\s]*["']/i
  )
  if (viewBoxMatch) {
    const w = Number.parseFloat(viewBoxMatch[3])
    const h = Number.parseFloat(viewBoxMatch[4])
    if (Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0) {
      return { width: Math.ceil(w), height: Math.ceil(h) }
    }
  }
  return { width: 1100, height: 420 }
}

export function MermaidDiagram({
  code,
  title = "Mermaid Flowchart",
}: {
  code: string
  title?: string
}) {
  const { resolvedTheme } = useTheme()
  const rawId = React.useId()
  const safeId = React.useMemo(
    () => `mermaid-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`,
    [rawId]
  )

  const themeKey = resolvedTheme === "dark" ? "dark" : "default"
  const renderKey = `${themeKey}:${code}`

  const [state, setState] = React.useState<MermaidRenderState>({
    svg: null,
    naturalWidth: 1100,
    naturalHeight: 420,
    error: null,
    renderedKey: "",
  })
  const [showSource, setShowSource] = React.useState(false)
  const [copied, setCopied] = React.useState(false)
  const [fullscreenOpen, setFullscreenOpen] = React.useState(false)
  const [zoom, setZoom] = React.useState(1.25)
  const scrollContainerRef = React.useRef<HTMLDivElement>(null)
  const dragStateRef = React.useRef<{
    active: boolean
    startX: number
    startY: number
    scrollLeft: number
    scrollTop: number
  }>({ active: false, startX: 0, startY: 0, scrollLeft: 0, scrollTop: 0 })

  React.useEffect(() => {
    let cancelled = false

    async function renderDiagram() {
      try {
        const mermaidModule = await import("mermaid")
        const mermaid = mermaidModule.default
        mermaid.initialize({
          startOnLoad: false,
          theme: themeKey,
          securityLevel: "strict",
          fontFamily: "var(--font-sans), system-ui, sans-serif",
          flowchart: {
            curve: "basis",
            padding: 16,
            useMaxWidth: false,
          },
        })

        const renderId = `${safeId}-${Date.now()}`
        const { svg } = await mermaid.render(renderId, code.trim())
        if (!cancelled) {
          const dims = extractSvgDimensions(svg)
          setState({
            svg,
            naturalWidth: dims.width,
            naturalHeight: dims.height,
            error: null,
            renderedKey: renderKey,
          })
        }
      } catch (err) {
        if (!cancelled) {
          setState({
            svg: null,
            naturalWidth: 1100,
            naturalHeight: 420,
            error:
              err instanceof Error
                ? err.message
                : "Could not render Mermaid diagram",
            renderedKey: renderKey,
          })
        }
      }
    }

    void renderDiagram()
    return () => {
      cancelled = true
    }
  }, [code, renderKey, safeId, themeKey])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      toast.success("Copied Mermaid diagram")
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      toast.error("Could not access clipboard")
    }
  }

  const isLoading = state.renderedKey !== renderKey

  const handleOpenFullscreen = () => {
    setZoom(1.25)
    setFullscreenOpen(true)
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollContainerRef.current
    if (!el) return
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      scrollLeft: el.scrollLeft,
      scrollTop: el.scrollTop,
    }
    el.setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollContainerRef.current
    if (!el || !dragStateRef.current.active) return
    el.scrollLeft =
      dragStateRef.current.scrollLeft - (e.clientX - dragStateRef.current.startX)
    el.scrollTop =
      dragStateRef.current.scrollTop - (e.clientY - dragStateRef.current.startY)
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollContainerRef.current
    dragStateRef.current.active = false
    if (el && el.hasPointerCapture(e.pointerId)) {
      el.releasePointerCapture(e.pointerId)
    }
  }

  return (
    <>
      <div className="my-3 overflow-hidden rounded-xl border border-border bg-card/70">
        <div className="flex items-center justify-between gap-2 border-b border-border/70 bg-muted/50 px-3 py-1.5">
          <div className="flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
            <GitBranchIcon className="size-3.5 text-primary" />
            <span>{title}</span>
          </div>
          <div className="flex items-center gap-1">
            {!showSource && state.svg && !state.error && (
              <Button
                type="button"
                size="xs"
                variant="ghost"
                onClick={handleOpenFullscreen}
              >
                <Maximize2Icon data-icon="inline-start" />
                Fullscreen
              </Button>
            )}
            <Button
              type="button"
              size="xs"
              variant="ghost"
              onClick={() => setShowSource((prev) => !prev)}
            >
              <CodeIcon data-icon="inline-start" />
              {showSource ? "Diagram" : "Source"}
            </Button>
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
        </div>

        {showSource ? (
          <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-6 text-foreground/90">
            <code>{code}</code>
          </pre>
        ) : state.error ? (
          <div className="space-y-2.5 p-4">
            <div className="flex items-center gap-2 text-xs text-destructive">
              <AlertTriangleIcon className="size-3.5 shrink-0" />
              <span>Mermaid syntax error: {state.error}</span>
            </div>
            <pre className="overflow-x-auto rounded-lg bg-muted/60 p-3 font-mono text-xs leading-6 text-foreground/90">
              <code>{code}</code>
            </pre>
          </div>
        ) : isLoading || !state.svg ? (
          <div className="flex min-h-[120px] items-center justify-center p-6 text-xs text-muted-foreground">
            Rendering flowchart diagram...
          </div>
        ) : (
          <div
            role="button"
            tabIndex={0}
            title="Click to open fullscreen flowchart"
            onClick={handleOpenFullscreen}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                handleOpenFullscreen()
              }
            }}
            className="flex cursor-zoom-in justify-center overflow-x-auto p-5 transition-colors hover:bg-muted/20 [&_svg]:h-auto [&_svg]:max-w-full"
            dangerouslySetInnerHTML={{ __html: state.svg }}
          />
        )}
      </div>

      <Dialog open={fullscreenOpen} onOpenChange={setFullscreenOpen}>
        <DialogContent className="flex h-[94dvh] max-h-[94dvh] w-[96vw] max-w-[96vw] flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-[96vw]">
          <DialogHeader className="shrink-0 flex-row flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5 pr-14">
            <div className="space-y-0.5">
              <DialogTitle className="flex items-center gap-2 text-base">
                <GitBranchIcon className="size-4 text-primary" />
                {title}
              </DialogTitle>
              <DialogDescription className="text-xs">
                Drag to pan, scroll, or use zoom controls (50%–400%) to inspect the flowchart.
              </DialogDescription>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                type="button"
                size="icon-xs"
                variant="outline"
                aria-label="Zoom out"
                disabled={zoom <= 0.5}
                onClick={() =>
                  setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))
                }
              >
                <ZoomOutIcon />
              </Button>
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() => setZoom(1.25)}
                className="min-w-[58px] font-mono text-[11px]"
                title="Reset zoom to 125%"
              >
                {Math.round(zoom * 100)}%
              </Button>
              <Button
                type="button"
                size="icon-xs"
                variant="outline"
                aria-label="Zoom in"
                disabled={zoom >= 4}
                onClick={() =>
                  setZoom((z) => Math.min(4, Number((z + 0.25).toFixed(2))))
                }
              >
                <ZoomInIcon />
              </Button>
              <Button
                type="button"
                size="icon-xs"
                variant="ghost"
                aria-label="Reset zoom"
                onClick={() => setZoom(1.25)}
              >
                <RotateCcwIcon />
              </Button>
              <Button
                type="button"
                size="xs"
                variant="secondary"
                onClick={() => void handleCopy()}
              >
                {copied ? (
                  <CheckIcon data-icon="inline-start" />
                ) : (
                  <CopyIcon data-icon="inline-start" />
                )}
                {copied ? "Copied" : "Copy Mermaid"}
              </Button>
            </div>
          </DialogHeader>

          <div
            ref={scrollContainerRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="min-h-0 flex-1 cursor-grab overflow-auto bg-muted/20 p-8 select-none active:cursor-grabbing"
          >
            <div className="flex min-h-full min-w-full items-center justify-center">
              {state.svg && (
                <div
                  style={{
                    width: `${Math.round(state.naturalWidth * zoom)}px`,
                    height: `${Math.round(state.naturalHeight * zoom)}px`,
                  }}
                  className="shrink-0 transition-[width,height] duration-150 [&_svg]:h-full [&_svg]:w-full [&_svg]:max-w-none"
                  dangerouslySetInnerHTML={{ __html: state.svg }}
                />
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
