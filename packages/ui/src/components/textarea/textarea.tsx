// No "use client": a styled native <textarea>.
import type { ComponentProps } from "react";

import { cn } from "../../lib/cn.js";
import { textControlStyles } from "../../lib/styles.js";

export type TextareaProps = ComponentProps<"textarea">;

/** Multi-line text input. Wrap it in `Field` for label, description and error. */
export function Textarea({ className, rows = 4, ...props }: TextareaProps) {
  return <textarea rows={rows} className={cn(textControlStyles, "py-2", className)} {...props} />;
}
