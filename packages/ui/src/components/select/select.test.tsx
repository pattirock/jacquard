import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { axeViolations } from "../../test-utils/axe.js";
import { Field } from "../field/field.js";
import { Select } from "./select.js";

afterEach(cleanup);

const options = (
  <>
    <option value="es">Spain</option>
    <option value="pt">Portugal</option>
  </>
);

function getSelect(name: string) {
  return screen.getByRole("combobox", { name }) as HTMLSelectElement;
}

describe("Select", () => {
  it("renders a native select with its options", () => {
    render(<Select aria-label="Country">{options}</Select>);
    const select = getSelect("Country");

    expect(select.tagName).toBe("SELECT");
    expect(select.options).toHaveLength(2);
  });

  it("starts on a disabled placeholder when uncontrolled", () => {
    render(
      <Select aria-label="Country" placeholder="Choose a country">
        {options}
      </Select>,
    );
    const select = getSelect("Country");

    expect(select.value).toBe("");
    expect(select.options[0]?.disabled).toBe(true);
    expect(select.options[0]?.textContent).toBe("Choose a country");
  });

  it("respects defaultValue over the placeholder", () => {
    render(
      <Select aria-label="Country" placeholder="Choose a country" defaultValue="pt">
        {options}
      </Select>,
    );
    expect(getSelect("Country").value).toBe("pt");
  });

  it("works controlled", () => {
    const { rerender } = render(
      <Select aria-label="Country" value="es" onChange={() => {}}>
        {options}
      </Select>,
    );
    expect(getSelect("Country").value).toBe("es");

    rerender(
      <Select aria-label="Country" value="pt" onChange={() => {}}>
        {options}
      </Select>,
    );
    expect(getSelect("Country").value).toBe("pt");
  });

  it("changes value when the user picks an option", () => {
    render(<Select aria-label="Country">{options}</Select>);
    const select = getSelect("Country");

    fireEvent.change(select, { target: { value: "pt" } });
    expect(select.value).toBe("pt");
  });

  it("passes the ref to the select element", () => {
    const ref = createRef<HTMLSelectElement>();
    render(
      <Select ref={ref} aria-label="Country">
        {options}
      </Select>,
    );
    expect(ref.current).toBeInstanceOf(HTMLSelectElement);
  });

  it("gets label, description and error from Field", () => {
    render(
      <Field label="Country" error="Choose where you live.">
        <Select placeholder="Choose a country">{options}</Select>
      </Field>,
    );
    const select = getSelect("Country");

    expect(select.getAttribute("aria-invalid")).toBe("true");
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <Field label="Country">
        <Select placeholder="Choose a country">{options}</Select>
      </Field>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
