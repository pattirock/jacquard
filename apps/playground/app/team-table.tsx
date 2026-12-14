"use client";

// Column definitions contain functions (cell renderers), so they live in a client
// component. The data itself comes from the Server Component (app/page.tsx).
import { createColumnHelper, DataTable } from "@pmateos/ui/data-table";

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  location: string;
  since: number;
}

const column = createColumnHelper<TeamMember>();

const columns = [
  column.accessor("name", { header: "Name" }),
  column.accessor("role", { header: "Role" }),
  column.accessor("location", { header: "Location", enableSorting: false }),
  column.accessor("since", {
    header: "Member since",
    cell: (info) => info.getValue().toString(),
  }),
];

export function TeamTable({ members }: { members: TeamMember[] }) {
  return (
    <DataTable
      data={members}
      columns={columns}
      caption="Design system team"
      defaultSorting={[{ id: "name", desc: false }]}
      getRowId={(member) => member.id}
    />
  );
}
