# Changesets

Every pull request that changes a published package (`@pmateos/tokens`, `@pmateos/primitives`, `@pmateos/ui`) adds a changeset:

```bash
pnpm changeset
```

Pick the packages, the bump type and write one line for the changelog, from the consumer's point of view.
Tooling, docs and app-only changes do not need one.

See [RELEASING.md](../RELEASING.md) for how versions reach npm.
