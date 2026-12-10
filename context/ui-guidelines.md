# UI, shadcn/ui, React 19 & Next.js 16 Guidelines

Read this file before creating or modifying pages, layouts, forms, dialogs, or UI components.

---

## 1. shadcn/ui (`base-maia` on `@base-ui/react`)

This project is configured in `components.json` with `"style": "base-maia"`, `"baseColor": "mist"`, and `"iconLibrary": "lucide"`. It uses **`@base-ui/react`**, **NOT Radix UI**.

- **Use `render={<Element />}`, never `asChild`:**
  ```tsx
  <BreadcrumbLink render={<Link href="/" />}>ArcRails</BreadcrumbLink>
  ```
- **Mandatory `nativeButton={false}` when rendering non-`<button>` inside `<Button>`:**
  Base UI's `Button` asserts native `<button>` semantics by default and throws a console error if given `<Link>` without `nativeButton={false}`:
  ```tsx
  <Button
    size="xs"
    variant="outline"
    nativeButton={false}
    render={<Link href="/settings/convex" />}
  >
    Configure Convex
  </Button>
  ```
- **`SelectValue` labels in Base UI:** `<SelectValue />` renders the raw `value` string unless passed explicit children. Always render the human-readable label inside `<SelectValue>{label}</SelectValue>`.
- **`SidebarMenuButton` + `tooltip` + interactive trigger:**
  When `SidebarMenuButton` receives `tooltip`, it wraps its `render` prop inside `<TooltipTrigger>`. Pass `render={<CollapsibleTrigger />}` **into** `SidebarMenuButton` (not `SidebarMenuButton` into `CollapsibleTrigger`).
- **Adding new components:**
  ```powershell
  .\node_modules\.bin\shadcn.cmd add <component-name> --yes
  ```
- **Styling tokens:** Use Tailwind v4 semantic tokens defined in `app/globals.css` (`bg-background`, `text-foreground`, `bg-card`, `text-muted-foreground`, `border-border`, `bg-primary`) instead of hardcoded colors.

---

## 2. React 19 Strict ESLint Rules

`eslint-config-next` for Next.js 16 enforces strict React 19 hook rules:

1. **No synchronous `setState` inside `useEffect`** (`react-hooks/set-state-in-effect`):
   - Subscribe to browser/external stores (`window.matchMedia`, `localStorage`, custom window events) via `React.useSyncExternalStore` with a safe `getServerSnapshot` (see `hooks/use-mobile.ts` and `components/convex-client-provider.tsx`).
   - Calling `setState` inside an async external subscription callback (e.g. `client.subscribeToConnectionState`) is valid.
2. **No reading or writing `ref.current` during render** (`react-hooks/refs`):
   - To reset dialog or form state when switching between "Create" and "Edit", pass an incrementing `key` prop to the dialog (see `dialogSession` in `components/entries-provider.tsx`) and initialize `useState` directly from props.

---

## 3. Next.js 16 (App Router + Turbopack)

- **Read local Next.js docs first:** Before using new or potentially changed Next.js APIs, check `node_modules/next/dist/docs/`.
- **Default to Server Components:** Keep `app/**/page.tsx` and `app/layout.tsx` as Server Components; add `"use client"` only to interactive leaf/client components.
- **`<React.Suspense>` around `useSearchParams()`:** Any Client Component calling `useSearchParams()` (`AppSidebar`, `SiteHeader`, `LibraryWorkspace`) **must** be wrapped in `<React.Suspense>` so `npm.cmd run build` static prerendering succeeds cleanly.
- **Toast notifications:** Global `<Toaster />` (`sonner`) is already mounted in `app/layout.tsx`; call `toast(...)`, `toast.success(...)`, `toast.info(...)`, or `toast.error(...)` from client components.

---

## 4. UI/UX Cleanliness & Modal Standards

Follow these UX guardrails across all pages and future features:

1. **Single Primary CTA per View (Zero Redundant Create Buttons):**
   - Keep the sidebar dedicated to navigation and status, and the top bar dedicated to breadcrumbs, backend status, and theme controls.
   - Place **one** clear, context-aware primary action button in the page header toolbar (e.g. `+ New Rule`, `+ New Skill`, `+ New Template`) rather than repeating generic `+ New Entry` buttons in multiple chrome areas.
2. **Section-Specific Create Modals:**
   - Scope every create modal to the active sidebar view: show a destination badge + icon (e.g. `Adding to Rules & Guardrails`), hide redundant Category/Type pickers when already inside that section, provide tailored placeholders & default filenames, and offer a 1-click starter boilerplate button.
3. **Spacious, Multi-Column Detail & CRUD Modals:**
   - For content-heavy detail viewers or builders (Markdown prompts, stack templates, configs), avoid cramped narrow dialogs. Use wide or near-fullscreen minimal-margin layouts (`w-[calc(100vw-1.5rem)] h-[calc(100dvh-1.5rem)]`) split into 2–3 independently scrollable columns with pinned header and footer actions.
   - Make long prompts, instructions, and CLI commands directly editable inline (**Readable / Edit / Raw** tabs) with a 1-click reset to auto-generated.
4. **Readable Content Previews:**
   - Strip noisy boilerplate (such as YAML frontmatter `---`) from card preview excerpts, use legible contrast (`text-foreground/85`), render formatted Markdown in detail views alongside Raw source, and offer clean Grid/List switching where appropriate.
   - Keep directory routes (like `/stacks` and `/guides`) focused on a clean scannable list/grid and move dense forms or detail workbenches into dedicated modals.
5. **Full-Width `@container` Layout Shell:**
   - Main content lives inside a full-width `@container` wrapper (`w-full px-4 py-5 sm:px-6 lg:px-7` in `app/layout.tsx`) — never cap directory workspaces with `max-w-*` margins — so card grids (`@2xl:grid-cols-2 @5xl:grid-cols-3`) fill the viewport and reflow smoothly when toggling the sidebar (`Ctrl+B`).
   - Use the **Unified Command Bar** (`rounded-lg border bg-card p-2.5`) with the `/` search shortcut (`hooks/use-search-shortcut.ts`) across directory workspaces.
6. **Base UI `SheetContent` Width & Mermaid Fullscreen Rules:**
   - `components/ui/sheet.tsx` sets `data-[side=right]:w-3/4`, which overrides plain `sm:w-[...]` classes. Always override wide drawers with `data-[side=right]:w-[calc(100vw-0.75rem)] data-[side=right]:sm:w-[calc(100vw-2rem)] data-[side=right]:sm:max-w-none`.
   - In `components/mermaid-diagram.tsx`, keep `flowchart: { useMaxWidth: false }`, read natural `viewBox` dimensions, and scale explicit CSS `width`/`height` (50%–400%) with drag-to-pan so fullscreen SVGs never collapse or clip.
   - Visual Guide section order: **1. Mermaid Flowchart (top)** (auto-generated `flowchart LR` from steps if no custom Mermaid is set) → **2. Before & After Setup** → **3. Step-by-Step Execution**.
