import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { axeViolations } from "../../test-utils/axe.js";
import { Field } from "../field/field.js";
import { Switch } from "./switch.js";

afterEach(cleanup);

function getSwitch(name: string) {
  return screen.getByRole("switch", { name });
}

describe("Switch", () => {
  it("renders a button with role=switch named by its children", () => {
    render(<Switch>Notifications</Switch>);
    const toggle = getSwitch("Notifications");

    expect(toggle.tagName).toBe("BUTTON");
    expect(toggle.getAttribute("type")).toBe("button");
    expect(toggle.getAttribute("aria-checked")).toBe("false");
  });

  it("toggles when clicked (uncontrolled) and reports the new state", () => {
    const onCheckedChange = vi.fn();
    render(<Switch onCheckedChange={onCheckedChange}>Notifications</Switch>);
    const toggle = getSwitch("Notifications");

    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-checked")).toBe("true");
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);

    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-checked")).toBe("false");
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
  });

  it("respects defaultChecked", () => {
    render(<Switch defaultChecked>Wi-Fi</Switch>);
    expect(getSwitch("Wi-Fi").getAttribute("aria-checked")).toBe("true");
  });

  it("only changes in controlled mode when the parent updates it", () => {
    const onCheckedChange = vi.fn();
    const { rerender } = render(
      <Switch checked={false} onCheckedChange={onCheckedChange}>
        Controlled
      </Switch>,
    );
    const toggle = getSwitch("Controlled");

    fireEvent.click(toggle);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(toggle.getAttribute("aria-checked")).toBe("false");

    rerender(
      <Switch checked onCheckedChange={onCheckedChange}>
        Controlled
      </Switch>,
    );
    expect(toggle.getAttribute("aria-checked")).toBe("true");
  });

  it("works as a controlled component with useState", () => {
    function Controlled() {
      const [on, setOn] = useState(false);
      return (
        <Switch checked={on} onCheckedChange={setOn}>
          Dark mode
        </Switch>
      );
    }
    render(<Controlled />);

    fireEvent.click(getSwitch("Dark mode"));
    expect(getSwitch("Dark mode").getAttribute("aria-checked")).toBe("true");
  });

  it("lets a consumer onClick cancel the toggle with preventDefault", () => {
    const onClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    render(<Switch onClick={onClick}>Locked</Switch>);

    fireEvent.click(getSwitch("Locked"));
    expect(onClick).toHaveBeenCalled();
    expect(getSwitch("Locked").getAttribute("aria-checked")).toBe("false");
  });

  it("does not toggle when disabled", () => {
    render(<Switch disabled>Disabled</Switch>);
    const toggle = getSwitch("Disabled") as HTMLButtonElement;

    expect(toggle.disabled).toBe(true);
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-checked")).toBe("false");
  });

  it("submits name=value with the form only while on", () => {
    const { container } = render(
      <form>
        <Switch name="newsletter">Newsletter</Switch>
      </form>,
    );
    const form = container.querySelector("form") as HTMLFormElement;
    expect(new FormData(form).get("newsletter")).toBeNull();

    fireEvent.click(getSwitch("Newsletter"));
    expect(new FormData(form).get("newsletter")).toBe("on");
  });

  it("uses a custom submitted value", () => {
    const { container } = render(
      <form>
        <Switch name="plan" value="pro" defaultChecked>
          Pro plan
        </Switch>
      </form>,
    );
    expect(new FormData(container.querySelector("form") as HTMLFormElement).get("plan")).toBe(
      "pro",
    );
  });

  it("exposes the button through ref and applies className to the label", () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <Switch ref={ref} className="mt-4">
        With ref
      </Switch>,
    );

    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
    expect(ref.current?.closest("label")?.className).toContain("mt-4");
  });

  it("can be labelled without visible text", () => {
    render(<Switch aria-label="Toggle sidebar" />);
    expect(getSwitch("Toggle sidebar").hasAttribute("aria-labelledby")).toBe(false);
  });

  it("announces required and gets description from Field", () => {
    render(
      <Field description="You can change this later." required>
        <Switch>Share usage data</Switch>
      </Field>,
    );
    const toggle = getSwitch("Share usage data");
    const descriptionId = toggle.getAttribute("aria-describedby") ?? "";

    expect(toggle.getAttribute("aria-required")).toBe("true");
    expect(document.getElementById(descriptionId)?.textContent).toBe("You can change this later.");
  });

  it("has no axe violations in both states", async () => {
    const { container } = render(
      <>
        <Switch>Off</Switch>
        <Switch defaultChecked>On</Switch>
      </>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
