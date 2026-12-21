import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Portal } from "./portal.js";

describe("Portal", () => {
  it("renders its children at the end of document.body by default", () => {
    const { container } = render(
      <Portal>
        <p>Overlay</p>
      </Portal>,
    );

    const overlay = screen.getByText("Overlay");
    expect(container.contains(overlay)).toBe(false);
    expect(document.body.contains(overlay)).toBe(true);
  });

  it("renders in the container passed by the consumer", () => {
    const target = document.createElement("section");
    document.body.append(target);

    render(
      <Portal container={target}>
        <p>Inside</p>
      </Portal>,
    );

    expect(target.contains(screen.getByText("Inside"))).toBe(true);
    target.remove();
  });

  it("renders nothing on the server", () => {
    expect(
      renderToString(
        <Portal>
          <p>Overlay</p>
        </Portal>,
      ),
    ).toBe("");
  });
});
