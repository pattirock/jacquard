// Validates documents against the official DTCG 2025.10 JSON Schema vendored in ./schema.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { Ajv } from "ajv";
import addFormatsModule from "ajv-formats";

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

export function errorsOf(document: unknown): string[] {
  return validate(document)
    ? []
    : (validate.errors ?? []).map((error) => `${error.instancePath || "/"} ${error.message}`);
}

