import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { axeViolations } from "../../test-utils/axe.js";
import { Tabs, TabsContent, TabsList, TabsTrigger, type TabsProps } from "./tabs.js";

afterEach(cleanup);

function renderTabs(props: Partial<TabsProps> = {}) {
  return render(
    <Tabs defaultValue="tokens" {...props}>
      <TabsList aria-label="Documentation">
        <TabsTrigger value="tokens">Tokens</TabsTrigger>
        <TabsTrigger value="components">Components</TabsTrigger>
        <TabsTrigger value="patterns" disabled>
          Patterns
        </TabsTrigger>
      </TabsList>
      <TabsContent value="tokens">Token docs</TabsContent>
      <TabsContent value="components">Component docs</TabsContent>
      <TabsContent value="patterns">Pattern docs</TabsContent>
    </Tabs>,
  );
}

const tab = (name: string) => screen.getByRole("tab", { name });

// Radix moves roving focus inside a setTimeout, so keyboard assertions must wait.
const expectFocusOn = (name: string) =>
  waitFor(() => expect(document.activeElement).toBe(tab(name)));

describe("Tabs", () => {
  it("renders a named tablist and shows the default panel", () => {
    renderTabs();

    expect(screen.getByRole("tablist", { name: "Documentation" })).toBeTruthy();
    expect(tab("Tokens").getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel").textContent).toBe("Token docs");
  });

  it("links each tab to its panel", () => {
    renderTabs();
    const panelId = tab("Tokens").getAttribute("aria-controls") ?? "";

    expect(document.getElementById(panelId)?.textContent).toBe("Token docs");
  });

  it("selects a tab with the pointer", () => {
    const onValueChange = vi.fn();
    renderTabs({ onValueChange });

    // Radix activates tabs on mousedown, not click.
    fireEvent.mouseDown(tab("Components"));
    expect(onValueChange).toHaveBeenCalledWith("components");
    expect(screen.getByRole("tabpanel").textContent).toBe("Component docs");
  });

  it("moves focus and selection with the arrow keys", async () => {
    renderTabs();
    tab("Tokens").focus();

    fireEvent.keyDown(tab("Tokens"), { key: "ArrowRight" });
    await expectFocusOn("Components");
    expect(tab("Components").getAttribute("aria-selected")).toBe("true");
  });

  it("skips disabled tabs and wraps around", async () => {
    renderTabs();
    tab("Components").focus();

    fireEvent.keyDown(tab("Components"), { key: "ArrowRight" });
    await expectFocusOn("Tokens");
  });

  it("can be controlled", () => {
    const { rerender } = render(
      <Tabs value="a">
        <TabsList aria-label="Controlled">
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
        <TabsContent value="a">Panel A</TabsContent>
        <TabsContent value="b">Panel B</TabsContent>
      </Tabs>,
    );
    fireEvent.mouseDown(tab("B"));
    expect(screen.getByRole("tabpanel").textContent).toBe("Panel A");

    rerender(
      <Tabs value="b">
        <TabsList aria-label="Controlled">
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
        <TabsContent value="a">Panel A</TabsContent>
        <TabsContent value="b">Panel B</TabsContent>
      </Tabs>,
    );
    expect(screen.getByRole("tabpanel").textContent).toBe("Panel B");
  });

  it("supports vertical orientation", async () => {
    renderTabs({ orientation: "vertical" });
    const list = screen.getByRole("tablist");

    expect(list.getAttribute("aria-orientation")).toBe("vertical");
    tab("Tokens").focus();
    fireEvent.keyDown(tab("Tokens"), { key: "ArrowDown" });
    await expectFocusOn("Components");
  });

  it("has no axe violations", async () => {
    const { container } = renderTabs();
    expect(await axeViolations(container)).toEqual([]);
  });
});
