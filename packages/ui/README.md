# @pmateos/ui

Accessible React 19 components for [Jacquard](../../README.md), styled with Tailwind CSS v4 and
compatible with React Server Components.

> [!NOTE]
> Not published to npm yet. Available so far: Button, Input, Textarea, Label, Field, Checkbox and Switch.

## Requirements

- React 19 and React DOM 19
- Tailwind CSS v4

## Setup

```bash
pnpm add @pmateos/ui @pmateos/tokens
```

In your Tailwind entry CSS:

```css
@import "tailwindcss";
@import "@pmateos/tokens/theme.css";
@source "../node_modules/@pmateos/ui/dist";
```

Adjust the `@source` path so it is relative to that CSS file. `@pmateos/ui` ships class names, not
CSS: your Tailwind build generates the styles ([ADR-001](docs/adr/001-css-distribution.md)).

## Usage

Components work in Server Components and Client Components alike
([ADR-002](docs/adr/002-react-server-components.md)):

```tsx
import { Button } from "@pmateos/ui";

export default function Page() {
  return (
    <>
      <Button>Save</Button>
      <Button variant="secondary" size="sm">
        Cancel
      </Button>
      <Button asChild variant="ghost">
        <a href="/docs">Read the docs</a>
      </Button>
    </>
  );
}
```

### Button

| Prop      | Type                                                                         | Default     |
| --------- | ---------------------------------------------------------------------------- | ----------- |
| `variant` | `"primary" \| "secondary" \| "ghost"`                                        | `"primary"` |
| `size`    | `"sm" \| "md" \| "lg"`                                                       | `"md"`      |
| `asChild` | `boolean` — render the child element (e.g. a link) with button styles        | `false`     |
| `type`    | native `type`; defaults to `"button"` so it never submits a form by accident | `"button"`  |

All native `<button>` props are supported, including `ref` (a regular prop in React 19).

### Forms: Field, Input, Textarea, Label

`Field` lays out a control with its label, description and error, and wires the ARIA for you:
`id`/`htmlFor`, `aria-describedby` (description + error), `aria-invalid` and `required`.

```tsx
<Field label="Email" description="We only use it to reply." error={errors.email} required>
  <Input name="email" type="email" />
</Field>
```

`Field` takes exactly one control as its child. It works in Server Components, so forms with
Server Actions keep their accessibility wiring without client JavaScript.

### Checkbox and Switch

```tsx
<Checkbox name="terms">I accept the terms</Checkbox>
<Checkbox indeterminate>Select all</Checkbox>

<Switch name="newsletter" onCheckedChange={(on) => save(on)}>
  Subscribe to the newsletter
</Switch>
```

|            | Checkbox                                    | Switch                                             |
| ---------- | ------------------------------------------- | -------------------------------------------------- |
| Use it for | Choices confirmed with a submit button      | Settings that apply immediately                    |
| Element    | Native `<input type="checkbox">`            | `<button role="switch" aria-checked>`              |
| State      | `checked` + `onChange`, or `defaultChecked` | `checked` + `onCheckedChange`, or `defaultChecked` |
| Forms      | Native                                      | Submits `name=value` (default `"on"`) while on     |
| Extra      | `indeterminate` (announced as "mixed")      | `required` → `aria-required`                       |

Both are client components (`"use client"`) and can be used directly from Server Components.
Their children are the visible label; inside `Field`, omit Field's `label` and use
`description`/`error` only. `className` styles the outer label; every other prop, including `ref`,
goes to the control.

## Theming

Colours and radii come from `@pmateos/tokens`. Switch modes by setting `data-mode` on any ancestor:

```html
<section data-mode="dark">…</section>
```

## Development

```bash
pnpm --filter @pmateos/ui build        # tsc → dist/ (ESM + .d.ts)
pnpm --filter @pmateos/ui test         # Vitest + Testing Library + axe-core, 90 % coverage
pnpm --filter @pmateos/ui check:dist   # "use client" check, publint, are-the-types-wrong
```

## Decisions

- [ADR-001 · Shipping CSS with Tailwind CSS v4](docs/adr/001-css-distribution.md)
- [ADR-002 · React Server Components compatibility](docs/adr/002-react-server-components.md)
