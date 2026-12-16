"use client";
// Client component: the indeterminate state only exists as a DOM property
// (there is no HTML attribute for it), so it has to be set from an effect.

import { useEffect, useImperativeHandle, useRef, type ComponentProps, type ReactNode } from "react";

import { cn } from "../../lib/cn.js";
import { focusRing } from "../../lib/styles.js";

export interface CheckboxProps extends Omit<ComponentProps<"input">, "type" | "children"> {
  /** Label shown next to the box. Clicking it toggles the checkbox. */
  children?: ReactNode;
  /**
   * "Some but not all" state, e.g. for a "select all" checkbox. It is visual and
   * announced as "mixed"; it does not change `checked`.
   */
  indeterminate?: boolean;
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-3">
      <path
        d="M3.5 8.5l3 3 6-7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MinusIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-3">
      <path d="M4 8h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * A native `<input type="checkbox">` with Jacquard styles, so it keeps native
 * keyboard support, form submission and validation. Use `checked` + `onChange`
 * (controlled) or `defaultChecked` (uncontrolled), as with any native input.
 *
 * `className` styles the outer label; every other prop, including `ref`, goes
 * to the input.
 */
export function Checkbox({
  className,
  children,
  indeterminate = false,
  ref,
  disabled,
  ...props
}: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement, []);

  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <label
      className={cn(
        "inline-flex items-center gap-2 text-sm text-fg",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        className,
      )}
    >
      <span className="relative inline-flex size-4 shrink-0 items-center justify-center">
        <input
          ref={inputRef}
          type="checkbox"
          disabled={disabled}
          className={cn(
            "peer size-4 shrink-0 cursor-[inherit] appearance-none rounded-indicator",
            "border border-border-strong bg-surface",
            "checked:border-primary checked:bg-primary",
            "indeterminate:border-primary indeterminate:bg-primary",
            "aria-invalid:border-danger",
            focusRing,
          )}
          {...props}
        />
        <span
          className={cn(
            "pointer-events-none absolute inset-0 items-center justify-center text-primary-fg",
            indeterminate ? "flex" : "hidden peer-checked:flex",
          )}
        >
          {indeterminate ? <MinusIcon /> : <CheckIcon />}
        </span>
      </span>
      {children ? <span>{children}</span> : null}
    </label>
  );
}
