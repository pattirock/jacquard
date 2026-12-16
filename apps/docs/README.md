# docs

**Live: [jacquard-eta.vercel.app](https://jacquard-eta.vercel.app)**

Jacquard's Storybook: component stories, usage guidelines ("When to use / When not to use") and
theming docs. Like `apps/playground`, it consumes the **compiled** packages, exactly as an
external project would.

```bash
pnpm turbo run build --filter=docs...   # build the packages and Storybook
pnpm --filter docs dev                  # Storybook on http://localhost:6006
```

For live changes to components while running `dev`, also run `pnpm --filter @pmateos/ui dev`
(TypeScript in watch mode).

## Theme toolbar

The **Brand** (jacquard, calico) and **Mode** (light, dark, high contrast) toolbars switch every
story. The global decorator sets `data-brand` and `data-mode` on `<html>`, so overlays rendered in
portals follow it too. **Theming › Brands and modes** shows the six combinations side by side.

## Tests in a real browser

`pnpm --filter docs test:visual` runs every story in Chromium, in every brand and mode (2 × 3).
Stories tagged `single-theme`, which set their own themes, run once.

1. **Accessibility:** axe with the WCAG 2.x A/AA rules. Unlike the unit tests (jsdom), this
   includes colour contrast.
2. **Visual regression:** screenshot comparison against the baselines in
   `visual/__screenshots__` (`<story>--<brand>-<mode>.png`).
3. **Theme cascade** (`visual/theme-cascade.spec.ts`): how `theme.css` picks a brand and mode from
   the attributes and the user's `prefers-*` settings, on a blank page.

CI runs both on every PR. Baselines are generated on Linux, because font rendering differs
between operating systems:

- **Create or update baselines:** GitHub → Actions → **Visual baselines** → Run workflow, on the
  branch with the intended changes. It commits the new screenshots to that branch.
- Until baselines exist, the screenshot tests are skipped; the accessibility tests always run.
- If a PR changes the look on purpose, run the workflow on that branch and review the updated
  screenshots in the PR diff.

## Deployment (Vercel)

`vercel.json` contains the build settings. To deploy:

1. In Vercel, **Add New → Project** and import `pattirock/jacquard`.
2. Set **Root Directory** to `apps/docs`. Vercel reads the rest from `vercel.json`.
3. Deploy. Every PR then gets a preview URL automatically.

Production (`main`) is deployed at https://jacquard-eta.vercel.app.
