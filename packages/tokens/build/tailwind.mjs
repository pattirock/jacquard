// Tailwind CSS v4 theme keys and the semantic token each one points to.
//
// Each entry becomes `--<key>: var(--ds-<token path>)` inside `@theme inline`, so the
// utility (`bg-surface`, `rounded-control`…) reads the runtime variable and follows
// data-mode / data-brand. Every semantic token must appear here exactly once: the
// tests fail when a token is added to tokens/ without a Tailwind name.
//
// Renaming a key renames a public utility, so it needs a major changeset.

/** @type {Readonly<Record<string, string>>} */
export const tailwindTheme = Object.freeze({
  "color-surface": "color.bg.surface",
  "color-surface-muted": "color.bg.muted",
  "color-fg": "color.text.primary",
  "color-fg-muted": "color.text.secondary",
  "color-primary": "color.action.primary",
  "color-primary-fg": "color.action.primary-text",
  "color-border": "color.border.default",
  "color-border-strong": "color.border.strong",
  "color-danger": "color.feedback.danger",
  "color-scrim": "color.bg.scrim",
  "color-focus": "color.focus.ring",
  "radius-control": "radius.control",
  "radius-indicator": "radius.indicator",
  "font-sans": "font.family.body",
});
