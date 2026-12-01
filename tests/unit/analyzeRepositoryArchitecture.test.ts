import { describe, expect, it } from "vitest";
import { analyzeRepositoryArchitecture } from "@/analyzers/dependencies/analyzeRepositoryArchitecture";
import type { FileTreeNode } from "@/domain/file-system/FileTreeNode";

function buildNode(overrides: Partial<FileTreeNode>): FileTreeNode {
  return { path: "unknown", name: "unknown", type: "file", sizeBytes: 100, sha: "x", ...overrides };
}

const fileContents: Record<string, string> = {
  "src/App.tsx": `import { Button } from "./components/Button";\nimport React from "react";`,
  "src/components/Button.tsx": `import { cn } from "../utils/cn";`,
  "src/utils/cn.ts": `export function cn() {}`,
  "src/orphan.ts": `export const unused = 1;`,
};

const nodes: FileTreeNode[] = [
  buildNode({ path: "src", type: "directory", sizeBytes: null, sha: "d1" }),
  buildNode({ path: "src/App.tsx", sha: "s1" }),
  buildNode({ path: "src/components", type: "directory", sizeBytes: null, sha: "d2" }),
  buildNode({ path: "src/components/Button.tsx", sha: "s2" }),
  buildNode({ path: "src/utils", type: "directory", sizeBytes: null, sha: "d3" }),
  buildNode({ path: "src/utils/cn.ts", sha: "s3" }),
  buildNode({ path: "src/orphan.ts", sha: "s4" }),
  buildNode({ path: "README.md", sha: "s5" }), // bukan source file, harus di-skip
];

async function fakeFetchFileContent(node: FileTreeNode) {
  const content = fileContents[node.path];
  if (content === undefined) {
    return { ok: false as const, error: { message: `not found: ${node.path}` } };
  }
  return { ok: true as const, value: content };
}

describe("analyzeRepositoryArchitecture", () => {
  it("menganalisis hanya file source, skip file non-source", async () => {
    const result = await analyzeRepositoryArchitecture({
      nodes,
      fetchFileContent: fakeFetchFileContent,
    });

    expect(result.filesAnalyzed).toBe(4); // App.tsx, Button.tsx, cn.ts, orphan.ts (bukan README.md)
  });

  it("membangun graph dengan edges yang benar", async () => {
    const result = await analyzeRepositoryArchitecture({
      nodes,
      fetchFileContent: fakeFetchFileContent,
    });

    expect(result.graph.edges).toContainEqual({
      from: "src/App.tsx",
      to: "src/components/Button.tsx",
      kind: "static",
    });
    expect(result.graph.edges).toContainEqual({
      from: "src/components/Button.tsx",
      to: "src/utils/cn.ts",
      kind: "static",
    });
  });

  it("mendeteksi orphan candidate (src/orphan.ts tidak di-import siapapun)", async () => {
    const result = await analyzeRepositoryArchitecture({
      nodes,
      fetchFileContent: fakeFetchFileContent,
    });

    expect(result.orphanCandidates.map((n) => n.path)).toContain("src/orphan.ts");
  });

  it("tidak ada circular dependency di graph linear ini", async () => {
    const result = await analyzeRepositoryArchitecture({
      nodes,
      fetchFileContent: fakeFetchFileContent,
    });

    expect(result.cycles).toEqual([]);
  });

  it("mencatat file yang gagal di-fetch sebagai filesFailed, tidak menghentikan analisis lain", async () => {
    const nodesWithMissing: FileTreeNode[] = [
      ...nodes,
      buildNode({ path: "src/missing.ts", sha: "s6" }),
    ];

    const result = await analyzeRepositoryArchitecture({
      nodes: nodesWithMissing,
      fetchFileContent: fakeFetchFileContent,
    });

    expect(result.filesFailed).toEqual([{ path: "src/missing.ts", error: "not found: src/missing.ts" }]);
    expect(result.filesAnalyzed).toBe(4); // tetap 4, missing.ts tidak terhitung
  });

  it("membaca tsconfig.json dan resolve import alias '@/...' jadi edge internal", async () => {
    const nodesWithAliasImport: FileTreeNode[] = [
      ...nodes,
      buildNode({ path: "tsconfig.json", sha: "tsconfig1" }),
      buildNode({ path: "src/aliased-entry.ts", sha: "s7" }),
    ];

    const contentsWithAlias: Record<string, string> = {
      ...fileContents,
      "tsconfig.json": `{"compilerOptions":{"baseUrl":".","paths":{"@/*":["./src/*"]}}}`,
      "src/aliased-entry.ts": `import { cn } from "@/utils/cn";`,
    };

    async function fetchWithAlias(node: FileTreeNode) {
      const content = contentsWithAlias[node.path];
      if (content === undefined) {
        return { ok: false as const, error: { message: `not found: ${node.path}` } };
      }
      return { ok: true as const, value: content };
    }

    const result = await analyzeRepositoryArchitecture({
      nodes: nodesWithAliasImport,
      fetchFileContent: fetchWithAlias,
    });

    expect(result.graph.edges).toContainEqual({
      from: "src/aliased-entry.ts",
      to: "src/utils/cn.ts",
      kind: "static",
    });
    // tsconfig.json sendiri TIDAK ikut dihitung sebagai file dianalisis
    // (bukan source file, cuma dibaca untuk config alias-nya).
    expect(result.filesAnalyzed).toBe(5);
  });

  it("tetap jalan normal kalau tidak ada tsconfig.json sama sekali", async () => {
    const result = await analyzeRepositoryArchitecture({
      nodes,
      fetchFileContent: fakeFetchFileContent,
    });
    expect(result.filesAnalyzed).toBe(4);
  });

  it("melaporkan progress lewat onProgress", async () => {
    const progressCalls: Array<[number, number]> = [];

    await analyzeRepositoryArchitecture({
      nodes,
      fetchFileContent: fakeFetchFileContent,
      onProgress: (completed, total) => progressCalls.push([completed, total]),
    });

    expect(progressCalls.length).toBe(4);
    expect(progressCalls[progressCalls.length - 1]).toEqual([4, 4]);
  });
});
