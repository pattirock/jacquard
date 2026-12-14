# @pmateos/ui

Accessible React 19 components for [Jacquard](https://github.com/pattirock/jacquard), styled with Tailwind CSS v4 and
compatible with React Server Components.

**Docs and live examples: [Storybook](https://jacquard-eta.vercel.app)**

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

### Select

A styled native `<select>`: accessible on every platform, works in forms and in Server Components.

```tsx
<Field label="Country">
  <Select name="country" placeholder="Choose a country">
    <option value="es">Spain</option>
    <option value="pt">Portugal</option>
  </Select>
</Field>
```

### Dialog

```tsx
<Dialog
  trigger={<Button variant="secondary">Delete project</Button>}
  title="Delete project?"
  description="This cannot be undone."
  footer={
    <>
      <DialogClose>
        <Button variant="ghost">Cancel</Button>
      </DialogClose>
      <Button onClick={deleteProject}>Delete</Button>
    </>
  }
/>
```

Focus is trapped while open, Escape closes it and focus returns to the trigger. `title` is
required: it names the dialog for screen readers. Use `open` + `onOpenChange` to control it.

### Tooltip

```tsx
<Tooltip content="Copy to clipboard">
  <Button variant="ghost" aria-label="Copy">
    …
  </Button>
</Tooltip>
```

Shows on hover and keyboard focus. Keep it short and never put essential information only there.

### Tabs

```tsx
<Tabs defaultValue="tokens">
  <TabsList aria-label="Documentation">
    <TabsTrigger value="tokens">Tokens</TabsTrigger>
    <TabsTrigger value="components">Components</TabsTrigger>
  </TabsList>
  <TabsContent value="tokens">…</TabsContent>
  <TabsContent value="components">…</TabsContent>
</Tabs>
```

Arrow keys move between tabs (Up/Down with `orientation="vertical"`), Home/End jump to the ends.

### Toast

Mount `<Toaster />` once (for example in the root layout), then call `toast()` from any client-side
event handler:

```tsx
toast({ title: "Changes saved" });
toast({ title: "Upload failed", description: "Try again later.", variant: "danger" });
```

`danger` toasts are announced immediately; default ones wait for the user to be idle. F8 moves
focus to the notifications region.

`Toaster` takes `regionLabel`, `toastLabel` and `dismissLabel` to translate its accessible names:

```tsx
<Toaster regionLabel="Avisos ({hotkey})" toastLabel="Aviso" dismissLabel="Cerrar" />
```

### DataTable

Imported from its own entry point, so apps without tables never bundle TanStack Table:

```tsx
"use client";
import { createColumnHelper, DataTable } from "@pmateos/ui/data-table";

const column = createColumnHelper<Person>();
const columns = [
  column.accessor("name", { header: "Name" }),
  column.accessor("role", { header: "Role", enableSorting: false }),
  column.accessor("age", { header: "Age" }),
];

<DataTable
  data={people}
  columns={columns}
  caption="Team"
  defaultSorting={[{ id: "name", desc: false }]}
/>;
```

A semantic `<table>`: `caption` (required) names it, headers are `<th scope="col">`, sortable
headers are buttons and expose `aria-sort`. Sorting can be controlled (`sorting` +
`onSortingChange`). Column definitions contain functions, so define them in a client component and
pass the data from the server ([ADR-004](docs/adr/004-data-table.md)).

> Overlays (Dialog, Tooltip, Toast) render in a portal at the end of `<body>`, so they follow
> `data-mode` on `<html>`.

## Theming

Colours and radii come from `@pmateos/tokens`. Switch modes by setting `data-mode` on any ancestor:

```html
<section data-mode="dark">…</section>
```

## Deprecations

Deprecated APIs keep working until the version shown, are marked `@deprecated` in the types (your
editor strikes them through) and log a one-time console warning.

| Deprecated          | Since | Removed in | Use instead                |
| ------------------- | ----- | ---------- | -------------------------- |
| `Toaster`'s `label` | 0.2.0 | 0.3.0      | `regionLabel` (same value) |

See the [changelog](CHANGELOG.md) for every release.

## Development

```bash
pnpm --filter @pmateos/ui build        # tsc → dist/ (ESM + .d.ts)
pnpm --filter @pmateos/ui test         # Vitest + Testing Library + axe-core, 90 % coverage
pnpm --filter @pmateos/ui check:dist   # "use client" check, publint, are-the-types-wrong
```

## Decisions

- [ADR-001 · Shipping CSS with Tailwind CSS v4](docs/adr/001-css-distribution.md)
- [ADR-002 · React Server Components compatibility](docs/adr/002-react-server-components.md)
- [ADR-003 · Radix as a temporary base until @pmateos/primitives](docs/adr/003-radix-temporary-base.md)
- [ADR-004 · DataTable on TanStack Table, in its own entry point](docs/adr/004-data-table.md)
