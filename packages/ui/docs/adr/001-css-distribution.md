# ui ADR-001 · Shipping CSS with Tailwind CSS v4

|             |               |
| ----------- | ------------- |
| **Status**  | Accepted      |
| **Date**    | 2026-12-11    |
| **Package** | `@pmateos/ui` |

## Context

`@pmateos/ui` components are styled with Tailwind CSS v4 utility classes that point to Jacquard's
tokens (`bg-primary`, `rounded-control`…). Consumers need the CSS for those classes. There are two
common ways for a Tailwind-based library to provide it:

- **(a) Ship class names only.** The consumer's own Tailwind build scans the library's compiled
  files with `@source` and generates the utilities.
- **(b) Ship precompiled CSS.** The library runs Tailwind at build time and publishes a stylesheet
  that consumers import.

## Decision

Option **(a)**. `@pmateos/ui` publishes JavaScript with class names and no CSS. Consumers add three
lines to their Tailwind entry file:

```css
@import "tailwindcss";
@import "@pmateos/tokens/theme.css";
@source "../node_modules/@pmateos/ui/dist";
```

`@pmateos/tokens` provides the theme (`@theme inline` + `--ds-*` variables); `@source` tells
Tailwind to scan the compiled components, since it skips `node_modules` by default.

## Rationale

- **No duplicated CSS.** Utilities used by both the app and the library are generated once, in the
  consumer's build, and tree-shaken to what is actually used.
- **One source of truth for the theme.** Utilities resolve against the consumer's Tailwind theme,
  which includes `@pmateos/tokens`. With precompiled CSS the library would bake in its own copy of
  the theme, and cascade order between two stylesheets would decide conflicts.
- **Consumer overrides work.** `className` overrides (merged with `tailwind-merge` in `cn`) are
  generated in the same stylesheet as the component classes, so specificity is predictable.
- **It is the Tailwind v4 pattern** for libraries consumed by Tailwind projects.

## Consequences

- Consumers **must use Tailwind CSS v4** and add the `@source` line. This is documented in the
  package README and exercised by `apps/playground` in CI: if the line or the token import were
  wrong, the playground would build unstyled.
- Class names are part of the public surface: classes must be complete string literals (never
  concatenated at runtime) so Tailwind can detect them.
- If non-Tailwind consumers become a requirement, a precompiled stylesheet can be added as a
  secondary export (`@pmateos/ui/styles.css`) without breaking option (a).
