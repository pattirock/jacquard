// Server-safe helper (primitives ADR-003): no directive, no hooks.
import type { Ref, RefCallback } from "react";

type PossibleRef<T> = Ref<T> | undefined;

function setRef<T>(ref: PossibleRef<T>, value: T | null): (() => void) | void {
  if (typeof ref === "function") return ref(value);
  if (ref !== null && ref !== undefined) ref.current = value;
}

/**
 * Combines several refs (callback or object) into one callback ref.
 *
 * React 19 callback refs may return a cleanup function. When every ref that returned one is
 * cleaned up on detach; refs that did not return one are called with `null`, as in React 18.
 */
export function composeRefs<T>(...refs: PossibleRef<T>[]): RefCallback<T> {
  return (node) => {
    const cleanups = refs.map((ref) => setRef(ref, node));
    return () => {
      refs.forEach((ref, index) => {
        const cleanup = cleanups[index];
        if (typeof cleanup === "function") cleanup();
        else setRef(ref, null);
      });
    };
  };
}
