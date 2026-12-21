import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useControllableState } from "./use-controllable-state.js";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useControllableState", () => {
  describe("uncontrolled", () => {
    it("starts from defaultValue and updates internally", () => {
      const onChange = vi.fn();
      const { result } = renderHook(() => useControllableState({ defaultValue: false, onChange }));

      expect(result.current[0]).toBe(false);
      act(() => result.current[1](true));

      expect(result.current[0]).toBe(true);
      expect(onChange).toHaveBeenCalledWith(true);
    });

    it("supports functional updates", () => {
      const { result } = renderHook(() => useControllableState({ defaultValue: 1 }));

      act(() => result.current[1]((previous) => previous + 1));
      expect(result.current[0]).toBe(2);
    });

    it("does not call onChange when the value does not change", () => {
      const onChange = vi.fn();
      const { result } = renderHook(() => useControllableState({ defaultValue: "a", onChange }));

      act(() => result.current[1]("a"));
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe("controlled", () => {
    it("reflects the value prop and does not update by itself", () => {
      const onChange = vi.fn();
      const { result } = renderHook(() =>
        useControllableState({ value: false, defaultValue: true, onChange }),
      );

      expect(result.current[0]).toBe(false);
      act(() => result.current[1](true));

      expect(onChange).toHaveBeenCalledWith(true);
      expect(result.current[0]).toBe(false);
    });

    it("follows the parent when it updates the value", () => {
      const { result, rerender } = renderHook(
        ({ value }) => useControllableState({ value, defaultValue: false }),
        { initialProps: { value: false } },
      );

      rerender({ value: true });
      expect(result.current[0]).toBe(true);
    });

    it("resolves functional updates against the controlled value", () => {
      const onChange = vi.fn();
      const { result } = renderHook(() =>
        useControllableState({ value: 10, defaultValue: 0, onChange }),
      );

      act(() => result.current[1]((previous) => previous * 2));
      expect(onChange).toHaveBeenCalledWith(20);
    });
  });

  it("warns when switching from uncontrolled to controlled", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    // Explicit props type: inferred from `{ value: undefined }` alone it would be
    // `undefined`, and the later rerender with `true` would not typecheck.
    const { rerender } = renderHook<
      ReturnType<typeof useControllableState<boolean>>,
      { value: boolean | undefined }
    >(({ value }) => useControllableState({ value, defaultValue: false, name: "Switch" }), {
      initialProps: { value: undefined },
    });

    rerender({ value: true });
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("Switch is changing from uncontrolled to controlled"),
    );
  });

  it("warns when switching from controlled to uncontrolled", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { rerender } = renderHook<
      ReturnType<typeof useControllableState<boolean>>,
      { value: boolean | undefined }
    >(({ value }) => useControllableState({ value, defaultValue: false }), {
      initialProps: { value: true },
    });

    rerender({ value: undefined });
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("Component is changing from controlled to uncontrolled"),
    );
  });
});
