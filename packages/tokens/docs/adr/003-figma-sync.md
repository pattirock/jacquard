# tokens-003 · Synchronising with Figma through its native DTCG import and export

|             |                                                                    |
| ----------- | ------------------------------------------------------------------ |
| **Status**  | Accepted (repo → Figma); Figma → repo pending a real export sample |
| **Date**    | 2026-12-17                                                         |
| **Package** | `@pmateos/tokens`                                                  |
| **Project** | 2 · Figma → Tokens → Tailwind v4                                   |

## Context

- The repository is the source of truth ([tokens-001](001-dtcg-source-of-truth.md)). Designers
  work in Figma, so its variables must hold the same values, and a change made there must be able
  to come back as a pull request.
- Figma imports and exports variables natively as DTCG JSON, one file per mode. Its import is
  narrower than our model: dimensions only in px, a font family as a single name, colours in sRGB
  or HSL, and an alias to another collection needs `$extensions["com.figma.aliasData"]`. Variable
  names use `/` where DTCG paths use `.`.
- The Figma file is on the **Starter** plan, which has variables but no modes. The REST API for
  variables needs Enterprise, and plugins (Tokens Studio and others) add a third format and a
  dependency.

## Decision

1. **Native import and export only.** No plugin and no REST API.
2. **Repository → Figma is generated.** `build/figma.mjs` writes `figma/import/`: a `Primitives`
   collection (rem → px, each font stack → the name in `$extensions["com.pmateos.figma"].fontFamily`)
   and one collection per brand × mode whose variables alias `Primitives` through
   `com.figma.aliasData`. The files are committed and a test fails when they are stale or not valid
   DTCG.
3. **One collection per brand × mode** while on Starter. On a plan with modes the same six files
   are imported as modes of one collection; nothing in the repository changes.
4. **Figma → repository goes through a translation step and a pull request.** A designer exports
   the changed collection and uploads it to a branch from the GitHub web UI; a workflow translates
   it back (px → rem, font name → stack, Figma names → paths), rebuilds `theme.css`, adds a changeset
   and opens the PR, where the usual gates (schema, contrast, visual suite) run. The translator is
   built against a real export, because Figma does not document its export format.

## Consequences

- Designers get the real palette, radii and fonts without typing them, and the values cannot drift
  silently: the import files are tested against `tokens/`.
- Six theme collections instead of one with modes: switching theme in Figma means swapping the
  collection on a frame, and a new semantic variable has to be added to all six (the generator does
  it; Figma does not).
- Font stacks are lossy in Figma (one name), so the translator must map the name back to the stack
  instead of overwriting it.
- A Figma change still needs a person to export and upload a file. Automating that would need the
  Enterprise REST API or a plugin.
