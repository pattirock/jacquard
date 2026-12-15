// Builds @pmateos/tokens/theme.css from the DTCG tokens in ../tokens with Style Dictionary.
//
// Output (see docs/adr/002-theming-with-tailwind.md):
//   1. `@theme inline` maps Tailwind utilities to runtime `--ds-*` variables.
//   2. One rule per mode declares the semantic `--ds-*` variables with resolved values.
// Primitives (color.palette.*, radius.scale.*) are only used to resolve aliases; they are
// never emitted, so components and consumers cannot depend on them.

import { fileURLToPath } from "node:url";
import StyleDictionary from "style-dictionary";

import { tailwindTheme } from "./tailwind.mjs";

const tokensDir = fileURLToPath(new URL("../tokens/", import.meta.url));

/** Brands and modes, in output order. The first mode of the first brand is the default (:root). */
export const themes = [
  { brand: "jacquard", mode: "light", selector: ':root,\n[data-mode="light"]' },
  { brand: "jacquard", mode: "dark", selector: '[data-mode="dark"]' },
];

/** @param {string} path */
export const isPrimitive = (path) => /^(color\.palette|radius\.scale)\./.test(path);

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
        transforms: ["attribute/cti", "name/kebab", "size/rem", "color/jacquard-css"],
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

/**
 * Renders theme.css. Pure: the same tokens always produce the same text.
 * @param {{ selector: string, brand: string, mode: string, tokens: Awaited<ReturnType<typeof semanticTokens>> }[]} blocks
 */
export function formatTheme(blocks) {
  const known = new Set(blocks.flatMap(({ tokens }) => tokens.map((token) => token.path)));

  const themeLines = Object.entries(tailwindTheme).map(([key, path]) => {
    if (!known.has(path)) throw new Error(`Tailwind key --${key} points to unknown token ${path}`);
    return `  --${key}: var(--ds-${path.replaceAll(".", "-")});`;
  });

  const modeRules = blocks.map(({ selector, brand, mode, tokens }) => {
    const lines = tokens.map(
      ({ name, value, description }) =>
        `  ${name}: ${value};${description ? ` /* ${description.replaceAll("*/", "* /")} */` : ""}`,
    );
    return `/* ${brand} · ${mode} */\n${selector} {\n${lines.join("\n")}\n}\n`;
  });

  return [
    header,
    `/*
 * Tailwind utilities point to runtime variables. "inline" makes Tailwind emit
 * var(--ds-*) directly, so changing data-mode on an ancestor re-themes everything.
 * @theme must stay at the top level: it cannot be nested inside selectors.
 */
@theme inline {
${themeLines.join("\n")}
}
`,
    ...modeRules,
  ].join("\n");
}

/** Builds the full stylesheet. */
export async function buildTheme() {
  const blocks = [];
  for (const theme of themes) {
    blocks.push({ ...theme, tokens: await semanticTokens(theme) });
  }
  return formatTheme(blocks);
}
