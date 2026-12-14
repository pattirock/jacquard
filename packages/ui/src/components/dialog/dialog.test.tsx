import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { axeViolations } from "../../test-utils/axe.js";
import { Button } from "../button/button.js";
import { Dialog, DialogClose } from "./dialog.js";

afterEach(cleanup);

function renderDialog(props: Partial<Parameters<typeof Dialog>[0]> = {}) {
  return render(
    <Dialog
      trigger={<Button>Delete project</Button>}
      title="Delete project?"
      description="This cannot be undone."
      footer={
        <DialogClose>
          <Button variant="secondary">Cancel</Button>
        </DialogClose>
      }
      {...props}
    >
      <p>All its files will be removed.</p>
    </Dialog>,
  );
}

function openDialog() {
  fireEvent.click(screen.getByRole("button", { name: "Delete project" }));
  return screen.getByRole("dialog", { name: "Delete project?" });
}

describe("Dialog", () => {
  it("is closed until the trigger is clicked", () => {
    renderDialog();
    expect(screen.queryByRole("dialog")).toBeNull();

    const dialog = openDialog();
    expect(dialog.textContent).toContain("All its files will be removed.");
  });

  it("is named by the title and described by the description", () => {
    renderDialog();
    const dialog = openDialog();
    const descriptionId = dialog.getAttribute("aria-describedby") ?? "";

    expect(document.getElementById(descriptionId)?.textContent).toBe("This cannot be undone.");
  });

  it("has no aria-describedby when there is no description", () => {
    renderDialog({ description: undefined });
    expect(openDialog().hasAttribute("aria-describedby")).toBe(false);
  });

  it("moves focus inside the dialog when it opens", () => {
    renderDialog();
    const dialog = openDialog();

    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  it("closes with Escape and reports it", () => {
    const onOpenChange = vi.fn();
    renderDialog({ onOpenChange });
    const dialog = openDialog();

    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("closes with the labelled close button", () => {
    renderDialog({ closeLabel: "Close dialog" });
    openDialog();

    fireEvent.click(screen.getByRole("button", { name: "Close dialog" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("closes from a DialogClose in the footer", () => {
    renderDialog();
    openDialog();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("can be controlled without a trigger", () => {
    const { rerender } = render(<Dialog open title="Controlled" />);
    expect(screen.getByRole("dialog", { name: "Controlled" })).toBeTruthy();

    rerender(<Dialog open={false} title="Controlled" />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("has no axe violations while open", async () => {
    renderDialog();
    // Scoped to the dialog: Radix adds its own focus guards to <body>.
    expect(await axeViolations(openDialog())).toEqual([]);
  });
});
