"use client";
// Client component: it owns on/off state (useControllableState) and a click handler.

import { useId, type ComponentProps, type ReactNode } from "react";

import { useControllableState } from "../../hooks/use-controllable-state.js";
import { cn } from "../../lib/cn.js";
import { focusRing } from "../../lib/styles.js";

export interface SwitchProps extends Omit<
  ComponentProps<"button">,
  "type" | "value" | "defaultValue" | "onChange" | "children"
> {
  /** Controlled state. Use together with `onCheckedChange`. */
  checked?: boolean;
  /** Initial state when uncontrolled. */
  defaultChecked?: boolean;
  /** Called with the new state when the user toggles the switch. */
  onCheckedChange?: (checked: boolean) => void;
  /** Visible label. Clicking it toggles the switch. */
  children?: ReactNode;
  /** Submits `name=value` with the form while the switch is on. */
  name?: string;
  /** Value submitted with the form while on. Defaults to "on", like a checkbox. */
  value?: string;
  /** Announced as required (aria-required). Native validation does not apply to buttons. */
  required?: boolean;
}

/**
 * An on/off toggle that takes effect immediately (e.g. "Enable notifications").
 * For choices confirmed with a submit button, prefer `Checkbox`.
 *
 * Built as `<button role="switch" aria-checked>`: Space and Enter toggle it
 * natively, and screen readers announce it as a switch that is on or off.
 * `className` styles the outer label; other props, including `ref`, go to the button.
 */
export function Switch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  children,
  name,
  value = "on",
  required,
  disabled,
  className,
  onClick,
  ...props
}: SwitchProps) {
  const [isOn, setIsOn] = useControllableState({
    value: checked,
    defaultValue: defaultChecked,
    onChange: onCheckedChange,
    name: "Switch",
  });
  const labelId = useId();

  return (
    <label
      className={cn(
        "inline-flex items-center gap-2 text-sm text-fg",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        className,
      )}
    >
      <button
        type="button"
        role="switch"
        aria-checked={isOn}
        aria-required={required}
        aria-labelledby={children ? labelId : undefined}
        disabled={disabled}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) setIsOn((previous) => !previous);
        }}
        className={cn(
          "group inline-flex h-6 w-11 shrink-0 cursor-[inherit] items-center rounded-full p-0.5",
          "border border-border-strong bg-surface-muted transition-colors",
          "aria-checked:border-primary aria-checked:bg-primary",
          "aria-invalid:border-danger",
          focusRing,
        )}
        {...props}
      >
        <span
          aria-hidden="true"
          className={cn(
            "size-4.5 rounded-full bg-fg-muted transition-transform",
            "group-aria-checked:translate-x-5 group-aria-checked:bg-primary-fg",
          )}
        />
      </button>
      {children ? <span id={labelId}>{children}</span> : null}
      {name && isOn ? <input type="hidden" name={name} value={value} /> : null}
    </label>
  );
}
