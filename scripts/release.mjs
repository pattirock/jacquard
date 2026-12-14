#!/usr/bin/env node
// Stages every public workspace package whose current version is not on npm yet.
//
// Changesets owns versioning and changelogs. Publishing goes through npm's staged
// publishing: CI uploads the version with `npm stage publish` (authenticated with
// GitHub OIDC trusted publishing, no token) and a maintainer approves it with 2FA.
//
// Packages are packed with pnpm first so `workspace:` and `catalog:` specifiers are
// replaced with real version ranges, then the tarball is staged with npm (>= 11.15).
// The script is idempotent: published or already-staged versions are skipped.

import { spawnSync } from "node:child_process";
import { appendFileSync, mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;

function run(cmd, args, options = {}) {
  const result = spawnSync(cmd, args, { encoding: "utf8", ...options });
  return { code: result.status, stdout: result.stdout ?? "", stderr: result.stderr ?? "" };
}

function lastJson(text) {
  // npm prints one JSON document with --json; fall back to the last top-level object.
  for (const candidate of [text, text.slice(text.lastIndexOf("\n{") + 1)]) {
    try {
      return JSON.parse(candidate);
    } catch {
      // try the next candidate
    }
  }
  return undefined;
}

function publicPackages() {
  const dir = join(root, "packages");
  const packages = readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => {
      const path = join(dir, entry.name);
      const manifest = JSON.parse(readFileSync(join(path, "package.json"), "utf8"));
      return { path, manifest };
    })
    .filter(({ manifest }) => !manifest.private);

  // Dependencies first, so a consumer never resolves a range that is not staged yet.
  const names = new Set(packages.map(({ manifest }) => manifest.name));
  const ordered = [];
  const visit = (pkg, seen = new Set()) => {
    if (ordered.includes(pkg) || seen.has(pkg)) return;
    seen.add(pkg);
    for (const dep of Object.keys(pkg.manifest.dependencies ?? {})) {
      if (names.has(dep))
        visit(
          packages.find(({ manifest }) => manifest.name === dep),
          seen,
        );
    }
    ordered.push(pkg);
  };
  packages.forEach((pkg) => visit(pkg));
  return ordered;
}

function isPublished(name, version) {
  const { code, stdout, stderr } = run("npm", ["view", `${name}@${version}`, "version", "--json"]);
  if (code === 0) return stdout.trim() !== "";
  if (/E404/.test(stdout + stderr)) return false;
  throw new Error(`npm view ${name}@${version} failed:\n${stderr || stdout}`);
}

const summary = [];
const staged = [];
let failed = false;

for (const { path, manifest } of publicPackages()) {
  const { name, version } = manifest;
  const id = `${name}@${version}`;

  if (isPublished(name, version)) {
    console.log(`✓ ${id} is already published`);
    continue;
  }

  const outDir = mkdtempSync(join(tmpdir(), "jacquard-pack-"));
  const pack = run("pnpm", ["pack", "--pack-destination", outDir], { cwd: path });
  if (pack.code !== 0) {
    console.error(`✗ Could not pack ${id}\n${pack.stderr || pack.stdout}`);
    failed = true;
    break;
  }
  const tarball = join(
    outDir,
    readdirSync(outDir).find((file) => file.endsWith(".tgz")),
  );

  const stage = run(
    "npm",
    ["stage", "publish", tarball, "--access", "public", "--tag", "latest", "--json"],
    {
      cwd: path,
    },
  );
  const output = stage.stdout + stage.stderr;

  if (stage.code === 0) {
    const json = lastJson(stage.stdout);
    const stageId =
      json?.stageId ??
      json?.[name]?.stageId ??
      (Array.isArray(json) ? json[0]?.stageId : undefined);
    console.log(`↑ ${id} staged${stageId ? ` (stage id ${stageId})` : ""}`);
    staged.push(id);
    summary.push(`| \`${id}\` | staged | ${stageId ? `\`${stageId}\`` : "—"} |`);
  } else if (/E409/.test(output) && /stag/i.test(output)) {
    console.log(`… ${id} is already staged and waiting for approval`);
    summary.push(`| \`${id}\` | already waiting for approval | — |`);
  } else {
    console.error(`✗ Could not stage ${id}\n${output}`);
    summary.push(`| \`${id}\` | **failed** | — |`);
    failed = true;
    break;
  }
}

if (staged.length > 0) {
  // Tag what was just staged (and any published version still missing its tag).
  const tag = run("pnpm", ["changeset", "git-tag"], { cwd: root, stdio: "inherit" });
  const push =
    tag.code === 0
      ? run("git", ["push", "origin", "--tags"], { cwd: root, stdio: "inherit" })
      : tag;
  if (push.code !== 0) failed = true;
}

if (process.env.GITHUB_STEP_SUMMARY && summary.length > 0) {
  appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    [
      "## Staged on npm",
      "",
      "| Package | Status | Stage id |",
      "| --- | --- | --- |",
      ...summary,
      "",
      "Nothing is public yet. Approve each version with 2FA, dependencies first:",
      "",
      "```bash",
      "npm stage list",
      "npm stage approve <stage-id>",
      "```",
      "",
      "or on npmjs.com → **Staged Packages**.",
      "",
    ].join("\n"),
  );
}

if (staged.length === 0 && !failed) console.log("Nothing new to stage.");
process.exit(failed ? 1 : 0);
