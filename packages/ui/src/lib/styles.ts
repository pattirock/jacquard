/**
 * Shared look of text-entry controls (Input, Textarea).
 * Borders use `border-strong` (≥ 3:1 against the surface, WCAG 1.4.11); the
 * decorative `border` token is too faint to identify a form control.
 */
export const textControlStyles = [
  "w-full rounded-control border border-border-strong bg-surface px-3 text-sm text-fg",
  "placeholder:text-fg-muted",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
  "disabled:cursor-not-allowed disabled:opacity-50",
  "aria-invalid:border-danger",
].join(" ");

/** Focus ring shared by every interactive control. */
export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";
