import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { axeViolations } from "../../test-utils/axe.js";
import { Button } from "../button/button.js";
import { Tooltip } from "./tooltip.js";

afterEach(cleanup);

describe("Tooltip", () => {
  it("is hidden until the trigger receives focus", () => {
    render(
      <Tooltip content="Copy to clipboard">
        <Button>Copy</Button>
      </Tooltip>,
    );
    expect(screen.queryByRole("tooltip")).toBeNull();

    fireEvent.focus(screen.getByRole("button", { name: "Copy" }));
    expect(screen.getByRole("tooltip").textContent).toContain("Copy to clipboard");
  });

  it("describes the trigger while open", () => {
    render(
      <Tooltip content="Copy to clipboard" defaultOpen>
        <Button>Copy</Button>
      </Tooltip>,
    );
    const trigger = screen.getByRole("button", { name: "Copy" });
    const tooltipId = trigger.getAttribute("aria-describedby") ?? "";

    expect(document.getElementById(tooltipId)?.textContent).toContain("Copy to clipboard");
  });

  it("closes with Escape and reports changes", () => {
    const onOpenChange = vi.fn();
    render(
      <Tooltip content="Copy to clipboard" defaultOpen onOpenChange={onOpenChange}>
        <Button>Copy</Button>
      </Tooltip>,
    );

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("can be controlled", () => {
    const { rerender } = render(
      <Tooltip content="Help" open={false} side="right">
        <Button>Info</Button>
      </Tooltip>,
    );
    expect(screen.queryByRole("tooltip")).toBeNull();

    rerender(
      <Tooltip content="Help" open side="right">
        <Button>Info</Button>
      </Tooltip>,
    );
    expect(screen.getByRole("tooltip").textContent).toContain("Help");
  });

  it("has no axe violations while open", async () => {
    render(
      <Tooltip content="Copy to clipboard" defaultOpen>
        <Button>Copy</Button>
      </Tooltip>,
    );
    // Scoped to the tooltip content rendered in the portal.
    const content = screen.getByRole("tooltip").parentElement as HTMLElement;
    expect(await axeViolations(content)).toEqual([]);
  });
});
