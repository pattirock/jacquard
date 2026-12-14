# ui ADR-004 · DataTable on TanStack Table, in its own entry point

|             |               |
| ----------- | ------------- |
| **Status**  | Accepted      |
| **Date**    | 2026-12-14    |
| **Package** | `@pmateos/ui` |

## Context

Product teams need tables with sorting (and later filtering and pagination). Table state logic
(row models, multi-column sorting, stable sort, column visibility) is large and well solved by
headless libraries. A table also pulls in noticeably more code than any other component, and most
screens never render one.

## Decision

1. **Build `DataTable` on TanStack Table**, which is headless: it computes rows and state, while
   Jacquard owns the markup and styles.
2. **TanStack is a permanent, public dependency**, unlike Radix (ADR-003). Column definitions are
   TanStack's `ColumnDef`, and `createColumnHelper` is re-exported. Wrapping its column API would
   add a large surface to maintain without real benefit.
3. **Separate entry point: `@pmateos/ui/data-table`.** The main entry never imports TanStack, so
   apps that do not render tables do not bundle it, regardless of their bundler's tree-shaking.
4. **Semantic table markup:** a real `<table>` with a required `caption` (its accessible name),
   `<th scope="col">`, `aria-sort` on sortable columns and native buttons in sortable headers.
   No grid role or custom keyboard model: tabular data, not an interactive grid.
5. **Sorting state uses `useControllableState`**, like Switch: controlled (`sorting` +
   `onSortingChange`) or uncontrolled (`defaultSorting`).

## Consequences

- `columns` is typed `ColumnDef<TData, any>[]`: TanStack's type is invariant in the cell value
  type, so a list of mixed columns needs `any`. `createColumnHelper` keeps each column fully typed
  for consumers. The single `eslint-disable` is documented in place.
- Column definitions contain functions (cell renderers), so they cannot be passed from a Server
  Component. The pattern is: fetch data on the server, pass it to a small client component that
  defines the columns and renders `DataTable` (see `apps/playground/app/team-table.tsx`).
- Filtering, pagination and row selection can be added later as opt-in props without breaking
  this API.
