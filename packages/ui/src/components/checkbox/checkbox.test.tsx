import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef, useState } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { axeViolations } from "../../test-utils/axe.js";
import { Field } from "../field/field.js";
import { Checkbox } from "./checkbox.js";

afterEach(cleanup);

function getCheckbox(name: string) {
  return screen.getByRole("checkbox", { name }) as HTMLInputElement;
}

describe("Checkbox", () => {
  it("renders a native checkbox named by its children", () => {
    render(<Checkbox>Accept terms</Checkbox>);
    const checkbox = getCheckbox("Accept terms");

    expect(checkbox.tagName).toBe("INPUT");
    expect(checkbox.type).toBe("checkbox");
  });

  it("toggles when the label text is clicked (uncontrolled)", () => {
    render(<Checkbox>Accept terms</Checkbox>);

    fireEvent.click(screen.getByText("Accept terms"));
    expect(getCheckbox("Accept terms").checked).toBe(true);
  });

  it("respects defaultChecked", () => {
    render(<Checkbox defaultChecked>Subscribe</Checkbox>);
    expect(getCheckbox("Subscribe").checked).toBe(true);
  });

  it("works controlled", () => {
    function Controlled() {
      const [checked, setChecked] = useState(false);
      return (
        <>
          <Checkbox checked={checked} onChange={(event) => setChecked(event.target.checked)}>
            Controlled
          </Checkbox>
          <output>{checked ? "on" : "off"}</output>
        </>
      );
    }
    render(<Controlled />);

    fireEvent.click(getCheckbox("Controlled"));
    expect(screen.getByText("on")).toBeTruthy();
  });

  it("sets and clears the indeterminate DOM property", () => {
    const { rerender } = render(<Checkbox indeterminate>Select all</Checkbox>);
    expect(getCheckbox("Select all").indeterminate).toBe(true);

    rerender(<Checkbox indeterminate={false}>Select all</Checkbox>);
    expect(getCheckbox("Select all").indeterminate).toBe(false);
  });

  it("exposes the input element through ref", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Checkbox ref={ref}>With ref</Checkbox>);

    expect(ref.current).toBeInstanceOf(HTMLInputElement);
  });

  it("applies className to the label and disables the input", () => {
    render(
      <Checkbox className="mt-4" disabled>
        Disabled
      </Checkbox>,
    );
    const checkbox = getCheckbox("Disabled");

    expect(checkbox.disabled).toBe(true);
    expect(checkbox.closest("label")?.className).toContain("mt-4");
  });

  it("can be used without visible text when labelled another way", () => {
    render(<Checkbox aria-label="Select row 1" />);
    expect(getCheckbox("Select row 1")).toBeTruthy();
  });

  it("gets description and error from Field", () => {
    render(
      <Field error="You must accept the terms.">
        <Checkbox>Accept terms</Checkbox>
      </Field>,
    );
    const checkbox = getCheckbox("Accept terms");
    const errorId = checkbox.getAttribute("aria-describedby") ?? "";

    expect(checkbox.getAttribute("aria-invalid")).toBe("true");
    expect(document.getElementById(errorId)?.textContent).toBe("You must accept the terms.");
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <>
        <Checkbox>Accept terms</Checkbox>
        <Checkbox indeterminate>Select all</Checkbox>
      </>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
