// No "use client": useId, Children.only and cloneElement all work in Server
// Components, so forms can be rendered on the server with their ARIA wiring.
import { Children, cloneElement, useId, type ReactElement, type ReactNode } from "react";

import { cn } from "../../lib/cn.js";
import { Label } from "../label/label.js";

/** Props that Field reads from, and injects into, its control. */
export interface FieldControlProps {
  id?: string | undefined;
  required?: boolean | undefined;
  "aria-describedby"?: string | undefined;
  "aria-invalid"?: boolean | "true" | "false" | "grammar" | "spelling" | undefined;
}

export interface FieldProps {
  /** Visible label. Omit it for controls that carry their own label (Checkbox, Switch). */
  label?: ReactNode;
  /** Help text, linked to the control with aria-describedby. */
  description?: ReactNode;
  /** Error message. When present the control gets aria-invalid and the message is linked. */
  error?: ReactNode;
  /** Marks the control as required and shows the visual marker on the label. */
  required?: boolean;
  className?: string;
  /** Exactly one control element: Input, Textarea, Checkbox, Switch or a native control. */
  children: ReactElement<FieldControlProps>;
}

/**
 * Lays out a form control with its label, description and error, and wires them
 * together so screen readers announce all three:
 *
 * - `id` on the control (generated with useId unless the control already has one)
 *   and `htmlFor` on the label;
 * - `aria-describedby` pointing to the description and the error, keeping any
 *   ids the control already had;
 * - `aria-invalid` when there is an error, and `required` when requested.
 */
export function Field({ label, description, error, required, className, children }: FieldProps) {
  const baseId = useId();
  const control = Children.only(children);

  const controlId = control.props.id ?? `${baseId}-control`;
  const descriptionId = description ? `${baseId}-description` : undefined;
  const errorId = error ? `${baseId}-error` : undefined;

  const describedBy =
    [control.props["aria-describedby"], descriptionId, errorId].filter(Boolean).join(" ") ||
    undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label ? (
        <Label htmlFor={controlId} required={required ?? false}>
          {label}
        </Label>
      ) : null}
      {description ? (
        <p id={descriptionId} className="text-sm text-fg-muted">
          {description}
        </p>
      ) : null}
      {cloneElement(control, {
        id: controlId,
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : control.props["aria-invalid"],
        required: required ?? control.props.required,
      })}
      {error ? (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
