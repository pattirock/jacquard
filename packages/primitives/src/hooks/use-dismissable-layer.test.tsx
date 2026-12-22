import { fireEvent, render, screen } from "@testing-library/react";
import { useRef, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { useDismissableLayer, type UseDismissableLayerOptions } from "./use-dismissable-layer.js";

function Layer({
  label,
  children,
  ...options
}: Partial<UseDismissableLayerOptions> & { label: string; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useDismissableLayer(ref, { onDismiss: () => {}, ...options });
  return (
    <div ref={ref} data-testid={label}>
      {children}
    </div>
  );
}

const outside = () => document.body;

describe("useDismissableLayer", () => {
  it("dismisses on Escape", () => {
    const onDismiss = vi.fn();
    render(<Layer label="a" onDismiss={onDismiss} />);

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("ignores other keys", () => {
    const onDismiss = vi.fn();
    render(<Layer label="a" onDismiss={onDismiss} />);

    fireEvent.keyDown(document, { key: "Enter" });
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it("stays open when onEscapeKeyDown prevents the default", () => {
    const onDismiss = vi.fn();
    render(
      <Layer label="a" onDismiss={onDismiss} onEscapeKeyDown={(event) => event.preventDefault()} />,
    );

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it("dismisses on pointer down outside, not inside", () => {
    const onDismiss = vi.fn();
    render(
      <Layer label="a" onDismiss={onDismiss}>
        <button>Inside</button>
      </Layer>,
    );

    fireEvent.pointerDown(screen.getByRole("button", { name: "Inside" }));
    expect(onDismiss).not.toHaveBeenCalled();

    fireEvent.pointerDown(outside());
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("stays open when onPointerDownOutside prevents the default", () => {
    const onDismiss = vi.fn();
    render(
      <Layer
        label="a"
        onDismiss={onDismiss}
        onPointerDownOutside={(event) => event.preventDefault()}
      />,
    );

    fireEvent.pointerDown(outside());
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it("does nothing while disabled and listens again when enabled", () => {
    const onDismiss = vi.fn();
    const { rerender } = render(<Layer label="a" enabled={false} onDismiss={onDismiss} />);

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onDismiss).not.toHaveBeenCalled();

    rerender(<Layer label="a" enabled onDismiss={onDismiss} />);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("only the topmost layer reacts, then hands over when it closes", () => {
    const lower = vi.fn();
    const upper = vi.fn();
    const { rerender } = render(<Layer label="lower" onDismiss={lower} />);
    rerender(
      <>
        <Layer label="lower" onDismiss={lower} />
        <Layer label="upper" onDismiss={upper} />
      </>,
    );

    fireEvent.keyDown(document, { key: "Escape" });
    expect(upper).toHaveBeenCalledTimes(1);
    expect(lower).not.toHaveBeenCalled();

    rerender(<Layer label="lower" onDismiss={lower} />);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(lower).toHaveBeenCalledTimes(1);
  });

  it("calls the latest callback without re-subscribing", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = render(<Layer label="a" onDismiss={first} />);
    rerender(<Layer label="a" onDismiss={second} />);

    fireEvent.keyDown(document, { key: "Escape" });
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it("removes its listeners on unmount", () => {
    const onDismiss = vi.fn();
    const { unmount } = render(<Layer label="a" onDismiss={onDismiss} />);
    unmount();

    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.pointerDown(outside());
    expect(onDismiss).not.toHaveBeenCalled();
  });
});
