# Token conventions

How Jacquard's design tokens are organised and named. The tests in `test/model.test.ts` enforce
every rule marked ✅.

## Format

- ✅ Tokens follow the [DTCG Format Module 2025.10](https://www.designtokens.org/TR/2025.10/format/),
  the first stable version of the W3C Design Tokens Community Group specification.
- ✅ Files use the `.tokens.json` extension, declare
  `"$schema": "https://www.designtokens.org/schemas/2025.10/format.json"` and validate against that
  official schema (vendored in `test/schema/`).
- ✅ Colours are objects in the `srgb` colour space, with `components` between 0 and 1 and a `hex`
  that matches them. Translucent colours add `alpha`.
- ✅ Dimensions are objects: `{ "value": 0.375, "unit": "rem" }`, in `rem` or `px`.
- `$type` is declared once on the top-level group (`color`, `radius`) and inherited.

```json
{
  "color": {
    "$type": "color",
    "palette": {
      "indigo": {
        "700": {
          "$value": {
            "colorSpace": "srgb",
            "components": [0.2627, 0.2196, 0.7922],
            "hex": "#4338ca"
          }
        }
      }
    }
  }
}
```

## Layers

| Layer     | Folder                     | Namespace                                               | Value                         | Used by                                |
| --------- | -------------------------- | ------------------------------------------------------- | ----------------------------- | -------------------------------------- |
| Primitive | `tokens/primitives/`       | `color.palette.*`, `radius.scale.*`, `font.stack.*`     | ✅ Literal values only        | ✅ Other tokens only, never components |
| Semantic  | `tokens/semantic/<brand>/` | `color.<role>.*`, `radius.<role>`, `font.family.<role>` | ✅ Aliases of primitives only | Components and Tailwind utilities      |
| Component | `tokens/component/`        | `<component>.<part>.<property>`                         | ✅ Aliases of semantic tokens | One component, when needed             |

- **Primitives** describe what a value _is_ (`color.palette.zinc.500`). They know nothing about
  brands or modes.
- **Semantic tokens** describe what a value is _for_ (`color.border.strong`). They are the only layer
  that changes between brands and modes, and the only one components should use.
  - ✅ Every semantic token has a `$description` that says where to use it (and where not to).
  - `base.tokens.json` holds the brand's mode-independent tokens (radius, font);
    `light.tokens.json`, `dark.tokens.json` and `high-contrast.tokens.json` hold the colours of
    each mode.
  - ✅ Every brand and every mode define exactly the same tokens.
- **Component tokens** are the exception, not the rule. Add one only when a component needs a value
  that differs from the semantic layer _and_ must be themable per brand or mode. The layer is empty
  today.

## Names

- ✅ Paths are lowercase kebab-case segments separated by dots: `color.action.primary-text`.
- Semantic colour paths follow `color.<role>.<variant>`:

  | Role       | Meaning                             | Examples                    |
  | ---------- | ----------------------------------- | --------------------------- |
  | `bg`       | Backgrounds and overlays            | `surface`, `muted`, `scrim` |
  | `text`     | Text and icons on `bg` tokens       | `primary`, `secondary`      |
  | `action`   | Interactive elements and their text | `primary`, `primary-text`   |
  | `border`   | Borders and dividers                | `default`, `strong`         |
  | `feedback` | Status: errors, warnings, success   | `danger`                    |
  | `focus`    | Keyboard focus indicators           | `ring`                      |

- A colour meant to sit _on_ another token takes that token's name plus `-text`
  (`action.primary` → `action.primary-text`).
- Palette steps use the usual 50–950 scale; translucent primitives say their source and opacity:
  `overlay.zinc-950-60` is `zinc.950` at 60 %. DTCG aliases cannot change alpha, so each opacity is a
  primitive of its own.

## From token to CSS

`pnpm --filter @pmateos/tokens build` runs Style Dictionary and writes `src/theme.css`
([tokens-002](adr/002-theming-with-tailwind.md)):

- ✅ Only semantic tokens are emitted, with their values resolved for each brand and mode.
  Primitives are never emitted.
- A semantic token's path becomes its runtime CSS variable: dots become hyphens and `--ds-` is
  prepended.
- ✅ Every semantic token has exactly one Tailwind key in `build/tailwind.mjs`; the `@theme inline`
  block maps that key onto the runtime variable.
- ✅ Each variable keeps its `$description` as a CSS comment.

| Token                 | CSS variable (public contract) | Tailwind key → utility                           |
| --------------------- | ------------------------------ | ------------------------------------------------ |
| `color.bg.surface`    | `--ds-color-bg-surface`        | `--color-surface` → `bg-surface`                 |
| `color.border.strong` | `--ds-color-border-strong`     | `--color-border-strong` → `border-border-strong` |
| `radius.control`      | `--ds-radius-control`          | `--radius-control` → `rounded-control`           |

✅ `src/theme.css` is committed and must match the build (`test/build.test.ts`). Renaming a
semantic token or a Tailwind key renames public API, so it needs a major changeset.

### Composite tokens

None exist yet. When they arrive ([tokens-002](adr/002-theming-with-tailwind.md)):

- **Typography** is expanded into one variable per property, matching Tailwind's namespaces
  (`--text-*`, `--leading-*`, `--font-weight-*`, `--tracking-*`, `--font-*`).
- **Shadows** are emitted as one shorthand `box-shadow` value for `--shadow-*`.

## Quality gates

| Check                                                          | Where                                                       |
| -------------------------------------------------------------- | ----------------------------------------------------------- |
| Every file is valid DTCG 2025.10 (official JSON Schema)        | `test/schema.test.ts`                                       |
| Layers, names, aliases resolve (no missing targets, no cycles) | `test/model.test.ts`                                        |
| WCAG contrast of every semantic pair in every brand and mode   | `test/contrast.test.ts` → [`docs/contrast.md`](contrast.md) |
| `theme.css` matches the tokens and the public contract         | `test/build.test.ts`, `test/contract.test.ts`               |
| Components use semantic tokens only                            | ESLint `jacquard/no-raw-design-values` in `@pmateos/ui`     |
| Every story in every brand and mode: axe and screenshots       | `apps/docs/visual/` (CI, on every pull request)             |

Contrast minimums: text 4.5:1 and interface 3:1; in `high-contrast`, text 7:1 and interface 4.5:1.

## Brands and modes

Each brand is a folder under `tokens/semantic/` with `base`, `light`, `dark` and `high-contrast`
files. The build emits one rule per brand × mode, selected with `data-brand` and `data-mode` on the
same element, plus `prefers-color-scheme` / `prefers-contrast` fallbacks when `data-mode` is not set
([tokens-002](adr/002-theming-with-tailwind.md#brands-modes-and-preferences)). The first brand
(`jacquard`) and mode (`light`) are the defaults.

To add a brand: create its folder with the four files (same tokens as the others), add it to
`brands` in `build/theme.mjs`, run the build, and check its six-combination story in Storybook.

## Adding a semantic token

1. Add it to every file of every brand under `tokens/semantic/` (`base` if it does not depend on
   the mode), aliasing a primitive, with a `$description`.
2. Give it a Tailwind key in `build/tailwind.mjs`.
3. Run `pnpm --filter @pmateos/tokens build` and commit `src/theme.css`.
4. Add a `minor` changeset for `@pmateos/tokens` (a new variable extends the contract).
