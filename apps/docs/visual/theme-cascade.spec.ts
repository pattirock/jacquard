// How @pmateos/tokens/theme.css picks a brand and mode in a real browser:
// data-brand / data-mode attributes, their defaults, and the prefers-* media queries.
// Runs on a blank page with only theme.css, so it tests the CSS cascade, not Storybook.

import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { expect, test } from "@playwright/test";

const require = createRequire(import.meta.url);
const themeCss = require.resolve("@pmateos/tokens/theme.css");
const css = readFileSync(themeCss, "utf8");

// The expected values come from the token source, not from literals: a design change (a new
// palette step, a different radius) must not break a test about which theme the cascade picks.
// What stays fixed here is the *intent* of each case: which brand and mode must win.
const tokensDir = join(dirname(themeCss), "..", "tokens");
type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const readTokens = (file: string): Json => JSON.parse(readFileSync(join(tokensDir, file), "utf8"));
const at = (document: Json, path: string): Json =>
  path.split(".").reduce((node, key) => node[key], document);

const primitives = ["color", "radius"].map((name) => readTokens(`primitives/${name}.tokens.json`));
const primitive = (path: string): Json => {
  const found = primitives.find((document) => {
    try {
      return at(document, path)?.$value !== undefined;
    } catch {
      return false;
    }
  });
  if (!found) throw new Error(`Unknown primitive ${path}`);
  return at(found, path).$value;
};

/** The value a semantic token resolves to for a brand and mode, as the browser reports it. */
function resolved(brand: string, mode: string, path: string): string {
  const files = [
    readTokens(`semantic/${brand}/${mode}.tokens.json`),
    readTokens(`semantic/${brand}/base.tokens.json`),
  ];
  const file = files.find((document) => {
    try {
      return at(document, path)?.$value !== undefined;
    } catch {
      return false;
    }
  });
  if (!file) throw new Error(`${path} is not defined for ${brand} ${mode}`);
  const value = primitive(String(at(file, path).$value).slice(1, -1));
  return typeof value.hex === "string" ? value.hex : `${value.value}${value.unit}`;
}

const theme = (brand: string, mode: string) => ({
  surface: resolved(brand, mode, "color.bg.surface"),
  primary: resolved(brand, mode, "color.action.primary"),
  radius: resolved(brand, mode, "radius.control"),
});

type Case = {
  name: string;
  attributes?: Record<string, string>;
  colorScheme?: "light" | "dark";
  contrast?: "no-preference" | "more";
  /** The theme that must win. */
  brand: string;
  mode: string;
};

const cases: Case[] = [
  {
    name: "no attributes → jacquard light",
    brand: "jacquard",
    mode: "light",
  },
  {
    name: "prefers dark → jacquard dark",
    colorScheme: "dark",
    brand: "jacquard",
    mode: "dark",
  },
  {
    name: "prefers dark and more contrast → high contrast wins",
    colorScheme: "dark",
    contrast: "more",
    brand: "jacquard",
    mode: "high-contrast",
  },
  {
    name: "explicit data-mode beats the user's preferences",
    attributes: { "data-mode": "light" },
    colorScheme: "dark",
    contrast: "more",
    brand: "jacquard",
    mode: "light",
  },
  {
    name: "data-mode alone themes the default brand",
    attributes: { "data-mode": "high-contrast" },
    brand: "jacquard",
    mode: "high-contrast",
  },
  {
    name: "data-brand alone → that brand's light mode",
    attributes: { "data-brand": "calico" },
    brand: "calico",
    mode: "light",
  },
  {
    name: "data-brand follows prefers dark",
    attributes: { "data-brand": "calico" },
    colorScheme: "dark",
    brand: "calico",
    mode: "dark",
  },
  {
    name: "data-brand follows prefers more contrast",
    attributes: { "data-brand": "calico" },
    contrast: "more",
    brand: "calico",
    mode: "high-contrast",
  },
  {
    name: "data-brand and data-mode together",
    attributes: { "data-brand": "calico", "data-mode": "dark" },
    brand: "calico",
    mode: "dark",
  },
];

for (const {
  name,
  attributes = {},
  colorScheme = "light",
  contrast = "no-preference",
  brand,
  mode,
} of cases) {
  const expected = theme(brand, mode);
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
  expect(primaries).toEqual([theme("jacquard", "dark").primary, theme("calico", "dark").primary]);
});
