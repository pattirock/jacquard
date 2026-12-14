"use client";
// Client component: sorting state and TanStack Table's row models.
// Published from its own entry point, "@pmateos/ui/data-table" (docs/adr/004-data-table.md).

import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortDirection,
  type SortingState,
} from "@tanstack/react-table";
import type { ReactNode } from "react";

import { useControllableState } from "../../hooks/use-controllable-state.js";
import { cn } from "../../lib/cn.js";
import { focusRing } from "../../lib/styles.js";

/** Sorting state: the sorted column ids, in priority order. */
export type DataTableSorting = SortingState;

export interface DataTableProps<TData> {
  data: TData[];
  /**
   * TanStack Table column definitions (use `createColumnHelper` from this entry point).
   * TanStack's ColumnDef is invariant in its value type, so mixed columns need `any`
   * here; `createColumnHelper` keeps each column fully typed.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  columns: ColumnDef<TData, any>[];
  /** Required: names the table for screen readers. */
  caption: ReactNode;
  /** Keeps the caption for assistive technology but hides it visually. */
  hideCaption?: boolean;
  /** Shown in a single cell when `data` is empty. */
  emptyMessage?: ReactNode;
  /** Sorting on/off for the whole table. Columns can opt out with `enableSorting: false`. */
  enableSorting?: boolean;
  /** Controlled sorting. Use together with `onSortingChange`. */
  sorting?: DataTableSorting;
  /** Initial sorting when uncontrolled. */
  defaultSorting?: DataTableSorting;
  /** Called with the new sorting state. */
  onSortingChange?: (sorting: DataTableSorting) => void;
  /** Stable row ids (e.g. database ids). Defaults to the row index. */
  getRowId?: (row: TData, index: number) => string;
  className?: string;
}

function ariaSort(direction: false | SortDirection) {
  if (direction === "asc") return "ascending";
  if (direction === "desc") return "descending";
  return "none";
}

function SortIcon({ direction }: { direction: false | SortDirection }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-3.5">
      <path
        d="M5 6l3-3 3 3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={direction === "desc" ? 0.3 : 1}
      />
      <path
        d="M5 10l3 3 3-3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={direction === "asc" ? 0.3 : 1}
      />
    </svg>
  );
}

/**
 * An accessible data table with sortable columns.
 *
 * - A real `<table>` with `<caption>`, `<th scope="col">` and `aria-sort`, so
 *   screen readers announce the table name, headers and sort order.
 * - Sortable headers are buttons: reachable with Tab and toggled with Enter/Space.
 */
export function DataTable<TData>({
  data,
  columns,
  caption,
  hideCaption = false,
  emptyMessage = "No results.",
  enableSorting = true,
  sorting,
  defaultSorting,
  onSortingChange,
  getRowId,
  className,
}: DataTableProps<TData>) {
  const [sortingState, setSortingState] = useControllableState<DataTableSorting>({
    value: sorting,
    defaultValue: defaultSorting ?? [],
    onChange: onSortingChange,
    name: "DataTable",
  });

  const table = useReactTable({
    data,
    columns,
    state: { sorting: sortingState },
    onSortingChange: setSortingState,
    enableSorting,
    getRowId,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const rows = table.getRowModel().rows;

  return (
    <div className={cn("w-full overflow-x-auto", className)}>
      <table className="w-full border-collapse text-sm text-fg">
        <caption className={cn("mb-2 text-left font-semibold", hideCaption && "sr-only")}>
          {caption}
        </caption>
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const canSort = header.column.getCanSort();
                const direction = header.column.getIsSorted();
                const label = header.isPlaceholder
                  ? null
                  : flexRender(header.column.columnDef.header, header.getContext());

                return (
                  <th
                    key={header.id}
                    scope="col"
                    colSpan={header.colSpan}
                    aria-sort={canSort ? ariaSort(direction) : undefined}
                    className="border-b border-border-strong px-3 py-2 text-left font-medium text-fg-muted"
                  >
                    {canSort && !header.isPlaceholder ? (
                      <button
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                        className={cn(
                          "-mx-1 inline-flex items-center gap-1 rounded-control px-1 hover:text-fg",
                          focusRing,
                        )}
                      >
                        {label}
                        <SortIcon direction={direction} />
                      </button>
                    ) : (
                      label
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {rows.length > 0 ? (
            rows.map((row) => (
              <tr key={row.id} className="border-b border-border hover:bg-surface-muted">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-3 py-2">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={table.getVisibleLeafColumns().length}
                className="px-3 py-6 text-center text-fg-muted"
              >
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
