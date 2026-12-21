import { describe, expect, it, vi } from "vitest";

import { composeRefs } from "./compose-refs.js";

describe("composeRefs", () => {
  it("assigns the node to object and callback refs", () => {
    const object: { current: HTMLElement | null } = { current: null };
    const callback = vi.fn();
    const node = document.createElement("div");

    composeRefs<HTMLElement>(object, callback)(node);

    expect(object.current).toBe(node);
    expect(callback).toHaveBeenCalledWith(node);
  });

  it("ignores undefined and null refs", () => {
    const node = document.createElement("div");
    expect(() => composeRefs<HTMLElement>(undefined, null)(node)).not.toThrow();
  });

  it("clears object refs and calls ref callbacks with null on detach", () => {
    const object: { current: HTMLElement | null } = { current: null };
    const callback = vi.fn();
    const node = document.createElement("div");

    const cleanup = composeRefs<HTMLElement>(object, callback)(node);
    expect(typeof cleanup).toBe("function");
    if (typeof cleanup === "function") cleanup();

    expect(object.current).toBeNull();
    expect(callback).toHaveBeenLastCalledWith(null);
  });

  it("uses a ref's own cleanup instead of calling it with null", () => {
    const cleanup = vi.fn();
    const withCleanup = vi.fn(() => cleanup);
    const node = document.createElement("div");

    const detach = composeRefs<HTMLElement>(withCleanup)(node);
    if (typeof detach === "function") detach();

    expect(withCleanup).toHaveBeenCalledTimes(1);
    expect(cleanup).toHaveBeenCalledTimes(1);
  });
});
