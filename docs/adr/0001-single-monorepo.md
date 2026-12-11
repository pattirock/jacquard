# ADR-0001 · Single monorepo for Jacquard

|            |                                                      |
| ---------- | ---------------------------------------------------- |
| **Status** | Accepted                                             |
| **Date**   | 2026-12-11                                           |
| **Scope**  | Cross-cutting: projects 1, 2, 3 and 4 of the roadmap |

## Context

The Design System Engineer roadmap proposes four GitHub projects and assumes each lives in its own
repository. Looked at together, they are not independent:

- **Project 1** (`@pmateos/ui`): components, Storybook and a consumer app.
- **Project 2** (`@pmateos/tokens`): the token pipeline that drives component theming.
- **Project 3** (`@pmateos/primitives`): accessible headless primitives that will replace Radix
  inside the components.
- **Project 4** (audit CLI): a tool that analyses _other_ repositories to measure design system
  adoption.

The first three form a dependency chain:

```text
@pmateos/tokens      (Project 2)
      ↓
@pmateos/primitives  (Project 3)
      ↓
@pmateos/ui          (Project 1)
      ↓
apps/docs · apps/playground
```

## Decision

1. Projects 1, 2 and 3 live in **a single monorepo** named **Jacquard** (repository `jacquard`),
   managed with **pnpm workspaces and Turborepo**.
2. Each layer is an **independently publishable package** (`packages/tokens`, `packages/primitives`,
   `packages/ui`) with **independent versioning** through Changesets (no `fixed` or `linked` mode).
3. Internal dependencies use `workspace:*`. Turborepo builds each package after its dependencies
   (`dependsOn: ["^build"]`). Shared tooling versions live in the pnpm `catalog`.
4. **Project 4 (CLI) lives in a separate repository** and uses this monorepo as a demo case,
   without depending on it.
5. A package stays `"private": true` until its first release, so unfinished work is never published.
6. **Name and scope:** the project is called **Jacquard** (repository, Storybook, README and docs),
   but packages are published under the personal scope `@pmateos`. The unscoped `jacquard` package
   is already reserved on npm, and a personal scope depends on no one else and shows authorship on
   every install. The name refers to the Jacquard loom, the first programmable loom: punched cards
   (the tokens) define the pattern that the machine (the components) weaves.

### ADR convention

- `/docs/adr/` at the root: cross-cutting decisions, numbered `0001`, `0002`…
- `packages/<package>/docs/adr/`: decisions that only affect one package, numbered independently.

| Folder                         | ADRs                                                                                                                                            | Project       |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| `/docs/adr`                    | 0001 · Single monorepo with pnpm and Turborepo (this document)                                                                                  | Cross-cutting |
| `packages/ui/docs/adr`         | 001 · Shipping CSS with Tailwind v4 · 002 · React Server Components compatibility · 003 · Radix as a temporary base until `@pmateos/primitives` | Project 1     |
| `packages/tokens/docs/adr`     | 001 · DTCG JSON as the source of truth · 002 · Theming with Tailwind v4 · 003 · Figma sync                                                      | Project 2     |
| `packages/primitives/docs/adr` | To be defined                                                                                                                                   | Project 3     |

## Alternatives considered

| Alternative                       | Why it was rejected                                                                                                                                                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Four separate repositories        | Integration between layers would require publishing to npm and bumping versions; changes spanning several layers would not be atomic; four copies of TypeScript, ESLint, Vitest, Playwright and Changesets config to maintain. |
| All four projects in the monorepo | The CLI would look like an internal utility coupled to `@pmateos/ui`, while its value is working with any design system.                                                                                                       |

## Consequences

### Positive

- A single PR can change a token, the primitive and the component, and CI validates them together.
- Integration between projects is immediate (`workspace:*`) instead of depending on npm releases.
- One set of tools and shared configurations.
- It mirrors the real workflow of a UI platform team: dependency graph, independent versioning per
  package and Storybook covering every layer.

### Negative and mitigation

| Consequence                                                       | Mitigation                                                                                                                                                            |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Less visibility on GitHub: one pinned repository instead of three | Root README with the layer diagram, Storybook links and one section per roadmap project; a README per package; releases tagged per package (`@pmateos/tokens@1.2.0`). |
| CI gets heavier as the repository grows                           | Turborepo cache and running only affected packages and their dependents (`turbo run … --affected`).                                                                   |
| A change in a lower layer can break the layers above              | When `tokens` or `primitives` change, CI also runs the tests and visual regression of `ui`.                                                                           |
| Unfinished work is visible                                        | Packages stay `"private": true` until their first release; one branch per phase.                                                                                      |
