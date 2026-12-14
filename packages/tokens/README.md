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

## License

MIT © Patricia Mateos
