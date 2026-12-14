import { defineConfig, devices } from "@playwright/test";

const isCI = Boolean(process.env.CI);

/**
 * Runs every Storybook story in a real browser (Chromium), in light and dark mode:
 * axe for WCAG violations (including colour contrast) and screenshot comparison.
 *
 * Baselines are generated on Linux by the "Visual baselines" workflow and committed,
 * because font rendering differs between operating systems.
 */
export default defineConfig({
  testDir: "visual",
  snapshotPathTemplate: "{testDir}/__screenshots__/{arg}{ext}",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.01 },
  },
  use: {
    baseURL: "http://127.0.0.1:6006",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1024, height: 768 } },
    },
  ],
  webServer: {
    command: "node scripts/serve-static.mjs storybook-static 6006",
    url: "http://127.0.0.1:6006/index.json",
    reuseExistingServer: !isCI,
  },
});
