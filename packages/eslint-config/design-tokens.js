import noRawDesignValues from "./rules/no-raw-design-values.js";

/**
 * Design-token rules for packages that render UI (`@pmateos/ui`, later `@pmateos/primitives`).
 * Tests are excluded: they may assert on raw values on purpose.
 *
 * @type {import("eslint").Linter.Config[]}
 */
const config = [
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/**/*.test.{ts,tsx}", "src/test-utils/**"],
    plugins: {
      jacquard: { rules: { "no-raw-design-values": noRawDesignValues } },
    },
    rules: {
      "jacquard/no-raw-design-values": "error",
    },
  },
];

export default config;
