import { describe, expect, it } from "vitest";

import { cn } from "./cn.js";

describe("cn", () => {
  it("lets later classes override Jacquard's theme radii", () => {
    expect(cn("rounded-control", "rounded-none")).toBe("rounded-none");
    expect(cn("rounded-indicator", "rounded-full")).toBe("rounded-full");
  });

  it("lets later classes override Jacquard's theme colours", () => {
    expect(cn("bg-surface", "bg-primary")).toBe("bg-primary");
    expect(cn("text-fg", "text-danger")).toBe("text-danger");
  });

  it("keeps classes that do not conflict", () => {
    expect(cn("rounded-indicator", "border-border-strong", false, undefined)).toBe(
      "rounded-indicator border-border-strong",
    );
  });
});
