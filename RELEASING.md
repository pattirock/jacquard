# Releasing

Jacquard publishes two packages to npm: `@pmateos/tokens` and `@pmateos/ui`.
Each one is versioned independently with [Changesets](https://changesets.dev) and released through
**npm staged publishing**: CI uploads the new version, a maintainer approves it with 2FA, and only then
does it become public.

No npm token is stored anywhere. CI authenticates with GitHub OIDC (npm trusted publishing).

## Flow

1. **Describe the change.** A pull request that changes a published package adds a changeset:

   ```bash
   pnpm changeset
   ```

   Choose the packages and the bump type (`patch`, `minor`, `major`) and write one changelog line for
   consumers. While the packages are `0.x`, breaking changes are `minor`.

2. **Merge to `main`.** The [Release workflow](.github/workflows/release.yml) opens or updates a
   **“chore: version packages”** pull request that bumps versions, updates internal dependency ranges
   and writes each package's `CHANGELOG.md`.

   Pull requests opened by `GITHUB_TOKEN` do not trigger other workflows, so CI does not run on that
   pull request by itself. Close and reopen it to run CI before merging.

3. **Merge the version pull request.** The workflow builds, tests and checks the packages, then runs
   [`scripts/release.mjs`](scripts/release.mjs), which:
   - packs every public package whose version is not on npm yet (pnpm replaces `workspace:` and
     `catalog:` with real ranges),
   - stages the tarball with `npm stage publish` (dependencies first),
   - creates and pushes the `<package>@<version>` git tags.

   The job summary lists the staged versions and their stage ids.

4. **Approve on npm with 2FA**, dependencies first (`tokens` before `ui`):

   ```bash
   npm stage list
   npm stage view <stage-id>     # optional: inspect files and metadata
   npm stage approve <stage-id>
   ```

   or on npmjs.com → **Staged Packages**. Approval can fail for a few minutes while npm scans the package.
   To discard a version instead, run `npm stage reject <stage-id>`.

The script is idempotent: published and already-staged versions are skipped, so re-running the workflow
is safe.

## One-time setup

- **GitHub** → Settings → Actions → General → enable _Allow GitHub Actions to create and approve pull
  requests_.
- **npm**, for each package → Settings → Trusted Publisher → GitHub Actions:
  - Organization or user: `pattirock`
  - Repository: `jacquard`
  - Workflow filename: `release.yml`
  - Environment name: `npm`
  - Allowed actions: `npm stage publish` only.
- **npm**, for each package → Settings → Publishing access → _Require two-factor authentication and
  disallow tokens_.

A new trusted publisher expires if it is not used for a successful publish within two days, so create it
shortly before the first release from CI.

## Deprecating

Deprecate APIs in code first (JSDoc `@deprecated`, a development-only warning, a changeset that explains
the replacement) and remove them in a later breaking release. To deprecate a whole published version:

```bash
npm deprecate @pmateos/ui@0.1.0 "Use 0.2.0 or later: <reason>"
```
