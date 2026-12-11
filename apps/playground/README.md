# playground

A real Next.js 16 (App Router) app that consumes the **built** output of `@pmateos/ui`,
not its source. Placeholder created in Phase 0.

- **Phase 1:** render `Button` from a React Server Component and build this app in CI,
  so any packaging regression (lost `"use client"`, broken `exports`, missing CSS) fails the pipeline.
