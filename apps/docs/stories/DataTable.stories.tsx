import { createColumnHelper, DataTable } from "@pmateos/ui/data-table";
import type { Meta, StoryObj } from "@storybook/react-vite";

interface Component {
  name: string;
  status: "Stable" | "Beta";
  client: boolean;
  tests: number;
}

const components: Component[] = [
  { name: "Button", status: "Stable", client: false, tests: 12 },
  { name: "Dialog", status: "Beta", client: true, tests: 9 },
  { name: "Field", status: "Stable", client: false, tests: 10 },
  { name: "Switch", status: "Stable", client: true, tests: 14 },
  { name: "Tabs", status: "Beta", client: true, tests: 8 },
];

const column = createColumnHelper<Component>();

const columns = [
  column.accessor("name", { header: "Component" }),
  column.accessor("status", { header: "Status" }),
  column.accessor("client", {
    header: "Client component",
    enableSorting: false,
    cell: (info) => (info.getValue() ? "Yes" : "No"),
  }),
  column.accessor("tests", { header: "Tests" }),
];

const meta = {
  title: "Components/DataTable",
  component: DataTable,
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => <DataTable data={components} columns={columns} caption="Jacquard components" />,
};

export const Sorted: Story = {
  render: () => (
    <DataTable
      data={components}
      columns={columns}
      caption="Jacquard components"
      defaultSorting={[{ id: "tests", desc: true }]}
    />
  ),
};

export const Empty: Story = {
  render: () => (
    <DataTable
      data={[]}
      columns={columns}
      caption="Jacquard components"
      emptyMessage="No components match your filters."
    />
  ),
};
