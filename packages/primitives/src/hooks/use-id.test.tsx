import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useId } from "./use-id.js";

describe("useId", () => {
  it("generates an id that stays the same across renders", () => {
    const { result, rerender } = renderHook(() => useId());
    const first = result.current;
    rerender();
    expect(first).not.toBe("");
    expect(result.current).toBe(first);
  });

  it("generates different ids for different calls", () => {
    const { result } = renderHook(() => [useId(), useId()]);
    expect(result.current[0]).not.toBe(result.current[1]);
  });

  it("prefers the id passed by the consumer", () => {
    const { result } = renderHook(() => useId("custom"));
    expect(result.current).toBe("custom");
  });
});
