// No "use client": a styled native <label>.
import type { ComponentProps } from "react";

import { cn } from "../../lib/cn.js";

export interface LabelProps extends ComponentProps<"label"> {
  /**
   * Shows a visual required marker. The marker is hidden from assistive
   * technology: the control's own `required` attribute is what announces it.
   */
  required?: boolean;
}

export function Label({ className, required = false, children, ...props }: LabelProps) {
  return (
    <label className={cn("text-sm font-medium text-fg", className)} {...props}>
      {children}
      {required ? (
        <span aria-hidden="true" className="ml-0.5 text-danger">
          *
        </span>
      ) : null}
    </label>
  );
}
