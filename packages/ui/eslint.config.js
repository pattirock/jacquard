import designTokens from "@repo/eslint-config/design-tokens";
import config from "@repo/eslint-config/react";

/**
 * Radix is a temporary implementation detail (docs/adr/003-radix-temporary-base.md).
 * Only these wrapper files may import it, so replacing it with @pmateos/primitives
 * later is a change to this list, not a search through the whole package.
 */
const radixWrappers = [
  "src/components/button/button.tsx",
  "src/components/dialog/dialog.tsx",
  "src/components/tabs/tabs.tsx",
  "src/components/toast/toaster.tsx",
  "src/components/tooltip/tooltip.tsx",
];

export default [
  ...config,
  // Colours, radii and fonts only from semantic tokens (packages/tokens/docs/conventions.md).
  ...designTokens,
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: radixWrappers,
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@radix-ui/*"],
              message:
                "Radix is a temporary base (ADR-003). Import it only in the wrapper files listed in eslint.config.js.",
            },
          ],
        },
      ],
    },
  },
];
