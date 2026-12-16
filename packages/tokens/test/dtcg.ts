// Minimal, dependency-free reader for the DTCG 2025.10 token files in ../tokens.
// The tests use it to check the model; Style Dictionary does the real build.

import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

export const tokensDir = new URL("../tokens/", import.meta.url).pathname;

export type TokenType = "color" | "dimension" | "fontFamily";

export interface ColorValue {
  colorSpace: string;
  components: number[];
  alpha?: number;
  hex?: string;
}

export interface DimensionValue {
  value: number;
  unit: "px" | "rem";
}

export interface Token {
  /** Dot path, e.g. "color.bg.surface". */
  path: string;
  type: TokenType | undefined;
  value: unknown;
  description: string | undefined;
  /** File the token is declared in, relative to tokens/. */
  file: string;
}

const referencePattern = /^\{([^{}]+)\}$/;

/** Returns the referenced path if `value` is an alias like "{color.palette.white}". */
export function referenceOf(value: unknown): string | undefined {
  return typeof value === "string" ? referencePattern.exec(value)?.[1] : undefined;
}

/** Lists every *.tokens.json file under a folder of tokens/, sorted. */
export function tokenFiles(folder = ""): string[] {
  const root = join(tokensDir, folder);
  return readdirSync(root, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".tokens.json"))
    .map((file) => relative(tokensDir, join(root, file)))
    .sort();
}

/** Reads one token file and flattens it, applying group-level $type inheritance. */
export function readTokens(file: string): Token[] {
  const json = JSON.parse(readFileSync(join(tokensDir, file), "utf8")) as Record<string, unknown>;
  const tokens: Token[] = [];

  const walk = (node: Record<string, unknown>, path: string[], inheritedType?: TokenType) => {
    const type = (node.$type as TokenType | undefined) ?? inheritedType;
    if ("$value" in node) {
      tokens.push({
        path: path.join("."),
        type,
        value: node.$value,
        description: node.$description as string | undefined,
        file,
      });
      return;
    }
    for (const [key, child] of Object.entries(node)) {
      if (key.startsWith("$")) continue;
      walk(child as Record<string, unknown>, [...path, key], type);
    }
  };

  walk(json, []);
  return tokens;
}

/** Merges several files into one map, failing on duplicate paths. */
export function tokenMap(files: string[]): Map<string, Token> {
  const map = new Map<string, Token>();
  for (const token of files.flatMap(readTokens)) {
    const existing = map.get(token.path);
    if (existing) {
      throw new Error(`${token.path} is declared in ${existing.file} and ${token.file}`);
    }
    map.set(token.path, token);
  }
  return map;
}

/** Follows aliases until a literal value, detecting missing targets and cycles. */
export function resolve(map: Map<string, Token>, path: string, seen: string[] = []): Token {
  if (seen.includes(path)) throw new Error(`Circular reference: ${[...seen, path].join(" → ")}`);
  const token = map.get(path);
  if (!token) {
    throw new Error(`Unresolved reference {${path}} (via ${seen.join(" → ") || "root"})`);
  }
  const target = referenceOf(token.value);
  if (!target) return token;
  const resolved = resolve(map, target, [...seen, path]);
  return { ...token, type: token.type ?? resolved.type, value: resolved.value };
}

/** Whether a path belongs to the primitive layer (see docs/conventions.md). */
export function isPrimitive(path: string): boolean {
  return /^(color\.palette|radius\.scale|font\.stack)\./.test(path);
}

/** CSS custom property name for a token path, per the --ds-* contract. */
export function cssVariable(path: string): string {
  return `--ds-${path.replaceAll(".", "-")}`;
}

/** CSS text for a resolved literal value. */
export function cssValue(type: TokenType | undefined, value: unknown): string {
  if (type === "color") {
    const { components, alpha = 1, hex } = value as ColorValue;
    if (alpha === 1 && hex) return hex.toLowerCase();
    const [r, g, b] = components.map((component) => Math.round(component * 255));
    return `rgb(${r} ${g} ${b} / ${alpha})`;
  }
  if (type === "dimension") {
    const { value: amount, unit } = value as DimensionValue;
    return `${amount}${unit}`;
  }
  if (type === "fontFamily") {
    const names = Array.isArray(value) ? (value as string[]) : [value as string];
    return names.map((name) => (/\s/.test(name) ? `"${name}"` : name)).join(", ");
  }
  throw new Error(`No CSS conversion for type ${String(type)}`);
}
