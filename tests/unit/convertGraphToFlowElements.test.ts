import { describe, expect, it } from "vitest";
import { convertGraphToFlowElements } from "@/features/architecture/graph/convertGraphToFlowElements";
import type { DependencyGraph } from "@/domain/dependency/DependencyGraph";

const graph: DependencyGraph = {
  nodes: [
    { path: "src/a.ts", incomingCount: 1, outgoingCount: 1 },
    { path: "src/b.ts", incomingCount: 1, outgoingCount: 1 },
  ],
  edges: [
    { from: "src/a.ts", to: "src/b.ts", kind: "static" },
    { from: "src/b.ts", to: "src/a.ts", kind: "dynamic" },
  ],
  unresolvedImports: [],
};

describe("convertGraphToFlowElements", () => {
  it("mengonversi node dengan label = nama file (bukan full path)", () => {
    const { nodes } = convertGraphToFlowElements(graph, []);
    const nodeA = nodes.find((n) => n.id === "src/a.ts");
    expect(nodeA?.data.label).toBe("a.ts");
    expect(nodeA?.data.fullPath).toBe("src/a.ts");
    expect(nodeA?.data.incomingCount).toBe(1);
  });

  it("edge dynamic -> animated true", () => {
    const { edges } = convertGraphToFlowElements(graph, []);
    const dynamicEdge = edges.find((e) => e.source === "src/b.ts");
    expect(dynamicEdge?.animated).toBe(true);
  });

  it("edge yang bagian cycle ditandai data.isCycle = true", () => {
    const { edges } = convertGraphToFlowElements(graph, [["src/a.ts", "src/b.ts"]]);
    expect(edges.every((e) => (e.data as { isCycle: boolean }).isCycle)).toBe(true);
  });

  it("edge yang BUKAN bagian cycle apapun ditandai isCycle = false", () => {
    const { edges } = convertGraphToFlowElements(graph, []);
    expect(edges.every((e) => (e.data as { isCycle: boolean }).isCycle === false)).toBe(true);
  });

  it("semua node punya posisi awal {0,0} (akan diisi layoutWithElk)", () => {
    const { nodes } = convertGraphToFlowElements(graph, []);
    expect(nodes.every((n) => n.position.x === 0 && n.position.y === 0)).toBe(true);
  });
});
