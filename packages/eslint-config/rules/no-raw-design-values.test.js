import { after, describe, it } from "node:test";
import { RuleTester } from "eslint";
import tseslint from "typescript-eslint";

import rule from "./no-raw-design-values.js";

// Run RuleTester's cases as node:test tests.
RuleTester.afterAll = after;
RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const ruleTester = new RuleTester({
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: { ecmaFeatures: { jsx: true } },
  },
});

const error = { messageId: "raw" };

ruleTester.run("no-raw-design-values", rule, {
  valid: [
    `const c = "bg-surface text-fg border border-border-strong rounded-control font-sans";`,
    `const c = "hover:bg-primary/90 focus-visible:outline-focus data-[state=checked]:bg-primary";`,
    `const c = \`text-danger \${x ? "bg-surface-muted" : "bg-surface"}\`;`,
    `<div className="text-sm text-fg-muted size-4 rounded-indicator" />;`,
    `const v = "var(--ds-color-bg-surface)";`,
    `const id = "#main";`,
    `const label = "Status: red-team ready";`,
    `const sizes = "w-[320px] grid-cols-[1fr_2fr]";`,
  ],
  invalid: [
    { code: `const c = "bg-indigo-700";`, errors: [error] },
    { code: `const c = "px-2 hover:text-zinc-500";`, errors: [error] },
    { code: `<button className="border border-white" />;`, errors: [error] },
    { code: `const c = "bg-black/50";`, errors: [error] },
    { code: `const c = \`p-2 \${x} ring-blue-500\`;`, errors: [error] },
    { code: `const c = "bg-[#4338ca]";`, errors: [error] },
    { code: `const c = "text-[rgb(0_0_0)]";`, errors: [error] },
    { code: `const c = "fill-[oklch(0.6_0.2_260)]";`, errors: [error] },
    { code: `const s = { color: "var(--ds-color-palette-zinc-500)" };`, errors: [error] },
    { code: `const c = "rounded-[var(--ds-radius-scale-md)]";`, errors: [error] },
    { code: `<div style={{ color: "#fff" }} />;`, errors: [error] },
  ],
});
