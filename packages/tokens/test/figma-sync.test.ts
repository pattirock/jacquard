// build/figma-sync.mjs against real exports from the Figma file (test/fixtures/figma-export).

import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";

import {
  applyExport,
  collectionOf,
  loadSources,
  normaliseColor,
  report,
} from "../build/figma-sync.mjs";

// Exports are untyped JSON from Figma; the tests poke at arbitrary paths.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>;
const fixture = (name: string): Json =>
  JSON.parse(
    readFileSync(new URL(`fixtures/figma-export/${name}.tokens.json`, import.meta.url), "utf8"),
  );

const at = (document: Json, path: string): Json =>
  path.split(".").reduce((node, key) => node[key], document);

type Sources = Awaited<ReturnType<typeof loadSources>>;

function* leaves(node: Json, path: string[] = []): Generator<[string, Json]> {
  if ("$value" in node) yield [path.join("."), node];
  else
    for (const [key, child] of Object.entries(node))
      if (!key.startsWith("$")) yield* leaves(child, [...path, key]);
}

function sourceToken(sources: Sources, files: string[], path: string): Json {
  for (const file of files) {
    try {
      const token = at(sources.get(file)!.document, path);
      if (token) return token;
    } catch {
      // not in this file
    }
  }
  throw new Error(`${path} not in ${files.join(", ")}`);
}

/**
 * A real Figma export rewritten to hold the repository's current values, so the tests keep their
 * meaning after a sync changes those values. The shape (extensions, types, float noise) stays Figma's.
 */
async function aligned(name: string): Promise<Json> {
  const sources = await loadSources();
  const exported = fixture(name);
  if (name === "primitives") {
    const files = ["color", "radius", "font"].map((f) => `primitives/${f}.tokens.json`);
    for (const [path, token] of leaves(exported)) {
      const { $value } = sourceToken(sources, files, path);
      if (token.$type === "color")
        token.$value = { ...token.$value, hex: $value.hex.toUpperCase(), alpha: $value.alpha ?? 1 };
      else if (token.$type === "number")
        token.$value = $value.unit === "rem" ? $value.value * 16 : $value.value;
    }
  } else {
    const [brand, ...mode] = name.split("-");
    const files = [
      `semantic/${brand}/base.tokens.json`,
      `semantic/${brand}/${mode.join("-")}.tokens.json`,
    ];
    for (const [path, token] of leaves(exported)) {
      const ref = sourceToken(sources, files, path).$value.slice(1, -1);
      token.$extensions["com.figma.aliasData"] = {
        ...token.$extensions["com.figma.aliasData"],
        targetVariableName: ref.replaceAll(".", "/"),
        targetVariableSetName: "Primitives",
      };
    }
  }
  return exported;
}

async function apply(exported: Json, name: string) {
  const sources = await loadSources();
  return { sources, ...applyExport(exported, `${name}.tokens.json`, sources) };
}

describe("collectionOf", () => {
  test("reads the mode name Figma writes in the root $extensions", () => {
    expect(collectionOf(fixture("calico-light"), "x.json")).toMatchObject({
      brand: "calico",
      mode: "light",
    });
    expect(collectionOf(fixture("primitives"), "x.json").kind).toBe("primitives");
  });

  test("falls back to the file name and rejects unknown collections", () => {
    expect(collectionOf({}, "dir/jacquard-high-contrast.tokens.json")).toMatchObject({
      mode: "high-contrast",
    });
    expect(() => collectionOf({}, "Mode 1.tokens.json")).toThrow(/not "primitives"/);
  });
});

describe("normaliseColor", () => {
  test("drops Figma's float noise, lower-cases the hex and omits alpha 1", () => {
    expect(normaliseColor({ hex: "#FAFAFA", alpha: 1 })).toEqual({
      colorSpace: "srgb",
      components: [0.9804, 0.9804, 0.9804],
      hex: "#fafafa",
    });
    expect(normaliseColor({ hex: "#0C0A09", alpha: 0.6000000238418579 }).alpha).toBe(0.6);
  });
});

