import { describe, expect, it } from "vitest";
import { detectCircularDependencies } from "@/analyzers/dependencies/detectCircularDependencies";

describe("detectCircularDependencies", () => {
  it("tidak ada cycle pada graph linear", () => {
    const cycles = detectCircularDependencies([
      { from: "a.ts", to: "b.ts", kind: "static" },
      { from: "b.ts", to: "c.ts", kind: "static" },
    ]);
    expect(cycles).toEqual([]);
  });

  it("mendeteksi cycle 2 node (A <-> B)", () => {
    const cycles = detectCircularDependencies([
      { from: "a.ts", to: "b.ts", kind: "static" },
      { from: "b.ts", to: "a.ts", kind: "static" },
    ]);
    expect(cycles).toHaveLength(1);
    expect(cycles[0]).toEqual(["a.ts", "b.ts"]);
  });

  it("mendeteksi cycle 3 node (A -> B -> C -> A)", () => {
    const cycles = detectCircularDependencies([
      { from: "a.ts", to: "b.ts", kind: "static" },
      { from: "b.ts", to: "c.ts", kind: "static" },
      { from: "c.ts", to: "a.ts", kind: "static" },
    ]);
    expect(cycles).toHaveLength(1);
    expect(cycles[0]).toEqual(["a.ts", "b.ts", "c.ts"]);
  });

  it("self-import (A -> A) terdeteksi sebagai cycle", () => {
    const cycles = detectCircularDependencies([{ from: "a.ts", to: "a.ts", kind: "static" }]);
    expect(cycles).toEqual([["a.ts"]]);
  });

  it("graph kompleks dengan cabang tanpa cycle sama sekali", () => {
    const cycles = detectCircularDependencies([
      { from: "a.ts", to: "b.ts", kind: "static" },
      { from: "a.ts", to: "c.ts", kind: "static" },
      { from: "b.ts", to: "d.ts", kind: "static" },
      { from: "c.ts", to: "d.ts", kind: "static" },
    ]);
    expect(cycles).toEqual([]);
  });
});
