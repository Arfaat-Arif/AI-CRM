---
paths:
  - 'client/**/*'
---

# Frontend conventions

## Structure

- Features live in `client/src/features/<feature>/`: `api.ts` (query/mutation hooks), `components/`, `pages/`, `types.ts` if needed.
- Shared app components in `client/src/components/` (see `docs/UI.md`). shadcn/ui primitives in `components/ui/`: wrap them instead of heavily editing them.
- Pages are thin: layout + feature components. Keep components under ~200 lines; split when bigger.
- Routes are lazy-loaded (`React.lazy` / router lazy).

## Data

- **Server data only through TanStack Query** hooks in `features/<x>/api.ts`. No `fetch`/axios calls inside components.
- HTTP only through `lib/api.ts` (axios instance: base URL, auth header, refresh-on-401 interceptor, error normalization).
- Query keys come from a `queryKeys` factory per feature (e.g. `contactKeys.list(filters)`, `contactKeys.detail(id)`).
- After a mutation, invalidate or update the affected queries. Use optimistic updates for drag and drop, toggles and inline edits, with rollback on error.
- **Zustand** only for client state (auth token in memory, UI preferences). Never copy server data into Zustand.
- Filters, sorting, pagination and tabs live in URL search params.

## Forms

- React Hook Form + `zodResolver` with schemas from `packages/shared`.
- Inline field errors; show server validation errors on the right fields; disable submit while saving.

## UI quality

- Every data view has loading (skeleton), empty (`EmptyState`) and error (`ErrorState` with retry) states.
- Every mutation shows a toast. Destructive actions use `ConfirmDialog`.
- Tailwind utilities with theme tokens (`bg-background`, `text-foreground`, `text-muted-foreground`, `border`). No hard-coded hex colors. Check dark mode.
- Responsive from 375px. Use `lucide-react` icons.
- Accessibility: labels on inputs, `aria-label` on icon-only buttons, keyboard navigation, visible focus.
- Hide actions the user's role can't do (use the shared permissions map), but remember the server is the real guard.
- Format money and dates with the shared `MoneyText` / `DateText` helpers (organization currency and time zone).

## TypeScript

- No `any`. Types for API data come from `packages/shared`.
- Props typed with an interface/type next to the component.
