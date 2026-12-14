import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";

/**
 * Base flat config shared by every package in the monorepo.
 * Packages re-export it from their own eslint.config.js and extend it when needed
 * (React packages use "@repo/eslint-config/react", which adds the Rules of Hooks).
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
