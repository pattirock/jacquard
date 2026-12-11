// Fails the build if a "use client" directive present in src/ is missing from dist/.
//
// React Server Components only treat a module as a client boundary when "use client"
// is the first statement of the file. Bundlers commonly strip or move it, so this
// check compares every source module with its compiled counterpart.

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(root, "src");
const distDir = path.join(root, "dist");

// Leading comments and whitespace are allowed before the directive.
const CLIENT_DIRECTIVE = /^(?:\s|\/\/[^\n]*\n|\/\*[\s\S]*?\*\/)*["']use client["'];?/;

async function* sourceModules(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "test-utils") yield* sourceModules(full);
    } else if (/\.tsx?$/.test(entry.name) && !/\.(test|d)\.tsx?$/.test(entry.name)) {
      yield full;
    }
  }
}

const problems = [];
let clientModules = 0;

for await (const file of sourceModules(srcDir)) {
  const source = await readFile(file, "utf8");
  if (!CLIENT_DIRECTIVE.test(source)) continue;
  clientModules += 1;

  const compiled = path.join(distDir, path.relative(srcDir, file)).replace(/\.tsx?$/, ".js");
  const relative = path.relative(root, compiled);
  try {
    const output = await readFile(compiled, "utf8");
    if (!CLIENT_DIRECTIVE.test(output)) problems.push(`${relative}: "use client" was lost`);
  } catch {
    problems.push(`${relative}: compiled file not found (did you run the build?)`);
  }
}

if (problems.length > 0) {
  console.error(`✖ Client directives check failed:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}

console.log(
  clientModules === 0
    ? "✔ No client modules yet: every module can render as a Server Component."
    : `✔ "use client" preserved in ${clientModules} compiled module(s).`,
);
