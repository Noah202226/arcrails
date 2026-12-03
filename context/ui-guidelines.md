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
