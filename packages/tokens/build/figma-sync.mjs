// Applies variables exported from Figma ("Export mode") back to the DTCG source in tokens/.
//
//   node build/figma-sync.mjs [--report report.md] <export.tokens.json>...
//
// Each file is one collection: "primitives" or "<brand>-<mode>" (taken from the root
// $extensions["com.figma.modeName"], or the file name). The export differs from our source
// (see docs/adr/003-figma-sync.md), so values are normalised before comparing: px numbers back to
// the token's unit, colours rounded to 4 decimals, font names back to their stack. Only real
// changes are written.
//
// Rules, reported as errors (exit code 1, nothing written):
//   - a semantic variable must alias a variable of the Primitives collection
//   - variables cannot be added or removed in Figma; that is a change to the model, made in the repo
//   - a font can only point to a stack that already exists
// Warnings (written, but listed in the report): a change to a token shared by every mode of a
// brand (semantic/<brand>/base.tokens.json).

import { readFile, writeFile } from "node:fs/promises";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";
import { format, resolveConfig } from "prettier";

import { brands, modes } from "./theme.mjs";
import { remToPx } from "./figma.mjs";

const tokensDir = fileURLToPath(new URL("../tokens/", import.meta.url));
const primitiveFiles = ["color", "radius", "font"].map((name) => `primitives/${name}.tokens.json`);

/**
 * @typedef {Record<string, any>} Json
 * @typedef {{ file: string, document: Json }} Source
 * @typedef {{ collection: string, path: string, from: string, to: string, file: string }} Change
 * @typedef {{ changes: Change[], warnings: string[], errors: string[] }} Result
 */

/** [dotted path, token, inherited $type] for every token of a document. */
/** @param {Json} node @param {string[]} [path] @param {string} [type] @returns {[string, Json, string][]} */
function tokens(node, path = [], type) {
  const own = node.$type ?? type;
  if ("$value" in node) return [[path.join("."), node, own ?? ""]];
  return Object.entries(node)
    .filter(([key]) => !key.startsWith("$"))
    .flatMap(([key, child]) => tokens(child, [...path, key], own));
}

/** @param {string} file @returns {Promise<Source>} */
async function load(file) {
  return { file, document: JSON.parse(await readFile(`${tokensDir}${file}`, "utf8")) };
}

/** Which collection an export holds. @param {Json} exported @param {string} fileName */
export function collectionOf(exported, fileName) {
  const name =
    exported.$extensions?.["com.figma.modeName"] ??
    basename(fileName).replace(/\.tokens\.json$/, "");
  if (name.toLowerCase() === "primitives")
    return { kind: /** @type {const} */ ("primitives"), name: "primitives" };
  for (const brand of brands) {
    for (const mode of modes) {
      if (name === `${brand}-${mode}`)
        return { kind: /** @type {const} */ ("theme"), name, brand, mode };
    }
  }
  throw new Error(
    `${fileName}: "${name}" is not "primitives" or one of ${brands.join("/")} × ${modes.join("/")}`,
  );
}

/** @param {number} n */
const round4 = (n) => Math.round(n * 10000) / 10000;
const hexByte = (/** @type {string} */ hex, /** @type {number} */ i) =>
  parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);

/** A Figma colour in the form our source uses: components from the hex, 4 decimals, alpha only if < 1. */
/** @param {{ hex: string, alpha?: number }} value */
export function normaliseColor(value) {
  const hex = value.hex.toLowerCase();
  /** @type {Json} */
  const out = {
    colorSpace: "srgb",
    components: [0, 1, 2].map((i) => round4(hexByte(hex, i) / 255)),
  };
  const alpha = round4(value.alpha ?? 1);
  if (alpha < 1) out.alpha = alpha;
  out.hex = hex;
  return out;
}

/** @param {Json | string} value */
const describe = (value) =>
  typeof value === "string"
    ? value
    : value.hex
      ? value.alpha !== undefined && value.alpha < 1
        ? `${value.hex} / ${value.alpha}`
        : value.hex
      : `${value.value}${value.unit}`;

/**
 * Applies one exported collection to the loaded sources (mutating them).
 * @param {Json} exported @param {string} fileName @param {Map<string, Source>} sources
 * @returns {Result}
 */
