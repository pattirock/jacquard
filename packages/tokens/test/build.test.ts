// The Style Dictionary pipeline that generates src/theme.css.

import { describe, expect, test } from "vitest";

import { tailwindTheme } from "../build/tailwind.mjs";
import {
  brands,
  buildTheme,
  cssColor,
  cssFontFamily,
  explicitSelectors,
  formatTheme,
  implicitModeSelectors,
  modes,
  semanticTokens,
  themes,
} from "../build/theme.mjs";

const css = await buildTheme();

describe("theme.css", () => {
  // The committed file is the snapshot: CI fails if tokens/ or build/ change without
  // regenerating it. Update with `pnpm --filter @pmateos/tokens build` (or vitest -u).
  test("is up to date with tokens/", async () => {
    await expect(css).toMatchFileSnapshot("../src/theme.css");
  });

  test("is deterministic", async () => {
    expect(await buildTheme()).toBe(css);
  });

  test("never emits primitive tokens", () => {
    expect(css).not.toMatch(/--ds-(color-palette|radius-scale)-/);
  });

  test("has one rule per brand and mode, in order", () => {
    const headings = [...css.matchAll(/^\/\* (\w+) · ([\w-]+) \*\/$/gm)].map(([, brand, mode]) => ({
      brand,
      mode,
    }));
    expect(headings).toEqual(themes.map(({ brand, mode }) => ({ brand, mode })));
  });
});

describe.each(themes)("$brand · $mode", (theme) => {
  test("every semantic token has exactly one Tailwind key", async () => {
    const paths = (await semanticTokens(theme)).map((token) => token.path).sort();
    const mapped = Object.values(tailwindTheme).sort();
    expect(mapped).toEqual(paths);
  });

  test("values are resolved: no aliases or var() references", async () => {
    for (const { name, value } of await semanticTokens(theme)) {
      expect(value, name).not.toMatch(/[{}]|var\(/);
    }
  });

  test("every token keeps its description as a comment", async () => {
    for (const { name, description } of await semanticTokens(theme)) {
      expect(description, name).toBeTruthy();
      expect(css).toContain(`/* ${description} */`);
    }
  });
});

describe("selectors", () => {
  test("the default brand and mode also apply to :root and to elements missing an attribute", () => {
    expect(explicitSelectors({ brand: "jacquard", mode: "light" })).toEqual([
      ":root",
      '[data-brand="jacquard"][data-mode="light"]',
      '[data-mode="light"]:not([data-brand])',
      '[data-brand="jacquard"]:not([data-mode])',
    ]);
  });

  test("another brand in another mode needs both attributes", () => {
    expect(explicitSelectors({ brand: "calico", mode: "dark" })).toEqual([
      '[data-brand="calico"][data-mode="dark"]',
    ]);
  });

  test("a mode of the default brand works without data-brand", () => {
    expect(explicitSelectors({ brand: "jacquard", mode: "high-contrast" })).toContain(
      '[data-mode="high-contrast"]:not([data-brand])',
    );
  });

  test("user preferences only apply where data-mode is not set", () => {
    expect(implicitModeSelectors("jacquard")).toEqual([
      ":root:not([data-brand]):not([data-mode])",
      '[data-brand="jacquard"]:not([data-mode])',
    ]);
    expect(implicitModeSelectors("calico")).toEqual(['[data-brand="calico"]:not([data-mode])']);
  });

  test("jacquard and light are the defaults", () => {
    expect(brands[0]).toBe("jacquard");
    expect(modes[0]).toBe("light");
  });
});

describe("cssFontFamily", () => {
  test("quotes names with spaces and leaves generic families alone", () => {
    expect(cssFontFamily(["Nunito Variable", "ui-rounded", "sans-serif"])).toBe(
      '"Nunito Variable", ui-rounded, sans-serif',
    );
  });

  test("accepts a single name", () => {
    expect(cssFontFamily("Georgia")).toBe("Georgia");
  });
});

describe("cssColor", () => {
  test("opaque colours use their hex", () => {
    expect(cssColor({ colorSpace: "srgb", components: [1, 1, 1], hex: "#FFFFFF" })).toBe("#ffffff");
  });

  test("opaque colours without hex are computed from components", () => {
    expect(cssColor({ colorSpace: "srgb", components: [0.2627, 0.2196, 0.7922] })).toBe("#4338ca");
  });

  test("translucent colours use the modern rgb() syntax", () => {
    expect(
      cssColor({ colorSpace: "srgb", components: [0, 0, 0], alpha: 0.7, hex: "#000000" }),
    ).toBe("rgb(0 0 0 / 0.7)");
  });

  test("other colour spaces are rejected until we support them", () => {
    expect(() => cssColor({ colorSpace: "oklch", components: [0.6, 0.2, 260] })).toThrow(/oklch/);
  });
});

describe("formatTheme", () => {
  test("fails when a Tailwind key points to a token that does not exist", () => {
    expect(() => formatTheme([{ brand: "jacquard", mode: "light", tokens: [] }])).toThrow(
      /unknown token/,
    );
  });
});
