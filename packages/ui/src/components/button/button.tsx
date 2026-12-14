// No "use client": Button has no state, effects or event handlers of its own, so it
// renders as a Server Component and still works inside Client Components.
// See docs/adr/002-react-server-components.md.
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "../../lib/cn.js";

export const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap",
    "rounded-control font-medium transition-colors",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
    "disabled:pointer-events-none disabled:opacity-50",
    "aria-disabled:pointer-events-none aria-disabled:opacity-50",
  ],
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-fg hover:opacity-90",
        secondary: "border border-border bg-surface-muted text-fg hover:bg-surface",
        ghost: "bg-transparent text-fg hover:bg-surface-muted",
      },
      size: {
        sm: "h-8 px-3 text-sm",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-6 text-base",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps extends ComponentProps<"button">, VariantProps<typeof buttonVariants> {
  /**
   * Renders the single child element instead of a `<button>`, merging Button's
   * props and classes into it. Use it for links that look like buttons:
   * `<Button asChild><a href="/docs">Docs</a></Button>`.
   */
  asChild?: boolean;
}

/**
 * The primary action trigger.
 *
 * - Defaults to `type="button"` so it never submits a form by accident;
 *   pass `type="submit"` explicitly when it should.
 * - `ref` is a regular prop (React 19), no `forwardRef` needed.
 */
export function Button({ className, variant, size, asChild = false, type, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      // A `type` attribute only makes sense on a real <button>.
      type={asChild ? undefined : (type ?? "button")}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