describe("applyExport", () => {
  test("an untouched primitives export produces no changes, despite Figma's float noise and upper-case hex", async () => {
    const result = await apply(await aligned("primitives"), "primitives");
    expect(result.errors).toEqual([]);
    expect(result.changes).toEqual([]);
  });

  test("an untouched theme export produces no changes", async () => {
    const result = await apply(await aligned("calico-light"), "calico-light");
    expect(result.errors).toEqual([]);
    expect(result.changes).toEqual([]);
  });

  test("an alias changed in Figma is applied to the mode file; a value typed by hand is an error", async () => {
    const exported = await aligned("calico-light");
    at(exported, "color.action.primary").$extensions["com.figma.aliasData"].targetVariableName =
      "color/palette/red/800";
    const radius = at(exported, "radius.control");
    delete radius.$extensions["com.figma.aliasData"];
    radius.$value = 10;

    const result = await apply(exported, "calico-light");
    expect(result.changes).toEqual([
      expect.objectContaining({
        collection: "calico-light",
        path: "color.action.primary",
        to: "{color.palette.red.800}",
        file: "semantic/calico/light.tokens.json",
      }),
    ]);
    expect(result.errors).toEqual([
      expect.stringMatching(/^`radius\.control` has a value typed by hand \(10\)/),
    ]);
    expect(
      at(result.sources.get("semantic/calico/light.tokens.json")!.document, "color.action.primary")
        .$value,
    ).toBe("{color.palette.red.800}");
  });

  test("a change to a token shared by every mode is applied with a warning", async () => {
    const exported = await aligned("calico-light");
    at(exported, "radius.control").$extensions["com.figma.aliasData"].targetVariableName =
      "radius/scale/none";
    const result = await apply(exported, "calico-light");
    expect(result.errors).toEqual([]);
    expect(result.changes.map((c) => [c.path, c.file])).toEqual([
      ["radius.control", "semantic/calico/base.tokens.json"],
    ]);
    expect(result.warnings).toEqual([expect.stringMatching(/shared by every mode of calico/)]);
  });

  test("primitive values come back in the source's units and colour format", async () => {
    const exported = await aligned("primitives");
    at(exported, "radius.scale.md").$value = 7;
    at(exported, "color.palette.indigo.700").$value = {
      colorSpace: "srgb",
      components: [0, 0, 0],
      alpha: 1,
      hex: "#4F46E5",
    };
    const { changes, sources } = await apply(exported, "primitives");
    expect(changes.map((c) => [c.path, c.to])).toEqual([
      ["color.palette.indigo.700", "#4f46e5"],
      ["radius.scale.md", "0.4375rem"],
    ]);
    expect(
      at(sources.get("primitives/color.tokens.json")!.document, "color.palette.indigo.700").$value,
    ).toEqual({
      colorSpace: "srgb",
      components: [0.3098, 0.2745, 0.898],
      hex: "#4f46e5",
    });
  });

  test("px primitives stay in px", async () => {
    const exported = await aligned("primitives");
    at(exported, "radius.scale.full").$value = 999;
    const { changes } = await apply(exported, "primitives");
    expect(changes.map((c) => c.to)).toEqual(["999px"]);
  });

  test("variables cannot be added, removed or retyped in Figma", async () => {
    const exported = await aligned("calico-light");
    delete exported.color.focus;
    exported.color.bg.extra = structuredClone(exported.color.bg.muted);
    at(exported, "font.family.body").$extensions["com.figma.aliasData"].targetVariableName =
      "color/palette/white";
    const { errors } = await apply(exported, "calico-light");
    expect(errors).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/`color\.focus\.ring` is missing in Figma/),
        expect.stringMatching(/`color\.bg\.extra` exists in Figma but not in the repository/),
        expect.stringMatching(
          /`font\.family\.body` \(fontFamily\) cannot point to `color\.palette\.white` \(color\)/,
        ),
      ]),
    );
  });

  test("an alias outside Primitives or to an unknown primitive is rejected", async () => {
    const exported = await aligned("calico-light");
    at(exported, "color.bg.surface").$extensions["com.figma.aliasData"].targetVariableName =
      "color/palette/pink/500";
    at(exported, "color.bg.muted").$extensions["com.figma.aliasData"].targetVariableSetName =
      "calico-dark";
    const { errors } = await apply(exported, "calico-light");
    expect(errors).toEqual(
      expect.arrayContaining([
        expect.stringMatching(
          /`color\.bg\.surface` points to `color\.palette\.pink\.500`, which is not a primitive/,
        ),
        expect.stringMatching(/`color\.bg\.muted` has a value typed by hand/),
      ]),
    );
  });

  test("changing a font name in Figma is rejected", async () => {
    const exported = await aligned("primitives");
    at(exported, "font.stack.rounded").$value = "Comic Neue";
    const { errors } = await apply(exported, "primitives");
    expect(errors).toEqual([expect.stringMatching(/Nunito → Comic Neue/)]);
  });
});

describe("report", () => {
  test("lists changes, warnings and errors for the pull request", () => {
    expect(
      report({
        changes: [
          {
            collection: "calico-light",
            path: "color.action.primary",
            from: "{a}",
            to: "{b}",
            file: "f",
          },
        ],
        warnings: ["w"],
        errors: ["e"],
      }),
    ).toMatchInlineSnapshot(`
      "## Changes from Figma

      | Collection | Token | Before | After |
      | --- | --- | --- | --- |
      | calico-light | \`color.action.primary\` | {a} | {b} |

      ### Warnings

      - w

      ### Errors (nothing was applied)

      - e
      "
    `);
  });
});
