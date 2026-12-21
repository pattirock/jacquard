// Writes the files that Figma's native variable import accepts (DTCG JSON, one file per
// collection), so the Figma file can be created from the repository instead of by hand.
//
// Figma's import differs from our model (see docs/adr/003-figma-sync.md):
//   - dimensions must be in px            → rem values are converted (1rem = 16px)
//   - a font family is one name           → $extensions["com.pmateos.figma"].fontFamily
//   - aliases to another collection need  → $extensions["com.figma.aliasData"], and $value must be
//                                           the resolved value: a "{path}" reference to another
//                                           collection makes the whole import fail
//   - Starter plans have no modes          → one collection per brand × mode
//
// Output: figma/import/primitives.tokens.json and figma/import/<brand>-<mode>.tokens.json.
// Run with `pnpm --filter @pmateos/tokens figma:export`.

import { mkdir, rm, writeFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { format, resolveConfig } from "prettier";

import { brands, modes } from "./theme.mjs";

const root = new URL("../", import.meta.url);
const tokensDir = new URL("tokens/", root);
export const importDir = fileURLToPath(new URL("figma/import/", root));

export const primitivesCollection = "Primitives";
export const remToPx = 16;

/**
 * @typedef {{ $type: string, $value: any, $description?: string, $extensions?: Record<string, any> }} Token
 * @typedef {[string[], Token]} Entry
 */

/** @param {string} path @returns {Record<string, any>} */
const readJson = (path) => JSON.parse(readFileSync(new URL(path, tokensDir), "utf8"));

/**
 * Flattens a DTCG document into [path, token] pairs, with $type inherited from groups.
 * @param {Record<string, any>} node @param {string[]} [path] @param {string} [inheritedType]
 * @returns {Entry[]}
 */
function flatten(node, path = [], inheritedType) {
  const type = node.$type ?? inheritedType;
  if ("$value" in node) return [[path, /** @type {Token} */ ({ ...node, $type: type })]];
  return Object.entries(node)
    .filter(([key]) => !key.startsWith("$"))
    .flatMap(([key, child]) => flatten(child, [...path, key], type));
}

/**
 * Rebuilds a nested DTCG document from [path, token] pairs.
 * @param {Entry[]} entries @returns {Record<string, any>}
 */
function nest(entries) {
  /** @type {Record<string, any>} */
  const document = {};
  for (const [path, token] of entries) {
    let group = document;
    for (const key of path.slice(0, -1)) group = group[key] ??= {};
    group[/** @type {string} */ (path.at(-1))] = token;
  }
  return document;
}

/** A primitive token as Figma can import it. @param {string[]} path @param {Token} token @returns {Token} */
export function figmaPrimitive(path, token) {
  const { $type, $value, $description } = token;
  /** @type {Token} */
  const out = { $type, $value: undefined };
  if ($type === "color") out.$value = $value;
  else if ($type === "dimension") {
    out.$value = $value.unit === "rem" ? { value: $value.value * remToPx, unit: "px" } : $value;
  } else if ($type === "fontFamily") {
    const name = token.$extensions?.["com.pmateos.figma"]?.fontFamily;
    if (!name)
      throw new Error(
        `${path.join(".")} needs $extensions["com.pmateos.figma"].fontFamily for Figma`,
      );
    out.$value = name;
  } else {
    throw new Error(`${path.join(".")}: type ${$type} has no Figma mapping`);
  }
  if ($description) out.$description = $description;
  return out;
}

/**
 * A semantic token as Figma can import it: an alias into the primitives collection, carrying the
 * resolved primitive value (already in Figma form) as $value.
 * @param {string[]} path @param {Token} token @param {Map<string, Token>} primitives Figma primitives by dotted path
 * @returns {Token}
 */
export function figmaSemantic(path, token, primitives) {
  const target = /^\{([^{}]+)\}$/.exec(token.$value)?.[1];
  const primitive = target && primitives.get(target);
  if (!primitive) throw new Error(`${path.join(".")} must alias a primitive`);
  /** @type {Token} */
  const out = {
    $type: token.$type,
    $value: primitive.$value,
    $extensions: {
      "com.figma.aliasData": {
        targetVariableSetName: primitivesCollection,
        targetVariableName: target.replaceAll(".", "/"),
      },
    },
  };
  if (token.$description) out.$description = token.$description;
  return out;
}

/** Every file to write. @returns {{ name: string, document: Record<string, any> }[]} */
export function figmaFiles() {
  const primitives = ["color", "radius", "font"].flatMap((name) =>
    flatten(readJson(`primitives/${name}.tokens.json`)),
  );
  /** @type {Entry[]} */
  const figmaPrimitives = primitives.map(([path, token]) => [path, figmaPrimitive(path, token)]);
  const byPath = new Map(figmaPrimitives.map(([path, token]) => [path.join("."), token]));
  const files = [{ name: "primitives.tokens.json", document: nest(figmaPrimitives) }];
  for (const brand of brands) {
    for (const mode of modes) {
      const semantic = [
        `semantic/${brand}/base.tokens.json`,
        `semantic/${brand}/${mode}.tokens.json`,
      ].flatMap((file) => flatten(readJson(file)));
      files.push({
        name: `${brand}-${mode}.tokens.json`,
        document: nest(semantic.map(([path, token]) => [path, figmaSemantic(path, token, byPath)])),
      });
    }
  }
  return files;
}

/** Formats a document like the rest of the repository. @param {object} document @param {string} name */
export async function render(document, name) {
  const filepath = `${importDir}${name}`;
  return format(JSON.stringify(document), { ...(await resolveConfig(filepath)), filepath });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await rm(importDir, { recursive: true, force: true });
  await mkdir(importDir, { recursive: true });
  for (const { name, document } of figmaFiles()) {
    await writeFile(`${importDir}${name}`, await render(document, name));
    console.log(`✓ figma/import/${name}`);
  }
}
