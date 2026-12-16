import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge only resolves conflicts between classes it recognises.
 * Jacquard's theme values come from @pmateos/tokens (Tailwind @theme inline),
 * so they are registered here; otherwise `rounded-none` would not override
 * `rounded-control`, for example. Keep in sync with packages/tokens/src/theme.css.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      color: [
        "surface",
        "surface-muted",
        "fg",
        "fg-muted",
        "primary",
        "primary-fg",
        "border",
        "border-strong",
        "danger",
        "focus",
        "scrim",
      ],
      radius: ["control", "indicator"],
    },
  },
});

/** Joins class names and lets later Tailwind classes override earlier ones. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
