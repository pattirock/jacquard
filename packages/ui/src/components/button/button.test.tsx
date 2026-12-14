import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { axeViolations } from "../../test-utils/axe.js";
import { Button, buttonVariants } from "./button.js";

afterEach(cleanup);

describe("Button", () => {
  it("renders a native button with type='button' by default", () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });

    expect(button.tagName).toBe("BUTTON");
    expect(button.getAttribute("type")).toBe("button");
  });

  it("lets the consumer opt into form submission", () => {
    render(<Button type="submit">Send</Button>);
    expect(screen.getByRole("button").getAttribute("type")).toBe("submit");
  });

  it("applies the primary/md variants by default", () => {
    render(<Button>Default</Button>);
    const classes = screen.getByRole("button").className;

    expect(classes).toContain("bg-primary");
    expect(classes).toContain("text-primary-fg");
    expect(classes).toContain("h-10");
  });

  it("applies the requested variant and size", () => {
    render(
      <Button variant="secondary" size="sm">
        Cancel
      </Button>,
    );
    const classes = screen.getByRole("button").className;

    expect(classes).toContain("bg-surface-muted");
    expect(classes).toContain("h-8");
    expect(classes).not.toContain("bg-primary");
  });

  it("only uses semantic token utilities for colour", () => {
    for (const variant of ["primary", "secondary", "ghost"] as const) {
      const classes = buttonVariants({ variant });
      // Raw palette utilities such as bg-blue-600 would bypass the tokens.
      expect(classes).not.toMatch(/\b(bg|text|border)-[a-z]+-\d{2,3}\b/);
    }
  });

  it("lets consumer classes override conflicting variant classes", () => {
    render(<Button className="rounded-none">Square</Button>);
    const classes = screen.getByRole("button").className;

    expect(classes).toContain("rounded-none");
    expect(classes).not.toContain("rounded-control");
  });

  it("passes the ref to the DOM node (ref as a prop, React 19)", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Focus me</Button>);

    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it("forwards native attributes such as disabled", () => {
    render(<Button disabled>Disabled</Button>);
    expect((screen.getByRole("button") as HTMLButtonElement).disabled).toBe(true);
  });

  describe("asChild", () => {
    it("renders the child element with the button styles", () => {
      render(
        <Button asChild variant="ghost">
          <a href="/docs">Docs</a>
        </Button>,
      );
      const link = screen.getByRole("link", { name: "Docs" });

      expect(link.tagName).toBe("A");
      expect(link.getAttribute("href")).toBe("/docs");
      expect(link.className).toContain("bg-transparent");
    });

    it("does not add a type attribute to the child", () => {
      render(
        <Button asChild>
          <a href="/docs">Docs</a>
        </Button>,
      );
      expect(screen.getByRole("link").hasAttribute("type")).toBe(false);
    });
  });

  describe("accessibility", () => {
    it("has no axe violations as a button", async () => {
      const { container } = render(<Button>Save</Button>);
      expect(await axeViolations(container)).toEqual([]);
    });

    it("has no axe violations as a link", async () => {
      const { container } = render(
        <Button asChild>
          <a href="/docs">Docs</a>
        </Button>,
      );
      expect(await axeViolations(container)).toEqual([]);
    });
  });
});
