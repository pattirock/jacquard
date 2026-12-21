import { useCallback, useEffect, useRef, useState } from "react";

export interface UseControllableStateParams<T> {
  /** Controlled value. When defined, the component is controlled by its parent. */
  value?: T | undefined;
  /** Initial value when uncontrolled. */
  defaultValue: T;
  /** Called with the next value whenever it changes, in both modes. */
  onChange?: ((value: T) => void) | undefined;
  /** Component name used in the development warning. */
  name?: string;
}

type SetStateAction<T> = T | ((previous: T) => T);

/**
 * State that can be controlled by the parent (`value` + `onChange`) or managed
 * internally (`defaultValue`), with the same API inside the component.
 *
 * - Controlled: the hook never stores the value; it only calls `onChange` and the
 *   parent decides whether to update `value`.
 * - Uncontrolled: the hook stores the value and also calls `onChange`.
 * - `onChange` is skipped when the next value is identical (`Object.is`).
 * - Like native inputs, switching between controlled and uncontrolled is a bug:
 *   the mode is fixed on the first render and a warning is logged if it changes.
 *
 * `T` must not be a function type, because functions are treated as updaters.
 */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
  name = "Component",
}: UseControllableStateParams<T>): [T, (next: SetStateAction<T>) => void] {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : uncontrolledValue;

  const wasControlled = useRef(isControlled);
  useEffect(() => {
    if (wasControlled.current !== isControlled) {
      const from = wasControlled.current ? "controlled" : "uncontrolled";
      const to = isControlled ? "controlled" : "uncontrolled";
      console.warn(
        `${name} is changing from ${from} to ${to}. ` +
          "Decide between using a controlled or uncontrolled value for the lifetime of the component.",
      );
      wasControlled.current = isControlled;
    }
  }, [isControlled, name]);

  const setValue = useCallback(
    (next: SetStateAction<T>) => {
      const resolved = typeof next === "function" ? (next as (previous: T) => T)(current) : next;
      if (Object.is(resolved, current)) return;
      if (!isControlled) setUncontrolledValue(resolved);
      onChange?.(resolved);
    },
    [current, isControlled, onChange],
  );

  return [current, setValue];
}
