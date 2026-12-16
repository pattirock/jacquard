// How @pmateos/tokens/theme.css picks a brand and mode in a real browser:
// data-brand / data-mode attributes, their defaults, and the prefers-* media queries.
// Runs on a blank page with only theme.css, so it tests the CSS cascade, not Storybook.

import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { expect, test } from "@playwright/test";

const require = createRequire(import.meta.url);
const css = readFileSync(require.resolve("@pmateos/tokens/theme.css"), "utf8");

type Case = {
  name: string;
  attributes?: Record<string, string>;
  colorScheme?: "light" | "dark";
  contrast?: "no-preference" | "more";
  surface: string;
  primary: string;
  radius: string;
};

const cases: Case[] = [
  {
    name: "no attributes → jacquard light",
    surface: "#ffffff",
    primary: "#4338ca",
    radius: "0.375rem",
  },
  {
    name: "prefers dark → jacquard dark",
    colorScheme: "dark",
    surface: "#18181b",
    primary: "#a5b4fc",
    radius: "0.375rem",
  },
  {
    name: "prefers dark and more contrast → high contrast wins",
    colorScheme: "dark",
    contrast: "more",
    surface: "#ffffff",
    primary: "#312e81",
    radius: "0.375rem",
  },
  {
    name: "explicit data-mode beats the user's preferences",
    attributes: { "data-mode": "light" },
    colorScheme: "dark",
    contrast: "more",
    surface: "#ffffff",
    primary: "#4338ca",
    radius: "0.375rem",
  },
  {
    name: "data-mode alone themes the default brand",
    attributes: { "data-mode": "high-contrast" },
    surface: "#ffffff",
    primary: "#312e81",
    radius: "0.375rem",
  },
  {
    name: "data-brand alone → that brand's light mode",
    attributes: { "data-brand": "calico" },
    surface: "#ffffff",
    primary: "#c2410c",
    radius: "0.75rem",
  },
  {
    name: "data-brand follows prefers dark",
    attributes: { "data-brand": "calico" },
    colorScheme: "dark",
    surface: "#1c1917",
    primary: "#fdba74",
    radius: "0.75rem",
  },
  {
    name: "data-brand follows prefers more contrast",
    attributes: { "data-brand": "calico" },
    contrast: "more",
    surface: "#ffffff",
    primary: "#7c2d12",
    radius: "0.75rem",
  },
  {
    name: "data-brand and data-mode together",
    attributes: { "data-brand": "calico", "data-mode": "dark" },
    surface: "#1c1917",
    primary: "#fdba74",
    radius: "0.75rem",
  },
];

for (const {
  name,
  attributes = {},
  colorScheme = "light",
  contrast = "no-preference",
  ...expected
} of cases) {
  test(`theme cascade › ${name}`, async ({ browser }) => {
    const context = await browser.newContext({ colorScheme, contrast });
    const page = await context.newPage();
    const attrs = Object.entries(attributes)
      .map(([key, value]) => `${key}="${value}"`)
      .join(" ");
    await page.setContent(`<html ${attrs}><head><style>${css}</style></head><body></body></html>`);

    const actual = await page.evaluate(() => {
      const style = getComputedStyle(document.documentElement);
      const read = (name: string) => style.getPropertyValue(name).trim();
      return {
        surface: read("--ds-color-bg-surface"),
        primary: read("--ds-color-action-primary"),
        radius: read("--ds-radius-control"),
      };
    });

    expect(actual).toEqual(expected);
    await context.close();
  });
}

test("theme cascade › a subtree can switch mode and brand", async ({ page }) => {
  await page.setContent(`<html><head><style>${css}</style></head><body>
    <div id="dark" data-mode="dark"></div>
    <div id="calico-dark" data-brand="calico" data-mode="dark"></div>
  </body></html>`);
  const primaries = await page.evaluate(() =>
    ["dark", "calico-dark"].map((id) =>
      getComputedStyle(document.getElementById(id)!)
        .getPropertyValue("--ds-color-action-primary")
        .trim(),
    ),
  );
  expect(primaries).toEqual(["#a5b4fc", "#fdba74"]);
});
