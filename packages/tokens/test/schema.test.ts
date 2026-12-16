// Every token file must be valid DTCG 2025.10, checked with the official JSON Schema
// (vendored in test/schema, see its README).

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { Ajv } from "ajv";
import addFormatsModule from "ajv-formats";
import { describe, expect, test } from "vitest";

import { tokenFiles, tokensDir } from "./dtcg.js";

// ajv-formats ships CommonJS; its default export arrives wrapped under ESM.
const addFormats =
  (addFormatsModule as unknown as { default?: typeof addFormatsModule }).default ??
  addFormatsModule;

const schemaDir = new URL("./schema/", import.meta.url).pathname;
const formatSchemaId = "https://www.designtokens.org/schemas/2025.10/format.json";

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);
// Used by the schema for "#/path" references; ajv-formats has no validator for it.
ajv.addFormat("json-pointer-uri-fragment", /^#(\/([^/~]|~[01])*)*$/);
for (const file of readdirSync(schemaDir, { recursive: true, encoding: "utf8" })) {
  if (file.endsWith(".json"))
    ajv.addSchema(JSON.parse(readFileSync(join(schemaDir, file), "utf8")));
}
const validate = ajv.getSchema(formatSchemaId)!;

function errorsOf(document: unknown): string[] {
  return validate(document)
    ? []
    : (validate.errors ?? []).map((error) => `${error.instancePath || "/"} ${error.message}`);
}

describe("DTCG 2025.10 schema", () => {
  test("is loaded", () => {
    expect(validate).toBeTypeOf("function");
  });

  test.each(tokenFiles().map((file) => [file]))("%s is valid", (file) => {
    const document = JSON.parse(readFileSync(join(tokensDir, file), "utf8"));
    expect(errorsOf(document)).toEqual([]);
  });

  // The schema must actually reject mistakes, or the tests above prove nothing.
  test.each([
    ["a colour as a hex string (pre-2025 drafts)", { c: { $type: "color", $value: "#ffffff" } }],
    ["a dimension without a unit", { r: { $type: "dimension", $value: { value: 4 } } }],
    [
      "a dimension in an unsupported unit",
      { r: { $type: "dimension", $value: { value: 4, unit: "em" } } },
    ],
    ["an unknown $type", { x: { $type: "colour", $value: "#fff" } }],
    ["an alias with broken braces", { c: { $type: "color", $value: "{color.palette.white" } }],
  ])("rejects %s", (_label, document) => {
    expect(errorsOf(document).length).toBeGreaterThan(0);
  });
});
