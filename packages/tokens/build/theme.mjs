// Builds @pmateos/tokens/theme.css from the DTCG tokens in ../tokens with Style Dictionary.
//
// Output (see docs/adr/002-theming-with-tailwind.md):
//   1. `@theme inline` maps Tailwind utilities to runtime `--ds-*` variables.
//   2. One rule per mode declares the semantic `--ds-*` variables with resolved values.
// Primitives (color.palette.*, radius.scale.*) are only used to resolve aliases; they are
// never emitted, so components and consumers cannot depend on them.

import { fileURLToPath } from "node:url";
import { format, resolveConfig } from "prettier";
import StyleDictionary from "style-dictionary";

import { tailwindTheme } from "./tailwind.mjs";

const tokensDir = fileURLToPath(new URL("../tokens/", import.meta.url));

/** Brands, in output order. The first one is the default (no data-brand). */
export const brands = ["jacquard", "calico"];

/** Modes, in output order. The first one is the default (no data-mode). */
export const modes = ["light", "dark", "high-contrast"];

/** Every brand × mode combination, in output order. */
export const themes = brands.flatMap((brand) => modes.map((mode) => ({ brand, mode })));

/**
 * Selectors that apply one brand and mode when set explicitly. data-brand and data-mode are
 * read from the same element (usually <html>); a missing attribute means the default.
 * @param {{ brand: string, mode: string }} theme
 */
export function explicitSelectors({ brand, mode }) {
  const isDefaultBrand = brand === brands[0];
  const isDefaultMode = mode === modes[0];
  return [
    ...(isDefaultBrand && isDefaultMode ? [":root"] : []),
    `[data-brand="${brand}"][data-mode="${mode}"]`,
    ...(isDefaultBrand ? [`[data-mode="${mode}"]:not([data-brand])`] : []),
    ...(isDefaultMode ? [`[data-brand="${brand}"]:not([data-mode])`] : []),
  ];
}

/**
 * Selectors for a brand when no data-mode is set, used inside the prefers-* media queries.
 * @param {string} brand
 */
export function implicitModeSelectors(brand) {
  return [
    ...(brand === brands[0] ? [":root:not([data-brand]):not([data-mode])"] : []),
    `[data-brand="${brand}"]:not([data-mode])`,
  ];
}

/** User preferences that pick a mode when the page does not set data-mode. Later wins. */
export const preferences = [
  { media: "(prefers-color-scheme: dark)", mode: "dark" },
  { media: "(prefers-contrast: more)", mode: "high-contrast" },
];

/** @param {string} path */
export const isPrimitive = (path) => /^(color\.palette|radius\.scale|font\.stack)\./.test(path);

/**
 * CSS for a DTCG fontFamily: names with spaces are quoted, generic families are not.
 * @param {string | string[]} value
 */
