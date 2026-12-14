// No "use client": a styled native <input>. It works uncontrolled in Server
// Components (defaultValue, forms with Server Actions) and controlled in Client Components.
import type { ComponentProps } from "react";

import { cn } from "../../lib/cn.js";
import { textControlStyles } from "../../lib/styles.js";

export type InputProps = ComponentProps<"input">;

/**
 * Single-line text input. Wrap it in `Field` to get a label, description and
 * error message wired up with the right ARIA attributes.
 */
export function Input({ className, type = "text", ...props }: InputProps) {
  return <input type={type} className={cn(textControlStyles, "h-10", className)} {...props} />;
}
