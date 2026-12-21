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

### What a real import and export showed (2026-12-21)

- A semantic variable whose `$value` is a `{color.palette.indigo.700}` reference to another
  collection makes the whole import fail. With the resolved value as `$value` and
  `com.figma.aliasData` naming the target, it imports as an alias.
- Figma's export (sample in `test/fixtures/figma-export/`) differs from what it imports: dimensions
  come back as `$type: "number"` in px without a unit, font families as `$type: "string"` with
  `com.figma.type`, hex in upper case, components as float32 (`0.980400025844574`), `alpha` always
  present, and each variable carries `com.figma.variableId` and `com.figma.scopes`. The mode name is
  in the root `$extensions["com.figma.modeName"]`. The translator back to the repository has to
  normalise all of this.

## Decision

1. **Native import and export only.** No plugin and no REST API.
2. **Repository → Figma is generated.** `build/figma.mjs` writes `figma/import/`: a `Primitives`
   collection (rem → px, each font stack → the name in `$extensions["com.pmateos.figma"].fontFamily`)
   and one collection per brand × mode whose variables alias `Primitives` through
   `com.figma.aliasData`, with the resolved value as `$value`. The files are committed and a test fails when they are stale or not valid
   DTCG.
3. **One collection per brand × mode** while on Starter. On a plan with modes the same six files
   are imported as modes of one collection; nothing in the repository changes.
4. **Figma → repository goes through a translation step and a pull request.** A designer exports
   the changed collection and uploads it to `figma/export/` on a new branch from the GitHub web UI.
   The `tokens-sync.yml` workflow runs `build/figma-sync.mjs`, which normalises the export (px →
   the token's unit, colours from the hex rounded to 4 decimals, alpha only below 1) and writes only
   real changes. It then rebuilds `theme.css`, the Figma import files and `docs/contrast.md`, adds a
   patch changeset, deletes the uploaded files and opens the pull request with a table of the
   changes, where the usual gates (schema, contrast, visual suite) run.
5. **Figma cannot change the model.** The translator rejects, and applies nothing, when a semantic
   variable has a value typed by hand instead of an alias to `Primitives`, when a variable was
   added, removed or points to a primitive of another type, and when a font name changes (the full
   stack lives only in the repository). A change to a token in `semantic/<brand>/base.tokens.json`
   is applied with a warning, because it affects every mode of the brand.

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
- Pull requests opened with the default `GITHUB_TOKEN` do not start CI. The sync, Visual baselines
  and Version Packages workflows use the repository secret `SYNC_TOKEN` (a fine-grained personal
  access token limited to this repository) when it exists, so CI starts by itself; without it they
  fall back to `GITHUB_TOKEN` and the pull request has to be closed and reopened. The token expires
  and has to be renewed.