export function cssFontFamily(value) {
  const names = Array.isArray(value) ? value : [value];
  return names
    .map((name) => (/\s/.test(name) && !/^["']/.test(name) ? `"${name}"` : name))
    .join(", ");
}

/**
 * CSS for a DTCG 2025.10 colour: `#rrggbb` when opaque, `rgb(r g b / a)` when translucent.
 * Style Dictionary's built-in color/css emits legacy `rgba()`; this keeps the modern syntax
 * theme.css has always used.
 * @param {{ colorSpace: string, components: number[], alpha?: number, hex?: string }} value
 */
export function cssColor(value) {
  if (value.colorSpace !== "srgb") {
    throw new Error(`Unsupported colour space "${value.colorSpace}": only srgb is supported`);
  }
  const alpha = value.alpha ?? 1;
  const channels = value.components.map((component) => Math.round(component * 255));
  if (alpha === 1) {
    return (
      value.hex?.toLowerCase() ??
      `#${channels.map((c) => c.toString(16).padStart(2, "0")).join("")}`
    );
  }
  return `rgb(${channels.join(" ")} / ${alpha})`;
}

/**
 * Resolved semantic tokens for one brand and mode.
 * @param {{ brand: string, mode: string }} theme
 * @returns {Promise<{ name: string, path: string, value: string, description?: string }[]>}
 */
export async function semanticTokens({ brand, mode }) {
  const sd = new StyleDictionary({
    source: [
      `${tokensDir}primitives/**/*.tokens.json`,
      `${tokensDir}semantic/${brand}/base.tokens.json`,
      `${tokensDir}semantic/${brand}/${mode}.tokens.json`,
    ],
    log: { verbosity: "silent", warnings: "error" },
    hooks: {
      transforms: {
        "fontFamily/jacquard-css": {
          type: "value",
          filter: (token) => (token.$type ?? token.type) === "fontFamily",
          transform: (token) => cssFontFamily(token.$value ?? token.value),
        },
        "color/jacquard-css": {
          type: "value",
          filter: (token) => (token.$type ?? token.type) === "color",
          transform: (token) => cssColor(token.$value ?? token.value),
        },
      },
    },
    platforms: {
      css: {
        prefix: "ds",
        // The css group without its colour transform, plus ours.
        transforms: [
          "attribute/cti",
          "name/kebab",
          "size/rem",
          "color/jacquard-css",
          "fontFamily/jacquard-css",
        ],
      },
    },
  });

  const { allTokens } = await sd.getPlatformTokens("css");
  return allTokens
    .filter((token) => !isPrimitive(token.path.join(".")))
    .map((token) => ({
      name: `--${token.name}`,
      path: token.path.join("."),
      value: String(token.$value ?? token.value),
      description: token.$description ?? token.comment,
    }));
}

const header = `/*
 * @pmateos/tokens · theme.css
 *
 * Do not edit: generated from tokens/ by Style Dictionary
 * (pnpm --filter @pmateos/tokens build).
 *
 * PUBLIC CONTRACT (do not break without a major changeset):
 *   - This file's path: "@pmateos/tokens/theme.css"
 *   - The runtime variable names: --ds-*
 *   - The Tailwind theme keys in the @theme block
 *
 * Usage: import it from the consumer's Tailwind entry CSS, after Tailwind:
 *   @import "tailwindcss";
 *   @import "@pmateos/tokens/theme.css";
 */
`;

/** @param {{ name: string, value: string, description?: string }[]} tokens @param {string} indent */
function declarations(tokens, indent) {
  return tokens
    .map(
      ({ name, value, description }) =>
        `${indent}${name}: ${value};${description ? ` /* ${description.replaceAll("*/", "* /")} */` : ""}`,
    )
    .join("\n");
}

/**
 * Renders theme.css. Pure: the same tokens always produce the same text.
 * @param {{ brand: string, mode: string, tokens: Awaited<ReturnType<typeof semanticTokens>> }[]} blocks
 */
export function formatTheme(blocks) {
  const known = new Set(blocks.flatMap(({ tokens }) => tokens.map((token) => token.path)));
  const byTheme = new Map(blocks.map((block) => [`${block.brand}/${block.mode}`, block.tokens]));

  const themeLines = Object.entries(tailwindTheme).map(([key, path]) => {
    if (!known.has(path)) throw new Error(`Tailwind key --${key} points to unknown token ${path}`);
    return `  --${key}: var(--ds-${path.replaceAll(".", "-")});`;
  });

  const explicitRules = blocks.map(
    ({ brand, mode, tokens }) =>
      `/* ${brand} · ${mode} */\n${explicitSelectors({ brand, mode }).join(",\n")} {\n${declarations(tokens, "  ")}\n}\n`,
  );

  const preferenceRules = preferences.map(({ media, mode }) => {
    const rules = brands
      .filter((brand) => byTheme.has(`${brand}/${mode}`))
      .map(
        (brand) =>
          `  /* ${brand} · ${mode} */\n${implicitModeSelectors(brand)
            .map((selector) => `  ${selector}`)
            .join(",\n")} {\n${declarations(byTheme.get(`${brand}/${mode}`) ?? [], "    ")}\n  }`,
      );
    return `/* No data-mode: follow the user's preference. */\n@media ${media} {\n${rules.join("\n\n")}\n}\n`;
  });

  return [
    header,
    `/*
 * Tailwind utilities point to runtime variables. "inline" makes Tailwind emit
 * var(--ds-*) directly, so changing data-brand or data-mode re-themes everything below.
 * @theme must stay at the top level: it cannot be nested inside selectors.
 */
@theme inline {
${themeLines.join("\n")}
}
`,
    `/*
 * One rule per brand and mode. Set data-brand and data-mode on the same element
 * (usually <html>); a missing attribute means the default (jacquard, light).
 */
`,
    ...explicitRules,
    ...preferenceRules,
  ].join("\n");
}

const output = fileURLToPath(new URL("../src/theme.css", import.meta.url));

/** Builds the full stylesheet, formatted with the repository's Prettier config. */
export async function buildTheme() {
  const blocks = [];
  for (const theme of themes) {
    blocks.push({ ...theme, tokens: await semanticTokens(theme) });
  }
  const options = (await resolveConfig(output)) ?? {};
  return format(formatTheme(blocks), { ...options, filepath: output });
}
