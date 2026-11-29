import { describe, expect, it } from "vitest";
import { findOrphanCandidates } from "@/analyzers/dependencies/findOrphanCandidates";

describe("findOrphanCandidates", () => {
  it("mengembalikan node dengan incomingCount 0", () => {
    const result = findOrphanCandidates([
      { path: "a.ts", incomingCount: 0, outgoingCount: 2 },
      { path: "b.ts", incomingCount: 1, outgoingCount: 0 },
      { path: "c.ts", incomingCount: 0, outgoingCount: 0 },
    ]);

    expect(result.map((n) => n.path)).toEqual(["a.ts", "c.ts"]);
  });

  it("array kosong kalau semua node punya incoming", () => {
    const result = findOrphanCandidates([{ path: "a.ts", incomingCount: 1, outgoingCount: 0 }]);
    expect(result).toEqual([]);
  });
});
