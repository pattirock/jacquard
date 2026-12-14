// Entry point "@pmateos/ui/data-table": kept separate so apps that never render a
// table do not bundle TanStack Table. See docs/adr/004-data-table.md.
export {
  DataTable,
  type DataTableProps,
  type DataTableSorting,
} from "../components/data-table/data-table.js";

// Column definitions are TanStack Table's own API (a deliberate, stable dependency).
export { createColumnHelper, type ColumnDef } from "@tanstack/react-table";
