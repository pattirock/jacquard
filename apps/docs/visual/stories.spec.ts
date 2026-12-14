// Every story, in light and dark mode, in a real browser:
//  1. axe with the WCAG 2.x A/AA rules, colour contrast included (jsdom cannot check it);
//  2. screenshot comparison against the committed baselines.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

interface IndexEntry {
  id: string;
  title: string;
  name: string;
  type: "story" | "docs";
}

const here = path.dirname(fileURLToPath(import.meta.url));
const indexFile = path.resolve(here, "../storybook-static/index.json");
const index = JSON.parse(readFileSync(indexFile, "utf8")) as {
  entries: Record<string, IndexEntry>;
};

const stories = Object.values(index.entries).filter((entry) => entry.type === "story");
const modes = ["light", "dark"] as const;
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const hasBaselines = existsSync(path.join(here, "__screenshots__"));
const updatingBaselines = process.env.UPDATE_BASELINES === "1";

for (const story of stories) {
  for (const mode of modes) {
    test.describe(`${story.title} › ${story.name} (${mode})`, () => {
      test.beforeEach(async ({ page }) => {
        await page.goto(`/iframe.html?id=${story.id}&viewMode=story&globals=mode:${mode}`);
        // Storybook adds this class once the story has rendered.
        await page.waitForSelector("body.sb-show-main");
        await page.evaluate(() => document.fonts.ready);
      });

      test("has no WCAG violations", async ({ page }) => {
        const results = await new AxeBuilder({ page })
          .withTags(WCAG_TAGS)
          // Radix's invisible focus guards around open overlays are not Jacquard markup.
          .exclude("[data-radix-focus-guard]")
          .analyze();

        const violations = results.violations.map(
          (violation) => `${violation.id}: ${violation.help} (${violation.nodes.length} nodes)`,
        );
        expect(violations).toEqual([]);
      });

      test("matches the visual baseline", async ({ page }) => {
        test.skip(
          !hasBaselines && !updatingBaselines,
          "No visual baselines yet: run the 'Visual baselines' workflow to create them.",
        );
        await expect(page).toHaveScreenshot(`${story.id}--${mode}.png`, {
          animations: "disabled",
        });
      });
    });
  }
}
