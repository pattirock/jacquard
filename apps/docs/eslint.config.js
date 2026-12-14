import config from "@repo/eslint-config/react";

export default [
  ...config,
  { ignores: ["storybook-static/**", "test-results/**", "playwright-report/**"] },
];
