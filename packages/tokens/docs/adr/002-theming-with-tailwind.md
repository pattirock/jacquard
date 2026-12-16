# tokens-002 · Theming with Tailwind CSS v4: what theme.css emits

|             |                                  |
| ----------- | -------------------------------- |
| **Status**  | Accepted                         |
| **Date**    | 2026-12-15                       |
| **Package** | `@pmateos/tokens`                |
| **Project** | 2 · Figma → Tokens → Tailwind v4 |

Phase 1 (this ADR) decides how Style Dictionary turns the DTCG model
([tokens-001](001-dtcg-source-of-truth.md)) into `theme.css`. Phase 2 extends it with a second
brand, the high-contrast mode and `prefers-*` media queries.

## Context

- Tailwind CSS v4 reads its theme from CSS: `@theme` variables become utilities (`--color-surface` →
  `bg-surface`). `@theme` must sit at the top level of the stylesheet; it cannot be nested inside
  `[data-mode="dark"]` or any other selector.
- Components in `@pmateos/ui` ship class names, not CSS
  ([ui ADR-001](../../../ui/docs/adr/001-css-distribution.md)), so the theme has to switch at
  runtime by changing variables, not by generating different classes.
- The model has three layers. The open questions were whether primitives reach the CSS, how
  semantic values are written, and how composite tokens (typography, shadows) will be emitted.
- Figma is a client of the repository. Its Dev Mode shows the variable applied to a layer through
  its _code syntax_, not the alias chain behind it, and Figma recommends hiding primitives from
  published libraries so product designers only see semantic tokens.

## Decision

1. **Two pieces.** `@theme inline` maps each Tailwind key to a runtime variable
   (`--color-surface: var(--ds-color-bg-surface)`); one rule per brand and mode
   (`:root, [data-mode="light"]`, `[data-mode="dark"]`…) declares the `--ds-*` values. `inline`
   makes Tailwind emit `var(--ds-*)` in every utility, so changing `data-mode` on an ancestor
   re-themes the subtree.
2. **Primitives are not emitted.** `color.palette.*` and `radius.scale.*` exist only to resolve
   aliases. `theme.css` exposes semantic variables alone.
3. **Semantic values are resolved** in each mode (`#4338ca`, not `var(--ds-color-palette-indigo-700)`),
   which follows from 2.
4. **The Tailwind mapping lives in `build/tailwind.mjs`.** Every semantic token has exactly one
   Tailwind key; a test fails when a token has none or a key points to a missing token.
5. **Colours** are `#rrggbb` when opaque and `rgb(r g b / a)` when translucent (a custom transform;
   Style Dictionary's built-in one emits legacy `rgba()`). Only the `srgb` colour space is
   accepted for now; other spaces fail the build instead of being converted silently.
6. **Each variable keeps its `$description` as a comment**, so DevTools and the published file
   explain what a variable is for.
7. **`src/theme.css` is generated and committed.** The public path does not change, consumers in
   the workspace need no build step, and a token pull request shows the CSS diff. A test
   (`toMatchFileSnapshot`) fails if the committed file is out of date.
8. **Composite tokens follow Tailwind's theme keys** (none exist yet; this fixes the rule before
   they arrive):
   - **Typography is expanded**, one variable per property, because Tailwind v4 has one namespace
     per property (`--text-*`, `--font-weight-*`, `--leading-*`, `--tracking-*`, `--font-*`).
     `typography.body` → `--ds-typography-body-font-size`, `…-line-height`, and so on.
   - **Shadows are emitted as one shorthand value**, because `--shadow-*` expects a complete
     `box-shadow` (and a list of layers cannot be expanded meaningfully).

## Alternatives considered

| Alternative                                | Why not                                                                                                                                                                                                                                                                                      |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Emit primitives as `--ds-color-palette-*`  | Every palette step becomes public API (renaming one is a major), and the palette grows with each brand. A primitive does not change with the mode, so any direct use escapes dark mode, high contrast and the contrast tests. In Figma it means maintaining code syntax for every primitive. |
| Semantic values as `var()` to primitives   | Only possible if primitives are emitted. Overriding one primitive would silently change every semantic token that uses it, untested.                                                                                                                                                         |
| One `@theme` block per mode                | Not valid: `@theme` cannot be nested in a selector.                                                                                                                                                                                                                                          |
| Generate into `dist/` and ignore it in git | Token pull requests would not show the CSS that consumers get, and every consumer in the workspace would depend on a build step.                                                                                                                                                             |
| Keep `rgba()` from Style Dictionary        | Works, but changes every translucent value in the published file for no benefit.                                                                                                                                                                                                             |

If a consumer ever needs raw palette values, they can be published in a separate, opt-in
stylesheet (`@pmateos/tokens/palette.css`) without touching this contract.

## Consequences

### Positive

- The public surface stays small: 12 variables per mode and the Tailwind keys that use them.
- Every colour a component can use changes with the mode and is covered by the contrast tests
  (Phase 3). The same rule holds in Figma: primitives hidden, semantic variables published with
  `--ds-*` code syntax.
- The palette can be reorganised without a major release.

### Negative and mitigation

| Consequence                                                             | Mitigation                                                                                               |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| A colour without a semantic token cannot be used                        | Ask for the semantic token; that is the point. Tailwind's default palette is still there for prototypes. |
| DevTools shows `#4338ca`, not which primitive it came from              | The `$description` comment says what the variable is for; the JSON in the repo shows the alias.          |
| The generated file can drift from `tokens/` if someone forgets to build | The snapshot test fails in CI; the Figma sync workflow (Phase 4) rebuilds it automatically.              |
