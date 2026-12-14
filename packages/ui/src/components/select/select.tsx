// No "use client": a styled native <select>. Native selects are fully accessible
// on every platform (including mobile pickers), submit with forms and render on
// the server. A custom listbox (Combobox) comes with @pmateos/primitives in
// Project 3; see docs/adr/003-radix-temporary-base.md.
import type { ComponentProps } from "react";

import { cn } from "../../lib/cn.js";
import { ChevronDownIcon } from "../../lib/icons.js";
import { textControlStyles } from "../../lib/styles.js";

export interface SelectProps extends ComponentProps<"select"> {
  /**
   * Text of an initial, non-selectable option shown until the user picks one.
   * When uncontrolled, the select starts on it automatically.
   */
  placeholder?: string;
}

/** Pass native `<option>` (and `<optgroup>`) elements as children. */
export function Select({ className, placeholder, children, ...props }: SelectProps) {
  const startOnPlaceholder =
    placeholder !== undefined && props.value === undefined && props.defaultValue === undefined;

  return (
    <div className="relative">
      <select
        className={cn(textControlStyles, "h-10 cursor-pointer appearance-none pr-9", className)}
        {...(startOnPlaceholder ? { defaultValue: "" } : {})}
        {...props}
      >
        {placeholder !== undefined ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {children}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-fg-muted" />
    </div>
  );
}
