# Jacquard

**A multi-brand design system for React 19: design tokens, accessible headless primitives and
components, built with Tailwind CSS v4 and React Server Components support.**

**[Storybook](https://jacquard-eta.vercel.app)** · [Architecture](#architecture) · [Decisions](#decisions)

> Like a Jacquard loom — the first programmable loom — design tokens are the punch cards:
> swap them and the same components weave a different brand.

> [!NOTE]
> Work in progress. v0.1.0 ships 13 components and the base tokens; brands and the Figma token
> pipeline (Project 2) and Jacquard's own headless primitives (Project 3) come next.

## Install

```bash
pnpm add @pmateos/ui @pmateos/tokens
```

```css
/* Your Tailwind CSS v4 entry file */
@import "tailwindcss";
@import "@pmateos/tokens/theme.css";
@source "../node_modules/@pmateos/ui/dist";
```

```tsx
import { Button } from "@pmateos/ui";

export default function Page() {
  return <Button>Save changes</Button>;
}
```

See the [Storybook](https://jacquard-eta.vercel.app) for every component and its guidelines.

## Architecture

Jacquard is a pnpm + Turborepo monorepo. Each layer is an independently versioned package and only
depends on the layers below it:

```text
@pmateos/tokens      Design tokens → CSS variables for Tailwind CSS v4
      ↓
@pmateos/primitives  Accessible headless primitives (focus management, keyboard, ARIA)
      ↓
@pmateos/ui          React 19 components, RSC-compatible
      ↓
apps/docs            Storybook
apps/playground      Real Next.js 16 consumer of the built packages
```

The reasoning behind this structure is recorded in
[ADR-0001 · Single monorepo for Jacquard](docs/adr/0001-single-monorepo.md).

## Packages

| Package                              | Description                                                                     | Status                             |
| ------------------------------------ | ------------------------------------------------------------------------------- | ---------------------------------- |
| [`@pmateos/tokens`](packages/tokens) | Design tokens exposed as `--ds-*` CSS variables and Tailwind `@theme` utilities | Minimal hand-written set (Phase 0) |
| `@pmateos/primitives`                | Headless primitives: Combobox, Dialog, Tabs, Menu                               | Planned (Project 3)                |
| [`@pmateos/ui`](packages/ui)         | Accessible, typed React 19 components                                           | 13 components (Phase 3)            |

Internal tooling (never published): [`@repo/tsconfig`](packages/tsconfig) and
[`@repo/eslint-config`](packages/eslint-config).

## Roadmap

| Project                            | Focus                                                                         | Status      |
| ---------------------------------- | ----------------------------------------------------------------------------- | ----------- |
| 1 · Monorepo and distribution      | Packaging, versioning and distribution of `@pmateos/ui` with React 19 and RSC | In progress |
| 2 · Figma → Tokens → Tailwind v4   | DTCG tokens, Style Dictionary, 2 brands × 3 modes, automated PRs              | Planned     |
| 3 · Accessible headless primitives | Focus management, roving tabindex, ARIA, keyboard-only E2E tests              | Planned     |
| 4 · Adoption audit CLI             | Measures design system adoption in other codebases (separate repository)      | Planned     |

## Documentation

[`apps/docs`](apps/docs) is Jacquard's Storybook, **deployed at [jacquard-eta.vercel.app](https://jacquard-eta.vercel.app)**: stories for every component, usage guidelines
("When to use / When not to use") and theming docs, with a light/dark toolbar. CI checks every
story in a real browser with axe (colour contrast included) and visual regression.

## Getting started

Requirements: Node.js 22 (see `.nvmrc`) and pnpm (the version is pinned in `packageManager`;
`corepack enable` picks it up automatically).

```bash
pnpm install
pnpm lint        # ESLint in every package
pnpm typecheck   # TypeScript in every package
pnpm test        # Tests in every package
pnpm build       # Builds packages in dependency order
pnpm format      # Prettier
pnpm --filter docs dev   # Storybook on http://localhost:6006 (after pnpm build)
```

All tasks run through Turborepo, so they are cached and only re-run when their inputs change.

## Releasing

Packages are versioned with Changesets and released through npm staged publishing from GitHub Actions, with no stored tokens. See [RELEASING.md](RELEASING.md).

## Decisions

Architecture Decision Records live in [`docs/adr`](docs/adr) (cross-cutting) and in each
package's own `docs/adr` folder (package-specific).

## License

[MIT](LICENSE) © Patricia Mateos
