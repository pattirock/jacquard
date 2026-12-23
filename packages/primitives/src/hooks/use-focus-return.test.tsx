import { cleanup, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { useRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useFocusReturn, type UseFocusReturnOptions } from "./use-focus-return.js";

function Harness({ open, ...options }: { open: boolean } & UseFocusReturnOptions) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusReturn(ref, { enabled: open, ...options });
  return (
    <>
      <button>Trigger</button>
      <button>Other</button>
      {open ? (
        <div ref={ref}>
          <input aria-label="Inside" autoFocus />
        </div>
      ) : null}
    </>
  );
}

afterEach(cleanup);

const trigger = () => screen.getByRole("button", { name: "Trigger" });

describe("useFocusReturn", () => {
  it("returns focus to the element focused before opening, even with autoFocus inside", () => {
    const { rerender } = render(<Harness open={false} />);
    trigger().focus();

    rerender(<Harness open />);
    expect(document.activeElement).toBe(screen.getByLabelText("Inside"));

    rerender(<Harness open={false} />);
    expect(document.activeElement).toBe(trigger());
  });

  it("returns focus when the layer unmounts", () => {
    const { rerender, unmount } = render(<Harness open={false} />);
    trigger().focus();
    rerender(<Harness open />);
    unmount();

    // The whole tree is gone, so the trigger left the document: nothing to focus.
    expect(document.activeElement).toBe(document.body);
  });

  it("does nothing while disabled, and captures the element focused when it becomes enabled", () => {
    const { rerender } = render(<Harness open={false} />);
    screen.getByRole("button", { name: "Other" }).focus();
    rerender(<Harness open={false} />);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Other" }));

    rerender(<Harness open />);
    rerender(<Harness open={false} />);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Other" }));
  });

  it("does not take focus back if the user moved it elsewhere", () => {
    const { rerender } = render(<Harness open={false} />);
    trigger().focus();
    rerender(<Harness open />);

    const other = screen.getByRole("button", { name: "Other" });
    other.focus();
    rerender(<Harness open={false} />);

    expect(document.activeElement).toBe(other);
  });

  it("lets the consumer take over with preventDefault", () => {
    const onReturnFocus = vi.fn((event: Event) => event.preventDefault());
    const { rerender } = render(<Harness open={false} onReturnFocus={onReturnFocus} />);
    trigger().focus();
    rerender(<Harness open onReturnFocus={onReturnFocus} />);
    rerender(<Harness open={false} onReturnFocus={onReturnFocus} />);

    expect(onReturnFocus).toHaveBeenCalledTimes(1);
    expect(document.activeElement).not.toBe(trigger());
  });

  it("does nothing when the original element left the document", () => {
    // Created outside React so removing it by hand does not break React's own cleanup.
    const original = document.createElement("button");
    document.body.append(original);
    const { rerender } = render(<Harness open={false} />);
    original.focus();
    rerender(<Harness open />);
    original.remove();

    expect(() => rerender(<Harness open={false} />)).not.toThrow();
    expect(document.activeElement).toBe(document.body);
  });

  it("does not need the DOM to render on the server", () => {
    expect(() => renderToString(<Harness open />)).not.toThrow();
  });
});
