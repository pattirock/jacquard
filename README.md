# Jacquard

**A multi-brand design system for React 19: design tokens, accessible headless primitives and
components, built with Tailwind CSS v4 and React Server Components support.**

[![@pmateos/ui on npm](https://img.shields.io/npm/v/@pmateos/ui?label=%40pmateos%2Fui)](https://www.npmjs.com/package/@pmateos/ui)
[![@pmateos/tokens on npm](https://img.shields.io/npm/v/@pmateos/tokens?label=%40pmateos%2Ftokens)](https://www.npmjs.com/package/@pmateos/tokens)
[![CI](https://github.com/pattirock/jacquard/actions/workflows/ci.yml/badge.svg)](https://github.com/pattirock/jacquard/actions/workflows/ci.yml)

**[Storybook](https://jacquard-eta.vercel.app)** · [Architecture](#architecture) · [Decisions](#decisions)

> Like a Jacquard loom — the first programmable loom — design tokens are the punch cards:
> swap them and the same components weave a different brand.

> [!NOTE]
> Work in progress. The published packages ship 13 components and tokens for 2 brands × 3 modes,
> synchronised with Figma (Project 2). Jacquard's own headless primitives (Project 3) come next.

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

| Package                              | Description                                                                     | Status                                         |
| ------------------------------------ | ------------------------------------------------------------------------------- | ---------------------------------------------- |
| [`@pmateos/tokens`](packages/tokens) | Design tokens exposed as `--ds-*` CSS variables and Tailwind `@theme` utilities | On npm · 2 brands × 3 modes, synced with Figma |
| `@pmateos/primitives`                | Headless primitives: Combobox, Dialog, Tabs, Menu                               | Planned (Project 3)                            |
| [`@pmateos/ui`](packages/ui)         | Accessible, typed React 19 components                                           | On npm · 13 components                         |

Internal tooling (never published): [`@repo/tsconfig`](packages/tsconfig) and
[`@repo/eslint-config`](packages/eslint-config).

## Roadmap

| Project                            | Focus                                                                         | Status  |
| ---------------------------------- | ----------------------------------------------------------------------------- | ------- |
| 1 · Monorepo and distribution      | Packaging, versioning and distribution of `@pmateos/ui` with React 19 and RSC | Done    |
| 2 · Figma → Tokens → Tailwind v4   | DTCG tokens, Style Dictionary, 2 brands × 3 modes, automated PRs              | Done    |
| 3 · Accessible headless primitives | Focus management, roving tabindex, ARIA, keyboard-only E2E tests              | Planned |
| 4 · Adoption audit CLI             | Measures design system adoption in other codebases (separate repository)      | Planned |

## Project 2 · Figma → Tokens → Tailwind v4

The design tokens are the single source of truth, as [DTCG](https://www.designtokens.org/TR/2025.10/format/)
JSON in the repository, and Figma is a client of it:

```text
Figma ◄── figma:export ── tokens/ (DTCG JSON) ── Style Dictionary ──► theme.css ──► npm
  │                          ▲
  └── Export mode ──► upload ┴── tokens-sync.yml ──► pull request (diff table, changeset, CI)
```

- **Three layers:** primitives (literal values), semantic tokens per brand and mode, and component
  tokens. Components only see semantic tokens, as `--ds-*` variables.
- **2 brands × 3 modes:** `jacquard` and `calico`, each in `light`, `dark` and `high-contrast`,
  chosen with `data-brand` and `data-mode` or by the user's `prefers-*` settings.
- **Quality gates in CI:** the official DTCG JSON Schema, WCAG contrast of every semantic pair in
  all 6 combinations, an ESLint rule against raw colours and radii in components, axe and visual
  regression in a real browser, and a Playwright spec of the theme cascade.
- **Figma sync with native import and export, no plugins.** A change made in Figma comes back as a
  pull request with a table of what changed; Figma cannot change which variables exist or put a
  hand-typed value where an alias belongs.

Details in the [`@pmateos/tokens` README](packages/tokens#from-figma-to-npm); decisions in
[tokens-001](packages/tokens/docs/adr/001-dtcg-source-of-truth.md),
[tokens-002](packages/tokens/docs/adr/002-theming-with-tailwind.md) and
[tokens-003](packages/tokens/docs/adr/003-figma-sync.md).

## Documentation

[`apps/docs`](apps/docs) is Jacquard's Storybook, **deployed at [jacquard-eta.vercel.app](https://jacquard-eta.vercel.app)**: stories for every component, usage guidelines
("When to use / When not to use") and theming docs, with brand and mode toolbars. CI checks every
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

Each package is versioned independently with Changesets and has its own `CHANGELOG.md`. Releases are
staged on npm from GitHub Actions through trusted publishing (no stored tokens, with provenance) and
approved by a maintainer with 2FA. See [RELEASING.md](RELEASING.md) and
[ADR-0002](docs/adr/0002-staged-releases.md).

## Decisions

Architecture Decision Records live in [`docs/adr`](docs/adr) (cross-cutting) and in each
package's own `docs/adr` folder (package-specific).

- [ADR-0001 · Single monorepo for Jacquard](docs/adr/0001-single-monorepo.md)
- [ADR-0002 · Releases through npm staged publishing](docs/adr/0002-staged-releases.md)
- `@pmateos/tokens`: [DTCG as the source of truth](packages/tokens/docs/adr/001-dtcg-source-of-truth.md) ·
  [Theming with Tailwind v4](packages/tokens/docs/adr/002-theming-with-tailwind.md) ·
  [Figma sync](packages/tokens/docs/adr/003-figma-sync.md)
- `@pmateos/ui`: [CSS with Tailwind v4](packages/ui/docs/adr/001-css-distribution.md) ·
  [React Server Components](packages/ui/docs/adr/002-react-server-components.md) ·
  [Radix as a temporary base](packages/ui/docs/adr/003-radix-temporary-base.md) ·
  [DataTable](packages/ui/docs/adr/004-data-table.md)

## License

[MIT](LICENSE) © Patricia Mateos