export function applyExport(exported, fileName, sources) {
  /** @type {Result} */
  const result = { changes: [], warnings: [], errors: [] };
  const collection = collectionOf(exported, fileName);
  const incoming = new Map(tokens(exported).map(([path, token]) => [path, token]));

  const primitives = new Map(
    primitiveFiles.flatMap((file) =>
      tokens(/** @type {Source} */ (sources.get(file)).document).map(([p, t, type]) => [
        p,
        { token: t, type, file },
      ]),
    ),
  );

  /** @type {Map<string, { token: Json, type: string, file: string }>} */
  let targets;
  if (collection.kind === "primitives") targets = primitives;
  else {
    const files = [
      `semantic/${collection.brand}/base.tokens.json`,
      `semantic/${collection.brand}/${collection.mode}.tokens.json`,
    ];
    targets = new Map(
      files.flatMap((file) =>
        tokens(/** @type {Source} */ (sources.get(file)).document).map(([p, t, type]) => [
          p,
          { token: t, type, file },
        ]),
      ),
    );
  }

  for (const path of targets.keys()) {
    if (!incoming.has(path))
      result.errors.push(
        `\`${path}\` is missing in Figma. Removing a variable is a change to the model: make it in the repository.`,
      );
  }

  for (const [path, figma] of incoming) {
    const target = targets.get(path);
    if (!target) {
      result.errors.push(
        `\`${path}\` exists in Figma but not in the repository. Add new variables in the repository first.`,
      );
      continue;
    }
    const { token, type, file } = target;
    /** @type {Json | string | undefined} */
    let next;

    if (collection.kind === "theme") {
      const alias = figma.$extensions?.["com.figma.aliasData"];
      if (!alias || alias.targetVariableSetName !== "Primitives") {
        result.errors.push(
          `\`${path}\` has a value typed by hand (${JSON.stringify(figma.$value)}). Semantic variables must point to a variable of the Primitives collection.`,
        );
        continue;
      }
      const ref = alias.targetVariableName.replaceAll("/", ".");
      const primitive = primitives.get(ref);
      if (!primitive) {
        result.errors.push(
          `\`${path}\` points to \`${ref}\`, which is not a primitive in the repository.`,
        );
        continue;
      }
      if (primitive.type !== type) {
        result.errors.push(`\`${path}\` (${type}) cannot point to \`${ref}\` (${primitive.type}).`);
        continue;
      }
      next = `{${ref}}`;
    } else if (type === "color") {
      next = normaliseColor(figma.$value);
      if (token.$value.hex === next.hex && (token.$value.alpha ?? 1) === (next.alpha ?? 1))
        continue;
    } else if (type === "dimension") {
      const unit = token.$value.unit;
      next = { value: unit === "rem" ? round4(figma.$value / remToPx) : figma.$value, unit };
    } else if (type === "fontFamily") {
      const name = token.$extensions?.["com.pmateos.figma"]?.fontFamily;
      if (figma.$value !== name) {
        result.errors.push(
          `\`${path}\`: changing the font (${name} → ${figma.$value}) has to be done in the repository, where the full font stack lives.`,
        );
      }
      continue;
    } else {
      result.errors.push(`\`${path}\`: type ${type} is not synchronised.`);
      continue;
    }

    if (JSON.stringify(token.$value) === JSON.stringify(next)) continue;
    const from = describe(token.$value);
    token.$value = next;
    result.changes.push({ collection: collection.name, path, from, to: describe(next), file });
    if (file.endsWith("/base.tokens.json")) {
      result.warnings.push(
        `\`${path}\` is shared by every mode of ${collection.brand}: the change applies to all of them, not only to ${collection.mode}.`,
      );
    }
  }
  return result;
}

/** Markdown summary for the pull request. @param {Result} result */
export function report({ changes, warnings, errors }) {
  const lines = ["## Changes from Figma", ""];
  if (changes.length === 0) lines.push("No value changes.", "");
  else {
    lines.push("| Collection | Token | Before | After |", "| --- | --- | --- | --- |");
    for (const c of changes)
      lines.push(`| ${c.collection} | \`${c.path}\` | ${c.from} | ${c.to} |`);
    lines.push("");
  }
  if (warnings.length) lines.push("### Warnings", "", ...warnings.map((w) => `- ${w}`), "");
  if (errors.length)
    lines.push("### Errors (nothing was applied)", "", ...errors.map((e) => `- ${e}`), "");
  return lines.join("\n");
}

/** Loads every source file that an export can touch. */
export async function loadSources() {
  const files = [
    ...primitiveFiles,
    ...brands.flatMap((brand) =>
      ["base", ...modes].map((name) => `semantic/${brand}/${name}.tokens.json`),
    ),
  ];
  return new Map(
    await Promise.all(files.map(async (file) => /** @type {const} */ ([file, await load(file)]))),
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const reportAt = args.indexOf("--report");
  const reportFile = reportAt >= 0 ? args.splice(reportAt, 2)[1] : undefined;
  if (args.length === 0) {
    console.error("usage: node build/figma-sync.mjs [--report report.md] <export.tokens.json>...");
    process.exit(2);
  }

  const sources = await loadSources();
  /** @type {Result} */
  const total = { changes: [], warnings: [], errors: [] };
  for (const file of args) {
    const result = applyExport(JSON.parse(await readFile(file, "utf8")), file, sources);
    total.changes.push(...result.changes);
    total.warnings.push(...result.warnings);
    total.errors.push(...result.errors.map((e) => `${basename(file)}: ${e}`));
  }

  const summary = report(total);
  if (reportFile) await writeFile(reportFile, summary);
  console.log(summary);

  if (total.errors.length) process.exit(1);
  const touched = new Set(total.changes.map((c) => c.file));
  for (const file of touched) {
    const { document } = /** @type {Source} */ (sources.get(file));
    const filepath = `${tokensDir}${file}`;
    await writeFile(
      filepath,
      await format(JSON.stringify(document, null, 2), {
        ...(await resolveConfig(filepath)),
        filepath,
      }),
    );
  }
}
