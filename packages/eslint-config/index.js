import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";

/**
 * Base flat config shared by every package in the monorepo.
 * Packages re-export it from their own eslint.config.js and extend it when needed
 * (for example, React Hooks rules will be added to @pmateos/ui in Phase 2, with the first hook).
 *
 * @type {import("eslint").Linter.Config[]}
 */
const config = [
  {
    ignores: ["dist/**", "coverage/**", "storybook-static/**", ".turbo/**", "node_modules/**"],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
  },
];

export default config;
