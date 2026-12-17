# @pmateos/tokens

Design tokens for [Jacquard](https://github.com/pattirock/jacquard), exposed as CSS variables and
Tailwind CSS v4 theme utilities.

**Docs: [Storybook → Theming](https://jacquard-eta.vercel.app/?path=/docs/theming--docs)**

## Install

```bash
pnpm add @pmateos/tokens
```

```css
/* Your Tailwind CSS v4 entry file */
@import "tailwindcss";
@import "@pmateos/tokens/theme.css";
```

You get semantic utilities such as `bg-surface`, `text-fg`, `bg-primary`, `border-border-strong`,
`text-danger`, `rounded-control` and `font-sans`, backed by runtime `--ds-*` variables.

## Brands and modes

Set `data-brand` and `data-mode` on the same element, usually `<html>`:

```html
<html data-brand="calico" data-mode="dark">
  …
</html>
```

| Attribute    | Values                           | When missing                 |
| ------------ | -------------------------------- | ---------------------------- |
| `data-brand` | `jacquard`, `calico`             | `jacquard`                   |
| `data-mode`  | `light`, `dark`, `high-contrast` | The user's system preference |

Without `data-mode`, `prefers-color-scheme: dark` selects `dark` and `prefers-contrast: more`
selects `high-contrast`. An explicit `data-mode` always wins.

The **calico** brand uses Nunito. Load it in your app (self-hosted, no external requests):

```bash
pnpm add @fontsource-variable/nunito
```

```ts
import "@fontsource-variable/nunito";
```

Without it, Safari falls back to the system's rounded font and other browsers to the UI font.

## Public contract

- The stylesheet path: `@pmateos/tokens/theme.css`.
- The `--ds-*` variable names and the Tailwind theme keys they map to.

Breaking either is a major version change. A contract test in this package checks that every
brand and mode defines every variable the Tailwind theme uses.

## Source of truth

The tokens are defined in [`tokens/`](tokens) as JSON in the
[W3C Design Tokens (DTCG) 2025.10](https://www.designtokens.org/TR/2025.10/format/) format, in three
layers:

```text
tokens/
├── primitives/          color.palette.*, radius.scale.*, font.stack.*   literal values, never used by components
├── semantic/jacquard/   base, light, dark, high-contrast                aliases of primitives, per brand and mode
├── semantic/calico/     base, light, dark, high-contrast
└── component/           (empty)                                         aliases of semantic tokens, when needed
```

- [Conventions](docs/conventions.md): layers, naming, quality gates and how a token becomes a `--ds-*` variable.
- [Contrast report](docs/contrast.md): WCAG contrast of every semantic pair in every brand and mode.
- [tokens-001 · DTCG JSON in the repository is the source of truth](docs/adr/001-dtcg-source-of-truth.md)
- [tokens-002 · Theming with Tailwind CSS v4: what theme.css emits](docs/adr/002-theming-with-tailwind.md)

`src/theme.css` is generated from those tokens with Style Dictionary and committed; a test fails if
it is out of date. Only semantic tokens reach the CSS, with values resolved per brand and mode
([tokens-002](docs/adr/002-theming-with-tailwind.md)).

## Development

```bash
pnpm --filter @pmateos/tokens build       # tokens/ → src/theme.css (Style Dictionary)
pnpm --filter @pmateos/tokens test        # schema, model rules, contrast, build and contract (Vitest)
pnpm --filter @pmateos/tokens test -u     # also regenerates docs/contrast.md after a token change
pnpm --filter @pmateos/tokens typecheck
```

## License

MIT © Patricia Mateos
