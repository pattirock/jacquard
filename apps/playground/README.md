# playground

A real Next.js 16 (App Router) app that consumes the **compiled** output of `@pmateos/ui`,
not its source, exactly like an external project would.

```bash
pnpm --filter playground dev    # after building the packages: pnpm build
```

What it proves on every CI run (`next build`):

- `Button` renders from a **Server Component** (`app/page.tsx`).
- `Button` also works inside a **Client Component** with event handlers (`app/counter.tsx`).
- Tailwind CSS v4 picks up the component classes through `@source` (option (a) of
  `packages/ui/docs/adr/001-css-distribution.md`) and the tokens through
  `@import "@pmateos/tokens/theme.css"`.
- Theming works by switching `data-mode` on any ancestor.
