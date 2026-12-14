# ADR-0002 · Releases through npm staged publishing

|            |                                                      |
| ---------- | ---------------------------------------------------- |
| **Status** | Accepted                                             |
| **Date**   | 2026-12-14                                           |
| **Scope**  | Cross-cutting: every package published from Jacquard |

## Context

`@pmateos/tokens` and `@pmateos/ui` are public npm packages, versioned independently
([ADR-0001](0001-single-monorepo.md)). Releases have to be repeatable, attributable and hard to
hijack:

- A long-lived npm token in CI is the usual way packages get compromised. npm is phasing out direct
  publishing with tokens that bypass 2FA.
- npm **trusted publishing** lets a GitHub Actions workflow authenticate with OIDC, with no stored
  secret, and attaches provenance to the package automatically.
- Trusted publishing alone still lets anyone who can push to `main` (or a compromised workflow)
  publish without a human in the loop.
- npm **staged publishing** (`npm stage publish`, npm ≥ 11.15) uploads a version that stays private
  until a maintainer approves it with 2FA.
- The first version of a new package is always staged by npm, even when published by hand.

## Decision

1. **Changesets** owns versions and changelogs. Every PR that changes a published package adds a
   changeset; a bot PR ("chore: version packages") bumps versions and writes `CHANGELOG.md`.
2. Merging that PR runs the [Release workflow](../../.github/workflows/release.yml), which builds,
   tests and checks the packages, then runs [`scripts/release.mjs`](../../scripts/release.mjs):
   pack with pnpm (resolves `workspace:` and `catalog:`), `npm stage publish` the tarball,
   dependencies first, and push `<package>@<version>` tags.
3. CI authenticates with **trusted publishing** (OIDC), bound to `release.yml` and the GitHub
   environment `npm`, and is only allowed to **stage**. Each package's publishing access is set to
   _Require two-factor authentication and disallow tokens_.
4. A maintainer **approves each staged version with 2FA** (`npm stage approve`), dependencies first.
5. APIs are **deprecated before they are removed**: JSDoc `@deprecated` with the replacement and the
   removal version, a one-time console warning, a changeset, and removal in a later breaking
   release. While packages are `0.x`, a breaking change is a `minor` bump.

The steps are documented in [RELEASING.md](../../RELEASING.md).

## Alternatives considered

| Alternative                                     | Why not                                                                                                     |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `NPM_TOKEN` secret with "bypass 2FA"            | Long-lived secret, publishes with no human check, and npm is removing direct publishing with these tokens.  |
| Trusted publishing with direct `npm publish`    | No stored secret, but no human approval: a compromised workflow publishes straight to `latest`.             |
| `changeset publish --stage` (Changesets native) | Requires pnpm ≥ 11.3; the repository is on pnpm 10. Revisit when upgrading pnpm and drop the custom script. |
| Publishing by hand from a laptop                | Not repeatable, no provenance, depends on the local environment.                                            |

## Consequences

### Positive

- No npm secret exists anywhere; provenance links every version to its commit and workflow run.
- Two independent controls: who can merge to `main`, and who holds the 2FA to approve.
- The script is idempotent, so re-running a failed workflow is safe.

### Negative and mitigation

| Consequence                                                       | Mitigation                                                                                |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| A release is not public until someone approves it                 | The job summary lists stage ids and the exact commands; approval takes a minute.          |
| Approving `ui` before `tokens` could expose an unresolvable range | The script stages dependencies first and RELEASING.md says to approve in the same order.  |
| Git tags are pushed when a version is staged, before approval     | A rejected version keeps its tag; delete it by hand (`git push --delete origin <tag>`).   |
| The bot's version PR does not trigger CI (`GITHUB_TOKEN`)         | Close and reopen it to run CI before merging.                                             |
| A custom script to maintain                                       | ~150 lines, covered by the release itself; replace with Changesets' native staging later. |
