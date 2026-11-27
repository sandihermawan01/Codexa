import { describe, expect, it } from "vitest";
import {
  buildFileTreeHierarchy,
  filterFileTreeHierarchy,
} from "@/domain/file-system/buildFileTreeHierarchy";
import type { FileTreeNode } from "@/domain/file-system/FileTreeNode";

function buildNode(overrides: Partial<FileTreeNode>): FileTreeNode {
  return {
    path: "unknown",
    name: "unknown",
    type: "file",
    sizeBytes: 100,
    sha: "abc",
    ...overrides,
  };
}

const sampleNodes: FileTreeNode[] = [
  // Sengaja urutan diacak, BUKAN parent-sebelum-child, karena GitHub
  // tidak menjamin urutan itu.
  buildNode({ path: "src/components/Button.tsx", name: "Button.tsx", type: "file" }),
  buildNode({ path: "src", name: "src", type: "directory", sizeBytes: null }),
  buildNode({ path: "README.md", name: "README.md", type: "file" }),
  buildNode({ path: "src/components", name: "components", type: "directory", sizeBytes: null }),
  buildNode({ path: "src/index.ts", name: "index.ts", type: "file" }),
];

describe("buildFileTreeHierarchy", () => {
  it("menyusun struktur nested dengan benar walau urutan input acak", () => {
    const tree = buildFileTreeHierarchy(sampleNodes);

    // Root: folder "src" dan file "README.md", folder duluan.
    expect(tree.map((n) => n.path)).toEqual(["src", "README.md"]);

    const srcNode = tree[0];
    expect(srcNode?.children.map((n) => n.path)).toEqual([
      "src/components",
      "src/index.ts",
    ]);

    const componentsNode = srcNode?.children[0];
    expect(componentsNode?.children.map((n) => n.path)).toEqual([
      "src/components/Button.tsx",
    ]);
  });

  it("mengurutkan alfabetis dalam tipe yang sama", () => {
    const nodes: FileTreeNode[] = [
      buildNode({ path: "zebra.ts", name: "zebra.ts" }),
      buildNode({ path: "apple.ts", name: "apple.ts" }),
    ];

    const tree = buildFileTreeHierarchy(nodes);
    expect(tree.map((n) => n.name)).toEqual(["apple.ts", "zebra.ts"]);
  });
});

describe("filterFileTreeHierarchy", () => {
  const hierarchy = buildFileTreeHierarchy(sampleNodes);

  it("mengembalikan tree utuh kalau query kosong", () => {
    expect(filterFileTreeHierarchy(hierarchy, "")).toEqual(hierarchy);
  });

  it("tetap menampilkan folder induk kalau ada anak yang match", () => {
    const result = filterFileTreeHierarchy(hierarchy, "button");

    const srcNode = result.find((n) => n.path === "src");
    expect(srcNode).toBeDefined();

    const componentsNode = srcNode?.children.find((n) => n.path === "src/components");
    expect(componentsNode).toBeDefined();
    expect(componentsNode?.children.map((n) => n.path)).toEqual([
      "src/components/Button.tsx",
    ]);
  });

  it("tidak menampilkan cabang yang tidak match sama sekali", () => {
    const result = filterFileTreeHierarchy(hierarchy, "button");
    const readme = result.find((n) => n.path === "README.md");
    expect(readme).toBeUndefined();
  });

  it("pencarian case-insensitive", () => {
    const result = filterFileTreeHierarchy(hierarchy, "README");
    expect(result.some((n) => n.path === "README.md")).toBe(true);
  });
});
