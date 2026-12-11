import axe from "axe-core";

/**
 * Runs axe-core on a rendered container and returns its violations.
 * Colour contrast is disabled because jsdom cannot compute styles; it is
 * checked in Storybook (addon-a11y) and in the token contrast tests instead.
 */
export async function axeViolations(container: Element) {
  const results = await axe.run(container, {
    rules: { "color-contrast": { enabled: false } },
  });
  return results.violations.map((violation) => `${violation.id}: ${violation.help}`);
}
