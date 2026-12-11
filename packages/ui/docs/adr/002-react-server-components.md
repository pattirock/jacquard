# ui ADR-002 · React Server Components compatibility

|             |               |
| ----------- | ------------- |
| **Status**  | Accepted      |
| **Date**    | 2026-12-11    |
| **Package** | `@pmateos/ui` |

## Context

`@pmateos/ui` must work in Next.js App Router projects, where every module is a Server Component
unless it, or a module that imports it, starts with the `"use client"` directive. Two things can go
wrong for a component library:

1. **Too many client boundaries.** Marking every file `"use client"` works, but forces components
   that need no interactivity into the client bundle and blocks server rendering of static UI.
2. **Lost directives.** Bundlers (esbuild, Rollup) that merge modules into one file drop or
   misplace module-level directives, so a component that needs `"use client"` silently loses it
   and crashes when rendered from a Server Component.

## Decision

1. **Directive only where needed.** A module gets `"use client"` only if it uses state, effects,
   context, event handlers of its own or browser-only APIs. Stateless components such as
   `Button` have no directive: they render on the server and still work inside Client Components.
2. **Compile with `tsc`, one file per module, no bundling.** `tsc -p tsconfig.build.json` emits
   ESM plus `.d.ts` per source module and keeps directive prologues exactly where they are. This
   replaces the tsup/tsdown option from the plan: no extra build tool, and per-file output is also
   naturally tree-shakeable (`"sideEffects": false`).
3. **Source imports use `.js` extensions** (`./button.js`), so the compiled ESM is valid for Node
   and strict bundlers without rewriting, and declaration files resolve under `node16`/`bundler`.
4. **Verify, don't trust.** CI runs `check:dist` after the build:
   - `scripts/check-client-directives.mjs` fails if any `"use client"` in `src/` is missing in
     `dist/`.
   - `publint --strict` and `attw --profile esm-only` validate `exports`, types and the package
     shape.
   - `apps/playground` (Next.js 16) imports the **compiled** package from both a Server Component
     and a Client Component and runs `next build`.

## Consequences

- React and React DOM are `peerDependencies` (`^19.0.0`); the package is ESM-only.
- Every new interactive component must start with `"use client"`; the directives check makes a
  lost directive a CI failure rather than a runtime error in a consumer app.
- Third-party dependencies are part of the boundary story: if a dependency used by a shared
  component (for example Radix `Slot`) needed client-only features without declaring
  `"use client"`, the playground build would surface it.
