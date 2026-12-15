# tokens-001 · DTCG JSON in the repository is the source of truth

|             |                                  |
| ----------- | -------------------------------- |
| **Status**  | Accepted                         |
| **Date**    | 2026-12-15                       |
| **Package** | `@pmateos/tokens`                |
| **Project** | 2 · Figma → Tokens → Tailwind v4 |

## Context

Jacquard's tokens have to reach three places: Figma (where designers work), CSS for Tailwind CSS v4
(what `@pmateos/ui` and its consumers use) and, later, other platforms. Until now `src/theme.css` was
written by hand, which does not scale to two brands and three modes and cannot be synced with Figma.

We need one place where a token is defined, reviewed and versioned. The options:

1. **Figma variables as the source**, read through the Figma REST API.
2. **A token platform** (Tokens Studio, Supernova, zeroheight) as the source, exporting to the repo.
3. **JSON files in the monorepo**, in the W3C Design Tokens (DTCG) format, synced with Figma through
   a plugin.

Facts that shape the decision:

- The Figma REST API for variables is only available to full seats on an **Enterprise** plan.
- The DTCG format reached its **first stable version (2025.10)** in October 2025. Style Dictionary,
  Tokens Studio, Terrazzo and Figma support it, and colours are now objects with an explicit colour
  space instead of strings.
- Style Dictionary 5.8 reads 2025.10 colour and dimension objects natively and keeps aliases as
  `var()` references (checked before taking this decision).

## Decision

1. The source of truth is **DTCG 2025.10 JSON in `packages/tokens/tokens/`**, reviewed through pull
   requests like any other code.
2. Tokens are organised in **three layers** (primitive, semantic, component) with the naming rules in
   [docs/conventions.md](../conventions.md), enforced by tests.
3. **Figma is a client of the repository, not its owner.** Designers export variables to DTCG JSON with
   a plugin, and the change arrives as a pull request (Phase 4, tokens-003). The Figma REST API is
   documented as an alternative for teams with an Enterprise plan.
4. `src/theme.css` keeps its public contract (`@pmateos/tokens/theme.css`, `--ds-*` names). Until
   Phase 1 generates it with Style Dictionary, a contract test proves that the DTCG model resolves to
   exactly the values the hand-written file ships.

## Alternatives considered

| Alternative                              | Why not                                                                                                                  |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Figma REST API as the source             | Enterprise-only; ties the build to a paid seat and a network call; no code review or history for token changes.          |
| A token platform as the source           | Another paid service and account to depend on; the repository would hold generated output only.                          |
| Keep writing `theme.css` by hand         | Two brands × three modes × every token by hand; no aliases, no validation, no way to sync with Figma.                    |
| Pre-2025.10 DTCG drafts (string colours) | Superseded by the stable spec; tools are moving to the object format. Starting on the stable version avoids a migration. |

## Consequences

### Positive

- Every token change is a diff in a pull request: reviewed, tested (naming, layers, references,
  contrast from Phase 3) and versioned with Changesets.
- The format is an open standard: Style Dictionary today, other tools tomorrow, without lock-in.
- Designers keep working in Figma; the sync direction is explicit.

### Negative and mitigation

| Consequence                                                      | Mitigation                                                                                      |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| 2025.10 colour objects are verbose to write by hand              | Files are edited mostly through the Figma export; tests check that `hex` matches `components`.  |
| Figma and the repository can drift if someone edits JSON by hand | The sync pull request shows a readable diff of added, changed and removed tokens (Phase 4).     |
| Not every tool supports 2025.10 yet                              | Style Dictionary does; exporters that only write older drafts get a conversion step in Phase 4. |
| Until Phase 1, `theme.css` and the JSON are two copies           | The contract test fails if they disagree.                                                       |
