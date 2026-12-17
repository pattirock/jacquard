// Every story, in every brand and mode, in a real browser:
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
  tags?: string[];
}

const here = path.dirname(fileURLToPath(import.meta.url));
const indexFile = path.resolve(here, "../storybook-static/index.json");
const index = JSON.parse(readFileSync(indexFile, "utf8")) as {
  entries: Record<string, IndexEntry>;
};

const stories = Object.values(index.entries).filter((entry) => entry.type === "story");
const brands = ["jacquard", "calico"] as const;
const modes = ["light", "dark", "high-contrast"] as const;
const themes = brands.flatMap((brand) => modes.map((mode) => ({ brand, mode })));

/** Stories tagged "single-theme" set their own brands and modes (e.g. Theming › Brands and modes). */
const themesFor = (story: IndexEntry) =>
  story.tags?.includes("single-theme") ? themes.slice(0, 1) : themes;
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const hasBaselines = existsSync(path.join(here, "__screenshots__"));
const updatingBaselines = process.env.UPDATE_BASELINES === "1";

for (const story of stories) {
  for (const { brand, mode } of themesFor(story)) {
    test.describe(`${story.title} › ${story.name} (${brand} · ${mode})`, () => {
      test.beforeEach(async ({ page }) => {
        await page.goto(
          `/iframe.html?id=${story.id}&viewMode=story&globals=brand:${brand};mode:${mode}`,
        );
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
        await expect(page).toHaveScreenshot(`${story.id}--${brand}-${mode}.png`, {
          animations: "disabled",
        });
      });
    });
  }
}
