/**
 * jacquard/no-raw-design-values
 *
 * Components must take colours, radii and fonts from the semantic tokens (bg-surface,
 * rounded-control, font-sans…). Anything else does not change with the brand or the mode and
 * escapes the contrast tests. This rule reports, in any string or template literal:
 *
 *   - Tailwind palette utilities:     bg-indigo-700, hover:text-zinc-500, border-white
 *   - Arbitrary colour values:        bg-[#4338ca], text-[rgb(0_0_0)], fill-[oklch(…)]
 *   - Primitive token variables:      var(--ds-color-palette-zinc-500), --ds-radius-scale-md
 *   - Hex colours in inline styles:   style={{ color: "#fff" }}
 *
 * See packages/tokens/docs/conventions.md.
 */

const palette =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|taupe|mauve|mist|olive";
const colourUtilities =
  "bg|text|border|border-[trblxyse]|ring|ring-offset|outline|fill|stroke|from|via|to|shadow|inset-shadow|drop-shadow|accent|caret|decoration|divide|placeholder";

const checks = [
  {
    pattern: new RegExp(
      String.raw`(?:^|[\s"'\`:!])((?:${colourUtilities})-(?:(?:${palette})-\d{2,3}|white|black)(?:\/\d+)?)(?=$|[\s"'\`])`,
    ),
    message:
      "Palette utility `{{ match }}` bypasses the tokens: use a semantic utility (bg-surface, text-fg, border-border-strong…).",
  },
  {
    pattern: new RegExp(
      String.raw`((?:${colourUtilities})-\[(?:#|rgba?\(|hsla?\(|oklch\(|oklab\(|lab\(|lch\(|color\()[^\]]*\])`,
    ),
    message: "Arbitrary colour `{{ match }}` bypasses the tokens: use a semantic utility.",
  },
  {
    pattern: /(--ds-(?:color-palette|radius-scale|font-stack)-[\w-]+)/,
    message: "`{{ match }}` is a primitive token: components may only use semantic tokens.",
  },
];

const hexColour = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

/** @type {import("eslint").Rule.RuleModule} */
const rule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow colours, radii and fonts that do not come from semantic design tokens.",
    },
    schema: [],
    messages: { raw: "{{ text }}" },
  },
  create(context) {
    function check(node, value) {
      for (const { pattern, message } of checks) {
        const match = pattern.exec(value);
        if (match) {
          context.report({
            node,
            messageId: "raw",
            data: { text: message.replace("{{ match }}", match[1]) },
          });
          return;
        }
      }
    }

    return {
      Literal(node) {
        if (typeof node.value !== "string") return;
        if (hexColour.test(node.value.trim())) {
          context.report({
            node,
            messageId: "raw",
            data: {
              text: `Hex colour "${node.value}" bypasses the tokens: use a semantic utility or variable.`,
            },
          });
          return;
        }
        check(node, node.value);
      },
      TemplateElement(node) {
        check(node, node.value.cooked ?? node.value.raw);
      },
    };
  },
};

export default rule;
