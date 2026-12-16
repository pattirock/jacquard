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
`text-danger` and `rounded-control`, backed by runtime `--ds-*` variables.

## Modes

Set `data-mode` on any ancestor, usually `<html>`:

```html
<html data-mode="dark">
  …
</html>
```

`light` (default) and `dark` are available. Brands and a high-contrast mode arrive with the token
pipeline (Project 2 of the roadmap), generated from Figma variables with Style Dictionary.

## Public contract

- The stylesheet path: `@pmateos/tokens/theme.css`.
- The `--ds-*` variable names and the Tailwind theme keys they map to.

Breaking either is a major version change. A contract test in this package checks that every
mode defines every variable the Tailwind theme uses.

## Source of truth

The tokens are defined in [`tokens/`](tokens) as JSON in the
[W3C Design Tokens (DTCG) 2025.10](https://www.designtokens.org/TR/2025.10/format/) format, in three
layers:

```text
tokens/
├── primitives/          color.palette.*, radius.scale.*   literal values, never used by components
├── semantic/jacquard/   base, light, dark                 aliases of primitives, per brand and mode
└── component/           (empty)                           aliases of semantic tokens, when needed
```

- [Conventions](docs/conventions.md): layers, naming and how a token becomes a `--ds-*` variable.
- [tokens-001 · DTCG JSON in the repository is the source of truth](docs/adr/001-dtcg-source-of-truth.md)
- [tokens-002 · Theming with Tailwind CSS v4: what theme.css emits](docs/adr/002-theming-with-tailwind.md)

`src/theme.css` is generated from those tokens with Style Dictionary and committed; a test fails if
it is out of date. Only semantic tokens reach the CSS, with values resolved per mode
([tokens-002](docs/adr/002-theming-with-tailwind.md)).

## Development

```bash
pnpm --filter @pmateos/tokens build       # tokens/ → src/theme.css (Style Dictionary)
pnpm --filter @pmateos/tokens test        # model rules, build and theme.css contract (Vitest)
pnpm --filter @pmateos/tokens typecheck
```

## License

MIT © Patricia Mateos
