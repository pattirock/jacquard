# Token conventions

How Jacquard's design tokens are organised and named. The tests in `test/model.test.ts` enforce
every rule marked ✅.

## Format

- ✅ Tokens follow the [DTCG Format Module 2025.10](https://www.designtokens.org/TR/2025.10/format/),
  the first stable version of the W3C Design Tokens Community Group specification.
- Files use the `.tokens.json` extension and declare
  `"$schema": "https://www.designtokens.org/schemas/2025.10/format.json"`.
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

| Layer     | Folder                     | Namespace                           | Value                         | Used by                                |
| --------- | -------------------------- | ----------------------------------- | ----------------------------- | -------------------------------------- |
| Primitive | `tokens/primitives/`       | `color.palette.*`, `radius.scale.*` | ✅ Literal values only        | ✅ Other tokens only, never components |
| Semantic  | `tokens/semantic/<brand>/` | `color.<role>.*`, `radius.<role>`   | ✅ Aliases of primitives only | Components and Tailwind utilities      |
| Component | `tokens/component/`        | `<component>.<part>.<property>`     | ✅ Aliases of semantic tokens | One component, when needed             |

- **Primitives** describe what a value _is_ (`color.palette.zinc.500`). They know nothing about
  brands or modes.
- **Semantic tokens** describe what a value is _for_ (`color.border.strong`). They are the only layer
  that changes between brands and modes, and the only one components should use.
  - ✅ Every semantic token has a `$description` that says where to use it (and where not to).
  - `base.tokens.json` holds the brand's mode-independent tokens (radius, later typography);
    `light.tokens.json`, `dark.tokens.json` (and `high-contrast.tokens.json` in Phase 2) hold the
    colours of each mode.
  - ✅ Every mode of a brand defines exactly the same tokens.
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

A semantic token's path becomes its runtime CSS variable: dots become hyphens and `--ds-` is
prepended. The `@theme inline` block in `theme.css` maps Tailwind utilities onto those variables.

| Token                 | CSS variable (public contract) | Tailwind utility                       |
| --------------------- | ------------------------------ | -------------------------------------- |
| `color.bg.surface`    | `--ds-color-bg-surface`        | `bg-surface` (`--color-surface`)       |
| `color.border.strong` | `--ds-color-border-strong`     | `border-border-strong`                 |
| `radius.control`      | `--ds-radius-control`          | `rounded-control` (`--radius-control`) |

✅ `test/contract.test.ts` checks that resolving the semantic tokens of each mode produces exactly the
`--ds-*` variables and values of `src/theme.css`. Renaming a semantic token renames a public CSS
variable, so it needs a major changeset.
