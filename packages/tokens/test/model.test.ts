// Rules of the token model: three layers, DTCG 2025.10 values and naming conventions.
// See docs/conventions.md.

import { describe, expect, test } from "vitest";

import {
  type ColorValue,
  type DimensionValue,
  isPrimitive,
  referenceOf,
  resolve,
  tokenFiles,
  tokenMap,
} from "./dtcg.js";

const brands = ["jacquard", "calico"];
const modes = ["light", "dark", "high-contrast"];

const primitiveFiles = tokenFiles("primitives");
const semanticFiles = tokenFiles("semantic");
const componentFiles = tokenFiles("component");

const primitives = tokenMap(primitiveFiles);
const semantic = semanticFiles.flatMap((file) => [...tokenMap([file]).values()]);
const component = componentFiles.flatMap((file) => [...tokenMap([file]).values()]);

/** Every token a component can see for one brand and mode. */
function theme(brand: string, mode: string) {
  return tokenMap([
    ...primitiveFiles,
    `semantic/${brand}/base.tokens.json`,
    `semantic/${brand}/${mode}.tokens.json`,
    ...componentFiles,
  ]);
}

describe("files", () => {
  test("there are primitive token files", () => {
    expect(primitiveFiles.length).toBeGreaterThan(0);
  });

  test("each brand has a base file and one file per mode", () => {
    expect(semanticFiles).toEqual(
      brands
        .flatMap((brand) =>
          ["base", ...modes].map((name) => `semantic/${brand}/${name}.tokens.json`),
        )
        .sort(),
    );
  });
});

describe("naming", () => {
  const segment = /^[a-z0-9]+(-[a-z0-9]+)*$/;
  const all = [...primitives.values(), ...semantic, ...component];

  test.each(all.map((token) => [token.path]))("%s uses lowercase kebab-case segments", (path) => {
    for (const part of path.split(".")) expect(part).toMatch(segment);
  });

  test("primitives live under color.palette, radius.scale and font.stack", () => {
    for (const path of primitives.keys()) expect(isPrimitive(path), path).toBe(true);
  });

  test("semantic and component tokens never use the primitive namespaces", () => {
    for (const { path } of [...semantic, ...component]) expect(isPrimitive(path), path).toBe(false);
  });
});

describe("primitives", () => {
  test.each([...primitives.values()].map((token) => [token.path, token]))(
    "%s is a typed literal value",
    (_path, token) => {
      expect(referenceOf(token.value)).toBeUndefined();
      expect(["color", "dimension", "fontFamily"]).toContain(token.type);
    },
  );

  test("colors use the DTCG 2025.10 object format with a matching hex", () => {
    for (const token of primitives.values()) {
      if (token.type !== "color") continue;
      const { colorSpace, components, alpha, hex } = token.value as ColorValue;
      expect(colorSpace, token.path).toBe("srgb");
      expect(components, token.path).toHaveLength(3);
      for (const component of components) {
        expect(component, token.path).toBeGreaterThanOrEqual(0);
        expect(component, token.path).toBeLessThanOrEqual(1);
      }
      if (alpha !== undefined) {
        expect(alpha, token.path).toBeGreaterThan(0);
        expect(alpha, token.path).toBeLessThan(1);
      }
      const fromComponents = `#${components
        .map((component) =>
          Math.round(component * 255)
            .toString(16)
            .padStart(2, "0"),
        )
        .join("")}`;
      expect(hex, token.path).toBe(fromComponents);
    }
  });

  test("dimensions use the DTCG 2025.10 object format", () => {
    for (const token of primitives.values()) {
      if (token.type !== "dimension") continue;
      const { value, unit } = token.value as DimensionValue;
      expect(typeof value, token.path).toBe("number");
      expect(["px", "rem"], token.path).toContain(unit);
    }
  });
});

describe("semantic tokens", () => {
  test.each(semantic.map((token) => [token.path, token.file, token]))(
    "%s (%s) aliases a primitive and is documented",
    (_path, _file, token) => {
      const target = referenceOf(token.value);
      expect(target, "semantic tokens must be aliases, not literal values").toBeDefined();
      expect(primitives.has(target as string), `{${target}} is not a primitive`).toBe(true);
      expect(token.description?.length ?? 0).toBeGreaterThan(10);
    },
  );

  test("every brand and mode file defines the same tokens", () => {
    const sets = brands.flatMap((brand) => [
      [`${brand}/base`, [...tokenMap([`semantic/${brand}/base.tokens.json`]).keys()].sort()],
      ...modes.map((mode) => [
        `${brand}/modes`,
        [...tokenMap([`semantic/${brand}/${mode}.tokens.json`]).keys()].sort(),
      ]),
    ]);
    const [, firstBase] = sets.find(([name]) => (name as string).endsWith("/base"))!;
    const [, firstMode] = sets.find(([name]) => (name as string).endsWith("/modes"))!;
    for (const [name, keys] of sets) {
      expect(keys, name as string).toEqual(
        (name as string).endsWith("/base") ? firstBase : firstMode,
      );
    }
  });

  test.each(brands.flatMap((brand) => modes.map((mode) => [brand, mode])))(
    "%s %s: every semantic token resolves to a value of its type",
    (brand, mode) => {
      const map = theme(brand, mode);
      const paths = [...map.keys()].filter((path) => !isPrimitive(path));
      expect(paths.length).toBeGreaterThan(0);
      for (const path of paths) {
        const resolved = resolve(map, path);
        expect(resolved.type, path).toBeDefined();
        expect(referenceOf(resolved.value), path).toBeUndefined();
      }
    },
  );
});

describe("component tokens", () => {
  // The layer is empty until a component needs its own themable value (tokens/component/README.md).
  test("alias semantic tokens, never primitives or literal values", () => {
    for (const token of component) {
      const target = referenceOf(token.value);
      expect(target, `${token.path} must be an alias`).toBeDefined();
      expect(isPrimitive(target as string), `${token.path} cannot use primitives`).toBe(false);
    }
  });
});
