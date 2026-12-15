// Guards the public contract of @pmateos/tokens/theme.css:
//   - Tailwind's @theme block only points to runtime --ds-* variables,
//   - every mode defines the same --ds-* variables,
//   - the DTCG model in tokens/ produces exactly the values theme.css ships today.
// The last check lets Project 2 replace the hand-written file with a generated one
// without changing what consumers get.

import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";

import { cssValue, cssVariable, isPrimitive, resolve, tokenFiles, tokenMap } from "./dtcg.js";

const css = readFileSync(new URL("../src/theme.css", import.meta.url), "utf8").replace(
  /\/\*[\s\S]*?\*\//g,
  "",
);

/** Returns the body of the first rule whose selector matches `selectorPattern`. */
function blockBody(selectorPattern: string): string {
  const match = css.match(new RegExp(`${selectorPattern}\\s*\\{([^}]*)\\}`));
  if (!match?.[1]) throw new Error(`Missing CSS block for selector ${selectorPattern}`);
  return match[1];
}

/** Custom properties declared in a block body, with their values. */
function declarations(body: string): Map<string, string> {
  return new Map(
    [...body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(([, name, value]) => [
      name as string,
      (value as string).trim().toLowerCase(),
    ]),
  );
}

const themeBody = blockBody("@theme inline");
const referenced = new Set(
  [...themeBody.matchAll(/var\((--ds-[\w-]+)\)/g)].map(([, name]) => name as string),
);

const modes = {
  light: declarations(blockBody(':root,\\s*\\[data-mode="light"\\]')),
  dark: declarations(blockBody('\\[data-mode="dark"\\]')),
};

describe("theme.css", () => {
  test("the @theme block references runtime --ds-* variables", () => {
    expect(referenced.size).toBeGreaterThan(0);
  });

  test("Tailwind theme variables only point to --ds-* variables", () => {
    for (const [name, value] of declarations(themeBody)) {
      expect(value, name).toMatch(/^var\(--ds-[\w-]+\)$/);
    }
  });

  describe.each(Object.entries(modes))("%s mode", (_mode, vars) => {
    test("defines every variable referenced by @theme", () => {
      expect([...referenced].filter((name) => !vars.has(name))).toEqual([]);
    });

    test("only declares --ds-* variables", () => {
      expect([...vars.keys()].filter((name) => !name.startsWith("--ds-"))).toEqual([]);
    });
  });

  test("all modes declare the same set of variables", () => {
    expect([...modes.dark.keys()].sort()).toEqual([...modes.light.keys()].sort());
  });
});

describe.each(Object.entries(modes))("DTCG model matches theme.css: %s mode", (mode, vars) => {
  const map = tokenMap([
    ...tokenFiles("primitives"),
    "semantic/jacquard/base.tokens.json",
    `semantic/jacquard/${mode}.tokens.json`,
  ]);
  const generated = new Map(
    [...map.keys()]
      .filter((path) => !isPrimitive(path))
      .map((path) => {
        const token = resolve(map, path);
        return [cssVariable(path), cssValue(token.type, token.value)];
      }),
  );

  test("produces exactly the --ds-* variables of theme.css", () => {
    expect([...generated.keys()].sort()).toEqual([...vars.keys()].sort());
  });

  test.each([...vars.entries()])("%s = %s", (name, value) => {
    expect(generated.get(name)).toBe(value);
  });
});
