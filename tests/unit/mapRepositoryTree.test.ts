import { describe, expect, it } from "vitest";
import { mapRepositoryTree } from "@/services/github/repositories/mappers/mapRepositoryTree";
import type { GithubTreeResponse } from "@/services/github/repositories/types/GithubTreeResponse";

describe("mapRepositoryTree", () => {
  it("memetakan blob -> file, tree -> directory, commit -> submodule", () => {
    const raw: GithubTreeResponse = {
      sha: "abc123",
      truncated: false,
      tree: [
        { path: "src", type: "tree", sha: "sha1" },
        { path: "src/index.ts", type: "blob", sha: "sha2", size: 1234 },
        { path: "vendor/lib", type: "commit", sha: "sha3" },
      ],
    };

    const result = mapRepositoryTree(raw);

    expect(result.truncated).toBe(false);
    expect(result.nodes).toEqual([
      { path: "src", name: "src", type: "directory", sizeBytes: null, sha: "sha1" },
      {
        path: "src/index.ts",
        name: "index.ts",
        type: "file",
        sizeBytes: 1234,
        sha: "sha2",
      },
      { path: "vendor/lib", name: "lib", type: "submodule", sizeBytes: null, sha: "sha3" },
    ]);
  });

  it("meneruskan flag truncated dengan benar", () => {
    const raw: GithubTreeResponse = { sha: "x", truncated: true, tree: [] };
    expect(mapRepositoryTree(raw).truncated).toBe(true);
  });

  it("mengambil nama file dari path bersarang dengan benar", () => {
    const raw: GithubTreeResponse = {
      sha: "x",
      truncated: false,
      tree: [{ path: "a/b/c/deep-file.ts", type: "blob", sha: "s" }],
    };

    expect(mapRepositoryTree(raw).nodes[0]?.name).toBe("deep-file.ts");
  });
});
