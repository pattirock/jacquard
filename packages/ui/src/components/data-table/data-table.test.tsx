import { createColumnHelper } from "@tanstack/react-table";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { axeViolations } from "../../test-utils/axe.js";
import { DataTable, type DataTableProps } from "./data-table.js";

afterEach(cleanup);

interface Person {
  id: string;
  name: string;
  role: string;
  age: number;
}

const people: Person[] = [
  { id: "p1", name: "Carla", role: "Designer", age: 34 },
  { id: "p2", name: "Alba", role: "Engineer", age: 29 },
  { id: "p3", name: "Bruno", role: "Manager", age: 41 },
];

const column = createColumnHelper<Person>();
const columns = [
  column.accessor("name", { header: "Name" }),
  column.accessor("role", { header: "Role", enableSorting: false }),
  column.accessor("age", { header: "Age", cell: (info) => `${info.getValue()} years` }),
];

function renderTable(props: Partial<DataTableProps<Person>> = {}) {
  return render(<DataTable data={people} columns={columns} caption="Team" {...props} />);
}

/** First-column text of every body row, in order. */
function names() {
  const [, body] = screen.getAllByRole("rowgroup");
  return within(body as HTMLElement)
    .getAllByRole("row")
    .map((row) => within(row).getAllByRole("cell")[0]?.textContent);
}

const header = (name: string) => screen.getByRole("columnheader", { name: new RegExp(name) });

describe("DataTable", () => {
  it("is a table named by its caption, with column headers and cells", () => {
    renderTable();

    expect(screen.getByRole("table", { name: "Team" })).toBeTruthy();
    expect(screen.getAllByRole("columnheader")).toHaveLength(3);
    expect(screen.getByRole("cell", { name: "34 years" })).toBeTruthy();
    expect(names()).toEqual(["Carla", "Alba", "Bruno"]);
  });

  it("can hide the caption visually and keep the table named", () => {
    renderTable({ hideCaption: true });

    expect(screen.getByRole("table", { name: "Team" })).toBeTruthy();
    expect(screen.getByText("Team").className).toContain("sr-only");
  });

  it("sorts with the header button and exposes aria-sort", () => {
    renderTable();
    expect(header("Name").getAttribute("aria-sort")).toBe("none");

    fireEvent.click(within(header("Name")).getByRole("button"));
    expect(header("Name").getAttribute("aria-sort")).toBe("ascending");
    expect(names()).toEqual(["Alba", "Bruno", "Carla"]);

    fireEvent.click(within(header("Name")).getByRole("button"));
    expect(header("Name").getAttribute("aria-sort")).toBe("descending");
    expect(names()).toEqual(["Carla", "Bruno", "Alba"]);
  });

  it("does not make non-sortable columns interactive", () => {
    renderTable();
    const role = header("Role");

    expect(within(role).queryByRole("button")).toBeNull();
    expect(role.hasAttribute("aria-sort")).toBe(false);
  });

  it("can disable sorting for the whole table", () => {
    renderTable({ enableSorting: false });
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("starts from defaultSorting", () => {
    renderTable({ defaultSorting: [{ id: "age", desc: false }] });

    expect(header("Age").getAttribute("aria-sort")).toBe("ascending");
    expect(names()).toEqual(["Alba", "Carla", "Bruno"]);
  });

  it("supports controlled sorting", () => {
    const onSortingChange = vi.fn();
    const { rerender } = render(
      <DataTable
        data={people}
        columns={columns}
        caption="Team"
        sorting={[{ id: "age", desc: true }]}
        onSortingChange={onSortingChange}
      />,
    );
    expect(names()).toEqual(["Bruno", "Carla", "Alba"]);

    fireEvent.click(within(header("Name")).getByRole("button"));
    expect(onSortingChange).toHaveBeenCalledWith([{ id: "name", desc: false }]);
    // Controlled: nothing changes until the parent passes the new state.
    expect(names()).toEqual(["Bruno", "Carla", "Alba"]);

    rerender(
      <DataTable
        data={people}
        columns={columns}
        caption="Team"
        sorting={[{ id: "name", desc: false }]}
        onSortingChange={onSortingChange}
      />,
    );
    expect(names()).toEqual(["Alba", "Bruno", "Carla"]);
  });

  it("shows an empty message spanning every column", () => {
    renderTable({ data: [], emptyMessage: "Nobody here yet." });
    const cell = screen.getByRole("cell", { name: "Nobody here yet." });

    expect(cell.getAttribute("colspan")).toBe("3");
  });

  it("uses the default empty message", () => {
    renderTable({ data: [] });
    expect(screen.getByRole("cell", { name: "No results." })).toBeTruthy();
  });

  it("accepts stable row ids", () => {
    const getRowId = vi.fn((row: Person) => row.id);
    renderTable({ getRowId });

    expect(getRowId).toHaveBeenCalled();
  });

  it("has no axe violations", async () => {
    const { container } = renderTable({ defaultSorting: [{ id: "name", desc: false }] });
    expect(await axeViolations(container)).toEqual([]);
  });
});
