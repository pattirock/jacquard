// Guards the public contract of @pmateos/tokens/theme.css with zero dependencies (node:test).
// Every --ds-* variable that Tailwind's @theme block points to must be defined
// in every mode, and every mode must define exactly the same set of variables.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";

const css = readFileSync(new URL("../src/theme.css", import.meta.url), "utf8").replace(
  /\/\*[\s\S]*?\*\//g,
  "",
);

/** Returns the body of the first rule whose selector matches `selectorPattern`. */
function blockBody(selectorPattern) {
  const match = css.match(new RegExp(`${selectorPattern}\\s*\\{([^}]*)\\}`));
  assert.ok(match, `Missing CSS block for selector ${selectorPattern}`);
  return match[1];
}

/** Collects the custom properties declared in a block body. */
function declaredVars(body) {
  return new Set([...body.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
}

const themeBody = blockBody("@theme inline");
const referenced = new Set([...themeBody.matchAll(/var\((--ds-[\w-]+)\)/g)].map((m) => m[1]));

const modes = {
  light: declaredVars(blockBody(':root,\\s*\\[data-mode="light"\\]')),
  dark: declaredVars(blockBody('\\[data-mode="dark"\\]')),
};

describe("@pmateos/tokens theme.css contract", () => {
  test("the @theme block references runtime --ds-* variables", () => {
    assert.ok(referenced.size > 0, "No var(--ds-*) references found in @theme inline");
  });

  test("Tailwind theme variables only point to --ds-* variables", () => {
    for (const [, name, rawValue] of themeBody.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
      const value = rawValue.trim();
      assert.match(value, /^var\(--ds-[\w-]+\)$/, `${name} must be var(--ds-*), got "${value}"`);
    }
  });

  for (const [mode, vars] of Object.entries(modes)) {
    test(`${mode} mode defines every variable referenced by @theme`, () => {
      const missing = [...referenced].filter((name) => !vars.has(name));
      assert.deepEqual(missing, [], `Missing in ${mode} mode: ${missing.join(", ")}`);
    });

    test(`${mode} mode only declares --ds-* variables`, () => {
      const foreign = [...vars].filter((name) => !name.startsWith("--ds-"));
      assert.deepEqual(foreign, [], `Unexpected variables in ${mode} mode: ${foreign.join(", ")}`);
    });
  }

  test("all modes declare the same set of variables", () => {
    assert.deepEqual([...modes.dark].sort(), [...modes.light].sort());
  });
});
