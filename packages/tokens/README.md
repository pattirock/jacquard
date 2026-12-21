# @pmateos/tokens

Design tokens for [Jacquard](https://github.com/pattirock/jacquard), exposed as CSS variables and
Tailwind CSS v4 theme utilities.

**Docs: [Storybook → Theming](https://jacquard-eta.vercel.app/?path=/docs/theming--docs)**

The tokens live in the repository as [DTCG](https://www.designtokens.org/TR/2025.10/format/) JSON.
Figma imports them, designers change them there, and the change comes back as a reviewed pull
request: see [From Figma to npm](#from-figma-to-npm).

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

## From Figma to npm

```text
 repository → Figma                                                     Figma → repository

 tokens/ (DTCG JSON) ── figma:export ──► figma/import/ ──► Figma     Figma ── Export mode ──► JSON
                                          (import)                      │
                                                                        ▼   upload on a new branch
                                                                 figma/export/
                                                                        │   tokens-sync.yml
                                                                        ▼
 ┌──────────────────────────── pull request ────────────────────────────────────────────────┐
 │ tokens/ updated · theme.css, figma/import/ and contrast.md regenerated · changeset · table │
 │ of changes · Vercel preview · CI: schema, contrast, lint rule, axe, visual, cascade        │
 └───────────────────────────────────────────┬──────────────────────────────────────────────┘
                                             │ merge
                                             ▼
                 "Version Packages" PR ──► merge ──► staged on npm ──► approved with 2FA
```

1. **Repository → Figma.** `pnpm --filter @pmateos/tokens figma:export` writes
   [`figma/import/`](figma/README.md): a `Primitives` collection and one collection per brand × mode
   (`jacquard-light`, `calico-dark`…), whose variables are aliases of `Primitives`. Import them with
   Figma's native variables import (no plugin).
2. **Change in Figma.** Edit a variable. A semantic variable must stay an alias of a primitive.
3. **Figma → repository.** Right-click the collection's mode → **Export mode**, then on GitHub upload
   the file to [`figma/export/`](figma/export/README.md) on a new branch. The
   `Tokens sync from Figma` workflow runs [`build/figma-sync.mjs`](build/figma-sync.mjs), rewrites only
   what really changed, regenerates the build outputs, adds a patch changeset and opens the pull
   request with a table of the changes.
4. **Review and release.** The usual gates run on the pull request. After merging, Changesets opens
   the "Version Packages" pull request and the new version is staged on npm.

The translator rejects the export, and applies nothing, when a semantic variable has a value typed by
hand instead of an alias, when a variable was added or removed, or when a font name changes. The
model (which variables exist) is changed in the repository, not in Figma.

Figma's free **Starter** plan has no variable modes, so each brand × mode is its own collection. On a
plan with modes, the same files import as modes of one collection and nothing else changes.
[tokens-003](docs/adr/003-figma-sync.md) explains the decisions and what a real export looks like.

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
- [tokens-003 · Synchronising with Figma through its native DTCG import and export](docs/adr/003-figma-sync.md)

`src/theme.css` is generated from those tokens with Style Dictionary and committed; a test fails if
it is out of date. Only semantic tokens reach the CSS, with values resolved per brand and mode
([tokens-002](docs/adr/002-theming-with-tailwind.md)).

## Development

```bash
pnpm --filter @pmateos/tokens build       # tokens/ → src/theme.css (Style Dictionary)
pnpm --filter @pmateos/tokens figma:export  # tokens/ → figma/import/ (files to import into Figma)
pnpm --filter @pmateos/tokens test        # schema, model rules, contrast, build, Figma files and contract (Vitest)
pnpm --filter @pmateos/tokens test -u     # also regenerates docs/contrast.md after a token change
pnpm --filter @pmateos/tokens typecheck
```

### Repository secret for CI (optional)

Pull requests and commits made by workflows with the default token do not start CI. If the
repository has a `SYNC_TOKEN` secret (a fine-grained personal access token limited to this
repository, with Contents and Pull requests read and write), the Figma sync, Visual baselines and
Version Packages workflows use it and CI starts by itself. Without it they still work, and the pull
request has to be closed and reopened. The token expires and has to be renewed.

## License

MIT © Patricia Mateos
