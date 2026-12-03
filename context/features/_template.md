# Feature: <Feature Name>

- **Status:** Draft | In Progress | Shipped
- **Owner / Target:** <Optional milestone or date>
- **Relevant Context:**
  - [ ] [`context/architecture.md`](../architecture.md)
  - [ ] [`context/ui-guidelines.md`](../ui-guidelines.md)
  - [ ] [`context/convex-backend.md`](../convex-backend.md)
  - [ ] [`context/workflows.md`](../workflows.md)

## 1. Goal & User Value
Describe the problem being solved and what the user can do once this ships.

## 2. Scope
- **In scope:**
  - ...
- **Out of scope:**
  - ...

## 3. Data Model & Convex Changes
- Tables / fields / indexes added or modified in `convex/schema.ts`
- Queries / mutations added in `convex/*.ts` and typed in `lib/convex-api.ts`
- Local Browser Mode fallback behavior (if applicable)

## 4. UI & Route Changes
- New or modified routes in `app/`
- New or modified components in `components/` (note any new shadcn components to install via `.\node_modules\.bin\shadcn.cmd add ...`)
- Guardrail checks: Base UI `render` / `nativeButton={false}`, React 19 ESLint rules, `<Suspense>` around `useSearchParams()`

## 5. Acceptance Criteria & Verification
- [ ] Feature behavior verified in UI (Convex Cloud / Self-Hosted and Local Mode)
- [ ] **Dev checks:** `npm.cmd run typecheck` (0 errors) and `npm.cmd run lint` (0 errors, 0 warnings) pass (`verify.cmd`)
- [ ] **Pre-push gate:** `npm.cmd run build` passes before committing & pushing to `main` (`verify.cmd --build`)
- [ ] `context/features/INDEX.md` and affected `context/*.md` files updated
