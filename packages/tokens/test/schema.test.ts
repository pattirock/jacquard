// Every token file must be valid DTCG 2025.10, checked with the official JSON Schema
// (vendored in test/schema, see its README).

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

import { tokenFiles, tokensDir } from "./dtcg.js";
import { errorsOf } from "./validate-dtcg.js";

describe("DTCG 2025.10 schema", () => {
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
