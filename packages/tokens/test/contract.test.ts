// Guards the public contract of @pmateos/tokens/theme.css:
//   - Tailwind's @theme block only points to runtime --ds-* variables,
//   - every brand and mode defines the same --ds-* variables, and all the ones @theme uses,
//   - the values match the DTCG model, resolved here independently of Style Dictionary,
//   - the prefers-* media queries repeat exactly the rules of their modes.

import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";

import { cssValue, cssVariable, isPrimitive, resolve, tokenFiles, tokenMap } from "./dtcg.js";

const brands = ["jacquard", "calico"];
const modes = ["light", "dark", "high-contrast"];

const css = readFileSync(new URL("../src/theme.css", import.meta.url), "utf8");

/** Declarations of a CSS block body, with comments removed and whitespace collapsed. */
function declarations(body: string): Map<string, string> {
  const clean = body.replace(/\/\*[\s\S]*?\*\//g, "");
  return new Map(
    [...clean.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(([, name, value]) => [
      name as string,
      (value as string).replace(/\s+/g, " ").trim().toLowerCase(),
    ]),
  );
}

/** Body of the rule right after a `/* brand · mode *\/` comment, at a given indentation. */
function ruleAfter(label: string, indent = ""): string {
  const start = css.indexOf(`\n${indent}/* ${label} */\n`);
  if (start === -1) throw new Error(`No rule labelled "${label}"`);
  const open = css.indexOf("{", start);
  const close = css.indexOf("}", open);
  return css.slice(open + 1, close);
}

/** Body of an at-rule or rule by its exact prelude. */
function blockAfter(prelude: string): string {
  const start = css.indexOf(`${prelude} {`);
  if (start === -1) throw new Error(`Missing block ${prelude}`);
  let depth = 0;
  for (let i = start + prelude.length; i < css.length; i++) {
    if (css[i] === "{") depth++;
    if (css[i] === "}" && --depth === 0) return css.slice(css.indexOf("{", start) + 1, i);
  }
  throw new Error(`Unclosed block ${prelude}`);
}

const themeBody = blockAfter("@theme inline");
const referenced = new Set(
  [...themeBody.matchAll(/var\((--ds-[\w-]+)\)/g)].map(([, name]) => name as string),
);

const combinations = brands.flatMap((brand) => modes.map((mode) => ({ brand, mode })));
const rules = new Map(
  combinations.map(({ brand, mode }) => [
    `${brand} · ${mode}`,
    declarations(ruleAfter(`${brand} · ${mode}`)),
  ]),
);

describe("theme.css", () => {
  test("the @theme block references runtime --ds-* variables", () => {
    expect(referenced.size).toBeGreaterThan(0);
  });

  test("Tailwind theme variables only point to --ds-* variables", () => {
    for (const [name, value] of declarations(themeBody)) {
      expect(value, name).toMatch(/^var\(--ds-[\w-]+\)$/);
    }
  });

  describe.each([...rules.entries()])("%s", (_label, vars) => {
    test("defines every variable referenced by @theme", () => {
      expect([...referenced].filter((name) => !vars.has(name))).toEqual([]);
    });

    test("only declares --ds-* variables", () => {
      expect([...vars.keys()].filter((name) => !name.startsWith("--ds-"))).toEqual([]);
    });
  });

  test("all brands and modes declare the same set of variables", () => {
    const [first, ...others] = [...rules.values()].map((vars) => [...vars.keys()].sort());
    for (const keys of others) expect(keys).toEqual(first);
  });

  test.each([
    ["(prefers-color-scheme: dark)", "dark"],
    ["(prefers-contrast: more)", "high-contrast"],
  ])("@media %s repeats the %s rule of every brand", (media, mode) => {
    const body = blockAfter(`@media ${media}`);
    for (const brand of brands) {
      const label = `/* ${brand} · ${mode} */`;
      const start = body.indexOf(label);
      expect(start, `${brand} in ${media}`).toBeGreaterThan(-1);
      const inner = body.slice(body.indexOf("{", start) + 1, body.indexOf("}", start));
      expect(declarations(inner)).toEqual(rules.get(`${brand} · ${mode}`));
    }
  });

  test("high contrast wins over dark when the user prefers both", () => {
    expect(css.indexOf("@media (prefers-contrast: more)")).toBeGreaterThan(
      css.indexOf("@media (prefers-color-scheme: dark)"),
    );
  });
});

describe.each(combinations)("DTCG model matches theme.css: $brand · $mode", ({ brand, mode }) => {
  const map = tokenMap([
    ...tokenFiles("primitives"),
    `semantic/${brand}/base.tokens.json`,
    `semantic/${brand}/${mode}.tokens.json`,
  ]);
  const generated = new Map(
    [...map.keys()]
      .filter((path) => !isPrimitive(path))
      .map((path) => {
        const token = resolve(map, path);
        return [cssVariable(path), cssValue(token.type, token.value).toLowerCase()];
      }),
  );
  const vars = rules.get(`${brand} · ${mode}`)!;

  test("produces exactly the --ds-* variables of its rule", () => {
    expect([...generated.keys()].sort()).toEqual([...vars.keys()].sort());
  });

  test.each([...vars.entries()])("%s = %s", (name, value) => {
    expect(generated.get(name)).toBe(value);
  });
});
