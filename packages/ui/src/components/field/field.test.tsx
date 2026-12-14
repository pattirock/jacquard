import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { axeViolations } from "../../test-utils/axe.js";
import { Input } from "../input/input.js";
import { Label } from "../label/label.js";
import { Field } from "./field.js";

afterEach(cleanup);

describe("Label", () => {
  it("shows a required marker hidden from assistive technology", () => {
    render(<Label required>Email</Label>);
    const marker = screen.getByText("*");

    expect(marker.getAttribute("aria-hidden")).toBe("true");
  });

  it("does not show the marker by default", () => {
    render(<Label>Email</Label>);
    expect(screen.queryByText("*")).toBeNull();
  });
});

describe("Field", () => {
  it("links the label to the control", () => {
    render(
      <Field label="Email">
        <Input />
      </Field>,
    );
    // getByLabelText only succeeds if htmlFor and id match.
    expect(screen.getByLabelText("Email").tagName).toBe("INPUT");
  });

  it("keeps an id the control already has", () => {
    render(
      <Field label="Email">
        <Input id="email" />
      </Field>,
    );
    expect(screen.getByLabelText("Email").id).toBe("email");
  });

  it("describes the control with the description and the error", () => {
    render(
      <Field label="Email" description="We never share it." error="Enter a valid email.">
        <Input />
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Email" });

    expect(input.getAttribute("aria-invalid")).toBe("true");
    const describedBy = input.getAttribute("aria-describedby")?.split(" ") ?? [];
    const texts = describedBy.map((id) => document.getElementById(id)?.textContent);
    expect(texts).toEqual(["We never share it.", "Enter a valid email."]);
  });

  it("keeps aria-describedby ids that the control already had", () => {
    render(
      <>
        <p id="extra">Extra help</p>
        <Field label="Email" error="Required">
          <Input aria-describedby="extra" />
        </Field>
      </>,
    );
    const describedBy = screen.getByRole("textbox").getAttribute("aria-describedby") ?? "";

    expect(describedBy.startsWith("extra ")).toBe(true);
    expect(describedBy.split(" ")).toHaveLength(2);
  });

  it("does not set aria-describedby or aria-invalid when there is nothing to link", () => {
    render(
      <Field label="Name">
        <Input />
      </Field>,
    );
    const input = screen.getByRole("textbox");

    expect(input.hasAttribute("aria-describedby")).toBe(false);
    expect(input.hasAttribute("aria-invalid")).toBe(false);
  });

  it("marks the control as required and shows the marker", () => {
    render(
      <Field label="Name" required>
        <Input />
      </Field>,
    );
    expect((screen.getByRole("textbox") as HTMLInputElement).required).toBe(true);
    expect(screen.getByText("*")).toBeTruthy();
  });

  it("renders without a label for self-labelled controls", () => {
    render(
      <Field description="Optional">
        <Input aria-label="Nickname" />
      </Field>,
    );
    expect(screen.queryByText("*")).toBeNull();
    expect(screen.getByRole("textbox", { name: "Nickname" })).toBeTruthy();
  });

  it("has no axe violations with description and error", async () => {
    const { container } = render(
      <Field label="Email" description="We never share it." error="Enter a valid email." required>
        <Input type="email" />
      </Field>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
