import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { axeViolations } from "../../test-utils/axe.js";
import { Textarea } from "../textarea/textarea.js";
import { Input } from "./input.js";

afterEach(cleanup);

describe("Input", () => {
  it("renders a text input by default", () => {
    render(<Input aria-label="Name" />);
    expect(screen.getByRole("textbox", { name: "Name" }).getAttribute("type")).toBe("text");
  });

  it("accepts other input types", () => {
    render(<Input type="email" aria-label="Email" />);
    expect(screen.getByRole("textbox").getAttribute("type")).toBe("email");
  });

  it("uses the strong border token and lets className override it", () => {
    const { rerender } = render(<Input aria-label="Name" />);
    expect(screen.getByRole("textbox").className).toContain("border-border-strong");

    rerender(<Input aria-label="Name" className="border-danger" />);
    const classes = screen.getByRole("textbox").className;
    expect(classes).toContain("border-danger");
    expect(classes).not.toContain("border-border-strong");
  });

  it("passes the ref to the DOM node", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input ref={ref} aria-label="Name" />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
  });

  it("has no axe violations", async () => {
    const { container } = render(<Input aria-label="Name" />);
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("Textarea", () => {
  it("renders a multi-line textbox with 4 rows by default", () => {
    render(<Textarea aria-label="Message" />);
    const textarea = screen.getByRole("textbox", { name: "Message" });

    expect(textarea.tagName).toBe("TEXTAREA");
    expect(textarea.getAttribute("rows")).toBe("4");
  });

  it("accepts a custom number of rows and a ref", () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(<Textarea ref={ref} rows={8} aria-label="Message" />);

    expect(ref.current?.getAttribute("rows")).toBe("8");
  });

  it("has no axe violations", async () => {
    const { container } = render(<Textarea aria-label="Message" />);
    expect(await axeViolations(container)).toEqual([]);
  });
});
